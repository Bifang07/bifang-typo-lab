import {
  BackgroundTexture,
  PosterDocument,
  ResolvedBlock,
  SemanticSlot,
  TemplateDecorationType,
  TextBlock,
  TextLayoutProps,
  TextStyleProps,
} from '../types/poster';
import { ARTISTIC_MASTER_TEMPLATES } from './artisticTemplates';
import { EXPERIMENTAL_MASTER_TEMPLATES } from './experimentalTemplates';

export interface SlotComputedDefaults {
  layout: TextLayoutProps;
  style: TextStyleProps;
}

export interface TemplateLayoutVariant {
  id: string;
  name: string;
  summary: string;
  decorationVariant: string;
  getSlotDefaults: (
    slot: SemanticSlot,
    width: number,
    height: number
  ) => SlotComputedDefaults;
}

export interface MasterTemplate {
  id: string;
  name: string;
  enName: string;
  tag: string;
  description: string;
  defaultThemeId: string;
  curatedThemeIds: string[];
  defaultTexture: BackgroundTexture;
  defaultTextureOpacity: number;
  decorationType: TemplateDecorationType;
  previewColors: [string, string, string];
  variants: TemplateLayoutVariant[];
  getSlotDefaults: (
    slot: SemanticSlot,
    width: number,
    height: number
  ) => SlotComputedDefaults;
}

function makeBaseStyle(overrides: Partial<TextStyleProps> = {}): TextStyleProps {
  return {
    zhFontId: 'noto-sans-sc',
    latinFontId: 'space-grotesk',
    fontSize: 32,
    fontWeight: 500,
    lineHeight: 1.35,
    letterSpacing: 0.02,
    align: 'left',
    writingMode: 'horizontal-tb',
    tateChuYoko: false,
    autoPanguSpace: true,
    color: 'theme:primary',
    highlightStyle: 'marker',
    effect: 'none',
    blendMode: 'normal',
    italic: false,
    uppercase: false,
    backgroundFill: 'none',
    borderStyle: 'none',
    paddingX: 0,
    paddingY: 0,
    ...overrides,
  };
}

function makeBaseLayout(overrides: Partial<TextLayoutProps> = {}): TextLayoutProps {
  return {
    x: 72,
    y: 72,
    width: 600,
    rotation: 0,
    zIndex: 10,
    opacity: 1,
    ...overrides,
  };
}

function getScaleContext(w: number, h: number) {
  const isWide = w > h * 1.15;
  const s = isWide ? Math.min(w / 1600, h / 900) : Math.min(w / 1080, h / 1440);
  return { isWide, s };
}

// ============================================================================
// 1. 瑞士国际主义（3 套构图变体）
// ============================================================================
const swissClassic: TemplateLayoutVariant = {
  id: 'classic',
  name: '经典非对称',
  summary: '上题下分栏的 6 列经典瑞士网格',
  decorationVariant: 'swiss-classic',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.066);
    const uw = w - m * 2;
    const col = uw / 6;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(uw * 0.56);
      const rightX = Math.round(m + uw * 0.64);
      const rightW = Math.round(uw * 0.36);

      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: leftW, zIndex: 12 }),
            style: makeBaseStyle({
              latinFontId: 'jetbrains-mono',
              fontSize: Math.round(20 * s),
              letterSpacing: 0.14,
              uppercase: true,
              color: 'theme:accent',
            }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(m - 8 * s), width: rightW, zIndex: 11 }),
            style: makeBaseStyle({
              latinFontId: 'jetbrains-mono',
              fontSize: Math.round(42 * s),
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: -0.03,
              align: 'right',
            }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({
              latinFontId: 'space-grotesk',
              fontSize: Math.round(92 * s),
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: -0.02,
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.22), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({
              latinFontId: 'inter',
              fontSize: Math.round(28 * s),
              lineHeight: 1.5,
              borderStyle: 'top-bottom',
              paddingY: Math.round(16 * s),
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.68), width: Math.round(leftW * 0.88), zIndex: 14 }),
            style: makeBaseStyle({
              latinFontId: 'inter',
              fontSize: Math.round(22 * s),
              fontWeight: 400,
              lineHeight: 1.65,
              color: 'theme:secondary',
              highlightStyle: 'underline',
            }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h - m - 64 * s), width: rightW, zIndex: 13 }),
            style: makeBaseStyle({
              latinFontId: 'jetbrains-mono',
              fontSize: Math.round(17 * s),
              lineHeight: 1.55,
              align: 'right',
              color: 'theme:secondary',
            }),
          };
        default:
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: leftW, zIndex: 25 }),
            style: makeBaseStyle({ fontSize: Math.round(26 * s) }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(col * 3.5), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(20 * s),
            letterSpacing: 0.14,
            uppercase: true,
            color: 'theme:accent',
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + col * 4), y: m, width: Math.round(col * 2), zIndex: 11 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(52 * s),
            fontWeight: 700,
            lineHeight: 1,
            letterSpacing: -0.03,
            align: 'right',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(uw * 0.96), zIndex: 20 }),
          style: makeBaseStyle({
            latinFontId: 'space-grotesk',
            fontSize: Math.round(112 * s),
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: -0.02,
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + col * 2), y: Math.round(h * 0.545), width: Math.round(col * 4), zIndex: 15 }),
          style: makeBaseStyle({
            latinFontId: 'inter',
            fontSize: Math.round(27 * s),
            lineHeight: 1.48,
            borderStyle: 'top-bottom',
            paddingY: Math.round(16 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.725), width: Math.round(col * 3.7), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'inter',
            fontSize: Math.round(22 * s),
            fontWeight: 400,
            lineHeight: 1.65,
            color: 'theme:secondary',
            highlightStyle: 'underline',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + col * 4.15), y: Math.round(h - m - 68 * s), width: Math.round(col * 1.85), zIndex: 13 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            lineHeight: 1.55,
            letterSpacing: 0.04,
            align: 'right',
            color: 'theme:secondary',
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5), zIndex: 25 }),
          style: makeBaseStyle({ fontSize: Math.round(28 * s) }),
        };
    }
  },
};

const swissBottomAnchor: TemplateLayoutVariant = {
  id: 'bottom-anchor',
  name: '下沉巨标',
  summary: '上叙事导语 + 下半幅通栏巨型标题稳重收底',
  decorationVariant: 'swiss-bottom',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.066);
    const uw = w - m * 2;
    const col = uw / 6;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(uw * 0.36);
      const rightX = Math.round(m + uw * 0.42);
      const rightW = Math.round(uw * 0.58);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: leftW, zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), uppercase: true, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(m - 6 * s), width: rightW, zIndex: 11 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(42 * s), fontWeight: 700, align: 'right' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.22), width: leftW, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(21 * s), fontWeight: 400, lineHeight: 1.65, color: 'theme:secondary' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: leftW, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(25 * s), lineHeight: 1.5, borderStyle: 'top-bottom', paddingY: Math.round(14 * s) }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.3), width: rightW, zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(94 * s), fontWeight: 900, lineHeight: 1.06, align: 'right' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h - m - 54 * s), width: rightW, zIndex: 13 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:secondary' }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(col * 3.5), zIndex: 12 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(20 * s), letterSpacing: 0.14, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + col * 4), y: m, width: Math.round(col * 2), zIndex: 11 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(50 * s), fontWeight: 700, lineHeight: 1, align: 'right' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.165), width: Math.round(col * 2.85), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.65, color: 'theme:secondary', highlightStyle: 'underline' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + col * 3.15), y: Math.round(h * 0.165), width: Math.round(col * 2.85), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(25 * s), lineHeight: 1.5, borderStyle: 'left-bar', paddingX: Math.round(18 * s), paddingY: Math.round(4 * s) }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.49), width: uw, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(112 * s), fontWeight: 900, lineHeight: 1.08, letterSpacing: -0.02 }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 64 * s), width: uw, zIndex: 13 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), lineHeight: 1.55, align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.4), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(26 * s) }) };
    }
  },
};

const swissSplitAxis: TemplateLayoutVariant = {
  id: 'split-axis',
  name: '中轴双栏',
  summary: '50% 中轴纵线切割，左主视觉右信息流',
  decorationVariant: 'swiss-split',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.066);
    const uw = w - m * 2;
    const { s } = getScaleContext(w, h);
    const leftW = Math.round(uw * 0.46);
    const rightX = Math.round(m + uw * 0.54);
    const rightW = Math.round(uw * 0.46);

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: leftW, zIndex: 12 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), letterSpacing: 0.14, uppercase: true, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.21), width: leftW, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(82 * s), fontWeight: 900, lineHeight: 1.12, letterSpacing: -0.02 }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 96 * s), width: leftW, zIndex: 11 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(78 * s), fontWeight: 700, lineHeight: 1, letterSpacing: -0.04, color: 'theme:accent' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.22), width: rightW, zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(28 * s), lineHeight: 1.5, borderStyle: 'top-bottom', paddingY: Math.round(18 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.53), width: rightW, zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.7, color: 'theme:secondary', highlightStyle: 'underline' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h - m - 64 * s), width: rightW, zIndex: 13 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), lineHeight: 1.55, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

// ============================================================================
// 2. 现代杂志社论（3 套构图变体）
// ============================================================================
const editorialClassic: TemplateLayoutVariant = {
  id: 'classic',
  name: '中轴典雅',
  summary: '居中对称页眉页脚，大留白杂志内页感',
  decorationVariant: 'editorial-classic',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.085);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(w * 0.46);
      const rightX = Math.round(w * 0.585);
      const rightW = Math.round(w - rightX - m);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(m * 0.72), width: uw, zIndex: 12 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(20 * s), letterSpacing: 0.24, align: 'center', uppercase: true, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.19), width: rightW, zIndex: 10, opacity: 0.5 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(54 * s), fontWeight: 700, lineHeight: 1, italic: true, color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.25), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(82 * s), fontWeight: 700, lineHeight: 1.24, letterSpacing: 0.04, highlightStyle: 'accent-text' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.34), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(28 * s), fontWeight: 400, lineHeight: 1.55, italic: true }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.56), width: rightW, zIndex: 14 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.8, color: 'theme:secondary', highlightStyle: 'underline' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h - m * 1.15), width: uw, zIndex: 13 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.14, align: 'center', color: 'theme:secondary' }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: leftW }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(26 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(m * 0.8), width: uw, zIndex: 12 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(21 * s), letterSpacing: 0.24, align: 'center', uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.25), y: Math.round(h * 0.14), width: Math.round(w * 0.5), zIndex: 10, opacity: 0.5 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(48 * s), fontWeight: 700, lineHeight: 1, letterSpacing: 0.14, align: 'center', italic: true, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.1), y: Math.round(h * 0.225), width: Math.round(w * 0.8), zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(82 * s), fontWeight: 700, lineHeight: 1.22, letterSpacing: 0.04, align: 'center', highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.17), y: Math.round(h * 0.565), width: Math.round(w * 0.66), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(27 * s), fontWeight: 400, lineHeight: 1.55, letterSpacing: 0.04, align: 'center', italic: true }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.16), y: Math.round(h * 0.69), width: Math.round(w * 0.68), zIndex: 14 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.8, letterSpacing: 0.03, align: 'center', color: 'theme:secondary', highlightStyle: 'underline' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m * 1.32), width: uw, zIndex: 13 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.14, align: 'center', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.6) }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(26 * s) }) };
    }
  },
};

const editorialLeftColumn: TemplateLayoutVariant = {
  id: 'editorial-left',
  name: '左对齐专栏',
  summary: '左对齐社论主标 + 右缩进书摘栏，留白极佳',
  decorationVariant: 'editorial-left',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.085);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return editorialClassic.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(m * 0.8), width: Math.round(uw * 0.65), zIndex: 12 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(20 * s), letterSpacing: 0.2, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.7), y: Math.round(m * 0.75), width: Math.round(uw * 0.3), zIndex: 11 }),
          style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(34 * s), fontWeight: 700, italic: true, align: 'right', color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.175), width: Math.round(uw * 0.9), zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(88 * s), fontWeight: 700, lineHeight: 1.2, letterSpacing: 0.02, highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.54), width: Math.round(uw * 0.72), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(27 * s), fontWeight: 400, lineHeight: 1.55, italic: true, borderStyle: 'left-bar', paddingX: Math.round(20 * s), paddingY: Math.round(6 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.26), y: Math.round(h * 0.68), width: Math.round(uw * 0.74), zIndex: 14 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.85, color: 'theme:secondary', highlightStyle: 'underline' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m * 1.25), width: uw, zIndex: 13 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.12, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.6) }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(24 * s) }) };
    }
  },
};

const editorialFramedQuote: TemplateLayoutVariant = {
  id: 'framed-quote',
  name: '画框序言',
  summary: '外框线内上下夹框主标题，书卷仪式感极强',
  decorationVariant: 'editorial-framed',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.095);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return {
        ...editorialClassic.getSlotDefaults(slot, w, h),
      };
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(m * 0.95), width: uw, zIndex: 12 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(19 * s), letterSpacing: 0.22, align: 'center', uppercase: true, color: 'theme:accent' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.1), y: Math.round(h * 0.165), width: Math.round(uw * 0.8), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(26 * s), fontWeight: 400, lineHeight: 1.5, align: 'center', italic: true, color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.305), width: uw, zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(78 * s), fontWeight: 700, lineHeight: 1.24, align: 'center', borderStyle: 'top-bottom', paddingY: Math.round(28 * s), highlightStyle: 'accent-text' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.675), width: Math.round(uw * 0.6), zIndex: 14 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(21 * s), fontWeight: 400, lineHeight: 1.78, color: 'theme:secondary', highlightStyle: 'underline' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.66), y: Math.round(h * 0.675), width: Math.round(uw * 0.34), zIndex: 12 }),
          style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(52 * s), fontWeight: 700, italic: true, align: 'right', color: 'theme:accent' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.62), y: Math.round(h - m * 1.4), width: Math.round(uw * 0.38), zIndex: 13 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: uw }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(24 * s) }) };
    }
  },
};

// ============================================================================
// 3. 东方竖排诗意（3 套构图变体）
// ============================================================================
const zenClassic: TemplateLayoutVariant = {
  id: 'classic',
  name: '右起经典',
  summary: '自右向左传统竖列排布，左下朱砂印章收尾',
  decorationVariant: 'zen-classic',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.08);
    const { isWide, s } = getScaleContext(w, h);

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 64 * s), y: Math.round(m * 1.05), width: Math.round(64 * s), maxHeight: Math.round(h * 0.54), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(20 * s), lineHeight: 1.4, letterSpacing: 0.18, writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * (isWide ? 0.6 : 0.55)), y: Math.round(h * (isWide ? 0.13 : 0.115)), width: Math.round(w * 0.28), maxHeight: Math.round(h * (isWide ? 0.62 : 0.56)), zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round((isWide ? 72 : 76) * s), fontWeight: 700, lineHeight: 1.28, letterSpacing: 0.1, writingMode: 'vertical-rl', tateChuYoko: true, highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * (isWide ? 0.36 : 0.33)), y: Math.round(h * 0.17), width: Math.round(w * 0.15), maxHeight: Math.round(h * (isWide ? 0.52 : 0.46)), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(26 * s), fontWeight: 400, lineHeight: 1.6, letterSpacing: 0.08, writingMode: 'vertical-rl', tateChuYoko: true }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * (isWide ? 0.11 : 0.105)), y: Math.round(h * (isWide ? 0.2 : 0.225)), width: Math.round(w * 0.18), maxHeight: Math.round(h * (isWide ? 0.48 : 0.44)), zIndex: 14 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.75, letterSpacing: 0.06, writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:secondary' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m * 1.05), y: Math.round(h - m - 134 * s), width: Math.round(84 * s), maxHeight: Math.round(132 * s), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'inherit', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.15, letterSpacing: 0.08, align: 'center', writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(8 * s), paddingY: Math.round(10 * s) }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m * 1.05 + 84 * s), y: Math.round(h - m - 62 * s), width: Math.round(w * 0.55), zIndex: 13 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.1, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.35), width: Math.round(140 * s), maxHeight: Math.round(h * 0.4) }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', writingMode: 'vertical-rl', fontSize: Math.round(26 * s) }) };
    }
  },
};

const zenScrollCenter: TemplateLayoutVariant = {
  id: 'scroll-center',
  name: '屏风三折',
  summary: '三扇等宽宣纸屏风分格，中堂大竖标统领，左右屏风对角错落副标与正文',
  decorationVariant: 'zen-scroll',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.08);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.10), y: Math.round(h * 0.14), width: Math.round(56 * s), maxHeight: Math.round(h * 0.25), zIndex: 15 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(18 * s), lineHeight: 1.4, letterSpacing: 0.16, writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.14), width: Math.round(w * 0.18), maxHeight: Math.round(h * 0.62), zIndex: 22 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(68 * s), fontWeight: 700, lineHeight: 1.18, letterSpacing: 0.08, writingMode: 'vertical-rl', tateChuYoko: true, highlightStyle: 'accent-text' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.72), y: Math.round(h * 0.16), width: Math.round(w * 0.16), maxHeight: Math.round(h * 0.54), zIndex: 20 }),
            style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(23 * s), lineHeight: 1.6, writingMode: 'vertical-rl', tateChuYoko: true }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.12), y: Math.round(h * 0.42), width: Math.round(w * 0.18), maxHeight: Math.round(h * 0.46), zIndex: 18 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(19 * s), lineHeight: 1.7, writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:secondary' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.79), width: Math.round(80 * s), maxHeight: Math.round(120 * s), zIndex: 24 }),
            style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'inherit', fontSize: Math.round(20 * s), lineHeight: 1.15, align: 'center', writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(8 * s), paddingY: Math.round(10 * s) }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.69), y: Math.round(h - m - 48 * s), width: Math.round(w * 0.22), zIndex: 14 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.12), y: Math.round(h * 0.14), width: Math.round(64 * s), maxHeight: Math.round(h * 0.22), zIndex: 18 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(19 * s), lineHeight: 1.4, letterSpacing: 0.18, writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.40), y: Math.round(h * 0.16), width: Math.round(w * 0.24), maxHeight: Math.round(h * 0.58), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(84 * s), fontWeight: 700, lineHeight: 1.18, letterSpacing: 0.1, writingMode: 'vertical-rl', tateChuYoko: true, highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.72), y: Math.round(h * 0.16), width: Math.round(w * 0.16), maxHeight: Math.round(h * 0.48), zIndex: 24 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(24 * s), fontWeight: 400, lineHeight: 1.6, writingMode: 'vertical-rl', tateChuYoko: true }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.12), y: Math.round(h * 0.40), width: Math.round(w * 0.19), maxHeight: Math.round(h * 0.45), zIndex: 24 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(20 * s), fontWeight: 400, lineHeight: 1.72, writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:secondary' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.45), y: Math.round(h * 0.78), width: Math.round(86 * s), maxHeight: Math.round(132 * s), zIndex: 26 }),
          style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'inherit', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.15, align: 'center', writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(8 * s), paddingY: Math.round(10 * s) }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.67), y: Math.round(h - m - 58 * s), width: Math.round(w * 0.24), zIndex: 14 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.1, align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.35), width: Math.round(140 * s), maxHeight: Math.round(h * 0.4) }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', writingMode: 'vertical-rl', fontSize: Math.round(26 * s) }) };
    }
  },
};

const zenUpperLower: TemplateLayoutVariant = {
  id: 'upper-lower',
  name: '天地混排',
  summary: '上竖排诗题 + 下横排题跋，现代东方书卷感',
  decorationVariant: 'zen-upper-lower',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.08);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return zenClassic.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 54 * s), y: Math.round(m * 1.05), width: Math.round(54 * s), maxHeight: Math.round(h * 0.36), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(19 * s), lineHeight: 1.35, letterSpacing: 0.16, writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.105), width: Math.round(w * 0.28), maxHeight: Math.round(h * 0.37), zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(64 * s), fontWeight: 700, lineHeight: 1.24, letterSpacing: 0.08, writingMode: 'vertical-rl', tateChuYoko: true, highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.115), y: Math.round(h * 0.125), width: Math.round(w * 0.25), maxHeight: Math.round(h * 0.34), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(25 * s), fontWeight: 400, lineHeight: 1.55, writingMode: 'vertical-rl', tateChuYoko: true }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.575), width: Math.round(uw * 0.64), zIndex: 14 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(23 * s), fontWeight: 400, lineHeight: 1.85, letterSpacing: 0.04, color: 'theme:secondary', highlightStyle: 'underline' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 84 * s), y: Math.round(h * 0.575), width: Math.round(84 * s), maxHeight: Math.round(132 * s), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'inherit', fontSize: Math.round(22 * s), fontWeight: 400, lineHeight: 1.15, align: 'center', writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(8 * s), paddingY: Math.round(10 * s) }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 58 * s), width: uw, zIndex: 13 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.12, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.55), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(24 * s) }) };
    }
  },
};

// ============================================================================
// 4. 先锋视觉海报（3 套构图变体）
// ============================================================================
const brutalistClassic: TemplateLayoutVariant = {
  id: 'classic',
  name: '斜标撞色',
  summary: '斜角反白标签 + 空心大年份 + 粗线撞色分割',
  decorationVariant: 'brutalist-classic',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.055);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(w * 0.58 - m * 1.5);
      const rightX = Math.round(w * 0.58 + m * 0.6);
      const rightW = Math.round(w - rightX - m);

      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(leftW * 0.65), rotation: -2, zIndex: 25 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(20 * s), fontWeight: 700, uppercase: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(16 * s), paddingY: Math.round(9 * s) }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(m * 0.9), width: rightW, zIndex: 10 }),
            style: makeBaseStyle({ zhFontId: 'zcool-huangyou', latinFontId: 'syne', fontSize: Math.round(108 * s), fontWeight: 800, lineHeight: 0.95, effect: 'outline', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.24), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(102 * s), fontWeight: 900, lineHeight: 1.04, letterSpacing: -0.03, highlightStyle: 'pill', effect: 'retro-offset' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.34), width: rightW, zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(28 * s), fontWeight: 700, lineHeight: 1.4, borderStyle: 'left-bar', paddingX: Math.round(18 * s), paddingY: Math.round(6 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.56), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(21 * s), lineHeight: 1.55, color: 'theme:secondary' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h - m - 82 * s), width: rightW, zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700, align: 'right', uppercase: true, borderStyle: 'full', paddingX: Math.round(14 * s), paddingY: Math.round(10 * s) }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(28 * s), fontWeight: 700 }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(m * 0.95), width: Math.round(uw * 0.5), rotation: -2, zIndex: 25 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(21 * s), fontWeight: 700, letterSpacing: 0.08, uppercase: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(18 * s), paddingY: Math.round(10 * s) }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.22), y: Math.round(h * 0.125), width: Math.round(uw * 0.78), zIndex: 8, opacity: 0.9 }),
          style: makeBaseStyle({ zhFontId: 'zcool-huangyou', latinFontId: 'syne', fontSize: Math.round(116 * s), fontWeight: 800, lineHeight: 0.95, letterSpacing: -0.04, align: 'right', effect: 'outline', color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.26), width: Math.round(uw * 0.98), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(108 * s), fontWeight: 900, lineHeight: 1.04, letterSpacing: -0.03, highlightStyle: 'pill', effect: 'retro-offset' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(uw * 0.72), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(28 * s), fontWeight: 700, lineHeight: 1.4, borderStyle: 'left-bar', paddingX: Math.round(20 * s), paddingY: Math.round(6 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.76), width: Math.round(uw * 0.56), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(21 * s), lineHeight: 1.55, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.6), y: Math.round(h - m - 86 * s), width: Math.round(uw * 0.4), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700, align: 'right', uppercase: true, borderStyle: 'full', paddingX: Math.round(16 * s), paddingY: Math.round(12 * s) }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(30 * s), fontWeight: 700 }) };
    }
  },
};

const brutalistInverseBanner: TemplateLayoutVariant = {
  id: 'inverse-banner',
  name: '反白巨块',
  summary: '顶部实底反白主标题块面配右缘 -90° 竖贴空心巨号，零重叠强视觉张力',
  decorationVariant: 'brutalist-banner',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.055);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return brutalistClassic.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: uw, zIndex: 22 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(92 * s), fontWeight: 900, lineHeight: 1.08, letterSpacing: -0.02, color: 'theme:bg', backgroundFill: 'theme:primary', paddingX: Math.round(26 * s), paddingY: Math.round(22 * s), highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.48), width: Math.round(uw * 0.60), zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(26 * s), fontWeight: 700, lineHeight: 1.45, borderStyle: 'left-bar', paddingX: Math.round(16 * s), paddingY: Math.round(6 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.68), width: Math.round(uw * 0.58), zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(20 * s), lineHeight: 1.6, color: 'theme:secondary' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 258 * s), y: Math.round(h * 0.56), width: Math.round(420 * s), rotation: -90, zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'zcool-huangyou', latinFontId: 'syne', fontSize: Math.round(84 * s), fontWeight: 800, lineHeight: 0.95, letterSpacing: -0.03, align: 'center', effect: 'outline', color: 'theme:accent' }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.66), y: Math.round(h * 0.80), width: Math.round(uw * 0.34), rotation: 0, zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700, uppercase: true, align: 'right', color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(12 * s), paddingY: Math.round(8 * s) }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.62), y: Math.round(h - m - 64 * s), width: Math.round(uw * 0.38), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), fontWeight: 700, align: 'right', uppercase: true, borderStyle: 'full', paddingX: Math.round(12 * s), paddingY: Math.round(8 * s) }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(28 * s) }) };
    }
  },
};

const brutalistPosterColumn: TemplateLayoutVariant = {
  id: 'poster-column',
  name: '竖切分屏',
  summary: '左窄信息柱 + 右主视觉爆裂排版，街头海报感',
  decorationVariant: 'brutalist-column',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.055);
    const uw = w - m * 2;
    const { s } = getScaleContext(w, h);
    const leftW = Math.round(uw * 0.34);
    const rightX = Math.round(m + uw * 0.41);
    const rightW = Math.round(uw * 0.59);

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: leftW, zIndex: 25 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), fontWeight: 700, uppercase: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(14 * s), paddingY: Math.round(10 * s) }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.24), width: leftW, zIndex: 10 }),
          style: makeBaseStyle({ zhFontId: 'zcool-huangyou', latinFontId: 'syne', fontSize: Math.round(72 * s), fontWeight: 800, lineHeight: 0.95, letterSpacing: -0.04, effect: 'outline', color: 'theme:accent' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 96 * s), width: leftW, zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), fontWeight: 700, lineHeight: 1.5, uppercase: true, borderStyle: 'full', paddingX: Math.round(12 * s), paddingY: Math.round(12 * s) }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.09), width: rightW, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(92 * s), fontWeight: 900, lineHeight: 1.06, letterSpacing: -0.03, highlightStyle: 'pill', effect: 'retro-offset' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.52), width: rightW, zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(26 * s), fontWeight: 700, lineHeight: 1.45, color: 'theme:bg', backgroundFill: 'theme:primary', paddingX: Math.round(18 * s), paddingY: Math.round(14 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.72), width: rightW, zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(21 * s), lineHeight: 1.6, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.5), width: rightW }), style: makeBaseStyle({ fontSize: Math.round(26 * s) }) };
    }
  },
};

// ============================================================================
// 5. 展演活版印刷（3 套构图变体）
// ============================================================================
const exhibitionClassic: TemplateLayoutVariant = {
  id: 'classic',
  name: '三段活版表',
  summary: '经典三段表格式框线，顶部展号、中主标、底双栏',
  decorationVariant: 'exhibition-classic',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);
    const innerW = uw - 48 * s;

    if (isWide) {
      const leftW = Math.round(uw * 0.55);
      const rightX = Math.round(m + uw * 0.6 + 24 * s);
      const rightW = Math.round(uw * 0.4 - 48 * s);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(m + 18 * s), width: Math.round(innerW * 0.62), zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), letterSpacing: 0.12, uppercase: true, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 24 * s + innerW * 0.66), y: Math.round(m + 16 * s), width: Math.round(innerW * 0.34), zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(22 * s), fontWeight: 700, align: 'right' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.22), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(92 * s), fontWeight: 700, lineHeight: 1.12 }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.23), width: rightW, zIndex: 16 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(28 * s), fontWeight: 600, lineHeight: 1.48 }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.48), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(21 * s), fontWeight: 400, lineHeight: 1.65, color: 'theme:secondary' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h - m - 74 * s), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), lineHeight: 1.6, align: 'right' }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(m + 18 * s), width: Math.round(innerW * 0.62), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(20 * s), letterSpacing: 0.12, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s + innerW * 0.66), y: Math.round(m + 16 * s), width: Math.round(innerW * 0.34), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(24 * s), fontWeight: 700, align: 'right' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.19), width: Math.round(innerW), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(98 * s), fontWeight: 700, lineHeight: 1.12, letterSpacing: -0.01 }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.535), width: Math.round(innerW), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(29 * s), fontWeight: 600, lineHeight: 1.45 }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.71), width: Math.round(uw * 0.52), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(20 * s), fontWeight: 400, lineHeight: 1.65, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.61), y: Math.round(h * 0.71), width: Math.round(uw * 0.35), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), lineHeight: 1.65, align: 'right' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(26 * s) }) };
    }
  },
};

const exhibitionIndexCard: TemplateLayoutVariant = {
  id: 'index-card',
  name: '档案索引卡',
  summary: '顶部大标题格 + 中段目录条，印刷品目录卡秩序',
  decorationVariant: 'exhibition-index',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);
    const innerW = uw - 48 * s;

    if (isWide) {
      return exhibitionClassic.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(m + 24 * s), width: Math.round(innerW), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(98 * s), fontWeight: 700, lineHeight: 1.12 }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.535), width: Math.round(innerW * 0.62), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(21 * s), fontWeight: 700, letterSpacing: 0.12, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s + innerW * 0.66), y: Math.round(h * 0.525), width: Math.round(innerW * 0.34), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(38 * s), fontWeight: 700, lineHeight: 1, align: 'right' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.64), width: Math.round(uw * 0.52), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(25 * s), fontWeight: 600, lineHeight: 1.45 }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.77), width: Math.round(uw * 0.52), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(19 * s), fontWeight: 400, lineHeight: 1.6, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.61), y: Math.round(h * 0.64), width: Math.round(uw * 0.35), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), lineHeight: 1.65, align: 'right' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const exhibitionMuseumPoster: TemplateLayoutVariant = {
  id: 'museum-poster',
  name: '美术馆纵栏',
  summary: '框内 58/42 纵栏切割，左侧主标右侧展讯导览',
  decorationVariant: 'exhibition-museum',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { s } = getScaleContext(w, h);
    const innerW = uw - 48 * s;
    const leftW = Math.round(uw * 0.54 - 24 * s);
    const rightX = Math.round(m + uw * 0.58 + 20 * s);
    const rightW = Math.round(uw * 0.42 - 44 * s);

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(m + 18 * s), width: Math.round(innerW * 0.62), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), letterSpacing: 0.12, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s + innerW * 0.66), y: Math.round(m + 16 * s), width: Math.round(innerW * 0.34), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(23 * s), fontWeight: 700, align: 'right' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.21), width: leftW, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(80 * s), fontWeight: 700, lineHeight: 1.14 }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h - m - 84 * s), width: leftW, zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), lineHeight: 1.6, color: 'theme:secondary' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.45), width: rightW, zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(25 * s), fontWeight: 600, lineHeight: 1.5 }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.68), width: rightW, zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(19 * s), fontWeight: 400, lineHeight: 1.65, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

// ============================================================================
// 6. 极简画廊卡片（3 套构图变体）
// ============================================================================
const galleryClassic: TemplateLayoutVariant = {
  id: 'classic',
  name: '偏心留白',
  summary: '黄金视觉偏心，右缩进副标与正文营造呼吸感',
  decorationVariant: 'gallery-classic',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.09);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(uw * 0.52);
      const rightX = Math.round(m + uw * 0.58);
      const rightW = Math.round(uw * 0.42);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.6), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.2, uppercase: true, color: 'theme:secondary' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w - m - uw * 0.28), y: m, width: Math.round(uw * 0.28), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), fontWeight: 700, letterSpacing: 0.14, align: 'right', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.28), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(74 * s), fontWeight: 600, lineHeight: 1.24, highlightStyle: 'pill' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.3), width: rightW, zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(25 * s), fontWeight: 400, lineHeight: 1.6 }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.52), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(20 * s), fontWeight: 300, lineHeight: 1.8, color: 'theme:secondary' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h - m - 44 * s), width: uw, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), letterSpacing: 0.12, color: 'theme:secondary' }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.48), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.6), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.2, uppercase: true, color: 'theme:secondary' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - uw * 0.28), y: m, width: Math.round(uw * 0.28), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), fontWeight: 700, letterSpacing: 0.14, align: 'right', color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.26), width: Math.round(uw * 0.88), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(74 * s), fontWeight: 600, lineHeight: 1.24, letterSpacing: 0.01, highlightStyle: 'pill' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.24), y: Math.round(h * 0.56), width: Math.round(uw * 0.76), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(25 * s), fontWeight: 400, lineHeight: 1.65 }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.24), y: Math.round(h * 0.69), width: Math.round(uw * 0.76), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(21 * s), fontWeight: 300, lineHeight: 1.8, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 48 * s), width: uw, zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.12, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.48), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const galleryCenterFocus: TemplateLayoutVariant = {
  id: 'center-focus',
  name: '对角视窗',
  summary: '四角准星与中央 4:5 画芯框，底置超大浅淡年份水印，打造当代美术馆策展卡',
  decorationVariant: 'gallery-center',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.08);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return galleryClassic.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.22, uppercase: true, color: 'theme:secondary' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.08), y: Math.round(h * 0.68), width: Math.round(w * 0.84), opacity: 0.10, zIndex: 8 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(136 * s), fontWeight: 900, align: 'right', color: 'theme:primary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.14), y: Math.round(h * 0.24), width: Math.round(w * 0.72), zIndex: 22 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(78 * s), fontWeight: 700, lineHeight: 1.2, align: 'left', highlightStyle: 'pill' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.26), y: Math.round(h * 0.56), width: Math.round(w * 0.60), zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(24 * s), fontWeight: 500, lineHeight: 1.6, align: 'right', borderStyle: 'top-bottom', paddingY: Math.round(12 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.14), y: Math.round(h * 0.73), width: Math.round(w * 0.54), zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(20 * s), fontWeight: 300, lineHeight: 1.75, align: 'left', color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 44 * s), width: Math.round(uw * 0.5), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), letterSpacing: 0.1, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.48), width: uw }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const galleryBottomCard: TemplateLayoutVariant = {
  id: 'bottom-card',
  name: '底部沉降',
  summary: '上半幅留出大量呼吸空间，适合搭底图或渐变',
  decorationVariant: 'gallery-bottom',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.09);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return galleryClassic.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.6), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.2, uppercase: true, color: 'theme:secondary' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - uw * 0.28), y: m, width: Math.round(uw * 0.28), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), fontWeight: 700, letterSpacing: 0.14, align: 'right', color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.41), width: Math.round(uw * 0.92), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(68 * s), fontWeight: 600, lineHeight: 1.22, highlightStyle: 'pill' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.66), width: Math.round(uw * 0.85), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(23 * s), fontWeight: 400, lineHeight: 1.55 }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.76), width: Math.round(uw * 0.85), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(19 * s), fontWeight: 300, lineHeight: 1.72, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 44 * s), width: uw, zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), letterSpacing: 0.12, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.6) }), style: makeBaseStyle({ fontSize: Math.round(22 * s) }) };
    }
  },
};

// ============================================================================
// 7. 机能规格卡（3 套构图变体 — 源自 Pinterest 机能/游戏 UI 排版）
// ============================================================================
const cyberSpecSheet: TemplateLayoutVariant = {
  id: 'spec-sheet',
  name: '规格表',
  summary: '顶部圆角双色调视窗 + 紧缩大字 + 描边胶囊标签与 45° 导视箭头',
  decorationVariant: 'cyber-spec',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.058);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(uw * 0.54);
      const rightX = Math.round(m + uw * 0.6);
      const rightW = Math.round(uw * 0.4);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(m + 22 * s), width: Math.round(leftW * 0.65), zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), fontWeight: 700, uppercase: true, color: 'theme:bg' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(m + leftW - 220 * s), y: Math.round(m + 18 * s), width: Math.round(196 * s), zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(42 * s), fontWeight: 700, align: 'right', color: 'theme:bg' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.34), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(88 * s), fontWeight: 900, lineHeight: 1.04, letterSpacing: -0.04, highlightStyle: 'outline-pill' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: m, width: rightW, zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(25 * s), fontWeight: 700, lineHeight: 1.45, borderStyle: 'left-bar', paddingX: Math.round(16 * s), paddingY: Math.round(4 * s), highlightStyle: 'outline-pill' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.34), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(20 * s), lineHeight: 1.65, color: 'theme:secondary' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h - m - 64 * s), width: rightW, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', uppercase: true, color: 'theme:secondary' }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 28 * s), y: Math.round(m + 26 * s), width: Math.round(uw * 0.6), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(20 * s), fontWeight: 700, letterSpacing: 0.1, uppercase: true, color: 'theme:bg' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.55 - 28 * s), y: Math.round(h * 0.265 - 78 * s), width: Math.round(uw * 0.45), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(64 * s), fontWeight: 700, lineHeight: 1, letterSpacing: -0.04, align: 'right', color: 'theme:bg' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.315), width: uw, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(96 * s), fontWeight: 900, lineHeight: 1.06, letterSpacing: -0.04, highlightStyle: 'outline-pill' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.645), width: Math.round(uw * 0.68), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(26 * s), fontWeight: 600, lineHeight: 1.45, borderStyle: 'left-bar', paddingX: Math.round(18 * s), paddingY: Math.round(4 * s), highlightStyle: 'outline-pill' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.775), width: Math.round(uw * 0.54), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(20 * s), fontWeight: 400, lineHeight: 1.6, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.58), y: Math.round(h - m - 64 * s), width: Math.round(uw * 0.42), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), fontWeight: 600, lineHeight: 1.55, align: 'right', uppercase: true, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const cyberSpecSplit: TemplateLayoutVariant = {
  id: 'cyber-split',
  name: 'HUD 仪表舱',
  summary: '上全宽微斜机能大标配左下圆角高亮参数舱，构建非对称工业 HUD 视窗',
  decorationVariant: 'cyber-split',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.058);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), fontWeight: 700, uppercase: true, color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(uw * 0.58), zIndex: 22 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(82 * s), fontWeight: 900, lineHeight: 1.06, letterSpacing: -0.03, highlightStyle: 'outline-pill', effectConfig: { skewX: -6, scaleY: 1.06 } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.66), width: Math.round(uw * 0.56), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(22 * s), fontWeight: 600, borderStyle: 'top-bottom', paddingY: Math.round(10 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.64), y: Math.round(h * 0.18), width: Math.round(w - m - w * 0.64), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), lineHeight: 1.65, color: 'theme:secondary' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.62 + 24 * s), y: Math.round(h * 0.58), width: Math.round(w - m - w * 0.62 - 48 * s), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(52 * s), fontWeight: 800, color: 'theme:bg' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.62 + 24 * s), y: Math.round(h - m - 52 * s), width: Math.round(w - m - w * 0.62 - 48 * s), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(14 * s), uppercase: true, color: 'theme:bg' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(m + 4 * s), width: Math.round(uw * 0.55), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700, uppercase: true, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: uw, zIndex: 22 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(98 * s), fontWeight: 900, lineHeight: 1.06, letterSpacing: -0.03, highlightStyle: 'outline-pill', effectConfig: { skewX: -6, scaleY: 1.06 } }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h * 0.61), width: Math.round(uw * 0.36), zIndex: 26 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(62 * s), fontWeight: 800, lineHeight: 1, letterSpacing: -0.04, color: 'theme:bg' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 24 * s), y: Math.round(h - m - 88 * s), width: Math.round(uw * 0.36), zIndex: 26 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), uppercase: true, color: 'theme:bg' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.46), y: Math.round(h * 0.57), width: Math.round(uw * 0.54), zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(25 * s), fontWeight: 600, lineHeight: 1.48, borderStyle: 'top-bottom', paddingY: Math.round(14 * s), highlightStyle: 'outline-pill' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.46), y: Math.round(h * 0.74), width: Math.round(uw * 0.54), zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), lineHeight: 1.65, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: uw }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const cyberStarGlow: TemplateLayoutVariant = {
  id: 'star-glow',
  name: '星芒光晕',
  summary: '居中内凹四芒星光晕衬底 + 紧缩居中机能排印',
  decorationVariant: 'cyber-star',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.06);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return cyberSpecSheet.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.6), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), fontWeight: 700, letterSpacing: 0.14, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.64), y: m, width: Math.round(uw * 0.36), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(32 * s), fontWeight: 700, lineHeight: 1, align: 'right' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.27), width: uw, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(92 * s), fontWeight: 900, lineHeight: 1.08, letterSpacing: -0.03, align: 'center', highlightStyle: 'pill' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.64), width: Math.round(uw * 0.46), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(24 * s), fontWeight: 600, lineHeight: 1.5, borderStyle: 'left-bar', paddingX: Math.round(16 * s), paddingY: Math.round(4 * s), highlightStyle: 'outline-pill' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.52), y: Math.round(h * 0.64), width: Math.round(uw * 0.48), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), lineHeight: 1.65, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 52 * s), width: uw, zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'center', letterSpacing: 0.14, uppercase: true, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

// ============================================================================
// 8. 物语黑框（3 套构图变体 — 源自 Pinterest 日系宽框与撞色海报）
// ============================================================================
const matteWindow: TemplateLayoutVariant = {
  id: 'matte-window',
  name: '宽黑画框',
  summary: '极宽深色外框包裹浅色画芯，框内上下嵌入微字角标',
  decorationVariant: 'matte-window',
  getSlotDefaults: (slot, w, h) => {
    const frame = Math.round(Math.min(w, h) * 0.088);
    const pad = frame + Math.round(Math.min(w, h) * 0.045);
    const coreW = w - pad * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(coreW * 0.5);
      const rightX = Math.round(pad + coreW * 0.56);
      const rightW = Math.round(coreW * 0.44);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: frame, y: Math.round(frame * 0.34), width: w - frame * 2, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), letterSpacing: 0.22, align: 'center', uppercase: true, color: 'theme:bg' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: pad, y: Math.round(h * 0.23), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(68 * s), fontWeight: 700, lineHeight: 1.24, letterSpacing: 0.12, highlightStyle: 'accent-text' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.25), width: rightW, zIndex: 16 }),
            style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(24 * s), lineHeight: 1.55, italic: true }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.48), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(19 * s), lineHeight: 1.75, color: 'theme:secondary' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h - pad - 44 * s), width: rightW, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(36 * s), fontWeight: 700, italic: true, align: 'right', color: 'theme:accent' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: frame, y: Math.round(h - frame * 0.72), width: w - frame * 2, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(13 * s), letterSpacing: 0.14, align: 'center', color: 'theme:bg' }),
          };
        default:
          return { layout: makeBaseLayout({ x: pad, y: Math.round(h * 0.45), width: leftW }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(22 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: frame, y: Math.round(frame * 0.34), width: w - frame * 2, zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.24, align: 'center', uppercase: true, color: 'theme:bg' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: pad, y: Math.round(h * 0.195), width: coreW, zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(70 * s), fontWeight: 700, lineHeight: 1.26, letterSpacing: 0.12, align: 'center', highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(pad + coreW * 0.08), y: Math.round(h * 0.51), width: Math.round(coreW * 0.84), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(24 * s), lineHeight: 1.55, align: 'center', italic: true }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: pad, y: Math.round(h * 0.65), width: Math.round(coreW * 0.66), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(19 * s), lineHeight: 1.75, color: 'theme:secondary', highlightStyle: 'underline' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(pad + coreW * 0.69), y: Math.round(h * 0.65), width: Math.round(coreW * 0.31), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(44 * s), fontWeight: 700, italic: true, align: 'right', color: 'theme:accent' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: frame, y: Math.round(h - frame * 0.76), width: w - frame * 2, zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(13 * s), lineHeight: 1.35, letterSpacing: 0.14, align: 'center', color: 'theme:bg' }),
        };
      default:
        return { layout: makeBaseLayout({ x: pad, y: Math.round(h * 0.45), width: coreW }), style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(22 * s) }) };
    }
  },
};

const matteColorSplit: TemplateLayoutVariant = {
  id: 'color-split',
  name: '撞色对切',
  summary: '50/50 极简实色对半切割，下反白高对比排版',
  decorationVariant: 'matte-split',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(w * 0.5 - m * 1.6);
      const rightX = Math.round(w * 0.5 + m * 0.6);
      const rightW = Math.round(w * 0.5 - m * 1.6);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: leftW, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.14, uppercase: true, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: rightX, y: m, width: rightW, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(38 * s), fontWeight: 700, align: 'right', color: 'theme:bg' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.24), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(82 * s), fontWeight: 700, lineHeight: 1.15 }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.26), width: rightW, zIndex: 16 }),
            style: makeBaseStyle({ zhFontId: 'noto-sans-sc', latinFontId: 'inter', fontSize: Math.round(27 * s), fontWeight: 600, lineHeight: 1.5, color: 'theme:bg' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.52), width: rightW, zIndex: 15, opacity: 0.85 }),
            style: makeBaseStyle({ zhFontId: 'noto-sans-sc', latinFontId: 'inter', fontSize: Math.round(21 * s), lineHeight: 1.7, color: 'theme:bg' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h - m - 58 * s), width: rightW, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:bg' }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.6), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), letterSpacing: 0.16, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.66), y: m, width: Math.round(uw * 0.34), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(38 * s), fontWeight: 700, lineHeight: 1, align: 'right', color: 'theme:primary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: uw, zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(90 * s), fontWeight: 700, lineHeight: 1.15, highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.555), width: Math.round(uw * 0.86), zIndex: 18 }),
          style: makeBaseStyle({ zhFontId: 'noto-sans-sc', latinFontId: 'inter', fontSize: Math.round(28 * s), fontWeight: 600, lineHeight: 1.5, color: 'theme:bg', highlightStyle: 'underline' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.7), width: Math.round(uw * 0.72), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'noto-sans-sc', latinFontId: 'inter', fontSize: Math.round(21 * s), fontWeight: 400, lineHeight: 1.75, color: 'theme:bg' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 58 * s), width: uw, zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:bg' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const matteCinemaFilm: TemplateLayoutVariant = {
  id: 'cinema-film',
  name: '胶片物语',
  summary: '左右 35mm 胶片齿孔暗轨配中央宽银幕画幅，主标沉底字幕化排印',
  decorationVariant: 'matte-cinema',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.07);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return matteColorSplit.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(118 * s), y: Math.round(h * 0.105), width: Math.round(w * 0.42), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.14, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - 118 * s - 240 * s), y: Math.round(h * 0.098), width: Math.round(240 * s), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(34 * s), fontWeight: 700, italic: true, align: 'right', color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(118 * s), y: Math.round(h * 0.42), width: Math.round(w - 236 * s), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(78 * s), fontWeight: 700, lineHeight: 1.18, italic: true, align: 'center', highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(140 * s), y: Math.round(h * 0.72), width: Math.round(w - 280 * s), zIndex: 24 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(24 * s), lineHeight: 1.5, italic: true, align: 'center' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(140 * s), y: Math.round(h * 0.81), width: Math.round(w - 280 * s), zIndex: 24 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(18 * s), lineHeight: 1.72, align: 'center', color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(140 * s), y: Math.round(h - 54 * s), width: Math.round(w - 280 * s), zIndex: 26 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(14 * s), align: 'center', color: 'theme:bg', letterSpacing: 0.14 }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

// ============================================================================
// 9. 建筑索引（3 套构图变体 — 源自 Pinterest 建筑工程目录与叠圆海报）
// ============================================================================
const archTimelineIndex: TemplateLayoutVariant = {
  id: 'timeline-index',
  name: '目录刻度',
  summary: '克制工程目录双栏 + 底部 1px 建筑水平刻度时间轴',
  decorationVariant: 'arch-timeline',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const leftW = Math.round(uw * 0.46);
      const rightX = Math.round(m + uw * 0.52);
      const rightW = Math.round(uw * 0.48);
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: leftW, zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.16, uppercase: true, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: rightX, y: m, width: rightW, zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(24 * s), fontWeight: 700, align: 'right' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: leftW, zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(78 * s), fontWeight: 700, lineHeight: 1.12 }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.2), width: rightW, zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(25 * s), fontWeight: 600, lineHeight: 1.5 }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: rightX, y: Math.round(h * 0.44), width: rightW, zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(20 * s), lineHeight: 1.7, color: 'theme:secondary' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.855), width: uw, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), letterSpacing: 0.12, color: 'theme:secondary' }),
          };
        default:
          return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: leftW }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.62), zIndex: 12 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.18, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.66), y: m, width: Math.round(uw * 0.34), zIndex: 12 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(24 * s), fontWeight: 700, align: 'right' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.155), width: uw, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(86 * s), fontWeight: 700, lineHeight: 1.12, letterSpacing: -0.02 }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.535), width: Math.round(uw * 0.45), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(24 * s), fontWeight: 600, lineHeight: 1.5 }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.52), y: Math.round(h * 0.535), width: Math.round(uw * 0.48), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(20 * s), fontWeight: 400, lineHeight: 1.7, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.85), width: uw, zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.1, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const archTriColumnCircles: TemplateLayoutVariant = {
  id: 'tri-column-circles',
  name: '叠圆实验',
  summary: '半透明几何正圆叠层 + 顶右微正文 + 强张力主标',
  decorationVariant: 'arch-circles',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return archTimelineIndex.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.46), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.16, uppercase: true, color: 'theme:accent' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.52), y: m, width: Math.round(uw * 0.48), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(18 * s), lineHeight: 1.55, align: 'right', color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.255), width: uw, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(102 * s), fontWeight: 900, lineHeight: 1.04, letterSpacing: -0.04 }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.65), width: Math.round(uw * 0.56), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(25 * s), fontWeight: 500, lineHeight: 1.5, borderStyle: 'left-bar', paddingX: Math.round(18 * s), paddingY: Math.round(4 * s) }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + uw * 0.6), y: Math.round(h * 0.65), width: Math.round(uw * 0.4), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(72 * s), fontWeight: 700, lineHeight: 1, letterSpacing: -0.04, align: 'right', color: 'theme:accent' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 58 * s), width: uw, zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.1, color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: m, y: Math.round(h * 0.5), width: Math.round(uw * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const archPerimeterFrame: TemplateLayoutVariant = {
  id: 'perimeter-frame',
  name: '四隅围框',
  summary: '跨压粗黑边框的居中标题 + 框外双侧竖排边栏文字',
  decorationVariant: 'arch-perimeter',
  getSlotDefaults: (slot, w, h) => {
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      return archTimelineIndex.getSlotDefaults(slot, w, h);
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.045), y: Math.round(h * 0.2), width: Math.round(w * 0.06), maxHeight: Math.round(h * 0.64), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), letterSpacing: 0.18, uppercase: true, writingMode: 'vertical-rl', tateChuYoko: false, color: 'theme:primary' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.905), y: Math.round(h * 0.2), width: Math.round(w * 0.06), maxHeight: Math.round(h * 0.45), zIndex: 15 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(28 * s), fontWeight: 700, letterSpacing: 0.12, writingMode: 'vertical-rl', tateChuYoko: false, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.18), y: Math.round(h * 0.085), width: Math.round(w * 0.64), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(64 * s), fontWeight: 700, lineHeight: 1.2, align: 'center', backgroundFill: 'theme:bg', paddingX: Math.round(20 * s), paddingY: Math.round(8 * s), highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.21), y: Math.round(h * 0.44), width: Math.round(w * 0.58), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(25 * s), fontWeight: 500, lineHeight: 1.55, align: 'center' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.21), y: Math.round(h * 0.60), width: Math.round(w * 0.58), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'noto-sans-sc', latinFontId: 'inter', fontSize: Math.round(20 * s), lineHeight: 1.75, align: 'center', color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.14), y: Math.round(h * 0.885), width: Math.round(w * 0.72), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.16, align: 'center', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.2), y: Math.round(h * 0.5), width: Math.round(w * 0.6) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

// ============================================================================
// 9 套基础风格的「标题在画面右侧」专属构图变体
// ============================================================================
const swissRightCantilever: TemplateLayoutVariant = {
  id: 'right-cantilever',
  name: '右翼悬挑',
  summary: '反转 6 列瑞士网格，左侧留白与标尺刻度，右侧悬挑右对齐巨标与双线副标',
  decorationVariant: 'swiss-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.066);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.34), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.14, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(uw * 0.34), opacity: 0.25, zIndex: 10 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(64 * s), fontWeight: 800, color: 'theme:accent' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: Math.round(uw * 0.34), zIndex: 16 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), lineHeight: 1.72, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.13), width: Math.round(w - m - w * 0.42), zIndex: 22 }),
            style: makeBaseStyle({ fontSize: Math.round(82 * s), fontWeight: 900, lineHeight: 1.06, align: 'right' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.62), width: Math.round(w - m - w * 0.46), zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(23 * s), fontWeight: 700, align: 'right', borderStyle: 'top-bottom', paddingY: Math.round(10 * s) }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.58), y: h - m - Math.round(44 * s), width: Math.round(w - m - w * 0.58), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.36), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.14, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.14), width: Math.round(320 * s), opacity: 0.25, zIndex: 10 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(78 * s), fontWeight: 800, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.36), y: Math.round(h * 0.16), width: Math.round(w - m - w * 0.36), zIndex: 22 }),
          style: makeBaseStyle({ fontSize: Math.round(96 * s), fontWeight: 900, lineHeight: 1.06, align: 'right', highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.56), width: Math.round(w - m - w * 0.42), zIndex: 20 }),
          style: makeBaseStyle({ fontSize: Math.round(26 * s), fontWeight: 700, lineHeight: 1.5, align: 'right', borderStyle: 'top-bottom', paddingY: Math.round(12 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.72), width: Math.round(uw * 0.48), zIndex: 16 }),
          style: makeBaseStyle({ fontSize: Math.round(21 * s), lineHeight: 1.7, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h - m - 58 * s), width: Math.round(w - m - w * 0.56), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.4), y: Math.round(h * 0.45), width: Math.round(w * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const editorialRightFolio: TemplateLayoutVariant = {
  id: 'right-margin-folio',
  name: '右栏书韵',
  summary: '高端杂志跨页右页排版，左窄装订边栏引文，右侧典雅右对齐宋体大主标',
  decorationVariant: 'editorial-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.08);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.24), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), letterSpacing: 0.16, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(w * 0.24), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(40 * s), italic: true, color: 'theme:accent' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.52), width: Math.round(w * 0.24), zIndex: 14 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(18 * s), lineHeight: 1.75, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.38), y: Math.round(h * 0.15), width: Math.round(w - m - w * 0.38), zIndex: 22 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(74 * s), fontWeight: 700, lineHeight: 1.18, align: 'right' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.62), width: Math.round(w - m - w * 0.42), zIndex: 18 }),
            style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', fontSize: Math.round(23 * s), italic: true, align: 'right' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.46), y: h - m - Math.round(40 * s), width: Math.round(w - m - w * 0.46), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(14 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.26), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.16, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(w * 0.26), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(44 * s), fontWeight: 700, italic: true, color: 'theme:accent' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: Math.round(w * 0.27), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(19 * s), lineHeight: 1.78, color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.40), y: Math.round(h * 0.17), width: Math.round(w - m - w * 0.40), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(84 * s), fontWeight: 700, lineHeight: 1.2, align: 'right', highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.56), width: Math.round(w - m - w * 0.44), zIndex: 18 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(25 * s), lineHeight: 1.55, italic: true, align: 'right' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h - m - 48 * s), width: Math.round(w - m - w * 0.44), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.4), y: Math.round(h * 0.45), width: Math.round(w * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const zenRightCliff: TemplateLayoutVariant = {
  id: 'right-cliff-seal',
  name: '右崖题壁',
  summary: '左半幅极简大留白配左下横排题跋与朱砂印，右侧紧贴画壁竖排 92px 极高诗题',
  decorationVariant: 'zen-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.08);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.72), y: Math.round(h * 0.11), width: Math.round(w * 0.22), maxHeight: Math.round(h * 0.78), zIndex: 22 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(74 * s), fontWeight: 700, lineHeight: 1.16, writingMode: 'vertical-rl', tateChuYoko: true, highlightStyle: 'accent-text' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.15), width: Math.round(w * 0.12), maxHeight: Math.round(h * 0.60), zIndex: 18 }),
            style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(23 * s), writingMode: 'vertical-rl', tateChuYoko: true }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(80 * s), maxHeight: Math.round(124 * s), zIndex: 24 }),
            style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'inherit', fontSize: Math.round(20 * s), align: 'center', writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(8 * s), paddingY: Math.round(10 * s) }),
          };
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 96 * s), y: Math.round(m + 8 * s), width: Math.round(w * 0.30), zIndex: 15 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:secondary' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.58), width: Math.round(w * 0.42), zIndex: 16 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(19 * s), lineHeight: 1.78, color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(w * 0.42), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.64), y: Math.round(h * 0.10), width: Math.round(w * 0.28), maxHeight: Math.round(h * 0.78), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(92 * s), fontWeight: 700, lineHeight: 1.15, letterSpacing: 0.08, writingMode: 'vertical-rl', tateChuYoko: true, highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.16), width: Math.round(w * 0.14), maxHeight: Math.round(h * 0.52), zIndex: 18 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(24 * s), lineHeight: 1.6, writingMode: 'vertical-rl', tateChuYoko: true }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m * 1.1), y: Math.round(m * 1.1), width: Math.round(84 * s), maxHeight: Math.round(132 * s), zIndex: 24 }),
          style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'inherit', fontSize: Math.round(22 * s), lineHeight: 1.15, align: 'center', writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(8 * s), paddingY: Math.round(10 * s) }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m * 1.1 + 104 * s), y: Math.round(m * 1.18), width: Math.round(w * 0.28), zIndex: 15 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.12, color: 'theme:secondary' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m * 1.1), y: Math.round(h * 0.68), width: Math.round(w * 0.44), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(21 * s), lineHeight: 1.82, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(m * 1.1), y: Math.round(h - m - 52 * s), width: Math.round(w * 0.44), zIndex: 14 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.6), y: Math.round(h * 0.2), width: Math.round(w * 0.3) }), style: makeBaseStyle({ writingMode: 'vertical-rl', fontSize: Math.round(26 * s) }) };
    }
  },
};

const brutalistRightBlock: TemplateLayoutVariant = {
  id: 'right-slanted-block',
  name: '右切反白',
  summary: '左上空心巨号与斜框导语，右下 -3° 斜切反白重锤主标题块，形成强烈对角重压',
  decorationVariant: 'brutalist-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.055);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.36), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), fontWeight: 700, uppercase: true, backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(12 * s), paddingY: Math.round(8 * s) }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(uw * 0.38), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(86 * s), fontWeight: 900, effect: 'outline', color: 'theme:accent' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.44), width: Math.round(uw * 0.38), rotation: 2, zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), fontWeight: 700, borderStyle: 'full', paddingX: Math.round(14 * s), paddingY: Math.round(10 * s) }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.16), width: Math.round(w - m - w * 0.44), rotation: -3, zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(80 * s), fontWeight: 900, lineHeight: 1.06, align: 'right', color: 'theme:bg', backgroundFill: 'theme:primary', paddingX: Math.round(24 * s), paddingY: Math.round(20 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.72), width: Math.round(uw * 0.42), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.58), y: h - m - Math.round(48 * s), width: Math.round(w - m - w * 0.58), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', borderStyle: 'full', paddingX: Math.round(12 * s), paddingY: Math.round(6 * s) }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.44), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700, uppercase: true, backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(12 * s), paddingY: Math.round(8 * s) }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.12), width: Math.round(460 * s), zIndex: 16 }),
          style: makeBaseStyle({ zhFontId: 'zcool-huangyou', latinFontId: 'syne', fontSize: Math.round(104 * s), fontWeight: 900, lineHeight: 0.95, effect: 'outline', color: 'theme:accent' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.27), width: Math.round(uw * 0.56), rotation: 2, zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(25 * s), fontWeight: 700, lineHeight: 1.45, borderStyle: 'full', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.30), y: Math.round(h * 0.45), width: Math.round(w - m - w * 0.30), rotation: -3, zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(88 * s), fontWeight: 900, lineHeight: 1.06, align: 'right', color: 'theme:bg', backgroundFill: 'theme:primary', paddingX: Math.round(24 * s), paddingY: Math.round(22 * s), highlightStyle: 'accent-text' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.77), width: Math.round(uw * 0.48), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), lineHeight: 1.62, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.58), y: Math.round(h - m - 60 * s), width: Math.round(w - m - w * 0.58), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), fontWeight: 700, align: 'right', uppercase: true, borderStyle: 'full', paddingX: Math.round(12 * s), paddingY: Math.round(8 * s) }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.35), y: Math.round(h * 0.45), width: Math.round(w * 0.55) }), style: makeBaseStyle({ fontSize: Math.round(28 * s), align: 'right' }) };
    }
  },
};

const exhibitionRightStub: TemplateLayoutVariant = {
  id: 'right-ticket-stub',
  name: '右联展票',
  summary: '左 36% 撕裂虚线窄票根配展号正文，右 60% 主票面右对齐活版大标题',
  decorationVariant: 'exhibition-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 20 * s), y: Math.round(m + 18 * s), width: Math.round(uw * 0.28), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(44 * s), fontWeight: 800, color: 'theme:accent' }),
          };
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 20 * s), y: Math.round(h * 0.22), width: Math.round(uw * 0.26), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:secondary' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 20 * s), y: Math.round(h * 0.52), width: Math.round(uw * 0.28), zIndex: 16 }),
            style: makeBaseStyle({ fontSize: Math.round(17 * s), lineHeight: 1.7, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.40), y: Math.round(h * 0.14), width: Math.round(w - m - 24 * s - w * 0.40), zIndex: 22 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(76 * s), fontWeight: 700, lineHeight: 1.14, align: 'right' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.40), y: Math.round(h * 0.62), width: Math.round(w - m - 24 * s - w * 0.40), zIndex: 18 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(23 * s), align: 'right' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.40), y: h - m - Math.round(48 * s), width: Math.round(w - m - 24 * s - w * 0.40), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 20 * s), y: Math.round(m + 24 * s), width: Math.round(uw * 0.30), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(52 * s), fontWeight: 800, color: 'theme:accent' }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 20 * s), y: Math.round(h * 0.17), width: Math.round(uw * 0.28), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.14, color: 'theme:secondary' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 20 * s), y: Math.round(h * 0.58), width: Math.round(uw * 0.28), zIndex: 16 }),
          style: makeBaseStyle({ fontSize: Math.round(18 * s), lineHeight: 1.72, color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.41), y: Math.round(h * 0.14), width: Math.round(w - m - 24 * s - w * 0.41), zIndex: 22 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(86 * s), fontWeight: 700, lineHeight: 1.15, align: 'right', highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.41), y: Math.round(h * 0.59), width: Math.round(w - m - 24 * s - w * 0.41), zIndex: 18 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(25 * s), lineHeight: 1.55, align: 'right' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.41), y: Math.round(h - m - 64 * s), width: Math.round(w - m - 24 * s - w * 0.41), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.45), width: Math.round(w * 0.48) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const galleryRightPlaque: TemplateLayoutVariant = {
  id: 'right-gallery-plaque',
  name: '右墙展签',
  summary: '左侧纯粹虚线展位呼吸空间，右侧展墙铭牌式右对齐主标与精致标尺线',
  decorationVariant: 'gallery-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.075);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.34), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.2, uppercase: true, color: 'theme:secondary' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.68), width: Math.round(w * 0.34), zIndex: 16 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), fontWeight: 300, lineHeight: 1.75, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.16), width: Math.round(w - m - w * 0.44), zIndex: 22 }),
            style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(72 * s), fontWeight: 600, lineHeight: 1.18, align: 'right', highlightStyle: 'pill' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.48), y: Math.round(h * 0.58), width: Math.round(w - m - w * 0.48), zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), align: 'right' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.68), y: Math.round(h * 0.74), width: Math.round(w - m - w * 0.68), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(32 * s), fontWeight: 700, align: 'right', color: 'theme:accent' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.54), y: h - m - Math.round(40 * s), width: Math.round(w - m - w * 0.54), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.34), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.22, uppercase: true, color: 'theme:secondary' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.72), width: Math.round(w * 0.34), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(19 * s), fontWeight: 300, lineHeight: 1.78, color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.22), width: Math.round(w - m - w * 0.44), zIndex: 22 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(76 * s), fontWeight: 600, lineHeight: 1.2, align: 'right', highlightStyle: 'pill' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.56), width: Math.round(w - m - w * 0.46), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'inter', fontSize: Math.round(23 * s), lineHeight: 1.6, align: 'right' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.66), y: Math.round(h * 0.76), width: Math.round(w - m - w * 0.66), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(34 * s), fontWeight: 700, align: 'right', color: 'theme:accent' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.50), y: Math.round(h - m - 48 * s), width: Math.round(w - m - w * 0.50), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.45), y: Math.round(h * 0.45), width: Math.round(w * 0.48) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const cyberRightBay: TemplateLayoutVariant = {
  id: 'right-radar-bay',
  name: '右舷舱门',
  summary: '右上 58% 大圆角高亮实色舱内嵌反白右对齐大标，左栏雷达坐标与底栏参数流',
  decorationVariant: 'cyber-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.058);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.28), width: Math.round(w * 0.28), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), fontWeight: 700, color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.42), width: Math.round(w * 0.28), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(46 * s), fontWeight: 800, color: 'theme:accent' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.66), width: Math.round(w * 0.30), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.39), y: Math.round(h * 0.14), width: Math.round(w - m - 28 * s - w * 0.39), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(78 * s), fontWeight: 900, lineHeight: 1.08, align: 'right', color: 'theme:bg' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.62), width: Math.round(w - m - 28 * s - w * 0.42), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), fontWeight: 600, align: 'right', color: 'theme:bg' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: h - m - Math.round(48 * s), width: Math.round(w - m - 28 * s - w * 0.56), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(14 * s), align: 'right', color: 'theme:bg' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.24), width: Math.round(w * 0.28), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700, uppercase: true, color: 'theme:accent' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.36), width: Math.round(w * 0.28), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(48 * s), fontWeight: 800, color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.39), y: Math.round(h * 0.11), width: Math.round(w - m - 28 * s - w * 0.39), zIndex: 24 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(78 * s), fontWeight: 900, lineHeight: 1.08, align: 'right', color: 'theme:bg' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.30), y: Math.round(h * 0.60), width: Math.round(w - m - w * 0.30), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'space-grotesk', fontSize: Math.round(25 * s), fontWeight: 600, align: 'right', borderStyle: 'top-bottom', paddingY: Math.round(12 * s), highlightStyle: 'outline-pill' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.74), width: Math.round(uw * 0.56), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(19 * s), lineHeight: 1.66, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.60), y: Math.round(h - m - 54 * s), width: Math.round(w - m - w * 0.60), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.4), y: Math.round(h * 0.2), width: Math.round(w * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const matteRightWing: TemplateLayoutVariant = {
  id: 'right-monochrome-wing',
  name: '右翼暗幕',
  summary: '左右 40/60 竖向暗幕对切，左翼浅底副标正文，右翼全高暗幕内反白斜体衬线大标',
  decorationVariant: 'matte-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.30), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.14, color: 'theme:accent' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.34), width: Math.round(w * 0.30), zIndex: 20 }),
            style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', fontSize: Math.round(22 * s), lineHeight: 1.55 }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.64), width: Math.round(w * 0.30), zIndex: 18 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(17 * s), lineHeight: 1.72, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.14), width: Math.round(w - m - w * 0.44), zIndex: 24 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(78 * s), fontWeight: 700, lineHeight: 1.16, italic: true, align: 'right', color: 'theme:bg', highlightStyle: 'accent-text' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.66), width: Math.round(w - m - w * 0.56), zIndex: 22 }),
            style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(52 * s), italic: true, align: 'right', color: 'theme:accent' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.50), y: h - m - Math.round(44 * s), width: Math.round(w - m - w * 0.50), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(14 * s), align: 'right', color: 'theme:bg' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.30), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.14, color: 'theme:accent' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.36), width: Math.round(w * 0.30), zIndex: 20 }),
          style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', latinFontId: 'cormorant-garamond', fontSize: Math.round(24 * s), lineHeight: 1.55 }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.66), width: Math.round(w * 0.30), zIndex: 18 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'cormorant-garamond', fontSize: Math.round(18 * s), lineHeight: 1.75, color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.18), width: Math.round(w - m - w * 0.44), zIndex: 24 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', latinFontId: 'playfair-display', fontSize: Math.round(84 * s), fontWeight: 700, lineHeight: 1.18, italic: true, align: 'right', color: 'theme:bg', highlightStyle: 'accent-text' }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.66), width: Math.round(w - m - w * 0.56), zIndex: 22 }),
          style: makeBaseStyle({ latinFontId: 'playfair-display', fontSize: Math.round(58 * s), fontWeight: 700, italic: true, align: 'right', color: 'theme:accent' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.48), y: Math.round(h - m - 52 * s), width: Math.round(w - m - w * 0.48), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:bg' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.45), y: Math.round(h * 0.45), width: Math.round(w * 0.45) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const archRightElevation: TemplateLayoutVariant = {
  id: 'right-elevation-axis',
  name: '右立面图',
  summary: '左下 1/4 建筑等高圆弧刻度图，沿右立面中轴线右对齐排布工程大标题与标高索引',
  decorationVariant: 'arch-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.34), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.14, color: 'theme:accent' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.22), width: Math.round(w * 0.33), zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), lineHeight: 1.7, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.15), width: Math.round(w - m - w * 0.46), zIndex: 22 }),
            style: makeBaseStyle({ fontSize: Math.round(78 * s), fontWeight: 800, lineHeight: 1.12, align: 'right' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.48), y: Math.round(h * 0.58), width: Math.round(w - m - w * 0.48), zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), align: 'right', borderStyle: 'top-bottom', paddingY: Math.round(10 * s) }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.54), y: Math.round(h * 0.74), width: Math.round(w - m - w * 0.54), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(54 * s), fontWeight: 800, align: 'right', color: 'theme:accent' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(w * 0.36), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.34), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.14, color: 'theme:accent' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(w * 0.33), zIndex: 18 }),
          style: makeBaseStyle({ fontSize: Math.round(19 * s), lineHeight: 1.72, color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.17), width: Math.round(w - m - w * 0.46), zIndex: 22 }),
          style: makeBaseStyle({ fontSize: Math.round(86 * s), fontWeight: 800, lineHeight: 1.12, align: 'right', highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.48), y: Math.round(h * 0.56), width: Math.round(w - m - w * 0.48), zIndex: 20 }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s), fontWeight: 600, align: 'right', borderStyle: 'top-bottom', paddingY: Math.round(10 * s) }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.50), y: Math.round(h * 0.74), width: Math.round(w - m - w * 0.50), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(68 * s), fontWeight: 800, align: 'right', color: 'theme:accent' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 56 * s), width: Math.round(w * 0.36), zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.45), width: Math.round(w * 0.48) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

export const MASTER_TEMPLATES: MasterTemplate[] = [
  {
    id: 'swiss-grid',
    name: '瑞士国际主义',
    enName: 'Swiss Grid',
    tag: '网格 / 几何',
    description: '6 列非对称网格、发丝级细分割线、高密度结构与巨型无衬线对比。',
    defaultThemeId: 'swiss-paper',
    curatedThemeIds: ['swiss-paper', 'gallery-vermilion', 'dark-gallery', 'klein-blueprint', 'vintage-newsprint'],
    defaultTexture: 'paper-grain',
    defaultTextureOpacity: 0.25,
    decorationType: 'swiss-grid',
    previewColors: ['#F3F1EC', '#141413', '#D9381E'],
    variants: [swissClassic, swissBottomAnchor, swissSplitAxis, swissRightCantilever],
    getSlotDefaults: swissClassic.getSlotDefaults,
  },
  {
    id: 'editorial-serif',
    name: '现代杂志社论',
    enName: 'Editorial Serif',
    tag: '人文 / 书摘',
    description: '高对比宋体与典雅衬线混排、对称页眉页脚、大呼吸感负空间。',
    defaultThemeId: 'moss-editorial',
    curatedThemeIds: ['moss-editorial', 'gallery-vermilion', 'xuan-vermilion', 'crimson-stage', 'swiss-paper'],
    defaultTexture: 'film-noise',
    defaultTextureOpacity: 0.3,
    decorationType: 'editorial-serif',
    previewColors: ['#1D2821', '#ECE8DD', '#D98A4E'],
    variants: [editorialClassic, editorialLeftColumn, editorialFramedQuote, editorialRightFolio],
    getSlotDefaults: editorialClassic.getSlotDefaults,
  },
  {
    id: 'zen-vertical',
    name: '东方竖排诗意',
    enName: 'Zen Vertical',
    tag: '国风 / 竖排',
    description: '右起竖排、纵中横数字编排、朱砂印章落款与东方宣纸负空间。',
    defaultThemeId: 'xuan-vermilion',
    curatedThemeIds: ['xuan-vermilion', 'jade-crimson', 'vintage-newsprint', 'moss-editorial', 'crimson-stage'],
    defaultTexture: 'paper-grain',
    defaultTextureOpacity: 0.45,
    decorationType: 'zen-vertical',
    previewColors: ['#EDE6D6', '#231F1D', '#A83226'],
    variants: [zenClassic, zenScrollCenter, zenUpperLower, zenRightCliff],
    getSlotDefaults: zenClassic.getSlotDefaults,
  },
  {
    id: 'brutalist-kinetic',
    name: '先锋视觉海报',
    enName: 'Brutalist Kinetic',
    tag: '撞色 / 潮流',
    description: '超大出血字号、斜角反白标签、空心描边字与差值混合视觉张力。',
    defaultThemeId: 'acid-cobalt',
    curatedThemeIds: ['acid-cobalt', 'cobalt-acid', 'midnight-star', 'dark-gallery', 'canary-ink'],
    defaultTexture: 'dot-grid',
    defaultTextureOpacity: 0.35,
    decorationType: 'brutalist-kinetic',
    previewColors: ['#DDF64B', '#111111', '#2B35F2'],
    variants: [brutalistClassic, brutalistInverseBanner, brutalistPosterColumn, brutalistRightBlock],
    getSlotDefaults: brutalistClassic.getSlotDefaults,
  },
  {
    id: 'exhibition-print',
    name: '展演活版印刷',
    enName: 'Exhibition Print',
    tag: '展讯 / 活版',
    description: '三段式表格式边框与细腻胶片噪点，适合设计展演与作品集封面。',
    defaultThemeId: 'klein-blueprint',
    curatedThemeIds: ['klein-blueprint', 'gallery-vermilion', 'swiss-paper', 'vintage-newsprint', 'crimson-stage'],
    defaultTexture: 'film-noise',
    defaultTextureOpacity: 0.4,
    decorationType: 'exhibition-print',
    previewColors: ['#0E2468', '#F4F6FB', '#FF5B2E'],
    variants: [exhibitionClassic, exhibitionIndexCard, exhibitionMuseumPoster, exhibitionRightStub],
    getSlotDefaults: exhibitionClassic.getSlotDefaults,
  },
  {
    id: 'gallery-minimal',
    name: '极简画廊卡片',
    enName: 'Gallery Minimal',
    tag: '极简 / 留白',
    description: '黄金偏心重心、克制微字号层级与精致画框留白，适合小红书高级图文。',
    defaultThemeId: 'dark-gallery',
    curatedThemeIds: ['dark-gallery', 'midnight-star', 'swiss-paper', 'moss-editorial', 'xuan-vermilion'],
    defaultTexture: 'mesh-gradient',
    defaultTextureOpacity: 0.35,
    decorationType: 'gallery-minimal',
    previewColors: ['#121316', '#F2F0EA', '#E0FF4F'],
    variants: [galleryClassic, galleryCenterFocus, galleryBottomCard, galleryRightPlaque],
    getSlotDefaults: galleryClassic.getSlotDefaults,
  },
  {
    id: 'cyber-spec',
    name: '机能规格卡',
    enName: 'Cyber Spec UI',
    tag: '机能 / 潮流',
    description: '圆角双色调视窗、紧缩负字距巨标、描边胶囊与四芒星导视美学。',
    defaultThemeId: 'cyber-magenta',
    curatedThemeIds: ['cyber-magenta', 'cobalt-acid', 'midnight-star', 'acid-cobalt'],
    defaultTexture: 'dot-grid',
    defaultTextureOpacity: 0.3,
    decorationType: 'cyber-spec',
    previewColors: ['#F4F4F4', '#1A1A1A', '#E60054'],
    variants: [cyberSpecSheet, cyberSpecSplit, cyberStarGlow, cyberRightBay],
    getSlotDefaults: cyberSpecSheet.getSlotDefaults,
  },
  {
    id: 'matte-frame',
    name: '物语黑框',
    enName: 'Matte Frame',
    tag: '日系 / 撞色',
    description: '极宽深色画框、50/50 撞色切割与胶片双语混排的日系平面感。',
    defaultThemeId: 'gallery-vermilion',
    curatedThemeIds: ['gallery-vermilion', 'canary-ink', 'jade-crimson', 'swiss-paper'],
    defaultTexture: 'film-noise',
    defaultTextureOpacity: 0.35,
    decorationType: 'matte-frame',
    previewColors: ['#121212', '#ECE8DF', '#D93829'],
    variants: [matteWindow, matteColorSplit, matteCinemaFilm, matteRightWing],
    getSlotDefaults: matteWindow.getSlotDefaults,
  },
  {
    id: 'arch-index',
    name: '建筑索引',
    enName: 'Arch Index',
    tag: '建筑 / 实验',
    description: '1px 水平刻度时间轴、半透明叠色正圆与跨框围栏文字实验。',
    defaultThemeId: 'swiss-paper',
    curatedThemeIds: ['swiss-paper', 'gallery-vermilion', 'dark-gallery', 'cobalt-acid'],
    defaultTexture: 'paper-grain',
    defaultTextureOpacity: 0.25,
    decorationType: 'arch-index',
    previewColors: ['#ECE8DF', '#121212', '#D93829'],
    variants: [archTimelineIndex, archTriColumnCircles, archPerimeterFrame, archRightElevation],
    getSlotDefaults: archTimelineIndex.getSlotDefaults,
  },
  ...ARTISTIC_MASTER_TEMPLATES,
  ...EXPERIMENTAL_MASTER_TEMPLATES,
];

export function getMasterTemplate(templateId: string): MasterTemplate {
  return MASTER_TEMPLATES.find((t) => t.id === templateId) ?? MASTER_TEMPLATES[0];
}

export function getTemplateVariant(
  templateId: string,
  layoutVariantId?: string
): TemplateLayoutVariant {
  const tpl = getMasterTemplate(templateId);
  if (!layoutVariantId) return tpl.variants[0];
  return tpl.variants.find((v) => v.id === layoutVariantId) ?? tpl.variants[0];
}

export function resolveBlockProps(block: TextBlock, doc: PosterDocument): ResolvedBlock {
  const variant = getTemplateVariant(doc.templateId, doc.layoutVariantId);
  let defaults = variant.getSlotDefaults(block.slot, doc.width, doc.height);

  if (doc.templateId === 'generated' && doc.generatedTemplate) {
    const rule = doc.generatedTemplate.slots[block.slot];
    if (rule) {
      const { s } = getScaleContext(doc.width, doc.height);
      defaults = {
        layout: {
          x: Math.round(rule.xPct * doc.width),
          y: Math.round(rule.yPct * doc.height),
          width: Math.max(80, Math.round(rule.wPct * doc.width)),
          maxHeight: rule.maxHeightPct
            ? Math.max(80, Math.round(rule.maxHeightPct * doc.height))
            : undefined,
          rotation: rule.rotation,
          zIndex: rule.zIndex,
          opacity: rule.opacity,
        },
        style: {
          ...rule.style,
          fontSize: Math.max(12, Math.round(rule.fontSizeRatio * s)),
        },
      };
    }
  }

  const layout: TextLayoutProps = {
    ...defaults.layout,
    ...block.layoutOverrides,
  };
  const style: TextStyleProps = {
    ...defaults.style,
    ...block.styleOverrides,
  };

  return {
    block,
    layout,
    style,
    hasLayoutOverride: Object.keys(block.layoutOverrides).length > 0,
    hasStyleOverride: Object.keys(block.styleOverrides).length > 0,
  };
}

export function createDefaultDocument(): PosterDocument {
  const tpl = MASTER_TEMPLATES[0];
  return {
    id: 'doc-default',
    name: '未命名排版海报',
    width: 1080,
    height: 1440,
    presetId: 'xhs-3-4',
    templateId: tpl.id,
    layoutVariantId: tpl.variants[0].id,
    themeId: tpl.defaultThemeId,
    customThemeColors: {},
    texture: tpl.defaultTexture,
    textureOpacity: tpl.defaultTextureOpacity,
    showDecorations: true,
    bgImage: null,
    bgImageBlur: 0,
    bgImageDim: 0.35,
    bgImageRegion: 'auto',
    bgImageOpacity: 1,
    bgImagePosX: 50,
    bgImagePosY: 50,
    blocks: [
      {
        id: 'slot-kicker',
        slot: 'kicker',
        label: '眉标 / 编号',
        content: 'TYPOGRAPHY ISSUE · 01',
        visible: true,
        locked: false,
        layoutOverrides: {},
        styleOverrides: {},
      },
      {
        id: 'slot-accent',
        slot: 'accent',
        label: '角标 / 装饰字',
        content: '2026',
        visible: true,
        locked: false,
        layoutOverrides: {},
        styleOverrides: {},
      },
      {
        id: 'slot-title',
        slot: 'title',
        label: '主标题',
        content: '秩序与呼吸\n==字体==构筑\n空间韵律',
        visible: true,
        locked: false,
        layoutOverrides: {},
        styleOverrides: {},
      },
      {
        id: 'slot-subtitle',
        slot: 'subtitle',
        label: '副标题 / 导语',
        content: '平面设计中的负空间、网格比例与**中文微排版**实验',
        visible: true,
        locked: false,
        layoutOverrides: {},
        styleOverrides: {},
      },
      {
        id: 'slot-body',
        slot: 'body',
        label: '正文 / 金句',
        content: '好的文字排版不是把画布填满，而是让==字距、行距与留白==产生对话。当信息拥有清晰层级，情绪自然浮现。',
        visible: true,
        locked: false,
        layoutOverrides: {},
        styleOverrides: {},
      },
      {
        id: 'slot-meta',
        slot: 'meta',
        label: '落款 / 元信息',
        content: 'DESIGN BY TYPOPOSTER\nSHANGHAI · DEC 2026',
        visible: true,
        locked: false,
        layoutOverrides: {},
        styleOverrides: {},
      },
    ],
  };
}
