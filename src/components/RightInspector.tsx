import React, { useRef } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowLeftRight,
  ImagePlus,
  Italic,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { usePosterStore } from '../store/usePosterStore';
import { resolveBlockProps } from '../config/templates';
import { COLOR_THEMES, resolveTheme, resolveThemeColorToken } from '../config/themes';
import { TextEffectEditor } from './TextEffectEditor';
import { BgImageEditor } from './BgImageEditor';
import { CHINESE_FONTS, LATIN_FONTS } from '../config/fonts';
import { CANVAS_PRESETS } from '../config/canvasPresets';
import {
  getTextureMeta,
  resolveTextureConfig,
  TEXTURE_BLEND_MODES,
  TEXTURE_OPTIONS,
} from '../config/textures';
import {
  BlendMode,
  BoxBorderStyle,
  HighlightStyle,
  TextureBlendMode,
} from '../types/poster';

const HIGHLIGHTS: { id: HighlightStyle; label: string }[] = [
  { id: 'marker', label: '荧光涂抹' },
  { id: 'underline', label: '强调底线' },
  { id: 'pill', label: '反白胶囊' },
  { id: 'outline-pill', label: '描边胶囊' },
  { id: 'accent-text', label: '纯色高亮' },
];

const BLEND_MODES: { id: BlendMode; label: string }[] = [
  { id: 'normal', label: '正常' },
  { id: 'multiply', label: '正片叠底' },
  { id: 'difference', label: '差值撞色' },
  { id: 'screen', label: '滤色' },
  { id: 'overlay', label: '叠加' },
];

const BORDERS: { id: BoxBorderStyle; label: string }[] = [
  { id: 'none', label: '无边框' },
  { id: 'full', label: '四边细框' },
  { id: 'top-bottom', label: '上下分隔线' },
  { id: 'left-bar', label: '左侧强调线' },
];

const SectionTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="text-[11px] font-semibold text-[#8E95A5] tracking-wide mb-2 flex items-center gap-1.5">
    <span className="w-1 h-2.5 rounded-full bg-[#3B82F6]/70 inline-block" />
    <span>{children}</span>
  </div>
);

export const RightInspector: React.FC = () => {
  const doc = usePosterStore((s) => s.doc);
  const selectedBlockId = usePosterStore((s) => s.selectedBlockId);

  const setCanvasPreset = usePosterStore((s) => s.setCanvasPreset);
  const setCustomCanvasSize = usePosterStore((s) => s.setCustomCanvasSize);
  const setTheme = usePosterStore((s) => s.setTheme);
  const setCustomThemeColor = usePosterStore((s) => s.setCustomThemeColor);
  const invertThemeColors = usePosterStore((s) => s.invertThemeColors);
  const setTexture = usePosterStore((s) => s.setTexture);
  const setTextureOpacity = usePosterStore((s) => s.setTextureOpacity);
  const updateTextureConfig = usePosterStore((s) => s.updateTextureConfig);
  const resetTextureConfig = usePosterStore((s) => s.resetTextureConfig);
  const toggleDecorations = usePosterStore((s) => s.toggleDecorations);

  const updateBlockLayout = usePosterStore((s) => s.updateBlockLayout);
  const updateBlockStyle = usePosterStore((s) => s.updateBlockStyle);
  const updateBlockEffectConfig = usePosterStore((s) => s.updateBlockEffectConfig);
  const applyTextEffectPreset = usePosterStore((s) => s.applyTextEffectPreset);
  const alignBlockToCanvas = usePosterStore((s) => s.alignBlockToCanvas);
  const resetBlockLayout = usePosterStore((s) => s.resetBlockLayout);
  const resetBlockAll = usePosterStore((s) => s.resetBlockAll);
  const recordSnapshot = usePosterStore((s) => s.recordSnapshot);

  const texInputRef = useRef<HTMLInputElement>(null);

  const theme = resolveTheme(doc);
  const texConfig = resolveTextureConfig(doc);
  const texMeta = getTextureMeta(doc.texture);
  const selectedBlock = doc.blocks.find((b) => b.id === selectedBlockId && b.visible);

  const handleUploadCustomTexture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateTextureConfig({ customImage: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // 未选中文字块：展示画布比例、配色方案、质感与底图检视器
  if (!selectedBlock) {
    return (
      <aside className="w-[300px] shrink-0 studio-panel-surface border-l border-white/[0.07] flex flex-col h-full select-none z-20">
        <div className="px-3.5 py-2.5 border-b border-white/[0.07] flex items-center justify-between">
          <span className="text-[12.5px] font-semibold text-[#F5F6F8]">画布与氛围设置</span>
          <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-white/[0.05] text-[#8E95A5]">
            未选中文字
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
          {/* 画布比例与自定义宽高 */}
          <div>
            <SectionTitle>画布比例与尺寸</SectionTitle>
            <div className="grid grid-cols-3 gap-1.5 mb-2.5">
              {CANVAS_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCanvasPreset(p.id)}
                  className={`py-1.5 px-1 rounded border text-center transition-colors ${
                    doc.presetId === p.id
                      ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                      : 'bg-[#1F2126] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                  }`}
                >
                  <div className="text-[11px] font-medium truncate">{p.name}</div>
                  <div className="text-[10px] opacity-70 tabular-nums">{p.ratioLabel}</div>
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="bg-[#111214] border border-white/8 rounded px-2.5 py-1.5 flex items-center justify-between">
                <span className="text-[11px] text-[#71717A]">宽 W</span>
                <input
                  type="number"
                  value={doc.width}
                  onChange={(e) => setCustomCanvasSize(Number(e.target.value), doc.height)}
                  className="w-16 bg-transparent text-right text-[12px] text-[#E5E7EB] tabular-nums focus:outline-none"
                />
              </label>
              <label className="bg-[#111214] border border-white/8 rounded px-2.5 py-1.5 flex items-center justify-between">
                <span className="text-[11px] text-[#71717A]">高 H</span>
                <input
                  type="number"
                  value={doc.height}
                  onChange={(e) => setCustomCanvasSize(doc.width, Number(e.target.value))}
                  className="w-16 bg-transparent text-right text-[12px] text-[#E5E7EB] tabular-nums focus:outline-none"
                />
              </label>
            </div>
          </div>

          {/* 配色方案 */}
          <div className="pt-3 border-t border-white/8">
            <div className="flex items-center justify-between mb-2">
              <SectionTitle>设计师配色板</SectionTitle>
              <button
                type="button"
                onClick={invertThemeColors}
                className="flex items-center gap-1 text-[11px] text-[#93C5FD] hover:text-white mb-2"
              >
                <ArrowLeftRight className="w-3 h-3" />
                <span>明暗反转</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 mb-3">
              {COLOR_THEMES.map((t) => {
                const active = doc.themeId === t.id && Object.keys(doc.customThemeColors).length === 0;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id)}
                    className={`flex items-center gap-2 p-2 rounded border text-left transition-colors ${
                      active
                        ? 'bg-[#23262E] border-[#3B82F6]'
                        : 'bg-[#1F2126] border-white/8 hover:border-white/18'
                    }`}
                  >
                    <div className="flex -space-x-1 shrink-0">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: t.bg }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: t.primary }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-white/20"
                        style={{ backgroundColor: t.accent }}
                      />
                    </div>
                    <span className="text-[11px] text-[#E5E7EB] truncate">{t.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 自定义色板微调 */}
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['bg', '画布底色'],
                  ['primary', '主文字'],
                  ['secondary', '辅文字'],
                  ['accent', '强调色'],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="bg-[#111214] border border-white/8 rounded p-1.5 flex flex-col items-center gap-1 cursor-pointer hover:border-white/20"
                >
                  <input
                    type="color"
                    value={theme[key]}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) => setCustomThemeColor(key, e.target.value)}
                    className="w-6 h-5 rounded border-0 bg-transparent cursor-pointer p-0"
                  />
                  <span className="text-[10px] text-[#9CA3AF]">{label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 材质肌理与版式装饰 */}
          <div className="pt-3 border-t border-white/8 space-y-3">
            <div className="flex items-center justify-between">
              <SectionTitle>材质肌理与质感</SectionTitle>
              <button
                type="button"
                onClick={resetTextureConfig}
                className="flex items-center gap-1 text-[11px] text-[#9CA3AF] hover:text-white mb-2"
                title="重置全部材质与氛围参数"
              >
                <RotateCcw className="w-3 h-3" />
                <span>重置参数</span>
              </button>
            </div>

            {/* 12 种程序化/自定义材质网格 */}
            <div className="grid grid-cols-3 gap-1.5">
              {TEXTURE_OPTIONS.map((tex) => (
                <button
                  key={tex.id}
                  type="button"
                  onClick={() => setTexture(tex.id)}
                  className={`py-1.5 px-1 rounded text-[11px] border transition-colors truncate ${
                    doc.texture === tex.id
                      ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                      : 'bg-[#1F2126] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                  }`}
                >
                  {tex.label}
                </button>
              ))}
            </div>

            {/* 自定义纹理上传区 */}
            {doc.texture === 'custom' && (
              <div className="bg-[#111214]/70 border border-white/8 rounded-md p-2.5 space-y-2">
                <input
                  ref={texInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadCustomTexture}
                  className="hidden"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => texInputRef.current?.click()}
                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded bg-[#23252A] hover:bg-[#2A2D34] border border-white/10 text-[11.5px] text-[#E5E7EB]"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{texConfig.customImage ? '更换纹理图' : '上传纹理图'}</span>
                  </button>
                  {texConfig.customImage && (
                    <button
                      type="button"
                      onClick={() => updateTextureConfig({ customImage: null })}
                      title="清除纹理图"
                      className="p-1.5 rounded bg-[#23252A] hover:bg-red-500/20 border border-white/10 text-[#9CA3AF] hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => updateTextureConfig({ customTile: false })}
                    className={`py-1 rounded text-[11px] border transition-colors ${
                      !texConfig.customTile
                        ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                        : 'bg-[#1F2126] border-white/8 text-[#9CA3AF]'
                    }`}
                  >
                    铺满画布
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTextureConfig({ customTile: true })}
                    className={`py-1 rounded text-[11px] border transition-colors ${
                      texConfig.customTile
                        ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                        : 'bg-[#1F2126] border-white/8 text-[#9CA3AF]'
                    }`}
                  >
                    无缝平铺
                  </button>
                </div>
              </div>
            )}

            {/* 主材质精细自定义调节 */}
            {doc.texture !== 'none' && (
              <div className="bg-[#141518] border border-white/6 rounded-lg p-2.5 space-y-2.5">
                {/* 强度 */}
                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>材质强度</span>
                    <span className="tabular-nums">{Math.round(doc.textureOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.02}
                    value={doc.textureOpacity}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) => setTextureOpacity(Number(e.target.value), true)}
                    className="studio-slider w-full"
                  />
                </div>

                {/* 密度 / 尺度 */}
                {texMeta.supportsScale && (
                  <div>
                    <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                      <span>密度 / 尺度</span>
                      <span className="tabular-nums">{texConfig.scale.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={2.5}
                      step={0.05}
                      value={texConfig.scale}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateTextureConfig({ scale: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                )}

                {/* 角度 / 方向 */}
                {texMeta.supportsAngle && (
                  <div>
                    <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                      <span>角度 / 方向</span>
                      <span className="tabular-nums">{texConfig.angle}°</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={texConfig.angle}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateTextureConfig({ angle: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                )}

                {/* 混合模式与叠加层级 */}
                <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                  <label className="block">
                    <span className="text-[10.5px] text-[#71717A] block mb-1">混合模式</span>
                    <select
                      aria-label="材质混合模式"
                      value={texConfig.blendMode}
                      onChange={(e) =>
                        updateTextureConfig({
                          blendMode: e.target.value as TextureBlendMode,
                        })
                      }
                      className="w-full bg-[#1F2126] border border-white/10 rounded px-1.5 py-1 text-[11px] text-[#E5E7EB]"
                    >
                      {TEXTURE_BLEND_MODES.map((bm) => (
                        <option key={bm.id} value={bm.id}>
                          {bm.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div>
                    <span className="text-[10.5px] text-[#71717A] block mb-1">叠加层级</span>
                    <div className="grid grid-cols-2 bg-[#1F2126] border border-white/10 rounded p-0.5">
                      <button
                        type="button"
                        onClick={() => updateTextureConfig({ layerPosition: 'over' })}
                        className={`py-0.5 rounded text-[10.5px] transition-colors ${
                          texConfig.layerPosition === 'over'
                            ? 'bg-[#3B82F6] text-white'
                            : 'text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        覆盖字
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTextureConfig({ layerPosition: 'under' })}
                        className={`py-0.5 rounded text-[10.5px] transition-colors ${
                          texConfig.layerPosition === 'under'
                            ? 'bg-[#3B82F6] text-white'
                            : 'text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        衬背景
                      </button>
                    </div>
                  </div>
                </div>

                {/* 肌理独立染色 */}
                {texMeta.supportsTint && (
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[11px] text-[#9CA3AF]">肌理染色</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateTextureConfig({ tintColor: 'auto' })}
                        className={`px-2 py-0.5 rounded text-[10.5px] border transition-colors ${
                          texConfig.tintColor === 'auto'
                            ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                            : 'bg-[#1F2126] border-white/10 text-[#9CA3AF]'
                        }`}
                      >
                        跟随主题
                      </button>
                      <input
                        aria-label="自定义肌理染色"
                        type="color"
                        value={
                          texConfig.tintColor !== 'auto'
                            ? texConfig.tintColor
                            : theme.accent
                        }
                        onPointerDown={() => recordSnapshot()}
                        onChange={(e) =>
                          updateTextureConfig({ tintColor: e.target.value }, true)
                        }
                        className="w-6 h-5 rounded border border-white/15 bg-transparent cursor-pointer p-0"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 独立复合氛围层（颗粒叠加 + 四角暗角，可叠加任意材质） */}
            <div className="bg-[#141518] border border-white/6 rounded-lg p-2.5 space-y-2">
              <div className="text-[10.5px] font-medium text-[#71717A]">
                复合质感叠加（可叠加任意主材质）
              </div>
              <div>
                <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                  <span>叠加细颗粒噪点</span>
                  <span className="tabular-nums">{Math.round(texConfig.grainOverlay * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.6}
                  step={0.02}
                  value={texConfig.grainOverlay}
                  onPointerDown={() => recordSnapshot()}
                  onChange={(e) =>
                    updateTextureConfig({ grainOverlay: Number(e.target.value) }, true)
                  }
                  className="studio-slider w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                  <span>电影感四角暗角</span>
                  <span className="tabular-nums">{Math.round(texConfig.vignette * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={0.75}
                  step={0.03}
                  value={texConfig.vignette}
                  onPointerDown={() => recordSnapshot()}
                  onChange={(e) =>
                    updateTextureConfig({ vignette: Number(e.target.value) }, true)
                  }
                  className="studio-slider w-full"
                />
              </div>
            </div>

            <div className="flex items-center justify-between bg-[#1F2126] border border-white/8 rounded-md px-2.5 py-2">
              <span className="text-[12px] text-[#E5E7EB]">显示模板几何装饰线</span>
              <button
                type="button"
                role="switch"
                aria-checked={doc.showDecorations}
                onClick={toggleDecorations}
                className={`w-8 h-4.5 rounded-full transition-colors relative ${
                  doc.showDecorations ? 'bg-[#3B82F6]' : 'bg-white/15'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                    doc.showDecorations ? 'translate-x-3.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 自定义氛围底图调整工作台 */}
          <BgImageEditor />
        </div>
      </aside>
    );
  }

  // 已选中文字块：展示精确坐标、字体排印、中文微排版与特效
  const { layout, style, hasLayoutOverride, hasStyleOverride } = resolveBlockProps(
    selectedBlock,
    doc
  );

  const currentColorValue =
    style.color === 'theme:primary'
      ? theme.primary
      : style.color === 'theme:secondary'
      ? theme.secondary
      : style.color === 'theme:accent'
      ? theme.accent
      : style.color === 'theme:bg'
      ? theme.bg
      : style.color;

  return (
    <aside className="w-[300px] shrink-0 studio-panel-surface border-l border-white/[0.07] flex flex-col h-full select-none z-20">
      {/* 顶部栏：图层名称与重置 */}
      <div className="px-3.5 py-2.5 border-b border-white/[0.07] flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[12.5px] font-semibold text-[#F3F4F6] truncate">
            {selectedBlock.label}
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/6 text-[#9CA3AF] uppercase shrink-0">
            {selectedBlock.slot}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {hasLayoutOverride && selectedBlock.slot !== 'custom' && (
            <button
              type="button"
              onClick={() => resetBlockLayout(selectedBlock.id)}
              title="重置坐标与宽高到当前大师模板默认位置"
              className="flex items-center gap-1 px-2 py-1 rounded bg-[#3B82F6]/15 hover:bg-[#3B82F6]/25 text-[#93C5FD] text-[11px] transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>重置位置</span>
            </button>
          )}
          {(hasLayoutOverride || hasStyleOverride) && (
            <button
              type="button"
              onClick={() => resetBlockAll(selectedBlock.id)}
              title="重置位置与全部样式"
              className="p-1 rounded text-[#9CA3AF] hover:text-white hover:bg-white/8"
            >
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-5">
        {/* 位置与变换 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <SectionTitle>位置与变换</SectionTitle>
            <div className="flex items-center gap-1 mb-2">
              <button
                type="button"
                onClick={() => alignBlockToCanvas(selectedBlock.id, 'center-x')}
                className="px-1.5 py-0.5 rounded bg-[#23252A] hover:bg-[#2A2D34] text-[10px] text-[#D1D5DB] border border-white/8"
              >
                水平居中
              </button>
              <button
                type="button"
                onClick={() => alignBlockToCanvas(selectedBlock.id, 'center-y')}
                className="px-1.5 py-0.5 rounded bg-[#23252A] hover:bg-[#2A2D34] text-[10px] text-[#D1D5DB] border border-white/8"
              >
                垂直居中
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                ['x', 'X', layout.x],
                ['y', 'Y', layout.y],
                ['width', '宽 W', layout.width],
                ['rotation', '旋转°', layout.rotation],
              ] as const
            ).map(([field, label, val]) => (
              <label
                key={field}
                className="bg-[#111214] border border-white/8 rounded px-2.5 py-1.5 flex items-center justify-between focus-within:border-[#3B82F6]"
              >
                <span className="text-[11px] text-[#71717A]">{label}</span>
                <input
                  type="number"
                  value={Math.round(val)}
                  onFocus={() => recordSnapshot()}
                  onChange={(e) =>
                    updateBlockLayout(
                      selectedBlock.id,
                      { [field]: Number(e.target.value) },
                      true
                    )
                  }
                  className="w-16 bg-transparent text-right text-[12px] text-[#E5E7EB] tabular-nums focus:outline-none"
                />
              </label>
            ))}
          </div>

          <div className="mt-2.5">
            <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
              <span>不透明度</span>
              <span className="tabular-nums">{Math.round(layout.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={layout.opacity}
              onPointerDown={() => recordSnapshot()}
              onChange={(e) =>
                updateBlockLayout(
                  selectedBlock.id,
                  { opacity: Number(e.target.value) },
                  true
                )
              }
              className="studio-slider w-full"
            />
          </div>
        </div>

        {/* 字体与排印 */}
        <div className="pt-3 border-t border-white/8 space-y-3">
          <SectionTitle>字体配对与微排版</SectionTitle>

          <div className="space-y-2">
            <label className="block">
              <span className="text-[11px] text-[#9CA3AF] block mb-1">中文字体</span>
              <select
                value={style.zhFontId}
                onChange={(e) =>
                  updateBlockStyle(selectedBlock.id, { zhFontId: e.target.value })
                }
                className="w-full bg-[#111214] border border-white/10 rounded px-2.5 py-1.5 text-[12px] text-[#E5E7EB] focus:outline-none focus:border-[#3B82F6]"
              >
                {CHINESE_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} · {f.license}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] text-[#9CA3AF] block mb-1">英文 / 数字配对</span>
              <select
                value={style.latinFontId}
                onChange={(e) =>
                  updateBlockStyle(selectedBlock.id, { latinFontId: e.target.value })
                }
                className="w-full bg-[#111214] border border-white/10 rounded px-2.5 py-1.5 text-[12px] text-[#E5E7EB] focus:outline-none focus:border-[#3B82F6]"
              >
                {LATIN_FONTS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.enName})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* 字号 & 字重 */}
          <div className="grid grid-cols-2 gap-2">
            <label className="bg-[#111214] border border-white/8 rounded px-2.5 py-1.5 flex items-center justify-between">
              <span className="text-[11px] text-[#71717A]">字号</span>
              <input
                type="number"
                min={10}
                max={360}
                value={style.fontSize}
                onFocus={() => recordSnapshot()}
                onChange={(e) =>
                  updateBlockStyle(
                    selectedBlock.id,
                    { fontSize: Math.max(10, Number(e.target.value)) },
                    true
                  )
                }
                className="w-14 bg-transparent text-right text-[12px] text-[#E5E7EB] tabular-nums focus:outline-none"
              />
            </label>

            <select
              aria-label="字重"
              value={style.fontWeight}
              onChange={(e) =>
                updateBlockStyle(selectedBlock.id, { fontWeight: Number(e.target.value) })
              }
              className="bg-[#111214] border border-white/8 rounded px-2 py-1.5 text-[12px] text-[#E5E7EB] focus:outline-none"
            >
              <option value={300}>300 细体</option>
              <option value={400}>400 常规</option>
              <option value={500}>500 中等</option>
              <option value={600}>600 半粗</option>
              <option value={700}>700 粗体</option>
              <option value={900}>900 特黑</option>
            </select>
          </div>

          {/* 行高与字距滑块 */}
          <div className="space-y-2">
            <div>
              <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                <span>行高 Line Height</span>
                <span className="tabular-nums">{style.lineHeight.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.85}
                max={2.4}
                step={0.02}
                value={style.lineHeight}
                onPointerDown={() => recordSnapshot()}
                onChange={(e) =>
                  updateBlockStyle(
                    selectedBlock.id,
                    { lineHeight: Number(e.target.value) },
                    true
                  )
                }
                className="studio-slider w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                <span>字距 Letter Spacing</span>
                <span className="tabular-nums">{style.letterSpacing.toFixed(2)} em</span>
              </div>
              <input
                type="range"
                min={-0.08}
                max={0.45}
                step={0.01}
                value={style.letterSpacing}
                onPointerDown={() => recordSnapshot()}
                onChange={(e) =>
                  updateBlockStyle(
                    selectedBlock.id,
                    { letterSpacing: Number(e.target.value) },
                    true
                  )
                }
                className="studio-slider w-full"
              />
            </div>
          </div>

          {/* 对齐 + 斜体/大写 */}
          <div className="flex items-center gap-1.5">
            <div className="grid grid-cols-4 flex-1 bg-[#111214] rounded border border-white/8 p-0.5">
              {(
                [
                  ['left', AlignLeft],
                  ['center', AlignCenter],
                  ['right', AlignRight],
                  ['justify', AlignJustify],
                ] as const
              ).map(([alignKey, Icon]) => (
                <button
                  key={alignKey}
                  type="button"
                  onClick={() => updateBlockStyle(selectedBlock.id, { align: alignKey })}
                  className={`py-1 flex items-center justify-center rounded transition-colors ${
                    style.align === alignKey
                      ? 'bg-[#25282E] text-white'
                      : 'text-[#71717A] hover:text-[#E5E7EB]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                updateBlockStyle(selectedBlock.id, { italic: !style.italic })
              }
              title="斜体"
              className={`p-1.5 rounded border transition-colors ${
                style.italic
                  ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                  : 'bg-[#111214] border-white/8 text-[#9CA3AF]'
              }`}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() =>
                updateBlockStyle(selectedBlock.id, { uppercase: !style.uppercase })
              }
              title="英文全大写"
              className={`px-2 py-1 rounded border text-[11px] font-semibold transition-colors ${
                style.uppercase
                  ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                  : 'bg-[#111214] border-white/8 text-[#9CA3AF]'
              }`}
            >
              AA
            </button>
          </div>
        </div>

        {/* 中文平面设计专属排版 */}
        <div className="pt-3 border-t border-white/8 space-y-2.5">
          <SectionTitle>中文排版细节</SectionTitle>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateBlockStyle(selectedBlock.id, { writingMode: 'horizontal-tb' })
              }
              className={`py-1.5 rounded text-[11.5px] border transition-colors ${
                style.writingMode === 'horizontal-tb'
                  ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                  : 'bg-[#1F2126] border-white/8 text-[#9CA3AF]'
              }`}
            >
              标准横排
            </button>
            <button
              type="button"
              onClick={() =>
                updateBlockStyle(selectedBlock.id, {
                  writingMode: 'vertical-rl',
                  tateChuYoko: true,
                })
              }
              className={`py-1.5 rounded text-[11.5px] border transition-colors ${
                style.writingMode === 'vertical-rl'
                  ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                  : 'bg-[#1F2126] border-white/8 text-[#9CA3AF]'
              }`}
            >
              右起竖排
            </button>
          </div>

          {style.writingMode === 'vertical-rl' && (
            <label className="flex items-center justify-between bg-[#1F2126] border border-white/8 rounded px-2.5 py-1.5 cursor-pointer">
              <span className="text-[11.5px] text-[#E5E7EB]">
                纵中横（年份/数字横向紧排）
              </span>
              <input
                type="checkbox"
                checked={style.tateChuYoko}
                onChange={(e) =>
                  updateBlockStyle(selectedBlock.id, { tateChuYoko: e.target.checked })
                }
                className="accent-[#3B82F6]"
              />
            </label>
          )}

          <label className="flex items-center justify-between bg-[#1F2126] border border-white/8 rounded px-2.5 py-1.5 cursor-pointer">
            <span className="text-[11.5px] text-[#E5E7EB]">中英文自动微间距（盘古之白）</span>
            <input
              type="checkbox"
              checked={style.autoPanguSpace}
              onChange={(e) =>
                updateBlockStyle(selectedBlock.id, { autoPanguSpace: e.target.checked })
              }
              className="accent-[#3B82F6]"
            />
          </label>

          <div>
            <span className="text-[11px] text-[#9CA3AF] block mb-1.5">
              局部 ==高亮== 样式
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {HIGHLIGHTS.map((hl) => (
                <button
                  key={hl.id}
                  type="button"
                  onClick={() =>
                    updateBlockStyle(selectedBlock.id, { highlightStyle: hl.id })
                  }
                  className={`py-1 rounded text-[11px] border transition-colors ${
                    style.highlightStyle === hl.id
                      ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                      : 'bg-[#1F2126] border-white/8 text-[#9CA3AF]'
                  }`}
                >
                  {hl.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 颜色、特效、混合模式与边框 */}
        <div className="pt-3 border-t border-white/8 space-y-3">
          <SectionTitle>色彩、特效与混合模式</SectionTitle>

          {/* 快捷主题色、自由取色与混合模式 */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {(
                [
                  ['theme:primary', theme.primary, '主色'],
                  ['theme:secondary', theme.secondary, '辅色'],
                  ['theme:accent', theme.accent, '强调色'],
                  ['theme:bg', theme.bg, '反白'],
                ] as const
              ).map(([token, hex, tip]) => (
                <button
                  key={token}
                  type="button"
                  title={tip}
                  onClick={() => updateBlockStyle(selectedBlock.id, { color: token })}
                  className={`w-6 h-6 rounded-full border transition-transform ${
                    style.color === token
                      ? 'border-[#3B82F6] scale-110 ring-2 ring-[#3B82F6]/40'
                      : 'border-white/25 hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <label className="flex items-center gap-1.5 bg-[#111214] border border-white/8 rounded px-2 py-1 cursor-pointer">
              <input
                type="color"
                value={currentColorValue}
                onPointerDown={() => recordSnapshot()}
                onChange={(e) =>
                  updateBlockStyle(selectedBlock.id, { color: e.target.value }, true)
                }
                className="w-4 h-4 rounded border-0 bg-transparent p-0 cursor-pointer"
              />
              <span className="text-[10.5px] text-[#9CA3AF] tabular-nums">自定义</span>
            </label>
          </div>

          <label className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-[#9CA3AF] shrink-0">图层混合模式</span>
            <select
              value={style.blendMode}
              onChange={(e) =>
                updateBlockStyle(selectedBlock.id, {
                  blendMode: e.target.value as BlendMode,
                })
              }
              className="w-40 bg-[#111214] border border-white/10 rounded px-2 py-1.5 text-[11.5px] text-[#E5E7EB]"
            >
              {BLEND_MODES.map((bm) => (
                <option key={bm.id} value={bm.id}>
                  {bm.label}
                </option>
              ))}
            </select>
          </label>

          {/* 可叠加、全参数自定义文字特效 */}
          <TextEffectEditor
            style={style}
            theme={theme}
            onApplyPreset={(preset) => applyTextEffectPreset(selectedBlock.id, preset)}
            onUpdateEffect={(partial, skip) =>
              updateBlockEffectConfig(selectedBlock.id, partial, skip)
            }
            onSnapshot={recordSnapshot}
          />

          {/* 外框与底色块 */}
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-[11px] text-[#9CA3AF] block mb-1">框线样式</span>
              <select
                value={style.borderStyle}
                onChange={(e) =>
                  updateBlockStyle(selectedBlock.id, {
                    borderStyle: e.target.value as BoxBorderStyle,
                    paddingX: e.target.value === 'none' ? 0 : Math.max(14, style.paddingX),
                    paddingY: e.target.value === 'none' ? 0 : Math.max(10, style.paddingY),
                  })
                }
                className="w-full bg-[#111214] border border-white/10 rounded px-2 py-1.5 text-[11.5px] text-[#E5E7EB]"
              >
                {BORDERS.map((bd) => (
                  <option key={bd.id} value={bd.id}>
                    {bd.label}
                  </option>
                ))}
              </select>
            </label>

            <div>
              <span className="text-[11px] text-[#9CA3AF] block mb-1">底色标签块</span>
              <div className="flex items-center gap-1">
                <select
                  value={
                    style.backgroundFill === 'none' ||
                    style.backgroundFill === 'theme:accent' ||
                    style.backgroundFill === 'theme:primary'
                      ? style.backgroundFill
                      : 'custom'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    const resolvedVal =
                      val === 'custom'
                        ? style.backgroundFill !== 'none'
                          ? resolveThemeColorToken(style.backgroundFill, theme)
                          : theme.accent
                        : val;
                    updateBlockStyle(selectedBlock.id, {
                      backgroundFill: resolvedVal,
                      paddingX:
                        resolvedVal === 'none' ? 0 : Math.max(16, style.paddingX),
                      paddingY:
                        resolvedVal === 'none' ? 0 : Math.max(10, style.paddingY),
                    });
                  }}
                  className="flex-1 min-w-0 bg-[#111214] border border-white/10 rounded px-2 py-1.5 text-[11.5px] text-[#E5E7EB]"
                >
                  <option value="none">透明无底</option>
                  <option value="theme:accent">强调底色</option>
                  <option value="theme:primary">主色反白</option>
                  <option value="custom">自定义色</option>
                </select>
                {style.backgroundFill !== 'none' && (
                  <input
                    type="color"
                    title="自定义底色颜色"
                    value={resolveThemeColorToken(style.backgroundFill, theme)}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBlockStyle(
                        selectedBlock.id,
                        { backgroundFill: e.target.value },
                        true
                      )
                    }
                    className="w-7 h-7 shrink-0 rounded border border-white/15 bg-[#111214] p-0.5 cursor-pointer"
                  />
                )}
              </div>
            </div>
          </div>

          {(style.borderStyle !== 'none' || style.backgroundFill !== 'none') && (
            <div className="bg-[#131418] border border-white/6 rounded p-2 space-y-2">
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                    <span>容器圆角</span>
                    <span className="tabular-nums">{style.boxRadius ?? 0} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    step={2}
                    value={style.boxRadius ?? 0}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBlockStyle(
                        selectedBlock.id,
                        { boxRadius: Number(e.target.value) },
                        true
                      )
                    }
                    className="studio-slider w-full"
                  />
                </div>
                {style.borderStyle !== 'none' && (
                  <label className="flex flex-col items-center gap-0.5 shrink-0 cursor-pointer">
                    <span className="text-[10px] text-[#9CA3AF]">框线色</span>
                    <input
                      type="color"
                      value={
                        style.boxBorderColor
                          ? resolveThemeColorToken(style.boxBorderColor, theme)
                          : style.borderStyle === 'left-bar'
                          ? theme.accent
                          : theme.line
                      }
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateBlockStyle(
                          selectedBlock.id,
                          { boxBorderColor: e.target.value },
                          true
                        )
                      }
                      className="w-6 h-6 rounded border border-white/15 bg-[#111214] p-0 cursor-pointer"
                    />
                  </label>
                )}
              </div>
              {style.borderStyle !== 'none' && (
                <div>
                  <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                    <span>框线粗细</span>
                    <span className="tabular-nums">
                      {style.boxBorderWidth ??
                        (style.borderStyle === 'left-bar'
                          ? 5
                          : style.borderStyle === 'full'
                          ? 2
                          : 1.5)}{' '}
                      px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={0.5}
                    value={
                      style.boxBorderWidth ??
                      (style.borderStyle === 'left-bar'
                        ? 5
                        : style.borderStyle === 'full'
                        ? 2
                        : 1.5)
                    }
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBlockStyle(
                        selectedBlock.id,
                        { boxBorderWidth: Number(e.target.value) },
                        true
                      )
                    }
                    className="studio-slider w-full"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
