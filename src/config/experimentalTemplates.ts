import { TextLayoutProps, TextStyleProps } from '../types/poster';
import type { MasterTemplate, TemplateLayoutVariant } from './templates';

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
// 13. 回声叠境（3 套高冲击破格构图：巨字回声瀑布 / 真实磨砂劈裂 / 波浪残影）
// ============================================================================
const echoRibbonVariant: TemplateLayoutVariant = {
  id: 'echo-ribbon',
  name: '飘带纵贯',
  summary: '138px 巨字跨屏出血叠加 4 层空心瀑布回声，双朱砂飘带前景穿刺',
  decorationVariant: 'echo-ribbon',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(50 * s), maxHeight: Math.round(h * 0.65), zIndex: 28 }),
            style: makeBaseStyle({ fontSize: Math.round(17 * s), writingMode: 'vertical-rl', tateChuYoko: true, backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(10 * s), paddingY: Math.round(14 * s) }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(54 * s), y: m, width: Math.round(52 * s), maxHeight: Math.round(h * 0.44), zIndex: 28 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), writingMode: 'vertical-rl', tateChuYoko: true, backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(9 * s), paddingY: Math.round(12 * s) }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.04), y: Math.round(h * 0.12), width: Math.round(w * 0.92), zIndex: 18 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              latinFontId: 'playfair-display',
              fontSize: Math.round(108 * s),
              fontWeight: 900,
              align: 'center',
              lineHeight: 1.06,
              effectConfig: { echoCount: 3, echoOffsetX: 0, echoOffsetY: Math.round(42 * s), echoHollow: true, strokeEnabled: true, hollow: false, strokeWidth: 2, strokeColor: 'theme:bg' },
              highlightStyle: 'accent-text',
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.14), y: Math.round(h * 0.66), width: Math.round(w * 0.50), zIndex: 28 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(24 * s), fontWeight: 700, backgroundFill: 'theme:bg', borderStyle: 'left-bar', boxBorderColor: 'theme:accent', paddingX: Math.round(14 * s), paddingY: Math.round(8 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.14), y: Math.round(h * 0.79), width: Math.round(w * 0.44), zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.64), y: h - m - Math.round(44 * s), width: Math.round(w * 0.24), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.062), y: Math.round(h * 0.05), width: Math.round(54 * s), maxHeight: Math.round(h * 0.36), zIndex: 28 }),
          style: makeBaseStyle({
            fontSize: Math.round(18 * s),
            fontWeight: 700,
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(11 * s),
            paddingY: Math.round(16 * s),
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.892), y: Math.round(h * 0.38), width: Math.round(54 * s), maxHeight: Math.round(h * 0.30), zIndex: 28 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(24 * s),
            fontWeight: 800,
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(10 * s),
            paddingY: Math.round(14 * s),
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: -Math.round(w * 0.02), y: Math.round(h * 0.13), width: Math.round(w * 1.04), zIndex: 18 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            latinFontId: 'playfair-display',
            fontSize: Math.round(138 * s),
            fontWeight: 900,
            align: 'center',
            lineHeight: 1.05,
            effectConfig: {
              echoCount: 4,
              echoOffsetX: 0,
              echoOffsetY: Math.round(56 * s),
              echoHollow: true,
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
          layout: makeBaseLayout({ x: Math.round(w * 0.085), y: Math.round(h * 0.68), width: Math.round(w * 0.72), zIndex: 28 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(28 * s),
            fontWeight: 700,
            lineHeight: 1.4,
            backgroundFill: 'theme:bg',
            borderStyle: 'left-bar',
            boxBorderColor: 'theme:accent',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(10 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.085), y: Math.round(h * 0.785), width: Math.round(uw * 0.60), zIndex: 26 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(21 * s),
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 290 * s), y: Math.round(h - m - 66 * s), width: Math.round(290 * s), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            align: 'right',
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

const echoFrostedVariant: TemplateLayoutVariant = {
  id: 'echo-frosted',
  name: '磨砂劈裂',
  summary: '156px 超巨出血汉字穿过中轴真实磨砂玻璃带产生光学模糊劈裂',
  decorationVariant: 'echo-frosted',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.42), zIndex: 28 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(200 * s), y: m, width: Math.round(200 * s), zIndex: 28 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(24 * s), align: 'right', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: -Math.round(w * 0.04), y: Math.round(h * 0.16), width: Math.round(w * 1.08), zIndex: 18 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(124 * s), fontWeight: 900, align: 'center', lineHeight: 1.04, effectConfig: { skewX: 0, scaleY: 1.2 }, highlightStyle: 'accent-text' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.16), y: Math.round(h * 0.62), width: Math.round(w * 0.68), zIndex: 28 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(24 * s), fontWeight: 700, align: 'center', backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(18 * s), paddingY: Math.round(10 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.77), width: Math.round(uw * 0.5), zIndex: 28 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(280 * s), y: h - m - Math.round(44 * s), width: Math.round(280 * s), zIndex: 28 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 28 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 700,
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 200 * s), y: m, width: Math.round(200 * s), zIndex: 28 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(26 * s),
            fontWeight: 800,
            align: 'right',
            color: 'theme:accent',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: -Math.round(w * 0.04), y: Math.round(h * 0.17), width: Math.round(w * 1.08), zIndex: 18 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            latinFontId: 'playfair-display',
            fontSize: Math.round(156 * s),
            fontWeight: 900,
            align: 'center',
            lineHeight: 1.04,
            effectConfig: { skewX: 0, scaleY: 1.24 },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.11), y: Math.round(h * 0.60), width: Math.round(w * 0.78), zIndex: 28 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(27 * s),
            fontWeight: 700,
            align: 'center',
            lineHeight: 1.4,
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(20 * s),
            paddingY: Math.round(12 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.73), width: Math.round(uw * 0.56), zIndex: 28 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(21 * s),
            lineHeight: 1.7,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 280 * s), y: Math.round(h - m - 70 * s), width: Math.round(280 * s), zIndex: 28 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            align: 'right',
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

const echoShadowVariant: TemplateLayoutVariant = {
  id: 'echo-shadow',
  name: '透视回廊',
  summary: '重心倒置架构：副标正文居上，主标居下做 30° 透视纵深与 5 层斜向递进空心回声',
  decorationVariant: 'echo-shadow',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.068);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.4), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(220 * s), y: m, width: Math.round(220 * s), opacity: 0.22, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(44 * s), fontWeight: 900, align: 'right' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(uw * 0.46), zIndex: 26 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              fontSize: Math.round(24 * s),
              fontWeight: 700,
              backgroundFill: 'theme:primary',
              color: 'theme:bg',
              paddingX: Math.round(16 * s),
              paddingY: Math.round(8 * s),
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.34), width: Math.round(uw * 0.40), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), lineHeight: 1.7, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.38), y: Math.round(h * 0.30), width: Math.round(w * 0.56), rotation: -4, zIndex: 20 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              latinFontId: 'playfair-display',
              fontSize: Math.round(86 * s),
              fontWeight: 900,
              align: 'right',
              lineHeight: 1.05,
              effectConfig: {
                perspectiveTilt: 30,
                skewX: -8,
                scaleY: 1.18,
                echoCount: 5,
                echoOffsetX: -20,
                echoOffsetY: 26,
                echoHollow: true,
                extrudeColor: 'theme:accent',
              },
            }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(uw * 0.4), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: w - m - Math.round(260 * s), y: Math.round(m - 6 * s), width: Math.round(260 * s), opacity: 0.25, zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(52 * s),
            fontWeight: 900,
            align: 'right',
            color: 'theme:primary',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.145), width: Math.round(uw * 0.66), zIndex: 26 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(27 * s),
            fontWeight: 700,
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(9 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.28), y: Math.round(h * 0.255), width: Math.round(uw * 0.68), zIndex: 24 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            fontSize: Math.round(20 * s),
            align: 'right',
            lineHeight: 1.7,
            color: 'theme:secondary',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.08), y: Math.round(h * 0.44), width: Math.round(w * 0.86), rotation: -4, zIndex: 20 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            latinFontId: 'playfair-display',
            fontSize: Math.round(104 * s),
            fontWeight: 900,
            align: 'right',
            lineHeight: 1.04,
            effectConfig: {
              perspectiveTilt: 30,
              skewX: -8,
              scaleY: 1.18,
              echoCount: 5,
              echoOffsetX: -24,
              echoOffsetY: 32,
              echoHollow: true,
              extrudeColor: 'theme:accent',
            },
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 64 * s), width: Math.round(uw * 0.45), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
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

// ============================================================================
// 14. 斜切张力（3 套狂放破格构图：-20°斜劈大出血 / 阶梯错位爆炸 / 205%极巨拉伸）
// ============================================================================
const slashWedgeVariant: TemplateLayoutVariant = {
  id: 'slash-wedge',
  name: '斜劈撞色',
  summary: '-20° 锋利斜切劈分画面，126px 特黑沿斜刀口出血狂飙',
  decorationVariant: 'slash-wedge',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(240 * s), y: m, width: Math.round(240 * s), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(48 * s), fontWeight: 900, align: 'right', effect: 'outline', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(uw * 0.64), rotation: -16, zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(98 * s), fontWeight: 900, lineHeight: 1.04, effectConfig: { skewX: -12, scaleY: 1.08, extrudeEnabled: true, extrudeDepth: 5, extrudeAngle: 135, extrudeColor: 'theme:accent' } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.48), y: Math.round(h * 0.46), width: Math.round(uw * 0.46), rotation: -16, zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(24 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.68), width: Math.round(uw * 0.38), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(uw * 0.42), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.52), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 700,
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 330 * s), y: m, width: Math.round(330 * s), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(62 * s),
            fontWeight: 900,
            align: 'right',
            effect: 'outline',
            color: 'theme:accent',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.07),
            y: Math.round(h * 0.15),
            width: Math.round(w * 0.84),
            rotation: -15,
            zIndex: 20,
          }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(112 * s),
            fontWeight: 900,
            lineHeight: 1.04,
            effectConfig: {
              skewX: -12,
              scaleY: 1.08,
              extrudeEnabled: true,
              extrudeDepth: 5,
              extrudeAngle: 135,
              extrudeColor: 'theme:accent',
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.18),
            y: Math.round(h * 0.59),
            width: Math.round(w * 0.74),
            rotation: -15,
            zIndex: 26,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(26 * s),
            fontWeight: 700,
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(18 * s),
            paddingY: Math.round(12 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.75), width: Math.round(uw * 0.58), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 300 * s), y: Math.round(h - m - 70 * s), width: Math.round(300 * s), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            align: 'right',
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

const slashStaggerVariant: TemplateLayoutVariant = {
  id: 'slash-stagger',
  name: '阶梯爆炸',
  summary: '逐行剧烈左右错位交织交替空心描边，彻底粉碎垂直对齐',
  decorationVariant: 'slash-stagger',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(220 * s), y: m, width: Math.round(220 * s), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(38 * s), fontWeight: 900, align: 'right', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.08), y: Math.round(h * 0.16), width: Math.round(w * 0.78), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(92 * s), fontWeight: 900, lineHeight: 1.06, effectConfig: { textPathMode: 'cascade', warpIntensity: 78, skewX: -10, scaleY: 1.05 } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.60), width: Math.round(uw * 0.48), rotation: 3, zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(23 * s), fontWeight: 700, backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(9 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.62), width: Math.round(uw * 0.40), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(19 * s), align: 'right', color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(uw * 0.44), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            fontWeight: 700,
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 220 * s), y: m, width: Math.round(220 * s), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(42 * s),
            fontWeight: 900,
            align: 'right',
            color: 'theme:accent',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.08), y: Math.round(h * 0.16), width: Math.round(w * 0.84), zIndex: 20 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(110 * s),
            fontWeight: 900,
            lineHeight: 1.06,
            effectConfig: {
              textPathMode: 'cascade',
              warpIntensity: 84,
              skewX: -10,
              scaleY: 1.06,
            },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.59), width: Math.round(uw * 0.72), rotation: 3, zIndex: 26 }),
          style: makeBaseStyle({
            fontSize: Math.round(26 * s),
            fontWeight: 700,
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(18 * s),
            paddingY: Math.round(12 * s),
            boxRadius: 4,
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.32), y: Math.round(h * 0.725), width: Math.round(uw * 0.62), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            align: 'right',
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 70 * s), width: Math.round(uw * 0.48), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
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

const slashStretchVariant: TemplateLayoutVariant = {
  id: 'slash-stretch',
  name: '纵拉穿刺',
  summary: '205% 极端纵向撕裂拉伸纪念碑大字，中腹被反白横幅斜劈腰斩',
  decorationVariant: 'slash-stretch',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.48), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(200 * s), y: m, width: Math.round(200 * s), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(36 * s), align: 'right', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.04), y: Math.round(h * 0.24), width: Math.round(uw * 0.64), zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(84 * s), fontWeight: 900, lineHeight: 1.0, color: 'theme:accent', effectConfig: { scaleX: 0.85, scaleY: 1.85 } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.10), y: Math.round(h * 0.48), width: Math.round(uw * 0.62), rotation: -3, zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(23 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.62), y: Math.round(h * 0.56), width: Math.round(uw * 0.34), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(uw * 0.48), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.55), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 220 * s), y: m, width: Math.round(220 * s), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(40 * s),
            fontWeight: 900,
            align: 'right',
            color: 'theme:accent',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.04), y: Math.round(h * 0.22), width: Math.round(w * 0.92), zIndex: 18 }),
          style: makeBaseStyle({
            fontSize: Math.round(112 * s),
            fontWeight: 900,
            align: 'center',
            lineHeight: 1.02,
            color: 'theme:accent',
            effectConfig: { skewX: 0, scaleX: 0.80, scaleY: 1.72 },
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.08), y: Math.round(h * 0.44), width: Math.round(w * 0.84), rotation: -3, zIndex: 26 }),
          style: makeBaseStyle({
            fontSize: Math.round(27 * s),
            fontWeight: 700,
            align: 'center',
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(18 * s),
            paddingY: Math.round(12 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.745), width: Math.round(uw * 0.60), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 300 * s), y: Math.round(h - m - 70 * s), width: Math.round(300 * s), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            align: 'right',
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

// ============================================================================
// 15. 星图环绕（3 套真·环绕与弯曲排字：360°环形绕球 / 弧穹跨栏 / 流体波浪）
// ============================================================================
const orbitSpheresVariant: TemplateLayoutVariant = {
  id: 'orbit-spheres',
  name: '浮球环绕',
  summary: '360° 环形文字轨道真正围绕 3D 渐变浮球旋转，打破一切方盒限制',
  decorationVariant: 'orbit-spheres',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(280 * s), opacity: 0.35, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(84 * s), fontWeight: 900, effect: 'outline', color: 'theme:accent' }),
          };
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(46 * s), y: m, width: Math.round(44 * s), maxHeight: Math.round(h * 0.60), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.14), y: Math.round(h * 0.08), width: Math.round(w * 0.38), zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(32 * s), fontWeight: 800, letterSpacing: 0.05, effectConfig: { textPathMode: 'circle', warpIntensity: 78 } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.28), width: Math.round(uw * 0.36), zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(25 * s), fontWeight: 700, borderStyle: 'left-bar', boxBorderColor: 'theme:accent', paddingX: Math.round(14 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.56), y: Math.round(h * 0.54), width: Math.round(uw * 0.36), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(19 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(uw * 0.45), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.045), width: Math.round(520 * s), opacity: 0.32, zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(88 * s),
            fontWeight: 900,
            effect: 'outline',
            color: 'theme:accent',
          }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 48 * s), y: m, width: Math.round(46 * s), maxHeight: Math.round(h * 0.44), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            color: 'theme:secondary',
            letterSpacing: 0.14,
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.08), y: Math.round(h * 0.08), width: Math.round(w * 0.84), zIndex: 20 }),
          style: makeBaseStyle({
            fontSize: Math.round(44 * s),
            fontWeight: 800,
            letterSpacing: 0.06,
            effectConfig: {
              textPathMode: 'circle',
              warpIntensity: 78,
            },
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.72), width: Math.round(uw * 0.76), zIndex: 26 }),
          style: makeBaseStyle({
            fontSize: Math.round(28 * s),
            fontWeight: 700,
            lineHeight: 1.42,
            borderStyle: 'left-bar',
            boxBorderColor: 'theme:accent',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(6 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.32), y: Math.round(h * 0.82), width: Math.round(uw * 0.64), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(20 * s),
            align: 'right',
            lineHeight: 1.65,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 64 * s), width: Math.round(uw * 0.42), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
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

const orbitRailVariant: TemplateLayoutVariant = {
  id: 'orbit-rail',
  name: '弧穹星环',
  summary: '大拱形穹顶排字跨于左右 90° 贴边微字围栏之上',
  decorationVariant: 'orbit-rail',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.03), y: Math.round(h * 0.14), width: Math.round(42 * s), maxHeight: Math.round(h * 0.72), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:secondary' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.945), y: Math.round(h * 0.14), width: Math.round(42 * s), maxHeight: Math.round(h * 0.72), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), writingMode: 'vertical-rl', tateChuYoko: true, color: 'theme:secondary' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.35), y: m, width: Math.round(w * 0.30), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(24 * s), align: 'center', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.14), y: Math.round(h * 0.14), width: Math.round(w * 0.72), zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(74 * s), fontWeight: 900, effectConfig: { textPathMode: 'arch', warpIntensity: 74 } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.20), y: Math.round(h * 0.56), width: Math.round(w * 0.60), zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(23 * s), align: 'center', borderStyle: 'top-bottom', paddingY: Math.round(8 * s) }),
          };
        case 'body':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.22), y: Math.round(h * 0.74), width: Math.round(w * 0.56), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), align: 'center', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(m * 0.62), y: Math.round(h * 0.14), width: Math.round(40 * s), maxHeight: Math.round(h * 0.52), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            color: 'theme:secondary',
            letterSpacing: 0.14,
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m * 0.62 - 40 * s), y: Math.round(h * 0.32), width: Math.round(40 * s), maxHeight: Math.round(h * 0.52), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(17 * s),
            writingMode: 'vertical-rl',
            tateChuYoko: true,
            color: 'theme:secondary',
            letterSpacing: 0.12,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.35), y: Math.round(h * 0.08), width: Math.round(w * 0.30), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(28 * s),
            fontWeight: 800,
            align: 'center',
            color: 'theme:accent',
            letterSpacing: 0.2,
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.11), y: Math.round(h * 0.21), width: Math.round(w * 0.78), zIndex: 20 }),
          style: makeBaseStyle({
            fontSize: Math.round(62 * s),
            fontWeight: 900,
            letterSpacing: 0.04,
            effectConfig: {
              textPathMode: 'arch',
              warpIntensity: 78,
            },
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.18), y: Math.round(h * 0.57), width: Math.round(w * 0.64), zIndex: 26 }),
          style: makeBaseStyle({
            fontSize: Math.round(25 * s),
            fontWeight: 600,
            align: 'center',
            borderStyle: 'top-bottom',
            paddingX: Math.round(8 * s),
            paddingY: Math.round(12 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.18), y: Math.round(h * 0.72), width: Math.round(w * 0.64), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            align: 'center',
            lineHeight: 1.72,
            color: 'theme:secondary',
          }),
        };
      default:
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.2), y: Math.round(h * 0.45), width: Math.round(w * 0.6) }),
          style: makeBaseStyle({ fontSize: Math.round(24 * s) }),
        };
    }
  },
};

const orbitConstellationVariant: TemplateLayoutVariant = {
  id: 'orbit-constellation',
  name: '双星宿阵',
  summary: '左侧竖排渐变主标与右下 360° 环形卫星文字共舞，配合 90° 空心年份构成双重心星阵',
  decorationVariant: 'orbit-constellation',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.35), zIndex: 26 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.13), width: Math.round(uw * 0.28), maxHeight: Math.round(h * 0.72), zIndex: 22 }),
            style: makeBaseStyle({
              fontSize: Math.round(64 * s),
              fontWeight: 900,
              lineHeight: 1.12,
              writingMode: 'vertical-rl',
              effectConfig: {
                gradientEnabled: true,
                gradientFrom: 'theme:primary',
                gradientTo: 'theme:accent',
                gradientAngle: 180,
              },
            }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(210 * s), y: Math.round(h * 0.11), width: Math.round(240 * s), rotation: 90, opacity: 0.28, zIndex: 14 }),
            style: makeBaseStyle({
              latinFontId: 'syne',
              fontSize: Math.round(48 * s),
              fontWeight: 900,
              align: 'center',
              effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2, strokeColor: 'theme:accent' },
            }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.22), width: Math.round(uw * 0.26), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), lineHeight: 1.7, color: 'theme:secondary' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.60), y: Math.round(h * 0.36), width: Math.round(w * 0.34), zIndex: 26 }),
            style: makeBaseStyle({
              fontSize: Math.round(18 * s),
              fontWeight: 700,
              letterSpacing: 0.05,
              effectConfig: { textPathMode: 'circle', warpIntensity: 78 },
            }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: h - m - Math.round(44 * s), width: Math.round(uw * 0.32), zIndex: 24 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 26 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.12), width: Math.round(uw * 0.36), maxHeight: Math.round(h * 0.56), zIndex: 22 }),
          style: makeBaseStyle({
            fontSize: Math.round(84 * s),
            fontWeight: 900,
            lineHeight: 1.15,
            writingMode: 'vertical-rl',
            effectConfig: {
              gradientEnabled: true,
              gradientFrom: 'theme:primary',
              gradientTo: 'theme:accent',
              gradientAngle: 180,
            },
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: w - m - Math.round(230 * s), y: Math.round(h * 0.11), width: Math.round(280 * s), rotation: 90, opacity: 0.28, zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(58 * s),
            fontWeight: 900,
            align: 'center',
            effectConfig: {
              strokeEnabled: true,
              hollow: true,
              strokeWidth: 2,
              strokeColor: 'theme:accent',
            },
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.275), width: Math.round(uw * 0.50), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(20 * s),
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.49), width: Math.round(w * 0.50), zIndex: 26 }),
          style: makeBaseStyle({
            fontSize: Math.round(21 * s),
            fontWeight: 700,
            letterSpacing: 0.05,
            effectConfig: {
              textPathMode: 'circle',
              warpIntensity: 78,
            },
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 64 * s), width: Math.round(uw * 0.42), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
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

// ============================================================================
// 16. 反差装置（3 套构图变体）
// ============================================================================
const monolithPillarVariant: TemplateLayoutVariant = {
  id: 'monolith-pillar',
  name: '旋转巨柱',
  summary: '左侧深色全高实心巨柱内嵌 -90° 旋转反白主标，右侧极简工业信息格形成强烈东西反差',
  decorationVariant: 'monolith-pillar',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      const boxW = Math.round(h * 0.80);
      switch (slot) {
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.13 - boxW / 2), y: Math.round(h * 0.50 - 98 * s), width: boxW, rotation: -90, zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(62 * s), fontWeight: 900, lineHeight: 1.05, align: 'center', color: 'theme:bg' }),
          };
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: m, width: Math.round(w * 0.58), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.16), width: Math.round(w * 0.58), zIndex: 22 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(74 * s), fontWeight: 900, color: 'theme:accent' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.44), width: Math.round(w * 0.56), zIndex: 18 }),
            style: makeBaseStyle({ fontSize: Math.round(25 * s), fontWeight: 700, borderStyle: 'left-bar', boxBorderColor: 'theme:accent', paddingX: Math.round(16 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.64), width: Math.round(w * 0.56), zIndex: 16 }),
            style: makeBaseStyle({ fontSize: Math.round(19 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.34), y: h - m - Math.round(44 * s), width: Math.round(w * 0.56), zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    const boxW = Math.round(h * 0.74);
    switch (slot) {
      case 'title':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.16 - boxW / 2),
            y: Math.round(h * 0.415),
            width: boxW,
            rotation: -90,
            zIndex: 24,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(78 * s),
            fontWeight: 900,
            lineHeight: 1.05,
            align: 'center',
            color: 'theme:bg',
            highlightStyle: 'accent-text',
          }),
        };
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.38), y: m, width: Math.round(w * 0.55), zIndex: 24 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.38), y: Math.round(h * 0.13), width: Math.round(w * 0.55), zIndex: 22 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(92 * s),
            fontWeight: 900,
            color: 'theme:accent',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.38), y: Math.round(h * 0.44), width: Math.round(w * 0.54), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(28 * s),
            fontWeight: 700,
            lineHeight: 1.45,
            borderStyle: 'left-bar',
            boxBorderColor: 'theme:accent',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(6 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.38), y: Math.round(h * 0.64), width: Math.round(w * 0.54), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(20 * s),
            lineHeight: 1.72,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.38), y: Math.round(h - m - 58 * s), width: Math.round(w * 0.54), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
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

const monolithDotsVariant: TemplateLayoutVariant = {
  id: 'monolith-dots',
  name: '圆点穿刺',
  summary: '居中 126px 超宽巨标配合前景层反色几何圆点穿刺文字表面，形成强烈视错觉装置感',
  decorationVariant: 'monolith-dots',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: w - m - Math.round(240 * s), y: m, width: Math.round(240 * s), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(38 * s), fontWeight: 900, align: 'right', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.05), y: Math.round(h * 0.16), width: Math.round(w * 0.90), zIndex: 18 }),
            style: makeBaseStyle({
              fontSize: Math.round(92 * s),
              fontWeight: 900,
              align: 'center',
              lineHeight: 1.04,
            }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.62), width: Math.round(uw * 0.52), zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(23 * s), fontWeight: 700, align: 'right', backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.68), width: Math.round(uw * 0.40), zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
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
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.5), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: Math.round(w - m - 260 * s), y: m, width: Math.round(260 * s), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(42 * s),
            fontWeight: 900,
            align: 'right',
            color: 'theme:accent',
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.04), y: Math.round(h * 0.18), width: Math.round(w * 0.92), zIndex: 18 }),
          style: makeBaseStyle({
            fontSize: Math.round(126 * s),
            fontWeight: 900,
            align: 'center',
            lineHeight: 1.02,
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.28), y: Math.round(h * 0.64), width: Math.round(uw * 0.68), zIndex: 26 }),
          style: makeBaseStyle({
            fontSize: Math.round(26 * s),
            fontWeight: 700,
            align: 'right',
            backgroundFill: 'theme:accent',
            color: 'theme:bg',
            paddingX: Math.round(18 * s),
            paddingY: Math.round(10 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.77), width: Math.round(uw * 0.56), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(20 * s),
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.62), y: Math.round(h - m - 58 * s), width: Math.round(uw * 0.36), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
            align: 'right',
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

const monolithBleedVariant: TemplateLayoutVariant = {
  id: 'monolith-bleed',
  name: '右缘出血',
  summary: '贴紧画布右缘微出血的 124px 超巨竖排主标，左区留出 64% 极简工业刊物编排与条码',
  decorationVariant: 'monolith-bleed',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.4), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent' }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.14), width: Math.round(360 * s), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(68 * s), fontWeight: 900, effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2.5, strokeColor: 'theme:accent' } }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.72), y: Math.round(h * 0.04), width: Math.round(w * 0.32), maxHeight: Math.round(h * 0.88), zIndex: 22 }),
            style: makeBaseStyle({ fontSize: Math.round(92 * s), fontWeight: 900, lineHeight: 0.96, writingMode: 'vertical-rl' }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.44), width: Math.round(uw * 0.48), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(24 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(uw * 0.46), zIndex: 16 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(90 * s), width: Math.round(uw * 0.44), zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.52), zIndex: 12 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(18 * s),
            color: 'theme:accent',
            letterSpacing: 0.14,
          }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.13), width: Math.round(420 * s), zIndex: 20 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(82 * s),
            fontWeight: 900,
            effectConfig: {
              strokeEnabled: true,
              hollow: true,
              strokeWidth: 2.5,
              strokeColor: 'theme:accent',
            },
          }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({
            x: Math.round(w * 0.695),
            y: Math.round(h * 0.045),
            width: Math.round(w * 0.36),
            maxHeight: Math.round(h * 0.88),
            zIndex: 22,
          }),
          style: makeBaseStyle({
            fontSize: Math.round(124 * s),
            fontWeight: 900,
            lineHeight: 0.96,
            writingMode: 'vertical-rl',
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.44), width: Math.round(w * 0.54), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(26 * s),
            fontWeight: 700,
            lineHeight: 1.4,
            backgroundFill: 'theme:primary',
            color: 'theme:bg',
            paddingX: Math.round(16 * s),
            paddingY: Math.round(12 * s),
          }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(w * 0.52), zIndex: 24 }),
          style: makeBaseStyle({
            fontSize: Math.round(20 * s),
            lineHeight: 1.68,
            color: 'theme:secondary',
          }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 110 * s), width: Math.round(w * 0.48), zIndex: 14 }),
          style: makeBaseStyle({
            latinFontId: 'jetbrains-mono',
            fontSize: Math.round(16 * s),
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

// ============================================================================
// 4 套实验先锋风格的「标题在画面右侧」专属构图变体
// ============================================================================
const echoRightDriftVariant: TemplateLayoutVariant = {
  id: 'echo-right-drift',
  name: '右漂叠影',
  summary: '主标锚定右侧并向左水平偏移拖出 4 层空心速度残影，左下留白承托反白副标与正文',
  decorationVariant: 'echo-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.36), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.14), width: Math.round(280 * s), opacity: 0.22, zIndex: 12 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(48 * s), fontWeight: 900 }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.46), width: Math.round(uw * 0.38), zIndex: 24 }),
            style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(23 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(14 * s), paddingY: Math.round(8 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.66), width: Math.round(uw * 0.38), zIndex: 22 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.16), width: Math.round(w - m - w * 0.42), zIndex: 22 }),
            style: makeBaseStyle({
              zhFontId: 'noto-serif-sc',
              fontSize: Math.round(88 * s),
              fontWeight: 900,
              lineHeight: 1.08,
              align: 'right',
              effectConfig: { echoCount: 4, echoOffsetX: -30, echoOffsetY: 12, echoHollow: true, extrudeColor: 'theme:accent' },
            }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.58), y: h - m - Math.round(44 * s), width: Math.round(w - m - w * 0.58), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.12), width: Math.round(280 * s), opacity: 0.22, zIndex: 12 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(52 * s), fontWeight: 900 }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.34), y: Math.round(h * 0.16), width: Math.round(w - m - w * 0.34), zIndex: 22 }),
          style: makeBaseStyle({
            zhFontId: 'noto-serif-sc',
            latinFontId: 'playfair-display',
            fontSize: Math.round(104 * s),
            fontWeight: 900,
            lineHeight: 1.08,
            align: 'right',
            effectConfig: { echoCount: 4, echoOffsetX: -36, echoOffsetY: 14, echoHollow: true, extrudeColor: 'theme:accent' },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.62), width: Math.round(uw * 0.62), zIndex: 26 }),
          style: makeBaseStyle({ zhFontId: 'noto-serif-sc', fontSize: Math.round(26 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.76), width: Math.round(uw * 0.56), zIndex: 24 }),
          style: makeBaseStyle({ fontSize: Math.round(20 * s), lineHeight: 1.7, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.58), y: Math.round(h - m - 58 * s), width: Math.round(w - m - w * 0.58), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.4), y: Math.round(h * 0.45), width: Math.round(w * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const slashRightShearVariant: TemplateLayoutVariant = {
  id: 'slash-right-shear',
  name: '右冲剪切',
  summary: '反向左上→右下锋利斜刀切面，右半幅主标 +12° 顺冲倾斜配立体挤压冲向右缘',
  decorationVariant: 'slash-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const uw = w - m * 2;
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.36), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.13), width: Math.round(300 * s), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(52 * s), fontWeight: 900, effect: 'outline', color: 'theme:accent' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.36), y: Math.round(h * 0.15), width: Math.round(w - m - 24 * s - w * 0.36), rotation: 10, zIndex: 22 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(84 * s), fontWeight: 900, lineHeight: 1.05, align: 'right', effectConfig: { skewX: 10, scaleY: 1.06, extrudeEnabled: true, extrudeDepth: 5, extrudeAngle: 45, extrudeColor: 'theme:accent' } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: Math.round(uw * 0.42), rotation: 6, zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(14 * s), paddingY: Math.round(8 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.74), width: Math.round(uw * 0.40), zIndex: 22 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.60), y: h - m - Math.round(44 * s), width: Math.round(w - m - w * 0.60), zIndex: 16 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(uw * 0.45), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.11), width: Math.round(320 * s), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(60 * s), fontWeight: 900, effect: 'outline', color: 'theme:accent' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.30), y: Math.round(h * 0.19), width: Math.round(w - m - 28 * s - w * 0.30), rotation: 12, zIndex: 22 }),
          style: makeBaseStyle({
            latinFontId: 'syne',
            fontSize: Math.round(100 * s),
            fontWeight: 900,
            lineHeight: 1.05,
            align: 'right',
            effectConfig: { skewX: 10, scaleY: 1.08, extrudeEnabled: true, extrudeDepth: 6, extrudeAngle: 45, extrudeColor: 'theme:accent' },
            highlightStyle: 'accent-text',
          }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.64), width: Math.round(uw * 0.66), rotation: 6, zIndex: 26 }),
          style: makeBaseStyle({ fontSize: Math.round(25 * s), fontWeight: 700, backgroundFill: 'theme:primary', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.78), width: Math.round(uw * 0.54), zIndex: 24 }),
          style: makeBaseStyle({ fontSize: Math.round(20 * s), lineHeight: 1.68, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.58), y: Math.round(h - m - 58 * s), width: Math.round(w - m - w * 0.58), zIndex: 16 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.35), y: Math.round(h * 0.45), width: Math.round(w * 0.5) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

const orbitRightEclipseVariant: TemplateLayoutVariant = {
  id: 'orbit-right-eclipse',
  name: '右蚀星弧',
  summary: '右缘半出血 3D 蚀月巨球配中右侧拱形渐变主标环抱星球，左栏错落编排星表信息',
  decorationVariant: 'orbit-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.34), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.13), width: Math.round(320 * s), opacity: 0.34, zIndex: 14 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(62 * s), fontWeight: 900, effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2, strokeColor: 'theme:accent' } }),
          };
        case 'subtitle':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.52), width: Math.round(w * 0.36), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(22 * s), fontWeight: 700, borderStyle: 'left-bar', boxBorderColor: 'theme:accent', paddingX: Math.round(14 * s) }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.72), width: Math.round(w * 0.36), zIndex: 22 }),
            style: makeBaseStyle({ fontSize: Math.round(18 * s), color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.40), y: Math.round(h * 0.16), width: Math.round(w * 0.56), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(58 * s), fontWeight: 900, lineHeight: 1.12, effectConfig: { textPathMode: 'arch', warpIntensity: 66, gradientEnabled: true, gradientFrom: 'theme:primary', gradientTo: 'theme:accent', gradientAngle: 120 } }),
          };
        case 'meta':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.58), y: h - m - Math.round(44 * s), width: Math.round(w - m - w * 0.58), zIndex: 18 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), align: 'right', color: 'theme:secondary' }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.36), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.115), width: Math.round(360 * s), opacity: 0.34, zIndex: 14 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(74 * s), fontWeight: 900, effectConfig: { strokeEnabled: true, hollow: true, strokeWidth: 2, strokeColor: 'theme:accent' } }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.30), y: Math.round(h * 0.17), width: Math.round(w * 0.66), zIndex: 24 }),
          style: makeBaseStyle({ fontSize: Math.round(64 * s), fontWeight: 900, lineHeight: 1.12, effectConfig: { textPathMode: 'arch', warpIntensity: 66, gradientEnabled: true, gradientFrom: 'theme:primary', gradientTo: 'theme:accent', gradientAngle: 120 } }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.61), width: Math.round(w * 0.54), zIndex: 24 }),
          style: makeBaseStyle({ fontSize: Math.round(25 * s), fontWeight: 700, borderStyle: 'left-bar', boxBorderColor: 'theme:accent', paddingX: Math.round(14 * s), paddingY: Math.round(6 * s) }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.75), width: Math.round(w * 0.52), zIndex: 22 }),
          style: makeBaseStyle({ fontSize: Math.round(20 * s), lineHeight: 1.68, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.58), y: Math.round(h - m - 58 * s), width: Math.round(w - m - w * 0.58), zIndex: 18 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), align: 'right', color: 'theme:secondary' }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.35), y: Math.round(h * 0.45), width: Math.round(w * 0.55) }), style: makeBaseStyle({ fontSize: Math.round(24 * s) }) };
    }
  },
};

const monolithRightSlabVariant: TemplateLayoutVariant = {
  id: 'monolith-right-slab',
  name: '右壁巨碑',
  summary: '右侧 62% 全高深色纪念碑墙体，内嵌右对齐 138% 纵拉反白巨标，左侧极简工业留白栏',
  decorationVariant: 'monolith-right',
  getSlotDefaults: (slot, w, h) => {
    const m = Math.round(Math.min(w, h) * 0.065);
    const { isWide, s } = getScaleContext(w, h);

    if (isWide) {
      switch (slot) {
        case 'kicker':
          return {
            layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.26), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(16 * s), color: 'theme:accent', letterSpacing: 0.14 }),
          };
        case 'accent':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.16), width: Math.round(w * 0.26), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(56 * s), fontWeight: 900, color: 'theme:accent' }),
          };
        case 'body':
          return {
            layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: Math.round(w * 0.26), zIndex: 20 }),
            style: makeBaseStyle({ fontSize: Math.round(17 * s), lineHeight: 1.68, color: 'theme:secondary' }),
          };
        case 'meta':
          return {
            layout: makeBaseLayout({ x: m, y: h - m - Math.round(44 * s), width: Math.round(w * 0.26), zIndex: 20 }),
            style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(14 * s), color: 'theme:secondary' }),
          };
        case 'title':
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.16), width: Math.round(w - m - w * 0.42), zIndex: 24 }),
            style: makeBaseStyle({ fontSize: Math.round(88 * s), fontWeight: 900, lineHeight: 1.04, align: 'right', color: 'theme:bg', effectConfig: { scaleX: 0.84, scaleY: 1.32 } }),
          };
        case 'subtitle':
        default:
          return {
            layout: makeBaseLayout({ x: Math.round(w * 0.46), y: Math.round(h * 0.72), width: Math.round(w - m - w * 0.46), zIndex: 26 }),
            style: makeBaseStyle({ fontSize: Math.round(23 * s), fontWeight: 700, align: 'right', backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(8 * s) }),
          };
      }
    }

    switch (slot) {
      case 'kicker':
        return {
          layout: makeBaseLayout({ x: m, y: m, width: Math.round(w * 0.28), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(17 * s), color: 'theme:accent', letterSpacing: 0.14 }),
        };
      case 'accent':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.14), width: Math.round(w * 0.29), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'syne', fontSize: Math.round(62 * s), fontWeight: 900, color: 'theme:accent' }),
        };
      case 'body':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h * 0.56), width: Math.round(w * 0.29), zIndex: 20 }),
          style: makeBaseStyle({ fontSize: Math.round(19 * s), lineHeight: 1.72, color: 'theme:secondary' }),
        };
      case 'meta':
        return {
          layout: makeBaseLayout({ x: m, y: Math.round(h - m - 64 * s), width: Math.round(w * 0.29), zIndex: 20 }),
          style: makeBaseStyle({ latinFontId: 'jetbrains-mono', fontSize: Math.round(15 * s), color: 'theme:secondary' }),
        };
      case 'title':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.42), y: Math.round(h * 0.18), width: Math.round(w - m - w * 0.42), zIndex: 24 }),
          style: makeBaseStyle({ fontSize: Math.round(104 * s), fontWeight: 900, lineHeight: 1.04, align: 'right', color: 'theme:bg', effectConfig: { scaleX: 0.82, scaleY: 1.38 }, highlightStyle: 'accent-text' }),
        };
      case 'subtitle':
        return {
          layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.72), width: Math.round(w - m - w * 0.44), zIndex: 26 }),
          style: makeBaseStyle({ fontSize: Math.round(25 * s), fontWeight: 700, align: 'right', backgroundFill: 'theme:accent', color: 'theme:bg', paddingX: Math.round(16 * s), paddingY: Math.round(10 * s) }),
        };
      default:
        return { layout: makeBaseLayout({ x: Math.round(w * 0.44), y: Math.round(h * 0.45), width: Math.round(w * 0.48) }), style: makeBaseStyle({ fontSize: Math.round(24 * s), align: 'right' }) };
    }
  },
};

export const EXPERIMENTAL_MASTER_TEMPLATES: MasterTemplate[] = [
  {
    id: 'echo-bleed',
    name: '回声叠境',
    enName: 'Echo Bleed',
    tag: '叠印 / 透视',
    description: '140px+ 超巨出血主标、4 层空心瀑布回声、真实磨砂玻璃劈裂与 30° 透视回廊。',
    defaultThemeId: 'echo-asagi-red',
    curatedThemeIds: [
      'echo-asagi-red',
      'ink-cyan-mist',
      'gallery-vermilion',
      'dark-gallery',
      'monolith-chrome-red',
    ],
    defaultTexture: 'film-noise',
    defaultTextureOpacity: 0.34,
    decorationType: 'echo-bleed',
    previewColors: ['#DCE6E4', '#132422', '#C92A2A'],
    variants: [echoRibbonVariant, echoFrostedVariant, echoShadowVariant, echoRightDriftVariant],
    getSlotDefaults: echoRibbonVariant.getSlotDefaults,
  },
  {
    id: 'kinetic-slash',
    name: '斜切张力',
    enName: 'Kinetic Slash',
    tag: '斜切 / 拉伸',
    description: '-15° 锋利斜切出血、逐行交替空心阶梯爆炸与 172% 纵拉纪念碑字穿刺。',
    defaultThemeId: 'slash-bauhaus-rose',
    curatedThemeIds: [
      'slash-bauhaus-rose',
      'gallery-vermilion',
      'acid-cobalt',
      'pop-risograph',
      'monolith-chrome-red',
    ],
    defaultTexture: 'paper-grain',
    defaultTextureOpacity: 0.32,
    decorationType: 'kinetic-slash',
    previewColors: ['#F4EAE6', '#161314', '#E11D48'],
    variants: [slashWedgeVariant, slashStaggerVariant, slashStretchVariant, slashRightShearVariant],
    getSlotDefaults: slashWedgeVariant.getSlotDefaults,
  },
  {
    id: 'orbit-scatter',
    name: '星图环绕',
    enName: 'Orbit Scatter',
    tag: '环绕 / 星阵',
    description: '360° 环形文字围绕 3D 浮球旋转、大拱形穹顶跨栏与竖排+环形双星宿阵。',
    defaultThemeId: 'orbit-cobalt-mist',
    curatedThemeIds: [
      'orbit-cobalt-mist',
      'dark-gallery',
      'klein-blueprint',
      'echo-asagi-red',
      'acid-hyper-lime',
    ],
    defaultTexture: 'dot-grid',
    defaultTextureOpacity: 0.28,
    decorationType: 'orbit-scatter',
    previewColors: ['#EAECEF', '#141726', '#2F5BFF'],
    variants: [orbitSpheresVariant, orbitRailVariant, orbitConstellationVariant, orbitRightEclipseVariant],
    getSlotDefaults: orbitSpheresVariant.getSlotDefaults,
  },
  {
    id: 'acid-monolith',
    name: '反差装置',
    enName: 'Acid Monolith',
    tag: '装置 / 巨构',
    description: '-90° 旋转反白实心巨柱、前景反色圆点穿刺超巨标与右缘微出血档案画册。',
    defaultThemeId: 'monolith-chrome-red',
    curatedThemeIds: [
      'monolith-chrome-red',
      'dark-gallery',
      'gallery-vermilion',
      'acid-hyper-lime',
      'pop-cobalt-zine',
    ],
    defaultTexture: 'film-noise',
    defaultTextureOpacity: 0.38,
    decorationType: 'acid-monolith',
    previewColors: ['#15161A', '#ECEEF2', '#FF2E2E'],
    variants: [monolithPillarVariant, monolithDotsVariant, monolithBleedVariant, monolithRightSlabVariant],
    getSlotDefaults: monolithPillarVariant.getSlotDefaults,
  },
];
