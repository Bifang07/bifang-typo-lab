export type SemanticSlot =
  | 'kicker'
  | 'title'
  | 'subtitle'
  | 'body'
  | 'meta'
  | 'accent'
  | 'custom';

export type WritingMode = 'horizontal-tb' | 'vertical-rl';

export type TextAlign = 'left' | 'center' | 'right' | 'justify';

export type TextEffect =
  | 'none'
  | 'outline'
  | 'shadow'
  | 'gradient'
  | 'retro-offset'
  | 'neon'
  | 'extrude-3d'
  | 'glitch'
  | 'letterpress'
  | 'double-outline';

export type TextPathMode = 'none' | 'wave' | 'arch' | 'circle' | 'cascade';

export interface TextEffectConfig {
  // 1. 描边
  strokeEnabled: boolean;
  strokeWidth: number;
  strokeColor: string;
  hollow: boolean;

  // 2. 渐变填充
  gradientEnabled: boolean;
  gradientFrom: string;
  gradientVia: string;
  gradientTo: string;
  gradientAngle: number;

  // 3. 投影 & 霓虹发光
  shadowEnabled: boolean;
  shadowOffsetX: number;
  shadowOffsetY: number;
  shadowBlur: number;
  shadowColor: string;
  shadowOpacity: number;

  glowEnabled: boolean;
  glowColor: string;
  glowRadius: number;
  glowIntensity: number;

  // 4. 3D 立体挤压 & 故障色差
  extrudeEnabled: boolean;
  extrudeDepth: number;
  extrudeAngle: number;
  extrudeColor: string;

  glitchEnabled: boolean;
  glitchOffset: number;
  glitchColorA: string;
  glitchColorB: string;

  // 5. 字形微变与创意形态
  skewX: number;
  skewY?: number;
  scaleX?: number;
  scaleY: number;
  perspectiveTilt?: number;
  textPathMode?: TextPathMode;
  warpIntensity?: number;

  // 6. 大步距多重回声叠影
  echoCount?: number;
  echoOffsetX?: number;
  echoOffsetY?: number;
  echoHollow?: boolean;
}

export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'difference'
  | 'screen'
  | 'overlay';

export type HighlightStyle =
  | 'marker'
  | 'underline'
  | 'pill'
  | 'outline-pill'
  | 'accent-text';

export type BoxBorderStyle =
  | 'none'
  | 'full'
  | 'top-bottom'
  | 'left-bar';

export type BackgroundTexture =
  | 'none'
  | 'paper-grain'
  | 'film-noise'
  | 'risograph'
  | 'linen-fabric'
  | 'folded-paper'
  | 'dot-grid'
  | 'blueprint-grid'
  | 'halftone'
  | 'scanlines'
  | 'mesh-gradient'
  | 'custom';

export type TextureBlendMode =
  | 'normal'
  | 'multiply'
  | 'overlay'
  | 'soft-light'
  | 'screen'
  | 'color-burn';

export interface TextureConfig {
  scale: number;
  blendMode: TextureBlendMode;
  layerPosition: 'over' | 'under';
  tintColor: string;
  angle: number;
  grainOverlay: number;
  vignette: number;
  customImage: string | null;
  customTile: boolean;
}

export type GridOverlayMode =
  | 'none'
  | 'swiss-6'
  | 'swiss-12'
  | 'thirds'
  | 'margins';

export type TemplateDecorationType =
  | 'swiss-grid'
  | 'editorial-serif'
  | 'zen-vertical'
  | 'brutalist-kinetic'
  | 'exhibition-print'
  | 'gallery-minimal'
  | 'cyber-spec'
  | 'matte-frame'
  | 'arch-index'
  | 'ink-alchemy'
  | 'acid-neon'
  | 'pop-collage'
  | 'echo-bleed'
  | 'kinetic-slash'
  | 'orbit-scatter'
  | 'acid-monolith';

export interface TextLayoutProps {
  x: number;
  y: number;
  width: number;
  maxHeight?: number;
  rotation: number;
  zIndex: number;
  opacity: number;
}

export interface TextStyleProps {
  zhFontId: string;
  latinFontId: string;
  fontSize: number;
  fontWeight: number;
  lineHeight: number;
  letterSpacing: number;
  align: TextAlign;
  writingMode: WritingMode;
  tateChuYoko: boolean;
  autoPanguSpace: boolean;
  color: string; // 'theme:primary' | 'theme:secondary' | 'theme:accent' | 'theme:bg' | hex
  highlightStyle: HighlightStyle;
  effect: TextEffect;
  effectConfig?: Partial<TextEffectConfig>;
  blendMode: BlendMode;
  italic: boolean;
  uppercase: boolean;
  backgroundFill: string; // 'none' | 'theme:accent' | 'theme:primary' | hex
  borderStyle: BoxBorderStyle;
  boxRadius?: number;
  boxBorderWidth?: number;
  boxBorderColor?: string;
  paddingX: number;
  paddingY: number;
}

export interface TextBlock {
  id: string;
  slot: SemanticSlot;
  label: string;
  content: string;
  visible: boolean;
  locked: boolean;
  layoutOverrides: Partial<TextLayoutProps>;
  styleOverrides: Partial<TextStyleProps>;
}

export interface CanvasPreset {
  id: string;
  name: string;
  ratioLabel: string;
  width: number;
  height: number;
}

export interface ColorTheme {
  id: string;
  name: string;
  enName: string;
  bg: string;
  primary: string;
  secondary: string;
  accent: string;
  line: string;
}

export type BgImageRegion =
  | 'auto'
  | 'accent-zone'
  | 'full'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'inset'
  | 'custom';

export interface BgImageCustomRect {
  x: number; // 0 ~ 90 (% of canvas width)
  y: number; // 0 ~ 90 (% of canvas height)
  width: number; // 10 ~ 100 (% of canvas width)
  height: number; // 10 ~ 100 (% of canvas height)
  borderRadius: number; // 0 ~ 120 (px)
  aboveDecorations?: boolean;
}

export type BgImageFitMode = 'cover' | 'contain';
export type BgImageOverlayStyle = 'solid' | 'top-fade' | 'bottom-fade' | 'vignette';
export type BgImageBlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'soft-light'
  | 'luminosity';

export interface BgImageConfig {
  fit: BgImageFitMode;
  scale: number;
  offsetX: number;
  offsetY: number;
  rotation: number;
  flipX: boolean;
  flipY: boolean;

  brightness: number;
  contrast: number;
  saturate: number;
  hueRotate: number;
  sepia: number;

  blendMode: BgImageBlendMode;
  overlayStyle: BgImageOverlayStyle;
  overlayColor: string;
}

export interface PosterDocument {
  id: string;
  name: string;
  width: number;
  height: number;
  presetId: string;
  templateId: string;
  layoutVariantId?: string;
  themeId: string;
  customThemeColors: Partial<Pick<ColorTheme, 'bg' | 'primary' | 'secondary' | 'accent' | 'line'>>;
  texture: BackgroundTexture;
  textureOpacity: number;
  textureConfig?: Partial<TextureConfig>;
  showDecorations: boolean;
  bgImage: string | null;
  bgImageBlur: number;
  bgImageDim: number;
  bgImageRegion?: BgImageRegion;
  bgImageCustomRect?: BgImageCustomRect;
  bgImageOpacity?: number;
  bgImagePosX?: number;
  bgImagePosY?: number;
  bgImageConfig?: Partial<BgImageConfig>;
  generatedTemplate?: GeneratedTemplate | null;
  blocks: TextBlock[];
}

export type GeneratedDecoration =
  | {
      type: 'rect';
      x: number;
      y: number;
      w: number;
      h: number;
      fill: string;
      opacity?: number;
      rx?: number;
    }
  | {
      type: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      stroke: string;
      strokeWidth?: number;
      dashed?: boolean;
    }
  | { type: 'frame'; thickness: number; color: string }
  | {
      type: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill: string;
      opacity?: number;
      stroke?: string;
    };

export interface GeneratedSlotRule {
  xPct: number;
  yPct: number;
  wPct: number;
  maxHeightPct?: number;
  rotation: number;
  zIndex: number;
  opacity: number;
  fontSizeRatio: number;
  style: Omit<TextStyleProps, 'fontSize'>;
}

export interface GeneratedTemplate {
  id: string;
  name: string;
  createdAt: number;
  source: 'local-cv' | 'vision-ai';
  thumbnail: string;
  aspectWidth: number;
  aspectHeight: number;
  matchedPresetId: string;
  palette: {
    bg: string;
    primary: string;
    secondary: string;
    accent: string;
    line: string;
  };
  texture: BackgroundTexture;
  textureOpacity: number;
  featuresSummary: string[];
  decorations: GeneratedDecoration[];
  slots: Partial<Record<SemanticSlot, GeneratedSlotRule>>;
}

export interface SavedCustomTemplate {
  id: string;
  name: string;
  createdAt: number;
  document: PosterDocument;
}

export interface GuideLine {
  orientation: 'vertical' | 'horizontal';
  position: number;
}

export interface ResolvedBlock {
  block: TextBlock;
  layout: TextLayoutProps;
  style: TextStyleProps;
  hasLayoutOverride: boolean;
  hasStyleOverride: boolean;
}
