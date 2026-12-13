import React from 'react';
import {
  BgImageBlendMode,
  BgImageConfig,
  BgImageOverlayStyle,
  PosterDocument,
} from '../types/poster';
import { hexWithAlpha } from './textEffects';

export const DEFAULT_BG_IMAGE_CONFIG: BgImageConfig = {
  fit: 'cover',
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
  flipX: false,
  flipY: false,

  brightness: 100,
  contrast: 100,
  saturate: 100,
  hueRotate: 0,
  sepia: 0,

  blendMode: 'normal',
  overlayStyle: 'solid',
  overlayColor: '#000000',
};

export function resolveBgImageConfig(doc: PosterDocument): BgImageConfig {
  return {
    ...DEFAULT_BG_IMAGE_CONFIG,
    ...(doc.bgImageConfig ?? {}),
  };
}

export const BG_IMAGE_BLEND_MODES: { id: BgImageBlendMode; label: string }[] = [
  { id: 'normal', label: '正常 Normal' },
  { id: 'multiply', label: '正片叠底 Multiply' },
  { id: 'screen', label: '滤色提亮 Screen' },
  { id: 'overlay', label: '叠加 Overlay' },
  { id: 'soft-light', label: '柔光 Soft Light' },
  { id: 'luminosity', label: '明度融合 Luminosity' },
];

export const BG_IMAGE_OVERLAY_STYLES: { id: BgImageOverlayStyle; label: string }[] = [
  { id: 'solid', label: '均匀蒙层' },
  { id: 'top-fade', label: '顶部渐隐' },
  { id: 'bottom-fade', label: '底部渐隐' },
  { id: 'vignette', label: '四周暗角' },
];

export interface BgImageFilterPreset {
  id: string;
  label: string;
  desc: string;
  config: Partial<BgImageConfig>;
  dim?: number;
  opacity?: number;
}

export const BG_IMAGE_FILTER_PRESETS: BgImageFilterPreset[] = [
  {
    id: 'original',
    label: '原图',
    desc: '自然色彩 + 轻微压暗',
    config: {
      brightness: 100,
      contrast: 100,
      saturate: 100,
      hueRotate: 0,
      sepia: 0,
      blendMode: 'normal',
      overlayStyle: 'solid',
      overlayColor: '#000000',
    },
    dim: 0.2,
  },
  {
    id: 'bw-editorial',
    label: '黑白纪实',
    desc: '高反差去色黑白胶片感',
    config: {
      saturate: 0,
      contrast: 122,
      brightness: 98,
      sepia: 0,
      hueRotate: 0,
      blendMode: 'normal',
    },
  },
  {
    id: 'vintage-film',
    label: '复古胶片',
    desc: '温暖老胶片颗粒色偏',
    config: {
      sepia: 32,
      contrast: 108,
      saturate: 86,
      brightness: 102,
      hueRotate: -6,
      blendMode: 'normal',
    },
  },
  {
    id: 'airy-light',
    label: '浅雾高调',
    desc: '提亮去饱和+底色柔雾（适合黑字）',
    config: {
      brightness: 118,
      contrast: 88,
      saturate: 58,
      sepia: 0,
      hueRotate: 0,
      blendMode: 'normal',
      overlayStyle: 'solid',
      overlayColor: 'theme:bg',
    },
    dim: 0.32,
  },
  {
    id: 'moody-dark',
    label: '暗调杂志',
    desc: '深沉对比+四周暗角（适合白字）',
    config: {
      brightness: 74,
      contrast: 118,
      saturate: 82,
      sepia: 0,
      hueRotate: 0,
      blendMode: 'normal',
      overlayStyle: 'vignette',
      overlayColor: '#000000',
    },
    dim: 0.42,
  },
  {
    id: 'theme-duotone',
    label: '主题染色',
    desc: '黑白叠加强调色正片叠底',
    config: {
      saturate: 0,
      contrast: 116,
      brightness: 104,
      sepia: 0,
      hueRotate: 0,
      blendMode: 'multiply',
      overlayStyle: 'solid',
      overlayColor: 'theme:accent',
    },
    dim: 0.25,
  },
];

export function buildBgImageFilterCss(
  cfg: BgImageConfig,
  blur: number
): string | undefined {
  const parts: string[] = [];
  if (blur > 0) parts.push(`blur(${blur}px)`);
  if (cfg.brightness !== 100) parts.push(`brightness(${cfg.brightness}%)`);
  if (cfg.contrast !== 100) parts.push(`contrast(${cfg.contrast}%)`);
  if (cfg.saturate !== 100) parts.push(`saturate(${cfg.saturate}%)`);
  if (cfg.hueRotate !== 0) parts.push(`hue-rotate(${cfg.hueRotate}deg)`);
  if (cfg.sepia > 0) parts.push(`sepia(${cfg.sepia}%)`);
  return parts.length > 0 ? parts.join(' ') : undefined;
}

export function buildBgImageTransformCss(
  cfg: BgImageConfig,
  blur: number
): string | undefined {
  const effScale = cfg.scale * (blur > 0 ? 1.06 : 1);
  const sx = cfg.flipX ? -effScale : effScale;
  const sy = cfg.flipY ? -effScale : effScale;
  const hasOffset = Math.abs(cfg.offsetX) > 0.05 || Math.abs(cfg.offsetY) > 0.05;
  const hasRotate = Math.abs(cfg.rotation) > 0.05;
  const hasScaleOrFlip =
    Math.abs(effScale - 1) > 0.005 || cfg.flipX || cfg.flipY;

  if (!hasOffset && !hasRotate && !hasScaleOrFlip) return undefined;

  return `translate(${cfg.offsetX}%, ${cfg.offsetY}%) rotate(${cfg.rotation}deg) scale(${sx.toFixed(
    3
  )}, ${sy.toFixed(3)})`;
}

export function buildBgImageOverlayCss(
  overlayStyle: BgImageOverlayStyle,
  resolvedHex: string,
  dim: number
): React.CSSProperties | null {
  if (dim <= 0.001) return null;

  switch (overlayStyle) {
    case 'top-fade':
      return {
        background: `linear-gradient(180deg, ${hexWithAlpha(
          resolvedHex,
          dim
        )} 0%, ${hexWithAlpha(resolvedHex, dim * 0.48)} 48%, transparent 100%)`,
      };
    case 'bottom-fade':
      return {
        background: `linear-gradient(0deg, ${hexWithAlpha(
          resolvedHex,
          dim
        )} 0%, ${hexWithAlpha(resolvedHex, dim * 0.48)} 48%, transparent 100%)`,
      };
    case 'vignette':
      return {
        background: `radial-gradient(ellipse at center, transparent 28%, ${hexWithAlpha(
          resolvedHex,
          dim
        )} 100%)`,
      };
    case 'solid':
    default:
      return {
        backgroundColor: hexWithAlpha(resolvedHex, dim),
      };
  }
}
