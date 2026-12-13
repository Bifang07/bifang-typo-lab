import React from 'react';
import {
  ColorTheme,
  PosterDocument,
  TextEffectConfig,
  TextStyleProps,
  TextureConfig,
} from '../types/poster';
import { resolveTheme, resolveThemeColorToken } from '../config/themes';
import { getTemplateVariant, resolveBlockProps } from '../config/templates';
import { resolveBgImageRegion } from '../config/bgRegions';
import {
  buildBgImageFilterCss,
  buildBgImageOverlayCss,
  buildBgImageTransformCss,
  resolveBgImageConfig,
} from '../config/bgImage';
import { resolveFontStack } from '../config/fonts';
import { resolveTextureConfig } from '../config/textures';
import {
  buildTextEffectRenderData,
  resolveEffectTokenColor,
  resolveTextEffectConfig,
} from '../config/textEffects';
import { renderFormattedText } from '../utils/typography';
import { getFilmNoiseCssUrl, getPaperGrainCssUrl } from '../utils/noiseTextures';

interface PosterCanvasProps {
  doc: PosterDocument;
  editingBlockId?: string | null;
  blockRefs?: React.MutableRefObject<Record<string, HTMLDivElement | null>>;
}

const TemplateDecorations: React.FC<{
  doc: PosterDocument;
  theme: ColorTheme;
  translucentBlocks?: boolean;
}> = ({ doc, theme, translucentBlocks }) => {
  const { width: w, height: h } = doc;
  const isWide = w > h * 1.15;
  const s = isWide
    ? Math.min(w / 1600, h / 900)
    : Math.min(w / 1080, h / 1440);

  if (doc.templateId === 'generated' && doc.generatedTemplate) {
    return (
      <svg
        width={w}
        height={h}
        viewBox={`0 0 ${w} ${h}`}
        className="absolute inset-0 pointer-events-none"
      >
        {doc.generatedTemplate.decorations.map((deco, idx) => {
          if (deco.type === 'frame') {
            const t = Math.round(Math.min(w, h) * deco.thickness);
            const col = resolveThemeColorToken(deco.color, theme);
            return (
              <g key={idx} opacity={translucentBlocks ? 0.76 : 1}>
                <rect x={0} y={0} width={w} height={t} fill={col} />
                <rect x={0} y={h - t} width={w} height={t} fill={col} />
                <rect x={0} y={t} width={t} height={h - t * 2} fill={col} />
                <rect x={w - t} y={t} width={t} height={h - t * 2} fill={col} />
              </g>
            );
          }
          if (deco.type === 'rect') {
            const baseOpacity = deco.opacity ?? 1;
            const isLargeSolidBlock = baseOpacity >= 0.7 && deco.w * deco.h >= 0.15;
            return (
              <rect
                key={idx}
                x={Math.round(deco.x * w)}
                y={Math.round(deco.y * h)}
                width={Math.round(deco.w * w)}
                height={Math.round(deco.h * h)}
                rx={deco.rx ? Math.round(deco.rx * s) : undefined}
                fill={resolveThemeColorToken(deco.fill, theme)}
                opacity={
                  translucentBlocks && isLargeSolidBlock
                    ? Math.min(baseOpacity, 0.76)
                    : baseOpacity
                }
              />
            );
          }
          if (deco.type === 'line') {
            return (
              <line
                key={idx}
                x1={Math.round(deco.x1 * w)}
                y1={Math.round(deco.y1 * h)}
                x2={Math.round(deco.x2 * w)}
                y2={Math.round(deco.y2 * h)}
                stroke={resolveThemeColorToken(deco.stroke, theme)}
                strokeWidth={(deco.strokeWidth ?? 1.5) * s}
                strokeDasharray={deco.dashed ? `${5 * s} ${5 * s}` : undefined}
              />
            );
          }
          if (deco.type === 'circle') {
            const minSide = Math.min(w, h);
            return (
              <circle
                key={idx}
                cx={Math.round(deco.cx * w)}
                cy={Math.round(deco.cy * h)}
                r={Math.round(deco.r * minSide)}
                fill={
                  deco.fill === 'none'
                    ? 'none'
                    : resolveThemeColorToken(deco.fill, theme)
                }
                stroke={
                  deco.stroke ? resolveThemeColorToken(deco.stroke, theme) : undefined
                }
                strokeWidth={deco.stroke ? 2.4 * s : undefined}
                opacity={deco.opacity ?? 1}
              />
            );
          }
          return null;
        })}
      </svg>
    );
  }

  const variant = getTemplateVariant(doc.templateId, doc.layoutVariantId);

  switch (variant.decorationVariant) {
    case 'swiss-classic': {
      const m = Math.round(Math.min(w, h) * 0.066);
      const uw = w - m * 2;
      if (isWide) {
        const splitX = Math.round(m + uw * 0.61);
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <line x1={m} y1={m + 58 * s} x2={w - m} y2={m + 58 * s} stroke={theme.line} strokeWidth={1.5 * s} />
            <line x1={splitX} y1={m + 58 * s} x2={splitX} y2={h - m} stroke={theme.line} strokeWidth={1.4 * s} />
            <circle cx={splitX - 24 * s} cy={h - m - 18 * s} r={8 * s} fill={theme.accent} />
          </svg>
        );
      }
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={m + 66 * s} x2={w - m} y2={m + 66 * s} stroke={theme.line} strokeWidth={1.5 * s} />
          <line x1={m} y1={h * 0.515} x2={w - m} y2={h * 0.515} stroke={theme.line} strokeWidth={1.5 * s} />
          <line x1={m} y1={h * 0.695} x2={w - m} y2={h * 0.695} stroke={theme.line} strokeWidth={1.3 * s} />
          <line x1={m} y1={h - m - 96 * s} x2={w - m} y2={h - m - 96 * s} stroke={theme.line} strokeWidth={1.5 * s} />
          <line x1={m + (uw / 6) * 4} y1={h * 0.695} x2={m + (uw / 6) * 4} y2={h - m - 96 * s} stroke={theme.line} strokeWidth={1.2 * s} />
          <circle cx={w - m - 10 * s} cy={h * 0.515 - 24 * s} r={8 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'swiss-bottom': {
      const m = Math.round(Math.min(w, h) * 0.066);
      const uw = w - m * 2;
      if (isWide) {
        const splitX = Math.round(m + uw * 0.39);
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <line x1={m} y1={m + 58 * s} x2={w - m} y2={m + 58 * s} stroke={theme.line} strokeWidth={1.5 * s} />
            <line x1={splitX} y1={m + 58 * s} x2={splitX} y2={h - m} stroke={theme.line} strokeWidth={1.4 * s} />
            <circle cx={splitX + 24 * s} cy={m + 86 * s} r={8 * s} fill={theme.accent} />
          </svg>
        );
      }
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={m + 66 * s} x2={w - m} y2={m + 66 * s} stroke={theme.line} strokeWidth={1.5 * s} />
          <line x1={m + uw * 0.5} y1={m + 66 * s} x2={m + uw * 0.5} y2={h * 0.455} stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={m} y1={h * 0.455} x2={w - m} y2={h * 0.455} stroke={theme.line} strokeWidth={1.5 * s} />
          <line x1={m} y1={h - m - 88 * s} x2={w - m} y2={h - m - 88 * s} stroke={theme.line} strokeWidth={1.5 * s} />
          <circle cx={m + 10 * s} cy={h - m - 48 * s} r={8 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'swiss-split': {
      const m = Math.round(Math.min(w, h) * 0.066);
      const uw = w - m * 2;
      const midX = Math.round(m + uw * 0.5);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={m + 58 * s} x2={w - m} y2={m + 58 * s} stroke={theme.line} strokeWidth={1.5 * s} />
          <line x1={midX} y1={m} x2={midX} y2={h - m} stroke={theme.line} strokeWidth={1.5 * s} />
          <circle cx={w - m - 10 * s} cy={m + 20 * s} r={8 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'editorial-classic': {
      const m = Math.round(Math.min(w, h) * 0.085);
      if (isWide) {
        const splitX = Math.round(w * 0.55);
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <line x1={m} y1={m * 1.35} x2={w - m} y2={m * 1.35} stroke={theme.line} strokeWidth={1.2 * s} />
            <line x1={splitX} y1={m * 1.6} x2={splitX} y2={h - m * 1.5} stroke={theme.line} strokeWidth={1.2 * s} />
            <line x1={m} y1={h - m * 1.35} x2={w - m} y2={h - m * 1.35} stroke={theme.line} strokeWidth={1.2 * s} />
          </svg>
        );
      }
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={m * 1.42} x2={w - m} y2={m * 1.42} stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={w * 0.42} y1={h * 0.525} x2={w * 0.58} y2={h * 0.525} stroke={theme.accent} strokeWidth={2 * s} />
          <line x1={m} y1={h - m * 1.62} x2={w - m} y2={h - m * 1.62} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    case 'editorial-left': {
      const m = Math.round(Math.min(w, h) * 0.085);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={m * 1.35} x2={w - m} y2={m * 1.35} stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={m} y1={h * 0.505} x2={m + 110 * s} y2={h * 0.505} stroke={theme.accent} strokeWidth={2.5 * s} />
          <line x1={m} y1={h - m * 1.5} x2={w - m} y2={h - m * 1.5} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    case 'editorial-framed': {
      const frame = Math.round(Math.min(w, h) * 0.055);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={frame} y={frame} width={w - frame * 2} height={h - frame * 2} fill="none" stroke={theme.line} strokeWidth={1.2 * s} />
          <rect x={frame + 8 * s} y={frame + 8 * s} width={w - (frame + 8 * s) * 2} height={h - (frame + 8 * s) * 2} fill="none" stroke={theme.line} strokeWidth={0.8 * s} />
        </svg>
      );
    }
    case 'zen-classic': {
      const m = Math.round(Math.min(w, h) * 0.08);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m * 0.56} y={m * 0.56} width={w - m * 1.12} height={h - m * 1.12} fill="none" stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={w * 0.505} y1={m * 0.9} x2={w * 0.505} y2={h * 0.72} stroke={theme.line} strokeWidth={1 * s} strokeDasharray={`${4 * s} ${6 * s}`} />
        </svg>
      );
    }
    case 'zen-scroll': {
      const m = Math.round(Math.min(w, h) * 0.08);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m * 0.56} y={m * 0.56} width={w - m * 1.12} height={h - m * 1.12} fill="none" stroke={theme.line} strokeWidth={1.2 * s} />
          <rect x={w * 0.35} y={m * 0.56} width={w * 0.30} height={h - m * 1.12} fill={theme.primary} opacity={0.04} />
          <line x1={w * 0.35} y1={m * 0.56} x2={w * 0.35} y2={h - m * 0.56} stroke={theme.line} strokeWidth={1 * s} strokeDasharray={`${4 * s} ${6 * s}`} opacity={0.75} />
          <line x1={w * 0.65} y1={m * 0.56} x2={w * 0.65} y2={h - m * 0.56} stroke={theme.line} strokeWidth={1 * s} strokeDasharray={`${4 * s} ${6 * s}`} opacity={0.75} />
        </svg>
      );
    }
    case 'zen-upper-lower': {
      const m = Math.round(Math.min(w, h) * 0.08);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m * 0.56} y={m * 0.56} width={w - m * 1.12} height={h - m * 1.12} fill="none" stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={m} y1={h * 0.525} x2={w - m} y2={h * 0.525} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    case 'brutalist-classic': {
      const m = Math.round(Math.min(w, h) * 0.055);
      if (isWide) {
        const splitX = Math.round(w * 0.58);
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <line x1={splitX} y1={m} x2={splitX} y2={h - m} stroke={theme.primary} strokeWidth={3 * s} />
            <circle cx={w - m - 52 * s} cy={m + 52 * s} r={42 * s} fill="none" stroke={theme.accent} strokeWidth={2.5 * s} />
          </svg>
        );
      }
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <circle cx={w - m - 64 * s} cy={h * 0.68} r={54 * s} fill="none" stroke={theme.accent} strokeWidth={2.8 * s} />
          <line x1={0} y1={h * 0.575} x2={w} y2={h * 0.575} stroke={theme.primary} strokeWidth={3 * s} />
          <polygon points={`${w * 0.89},${h * 0.575} ${w * 0.945},${h * 0.54} ${w * 0.945},${h * 0.61}`} fill={theme.accent} />
        </svg>
      );
    }
    case 'brutalist-banner': {
      const m = Math.round(Math.min(w, h) * 0.055);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={h * 0.43} x2={w - m} y2={h * 0.43} stroke={theme.primary} strokeWidth={3 * s} />
          <line x1={w - m - 96 * s} y1={h * 0.43} x2={w - m - 96 * s} y2={h - m} stroke={theme.line} strokeWidth={2 * s} />
          <circle cx={w - m - 96 * s} cy={h * 0.43} r={10 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'brutalist-column': {
      const m = Math.round(Math.min(w, h) * 0.055);
      const uw = w - m * 2;
      const splitX = Math.round(m + uw * 0.375);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={splitX} y1={m} x2={splitX} y2={h - m} stroke={theme.primary} strokeWidth={3.5 * s} />
          <circle cx={m + uw * 0.17} cy={h * 0.52} r={42 * s} fill="none" stroke={theme.accent} strokeWidth={2.5 * s} />
        </svg>
      );
    }
    case 'exhibition-classic': {
      const m = Math.round(Math.min(w, h) * 0.065);
      const uw = w - m * 2;
      const uh = h - m * 2;
      if (isWide) {
        const splitX = Math.round(m + uw * 0.6);
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <rect x={m} y={m} width={uw} height={uh} fill="none" stroke={theme.primary} strokeWidth={2 * s} />
            <line x1={m} y1={m + 68 * s} x2={w - m} y2={m + 68 * s} stroke={theme.primary} strokeWidth={1.6 * s} />
            <line x1={splitX} y1={m + 68 * s} x2={splitX} y2={h - m} stroke={theme.primary} strokeWidth={1.5 * s} />
          </svg>
        );
      }
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m} y={m} width={uw} height={uh} fill="none" stroke={theme.primary} strokeWidth={2 * s} />
          <line x1={m} y1={m + 72 * s} x2={w - m} y2={m + 72 * s} stroke={theme.primary} strokeWidth={1.6 * s} />
          <line x1={m} y1={h * 0.675} x2={w - m} y2={h * 0.675} stroke={theme.primary} strokeWidth={1.6 * s} />
          <line x1={m + uw * 0.58} y1={h * 0.675} x2={m + uw * 0.58} y2={h - m} stroke={theme.primary} strokeWidth={1.4 * s} />
        </svg>
      );
    }
    case 'exhibition-index': {
      const m = Math.round(Math.min(w, h) * 0.065);
      const uw = w - m * 2;
      const uh = h - m * 2;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m} y={m} width={uw} height={uh} fill="none" stroke={theme.primary} strokeWidth={2 * s} />
          <line x1={m} y1={h * 0.505} x2={w - m} y2={h * 0.505} stroke={theme.primary} strokeWidth={1.6 * s} />
          <line x1={m} y1={h * 0.605} x2={w - m} y2={h * 0.605} stroke={theme.primary} strokeWidth={1.6 * s} />
          <line x1={m + uw * 0.58} y1={h * 0.605} x2={m + uw * 0.58} y2={h - m} stroke={theme.primary} strokeWidth={1.4 * s} />
        </svg>
      );
    }
    case 'exhibition-museum': {
      const m = Math.round(Math.min(w, h) * 0.065);
      const uw = w - m * 2;
      const uh = h - m * 2;
      const splitX = Math.round(m + uw * 0.58);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m} y={m} width={uw} height={uh} fill="none" stroke={theme.primary} strokeWidth={2 * s} />
          <line x1={m} y1={m + 72 * s} x2={w - m} y2={m + 72 * s} stroke={theme.primary} strokeWidth={1.6 * s} />
          <line x1={splitX} y1={m + 72 * s} x2={splitX} y2={h - m} stroke={theme.primary} strokeWidth={1.5 * s} />
          <line x1={splitX} y1={h * 0.415} x2={w - m} y2={h * 0.415} stroke={theme.primary} strokeWidth={1.3 * s} />
        </svg>
      );
    }
    case 'gallery-classic': {
      const frame = Math.round(Math.min(w, h) * 0.058);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={frame} y={frame} width={w - frame * 2} height={h - frame * 2} fill="none" stroke={theme.line} strokeWidth={1 * s} />
          <line x1={frame} y1={h * (isWide ? 0.22 : 0.195)} x2={w - frame} y2={h * (isWide ? 0.22 : 0.195)} stroke={theme.line} strokeWidth={1 * s} />
        </svg>
      );
    }
    case 'gallery-center': {
      const ch = 18 * s;
      const m = Math.round(Math.min(w, h) * 0.055);
      const corners = [
        [m, m],
        [w - m, m],
        [m, h - m],
        [w - m, h - m],
      ];
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={w * 0.09} y={h * 0.15} width={w * 0.82} height={h * 0.70} fill="none" stroke={theme.line} strokeWidth={1.1 * s} />
          {corners.map(([cx, cy], idx) => (
            <g key={idx}>
              <line x1={cx - ch * 0.5} y1={cy} x2={cx + ch * 0.5} y2={cy} stroke={theme.accent} strokeWidth={1.3 * s} />
              <line x1={cx} y1={cy - ch * 0.5} x2={cx} y2={cy + ch * 0.5} stroke={theme.accent} strokeWidth={1.3 * s} />
            </g>
          ))}
        </svg>
      );
    }
    case 'gallery-bottom': {
      const frame = Math.round(Math.min(w, h) * 0.058);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={frame} y={frame} width={w - frame * 2} height={h - frame * 2} fill="none" stroke={theme.line} strokeWidth={1 * s} />
          <line x1={frame} y1={h * 0.365} x2={w - frame} y2={h * 0.365} stroke={theme.line} strokeWidth={1 * s} />
        </svg>
      );
    }
    // 7. 机能规格卡（cyber-spec / cyber-split / cyber-star）
    case 'cyber-spec': {
      const m = Math.round(Math.min(w, h) * 0.058);
      const uw = w - m * 2;
      if (isWide) {
        const leftW = Math.round(uw * 0.54);
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <rect x={m} y={m} width={leftW} height={h * 0.24} rx={18 * s} fill={theme.accent} opacity={translucentBlocks ? 0.76 : 1} />
            <line x1={m} y1={h - m - 84 * s} x2={w - m} y2={h - m - 84 * s} stroke={theme.line} strokeWidth={1.5 * s} />
            <rect x={m} y={h - m - 28 * s} width={96 * s} height={6 * s} rx={3 * s} fill={theme.accent} />
          </svg>
        );
      }
      const ax = m + uw * 0.85;
      const ay = h * 0.70;
      const ar = 44 * s;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {/* 顶部双色调圆角主视觉窗 */}
          <rect x={m} y={m} width={uw} height={h * 0.265 - m} rx={22 * s} fill={theme.accent} opacity={translucentBlocks ? 0.76 : 1} />
          {/* 中下右侧 45° 锐角折线大箭头 ↘（避开左侧副标题） */}
          <path
            d={`M ${ax - ar} ${ay - ar} L ${ax} ${ay} M ${ax - ar * 0.65} ${ay} L ${ax} ${ay} L ${ax} ${ay - ar * 0.65}`}
            fill="none"
            stroke={theme.accent}
            strokeWidth={7 * s}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* 底栏进度条 */}
          <line x1={m} y1={h - m - 84 * s} x2={w - m} y2={h - m - 84 * s} stroke={theme.line} strokeWidth={1.5 * s} />
          <rect x={m} y={h - m - 36 * s} width={110 * s} height={6 * s} rx={3 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'cyber-split': {
      const m = Math.round(Math.min(w, h) * 0.058);
      const uw = w - m * 2;
      if (isWide) {
        const podX = Math.round(w * 0.62);
        const podY = Math.round(h * 0.52);
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <line x1={m} y1={m + 36 * s} x2={w * 0.58} y2={m + 36 * s} stroke={theme.line} strokeWidth={1.4 * s} />
            <rect x={podX} y={podY} width={w - m - podX} height={h - m - podY} rx={18 * s} fill={theme.accent} opacity={translucentBlocks ? 0.76 : 1} />
            <path d={`M ${w - m - 26 * s} ${m} L ${w - m} ${m} L ${w - m} ${m + 26 * s}`} fill="none" stroke={theme.accent} strokeWidth={2 * s} />
          </svg>
        );
      }
      const podY = Math.round(h * 0.56);
      const podW = Math.round(uw * 0.42);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={m + 38 * s} x2={w - m} y2={m + 38 * s} stroke={theme.line} strokeWidth={1.4 * s} />
          <rect x={m} y={podY} width={podW} height={h - m - podY} rx={20 * s} fill={theme.accent} opacity={translucentBlocks ? 0.76 : 1} />
          <path d={`M ${w - m - 28 * s} ${m} L ${w - m} ${m} L ${w - m} ${m + 28 * s}`} fill="none" stroke={theme.accent} strokeWidth={2.2 * s} />
          <rect x={m + podW + 24 * s} y={h - m - 14 * s} width={96 * s} height={5 * s} rx={2.5 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'cyber-star': {
      const m = Math.round(Math.min(w, h) * 0.06);
      const cx = w / 2;
      const cy = h * 0.41;
      const R = 175 * s;
      const r = 34 * s;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <circle cx={cx} cy={cy} r={215 * s} fill={theme.accent} opacity={0.14} />
          {/* 居中内凹四芒星 */}
          <path
            d={`M ${cx} ${cy - R} Q ${cx + r * 0.25} ${cy - r * 0.25} ${cx + R} ${cy} Q ${cx + r * 0.25} ${cy + r * 0.25} ${cx} ${cy + R} Q ${cx - r * 0.25} ${cy + r * 0.25} ${cx - R} ${cy} Q ${cx - r * 0.25} ${cy - r * 0.25} ${cx} ${cy - R} Z`}
            fill={theme.accent}
            opacity={0.22}
          />
          <line x1={m} y1={h - m - 72 * s} x2={w - m} y2={h - m - 72 * s} stroke={theme.line} strokeWidth={1.3 * s} />
        </svg>
      );
    }
    // 8. 物语黑框（matte-window / matte-split / matte-cinema）
    case 'matte-window': {
      const frame = Math.round(Math.min(w, h) * 0.088);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {/* 极宽实色外框（上下左右四边拼合以留空中央画芯底色） */}
          <g opacity={translucentBlocks ? 0.76 : 1}>
            <rect x={0} y={0} width={w} height={frame} fill={theme.primary} />
            <rect x={0} y={h - frame} width={w} height={frame} fill={theme.primary} />
            <rect x={0} y={frame} width={frame} height={h - frame * 2} fill={theme.primary} />
            <rect x={w - frame} y={frame} width={frame} height={h - frame * 2} fill={theme.primary} />
          </g>
          <line x1={frame + 42 * s} y1={h * 0.48} x2={w - frame - 42 * s} y2={h * 0.48} stroke={theme.line} strokeWidth={1 * s} />
        </svg>
      );
    }
    case 'matte-split': {
      if (isWide) {
        return (
          <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
            <rect x={w * 0.5} y={0} width={w * 0.5} height={h} fill={theme.primary} opacity={translucentBlocks ? 0.76 : 1} />
          </svg>
        );
      }
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={0} y={h * 0.5} width={w} height={h * 0.5} fill={theme.primary} opacity={translucentBlocks ? 0.76 : 1} />
        </svg>
      );
    }
    case 'matte-cinema': {
      const sideTrack = Math.round(78 * s);
      const topBar = Math.round(68 * s);
      const bottomBar = Math.round(78 * s);
      const perfW = Math.round(28 * s);
      const perfH = Math.round(44 * s);
      const perfCount = 8;
      const innerH = h - topBar - bottomBar;
      const stepY = innerH / perfCount;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <g opacity={translucentBlocks ? 0.78 : 1}>
            <rect x={0} y={0} width={sideTrack} height={h} fill={theme.primary} />
            <rect x={w - sideTrack} y={0} width={sideTrack} height={h} fill={theme.primary} />
            <rect x={sideTrack} y={0} width={w - sideTrack * 2} height={topBar} fill={theme.primary} />
            <rect x={sideTrack} y={h - bottomBar} width={w - sideTrack * 2} height={bottomBar} fill={theme.primary} />
          </g>
          {Array.from({ length: perfCount }).map((_, i) => {
            const py = topBar + stepY * i + (stepY - perfH) / 2;
            return (
              <g key={i}>
                <rect x={(sideTrack - perfW) / 2} y={py} width={perfW} height={perfH} rx={6 * s} fill={theme.bg} opacity={0.92} />
                <rect x={w - sideTrack + (sideTrack - perfW) / 2} y={py} width={perfW} height={perfH} rx={6 * s} fill={theme.bg} opacity={0.92} />
              </g>
            );
          })}
          <line x1={sideTrack + 36 * s} y1={h * 0.68} x2={w - sideTrack - 36 * s} y2={h * 0.68} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    // 9. 建筑索引（arch-timeline / arch-circles / arch-perimeter）
    case 'arch-timeline': {
      const m = Math.round(Math.min(w, h) * 0.068);
      const uw = w - m * 2;
      const lineY = Math.round(h * 0.785);
      const dots = 6;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={m + 52 * s} x2={w - m} y2={m + 52 * s} stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={m} y1={h * 0.50} x2={w - m} y2={h * 0.50} stroke={theme.line} strokeWidth={1.2 * s} />
          {/* 1px 建筑水平刻度时间轴 */}
          <line x1={m} y1={lineY} x2={w - m} y2={lineY} stroke={theme.primary} strokeWidth={1.4 * s} />
          {Array.from({ length: dots }).map((_, idx) => {
            const dx = m + (uw / (dots - 1)) * idx;
            const isKey = idx === 1 || idx === 4;
            return (
              <g key={idx}>
                <line x1={dx} y1={lineY - 12 * s} x2={dx} y2={lineY + 12 * s} stroke={theme.primary} strokeWidth={1.2 * s} />
                <circle cx={dx} cy={lineY} r={(isKey ? 6 : 3.5) * s} fill={isKey ? theme.accent : theme.bg} stroke={theme.primary} strokeWidth={1.5 * s} />
              </g>
            );
          })}
        </svg>
      );
    }
    case 'arch-circles': {
      const m = Math.round(Math.min(w, h) * 0.065);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <circle cx={w * 0.34} cy={h * 0.41} r={145 * s} fill={theme.accent} opacity={0.18} />
          <circle cx={w * 0.56} cy={h * 0.48} r={115 * s} fill={theme.accent} opacity={0.14} />
          <circle cx={w * 0.75} cy={h * 0.34} r={78 * s} fill={theme.primary} opacity={0.08} />
          <line x1={m} y1={h * 0.215} x2={w - m} y2={h * 0.215} stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={m} y1={h * 0.615} x2={w - m} y2={h * 0.615} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    case 'arch-perimeter': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect
            x={w * 0.13}
            y={h * 0.14}
            width={w * 0.74}
            height={h * 0.72}
            fill="none"
            stroke={theme.primary}
            strokeWidth={2.5 * s}
          />
          <line x1={w * 0.22} y1={h * 0.41} x2={w * 0.78} y2={h * 0.41} stroke={theme.line} strokeWidth={1 * s} />
        </svg>
      );
    }
    // 10. 水墨实验（ink-splash / ink-ribbon / ink-scroll-scatter）
    case 'ink-splash': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="ink-splash-bloom" cx="42%" cy="40%" r="55%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity="0.20" />
              <stop offset="55%" stopColor={theme.primary} stopOpacity="0.09" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ink-splash-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity="0.26" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* 抽象有机泼墨晕染团 */}
          <path
            d={`M ${w * 0.10} ${h * 0.34} C ${w * 0.22} ${h * 0.18}, ${w * 0.56} ${h * 0.22}, ${w * 0.68} ${h * 0.39} C ${w * 0.80} ${h * 0.54}, ${w * 0.52} ${h * 0.64}, ${w * 0.32} ${h * 0.57} C ${w * 0.14} ${h * 0.51}, ${w * 0.03} ${h * 0.45}, ${w * 0.10} ${h * 0.34} Z`}
            fill="url(#ink-splash-bloom)"
          />
          <circle cx={w * 0.24} cy={h * 0.44} r={145 * s} fill="url(#ink-splash-core)" />
          {/* 飞白墨点 */}
          <circle cx={w * 0.16} cy={h * 0.29} r={9 * s} fill={theme.primary} opacity={0.18} />
          <circle cx={w * 0.36} cy={h * 0.23} r={5 * s} fill={theme.primary} opacity={0.22} />
          <circle cx={w * 0.72} cy={h * 0.66} r={14 * s} fill={theme.accent} opacity={0.18} />
          {/* 朱砂印章小方框 */}
          <rect
            x={w * 0.855}
            y={h * 0.855}
            width={28 * s}
            height={28 * s}
            fill="none"
            stroke={theme.accent}
            strokeWidth={2 * s}
            opacity={0.75}
          />
        </svg>
      );
    }
    case 'ink-ribbon': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <linearGradient id="ink-sweep-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity="0.16" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {/* 斜向淡墨扫痕 */}
          <path
            d={`M ${-w * 0.05} ${h * 0.48} Q ${w * 0.38} ${h * 0.30} ${w * 0.88} ${h * 0.44} L ${w * 0.84} ${h * 0.56} Q ${w * 0.36} ${h * 0.41} ${-w * 0.05} ${h * 0.59} Z`}
            fill="url(#ink-sweep-grad)"
          />
          <circle cx={w * 0.78} cy={h * 0.46} r={120 * s} fill="none" stroke={theme.primary} strokeWidth={1.2 * s} opacity={0.18} />
          {/* 纵贯朱砂细飘带引导线 */}
          <line x1={w * 0.76} y1={h * 0.08} x2={w * 0.76} y2={h * 0.92} stroke={theme.accent} strokeWidth={1.6 * s} opacity={0.45} />
        </svg>
      );
    }
    case 'ink-scroll-scatter': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="ink-scatter-dot" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity="0.18" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* 对角有机枯笔弧线 */}
          <path
            d={`M ${w * 0.06} ${h * 0.88} C ${w * 0.24} ${h * 0.54}, ${w * 0.56} ${h * 0.52}, ${w * 0.94} ${h * 0.14}`}
            fill="none"
            stroke={theme.primary}
            strokeWidth={2.4 * s}
            strokeDasharray={`${16 * s} ${8 * s} ${5 * s} ${8 * s}`}
            opacity={0.25}
          />
          <circle cx={w * 0.76} cy={h * 0.28} r={140 * s} fill="url(#ink-scatter-dot)" />
          <circle cx={w * 0.22} cy={h * 0.68} r={96 * s} fill={theme.accent} opacity={0.09} />
          <circle cx={w * 0.84} cy={h * 0.16} r={8 * s} fill={theme.accent} opacity={0.75} />
        </svg>
      );
    }
    // 11. 酸性荧光（acid-starburst / acid-glitch-axis / acid-orbit-chrome）
    case 'acid-starburst': {
      const m = Math.round(Math.min(w, h) * 0.045);
      const cx = w * 0.80;
      const cy = h * 0.16;
      const spikes = 14;
      const outerR = 115 * s;
      const innerR = 42 * s;
      const starPts = Array.from({ length: spikes * 2 })
        .map((_, idx) => {
          const ang = (Math.PI / spikes) * idx;
          const r = idx % 2 === 0 ? outerR : innerR;
          return `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
        })
        .join(' ');
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="acid-halo-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={theme.accent} stopOpacity="0.26" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={w * 0.38} cy={h * 0.36} r={280 * s} fill="url(#acid-halo-grad)" />
          <polygon points={starPts} fill={theme.accent} opacity={0.18} />
          <ellipse
            cx={w * 0.50}
            cy={h * 0.44}
            rx={w * 0.46}
            ry={h * 0.13}
            transform={`rotate(-14 ${w * 0.5} ${h * 0.44})`}
            fill="none"
            stroke={theme.accent}
            strokeWidth={1.6 * s}
            opacity={0.48}
          />
          {/* 四角准星角标 */}
          <path d={`M ${m} ${m + 22 * s} L ${m} ${m} L ${m + 22 * s} ${m}`} fill="none" stroke={theme.accent} strokeWidth={2 * s} opacity={0.65} />
          <path d={`M ${w - m - 22 * s} ${m} L ${w - m} ${m} L ${w - m} ${m + 22 * s}`} fill="none" stroke={theme.accent} strokeWidth={2 * s} opacity={0.65} />
          <path d={`M ${m} ${h - m - 22 * s} L ${m} ${h - m} L ${m + 22 * s} ${h - m}`} fill="none" stroke={theme.accent} strokeWidth={2 * s} opacity={0.65} />
          <path d={`M ${w - m - 22 * s} ${h - m} L ${w - m} ${h - m} L ${w - m} ${h - m - 22 * s}`} fill="none" stroke={theme.accent} strokeWidth={2 * s} opacity={0.65} />
        </svg>
      );
    }
    case 'acid-glitch-axis': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="acid-orb-1" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
              <stop offset="55%" stopColor={theme.accent} stopOpacity="0.24" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* 对角荧光半透明切割斜带 */}
          <polygon
            points={`0,${h * 0.46} ${w},${h * 0.28} ${w},${h * 0.35} 0,${h * 0.53}`}
            fill={theme.accent}
            opacity={0.14}
          />
          {/* 柔和 3D 荧光球体集群 */}
          <circle cx={w * 0.72} cy={h * 0.36} r={145 * s} fill="url(#acid-orb-1)" />
          <circle cx={w * 0.58} cy={h * 0.45} r={88 * s} fill="url(#acid-orb-1)" />
          {/* 右缘刻度标尺线 */}
          <line x1={w * 0.87} y1={h * 0.08} x2={w * 0.87} y2={h * 0.92} stroke={theme.line} strokeWidth={1.2 * s} strokeDasharray={`${4 * s} ${6 * s}`} />
        </svg>
      );
    }
    case 'acid-orbit-chrome': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="acid-chrome-core" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={theme.accent} stopOpacity="0.32" />
              <stop offset="68%" stopColor={theme.accent} stopOpacity="0.08" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={w * 0.24} cy={h * 0.26} r={190 * s} fill="url(#acid-chrome-core)" />
          <circle cx={w * 0.78} cy={h * 0.62} r={210 * s} fill="url(#acid-chrome-core)" />
          {[0.24, 0.36, 0.48].map((yf, idx) => (
            <path
              key={idx}
              d={`M 0 ${h * yf} Q ${w * 0.25} ${h * (yf - 0.07)} ${w * 0.5} ${h * yf} T ${w} ${h * yf}`}
              fill="none"
              stroke={idx === 1 ? theme.accent : theme.primary}
              strokeWidth={(idx === 1 ? 2.2 : 1.2) * s}
              opacity={idx === 1 ? 0.55 : 0.24}
            />
          ))}
        </svg>
      );
    }
    // 12. 拼贴波普（pop-cutout / pop-sticker-zine / pop-diagonal-clash）
    case 'pop-cutout': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {/* 底部撕纸锯齿拼贴色块 */}
          <polygon
            points={`0,${h * 0.56} ${w * 0.18},${h * 0.545} ${w * 0.34},${h * 0.575} ${w * 0.52},${h * 0.54} ${w * 0.71},${h * 0.57} ${w * 0.88},${h * 0.545} ${w},${h * 0.565} ${w},${h * 0.72} 0,${h * 0.70}`}
            fill={theme.accent}
            opacity={0.18}
          />
          {/* 斜贴半透明和纸胶带 */}
          <rect
            x={w * 0.08}
            y={h * 0.16}
            width={110 * s}
            height={28 * s}
            transform={`rotate(-26 ${w * 0.08} ${h * 0.16})`}
            fill={theme.accent}
            opacity={0.42}
          />
          <rect
            x={w * 0.76}
            y={h * 0.52}
            width={108 * s}
            height={26 * s}
            transform={`rotate(22 ${w * 0.76} ${h * 0.52})`}
            fill={theme.primary}
            opacity={0.24}
          />
          {/* 波普圆点装饰 */}
          <circle cx={w * 0.84} cy={h * 0.80} r={46 * s} fill={theme.accent} opacity={0.22} />
          <circle cx={w * 0.76} cy={h * 0.84} r={16 * s} fill={theme.primary} opacity={0.25} />
        </svg>
      );
    }
    case 'pop-sticker-zine': {
      const cx = w * 0.80;
      const cy = isWide ? h * 0.14 : h * 0.145;
      const spikes = 16;
      const rOuter = 108 * s;
      const rInner = 82 * s;
      const sealPts = Array.from({ length: spikes * 2 })
        .map((_, idx) => {
          const ang = (Math.PI / spikes) * idx;
          const r = idx % 2 === 0 ? rOuter : rInner;
          return `${(cx + Math.cos(ang) * r).toFixed(1)},${(cy + Math.sin(ang) * r).toFixed(1)}`;
        })
        .join(' ');
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {/* 下半区拼贴斜劈底块托起沉底巨标 */}
          <polygon
            points={`0,${h * 0.48} ${w},${h * 0.42} ${w},${h} 0,${h}`}
            fill={theme.accent}
            opacity={0.14}
          />
          <line x1={0} y1={h * 0.48} x2={w} y2={h * 0.42} stroke={theme.primary} strokeWidth={2.5 * s} opacity={0.65} />
          {/* 右上放大 16 角波普星章，居中包裹年份 */}
          <polygon points={sealPts} fill={theme.accent} />
          <circle cx={cx} cy={cy} r={rInner * 0.88} fill="none" stroke={theme.bg} strokeWidth={1.8 * s} strokeDasharray={`${4 * s} ${4 * s}`} opacity={0.7} />
          {/* 中部粗波普折线 */}
          <polyline
            points={`${w * 0.68},${h * 0.88} ${w * 0.72},${h * 0.855} ${w * 0.76},${h * 0.88} ${w * 0.80},${h * 0.855} ${w * 0.84},${h * 0.88}`}
            fill="none"
            stroke={theme.primary}
            strokeWidth={3.2 * s}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    }
    case 'pop-diagonal-clash': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {/* 两条贯通对角的撞色宽斜带 */}
          <polygon
            points={`0,${h * 0.16} ${w},${h * 0.46} ${w},${h * 0.62} 0,${h * 0.32}`}
            fill={theme.accent}
            opacity={0.85}
          />
          <polygon
            points={`0,${h * 0.56} ${w},${h * 0.28} ${w},${h * 0.38} 0,${h * 0.66}`}
            fill={theme.primary}
            opacity={0.16}
          />
          {/* 中部波普粗闪电折线 */}
          <polyline
            points={`${w * 0.06},${h * 0.70} ${w * 0.24},${h * 0.65} ${w * 0.32},${h * 0.71} ${w * 0.56},${h * 0.66} ${w * 0.68},${h * 0.72} ${w * 0.92},${h * 0.66}`}
            fill="none"
            stroke={theme.primary}
            strokeWidth={6 * s}
            strokeLinejoin="miter"
            opacity={0.75}
          />
          <circle cx={w * 0.86} cy={h * 0.79} r={34 * s} fill={theme.accent} opacity={0.35} />
          <circle cx={w * 0.79} cy={h * 0.82} r={14 * s} fill={theme.primary} opacity={0.45} />
        </svg>
      );
    }
    // 13. 回声叠境（echo-ribbon / echo-frosted / echo-shadow）
    case 'echo-ribbon': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="echo-ripple-grad" cx="50%" cy="46%" r="52%">
              <stop offset="0%" stopColor={theme.accent} stopOpacity="0.18" />
              <stop offset="68%" stopColor={theme.primary} stopOpacity="0.06" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx={w * 0.50} cy={h * 0.44} r={310 * s} fill="url(#echo-ripple-grad)" />
          <circle cx={w * 0.50} cy={h * 0.44} r={370 * s} fill="none" stroke={theme.line} strokeWidth={1.3 * s} />
          <circle cx={w * 0.50} cy={h * 0.44} r={220 * s} fill="none" stroke={theme.accent} strokeWidth={1.2 * s} opacity={0.32} />
          <line x1={w * 0.085} y1={0} x2={w * 0.085} y2={h} stroke={theme.accent} strokeWidth={2 * s} opacity={0.55} />
          <line x1={w * 0.915} y1={0} x2={w * 0.915} y2={h} stroke={theme.accent} strokeWidth={2 * s} opacity={0.45} />
        </svg>
      );
    }
    case 'echo-frosted': {
      const m = Math.round(Math.min(w, h) * 0.045);
      const star = (sx: number, sy: number, r: number) =>
        `M ${sx} ${sy - r} Q ${sx + r * 0.18} ${sy - r * 0.18} ${sx + r} ${sy} Q ${sx + r * 0.18} ${sy + r * 0.18} ${sx} ${sy + r} Q ${sx - r * 0.18} ${sy + r * 0.18} ${sx - r} ${sy} Q ${sx - r * 0.18} ${sy - r * 0.18} ${sx} ${sy - r} Z`;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <circle cx={w * 0.50} cy={h * 0.34} r={240 * s} fill={theme.accent} opacity={0.10} />
          <path d={star(m + 20 * s, h * 0.46, 20 * s)} fill={theme.accent} opacity={0.85} />
          <path d={star(w - m - 20 * s, h * 0.50, 20 * s)} fill={theme.accent} opacity={0.85} />
        </svg>
      );
    }
    case 'echo-shadow': {
      const vx = w * 0.84;
      const vy = h * 0.22;
      const rays = [
        [0, h * 0.52],
        [w * 0.08, h * 0.96],
        [w * 0.58, h],
        [w, h * 0.86],
        [w * 0.26, 0],
      ];
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {rays.map(([tx, ty], i) => (
            <line
              key={i}
              x1={vx}
              y1={vy}
              x2={tx}
              y2={ty}
              stroke={theme.accent}
              strokeWidth={1.3 * s}
              opacity={0.22}
              strokeDasharray={i % 2 === 1 ? `${5 * s} ${6 * s}` : undefined}
            />
          ))}
          {[0.18, 0.34, 0.54].map((scale, idx) => (
            <rect
              key={idx}
              x={vx - w * scale * 0.68}
              y={vy + h * scale * 0.14}
              width={w * scale * 0.86}
              height={h * scale * 0.62}
              fill="none"
              stroke={idx === 2 ? theme.accent : theme.line}
              strokeWidth={1.2 * s}
              opacity={0.35 - idx * 0.06}
            />
          ))}
          <circle cx={vx} cy={vy} r={10 * s} fill={theme.accent} opacity={0.45} />
        </svg>
      );
    }
    // 14. 斜切张力（slash-wedge / slash-stagger / slash-stretch）
    case 'slash-wedge': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {/* 构成主义大斜劈双色底层 */}
          <polygon
            points={`0,${h * 0.56} ${w},${h * 0.19} ${w},${h} 0,${h}`}
            fill={theme.accent}
            opacity={0.14}
          />
          <line x1={0} y1={h * 0.56} x2={w} y2={h * 0.19} stroke={theme.accent} strokeWidth={3.6 * s} opacity={0.85} />
          <line x1={0} y1={h * 0.59} x2={w} y2={h * 0.22} stroke={theme.primary} strokeWidth={1.2 * s} opacity={0.35} />
          <polygon
            points={`${w * 0.84},${h * 0.15} ${w * 0.92},${h * 0.15} ${w * 0.88},${h * 0.09}`}
            fill={theme.accent}
            opacity={0.82}
          />
        </svg>
      );
    }
    case 'slash-stagger': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <polyline
            points={`${w * 0.06},${h * 0.13} ${w * 0.94},${h * 0.13} ${w * 0.08},${h * 0.56} ${w * 0.92},${h * 0.56}`}
            fill="none"
            stroke={theme.line}
            strokeWidth={1.4 * s}
          />
          <circle cx={w * 0.90} cy={h * 0.56} r={11 * s} fill={theme.accent} />
          <circle cx={w * 0.10} cy={h * 0.56} r={7 * s} fill={theme.primary} />
        </svg>
      );
    }
    case 'slash-stretch': {
      const cols = 7;
      const m = w * 0.065;
      const uw = w - m * 2;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {Array.from({ length: cols }).map((_, idx) => {
            const x = m + (uw / (cols - 1)) * idx;
            return (
              <line
                key={idx}
                x1={x}
                y1={m}
                x2={x}
                y2={h - m}
                stroke={theme.line}
                strokeWidth={0.9 * s}
                opacity={0.55}
              />
            );
          })}
          <circle cx={w * 0.50} cy={h * 0.36} r={190 * s} fill={theme.accent} opacity={0.08} />
        </svg>
      );
    }
    // 15. 星图环绕（orbit-spheres / orbit-rail / orbit-constellation）
    case 'orbit-spheres': {
      const cx = isWide ? w * 0.33 : w * 0.50;
      const cy = isWide ? h * 0.50 : h * 0.395;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="orbit-ball-main" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
              <stop offset="45%" stopColor={theme.accent} stopOpacity="0.40" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0.06" />
            </radialGradient>
            <radialGradient id="orbit-ball-sub" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
              <stop offset="55%" stopColor={theme.accent} stopOpacity="0.26" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* 正中央 3D 浮球，紧贴 360° 环形文字轨道内缘 */}
          <circle cx={cx} cy={cy} r={225 * s} fill="url(#orbit-ball-main)" />
          <circle cx={cx - 125 * s} cy={cy + 100 * s} r={88 * s} fill="url(#orbit-ball-sub)" />
          <circle cx={cx + 135 * s} cy={cy - 100 * s} r={62 * s} fill="url(#orbit-ball-sub)" />
          <circle cx={cx} cy={cy} r={280 * s} fill="none" stroke={theme.accent} strokeWidth={1.3 * s} strokeDasharray={`${5 * s} ${7 * s}`} opacity={0.45} />
        </svg>
      );
    }
    case 'orbit-rail': {
      const m = Math.round(Math.min(w, h) * 0.11);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={h * 0.08} x2={m} y2={h * 0.92} stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={w - m} y1={h * 0.08} x2={w - m} y2={h * 0.92} stroke={theme.line} strokeWidth={1.2 * s} />
          <path
            d={`M ${m} ${h * 0.50} Q ${w * 0.50} ${h * 0.22} ${w - m} ${h * 0.50}`}
            fill="none"
            stroke={theme.accent}
            strokeWidth={1.4 * s}
            strokeDasharray={`${6 * s} ${6 * s}`}
            opacity={0.45}
          />
          <circle cx={m} cy={h * 0.08} r={5 * s} fill={theme.accent} />
          <circle cx={w - m} cy={h * 0.92} r={5 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'orbit-constellation': {
      const m = Math.round(Math.min(w, h) * 0.065);
      const isWideCanvas = w > h * 1.1;
      const sx = isWideCanvas ? w * 0.77 : w * 0.69;
      const sy = isWideCanvas ? h * 0.36 + w * 0.17 : h * 0.49 + w * 0.25;
      const satR = (isWideCanvas ? 92 : 118) * s;
      const axisX = m + Math.round((isWideCanvas ? 72 : 94) * s);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="orbitSatGrad" cx="35%" cy="32%" r="68%">
              <stop offset="0%" stopColor={theme.bg} stopOpacity="0.95" />
              <stop offset="45%" stopColor={theme.accent} stopOpacity="0.88" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0.92" />
            </radialGradient>
          </defs>
          <line x1={axisX} y1={h * 0.09} x2={axisX} y2={h * 0.88} stroke={theme.line} strokeWidth={1.2 * s} strokeDasharray={`${4 * s} ${6 * s}`} opacity={0.55} />
          <circle cx={axisX} cy={h * 0.88} r={5 * s} fill={theme.accent} opacity={0.75} />
          <ellipse cx={sx} cy={sy} rx={satR * 1.72} ry={satR * 0.68} transform={`rotate(-18 ${sx} ${sy})`} fill="none" stroke={theme.accent} strokeWidth={1.4 * s} strokeDasharray={`${5 * s} ${5 * s}`} opacity={0.48} />
          <circle cx={sx} cy={sy} r={satR} fill="url(#orbitSatGrad)" opacity={0.88} />
          <circle cx={sx} cy={sy} r={satR * 1.36} fill="none" stroke={theme.line} strokeWidth={1.1 * s} opacity={0.45} />
        </svg>
      );
    }
    // 16. 反差装置（monolith-pillar / monolith-dots / monolith-bleed）
    case 'monolith-pillar': {
      const m = Math.round(Math.min(w, h) * 0.065);
      const pillarW = isWide ? w * 0.26 : w * 0.32;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={0} y={0} width={pillarW} height={h} fill={theme.primary} opacity={translucentBlocks ? 0.78 : 1} />
          <line x1={pillarW + 24 * s} y1={h * 0.39} x2={w - m} y2={h * 0.39} stroke={theme.line} strokeWidth={1.4 * s} />
          <line x1={pillarW + 24 * s} y1={h - m - 82 * s} x2={w - m} y2={h - m - 82 * s} stroke={theme.line} strokeWidth={1.2 * s} />
          <circle cx={pillarW} cy={h * 0.39} r={7 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'monolith-dots': {
      const m = Math.round(Math.min(w, h) * 0.045);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <path d={`M ${m} ${m + 18 * s} L ${m} ${m} L ${m + 18 * s} ${m}`} fill="none" stroke={theme.line} strokeWidth={1.5 * s} />
          <path d={`M ${w - m - 18 * s} ${h - m} L ${w - m} ${h - m} L ${w - m} ${h - m - 18 * s}`} fill="none" stroke={theme.line} strokeWidth={1.5 * s} />
          <line x1={m} y1={h * 0.60} x2={w - m} y2={h * 0.60} stroke={theme.line} strokeWidth={1.1 * s} strokeDasharray={`${4 * s} ${6 * s}`} opacity={0.55} />
        </svg>
      );
    }
    case 'monolith-bleed': {
      const m = Math.round(Math.min(w, h) * 0.065);
      const bx = m;
      const by = h - m - 48 * s;
      const bars = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 4, 2, 6];
      let curX = bx;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={w * 0.65} y1={m} x2={w * 0.65} y2={h - m} stroke={theme.line} strokeWidth={1.4 * s} />
          <line x1={m} y1={h * 0.39} x2={w * 0.65 - 16 * s} y2={h * 0.39} stroke={theme.line} strokeWidth={1.2 * s} />
          {/* 刊物条形码 */}
          {bars.map((bw, idx) => {
            const xPos = curX;
            curX += (bw + 3.5) * s;
            return (
              <rect
                key={idx}
                x={xPos}
                y={by}
                width={bw * s}
                height={34 * s}
                fill={theme.primary}
                opacity={0.45}
              />
            );
          })}
        </svg>
      );
    }
    // 17. 16 套「标题在画面右侧」专属构图装饰图层
    case 'swiss-right': {
      const m = Math.round(Math.min(w, h) * 0.066);
      const splitX = isWide ? w * 0.40 : w * 0.34;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={h * 0.11} x2={w - m} y2={h * 0.11} stroke={theme.line} strokeWidth={1 * s} />
          <line x1={splitX} y1={m} x2={splitX} y2={h * 0.68} stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={splitX} y1={h * 0.145} x2={w - m} y2={h * 0.145} stroke={theme.accent} strokeWidth={4 * s} />
          <line x1={m} y1={h - m - 72 * s} x2={w - m} y2={h - m - 72 * s} stroke={theme.line} strokeWidth={1 * s} />
          <circle cx={splitX} cy={h * 0.145} r={6 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'editorial-right': {
      const m = Math.round(Math.min(w, h) * 0.08);
      const marginX = isWide ? w * 0.34 : w * 0.37;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={m} y1={h * 0.13} x2={w - m} y2={h * 0.13} stroke={theme.line} strokeWidth={1 * s} />
          <line x1={m} y1={h - m - 64 * s} x2={w - m} y2={h - m - 64 * s} stroke={theme.line} strokeWidth={1 * s} />
          <line x1={marginX} y1={h * 0.13} x2={marginX} y2={h - m - 64 * s} stroke={theme.line} strokeWidth={1 * s} strokeDasharray={`${3 * s} ${5 * s}`} />
          <line x1={w - m - 110 * s} y1={h * 0.53} x2={w - m} y2={h * 0.53} stroke={theme.accent} strokeWidth={2.5 * s} />
        </svg>
      );
    }
    case 'zen-right': {
      const m = Math.round(Math.min(w, h) * 0.08);
      const lineX = isWide ? w * 0.52 : w * 0.42;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m * 0.56} y={m * 0.56} width={w - m * 1.12} height={h - m * 1.12} fill="none" stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={lineX} y1={m * 0.9} x2={lineX} y2={h * 0.88} stroke={theme.line} strokeWidth={1 * s} strokeDasharray={`${4 * s} ${6 * s}`} />
        </svg>
      );
    }
    case 'brutalist-right': {
      const m = Math.round(Math.min(w, h) * 0.055);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={0} y1={h * 0.41} x2={w} y2={h * 0.34} stroke={theme.primary} strokeWidth={3.5 * s} />
          <line x1={w * 0.55} y1={m} x2={w * 0.55} y2={h * 0.375} stroke={theme.line} strokeWidth={1.5 * s} />
          <circle cx={w * 0.86} cy={h * 0.22} r={46 * s} fill="none" stroke={theme.accent} strokeWidth={3 * s} />
          <circle cx={w * 0.22} cy={h * 0.67} r={14 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'exhibition-right': {
      const m = Math.round(Math.min(w, h) * 0.065);
      const uw = w - m * 2;
      const uh = h - m * 2;
      const splitX = m + uw * 0.35;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m} y={m} width={uw} height={uh} fill="none" stroke={theme.primary} strokeWidth={2 * s} />
          <line x1={splitX} y1={m} x2={splitX} y2={h - m} stroke={theme.primary} strokeWidth={1.6 * s} strokeDasharray={`${6 * s} ${5 * s}`} />
          <line x1={splitX} y1={h * 0.54} x2={w - m} y2={h * 0.54} stroke={theme.primary} strokeWidth={1.4 * s} />
          <line x1={m} y1={h * 0.54} x2={splitX} y2={h * 0.54} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    case 'gallery-right': {
      const m = Math.round(Math.min(w, h) * 0.075);
      const winW = isWide ? w * 0.32 : w * 0.30;
      const winH = isWide ? h * 0.44 : h * 0.46;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={m} y={h * 0.18} width={winW} height={winH} fill="none" stroke={theme.line} strokeWidth={1.2 * s} strokeDasharray={`${5 * s} ${5 * s}`} />
          <path d={`M ${w - m - 26 * s} ${m} L ${w - m} ${m} L ${w - m} ${m + 26 * s}`} fill="none" stroke={theme.accent} strokeWidth={1.8 * s} />
          <line x1={w * 0.48} y1={h * 0.52} x2={w - m} y2={h * 0.52} stroke={theme.line} strokeWidth={1.1 * s} />
        </svg>
      );
    }
    case 'cyber-right': {
      const m = Math.round(Math.min(w, h) * 0.058);
      const podX = Math.round(w * 0.36);
      const podW = w - m - podX;
      const podH = isWide ? h - m * 2 : Math.round(h * 0.48);
      const radarCx = m + 56 * s;
      const radarCy = m + 56 * s;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={podX} y={m} width={podW} height={podH} rx={22 * s} fill={theme.accent} opacity={translucentBlocks ? 0.78 : 1} />
          <circle cx={radarCx} cy={radarCy} r={42 * s} fill="none" stroke={theme.accent} strokeWidth={1.5 * s} opacity={0.7} />
          <circle cx={radarCx} cy={radarCy} r={22 * s} fill="none" stroke={theme.line} strokeWidth={1.2 * s} />
          <line x1={radarCx - 50 * s} y1={radarCy} x2={radarCx + 50 * s} y2={radarCy} stroke={theme.accent} strokeWidth={1.2 * s} opacity={0.65} />
          <line x1={radarCx} y1={radarCy - 50 * s} x2={radarCx} y2={radarCy + 50 * s} stroke={theme.accent} strokeWidth={1.2 * s} opacity={0.65} />
          {!isWide && <line x1={m} y1={h - m - 72 * s} x2={w - m} y2={h - m - 72 * s} stroke={theme.line} strokeWidth={1.4 * s} />}
        </svg>
      );
    }
    case 'matte-right': {
      const splitX = Math.round(w * 0.40);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={splitX} y={0} width={w - splitX} height={h} fill={theme.primary} opacity={translucentBlocks ? 0.78 : 1} />
          <line x1={w * 0.068} y1={h * 0.31} x2={splitX - w * 0.04} y2={h * 0.31} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    case 'arch-right': {
      const m = Math.round(Math.min(w, h) * 0.068);
      const axisX = isWide ? w * 0.42 : w * 0.43;
      const cx = 0;
      const cy = h * 0.86;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <line x1={axisX} y1={m} x2={axisX} y2={h - m} stroke={theme.line} strokeWidth={1.2 * s} />
          {[140, 240, 340].map((r, i) => (
            <circle key={i} cx={cx} cy={cy} r={r * s} fill="none" stroke={i === 1 ? theme.accent : theme.line} strokeWidth={1.2 * s} strokeDasharray={i === 2 ? `${5 * s} ${5 * s}` : undefined} opacity={0.55} />
          ))}
          <circle cx={axisX} cy={h * 0.56} r={5 * s} fill={theme.accent} />
        </svg>
      );
    }
    case 'ink-right': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="inkRightWash" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={theme.primary} stopOpacity="0.20" />
              <stop offset="65%" stopColor={theme.primary} stopOpacity="0.06" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={w * 0.80} cy={h * 0.58} rx={240 * s} ry={340 * s} fill="url(#inkRightWash)" />
          <line x1={w * 0.34} y1={h * 0.14} x2={w * 0.34} y2={h * 0.86} stroke={theme.line} strokeWidth={1.2 * s} strokeDasharray={`${5 * s} ${8 * s}`} opacity={0.55} />
          <circle cx={w * 0.82} cy={h * 0.32} r={10 * s} fill={theme.accent} opacity={0.6} />
          <circle cx={w * 0.72} cy={h * 0.38} r={4 * s} fill={theme.primary} opacity={0.45} />
        </svg>
      );
    }
    case 'acid-right': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <linearGradient id="acidPrismBeam" x1="0%" y1="50%" x2="100%" y2="50%">
              <stop offset="0%" stopColor={theme.accent} stopOpacity="0.34" />
              <stop offset="100%" stopColor={theme.accent} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <polygon points={`0,${h * 0.38} ${w * 0.34},${h * 0.22} ${w * 0.34},${h * 0.62} 0,${h * 0.48}`} fill="url(#acidPrismBeam)" />
          <polygon points={`${w * 0.10},${h * 0.42} ${w * 0.24},${h * 0.28} ${w * 0.24},${h * 0.56}`} fill="none" stroke={theme.accent} strokeWidth={2 * s} opacity={0.75} />
          <line x1={w * 0.24} y1={h * 0.42} x2={w} y2={h * 0.18} stroke={theme.accent} strokeWidth={1.3 * s} opacity={0.35} />
        </svg>
      );
    }
    case 'pop-right': {
      const splitX = isWide ? w * 0.37 : w * 0.38;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {/* 右半幅锯齿撕纸背景板 */}
          <polygon
            points={`${splitX},0 ${w},0 ${w},${h} ${splitX},${h} ${splitX + 14 * s},${h * 0.82} ${splitX - 10 * s},${h * 0.64} ${splitX + 16 * s},${h * 0.46} ${splitX - 12 * s},${h * 0.28} ${splitX + 14 * s},${h * 0.12}`}
            fill={theme.accent}
            opacity={0.18}
          />
          <polyline
            points={`${splitX},0 ${splitX + 14 * s},${h * 0.12} ${splitX - 12 * s},${h * 0.28} ${splitX + 16 * s},${h * 0.46} ${splitX - 10 * s},${h * 0.64} ${splitX + 14 * s},${h * 0.82} ${splitX},${h}`}
            fill="none"
            stroke={theme.primary}
            strokeWidth={2.5 * s}
            opacity={0.65}
          />
          <circle cx={w * 0.20} cy={h * 0.39} r={54 * s} fill="none" stroke={theme.accent} strokeWidth={2.5 * s} strokeDasharray={`${6 * s} ${5 * s}`} opacity={0.75} />
        </svg>
      );
    }
    case 'echo-right': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          {[0.24, 0.30, 0.36, 0.42].map((yf, i) => (
            <line key={i} x1={w * (0.12 + i * 0.04)} y1={h * yf} x2={w * 0.72} y2={h * (yf + 0.03)} stroke={theme.accent} strokeWidth={1.3 * s} strokeDasharray={`${6 * s} ${7 * s}`} opacity={0.38} />
          ))}
          <circle cx={w * 0.82} cy={h * 0.32} r={140 * s} fill={theme.accent} opacity={0.10} />
        </svg>
      );
    }
    case 'slash-right': {
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <polygon
            points={`${w * 0.28},0 ${w},0 ${w},${h * 0.62}`}
            fill={theme.accent}
            opacity={0.13}
          />
          <line x1={w * 0.26} y1={0} x2={w} y2={h * 0.62} stroke={theme.accent} strokeWidth={3.5 * s} opacity={0.78} />
          <line x1={w * 0.14} y1={0} x2={w} y2={h * 0.72} stroke={theme.line} strokeWidth={1.2 * s} />
        </svg>
      );
    }
    case 'orbit-right': {
      const cx = w * 0.88;
      const cy = h * 0.44;
      const ballR = (isWide ? 185 : 225) * s;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="orbitEclipseBall" cx="30%" cy="35%" r="68%">
              <stop offset="0%" stopColor={theme.bg} stopOpacity="0.92" />
              <stop offset="48%" stopColor={theme.accent} stopOpacity="0.62" />
              <stop offset="100%" stopColor={theme.primary} stopOpacity="0.88" />
            </radialGradient>
          </defs>
          <circle cx={cx} cy={cy} r={ballR} fill="url(#orbitEclipseBall)" opacity={0.86} />
          <circle cx={cx} cy={cy} r={ballR * 1.28} fill="none" stroke={theme.accent} strokeWidth={1.4 * s} strokeDasharray={`${5 * s} ${6 * s}`} opacity={0.55} />
          <circle cx={cx} cy={cy} r={ballR * 1.54} fill="none" stroke={theme.line} strokeWidth={1.1 * s} opacity={0.42} />
        </svg>
      );
    }
    case 'monolith-right': {
      const splitX = Math.round(w * 0.38);
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 pointer-events-none">
          <rect x={splitX} y={0} width={w - splitX} height={h} fill={theme.primary} opacity={translucentBlocks ? 0.78 : 1} />
          <line x1={w * 0.065} y1={h * 0.48} x2={splitX - 24 * s} y2={h * 0.48} stroke={theme.line} strokeWidth={1.4 * s} />
          <circle cx={splitX} cy={h * 0.48} r={7 * s} fill={theme.accent} />
        </svg>
      );
    }
    default:
      return null;
  }
};

function computeTextDecorationStyles(
  style: TextStyleProps,
  theme: ColorTheme
): {
  mainStyle: React.CSSProperties;
  shadowBackdropStyle: React.CSSProperties | null;
} {
  const color = resolveThemeColorToken(style.color, theme);
  const typographyCss: React.CSSProperties = {
    fontFamily: resolveFontStack(style.zhFontId, style.latinFontId),
    fontSize: `${style.fontSize}px`,
    fontWeight: style.fontWeight,
    lineHeight: style.lineHeight,
    letterSpacing: `${style.letterSpacing}em`,
    textAlign: style.align,
    writingMode: style.writingMode,
    fontStyle: style.italic ? 'italic' : 'normal',
    textTransform: style.uppercase ? 'uppercase' : 'none',
    paddingLeft: style.paddingX ? `${style.paddingX}px` : undefined,
    paddingRight: style.paddingX ? `${style.paddingX}px` : undefined,
    paddingTop: style.paddingY ? `${style.paddingY}px` : undefined,
    paddingBottom: style.paddingY ? `${style.paddingY}px` : undefined,
    wordBreak: 'break-word',
    whiteSpace: 'pre-wrap',
  };

  const mainStyle: React.CSSProperties = {
    ...typographyCss,
    color,
    mixBlendMode: style.blendMode,
    borderRadius: style.boxRadius ? `${style.boxRadius}px` : undefined,
  };

  if (style.backgroundFill && style.backgroundFill !== 'none') {
    mainStyle.backgroundColor = resolveThemeColorToken(style.backgroundFill, theme);
  }

  const borderWidth =
    style.boxBorderWidth ??
    (style.borderStyle === 'left-bar' ? 5 : style.borderStyle === 'full' ? 2 : 1.5);
  const borderColor = style.boxBorderColor
    ? resolveThemeColorToken(style.boxBorderColor, theme)
    : style.borderStyle === 'left-bar'
    ? theme.accent
    : theme.line;

  const borderPlaceholder: React.CSSProperties = {};
  switch (style.borderStyle) {
    case 'full':
      mainStyle.border = `${borderWidth}px solid ${borderColor}`;
      borderPlaceholder.border = `${borderWidth}px solid transparent`;
      break;
    case 'top-bottom':
      mainStyle.borderTop = `${borderWidth}px solid ${borderColor}`;
      mainStyle.borderBottom = `${borderWidth}px solid ${borderColor}`;
      borderPlaceholder.borderTop = `${borderWidth}px solid transparent`;
      borderPlaceholder.borderBottom = `${borderWidth}px solid transparent`;
      break;
    case 'left-bar':
      mainStyle.borderLeft = `${borderWidth}px solid ${borderColor}`;
      borderPlaceholder.borderLeft = `${borderWidth}px solid transparent`;
      break;
    default:
      break;
  }

  const effectRender = buildTextEffectRenderData(style, theme);
  Object.assign(mainStyle, effectRender.mainStyle);

  let shadowBackdropStyle: React.CSSProperties | null = null;
  if (effectRender.shadowBackdropStyle) {
    mainStyle.zIndex = 1;
    shadowBackdropStyle = {
      ...typographyCss,
      ...borderPlaceholder,
      borderRadius: mainStyle.borderRadius,
      ...effectRender.shadowBackdropStyle,
      zIndex: 0,
    };
  }

  return { mainStyle, shadowBackdropStyle };
}

function stripFormattingMarks(text: string): string {
  return text.replace(/==/g, '').replace(/\*\*/g, '');
}

const CreativeSvgPathText: React.FC<{
  blockId: string;
  layerKey: string;
  content: string;
  width: number;
  style: TextStyleProps;
  theme: ColorTheme;
  cfg: TextEffectConfig;
  isEcho?: boolean;
}> = ({ blockId, layerKey, content, width, style, theme, cfg, isEcho }) => {
  const mode = cfg.textPathMode ?? 'none';
  if (mode !== 'wave' && mode !== 'arch' && mode !== 'circle') return null;

  const intensity = cfg.warpIntensity ?? 55;
  const plainRaw = stripFormattingMarks(content).trim();
  const safeText = plainRaw || 'TYPO POSTER';
  const fontFamily = resolveFontStack(style.zhFontId, style.latinFontId);
  const baseColor = resolveThemeColorToken(style.color, theme);
  const strokeCol = resolveEffectTokenColor(cfg.strokeColor, style, theme);
  const echoHollow = cfg.echoHollow ?? true;

  const safeIdBase = `tp-${blockId.replace(/[^a-zA-Z0-9_-]/g, '')}-${layerKey}`;
  const gradId = `${safeIdBase}-grad`;

  const isGradient = !isEcho && cfg.gradientEnabled && !cfg.hollow;
  let fillVal = baseColor;
  let strokeVal = 'none';
  let strokeW = 0;

  if (isEcho) {
    if (echoHollow) {
      fillVal = 'none';
      strokeVal =
        cfg.strokeColor && cfg.strokeColor !== 'auto'
          ? strokeCol
          : cfg.extrudeColor && cfg.extrudeColor !== 'auto'
          ? resolveEffectTokenColor(cfg.extrudeColor, style, theme)
          : baseColor;
      strokeW = Math.max(1.8, Math.round(style.fontSize * 0.022 * 10) / 10);
    } else {
      fillVal =
        cfg.extrudeColor && cfg.extrudeColor !== 'auto'
          ? resolveEffectTokenColor(cfg.extrudeColor, style, theme)
          : baseColor;
    }
  } else {
    if (cfg.hollow) {
      fillVal = 'none';
    } else if (isGradient) {
      fillVal = `url(#${gradId})`;
    }
    if (cfg.strokeEnabled) {
      strokeVal = strokeCol;
      strokeW = cfg.strokeWidth;
    }
  }

  const gradFrom = resolveEffectTokenColor(cfg.gradientFrom, style, theme);
  const gradTo = resolveEffectTokenColor(cfg.gradientTo, style, theme);
  const gradVia =
    cfg.gradientVia && cfg.gradientVia !== 'none'
      ? resolveEffectTokenColor(cfg.gradientVia, style, theme)
      : null;
  const gradRad = (((cfg.gradientAngle ?? 135) - 90) * Math.PI) / 180;
  const gx1 = `${Math.round((0.5 - Math.cos(gradRad) * 0.5) * 100)}%`;
  const gy1 = `${Math.round((0.5 - Math.sin(gradRad) * 0.5) * 100)}%`;
  const gx2 = `${Math.round((0.5 + Math.cos(gradRad) * 0.5) * 100)}%`;
  const gy2 = `${Math.round((0.5 + Math.sin(gradRad) * 0.5) * 100)}%`;

  let svgFilterCss: string | undefined;
  if (!isEcho) {
    if (cfg.glowEnabled) {
      const gCol = resolveEffectTokenColor(cfg.glowColor, style, theme);
      svgFilterCss = `drop-shadow(0 0 ${Math.round(cfg.glowRadius * 0.45)}px ${gCol})`;
    } else if (cfg.shadowEnabled) {
      const sCol = resolveEffectTokenColor(cfg.shadowColor, style, theme);
      svgFilterCss = `drop-shadow(${cfg.shadowOffsetX}px ${cfg.shadowOffsetY}px ${Math.round(
        cfg.shadowBlur * 0.5
      )}px ${sCol})`;
    }
  }

  const commonTextStyle: React.CSSProperties = {
    fontFamily,
    fontSize: `${style.fontSize}px`,
    fontWeight: style.fontWeight,
    letterSpacing: `${style.letterSpacing}em`,
    fontStyle: style.italic ? 'italic' : 'normal',
    textTransform: style.uppercase ? 'uppercase' : 'none',
    paintOrder: 'stroke fill',
  };

  if (mode === 'circle') {
    const boxSize = Math.max(260, width);
    const cx = boxSize / 2;
    const cy = boxSize / 2;
    const r = Math.round(boxSize * (0.28 + (intensity / 100) * 0.14));
    const singleLine = safeText.replace(/\s*\n+\s*/g, ' · ');
    const estimateWidth = (str: string) => {
      let units = 0;
      for (const ch of str) {
        units += /[\u4e00-\u9fa5\u3000-\u30ff]/.test(ch) ? 1.05 : 0.62;
      }
      return units * style.fontSize * (1 + Math.max(0, style.letterSpacing));
    };
    const circumference = 2 * Math.PI * r;
    const oneCycleW = estimateWidth(`${singleLine} · `);
    const repeatCount = Math.max(
      1,
      Math.min(5, Math.floor((circumference * 0.99) / Math.max(60, oneCycleW)))
    );
    const ringText =
      repeatCount >= 2
        ? `${Array(repeatCount).fill(singleLine).join(' · ')} ·`
        : singleLine;
    const pathId = `${safeIdBase}-circle`;
    const circlePath = `M ${cx},${cy + r} A ${r},${r} 0 1,1 ${(cx + 0.01).toFixed(2)},${cy + r}`;
    const fullCircleLen = repeatCount >= 2 ? Math.round(circumference * 0.96) : undefined;

    return (
      <svg
        width={boxSize}
        height={boxSize}
        viewBox={`0 0 ${boxSize} ${boxSize}`}
        style={{ overflow: 'visible', display: 'block', filter: svgFilterCss }}
      >
        <defs>
          {isGradient && (
            <linearGradient id={gradId} x1={gx1} y1={gy1} x2={gx2} y2={gy2}>
              <stop offset="0%" stopColor={gradFrom} />
              {gradVia && <stop offset="50%" stopColor={gradVia} />}
              <stop offset="100%" stopColor={gradTo} />
            </linearGradient>
          )}
          <path id={pathId} d={circlePath} fill="none" />
        </defs>
        <text
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW || undefined}
          style={commonTextStyle}
          dominantBaseline="central"
        >
          <textPath
            href={`#${pathId}`}
            startOffset="50%"
            textAnchor="middle"
            textLength={fullCircleLen}
            lengthAdjust={fullCircleLen ? 'spacing' : undefined}
          >
            {ringText}
          </textPath>
        </text>
      </svg>
    );
  }

  if (mode === 'arch') {
    const svgW = Math.max(300, width);
    const curveLift = svgW * (0.14 + (intensity / 100) * 0.22);
    const pad = Math.round(svgW * 0.03);
    const lineText = safeText.replace(/\s*\n+\s*/g, ' ');
    let units = 0;
    for (const ch of lineText) {
      units += /[\u4e00-\u9fa5\u3000-\u30ff]/.test(ch) ? 1.05 : 0.62;
    }
    const rawW = units * style.fontSize * (1 + Math.max(0, style.letterSpacing));
    const approxArcLen = Math.hypot(svgW / 2 - pad, curveLift * 1.15) * 1.85;
    const fittedFontSize =
      rawW > approxArcLen * 0.92
        ? Math.max(24, Math.floor(style.fontSize * ((approxArcLen * 0.9) / rawW)))
        : style.fontSize;
    const svgH = Math.round(fittedFontSize * 1.45 + curveLift);
    const baseY = Math.round(svgH - fittedFontSize * 0.34);
    const pathId = `${safeIdBase}-arch`;
    const archPath = `M ${pad},${baseY} Q ${svgW / 2},${Math.round(
      baseY - curveLift * 2
    )} ${svgW - pad},${baseY}`;

    return (
      <svg
        width={svgW}
        height={svgH}
        viewBox={`0 0 ${svgW} ${svgH}`}
        style={{ overflow: 'visible', display: 'block', filter: svgFilterCss }}
      >
        <defs>
          {isGradient && (
            <linearGradient id={gradId} x1={gx1} y1={gy1} x2={gx2} y2={gy2}>
              <stop offset="0%" stopColor={gradFrom} />
              {gradVia && <stop offset="50%" stopColor={gradVia} />}
              <stop offset="100%" stopColor={gradTo} />
            </linearGradient>
          )}
          <path id={pathId} d={archPath} fill="none" />
        </defs>
        <text
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW || undefined}
          style={{ ...commonTextStyle, fontSize: `${fittedFontSize}px` }}
        >
          <textPath href={`#${pathId}`} startOffset="50%" textAnchor="middle">
            {lineText}
          </textPath>
        </text>
      </svg>
    );
  }

  // wave 流体波浪扭曲排字（支持多行交错波峰）
  const lines = safeText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const safeLines = lines.length > 0 ? lines : [safeText];
  const svgW = Math.max(300, width);
  const lineGap = Math.round(style.fontSize * style.lineHeight);
  const amp = Math.round(style.fontSize * (0.18 + (intensity / 100) * 0.42));
  const svgH = Math.round(safeLines.length * lineGap + amp * 2 + style.fontSize * 0.4);

  return (
    <svg
      width={svgW}
      height={svgH}
      viewBox={`0 0 ${svgW} ${svgH}`}
      style={{ overflow: 'visible', display: 'block', filter: svgFilterCss }}
    >
      <defs>
        {isGradient && (
          <linearGradient id={gradId} x1={gx1} y1={gy1} x2={gx2} y2={gy2}>
            <stop offset="0%" stopColor={gradFrom} />
            {gradVia && <stop offset="50%" stopColor={gradVia} />}
            <stop offset="100%" stopColor={gradTo} />
          </linearGradient>
        )}
        {safeLines.map((_, idx) => {
          const rowY = Math.round(amp + style.fontSize * 0.72 + idx * lineGap);
          const sign = idx % 2 === 0 ? -1 : 1;
          const pId = `${safeIdBase}-w-${idx}`;
          const d = `M 0,${rowY} Q ${Math.round(svgW * 0.25)},${
            rowY + sign * amp
          } ${Math.round(svgW * 0.5)},${rowY} T ${svgW},${rowY}`;
          return <path key={pId} id={pId} d={d} fill="none" />;
        })}
      </defs>
      {safeLines.map((lineText, idx) => (
        <text
          key={idx}
          fill={fillVal}
          stroke={strokeVal}
          strokeWidth={strokeW || undefined}
          style={commonTextStyle}
        >
          <textPath
            href={`#${safeIdBase}-w-${idx}`}
            startOffset="50%"
            textAnchor="middle"
          >
            {lineText}
          </textPath>
        </text>
      ))}
    </svg>
  );
};

function renderCascadeBlockLines(
  content: string,
  style: TextStyleProps,
  theme: ColorTheme,
  cfg: TextEffectConfig,
  isEcho?: boolean
): React.ReactNode {
  const rawLines = content.split('\n');
  let lines = rawLines.map((l) => l.trim()).filter(Boolean);
  if (lines.length === 1 && lines[0].length >= 8) {
    const mid = Math.ceil(lines[0].length / 2);
    lines = [lines[0].slice(0, mid), lines[0].slice(mid)];
  }
  if (lines.length === 0) lines = [' '];

  const intensity = cfg.warpIntensity ?? 55;
  const shiftStep = 6 + (intensity / 100) * 20;
  const baseColor = resolveThemeColorToken(style.color, theme);
  const echoHollow = cfg.echoHollow ?? true;

  return lines.map((lineText, idx) => {
    const pattern = [0, shiftStep, shiftStep * 0.24, shiftStep * 0.72];
    const tx = pattern[idx % pattern.length];
    const shouldAlternatingHollow =
      !isEcho && !cfg.hollow && !cfg.gradientEnabled && idx % 2 === 1;
    const isRowHollow = isEcho ? echoHollow : shouldAlternatingHollow;
    const rowStroke = Math.max(2, Math.round(style.fontSize * 0.024 * 10) / 10);

    return (
      <div
        key={`cas-${idx}`}
        style={{
          transform: tx !== 0 ? `translateX(${tx.toFixed(1)}%)` : undefined,
          ...(isRowHollow
            ? {
                color: 'transparent',
                WebkitTextFillColor: 'transparent',
                WebkitTextStroke: `${rowStroke}px ${baseColor}`,
              }
            : {}),
        }}
      >
        {renderFormattedText(lineText, style, theme)}
      </div>
    );
  });
}

const ForegroundArtOverlay: React.FC<{ doc: PosterDocument; theme: ColorTheme }> = ({
  doc,
  theme,
}) => {
  if (doc.templateId === 'generated') return null;
  const variant = getTemplateVariant(doc.templateId, doc.layoutVariantId);

  const { width: w, height: h } = doc;
  const isWide = w > h * 1.15;
  const s = isWide ? Math.min(w / 1600, h / 900) : Math.min(w / 1080, h / 1440);

  if (variant.decorationVariant === 'monolith-dots') {
    const r1 = (isWide ? 96 : 115) * s;
    const r2 = (isWide ? 64 : 78) * s;
    const r3 = (isWide ? 56 : 66) * s;
    return (
      <>
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 22, mixBlendMode: 'difference' }}
        >
          <circle cx={w * 0.64} cy={h * 0.30} r={r1} fill="#FFFFFF" />
          <circle cx={w * 0.30} cy={h * 0.46} r={r2} fill="#FFFFFF" />
        </svg>
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 23 }}
        >
          <circle cx={w * 0.78} cy={h * 0.56} r={r3} fill="none" stroke={theme.accent} strokeWidth={3.5 * s} opacity={0.85} />
          <circle cx={w * 0.78} cy={h * 0.56} r={r3 * 0.42} fill={theme.accent} opacity={0.32} />
        </svg>
      </>
    );
  }

  if (variant.decorationVariant !== 'echo-frosted') return null;

  return (
    <div
      className="absolute pointer-events-none overflow-hidden"
      style={{
        left: isWide ? `${Math.round(w * 0.34)}px` : `${Math.round(w * 0.33)}px`,
        top: 0,
        width: isWide ? `${Math.round(w * 0.32)}px` : `${Math.round(w * 0.34)}px`,
        height: `${h}px`,
        zIndex: 22,
        borderLeft: `1px solid ${theme.line}`,
        borderRight: `1px solid ${theme.line}`,
      }}
    >
      {/* 内层四边外扩 28px 承担 backdrop-filter，避免 SVG foreignObject 导出时出现边缘暗晕渗入 */}
      <div
        className="absolute pointer-events-none"
        style={{
          top: '-28px',
          bottom: '-28px',
          left: '-28px',
          right: '-28px',
          backdropFilter: 'blur(12px) saturate(135%)',
          WebkitBackdropFilter: 'blur(12px) saturate(135%)',
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.34) 50%, rgba(255,255,255,0.14) 100%)',
        }}
      />
    </div>
  );
};

const TextureLayerRenderer: React.FC<{
  doc: PosterDocument;
  theme: ColorTheme;
  cfg: TextureConfig;
}> = ({ doc, theme, cfg }) => {
  if (doc.texture === 'none') return null;

  const tint = cfg.tintColor && cfg.tintColor !== 'auto' ? cfg.tintColor : theme.accent;
  const lineTint = cfg.tintColor && cfg.tintColor !== 'auto' ? cfg.tintColor : theme.line;
  const sc = Math.max(0.5, Math.min(2.5, cfg.scale));
  const zIndex = cfg.layerPosition === 'under' ? 6 : 90;

  const commonStyle: React.CSSProperties = {
    opacity: doc.textureOpacity,
    mixBlendMode: cfg.blendMode,
    zIndex,
  };

  switch (doc.texture) {
    case 'paper-grain':
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: getPaperGrainCssUrl(),
            backgroundSize: `${Math.round(220 * sc)}px ${Math.round(220 * sc)}px`,
          }}
        />
      );
    case 'film-noise':
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: getFilmNoiseCssUrl(),
            backgroundSize: `${Math.round(180 * sc)}px ${Math.round(180 * sc)}px`,
          }}
        />
      );
    case 'risograph': {
      const step = Math.round(7 * sc);
      const deg = 18 + cfg.angle;
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `
              ${getFilmNoiseCssUrl()},
              radial-gradient(${tint}55 ${Math.max(1, 1.3 * sc)}px, transparent ${Math.max(1, 1.3 * sc)}px)
            `,
            backgroundSize: `${Math.round(160 * sc)}px ${Math.round(160 * sc)}px, ${step}px ${step}px`,
            transform: deg ? `rotate(${deg * 0.05}deg) scale(1.04)` : undefined,
          }}
        />
      );
    }
    case 'linen-fabric': {
      const gap = Math.round(8 * sc);
      const col = cfg.tintColor !== 'auto' ? `${cfg.tintColor}38` : 'rgba(128, 128, 128, 0.24)';
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `
              repeating-linear-gradient(0deg, ${col} 0px, ${col} 1px, transparent 1px, transparent ${gap}px),
              repeating-linear-gradient(90deg, ${col} 0px, ${col} 1px, transparent 1px, transparent ${gap}px)
            `,
          }}
        />
      );
    }
    case 'folded-paper': {
      const rot = cfg.angle;
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `
              linear-gradient(${90 + rot}deg, transparent 48.2%, rgba(0,0,0,0.22) 49.7%, rgba(255,255,255,0.45) 50.3%, transparent 52%),
              linear-gradient(${rot}deg, transparent 32%, rgba(0,0,0,0.16) 33.4%, rgba(255,255,255,0.35) 34.1%, transparent 36%),
              linear-gradient(${rot}deg, transparent 66%, rgba(0,0,0,0.16) 67.4%, rgba(255,255,255,0.35) 68.1%, transparent 70%),
              ${getPaperGrainCssUrl()}
            `,
            backgroundSize: '100% 100%, 100% 100%, 100% 100%, 240px 240px',
          }}
        />
      );
    }
    case 'dot-grid': {
      const gap = Math.round(24 * sc);
      const r = Math.max(1.2, 1.8 * sc);
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `radial-gradient(${lineTint} ${r}px, transparent ${r}px)`,
            backgroundSize: `${gap}px ${gap}px`,
          }}
        />
      );
    }
    case 'blueprint-grid': {
      const major = Math.round(84 * sc);
      const minor = Math.max(8, Math.round(major / 4));
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `
              linear-gradient(to right, ${lineTint} 1.4px, transparent 1.4px),
              linear-gradient(to bottom, ${lineTint} 1.4px, transparent 1.4px),
              linear-gradient(to right, ${lineTint} 0.6px, transparent 0.6px),
              linear-gradient(to bottom, ${lineTint} 0.6px, transparent 0.6px)
            `,
            backgroundSize: `${major}px ${major}px, ${major}px ${major}px, ${minor}px ${minor}px, ${minor}px ${minor}px`,
          }}
        />
      );
    }
    case 'halftone': {
      const size = Math.round(14 * sc);
      const dotR = Math.max(1.6, 2.8 * sc);
      const c = cfg.tintColor !== 'auto' ? cfg.tintColor : theme.primary;
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `
              radial-gradient(${c} ${dotR}px, transparent ${dotR}px),
              radial-gradient(${c} ${dotR}px, transparent ${dotR}px)
            `,
            backgroundSize: `${size}px ${size}px`,
            backgroundPosition: `0 0, ${size / 2}px ${size / 2}px`,
            transform: cfg.angle ? `rotate(${cfg.angle}deg) scale(1.35)` : undefined,
          }}
        />
      );
    }
    case 'scanlines': {
      const gap = Math.max(3, Math.round(6 * sc));
      const c = cfg.tintColor !== 'auto' ? `${cfg.tintColor}66` : 'rgba(0, 0, 0, 0.35)';
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `repeating-linear-gradient(${cfg.angle}deg, ${c} 0px, ${c} ${Math.max(1, Math.round(gap * 0.35))}px, transparent ${Math.max(1, Math.round(gap * 0.35))}px, transparent ${gap}px)`,
          }}
        />
      );
    }
    case 'mesh-gradient': {
      const rad = (cfg.angle * Math.PI) / 180;
      const x1 = Math.round(50 + Math.cos(rad - 2.3) * 34);
      const y1 = Math.round(50 + Math.sin(rad - 2.3) * 34);
      const x2 = Math.round(50 + Math.cos(rad + 0.8) * 34);
      const y2 = Math.round(50 + Math.sin(rad + 0.8) * 34);
      const span1 = Math.round(48 * Math.min(1.4, Math.max(0.65, sc)));
      const span2 = Math.round(54 * Math.min(1.4, Math.max(0.65, sc)));
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            background: `
              radial-gradient(circle at ${x1}% ${y1}%, ${tint}66 0%, transparent ${span1}%),
              radial-gradient(circle at ${x2}% ${y2}%, ${theme.primary}33 0%, transparent ${span2}%)
            `,
          }}
        />
      );
    }
    case 'custom': {
      if (!cfg.customImage) return null;
      return (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            ...commonStyle,
            backgroundImage: `url(${cfg.customImage})`,
            backgroundRepeat: cfg.customTile ? 'repeat' : 'no-repeat',
            backgroundPosition: 'center center',
            backgroundSize: cfg.customTile
              ? `${Math.round(360 * sc)}px auto`
              : 'cover',
          }}
        />
      );
    }
    default:
      return null;
  }
};

export const PosterCanvas: React.FC<PosterCanvasProps> = ({
  doc,
  editingBlockId,
  blockRefs,
}) => {
  const theme = resolveTheme(doc);
  const texConfig = resolveTextureConfig(doc);
  const bgRegion = doc.bgImage ? resolveBgImageRegion(doc) : null;
  const bgCfg = doc.bgImage ? resolveBgImageConfig(doc) : null;
  const bgFilterCss = bgCfg ? buildBgImageFilterCss(bgCfg, doc.bgImageBlur) : undefined;
  const bgTransformCss = bgCfg
    ? buildBgImageTransformCss(bgCfg, doc.bgImageBlur)
    : undefined;
  const bgOverlayStyle = bgCfg
    ? buildBgImageOverlayCss(
        bgCfg.overlayStyle,
        resolveThemeColorToken(bgCfg.overlayColor, theme),
        doc.bgImageDim
      )
    : null;
  const translucentBlocks = Boolean(doc.bgImage) && (doc.bgImageRegion ?? 'auto') === 'full';

  return (
    <div
      id="poster-export-root"
      style={{
        width: `${doc.width}px`,
        height: `${doc.height}px`,
        backgroundColor: theme.bg,
        isolation: 'isolate',
      }}
      className="relative overflow-hidden select-none"
    >
      {/* 自定义上传底图（按模板分割结构智能裁切并适配层级） */}
      {doc.bgImage && bgRegion && bgCfg && (
        <div
          className="absolute pointer-events-none overflow-hidden"
          style={{
            left: `${bgRegion.x}px`,
            top: `${bgRegion.y}px`,
            width: `${bgRegion.width}px`,
            height: `${bgRegion.height}px`,
            borderRadius: bgRegion.borderRadius ? `${bgRegion.borderRadius}px` : undefined,
            zIndex: bgRegion.placeAboveColorBlock ? 5 : 1,
            opacity: doc.bgImageOpacity ?? 1,
            mixBlendMode: bgCfg.blendMode,
          }}
        >
          <img
            src={doc.bgImage}
            alt="海报底图"
            style={{
              width: '100%',
              height: '100%',
              objectFit: bgCfg.fit,
              objectPosition: `${doc.bgImagePosX ?? 50}% ${doc.bgImagePosY ?? 50}%`,
              filter: bgFilterCss,
              transform: bgTransformCss,
              transformOrigin: 'center center',
            }}
          />
          {bgOverlayStyle && (
            <div className="absolute inset-0" style={bgOverlayStyle} />
          )}
        </div>
      )}

      {/* 材质位于背景层（仅衬背景，不压文字） */}
      {texConfig.layerPosition === 'under' && (
        <TextureLayerRenderer doc={doc} theme={theme} cfg={texConfig} />
      )}

      {/* 模板平面装饰线与框线（位于默认底图之上，保证分割块与边框清晰） */}
      {doc.showDecorations && (
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 4 }}>
          <TemplateDecorations
            doc={doc}
            theme={theme}
            translucentBlocks={translucentBlocks}
          />
        </div>
      )}

      {/* 所有可见文字块 */}
      {doc.blocks
        .filter((b) => b.visible)
        .map((block) => {
          const { layout, style } = resolveBlockProps(block, doc);
          const isEditing = editingBlockId === block.id;
          const textDecoration = computeTextDecorationStyles(style, theme);
          const effectCfg = resolveTextEffectConfig(style);
          const pathMode = effectCfg.textPathMode ?? 'none';
          const isSvgPathMode =
            pathMode === 'wave' || pathMode === 'arch' || pathMode === 'circle';
          const isCascadeMode = pathMode === 'cascade';
          const echoCount = Math.min(6, Math.max(0, Math.round(effectCfg.echoCount ?? 0)));
          const echoOffsetX = effectCfg.echoOffsetX ?? 0;
          const echoOffsetY = effectCfg.echoOffsetY ?? 36;
          const echoHollow = effectCfg.echoHollow ?? true;
          const isVertical = style.writingMode === 'vertical-rl';
          const verticalMaxH = isVertical
            ? layout.maxHeight ?? Math.max(160, doc.height - layout.y - 80)
            : undefined;

          const baseTextColor = resolveThemeColorToken(style.color, theme);
          const echoStrokeColor =
            effectCfg.strokeColor && effectCfg.strokeColor !== 'auto'
              ? resolveEffectTokenColor(effectCfg.strokeColor, style, theme)
              : effectCfg.extrudeColor && effectCfg.extrudeColor !== 'auto'
              ? resolveEffectTokenColor(effectCfg.extrudeColor, style, theme)
              : baseTextColor;

          return (
            <div
              key={block.id}
              ref={(el) => {
                if (blockRefs) blockRefs.current[block.id] = el;
              }}
              style={{
                position: 'absolute',
                left: `${layout.x}px`,
                top: `${layout.y}px`,
                width: isVertical ? 'auto' : `${layout.width}px`,
                height: isVertical && verticalMaxH ? `${verticalMaxH}px` : undefined,
                minHeight: isVertical ? '40px' : undefined,
                transform: layout.rotation ? `rotate(${layout.rotation}deg)` : undefined,
                transformOrigin: 'center center',
                zIndex: layout.zIndex,
                opacity: isEditing ? 0 : layout.opacity,
              }}
            >
              <div
                className="relative"
                style={{
                  maxHeight: isVertical ? '100%' : undefined,
                  height: isVertical ? '100%' : undefined,
                }}
              >
                {/* 多重回声叠影层 */}
                {echoCount > 0 &&
                  Array.from({ length: echoCount }).map((_, idx) => {
                    const step = echoCount - idx;
                    const layerOpacity = Math.max(0.12, 0.56 - (step - 1) * 0.1);
                    const shiftTransform = `translate(${echoOffsetX * step}px, ${
                      echoOffsetY * step
                    }px)`;

                    if (isSvgPathMode) {
                      return (
                        <div
                          key={`echo-${step}`}
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            left: 0,
                            top: 0,
                            width: '100%',
                            pointerEvents: 'none',
                            userSelect: 'none',
                            opacity: layerOpacity,
                            transform: shiftTransform,
                            zIndex: 0,
                          }}
                        >
                          <div
                            style={{
                              transform: textDecoration.mainStyle.transform,
                              transformOrigin: textDecoration.mainStyle.transformOrigin,
                            }}
                          >
                            <CreativeSvgPathText
                              blockId={block.id}
                              layerKey={`echo-${step}`}
                              content={block.content}
                              width={layout.width}
                              style={style}
                              theme={theme}
                              cfg={effectCfg}
                              isEcho
                            />
                          </div>
                        </div>
                      );
                    }

                    const echoMainStyle: React.CSSProperties = {
                      ...textDecoration.mainStyle,
                      backgroundImage: undefined,
                      WebkitBackgroundClip: undefined,
                      backgroundClip: undefined,
                      textShadow: undefined,
                      position: 'relative',
                      transform: textDecoration.mainStyle.transform
                        ? `${shiftTransform} ${textDecoration.mainStyle.transform}`
                        : shiftTransform,
                      ...(echoHollow
                        ? {
                            color: 'transparent',
                            WebkitTextFillColor: 'transparent',
                            WebkitTextStroke: `${Math.max(
                              1.8,
                              Math.round(style.fontSize * 0.02 * 10) / 10
                            )}px ${echoStrokeColor}`,
                          }
                        : {
                            color: echoStrokeColor,
                            WebkitTextFillColor: echoStrokeColor,
                          }),
                    };

                    return (
                      <div
                        key={`echo-${step}`}
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          width: '100%',
                          pointerEvents: 'none',
                          userSelect: 'none',
                          opacity: layerOpacity,
                          zIndex: 0,
                        }}
                      >
                        <div style={echoMainStyle}>
                          {isCascadeMode
                            ? renderCascadeBlockLines(
                                block.content,
                                style,
                                theme,
                                effectCfg,
                                true
                              )
                            : renderFormattedText(block.content, style, theme)}
                        </div>
                      </div>
                    );
                  })}

                {/* 主文字层（SVG 弯曲路径 / 阶梯爆炸 / 常规双层） */}
                {isSvgPathMode ? (
                  <div
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      mixBlendMode: style.blendMode,
                      transform: textDecoration.mainStyle.transform,
                      transformOrigin: textDecoration.mainStyle.transformOrigin,
                    }}
                  >
                    <CreativeSvgPathText
                      blockId={block.id}
                      layerKey="main"
                      content={block.content}
                      width={layout.width}
                      style={style}
                      theme={theme}
                      cfg={effectCfg}
                    />
                  </div>
                ) : (
                  <>
                    {textDecoration.shadowBackdropStyle && !isCascadeMode && (
                      <div
                        aria-hidden="true"
                        style={{
                          ...textDecoration.shadowBackdropStyle,
                          maxHeight: isVertical ? '100%' : undefined,
                        }}
                      >
                        {renderFormattedText(block.content, style, theme)}
                      </div>
                    )}
                    <div
                      style={{
                        ...textDecoration.mainStyle,
                        position: 'relative',
                        zIndex: 1,
                        maxHeight: isVertical ? '100%' : undefined,
                      }}
                    >
                      {isCascadeMode
                        ? renderCascadeBlockLines(block.content, style, theme, effectCfg)
                        : renderFormattedText(block.content, style, theme)}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}

      {/* 光学媒介叠加层（如真实磨砂玻璃劈裂光带，z=22 居中劈裂背景巨字并让位前景微字） */}
      {doc.showDecorations && <ForegroundArtOverlay doc={doc} theme={theme} />}

      {/* 材质位于前景层（覆盖在文字之上呈现印刷融合感） */}
      {texConfig.layerPosition === 'over' && (
        <TextureLayerRenderer doc={doc} theme={theme} cfg={texConfig} />
      )}

      {/* 独立复合细颗粒噪点层 */}
      {texConfig.grainOverlay > 0 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: getFilmNoiseCssUrl(),
            backgroundSize: '180px 180px',
            opacity: texConfig.grainOverlay,
            mixBlendMode: 'soft-light',
            zIndex: 92,
          }}
        />
      )}

      {/* 独立电影感四角暗角层 */}
      {texConfig.vignette > 0 && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse at center, transparent 42%, rgba(0, 0, 0, ${texConfig.vignette}) 100%)`,
            zIndex: 94,
          }}
        />
      )}
    </div>
  );
};
