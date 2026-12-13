import { TextLayoutProps, TextStyleProps } from '../types/poster';
import type {
  MasterTemplate,
  TemplateLayoutVariant,
} from './templates';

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
// 10. 水墨实验（3 套非线性破格构图）
// ============================================================================
const inkSplashVariant: TemplateLayoutVariant = {
  id: 'ink-splash',
  name: '泼墨破界',
  summary: '泼墨飞白肌理、右起毛笔竖题与朱砂竖带跨界穿刺',
  decorationVariant: 'ink-splash',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.28), opacity: 0.14, zIndex: 8 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              latinFontId: 'playfair-display',
              fontSize: Math.round(92 * s),
              fontWeight: 900,
              color: 'theme:primary',
            }),
          };
        case 'kicker':
          return {
            layout: makeBaseLayout({
              x: Math.round(w - m - 54 * s),
              y: m,
              width: Math.round(52 * s),
              maxHeight: Math.round(h * 0.52),
              zIndex: 18,
            }),
            style: makeBaseStyle({
              fontSize: Math.round(18 * s),
              fontWeight: 600,
              writingMode: 'vertical-rl',
              tateChuYoko: true,
              letterSpacing: 0.14,
              backgroundFill: 'theme:accent',
              color: 'theme:bg',
              paddingX: Math.round(10 * s),
              paddingY: Math.round(14 * s),
            }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({
              x: Math.round(w * 0.56),
              y: m,
              width: Math.round(w * 0.30),
              maxHeight: Math.round(h * 0.78),
              zIndex: 20,
            }),
            style: makeBaseStyle({
              zhFontId: 'ma-shan-zheng',
              latinFontId: 'cormorant-garamond',
              fontSize: Math.round(78 * s),
              fontWeight: 400,
              lineHeight: 1.2,
              writingMode: 'vertical-rl',
              highlightStyle: 'accent-text',
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.38), width: Math.round(uw * 0.44), zIndex: 16 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              fontSize: Math.round(28 * s),
              fontWeight: 600,
              borderStyle: 'left-bar',
              boxBorderColor: 'theme:accent',
              paddingX: Math.round(14 * s),
              paddingY: Math.round(4 * s),
              highlightStyle: 'accent-text',
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(uw * 0.44), zIndex: 14 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              fontSize: Math.round(20 * s),
              lineHeight: 1.65,
              color: 'theme:secondary',
            }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(uw * 0.44), zIndex: 12 }),
            style: makeBaseStyle({
              latinFontId: 'jetbrains-mono',
              fontSize: Math.round(15 * s),
              color: 'theme:secondary',
              letterSpacing: 0.1,
            }),
          };
      }
    }

    switch (slot) {
      case 'accent':
        return {
          layout: makeBaseLayout({
            x: m,
            y: Math.round(h * 0.055),
            width: Math.round(uw * 0.36),
            opacity: 0.13,
            zIndex: 8,
          }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            latinFontId: 'playfair-display',
            fontSize: Math.round(112 * s),
            fontWeight: 900,
            color: 'theme:primary',
          }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({
            x: Math.round(w - m - 58 * s),
            y: Math.round(h * 0.06),
            width: Math.round(56 * s),
            maxHeight: Math.round(h * 0.36),
            zIndex: 19,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(19 * s),
            fontWeight: 600,
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            letterSpacing: 0.14,
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(11 * s),
            paddingY: Math.round(15 * s),
            boxRadius: 2,
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.48),
            y: Math.round(h * 0.075),
            width: Math.round(w * 0.36),
            maxHeight: Math.round(h * 0.54),
            zIndex: 20,
          }),
          style: makeBaseStyle({
            zhFontId: 'ma-shan-zheng',
            latinFontId: 'cormorant-garamond',
            fontSize: Math.round(92 * s),
            fontWeight: 400,
            lineHeight: 1.22,
            letterSpacing: 0.04,
            writingMode: 'vertical-rl',
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({
            x: m,
            y: Math.round(h * 0.66),
            width: Math.round(uw * 0.64),
            zIndex: 16,
          }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(30 * s),
            fontWeight: 600,
            lineHeight: 1.4,
            borderStyle: 'left-bar',
            boxBorderColor: 'theme:accent',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(6 * s),
            highlightStyle: 'accent-text',
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({
            x: m,
            y: Math.round(h * 0.775),
            width: Math.round(uw * 0.60),
            zIndex: 14,
          }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(22 * s),
            lineHeight: 1.7,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({
            x: Math.round(w - m - 300 * s),
            y: Math.round(h - m - 72 * s),
            width: Math.round(300 * s),
            zIndex: 12,
          }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            align: 'right',
            color: 'theme:secondary',
            letterSpacing: 0.1,
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.45) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

const inkRibbonVariant: TemplateLayoutVariant = {
  id: 'ink-ribbon',
  name: '朱砂飘带',
  summary: '大字横跃淡墨扫痕，右侧朱砂竖带穿刺形成十字张力',
  decorationVariant: 'ink-ribbon',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.48), zIndex: 12 }),
            style: makeBaseStyle({
              latinFontId: 'jetbrains-mono',
              fontSize: Math.round(18 * s),
              color: 'theme:accent',
              letterSpacing: 0.16,
            }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(150 * s), y: m, width: Math.round(150 * s), zIndex: 14 }),
            style: makeBaseStyle({
              fontSize: Math.round(24 * s),
              fontWeight: 700,
              align: 'center',
              color: 'theme:accent',
              borderStyle: 'full',
              boxBorderColor: 'theme:accent',
              paddingX: Math.round(10 * s),
              paddingY: Math.round(6 * s),
            }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(uw * 0.62), zIndex: 20 }),
            style: makeBaseStyle({
              zhFontId: 'ma-shan-zheng',
              fontSize: Math.round(88 * s),
              lineHeight: 1.12,
              highlightStyle: 'accent-text',
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({
              x: Math.round(w * 0.74),
              y: Math.round(h * 0.24),
              width: Math.round(140 * s),
              maxHeight: Math.round(h * 0.60),
              zIndex: 18,
            }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              fontSize: Math.round(24 * s),
              writingMode: 'vertical-rl',
              backgroundFill: 'theme:accent',
              color: 'theme:bg',
              paddingX: Math.round(12 * s),
              paddingY: Math.round(14 * s),
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.66), width: Math.round(uw * 0.56), zIndex: 14 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              fontSize: Math.round(20 * s),
              color: 'theme:secondary',
              lineHeight: 1.65,
            }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(42 * s), width: Math.round(uw * 0.56), zIndex: 12 }),
            style: makeBaseStyle({
              latinFontId: 'jetbrains-mono',
              fontSize: Math.round(15 * s),
              color: 'theme:secondary',
            }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 600,
            color: 'theme:accent',
            letterSpacing: 0.16,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: w - m - Math.round(156 * s), y: m - Math.round(6 * s), width: Math.round(156 * s), zIndex: 16 }),
          style: makeBaseStyle({
            fontSize: Math.round(26 * s),
            fontWeight: 700,
            align: 'center',
            color: 'theme:accent',
            borderStyle: 'full',
            boxBorderColor: 'theme:accent',
            boxBorderWidth: 2,
            paddingX: Math.round(12 * s),
            paddingY: Math.round(6 * s),
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(uw * 0.78), zIndex: 20 }),
          style: makeBaseStyle({
            zhFontId: 'ma-shan-zheng',
            latinFontId: 'cormorant-garamond',
            fontSize: Math.round(106 * s),
            fontWeight: 400,
            lineHeight: 1.12,
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.72),
            y: Math.round(h * 0.49),
            width: Math.round(w * 0.20),
            maxHeight: Math.round(h * 0.36),
            zIndex: 18,
          }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(26 * s),
            fontWeight: 600,
            lineHeight: 1.45,
            writingMode: 'vertical-rl',
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(14 * s),
            paddingY: Math.round(16 * s),
            boxRadius: 2,
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.60), width: Math.round(uw * 0.56), zIndex: 14 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(22 * s),
            lineHeight: 1.72,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 72 * s), width: Math.round(uw * 0.56), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            color: 'theme:secondary',
            letterSpacing: 0.1,
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

const inkScrollScatterVariant: TemplateLayoutVariant = {
  id: 'ink-scroll-scatter',
  name: '散墨孤字',
  summary: '枯笔飞白曲线贯穿画面，文字沿对角阶梯错落散排',
  decorationVariant: 'ink-scroll-scatter',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.072);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.4), zIndex: 12 }),
            style: makeBaseStyle({ fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.16 }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(uw * 0.54), zIndex: 20 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              latinFontId: 'playfair-display',
              fontSize: Math.round(80 * s),
              fontWeight: 700,
              lineHeight: 1.15,
              effect: 'letterpress',
              highlightStyle: 'accent-text',
            }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.72), y: Math.round(h * 0.16), width: Math.round(220 * s), rotation: 90, opacity: 0.24, zIndex: 9 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(76 * s), fontWeight: 900 }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.50), y: Math.round(h * 0.52), width: Math.round(uw * 0.46), zIndex: 16 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(26 * s), align: 'right', fontWeight: 600 }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.50), y: Math.round(h * 0.70), width: Math.round(uw * 0.46), zIndex: 14 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(19 * s), align: 'right', color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(uw * 0.4), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.48), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            color: 'theme:accent',
            letterSpacing: 0.16,
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.145), width: Math.round(uw * 0.72), zIndex: 20 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            latinFontId: 'playfair-display',
            fontSize: Math.round(92 * s),
            fontWeight: 700,
            lineHeight: 1.16,
            effect: 'letterpress',
            highlightStyle: 'accent-text',
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.68),
            y: Math.round(h * 0.36),
            width: Math.round(220 * s),
            rotation: 90,
            opacity: 0.22,
            zIndex: 9,
          }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(82 * s),
            fontWeight: 900,
            color: 'theme:primary',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.30),
            y: Math.round(h * 0.56),
            width: Math.round(uw * 0.66),
            zIndex: 16,
          }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(30 * s),
            fontWeight: 600,
            align: 'right',
            lineHeight: 1.4,
            highlightStyle: 'underline',
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.36),
            y: Math.round(h * 0.69),
            width: Math.round(uw * 0.60),
            zIndex: 14,
          }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(21 * s),
            align: 'right',
            lineHeight: 1.72,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 72 * s), width: Math.round(uw * 0.45), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            color: 'theme:secondary',
            letterSpacing: 0.1,
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

// ============================================================================
// 11. 酸性荧光（3 套非线性破格构图）
// ============================================================================
const acidStarburstVariant: TemplateLayoutVariant = {
  id: 'acid-starburst',
  name: '星爆斜切',
  summary: '多角星爆叠加渐变霓虹光晕与负斜切拉伸字体',
  decorationVariant: 'acid-starburst',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.062);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.48), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.16 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(220 * s), y: m, width: Math.round(220 * s), rotation: 8, zIndex: 16 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(48 * s),
              fontWeight: 800,
              align: 'right',
              effect: 'outline',
              effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2, strokeColor: 'theme:accent', glowEnabled: true, glowColor: 'theme:accent', glowRadius: 16, glowIntensity: 1 },
            }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(uw * 0.62), zIndex: 20 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(78 * s),
              fontWeight: 900,
              lineHeight: 1.1,
              effect: 'gradient',
              effectConfig: { gradientEnabled: true, gradientFrom: 'theme:primary', gradientVia: 'none', gradientTo: 'theme:accent', gradientAngle: 120, glowEnabled: true, glowColor: 'theme:accent', glowRadius: 22, glowIntensity: 2, skewX: -9, scaleY: 1.12 },
              highlightStyle: 'accent-text',
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.68), width: Math.round(uw * 0.44), rotation: -2, zIndex: 16 }),
            style: makeBaseStyle({
              fontSize: Math.round(23 * s),
              fontWeight: 700,
              backgroundFill: 'theme:accent',
              color: 'theme:bg',
              paddingX: Math.round(14 * s),
              paddingY: Math.round(8 * s),
              boxRadius: 6,
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.56), width: Math.round(uw * 0.40), zIndex: 14 }),
            style: makeBaseStyle({ fontSize: Math.round(19 * s), color: 'theme:secondary', lineHeight: 1.65 }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: h - m - Math.round(44 * s), width: Math.round(uw * 0.40), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:accent' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.55), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 600,
            color: 'theme:accent',
            letterSpacing: 0.16,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({
            x: w - m - Math.round(250 * s),
            y: Math.round(h * 0.068),
            width: Math.round(250 * s),
            rotation: 8,
            zIndex: 16,
          }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(54 * s),
            fontWeight: 800,
            align: 'right',
            effect: 'outline',
            effectConfig: {
              strokeEnabled: true,
              hollow: true,
              strokeWidth: 2.2,
              strokeColor: 'theme:accent',
              glowEnabled: true,
              glowColor: 'theme:accent',
              glowRadius: 16,
              glowIntensity: 1,
            },
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.19), width: Math.round(uw * 0.90), zIndex: 20 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(92 * s),
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: -0.02,
            effect: 'gradient',
            effectConfig: {
              gradientEnabled: true,
              gradientFrom: 'theme:primary',
              gradientVia: 'none',
              gradientTo: 'theme:accent',
              gradientAngle: 120,
              glowEnabled: true,
              glowColor: 'theme:accent',
              glowRadius: 24,
              glowIntensity: 2,
              skewX: -9,
              scaleY: 1.16,
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({
            x: m,
            y: Math.round(h * 0.56),
            width: Math.round(uw * 0.70),
            rotation: -2,
            zIndex: 16,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(26 * s),
            fontWeight: 700,
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(18 * s),
            paddingY: Math.round(10 * s),
            boxRadius: 6,
            highlightStyle: 'underline',
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.30),
            y: Math.round(h * 0.69),
            width: Math.round(uw * 0.66),
            zIndex: 14,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            lineHeight: 1.65,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 72 * s), width: Math.round(uw * 0.55), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            color: 'theme:accent',
            letterSpacing: 0.1,
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

const acidGlitchAxisVariant: TemplateLayoutVariant = {
  id: 'acid-glitch-axis',
  name: '故障穿刺',
  summary: 'RGB 故障色差大字叠加右缘 90° 竖排与荧光球体集群',
  decorationVariant: 'acid-glitch-axis',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.062);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(220 * s), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(40 * s), fontWeight: 900, color: 'theme:accent', effect: 'neon' }),
          };
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(w - m - 44 * s), y: m, width: Math.round(42 * s), maxHeight: Math.round(h * 0.64), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.19), width: Math.round(uw * 0.64), zIndex: 20 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(80 * s),
              fontWeight: 900,
              lineHeight: 1.1,
              effect: 'glitch',
              effectConfig: { glitchEnabled: true, glitchOffset: 6, glitchColorA: '#00F0FF', glitchColorB: '#FF2A85', strokeEnabled: true, hollow: false, strokeWidth: 2, strokeColor: 'theme:bg' },
              highlightStyle: 'accent-text',
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(uw * 0.52), zIndex: 16 }),
            style: makeBaseStyle({ fontSize: Math.round(24 * s), fontWeight: 600, borderStyle: 'left-bar', boxBorderColor: 'theme:accent', paddingX: Math.round(14 * s), paddingY: Math.round(6 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.58), y: Math.round(h * 0.56), width: Math.round(uw * 0.34), zIndex: 14 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(42 * s), width: Math.round(uw * 0.45), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(240 * s), zIndex: 16 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(44 * s),
            fontWeight: 900,
            color: 'theme:accent',
            effect: 'neon',
          }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({
            x: Math.round(w - m - 46 * s),
            y: Math.round(h * 0.08),
            width: Math.round(44 * s),
            maxHeight: Math.round(h * 0.48),
            zIndex: 18,
          }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.19), width: Math.round(uw * 0.80), zIndex: 20 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(92 * s),
            fontWeight: 900,
            lineHeight: 1.12,
            effect: 'glitch',
            effectConfig: {
              glitchEnabled: true,
              glitchOffset: 6,
              glitchColorA: '#00F0FF',
              glitchColorB: '#FF2A85',
              strokeEnabled: true,
              hollow: false,
              strokeWidth: 2,
              strokeColor: 'theme:bg',
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: Math.round(uw * 0.72), zIndex: 16 }),
          style: makeBaseStyle({
            fontSize: Math.round(28 * s),
            fontWeight: 600,
            borderStyle: 'left-bar',
            boxBorderColor: 'theme:accent',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(8 * s),
            highlightStyle: 'accent-text',
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.69), width: Math.round(uw * 0.72), zIndex: 14 }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            lineHeight: 1.65,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 320 * s), y: Math.round(h - m - 70 * s), width: Math.round(320 * s), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            align: 'right',
            color: 'theme:secondary',
            letterSpacing: 0.1,
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

const acidOrbitChromeVariant: TemplateLayoutVariant = {
  id: 'acid-orbit-chrome',
  name: '液态波纹',
  summary: '启用流体 S 型波浪扭曲主标，叠加液态霓虹渐变、发光与双层空心波纹回声',
  decorationVariant: 'acid-orbit-chrome',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.16 }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.05), y: Math.round(h * 0.18), width: Math.round(w * 0.90), zIndex: 22 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(80 * s),
              fontWeight: 900,
              lineHeight: 1.14,
              effectConfig: {
                textPathMode: 'wave',
                warpIntensity: 68,
                gradientEnabled: true,
                gradientFrom: 'theme:primary',
                gradientTo: 'theme:accent',
                gradientAngle: 105,
                glowEnabled: true,
                glowColor: 'theme:accent',
                glowRadius: 22,
                glowIntensity: 2,
                echoCount: 2,
                echoOffsetX: 0,
                echoOffsetY: 22,
                echoHollow: true,
                extrudeColor: 'theme:accent',
              },
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(w * 0.48), rotation: -2, zIndex: 18 }),
            style: makeBaseStyle({
              fontSize: Math.round(22 * s),
              borderStyle: 'full',
              boxBorderColor: 'theme:accent',
              boxBorderWidth: 2,
              boxRadius: 999,
              paddingX: Math.round(20 * s),
              paddingY: Math.round(10 * s),
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.52), y: Math.round(h * 0.72), width: Math.round(uw * 0.44), zIndex: 14 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), align: 'right', color: 'theme:secondary' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(280 * s), y: m, width: Math.round(280 * s), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(44 * s), fontWeight: 900, align: 'right', effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2, strokeColor: 'theme:accent' } }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(280 * s), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.52), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            color: 'theme:accent',
            letterSpacing: 0.16,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 280 * s), y: m, width: Math.round(280 * s), zIndex: 16 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(48 * s),
            fontWeight: 900,
            align: 'right',
            effectConfig: {
              strokeEnabled: true,
              hollow: true,
              strokeWidth: 2,
              strokeColor: 'theme:accent',
            },
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.04), y: Math.round(h * 0.21), width: Math.round(w * 0.92), zIndex: 22 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(92 * s),
            fontWeight: 900,
            lineHeight: 1.15,
            effectConfig: {
              textPathMode: 'wave',
              warpIntensity: 68,
              gradientEnabled: true,
              gradientFrom: 'theme:primary',
              gradientTo: 'theme:accent',
              gradientAngle: 105,
              glowEnabled: true,
              glowColor: 'theme:accent',
              glowRadius: 22,
              glowIntensity: 2,
              echoCount: 2,
              echoOffsetX: 0,
              echoOffsetY: 26,
              echoHollow: true,
              extrudeColor: 'theme:accent',
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.67), width: Math.round(uw * 0.66), rotation: -2, zIndex: 18 }),
          style: makeBaseStyle({
            fontSize: Math.round(25 * s),
            fontWeight: 600,
            borderStyle: 'full',
            boxBorderColor: 'theme:accent',
            boxBorderWidth: 2,
            boxRadius: 999,
            paddingX: Math.round(22 * s),
            paddingY: Math.round(11 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.785), width: Math.round(uw * 0.60), zIndex: 14 }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            align: 'right',
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 64 * s), width: Math.round(uw * 0.50), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            color: 'theme:secondary',
            letterSpacing: 0.1,
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

// ============================================================================
// 12. 拼贴波普（3 套非线性破格构图）
// ============================================================================
const popCutoutVariant: TemplateLayoutVariant = {
  id: 'pop-cutout',
  name: '撕纸拼贴',
  summary: '倾斜 3D 挤压外描边标题，搭配撕纸色块、斜贴纸卡片与胶带肌理',
  decorationVariant: 'pop-cutout',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.38), rotation: -3, zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(17 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(12 * s), paddingY: Math.round(7 * s), boxRadius: 4 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(150 * s), y: m, width: Math.round(150 * s), rotation: 10, zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(28 * s), fontWeight: 900, align: 'center', backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(12 * s), paddingY: Math.round(8 * s), boxRadius: 999 }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(uw * 0.58), rotation: -3, zIndex: 20 }),
            style: makeBaseStyle({
              zhFontId: 'zcool-huangyou',
              latinFontId: 'syne',
              fontSize: Math.round(80 * s),
              fontWeight: 900,
              lineHeight: 1.12,
              effect: 'double-outline',
              effectConfig: { strokeEnabled: true, hollow: false, strokeWidth: 4, strokeColor: 'theme:bg', extrudeEnabled: true, extrudeDepth: 6, extrudeAngle: 135, extrudeColor: 'theme:accent' },
              highlightStyle: 'accent-text',
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.34), width: Math.round(uw * 0.38), rotation: 2, zIndex: 16 }),
            style: makeBaseStyle({
              fontSize: Math.round(24 * s),
              fontWeight: 700,
              backgroundFill: 'theme:bg',
              borderStyle: 'full',
              boxBorderColor: 'theme:primary',
              boxBorderWidth: 3,
              boxRadius: 6,
              paddingX: Math.round(16 * s),
              paddingY: Math.round(10 * s),
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.60), width: Math.round(uw * 0.38), rotation: -1, zIndex: 14 }),
            style: makeBaseStyle({ fontSize: Math.round(19 * s), color: 'theme:primary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(280 * s), y: h - m - Math.round(44 * s), width: Math.round(280 * s), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({
            x: m,
            y: Math.round(h * 0.06),
            width: Math.round(uw * 0.44),
            rotation: -3,
            zIndex: 18,
          }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 700,
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(14 * s),
            paddingY: Math.round(8 * s),
            boxRadius: 4,
            letterSpacing: 0.08,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({
            x: Math.round(w - m - 224 * s),
            y: Math.round(h * 0.055),
            width: Math.round(224 * s),
            rotation: 11,
            zIndex: 18,
          }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(32 * s),
            fontWeight: 900,
            align: 'center',
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(14 * s),
            paddingY: Math.round(10 * s),
            boxRadius: 999,
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({
            x: m,
            y: Math.round(h * 0.19),
            width: Math.round(uw * 0.88),
            rotation: -3,
            zIndex: 20,
          }),
          style: makeBaseStyle({
            zhFontId: 'zcool-huangyou',
            latinFontId: 'syne',
            fontSize: Math.round(92 * s),
            fontWeight: 900,
            lineHeight: 1.14,
            effect: 'double-outline',
            effectConfig: {
              strokeEnabled: true,
              hollow: false,
              strokeWidth: 5,
              strokeColor: 'theme:bg',
              extrudeEnabled: true,
              extrudeDepth: 7,
              extrudeAngle: 135,
              extrudeColor: 'theme:accent',
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.22),
            y: Math.round(h * 0.56),
            width: Math.round(uw * 0.74),
            rotation: 2,
            zIndex: 17,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(26 * s),
            fontWeight: 700,
            backgroundFill: 'theme:bg',
            borderStyle: 'full',
            boxBorderColor: 'theme:primary',
            boxBorderWidth: 3,
            boxRadius: 6,
            paddingX: Math.round(18 * s),
            paddingY: Math.round(12 * s),
            highlightStyle: 'marker',
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({
            x: m,
            y: Math.round(h * 0.715),
            width: Math.round(uw * 0.62),
            rotation: -1,
            zIndex: 14,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(22 * s),
            lineHeight: 1.65,
            color: 'theme:primary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({
            x: Math.round(w - m - 320 * s),
            y: Math.round(h - m - 74 * s),
            width: Math.round(320 * s),
            zIndex: 12,
          }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            align: 'right',
            color: 'theme:secondary',
            letterSpacing: 0.08,
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

const popStickerZineVariant: TemplateLayoutVariant = {
  id: 'pop-sticker-zine',
  name: '贴纸杂志',
  summary: '重心倒置拼贴杂志封面：顶部斜贴宣言卡与超大 16 角星章，主标沉底做复古偏移立体撞击',
  decorationVariant: 'pop-sticker-zine',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.80 - 95 * s), y: Math.round(h * 0.14 - 22 * s), width: Math.round(190 * s), rotation: 10, zIndex: 28 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(30 * s), fontWeight: 900, align: 'center', color: 'theme:bg' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(uw * 0.56), rotation: -2.5, zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(24 * s), fontWeight: 700, backgroundFill: 'theme:bg', borderStyle: 'full', boxBorderColor: 'theme:primary', boxBorderWidth: 3, paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.52), y: Math.round(h * 0.36), width: Math.round(uw * 0.42), zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), align: 'right', color: 'theme:primary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.52), width: Math.round(uw * 0.88), rotation: 1.5, zIndex: 22 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(80 * s), fontWeight: 900, lineHeight: 1.12, effect: 'retro-offset', highlightStyle: 'accent-text' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(280 * s), y: h - m - Math.round(44 * s), width: Math.round(280 * s), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.48), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 700,
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.80 - 95 * s),
            y: Math.round(h * 0.145 - 24 * s),
            width: Math.round(190 * s),
            rotation: 10,
            zIndex: 28,
          }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(32 * s),
            fontWeight: 900,
            align: 'center',
            color: 'theme:bg',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.155), width: Math.round(uw * 0.62), rotation: -3, zIndex: 26 }),
          style: makeBaseStyle({
            fontSize: Math.round(28 * s),
            fontWeight: 700,
            backgroundFill: 'theme:bg',
            borderStyle: 'full',
            boxBorderColor: 'theme:primary',
            boxBorderWidth: 3,
            paddingX: Math.round(18 * s),
            paddingY: Math.round(12 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.32), width: Math.round(uw * 0.60), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(20 * s),
            align: 'right',
            lineHeight: 1.68,
            color: 'theme:primary',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.49), width: Math.round(uw * 0.94), rotation: 2, zIndex: 22 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(96 * s),
            fontWeight: 900,
            lineHeight: 1.12,
            effect: 'retro-offset',
            highlightStyle: 'accent-text',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 52 * s), width: Math.round(uw * 0.55), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            color: 'theme:secondary',
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.45), width: Math.round(uw * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

const popDiagonalClashVariant: TemplateLayoutVariant = {
  id: 'pop-diagonal-clash',
  name: '波普斜撞',
  summary: '贯通对角双撞色斜带 + 右上反白宣言，主标 +8° 粗描边跨骑中心制造强对角波普张力',
  decorationVariant: 'pop-diagonal-clash',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.42), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), fontWeight: 700 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.14), width: Math.round(280 * s), rotation: -6, zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(46 * s), fontWeight: 900, color: 'theme:accent' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.48), y: Math.round(h * 0.14), width: Math.round(uw * 0.46), rotation: -3, zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.06), y: Math.round(h * 0.36), width: Math.round(w * 0.88), rotation: 6, zIndex: 22 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(80 * s),
              fontWeight: 900,
              align: 'center',
              lineHeight: 1.1,
              effect: 'outline',
              effectConfig: { strokeEnabled: true, hollow: false, strokeWidth: 4, strokeColor: 'theme:bg', extrudeEnabled: true, extrudeDepth: 6, extrudeAngle: 135, extrudeColor: 'theme:primary' },
              highlightStyle: 'accent-text',
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.74), width: Math.round(uw * 0.54), zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.62), y: h - m - Math.round(44 * s), width: Math.round(uw * 0.36), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 700,
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.115), width: Math.round(300 * s), rotation: -6, zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(52 * s),
            fontWeight: 900,
            color: 'theme:accent',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.36),
            y: Math.round(h * 0.16),
            width: Math.round(uw * 0.60),
            rotation: -4,
            zIndex: 26,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(25 * s),
            fontWeight: 700,
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(10 * s),
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.06), y: Math.round(h * 0.39), width: Math.round(w * 0.88), rotation: 8, zIndex: 22 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(92 * s),
            fontWeight: 900,
            align: 'center',
            lineHeight: 1.12,
            effect: 'outline',
            effectConfig: {
              strokeEnabled: true,
              hollow: false,
              strokeWidth: 4,
              strokeColor: 'theme:bg',
              extrudeEnabled: true,
              extrudeDepth: 6,
              extrudeAngle: 135,
              extrudeColor: 'theme:primary',
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.77), width: Math.round(uw * 0.58), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(20 * s),
            lineHeight: 1.65,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h - m - 56 * s), width: Math.round(uw * 0.42), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            align: 'right',
            color: 'theme:secondary',
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.12), y: Math.round(h * 0.45), width: Math.round(w * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

// ============================================================================
// 3 套艺术流派的「标题在画面右侧」专属构图变体
// ============================================================================
const inkRightCascadeVariant: TemplateLayoutVariant = {
  id: 'ink-right-cascade',
  name: '右悬飞瀑',
  summary: '左上轻盈竖排副标与朱砂印，右下 102px 磅礴右对齐横排毛笔大标随右壁墨瀑倾泻',
  decorationVariant: 'ink-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(80 * s), maxHeight: Math.round(124 * s), zIndex: 24 }),
            style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'inherit', fontSize: Math.round(20 * s), align: 'center', writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:bg', backgroundFill: 'theme:accent', paddingX: Math.round(8 * s), paddingY: Math.round(10 * s) }),
          };
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 96 * s), y: Math.round(m + 8 * s), width: Math.round(w * 0.28), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), letterSpacing: 0.14, color: 'theme:secondary' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(m + 8 * s), y: Math.round(h * 0.30), width: Math.round(w * 0.20), maxHeight: Math.round(h * 0.50), zIndex: 20 }),
            style: makeBaseStyle({ zhFontId: 'zcool-xiaowei', fontSize: Math.round(22 * s), writingMode: 'vertical-rl', tateChuYoko: true }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.44), y: m, width: Math.round(w - m - w * 0.44), zIndex: 18 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(18 * s), align: 'right', color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.34), width: Math.round(w - m - w * 0.34), zIndex: 24 }),
            style: makeBaseStyle({ zhFontId: 'ma-shan-zheng', latinFontId: 'playfair-display', fontSize: Math.round(88 * s), fontWeight: 700, lineHeight: 1.12, align: 'right', highlightStyle: 'accent-text' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: h - m - Math.round(44 * s), width: Math.round(w - m - w * 0.56), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(84 * s), maxHeight: Math.round(132 * s), zIndex: 24 }),
          style: makeBaseStyle({
            zhFontId: 'ma-shan-zheng',
            latinFontId: 'inherit',
            fontSize: Math.round(22 * s),
            lineHeight: 1.15,
            align: 'center',
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            color: 'theme:bg',
            backgroundFill: 'theme:accent',
            paddingX: Math.round(8 * s),
            paddingY: Math.round(10 * s),
          }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 104 * s), y: Math.round(m + 8 * s), width: Math.round(w * 0.42), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            letterSpacing: 0.14,
            color: 'theme:secondary',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(m + 10 * s), y: Math.round(h * 0.21), width: Math.round(w * 0.22), maxHeight: Math.round(h * 0.38), zIndex: 20 }),
          style: makeBaseStyle({
            zhFontId: 'zcool-xiaowei',
            latinFontId: 'cormorant-garamond',
            fontSize: Math.round(25 * s),
            lineHeight: 1.6,
            writingMode: 'vertical-rl',
            tateChuYoko: true,
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.16), width: Math.round(w - m - w * 0.42), zIndex: 18 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(20 * s),
            lineHeight: 1.75,
            align: 'right',
            color: 'theme:secondary',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.28), y: Math.round(h * 0.46), width: Math.round(w - m - w * 0.28), zIndex: 24 }),
          style: makeBaseStyle({
            zhFontId: 'ma-shan-zheng',
            latinFontId: 'playfair-display',
            fontSize: Math.round(102 * s),
            fontWeight: 700,
            lineHeight: 1.12,
            align: 'right',
            highlightStyle: 'accent-text',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 54 * s), width: Math.round(w * 0.44), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            color: 'theme:secondary',
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.35), y: Math.round(h * 0.45), width: Math.round(w * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }),
        };
    }
  },
};

const acidRightPrismVariant: TemplateLayoutVariant = {
  id: 'acid-right-prism',
  name: '右刃棱镜',
  summary: '左侧霓虹棱镜射束切入，右侧 +10° 故障色差与荧光发光大标沿右缘利落对齐',
  decorationVariant: 'acid-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.30), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(w * 0.32), zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.36), y: Math.round(h * 0.14), width: Math.round(w - m - 20 * s - w * 0.36), zIndex: 24 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(78 * s),
              fontWeight: 900,
              lineHeight: 1.08,
              align: 'right',
              effectConfig: { skewX: 10, scaleY: 1.12, glitchEnabled: true, glitchOffset: 5, glitchColorA: '#00F0FF', glitchColorB: '#FF007A', glowEnabled: true, glowColor: 'theme:accent', glowRadius: 18, glowIntensity: 2 },
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.62), width: Math.round(w - m - w * 0.44), zIndex: 22 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), fontWeight: 700, align: 'right', borderStyle: 'full', boxBorderColor: 'theme:accent', boxBorderWidth: 2, boxRadius: 999, paddingX: Math.round(18 * s), paddingY: Math.round(8 * s) }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(280 * s), y: h - m - Math.round(72 * s), width: Math.round(280 * s), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(48 * s), fontWeight: 900, align: 'right', effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2, strokeColor: 'theme:accent' } }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(w * 0.34), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.34), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.68), width: Math.round(w * 0.34), zIndex: 18 }),
          style: makeBaseStyle({
            fontSize: Math.round(19 * s),
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.30), y: Math.round(h * 0.16), width: Math.round(w - m - 24 * s - w * 0.30), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(90 * s),
            fontWeight: 900,
            lineHeight: 1.1,
            align: 'right',
            effectConfig: {
              skewX: 10,
              scaleY: 1.15,
              glitchEnabled: true,
              glitchOffset: 5,
              glitchColorA: '#00F0FF',
              glitchColorB: '#FF007A',
              glowEnabled: true,
              glowColor: 'theme:accent',
              glowRadius: 20,
              glowIntensity: 2,
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.40), y: Math.round(h * 0.62), width: Math.round(w - m - w * 0.40), zIndex: 22 }),
          style: makeBaseStyle({
            fontSize: Math.round(24 * s),
            fontWeight: 700,
            align: 'right',
            borderStyle: 'full',
            boxBorderColor: 'theme:accent',
            boxBorderWidth: 2,
            boxRadius: 999,
            paddingX: Math.round(20 * s),
            paddingY: Math.round(10 * s),
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 320 * s), y: Math.round(h * 0.77), width: Math.round(320 * s), zIndex: 20 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(56 * s),
            fontWeight: 900,
            align: 'right',
            effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2, strokeColor: 'theme:accent' },
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 52 * s), width: Math.round(w * 0.40), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            color: 'theme:secondary',
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.35), y: Math.round(h * 0.45), width: Math.round(w * 0.5) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }),
        };
    }
  },
};

const popRightTabloidVariant: TemplateLayoutVariant = {
  id: 'pop-right-tabloid',
  name: '右版头条',
  summary: '左剪报圆章贴纸区，右全高锯齿撕纸板承托 +4° 右对齐粗描边波普报头大标',
  decorationVariant: 'pop-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.28), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(10 * s), paddingY: Math.round(6 * s) }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.18), width: Math.round(220 * s), rotation: -8, zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(34 * s), fontWeight: 900, align: 'center', backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(14 * s), paddingY: Math.round(8 * s), boxRadius: 999 }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.54), width: Math.round(w * 0.29), rotation: -1.5, zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(17 * s), backgroundFill: 'theme:bg', borderStyle: 'full', boxBorderColor: 'theme:primary', boxBorderWidth: 2.5, paddingX: Math.round(12 * s), paddingY: Math.round(10 * s) }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.14), width: Math.round(w - m - 16 * s - w * 0.42), rotation: 4, zIndex: 24 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(78 * s),
              fontWeight: 900,
              lineHeight: 1.08,
              align: 'right',
              effect: 'outline',
              effectConfig: { strokeEnabled: true, hollow: false, strokeWidth: 4, strokeColor: 'theme:bg', extrudeEnabled: true, extrudeDepth: 6, extrudeAngle: 225, extrudeColor: 'theme:primary' },
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.62), width: Math.round(w - m - w * 0.46), rotation: -2, zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), fontWeight: 700, align: 'right', backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: h - m - Math.round(44 * s), width: Math.round(w - m - w * 0.56), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.30), zIndex: 16 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            fontWeight: 700,
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(10 * s),
            paddingY: Math.round(6 * s),
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.14), width: Math.round(240 * s), rotation: -8, zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(36 * s),
            fontWeight: 900,
            align: 'center',
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(14 * s),
            paddingY: Math.round(10 * s),
            boxRadius: 999,
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: Math.round(w * 0.31), rotation: -1.5, zIndex: 20 }),
          style: makeBaseStyle({
            fontSize: Math.round(18 * s),
            lineHeight: 1.65,
            backgroundFill: 'theme:bg',
            borderStyle: 'full',
            boxBorderColor: 'theme:primary',
            boxBorderWidth: 2.5,
            paddingX: Math.round(12 * s),
            paddingY: Math.round(12 * s),
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.17), width: Math.round(w - m - 16 * s - w * 0.42), rotation: 4, zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(86 * s),
            fontWeight: 900,
            lineHeight: 1.1,
            align: 'right',
            effect: 'outline',
            effectConfig: {
              strokeEnabled: true,
              hollow: false,
              strokeWidth: 4,
              strokeColor: 'theme:bg',
              extrudeEnabled: true,
              extrudeDepth: 6,
              extrudeAngle: 225,
              extrudeColor: 'theme:primary',
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.62), width: Math.round(w - m - w * 0.44), rotation: -2, zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(24 * s),
            fontWeight: 700,
            align: 'right',
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(10 * s),
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.52), y: Math.round(h - m - 52 * s), width: Math.round(w - m - w * 0.52), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            align: 'right',
            color: 'theme:secondary',
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.45), width: Math.round(w * 0.48) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }),
        };
    }
  },
};

export const ARTISTIC_MASTER_TEMPLATES: MasterTemplate[] = [
  {
    id: 'ink-alchemy',
    name: '水墨实验',
    enName: 'Ink Alchemy',
    tag: '水墨 / 破界',
    description: '泼墨晕染肌理、朱砂竖排飘带与散墨对角留白，打破传统水平基线。',
    defaultThemeId: 'ink-wash-vermilion',
    curatedThemeIds: [
      'ink-wash-vermilion',
      'ink-cyan-mist',
      'xuan-vermilion',
      'gallery-vermilion',
      'dark-gallery',
    ],
    defaultTexture: 'paper-grain',
    defaultTextureOpacity: 0.42,
    decorationType: 'ink-alchemy',
    previewColors: ['#EAE4D7', '#191716', '#C42E22'],
    variants: [inkSplashVariant, inkRibbonVariant, inkScrollScatterVariant, inkRightCascadeVariant],
    getSlotDefaults: inkSplashVariant.getSlotDefaults,
  },
  {
    id: 'acid-neon',
    name: '酸性荧光',
    enName: 'Acid Neon',
    tag: '酸性 / 光效',
    description: '星爆透视、RGB 故障穿刺与流体 S 型液态波纹发光回声的先锋实验张力。',
    defaultThemeId: 'acid-hyper-lime',
    curatedThemeIds: [
      'acid-hyper-lime',
      'acid-chrome-violet',
      'cobalt-acid',
      'dark-gallery',
      'acid-cobalt',
    ],
    defaultTexture: 'scanlines',
    defaultTextureOpacity: 0.32,
    decorationType: 'acid-neon',
    previewColors: ['#0B0C10', '#F3F6FA', '#C8FF00'],
    variants: [acidStarburstVariant, acidGlitchAxisVariant, acidOrbitChromeVariant, acidRightPrismVariant],
    getSlotDefaults: acidStarburstVariant.getSlotDefaults,
  },
  {
    id: 'pop-collage',
    name: '拼贴波普',
    enName: 'Pop Collage',
    tag: '波普 / 拼贴',
    description: '锯齿撕纸、重心倒置贴纸杂志封面与对角双斜带粗描边波普撞色。',
    defaultThemeId: 'pop-risograph',
    curatedThemeIds: [
      'pop-risograph',
      'pop-cobalt-zine',
      'canary-ink',
      'cyber-magenta',
      'jade-crimson',
    ],
    defaultTexture: 'halftone',
    defaultTextureOpacity: 0.36,
    decorationType: 'pop-collage',
    previewColors: ['#F7F1E1', '#161618', '#FF3B1D'],
    variants: [popCutoutVariant, popStickerZineVariant, popDiagonalClashVariant, popRightTabloidVariant],
    getSlotDefaults: popCutoutVariant.getSlotDefaults,
  },
];
