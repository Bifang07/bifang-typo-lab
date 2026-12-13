import React from 'react';
import {
  ColorTheme,
  TextEffect,
  TextEffectConfig,
  TextStyleProps,
} from '../types/poster';
import { resolveThemeColorToken } from './themes';

export const DEFAULT_TEXT_EFFECT_CONFIG: TextEffectConfig = {
  strokeEnabled: false,
  strokeWidth: 2.5,
  strokeColor: 'auto',
  hollow: false,

  gradientEnabled: false,
  gradientFrom: 'auto',
  gradientVia: 'none',
  gradientTo: 'theme:accent',
  gradientAngle: 135,

  shadowEnabled: false,
  shadowOffsetX: 0,
  shadowOffsetY: 8,
  shadowBlur: 20,
  shadowColor: '#000000',
  shadowOpacity: 0.38,

  glowEnabled: false,
  glowColor: 'theme:accent',
  glowRadius: 22,
  glowIntensity: 2,

  extrudeEnabled: false,
  extrudeDepth: 6,
  extrudeAngle: 135,
  extrudeColor: 'theme:accent',

  glitchEnabled: false,
  glitchOffset: 5,
  glitchColorA: '#00F0FF',
  glitchColorB: '#FF1E56',

  skewX: 0,
  skewY: 0,
  scaleX: 1,
  scaleY: 1,
  perspectiveTilt: 0,
  textPathMode: 'none',
  warpIntensity: 55,

  echoCount: 0,
  echoOffsetX: 0,
  echoOffsetY: 36,
  echoHollow: true,
};

export interface TextEffectPresetMeta {
  id: TextEffect;
  label: string;
  desc: string;
  config: Partial<TextEffectConfig>;
}

export const TEXT_EFFECT_PRESETS: TextEffectPresetMeta[] = [
  {
    id: 'none',
    label: '无特效',
    desc: '纯净平面文字',
    config: {},
  },
  {
    id: 'outline',
    label: '空心描边',
    desc: '现代杂志线框大字',
    config: {
      strokeEnabled: true,
      hollow: true,
      strokeWidth: 2.5,
      strokeColor: 'auto',
    },
  },
  {
    id: 'double-outline',
    label: '撞色外描边',
    desc: '反白包边叠加立体',
    config: {
      strokeEnabled: true,
      hollow: false,
      strokeWidth: 4.5,
      strokeColor: 'theme:bg',
      extrudeEnabled: true,
      extrudeDepth: 5,
      extrudeAngle: 135,
      extrudeColor: 'theme:accent',
    },
  },
  {
    id: 'shadow',
    label: '柔和投影',
    desc: '悬浮空间立体层次',
    config: {
      shadowEnabled: true,
      shadowOffsetX: 0,
      shadowOffsetY: 10,
      shadowBlur: 24,
      shadowColor: '#000000',
      shadowOpacity: 0.35,
    },
  },
  {
    id: 'gradient',
    label: '主题渐变',
    desc: '多色渐变文字填充',
    config: {
      gradientEnabled: true,
      gradientFrom: 'auto',
      gradientVia: 'none',
      gradientTo: 'theme:accent',
      gradientAngle: 135,
    },
  },
  {
    id: 'neon',
    label: '霓虹发光',
    desc: '赛博/暗底光晕灯管',
    config: {
      glowEnabled: true,
      glowColor: 'theme:accent',
      glowRadius: 26,
      glowIntensity: 2,
      strokeEnabled: true,
      hollow: false,
      strokeWidth: 1.5,
      strokeColor: 'theme:accent',
    },
  },
  {
    id: 'extrude-3d',
    label: '3D 立体',
    desc: '多叠层挤压质感',
    config: {
      extrudeEnabled: true,
      extrudeDepth: 8,
      extrudeAngle: 135,
      extrudeColor: 'theme:accent',
      shadowEnabled: true,
      shadowOffsetX: 8,
      shadowOffsetY: 12,
      shadowBlur: 18,
      shadowColor: '#000000',
      shadowOpacity: 0.28,
    },
  },
  {
    id: 'retro-offset',
    label: '复古错位',
    desc: '硬边印刷撞色错位',
    config: {
      shadowEnabled: true,
      shadowOffsetX: 6,
      shadowOffsetY: 6,
      shadowBlur: 0,
      shadowColor: 'theme:accent',
      shadowOpacity: 1,
    },
  },
  {
    id: 'glitch',
    label: '故障色差',
    desc: 'RGB 青红信号偏移',
    config: {
      glitchEnabled: true,
      glitchOffset: 5,
      glitchColorA: '#00F0FF',
      glitchColorB: '#FF1E56',
    },
  },
  {
    id: 'letterpress',
    label: '雕版凹印',
    desc: '纸感微高光压痕',
    config: {
      shadowEnabled: true,
      shadowOffsetX: 0,
      shadowOffsetY: 2,
      shadowBlur: 1,
      shadowColor: '#FFFFFF',
      shadowOpacity: 0.58,
    },
  },
];

export function getPresetEffectConfig(
  preset: TextEffect,
  fontSize = 72
): TextEffectConfig {
  const found = TEXT_EFFECT_PRESETS.find((p) => p.id === preset);
  const base: TextEffectConfig = {
    ...DEFAULT_TEXT_EFFECT_CONFIG,
    ...(found?.config ?? {}),
  };
  if (preset === 'outline') {
    base.strokeWidth = Math.max(1.5, Math.round(fontSize * 0.025 * 10) / 10);
  } else if (preset === 'retro-offset') {
    const off = Math.max(3, Math.round(fontSize * 0.055));
    base.shadowOffsetX = off;
    base.shadowOffsetY = off;
  }
  return base;
}

export function resolveTextEffectConfig(style: TextStyleProps): TextEffectConfig {
  const hasCustom = Boolean(style.effectConfig && Object.keys(style.effectConfig).length > 0);
  const presetBase =
    !hasCustom && style.effect && style.effect !== 'none'
      ? getPresetEffectConfig(style.effect, style.fontSize)
      : DEFAULT_TEXT_EFFECT_CONFIG;

  return {
    ...presetBase,
    ...(style.effectConfig ?? {}),
  };
}

export function countActiveTextEffects(cfg: TextEffectConfig): number {
  let count = 0;
  if (cfg.strokeEnabled) count++;
  if (cfg.gradientEnabled) count++;
  if (cfg.shadowEnabled) count++;
  if (cfg.glowEnabled) count++;
  if (cfg.extrudeEnabled) count++;
  if (cfg.glitchEnabled) count++;
  if ((cfg.echoCount ?? 0) > 0) count++;
  if (
    (cfg.textPathMode && cfg.textPathMode !== 'none') ||
    Math.abs(cfg.skewX) > 0.1 ||
    Math.abs(cfg.skewY ?? 0) > 0.1 ||
    Math.abs((cfg.scaleX ?? 1) - 1) > 0.01 ||
    Math.abs(cfg.scaleY - 1) > 0.01 ||
    Math.abs(cfg.perspectiveTilt ?? 0) > 0.1
  ) {
    count++;
  }
  return count;
}

export function hexWithAlpha(color: string, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha));
  if (clamped >= 0.999) return color;
  const trimmed = color.trim();
  const shortHex = /^#([0-9a-f]{3})$/i.exec(trimmed);
  if (shortHex) {
    const [r, g, b] = shortHex[1].split('').map((c) => parseInt(c + c, 16));
    return `rgba(${r}, ${g}, ${b}, ${clamped.toFixed(2)})`;
  }
  const fullHex = /^#([0-9a-f]{6})$/i.exec(trimmed);
  if (fullHex) {
    const int = parseInt(fullHex[1], 16);
    const r = (int >> 16) & 255;
    const g = (int >> 8) & 255;
    const b = int & 255;
    return `rgba(${r}, ${g}, ${b}, ${clamped.toFixed(2)})`;
  }
  return color;
}

export function resolveEffectTokenColor(
  token: string | undefined,
  style: TextStyleProps,
  theme: ColorTheme
): string {
  if (!token || token === 'auto') {
    return resolveThemeColorToken(style.color, theme);
  }
  return resolveThemeColorToken(token, theme);
}

export interface TextEffectRenderData {
  mainStyle: React.CSSProperties;
  shadowBackdropStyle: React.CSSProperties | null;
  hasGradientFill: boolean;
  config: TextEffectConfig;
}

/**
 * 构建文字特效渲染样式；同时开启「渐变填色」与「阴影/3D立体/发光」时自动拆分为无遮挡双层样式
 */
export function buildTextEffectRenderData(
  style: TextStyleProps,
  theme: ColorTheme
): TextEffectRenderData {
  const cfg = resolveTextEffectConfig(style);
  const shadows: string[] = [];

  if (cfg.extrudeEnabled) {
    const depth = Math.max(1, Math.min(16, Math.round(cfg.extrudeDepth)));
    const rad = (cfg.extrudeAngle * Math.PI) / 180;
    const step = Math.max(1, style.fontSize * 0.014);
    const extColor = resolveEffectTokenColor(cfg.extrudeColor, style, theme);
    for (let i = 1; i <= depth; i++) {
      const ox = Math.round(Math.cos(rad) * step * i * 10) / 10;
      const oy = Math.round(Math.sin(rad) * step * i * 10) / 10;
      shadows.push(`${ox}px ${oy}px 0px ${extColor}`);
    }
  }

  if (cfg.glitchEnabled) {
    const off = Math.max(1, Math.min(16, cfg.glitchOffset));
    const cA = resolveEffectTokenColor(cfg.glitchColorA, style, theme);
    const cB = resolveEffectTokenColor(cfg.glitchColorB, style, theme);
    shadows.push(`${-off}px 0px 0px ${cA}`);
    shadows.push(`${off}px 0px 0px ${cB}`);
  }

  if (cfg.shadowEnabled) {
    const baseShadowColor = resolveEffectTokenColor(cfg.shadowColor, style, theme);
    const shadowCol = hexWithAlpha(baseShadowColor, cfg.shadowOpacity);
    shadows.push(
      `${cfg.shadowOffsetX}px ${cfg.shadowOffsetY}px ${cfg.shadowBlur}px ${shadowCol}`
    );
  }

  if (cfg.glowEnabled) {
    const glowCol = resolveEffectTokenColor(cfg.glowColor, style, theme);
    const r = Math.max(4, cfg.glowRadius);
    const intensity = Math.max(1, Math.min(3, Math.round(cfg.glowIntensity)));
    shadows.push(`0 0 ${Math.round(r * 0.35)}px ${glowCol}`);
    shadows.push(`0 0 ${r}px ${glowCol}`);
    if (intensity >= 2) {
      shadows.push(`0 0 ${Math.round(r * 1.65)}px ${hexWithAlpha(glowCol, 0.8)}`);
    }
    if (intensity >= 3) {
      shadows.push(`0 0 ${Math.round(r * 2.4)}px ${hexWithAlpha(glowCol, 0.55)}`);
    }
  }

  const skewY = cfg.skewY ?? 0;
  const scaleX = cfg.scaleX ?? 1;
  const perspectiveTilt = cfg.perspectiveTilt ?? 0;
  const transformParts: string[] = [];
  if (Math.abs(perspectiveTilt) > 0.1) {
    transformParts.push(
      `perspective(680px) rotateX(${perspectiveTilt}deg) rotateY(${Math.round(
        perspectiveTilt * 0.45 * 10
      ) / 10}deg)`
    );
  }
  if (Math.abs(cfg.skewX) > 0.1) transformParts.push(`skewX(${cfg.skewX}deg)`);
  if (Math.abs(skewY) > 0.1) transformParts.push(`skewY(${skewY}deg)`);
  if (Math.abs(scaleX - 1) > 0.005 || Math.abs(cfg.scaleY - 1) > 0.005) {
    transformParts.push(`scale(${scaleX}, ${cfg.scaleY})`);
  }
  const transformStr =
    transformParts.length > 0 ? transformParts.join(' ') : undefined;
  const origin =
    style.align === 'left'
      ? 'left center'
      : style.align === 'right'
      ? 'right center'
      : 'center center';

  const isGradientFill = cfg.gradientEnabled && !cfg.hollow;
  const needsShadowBackdrop = isGradientFill && shadows.length > 0;

  const mainStyle: React.CSSProperties = {};
  if (transformStr) {
    mainStyle.transform = transformStr;
    mainStyle.transformOrigin = origin;
  }

  if (isGradientFill) {
    const fromCol = resolveEffectTokenColor(cfg.gradientFrom, style, theme);
    const toCol = resolveEffectTokenColor(cfg.gradientTo, style, theme);
    const viaCol =
      cfg.gradientVia && cfg.gradientVia !== 'none'
        ? resolveEffectTokenColor(cfg.gradientVia, style, theme)
        : null;
    mainStyle.backgroundImage = viaCol
      ? `linear-gradient(${cfg.gradientAngle}deg, ${fromCol} 0%, ${viaCol} 50%, ${toCol} 100%)`
      : `linear-gradient(${cfg.gradientAngle}deg, ${fromCol} 8%, ${toCol} 92%)`;
    mainStyle.WebkitBackgroundClip = 'text';
    mainStyle.backgroundClip = 'text';
    mainStyle.color = 'transparent';
    mainStyle.WebkitTextFillColor = 'transparent';
  }

  if (cfg.strokeEnabled) {
    const strokeCol = resolveEffectTokenColor(cfg.strokeColor, style, theme);
    mainStyle.WebkitTextStroke = `${cfg.strokeWidth}px ${strokeCol}`;
    if (cfg.hollow) {
      mainStyle.color = 'transparent';
      mainStyle.WebkitTextFillColor = 'transparent';
    } else {
      mainStyle.paintOrder = 'stroke fill';
    }
  }

  let shadowBackdropStyle: React.CSSProperties | null = null;
  if (needsShadowBackdrop) {
    mainStyle.position = 'relative';
    shadowBackdropStyle = {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      userSelect: 'none',
      color: 'transparent',
      WebkitTextFillColor: 'transparent',
      textShadow: shadows.join(', '),
      ...(transformStr ? { transform: transformStr, transformOrigin: origin } : {}),
    };
  } else if (shadows.length > 0) {
    mainStyle.textShadow = shadows.join(', ');
  }

  return {
    mainStyle,
    shadowBackdropStyle,
    hasGradientFill: isGradientFill,
    config: cfg,
  };
}
