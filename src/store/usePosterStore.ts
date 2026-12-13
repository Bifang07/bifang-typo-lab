import { create } from 'zustand';
import {
  BackgroundTexture,
  BgImageConfig,
  BgImageCustomRect,
  ColorTheme,
  GeneratedTemplate,
  GridOverlayMode,
  PosterDocument,
  SavedCustomTemplate,
  SemanticSlot,
  TextEffect,
  TextEffectConfig,
  TextLayoutProps,
  TextStyleProps,
  TextureConfig,
} from '../types/poster';
import {
  getPresetEffectConfig,
  resolveTextEffectConfig,
} from '../config/textEffects';
import {
  BG_IMAGE_FILTER_PRESETS,
  DEFAULT_BG_IMAGE_CONFIG,
  resolveBgImageConfig,
} from '../config/bgImage';
import {
  createDefaultDocument,
  getMasterTemplate,
  getTemplateVariant,
  MASTER_TEMPLATES,
  resolveBlockProps,
} from '../config/templates';
import { CANVAS_PRESETS } from '../config/canvasPresets';
import { resolveCurrentBgRectPercent } from '../config/bgRegions';
import { COLOR_THEMES, resolveTheme } from '../config/themes';
import { getTextureMeta } from '../config/textures';
import { ExtractedPalette } from '../utils/imageReplicate';

const STORAGE_DOC_KEY = 'typo-poster-studio:doc:v1';
const STORAGE_CUSTOM_TPL_KEY = 'typo-poster-studio:custom-templates:v1';
const STORAGE_GENERATED_TPL_KEY = 'typo-poster-studio:generated-templates:v1';
const MAX_HISTORY = 50;

function cloneDoc(doc: PosterDocument): PosterDocument {
  return JSON.parse(JSON.stringify(doc)) as PosterDocument;
}

function loadInitialDoc(): PosterDocument {
  try {
    const raw = localStorage.getItem(STORAGE_DOC_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PosterDocument;
      if (parsed && Array.isArray(parsed.blocks) && parsed.width && parsed.height) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return createDefaultDocument();
}

function loadSavedTemplates(): SavedCustomTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_TPL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedCustomTemplate[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function loadGeneratedTemplates(): GeneratedTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_GENERATED_TPL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GeneratedTemplate[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function persistGeneratedTemplates(list: GeneratedTemplate[]) {
  try {
    localStorage.setItem(STORAGE_GENERATED_TPL_KEY, JSON.stringify(list.slice(0, 16)));
  } catch {
    // ignore
  }
}

let persistTimer: number | null = null;
function schedulePersistDoc(doc: PosterDocument) {
  if (persistTimer !== null) window.clearTimeout(persistTimer);
  persistTimer = window.setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_DOC_KEY, JSON.stringify(doc));
    } catch {
      // ignore quota errors
    }
  }, 250);
}

function persistCustomTemplates(list: SavedCustomTemplate[]) {
  try {
    localStorage.setItem(STORAGE_CUSTOM_TPL_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export interface PosterStore {
  doc: PosterDocument;
  past: PosterDocument[];
  future: PosterDocument[];

  selectedBlockId: string | null;
  editingBlockId: string | null;
  bgImageEditingMode: boolean;

  viewportScale: number;
  viewportOffset: { x: number; y: number };
  fitRequestNonce: number;

  gridOverlay: GridOverlayMode;
  snapEnabled: boolean;
  keepLayoutOnTemplateSwitch: boolean;
  leftTab: 'templates' | 'content' | 'replicate';

  referenceImage: string | null;
  referenceOverlayVisible: boolean;
  referenceOverlayOpacity: number;
  referenceOverlayBlend: 'normal' | 'difference';

  savedTemplates: SavedCustomTemplate[];
  generatedTemplates: GeneratedTemplate[];
  toastMessage: string | null;

  // UI & selection
  setSelectedBlockId: (id: string | null) => void;
  setEditingBlockId: (id: string | null) => void;
  setBgImageEditingMode: (active: boolean) => void;
  setLeftTab: (tab: 'templates' | 'content' | 'replicate') => void;
  setReferenceImage: (dataUrl: string | null) => void;
  setReferenceOverlay: (partial: {
    visible?: boolean;
    opacity?: number;
    blend?: 'normal' | 'difference';
  }) => void;
  setViewportScale: (scale: number) => void;
  setViewportOffset: (offset: { x: number; y: number }) => void;
  requestFitViewport: () => void;
  setGridOverlay: (mode: GridOverlayMode) => void;
  cycleGridOverlay: () => void;
  toggleSnapEnabled: () => void;
  toggleKeepLayoutOnTemplateSwitch: () => void;
  showToast: (msg: string) => void;

  // History
  recordSnapshot: () => void;
  undo: () => void;
  redo: () => void;

  // Template & Canvas
  applyTemplate: (templateId: string, variantId?: string) => void;
  applyLayoutVariant: (variantId: string) => void;
  randomizeLayout: (scope?: 'all' | 'current-style') => void;
  setCanvasPreset: (presetId: string) => void;
  setCustomCanvasSize: (width: number, height: number) => void;
  setTheme: (themeId: string) => void;
  setCustomThemeColor: (key: keyof PosterDocument['customThemeColors'], value: string) => void;
  invertThemeColors: () => void;
  setTexture: (texture: BackgroundTexture, opacity?: number) => void;
  setTextureOpacity: (opacity: number, skipHistory?: boolean) => void;
  updateTextureConfig: (partial: Partial<TextureConfig>, skipHistory?: boolean) => void;
  resetTextureConfig: () => void;
  toggleDecorations: () => void;
  setBgImage: (dataUrl: string | null) => void;
  setBgImageProps: (blur: number, dim: number, skipHistory?: boolean) => void;
  updateBgImageSettings: (
    partial: Partial<
      Pick<
        PosterDocument,
        | 'bgImageBlur'
        | 'bgImageDim'
        | 'bgImageRegion'
        | 'bgImageCustomRect'
        | 'bgImageOpacity'
        | 'bgImagePosX'
        | 'bgImagePosY'
      >
    >,
    skipHistory?: boolean
  ) => void;
  updateBgImageCustomRect: (
    partial: Partial<BgImageCustomRect>,
    skipHistory?: boolean
  ) => void;
  updateBgImageConfig: (
    partial: Partial<BgImageConfig>,
    skipHistory?: boolean
  ) => void;
  applyBgImagePreset: (presetId: string) => void;
  resetBgImageAdjustments: () => void;
  setDocName: (name: string) => void;

  // Block actions
  updateBlockContent: (id: string, content: string, skipHistory?: boolean) => void;
  updateBlockLabel: (id: string, label: string) => void;
  updateBlockLayout: (id: string, partial: Partial<TextLayoutProps>, skipHistory?: boolean) => void;
  updateBlockStyle: (id: string, partial: Partial<TextStyleProps>, skipHistory?: boolean) => void;
  updateBlockEffectConfig: (
    id: string,
    partial: Partial<TextEffectConfig>,
    skipHistory?: boolean
  ) => void;
  applyTextEffectPreset: (id: string, preset: TextEffect) => void;
  alignBlockToCanvas: (id: string, axis: 'center-x' | 'center-y') => void;
  resetBlockLayout: (id: string) => void;
  resetBlockAll: (id: string) => void;
  resetAllLayouts: () => void;

  addCustomBlock: () => void;
  deleteBlock: (id: string) => void;
  toggleBlockVisible: (id: string) => void;
  toggleBlockLocked: (id: string) => void;
  reorderBlock: (id: string, direction: 'up' | 'down') => void;

  // Save / Import / Reset
  saveAsCustomTemplate: (name: string) => void;
  applyCustomTemplate: (id: string) => void;
  deleteCustomTemplate: (id: string) => void;
  loadDocument: (doc: PosterDocument) => void;
  resetToDefault: () => void;

  // Generated Templates from Reference Image
  applyGeneratedTemplate: (
    tpl: GeneratedTemplate,
    options?: {
      syncCanvasSize?: boolean;
      ocrContents?: Partial<Record<SemanticSlot, string>>;
      saveToLibrary?: boolean;
    }
  ) => void;
  renameGeneratedTemplate: (id: string, name: string) => void;
  deleteGeneratedTemplate: (id: string) => void;
  applyExtractedPaletteOnly: (palette: ExtractedPalette) => void;
}

const GRID_MODES: GridOverlayMode[] = ['none', 'swiss-6', 'swiss-12', 'thirds', 'margins'];

let toastTimer: number | null = null;

export const usePosterStore = create<PosterStore>((set, get) => {
  const pushHistory = () => {
    const { doc, past } = get();
    const nextPast = [...past, cloneDoc(doc)].slice(-MAX_HISTORY);
    set({ past: nextPast, future: [] });
  };

  const commitDoc = (nextDoc: PosterDocument) => {
    schedulePersistDoc(nextDoc);
    set({ doc: nextDoc });
  };

  return {
    doc: loadInitialDoc(),
    past: [],
    future: [],

    selectedBlockId: 'slot-title',
    editingBlockId: null,
    bgImageEditingMode: false,

    viewportScale: 0.45,
    viewportOffset: { x: 0, y: 0 },
    fitRequestNonce: 0,

    gridOverlay: 'none',
    snapEnabled: true,
    keepLayoutOnTemplateSwitch: false,
    leftTab: 'templates',

    referenceImage: null,
    referenceOverlayVisible: false,
    referenceOverlayOpacity: 0.35,
    referenceOverlayBlend: 'normal',

    savedTemplates: loadSavedTemplates(),
    generatedTemplates: loadGeneratedTemplates(),
    toastMessage: null,

    setSelectedBlockId: (id) =>
      set((s) => ({
        selectedBlockId: id,
        bgImageEditingMode: id ? false : s.bgImageEditingMode,
      })),
    setEditingBlockId: (id) => set({ editingBlockId: id }),
    setBgImageEditingMode: (active) =>
      set((s) => ({
        bgImageEditingMode: Boolean(active && s.doc.bgImage),
        selectedBlockId: active ? null : s.selectedBlockId,
        editingBlockId: active ? null : s.editingBlockId,
      })),
    setLeftTab: (tab) => set({ leftTab: tab }),
    setReferenceImage: (dataUrl) =>
      set({
        referenceImage: dataUrl,
        referenceOverlayVisible: false,
      }),
    setReferenceOverlay: (partial) =>
      set((s) => ({
        referenceOverlayVisible:
          partial.visible !== undefined ? partial.visible : s.referenceOverlayVisible,
        referenceOverlayOpacity:
          partial.opacity !== undefined ? partial.opacity : s.referenceOverlayOpacity,
        referenceOverlayBlend:
          partial.blend !== undefined ? partial.blend : s.referenceOverlayBlend,
      })),
    setViewportScale: (scale) =>
      set({ viewportScale: Math.min(2.5, Math.max(0.15, Number(scale.toFixed(3)))) }),
    setViewportOffset: (offset) => set({ viewportOffset: offset }),
    requestFitViewport: () =>
      set((s) => ({ fitRequestNonce: s.fitRequestNonce + 1, viewportOffset: { x: 0, y: 0 } })),
    setGridOverlay: (mode) => set({ gridOverlay: mode }),
    cycleGridOverlay: () => {
      const curr = get().gridOverlay;
      const idx = GRID_MODES.indexOf(curr);
      const next = GRID_MODES[(idx + 1) % GRID_MODES.length];
      set({ gridOverlay: next });
    },
    toggleSnapEnabled: () => set((s) => ({ snapEnabled: !s.snapEnabled })),
    toggleKeepLayoutOnTemplateSwitch: () =>
      set((s) => ({ keepLayoutOnTemplateSwitch: !s.keepLayoutOnTemplateSwitch })),

    showToast: (msg) => {
      if (toastTimer !== null) window.clearTimeout(toastTimer);
      set({ toastMessage: msg });
      toastTimer = window.setTimeout(() => {
        set({ toastMessage: null });
      }, 2400);
    },

    recordSnapshot: () => {
      pushHistory();
    },

    undo: () => {
      const { past, future, doc } = get();
      if (past.length === 0) return;
      const prev = past[past.length - 1];
      const nextPast = past.slice(0, -1);
      const nextFuture = [cloneDoc(doc), ...future].slice(0, MAX_HISTORY);
      schedulePersistDoc(prev);
      set({ doc: prev, past: nextPast, future: nextFuture, editingBlockId: null });
    },

    redo: () => {
      const { past, future, doc } = get();
      if (future.length === 0) return;
      const next = future[0];
      const nextFuture = future.slice(1);
      const nextPast = [...past, cloneDoc(doc)].slice(-MAX_HISTORY);
      schedulePersistDoc(next);
      set({ doc: next, past: nextPast, future: nextFuture, editingBlockId: null });
    },

    applyTemplate: (templateId, variantId) => {
      pushHistory();
      const { doc, keepLayoutOnTemplateSwitch } = get();
      const tpl = getMasterTemplate(templateId);
      const targetVariant = getTemplateVariant(tpl.id, variantId);
      const isSameTemplate = doc.templateId === tpl.id;

      const nextBlocks = doc.blocks.map((block) => {
        if (keepLayoutOnTemplateSwitch) {
          // 保留手调坐标与宽高，仅切换字体与视觉风格
          const currentResolved = resolveBlockProps(block, doc);
          return {
            ...block,
            layoutOverrides: { ...currentResolved.layout },
            styleOverrides: {},
          };
        }
        // 完整重排大师构图
        return {
          ...block,
          layoutOverrides: {},
          styleOverrides: {},
        };
      });

      const nextDoc: PosterDocument = {
        ...doc,
        templateId: tpl.id,
        layoutVariantId: targetVariant.id,
        generatedTemplate: null,
        themeId: isSameTemplate ? doc.themeId : tpl.defaultThemeId,
        customThemeColors: isSameTemplate ? doc.customThemeColors : {},
        texture: isSameTemplate ? doc.texture : tpl.defaultTexture,
        textureOpacity: isSameTemplate ? doc.textureOpacity : tpl.defaultTextureOpacity,
        showDecorations: true,
        blocks: nextBlocks,
      };
      commitDoc(nextDoc);
      get().showToast(
        keepLayoutOnTemplateSwitch
          ? `已切换「${tpl.name} · ${targetVariant.name}」（位置已保留）`
          : `已应用「${tpl.name} · ${targetVariant.name}」`
      );
    },

    applyLayoutVariant: (variantId) => {
      const { doc } = get();
      const tpl = getMasterTemplate(doc.templateId);
      const targetVariant = getTemplateVariant(tpl.id, variantId);
      pushHistory();

      const nextBlocks = doc.blocks.map((block) => ({
        ...block,
        layoutOverrides: {},
        styleOverrides: {},
      }));

      commitDoc({
        ...doc,
        layoutVariantId: targetVariant.id,
        showDecorations: true,
        blocks: nextBlocks,
      });
      get().showToast(`已切换构图「${targetVariant.name}」`);
    },

    randomizeLayout: (scope = 'all') => {
      const { doc } = get();
      pushHistory();

      if (scope === 'current-style') {
        const tpl = getMasterTemplate(doc.templateId);
        const currentVariant = getTemplateVariant(tpl.id, doc.layoutVariantId);
        const otherVariants = tpl.variants.filter((v) => v.id !== currentVariant.id);
        const nextVariant =
          otherVariants[Math.floor(Math.random() * otherVariants.length)] ?? tpl.variants[0];

        const nextBlocks = doc.blocks.map((block) => ({
          ...block,
          layoutOverrides: {},
          styleOverrides: {},
        }));

        commitDoc({
          ...doc,
          layoutVariantId: nextVariant.id,
          showDecorations: true,
          blocks: nextBlocks,
        });
        get().showToast(`同风格变体：${tpl.name} · ${nextVariant.name}`);
        return;
      }

      // 全局灵感抽卡：18 套构图（排除当前正在用的那一套）+ 配色 + 肌理
      const currentVariant = getTemplateVariant(doc.templateId, doc.layoutVariantId);
      const pool: Array<{ tplId: string; varId: string }> = [];
      for (const t of MASTER_TEMPLATES) {
        for (const v of t.variants) {
          if (t.id === doc.templateId && v.id === currentVariant.id) continue;
          pool.push({ tplId: t.id, varId: v.id });
        }
      }
      const picked = pool[Math.floor(Math.random() * pool.length)];
      const nextTpl = getMasterTemplate(picked.tplId);
      const nextVariant = getTemplateVariant(nextTpl.id, picked.varId);

      // 70% 概率从该流派精选配色池抽，30% 从全部 8 套配色撞色
      const useCurated = Math.random() < 0.7 && nextTpl.curatedThemeIds.length > 0;
      const themePool = useCurated
        ? nextTpl.curatedThemeIds
        : COLOR_THEMES.map((t) => t.id);
      const pickedThemeId = themePool[Math.floor(Math.random() * themePool.length)];
      const pickedTheme = COLOR_THEMES.find((t) => t.id === pickedThemeId) ?? COLOR_THEMES[0];

      const texturePool: Array<{ tex: BackgroundTexture; op: number }> = [
        { tex: nextTpl.defaultTexture, op: nextTpl.defaultTextureOpacity },
        { tex: 'paper-grain', op: 0.35 },
        { tex: 'film-noise', op: 0.38 },
        { tex: 'risograph', op: 0.32 },
        { tex: 'folded-paper', op: 0.5 },
        { tex: 'linen-fabric', op: 0.28 },
        { tex: 'blueprint-grid', op: 0.35 },
        { tex: 'mesh-gradient', op: 0.42 },
        { tex: 'none', op: 0.25 },
      ];
      const pickedTex = texturePool[Math.floor(Math.random() * texturePool.length)];
      const pickedMeta = getTextureMeta(pickedTex.tex);

      const nextBlocks = doc.blocks.map((block) => ({
        ...block,
        layoutOverrides: {},
        styleOverrides: {},
      }));

      commitDoc({
        ...doc,
        templateId: nextTpl.id,
        layoutVariantId: nextVariant.id,
        generatedTemplate: null,
        themeId: pickedTheme.id,
        customThemeColors: {},
        texture: pickedTex.tex,
        textureOpacity: pickedTex.op,
        textureConfig: {
          scale: 1,
          angle: 0,
          tintColor: 'auto',
          blendMode: pickedMeta.defaultBlend,
          layerPosition: pickedMeta.defaultLayer,
          grainOverlay: 0,
          vignette: 0,
          customImage: doc.textureConfig?.customImage ?? null,
          customTile: doc.textureConfig?.customTile ?? false,
        },
        showDecorations: true,
        blocks: nextBlocks,
      });

      get().showToast(`灵感抽卡：${nextTpl.name} · ${nextVariant.name} × ${pickedTheme.name}`);
    },

    setCanvasPreset: (presetId) => {
      const preset = CANVAS_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      pushHistory();
      const { doc } = get();
      const nextDoc: PosterDocument = {
        ...doc,
        presetId: preset.id,
        width: preset.width,
        height: preset.height,
      };
      commitDoc(nextDoc);
      get().requestFitViewport();
    },

    setCustomCanvasSize: (width, height) => {
      const w = Math.max(400, Math.min(4000, Math.round(width)));
      const h = Math.max(400, Math.min(4000, Math.round(height)));
      pushHistory();
      const { doc } = get();
      commitDoc({ ...doc, presetId: 'custom', width: w, height: h });
      get().requestFitViewport();
    },

    setTheme: (themeId) => {
      pushHistory();
      const { doc } = get();
      commitDoc({ ...doc, themeId, customThemeColors: {} });
    },

    setCustomThemeColor: (key, value) => {
      const { doc } = get();
      commitDoc({
        ...doc,
        customThemeColors: {
          ...doc.customThemeColors,
          [key]: value,
        },
      });
    },

    invertThemeColors: () => {
      pushHistory();
      const { doc } = get();
      const resolved: ColorTheme = resolveTheme(doc);
      commitDoc({
        ...doc,
        customThemeColors: {
          ...doc.customThemeColors,
          bg: resolved.primary,
          primary: resolved.bg,
        },
      });
    },

    setTexture: (texture, opacity) => {
      pushHistory();
      const { doc } = get();
      const meta = getTextureMeta(texture);
      commitDoc({
        ...doc,
        texture,
        textureOpacity: opacity !== undefined ? opacity : meta.defaultOpacity,
        textureConfig: {
          ...doc.textureConfig,
          blendMode: meta.defaultBlend,
          layerPosition: meta.defaultLayer,
        },
      });
    },

    setTextureOpacity: (opacity, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({ ...doc, textureOpacity: Math.max(0, Math.min(1, opacity)) });
    },

    updateTextureConfig: (partial, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        textureConfig: {
          ...doc.textureConfig,
          ...partial,
        },
      });
    },

    resetTextureConfig: () => {
      pushHistory();
      const { doc } = get();
      const meta = getTextureMeta(doc.texture);
      commitDoc({
        ...doc,
        textureOpacity: meta.defaultOpacity,
        textureConfig: {
          scale: 1,
          blendMode: meta.defaultBlend,
          layerPosition: meta.defaultLayer,
          tintColor: 'auto',
          angle: 0,
          grainOverlay: 0,
          vignette: 0,
          customImage: doc.textureConfig?.customImage ?? null,
          customTile: false,
        },
      });
      get().showToast('已重置材质肌理参数');
    },

    toggleDecorations: () => {
      pushHistory();
      const { doc } = get();
      commitDoc({ ...doc, showDecorations: !doc.showDecorations });
    },

    setBgImage: (dataUrl) => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        bgImage: dataUrl,
        bgImageRegion: doc.bgImageRegion ?? 'auto',
      });
      if (!dataUrl) {
        set({ bgImageEditingMode: false });
      }
    },

    setBgImageProps: (blur, dim, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({ ...doc, bgImageBlur: blur, bgImageDim: dim });
    },

    updateBgImageSettings: (partial, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({ ...doc, ...partial });
    },

    updateBgImageCustomRect: (partial, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      const base = resolveCurrentBgRectPercent(doc);
      const round1 = (v: number) => Math.round(v * 10) / 10;
      const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

      let nextW = clamp(partial.width ?? base.width, 10, 100);
      let nextH = clamp(partial.height ?? base.height, 10, 100);
      let nextX = clamp(partial.x ?? base.x, 0, 90);
      let nextY = clamp(partial.y ?? base.y, 0, 90);

      // 当用户明确拖动 X/Y 滑块而当前宽/高较大时，优先保持用户定位并自适应收缩宽/高，避免全屏时“滑不动”
      if (partial.x !== undefined && partial.width === undefined && nextX + nextW > 100) {
        nextW = clamp(100 - nextX, 10, 100);
      } else {
        nextX = clamp(nextX, 0, 100 - nextW);
      }

      if (partial.y !== undefined && partial.height === undefined && nextY + nextH > 100) {
        nextH = clamp(100 - nextY, 10, 100);
      } else {
        nextY = clamp(nextY, 0, 100 - nextH);
      }

      const nextRect: BgImageCustomRect = {
        x: round1(nextX),
        y: round1(nextY),
        width: round1(nextW),
        height: round1(nextH),
        borderRadius: Math.max(0, Math.min(120, Math.round(partial.borderRadius ?? base.borderRadius))),
        aboveDecorations: partial.aboveDecorations ?? base.aboveDecorations,
      };
      commitDoc({ ...doc, bgImageRegion: 'custom', bgImageCustomRect: nextRect });
    },

    updateBgImageConfig: (partial, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      const nextCfg: BgImageConfig = {
        ...resolveBgImageConfig(doc),
        ...partial,
      };
      commitDoc({ ...doc, bgImageConfig: nextCfg });
    },

    applyBgImagePreset: (presetId) => {
      const preset = BG_IMAGE_FILTER_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      pushHistory();
      const { doc } = get();
      const nextCfg: BgImageConfig = {
        ...resolveBgImageConfig(doc),
        ...preset.config,
      };
      commitDoc({
        ...doc,
        bgImageConfig: nextCfg,
        ...(preset.dim !== undefined ? { bgImageDim: preset.dim } : {}),
        ...(preset.opacity !== undefined ? { bgImageOpacity: preset.opacity } : {}),
      });
    },

    resetBgImageAdjustments: () => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        bgImageBlur: 0,
        bgImageDim: 0.35,
        bgImageRegion: 'auto',
        bgImageCustomRect: undefined,
        bgImageOpacity: 1,
        bgImagePosX: 50,
        bgImagePosY: 50,
        bgImageConfig: { ...DEFAULT_BG_IMAGE_CONFIG },
      });
      get().showToast('已重置底图构图与调色参数');
    },

    setDocName: (name) => {
      const { doc } = get();
      commitDoc({ ...doc, name });
    },

    updateBlockContent: (id, content, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => (b.id === id ? { ...b, content } : b)),
      });
    },

    updateBlockLabel: (id, label) => {
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => (b.id === id ? { ...b, label } : b)),
      });
    },

    updateBlockLayout: (id, partial, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) =>
          b.id === id
            ? { ...b, layoutOverrides: { ...b.layoutOverrides, ...partial } }
            : b
        ),
      });
    },

    updateBlockStyle: (id, partial, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) =>
          b.id === id
            ? { ...b, styleOverrides: { ...b.styleOverrides, ...partial } }
            : b
        ),
      });
    },

    updateBlockEffectConfig: (id, partial, skipHistory = false) => {
      if (!skipHistory) pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => {
          if (b.id !== id) return b;
          const resolved = resolveBlockProps(b, doc);
          const nextConfig: TextEffectConfig = {
            ...resolveTextEffectConfig(resolved.style),
            ...partial,
          };
          return {
            ...b,
            styleOverrides: {
              ...b.styleOverrides,
              effectConfig: nextConfig,
            },
          };
        }),
      });
    },

    applyTextEffectPreset: (id, preset) => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => {
          if (b.id !== id) return b;
          const resolved = resolveBlockProps(b, doc);
          const presetCfg = getPresetEffectConfig(preset, resolved.style.fontSize);
          return {
            ...b,
            styleOverrides: {
              ...b.styleOverrides,
              effect: preset,
              effectConfig: presetCfg,
            },
          };
        }),
      });
    },

    alignBlockToCanvas: (id, axis) => {
      const { doc } = get();
      const block = doc.blocks.find((b) => b.id === id);
      if (!block) return;
      pushHistory();
      const resolved = resolveBlockProps(block, doc);
      if (axis === 'center-x') {
        const nextX = Math.round((doc.width - resolved.layout.width) / 2);
        get().updateBlockLayout(id, { x: nextX }, true);
      } else {
        const nextY = Math.round(doc.height * 0.42);
        get().updateBlockLayout(id, { y: nextY }, true);
      }
    },

    resetBlockLayout: (id) => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) =>
          b.id === id ? { ...b, layoutOverrides: {} } : b
        ),
      });
      get().showToast('已重置该文字块到模板默认位置');
    },

    resetBlockAll: (id) => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) =>
          b.id === id ? { ...b, layoutOverrides: {}, styleOverrides: {} } : b
        ),
      });
      get().showToast('已重置该文字块位置与样式');
    },

    resetAllLayouts: () => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => ({ ...b, layoutOverrides: {} })),
      });
      get().showToast('已恢复全部文字块的模板构图位置');
    },

    addCustomBlock: () => {
      pushHistory();
      const { doc } = get();
      const customCount = doc.blocks.filter((b) => b.slot === 'custom').length + 1;
      const newId = `custom-${Date.now()}`;
      const newBlock = {
        id: newId,
        slot: 'custom' as const,
        label: `自由文字 ${customCount}`,
        content: '双击此处编辑自由文字',
        visible: true,
        locked: false,
        layoutOverrides: {
          x: Math.round(doc.width * 0.15),
          y: Math.round(doc.height * 0.45),
          width: Math.round(doc.width * 0.5),
          zIndex: 30 + customCount,
        },
        styleOverrides: {},
      };
      commitDoc({
        ...doc,
        blocks: [...doc.blocks, newBlock],
      });
      set({ selectedBlockId: newId, leftTab: 'content' });
      get().showToast('已添加自由文字块');
    },

    deleteBlock: (id) => {
      const { doc, selectedBlockId } = get();
      const target = doc.blocks.find((b) => b.id === id);
      if (!target) return;
      pushHistory();
      if (target.slot === 'custom') {
        commitDoc({
          ...doc,
          blocks: doc.blocks.filter((b) => b.id !== id),
        });
        if (selectedBlockId === id) set({ selectedBlockId: null });
      } else {
        // 语义块默认隐藏而不是彻底删除，方便随时在文案面板恢复
        commitDoc({
          ...doc,
          blocks: doc.blocks.map((b) => (b.id === id ? { ...b, visible: false } : b)),
        });
        if (selectedBlockId === id) set({ selectedBlockId: null });
        get().showToast(`已隐藏「${target.label}」，可在左侧文案面板重新开启`);
      }
    },

    toggleBlockVisible: (id) => {
      pushHistory();
      const { doc, selectedBlockId } = get();
      const target = doc.blocks.find((b) => b.id === id);
      const nextVisible = target ? !target.visible : true;
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => (b.id === id ? { ...b, visible: nextVisible } : b)),
      });
      if (!nextVisible && selectedBlockId === id) {
        set({ selectedBlockId: null });
      }
    },

    toggleBlockLocked: (id) => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => (b.id === id ? { ...b, locked: !b.locked } : b)),
      });
    },

    reorderBlock: (id, direction) => {
      const { doc } = get();
      const sorted = [...doc.blocks].sort((a, b) => {
        const za = resolveBlockProps(a, doc).layout.zIndex;
        const zb = resolveBlockProps(b, doc).layout.zIndex;
        return zb - za;
      });
      const idx = sorted.findIndex((b) => b.id === id);
      if (idx === -1) return;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= sorted.length) return;

      pushHistory();
      const curr = sorted[idx];
      const other = sorted[swapIdx];
      const currZ = resolveBlockProps(curr, doc).layout.zIndex;
      const otherZ = resolveBlockProps(other, doc).layout.zIndex;
      const nextCurrZ = currZ === otherZ ? (direction === 'up' ? otherZ + 1 : otherZ - 1) : otherZ;
      const nextOtherZ = currZ === otherZ ? currZ : currZ;

      commitDoc({
        ...doc,
        blocks: doc.blocks.map((b) => {
          if (b.id === curr.id) {
            return { ...b, layoutOverrides: { ...b.layoutOverrides, zIndex: nextCurrZ } };
          }
          if (b.id === other.id) {
            return { ...b, layoutOverrides: { ...b.layoutOverrides, zIndex: nextOtherZ } };
          }
          return b;
        }),
      });
    },

    saveAsCustomTemplate: (name) => {
      const { doc, savedTemplates } = get();
      const trimmed = name.trim() || `我的版式 ${savedTemplates.length + 1}`;
      const newTpl: SavedCustomTemplate = {
        id: `custom-tpl-${Date.now()}`,
        name: trimmed,
        createdAt: Date.now(),
        document: cloneDoc(doc),
      };
      const nextList = [newTpl, ...savedTemplates];
      persistCustomTemplates(nextList);
      set({ savedTemplates: nextList });
      get().showToast(`已保存模板「${trimmed}」`);
    },

    applyCustomTemplate: (id) => {
      const { savedTemplates, doc, keepLayoutOnTemplateSwitch } = get();
      const tpl = savedTemplates.find((t) => t.id === id);
      if (!tpl) return;
      pushHistory();
      const cloned = cloneDoc(tpl.document);
      if (keepLayoutOnTemplateSwitch) {
        // 仅套用视觉风格和主题，尽量保留当前各块内容和位置
        const nextBlocks = doc.blocks.map((b) => {
          const matched = cloned.blocks.find((cb) => cb.slot === b.slot);
          const resolvedCurr = resolveBlockProps(b, doc);
          return {
            ...b,
            layoutOverrides: { ...resolvedCurr.layout },
            styleOverrides: matched ? { ...matched.styleOverrides } : {},
          };
        });
        commitDoc({
          ...cloned,
          id: doc.id,
          name: doc.name,
          blocks: nextBlocks,
        });
      } else {
        // 用自建模板的构图与样式，保留当前已有文案内容
        const nextBlocks = cloned.blocks.map((cb) => {
          const currMatch = doc.blocks.find((b) => b.slot === cb.slot && b.slot !== 'custom');
          return currMatch ? { ...cb, content: currMatch.content } : cb;
        });
        commitDoc({
          ...cloned,
          id: doc.id,
          name: doc.name,
          blocks: nextBlocks,
        });
      }
      get().requestFitViewport();
      get().showToast(`已应用自建模板「${tpl.name}」`);
    },

    deleteCustomTemplate: (id) => {
      const nextList = get().savedTemplates.filter((t) => t.id !== id);
      persistCustomTemplates(nextList);
      set({ savedTemplates: nextList });
    },

    loadDocument: (newDoc) => {
      pushHistory();
      commitDoc(newDoc);
      set({ selectedBlockId: null, editingBlockId: null });
      get().requestFitViewport();
      get().showToast('已导入工程文件');
    },

    resetToDefault: () => {
      pushHistory();
      const fresh = createDefaultDocument();
      commitDoc(fresh);
      set({ selectedBlockId: 'slot-title', editingBlockId: null });
      get().requestFitViewport();
      get().showToast('已重置为初始默认海报');
    },

    applyGeneratedTemplate: (tpl, options = {}) => {
      pushHistory();
      const { doc, generatedTemplates } = get();
      const { syncCanvasSize = true, ocrContents, saveToLibrary = true } = options;
      const texMeta = getTextureMeta(tpl.texture);

      const nextBlocks = doc.blocks.map((block) => {
        const nextContent =
          ocrContents && ocrContents[block.slot]
            ? (ocrContents[block.slot] as string)
            : block.content;
        return {
          ...block,
          visible: block.slot === 'custom' ? block.visible : true,
          content: nextContent,
          layoutOverrides: {},
          styleOverrides: {},
        };
      });

      const nextDoc: PosterDocument = {
        ...doc,
        width: syncCanvasSize ? tpl.aspectWidth : doc.width,
        height: syncCanvasSize ? tpl.aspectHeight : doc.height,
        presetId: syncCanvasSize ? tpl.matchedPresetId : doc.presetId,
        templateId: 'generated',
        layoutVariantId: tpl.id,
        generatedTemplate: tpl,
        customThemeColors: {
          bg: tpl.palette.bg,
          primary: tpl.palette.primary,
          secondary: tpl.palette.secondary,
          accent: tpl.palette.accent,
          line: tpl.palette.line,
        },
        texture: tpl.texture,
        textureOpacity: tpl.textureOpacity,
        textureConfig: {
          ...doc.textureConfig,
          blendMode: texMeta.defaultBlend,
          layerPosition: texMeta.defaultLayer,
        },
        showDecorations: true,
        blocks: nextBlocks,
      };

      if (saveToLibrary) {
        const filtered = generatedTemplates.filter((g) => g.id !== tpl.id);
        const nextLib = [tpl, ...filtered].slice(0, 16);
        persistGeneratedTemplates(nextLib);
        set({ generatedTemplates: nextLib });
      }

      commitDoc(nextDoc);
      if (syncCanvasSize) {
        get().requestFitViewport();
      }
      get().showToast(`已根据参考图生成并应用模板「${tpl.name}」`);
    },

    renameGeneratedTemplate: (id, name) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const { generatedTemplates, doc } = get();
      const nextLib = generatedTemplates.map((g) =>
        g.id === id ? { ...g, name: trimmed } : g
      );
      persistGeneratedTemplates(nextLib);
      set({ generatedTemplates: nextLib });
      if (doc.generatedTemplate?.id === id) {
        commitDoc({
          ...doc,
          generatedTemplate: { ...doc.generatedTemplate, name: trimmed },
        });
      }
    },

    deleteGeneratedTemplate: (id) => {
      const nextLib = get().generatedTemplates.filter((g) => g.id !== id);
      persistGeneratedTemplates(nextLib);
      set({ generatedTemplates: nextLib });
    },

    applyExtractedPaletteOnly: (palette) => {
      pushHistory();
      const { doc } = get();
      commitDoc({
        ...doc,
        customThemeColors: {
          bg: palette.bg,
          primary: palette.primary,
          secondary: palette.secondary,
          accent: palette.accent,
          line: palette.line,
        },
      });
      get().showToast('已套用参考图提取色板');
    },
  };
});
