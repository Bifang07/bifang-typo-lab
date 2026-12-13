import { BackgroundTexture, PosterDocument, TextureBlendMode, TextureConfig } from '../types/poster';

export interface TextureMeta {
  id: BackgroundTexture;
  label: string;
  defaultBlend: TextureBlendMode;
  defaultLayer: 'over' | 'under';
  defaultOpacity: number;
  supportsScale: boolean;
  supportsAngle: boolean;
  supportsTint: boolean;
}

export const TEXTURE_OPTIONS: TextureMeta[] = [
  {
    id: 'none',
    label: '纯净无纹',
    defaultBlend: 'normal',
    defaultLayer: 'over',
    defaultOpacity: 0.3,
    supportsScale: false,
    supportsAngle: false,
    supportsTint: false,
  },
  {
    id: 'paper-grain',
    label: '宣纸肌理',
    defaultBlend: 'overlay',
    defaultLayer: 'over',
    defaultOpacity: 0.35,
    supportsScale: true,
    supportsAngle: false,
    supportsTint: false,
  },
  {
    id: 'film-noise',
    label: '胶片噪点',
    defaultBlend: 'soft-light',
    defaultLayer: 'over',
    defaultOpacity: 0.38,
    supportsScale: true,
    supportsAngle: false,
    supportsTint: false,
  },
  {
    id: 'risograph',
    label: '孔版印刷',
    defaultBlend: 'multiply',
    defaultLayer: 'over',
    defaultOpacity: 0.35,
    supportsScale: true,
    supportsAngle: true,
    supportsTint: true,
  },
  {
    id: 'linen-fabric',
    label: '粗麻布纹',
    defaultBlend: 'multiply',
    defaultLayer: 'over',
    defaultOpacity: 0.28,
    supportsScale: true,
    supportsAngle: false,
    supportsTint: true,
  },
  {
    id: 'folded-paper',
    label: '折痕纸张',
    defaultBlend: 'overlay',
    defaultLayer: 'over',
    defaultOpacity: 0.55,
    supportsScale: false,
    supportsAngle: true,
    supportsTint: false,
  },
  {
    id: 'dot-grid',
    label: '点阵网纹',
    defaultBlend: 'normal',
    defaultLayer: 'under',
    defaultOpacity: 0.45,
    supportsScale: true,
    supportsAngle: false,
    supportsTint: true,
  },
  {
    id: 'blueprint-grid',
    label: '建筑方格',
    defaultBlend: 'normal',
    defaultLayer: 'under',
    defaultOpacity: 0.36,
    supportsScale: true,
    supportsAngle: false,
    supportsTint: true,
  },
  {
    id: 'halftone',
    label: '波普半调',
    defaultBlend: 'multiply',
    defaultLayer: 'under',
    defaultOpacity: 0.3,
    supportsScale: true,
    supportsAngle: true,
    supportsTint: true,
  },
  {
    id: 'scanlines',
    label: 'CRT扫描线',
    defaultBlend: 'overlay',
    defaultLayer: 'over',
    defaultOpacity: 0.32,
    supportsScale: true,
    supportsAngle: true,
    supportsTint: true,
  },
  {
    id: 'mesh-gradient',
    label: '弥散光晕',
    defaultBlend: 'normal',
    defaultLayer: 'under',
    defaultOpacity: 0.45,
    supportsScale: true,
    supportsAngle: true,
    supportsTint: true,
  },
  {
    id: 'custom',
    label: '自定义纹理',
    defaultBlend: 'overlay',
    defaultLayer: 'over',
    defaultOpacity: 0.4,
    supportsScale: true,
    supportsAngle: false,
    supportsTint: false,
  },
];

export const TEXTURE_BLEND_MODES: { id: TextureBlendMode; label: string }[] = [
  { id: 'normal', label: '正常 Normal' },
  { id: 'multiply', label: '正片叠底 Multiply' },
  { id: 'overlay', label: '叠加 Overlay' },
  { id: 'soft-light', label: '柔光 Soft Light' },
  { id: 'screen', label: '滤色 Screen' },
  { id: 'color-burn', label: '颜色加深 Burn' },
];

export const DEFAULT_TEXTURE_CONFIG: TextureConfig = {
  scale: 1,
  blendMode: 'overlay',
  layerPosition: 'over',
  tintColor: 'auto',
  angle: 0,
  grainOverlay: 0,
  vignette: 0,
  customImage: null,
  customTile: false,
};

export function getTextureMeta(texture: BackgroundTexture): TextureMeta {
  return TEXTURE_OPTIONS.find((t) => t.id === texture) ?? TEXTURE_OPTIONS[0];
}

export function resolveTextureConfig(doc: Pick<PosterDocument, 'texture' | 'textureConfig'>): TextureConfig {
  const meta = getTextureMeta(doc.texture);
  const partial = doc.textureConfig ?? {};
  return {
    ...DEFAULT_TEXTURE_CONFIG,
    blendMode: meta.defaultBlend,
    layerPosition: meta.defaultLayer,
    ...partial,
  };
}
