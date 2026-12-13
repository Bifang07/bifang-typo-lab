import { CANVAS_PRESETS } from '../config/canvasPresets';
import {
  BackgroundTexture,
  GeneratedDecoration,
  GeneratedSlotRule,
  GeneratedTemplate,
  HighlightStyle,
  SemanticSlot,
  TextAlign,
  TextStyleProps,
  WritingMode,
} from '../types/poster';

export interface ExtractedPalette {
  bg: string;
  primary: string;
  secondary: string;
  accent: string;
  line: string;
}

export interface VisionAIConfig {
  baseUrl: string;
  model: string;
  apiKey: string;
  replaceText: boolean;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface DetectedRegion {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  energy: number;
  meanLum: number;
  bgLum: number;
  align: TextAlign;
  isVertical: boolean;
}

function clamp255(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function rgbToHex({ r, g, b }: RGB): string {
  const toHex = (v: number) => clamp255(v).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

function colorDist(a: RGB, b: RGB): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function relativeLuminance({ r, g, b }: RGB): number {
  const linear = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(a: RGB, b: RGB): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function rgbSaturation({ r, g, b }: RGB): number {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  if (max === min) return 0;
  const l = (max + min) / 2;
  const d = max - min;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}

function mixRgb(a: RGB, b: RGB, ratio: number): RGB {
  return {
    r: a.r * (1 - ratio) + b.r * ratio,
    g: a.g * (1 - ratio) + b.g * ratio,
    b: a.b * (1 - ratio) + b.b * ratio,
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('无法读取参考图片'));
    img.src = src;
  });
}

function createThumbnail(img: HTMLImageElement, maxSide = 180): string {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const w = Math.max(24, Math.round(natW * scale));
  const h = Math.max(24, Math.round(natH * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.72);
}

function matchCanvasSize(w: number, h: number): {
  matchedPresetId: string;
  targetWidth: number;
  targetHeight: number;
  ratioLabel: string;
} {
  const aspect = w / Math.max(1, h);
  let bestPreset = CANVAS_PRESETS[0];
  let bestDiff = Infinity;

  for (const preset of CANVAS_PRESETS) {
    const pAspect = preset.width / preset.height;
    const diff = Math.abs(aspect - pAspect) / pAspect;
    if (diff < bestDiff) {
      bestDiff = diff;
      bestPreset = preset;
    }
  }

  if (bestDiff <= 0.12) {
    return {
      matchedPresetId: bestPreset.id,
      targetWidth: bestPreset.width,
      targetHeight: bestPreset.height,
      ratioLabel: `${bestPreset.name} (${bestPreset.ratioLabel})`,
    };
  }

  if (aspect >= 1) {
    const targetHeight = 1080;
    const targetWidth = Math.min(2400, Math.max(1080, Math.round(1080 * aspect)));
    return {
      matchedPresetId: 'custom',
      targetWidth,
      targetHeight,
      ratioLabel: `自定义横版 ${targetWidth}×${targetHeight}`,
    };
  }
  const targetWidth = 1080;
  const targetHeight = Math.min(2400, Math.max(1080, Math.round(1080 / aspect)));
  return {
    matchedPresetId: 'custom',
    targetWidth,
    targetHeight,
    ratioLabel: `自定义竖版 ${targetWidth}×${targetHeight}`,
  };
}

/**
 * XY-Cut 递归版面切分：根据前景能量图把画布划分为独立视觉区域
 */
function xyCutRegions(
  energy: Float32Array,
  lum: Float32Array,
  aw: number,
  ah: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  depth: number
): Array<{ x0: number; y0: number; x1: number; y1: number; energy: number }> {
  const w = x1 - x0;
  const h = y1 - y0;
  if (w < 12 || h < 12) return [];

  let tx0 = x1;
  let ty0 = y1;
  let tx1 = x0;
  let ty1 = y0;
  let sumE = 0;

  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const e = energy[y * aw + x];
      if (e > 0.14) {
        if (x < tx0) tx0 = x;
        if (x > tx1) tx1 = x;
        if (y < ty0) ty0 = y;
        if (y > ty1) ty1 = y;
        sumE += e;
      }
    }
  }

  if (sumE < 6 || tx1 <= tx0 + 3 || ty1 <= ty0 + 3) return [];
  tx1 = Math.min(x1, tx1 + 1);
  ty1 = Math.min(y1, ty1 + 1);

  if (depth >= 4) {
    return [{ x0: tx0, y0: ty0, x1: tx1, y1: ty1, energy: sumE }];
  }

  const rw = tx1 - tx0;
  const rh = ty1 - ty0;

  const rowProj = new Float32Array(rh);
  const colProj = new Float32Array(rw);

  for (let y = ty0; y < ty1; y++) {
    let rSum = 0;
    for (let x = tx0; x < tx1; x++) {
      const e = energy[y * aw + x];
      rSum += e;
      colProj[x - tx0] += e;
    }
    rowProj[y - ty0] = rSum / Math.max(1, rw);
  }
  for (let x = 0; x < rw; x++) {
    colProj[x] /= Math.max(1, rh);
  }

  const findBestValley = (proj: Float32Array, minLen: number) => {
    const len = proj.length;
    if (len < minLen * 2 + 4) return null;
    let bestStart = -1;
    let bestEnd = -1;
    let bestWidth = 0;

    let inValley = false;
    let vStart = 0;
    const thresh = 0.085;
    for (let i = minLen; i < len - minLen; i++) {
      if (proj[i] < thresh) {
        if (!inValley) {
          inValley = true;
          vStart = i;
        }
      } else if (inValley) {
        inValley = false;
        const vw = i - vStart;
        if (vw > bestWidth) {
          bestWidth = vw;
          bestStart = vStart;
          bestEnd = i;
        }
      }
    }
    if (inValley) {
      const vw = len - minLen - vStart;
      if (vw > bestWidth) {
        bestWidth = vw;
        bestStart = vStart;
        bestEnd = len - minLen;
      }
    }
    if (bestWidth >= 3) {
      return { splitAt: Math.round((bestStart + bestEnd) / 2), width: bestWidth };
    }
    return null;
  };

  const hCut = findBestValley(rowProj, Math.max(8, Math.round(ah * 0.045)));
  const vCut = findBestValley(colProj, Math.max(8, Math.round(aw * 0.055)));

  if (hCut && (!vCut || hCut.width >= vCut.width * 0.9)) {
    const splitY = ty0 + hCut.splitAt;
    const topParts = xyCutRegions(energy, lum, aw, ah, tx0, ty0, tx1, splitY, depth + 1);
    const botParts = xyCutRegions(energy, lum, aw, ah, tx0, splitY, tx1, ty1, depth + 1);
    const merged = [...topParts, ...botParts];
    if (merged.length > 0) return merged;
  }

  if (vCut) {
    const splitX = tx0 + vCut.splitAt;
    const leftParts = xyCutRegions(energy, lum, aw, ah, tx0, ty0, splitX, ty1, depth + 1);
    const rightParts = xyCutRegions(energy, lum, aw, ah, splitX, ty0, tx1, ty1, depth + 1);
    const merged = [...leftParts, ...rightParts];
    if (merged.length > 0) return merged;
  }

  return [{ x0: tx0, y0: ty0, x1: tx1, y1: ty1, energy: sumE }];
}

function makeDefaultStyle(overrides: Partial<Omit<TextStyleProps, 'fontSize'>> = {}): Omit<TextStyleProps, 'fontSize'> {
  return {
    zhFontId: 'noto-sans-sc',
    latinFontId: 'space-grotesk',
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

/**
 * 确定性防重叠 + 防越界规范化器：
 * 确保动态生成模板中 6 个语义槽位在默认文案长度下 0 重叠、0 越界。
 */
function enforceNonOverlappingSlots(
  slots: Record<SemanticSlot, GeneratedSlotRule>,
  targetW: number,
  targetH: number,
  safeMinX: number,
  safeMaxX: number,
  safeMinY: number,
  safeMaxY: number
): Partial<Record<SemanticSlot, GeneratedSlotRule>> {
  const s = targetW > targetH * 1.15
    ? Math.min(targetW / 1600, targetH / 900)
    : Math.min(targetW / 1080, targetH / 1440);

  const estLinesMap: Record<SemanticSlot, number> = {
    kicker: 1,
    accent: 1,
    title: 3,
    subtitle: 2,
    body: 4,
    meta: 2,
    custom: 1,
  };

  const ordered: SemanticSlot[] = ['kicker', 'accent', 'title', 'subtitle', 'body', 'meta'];

  for (const slot of ordered) {
    const rule = slots[slot];
    rule.wPct = Math.max(0.14, Math.min(safeMaxX - safeMinX, rule.wPct));
    rule.xPct = Math.max(safeMinX, Math.min(safeMaxX - rule.wPct, rule.xPct));
    rule.yPct = Math.max(safeMinY, Math.min(safeMaxY - 0.05, rule.yPct));
    if (rule.style.writingMode === 'vertical-rl') {
      rule.maxHeightPct = Math.max(0.18, Math.min(safeMaxY - rule.yPct, rule.maxHeightPct ?? 0.42));
    }
  }

  const getBox = (slot: SemanticSlot) => {
    const r = slots[slot];
    const isVert = r.style.writingMode === 'vertical-rl';
    const pxFont = Math.max(12, r.fontSizeRatio * s);
    const estLines = estLinesMap[slot];
    const hPx = isVert
      ? (r.maxHeightPct ?? 0.4) * targetH
      : estLines * pxFont * r.style.lineHeight + r.style.paddingY * 2 + 8;
    const wPx = isVert ? Math.min(r.wPct * targetW, pxFont * 2.6 + 24) : r.wPct * targetW;
    return {
      x: r.xPct * targetW,
      y: r.yPct * targetH,
      w: wPx,
      h: hPx,
    };
  };

  const sortedByY = [...ordered].sort((a, b) => slots[a].yPct - slots[b].yPct);
  const gapPx = 22 * s;

  for (let i = 0; i < sortedByY.length; i++) {
    const curSlot = sortedByY[i];
    const curRule = slots[curSlot];
    const curBox = getBox(curSlot);

    for (let j = 0; j < i; j++) {
      const prevSlot = sortedByY[j];
      const prevBox = getBox(prevSlot);

      const xOverlap =
        curBox.x < prevBox.x + prevBox.w + 8 && curBox.x + curBox.w + 8 > prevBox.x;
      const yOverlap =
        curBox.y < prevBox.y + prevBox.h + gapPx && curBox.y + curBox.h + gapPx > prevBox.y;

      if (xOverlap && yOverlap) {
        const pushedY = (prevBox.y + prevBox.h + gapPx) / targetH;
        curRule.yPct = pushedY;
        curBox.y = curRule.yPct * targetH;
      }
    }
  }

  let maxBottomPx = 0;
  for (const slot of ordered) {
    const b = getBox(slot);
    if (b.y + b.h > maxBottomPx) maxBottomPx = b.y + b.h;
  }
  const safeBottomPx = safeMaxY * targetH;
  if (maxBottomPx > safeBottomPx) {
    const safeTopPx = safeMinY * targetH;
    const compressRatio = Math.max(
      0.66,
      (safeBottomPx - safeTopPx) / Math.max(1, maxBottomPx - safeTopPx)
    );
    for (const slot of ordered) {
      const r = slots[slot];
      r.yPct = clamp01(safeMinY + (r.yPct - safeMinY) * compressRatio);
      if (slot === 'title' || slot === 'accent') {
        r.fontSizeRatio = Math.max(24, Math.round(r.fontSizeRatio * compressRatio));
      } else {
        r.fontSizeRatio = Math.max(14, Math.round(r.fontSizeRatio * Math.max(0.84, compressRatio)));
      }
      if (r.maxHeightPct) {
        r.maxHeightPct = Math.max(0.16, r.maxHeightPct * compressRatio);
      }
    }
  }

  return slots;
}

/**
 * 纯前端动态模板生成引擎：
 * 直接解析上传参考图的构图区块、几何装饰与色板，动态构建一套全新 GeneratedTemplate。
 */
export async function generateTemplateFromImage(
  imageDataUrl: string,
  variantSeed = 0
): Promise<GeneratedTemplate> {
  const img = await loadImage(imageDataUrl);
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const thumbnail = createThumbnail(img, 180);

  const maxSide = 160;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const aw = Math.max(40, Math.round(natW * scale));
  const ah = Math.max(40, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = aw;
  canvas.height = ah;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('浏览器不支持 Canvas 2D 分析');
  ctx.drawImage(img, 0, 0, aw, ah);
  const imgData = ctx.getImageData(0, 0, aw, ah).data;

  const getPixel = (x: number, y: number): RGB => {
    const idx = (y * aw + x) * 4;
    return { r: imgData[idx], g: imgData[idx + 1], b: imgData[idx + 2] };
  };

  // 1. 颜色桶聚类与区域平均色统计
  const buckets = new Map<string, { count: number; sumR: number; sumG: number; sumB: number }>();
  const borderBuckets = new Map<string, { count: number; sumR: number; sumG: number; sumB: number }>();

  let borderSum: RGB = { r: 0, g: 0, b: 0 };
  let borderCnt = 0;
  let centerSum: RGB = { r: 0, g: 0, b: 0 };
  let centerCnt = 0;
  let topSum: RGB = { r: 0, g: 0, b: 0 };
  let topCnt = 0;
  let botSum: RGB = { r: 0, g: 0, b: 0 };
  let botCnt = 0;
  let leftSum: RGB = { r: 0, g: 0, b: 0 };
  let leftCnt = 0;
  let rightSum: RGB = { r: 0, g: 0, b: 0 };
  let rightCnt = 0;

  const bx = Math.max(2, Math.round(aw * 0.065));
  const by = Math.max(2, Math.round(ah * 0.065));
  const lumArr = new Float32Array(aw * ah);

  for (let y = 0; y < ah; y++) {
    for (let x = 0; x < aw; x++) {
      const p = getPixel(x, y);
      lumArr[y * aw + x] = (0.299 * p.r + 0.587 * p.g + 0.114 * p.b) / 255;

      const key = `${p.r >> 4}-${p.g >> 4}-${p.b >> 4}`;
      const bkt = buckets.get(key) ?? { count: 0, sumR: 0, sumG: 0, sumB: 0 };
      bkt.count++;
      bkt.sumR += p.r;
      bkt.sumG += p.g;
      bkt.sumB += p.b;
      buckets.set(key, bkt);

      const isBorder = x < bx || x >= aw - bx || y < by || y >= ah - by;
      if (isBorder) {
        borderCnt++;
        borderSum.r += p.r;
        borderSum.g += p.g;
        borderSum.b += p.b;
        const bb = borderBuckets.get(key) ?? { count: 0, sumR: 0, sumG: 0, sumB: 0 };
        bb.count++;
        bb.sumR += p.r;
        bb.sumG += p.g;
        bb.sumB += p.b;
        borderBuckets.set(key, bb);
      } else {
        centerCnt++;
        centerSum.r += p.r;
        centerSum.g += p.g;
        centerSum.b += p.b;
      }

      if (y < ah * 0.45) {
        topCnt++;
        topSum.r += p.r;
        topSum.g += p.g;
        topSum.b += p.b;
      } else if (y > ah * 0.55) {
        botCnt++;
        botSum.r += p.r;
        botSum.g += p.g;
        botSum.b += p.b;
      }
      if (x < aw * 0.45) {
        leftCnt++;
        leftSum.r += p.r;
        leftSum.g += p.g;
        leftSum.b += p.b;
      } else if (x > aw * 0.55) {
        rightCnt++;
        rightSum.r += p.r;
        rightSum.g += p.g;
        rightSum.b += p.b;
      }
    }
  }

  const clusters = Array.from(buckets.values())
    .map((b) => ({
      count: b.count,
      rgb: {
        r: Math.round(b.sumR / b.count),
        g: Math.round(b.sumG / b.count),
        b: Math.round(b.sumB / b.count),
      },
    }))
    .sort((a, b) => b.count - a.count);

  const borderClusters = Array.from(borderBuckets.values())
    .map((b) => ({
      count: b.count,
      rgb: {
        r: Math.round(b.sumR / b.count),
        g: Math.round(b.sumG / b.count),
        b: Math.round(b.sumB / b.count),
      },
    }))
    .sort((a, b) => b.count - a.count);

  const avgBorder: RGB = {
    r: borderSum.r / Math.max(1, borderCnt),
    g: borderSum.g / Math.max(1, borderCnt),
    b: borderSum.b / Math.max(1, borderCnt),
  };
  const avgCenter: RGB = {
    r: centerSum.r / Math.max(1, centerCnt),
    g: centerSum.g / Math.max(1, centerCnt),
    b: centerSum.b / Math.max(1, centerCnt),
  };
  const avgTop: RGB = {
    r: topSum.r / Math.max(1, topCnt),
    g: topSum.g / Math.max(1, topCnt),
    b: topSum.b / Math.max(1, topCnt),
  };
  const avgBot: RGB = {
    r: botSum.r / Math.max(1, botCnt),
    g: botSum.g / Math.max(1, botCnt),
    b: botSum.b / Math.max(1, botCnt),
  };
  const avgLeft: RGB = {
    r: leftSum.r / Math.max(1, leftCnt),
    g: leftSum.g / Math.max(1, leftCnt),
    b: leftSum.b / Math.max(1, leftCnt),
  };
  const avgRight: RGB = {
    r: rightSum.r / Math.max(1, rightCnt),
    g: rightSum.g / Math.max(1, rightCnt),
    b: rightSum.b / Math.max(1, rightCnt),
  };

  const borderLum = relativeLuminance(avgBorder);
  const centerLum = relativeLuminance(avgCenter);
  const hasMatteFrame =
    colorDist(avgBorder, avgCenter) > 78 && Math.abs(borderLum - centerLum) > 0.28 && borderLum < 0.25;
  const hasHorizSplit = !hasMatteFrame && colorDist(avgTop, avgBot) > 72;
  const hasVertSplit = !hasMatteFrame && !hasHorizSplit && colorDist(avgLeft, avgRight) > 72;

  const bgRgb: RGB = hasMatteFrame
    ? clusters.find((c) => colorDist(c.rgb, avgBorder) > 60)?.rgb ?? clusters[0].rgb
    : hasHorizSplit
    ? avgTop
    : borderClusters[0]?.rgb ?? clusters[0].rgb;

  let primaryRgb: RGB =
    clusters
      .slice(0, 24)
      .sort((a, b) => contrastRatio(b.rgb, bgRgb) - contrastRatio(a.rgb, bgRgb))[0]?.rgb ??
    (relativeLuminance(bgRgb) > 0.45 ? { r: 20, g: 20, b: 19 } : { r: 244, g: 242, b: 236 });

  if (contrastRatio(primaryRgb, bgRgb) < 4.5) {
    primaryRgb =
      relativeLuminance(bgRgb) > 0.45 ? { r: 20, g: 20, b: 19 } : { r: 244, g: 242, b: 236 };
  }

  const accentCandidate = clusters
    .slice(0, 40)
    .filter((c) => colorDist(c.rgb, bgRgb) > 55 && colorDist(c.rgb, primaryRgb) > 45)
    .sort((a, b) => rgbSaturation(b.rgb) - rgbSaturation(a.rgb))[0];
  const accentRgb: RGB = accentCandidate
    ? accentCandidate.rgb
    : relativeLuminance(bgRgb) > 0.45
    ? { r: 217, g: 56, b: 30 }
    : { r: 224, g: 255, b: 79 };

  const secondaryRgb = mixRgb(primaryRgb, bgRgb, 0.36);
  const palette = {
    bg: rgbToHex(bgRgb),
    primary: rgbToHex(primaryRgb),
    secondary: rgbToHex(secondaryRgb),
    accent: rgbToHex(accentRgb),
    line:
      relativeLuminance(bgRgb) > 0.45
        ? 'rgba(20, 20, 19, 0.22)'
        : 'rgba(244, 242, 236, 0.24)',
  };

  // 2. 构建装饰元素集合（宽画框 / 对切色块 / 贯通分割线）
  const decorations: GeneratedDecoration[] = [];
  const featuresSummary: string[] = [];
  const sizeInfo = matchCanvasSize(natW, natH);
  featuresSummary.push(sizeInfo.ratioLabel);

  if (hasMatteFrame) {
    decorations.push({ type: 'frame', thickness: 0.082, color: 'theme:primary' });
    featuresSummary.push('提取宽画框');
  } else if (hasHorizSplit) {
    decorations.push({ type: 'rect', x: 0, y: 0.5, w: 1, h: 0.5, fill: 'theme:primary' });
    featuresSummary.push('提取上下撞色切分');
  } else if (hasVertSplit) {
    decorations.push({ type: 'rect', x: 0.5, y: 0, w: 0.5, h: 1, fill: 'theme:primary' });
    featuresSummary.push('提取左右分栏切分');
  }

  // 扫描贯通水平细线（最多 2 条）
  const detectedHLines: number[] = [];
  if (!hasHorizSplit) {
    for (let y = Math.round(ah * 0.11); y < Math.round(ah * 0.9); y++) {
      let edgeHits = 0;
      for (let x = Math.round(aw * 0.12); x < Math.round(aw * 0.88); x++) {
        const diff = Math.abs(lumArr[y * aw + x] - lumArr[(y - 1) * aw + x]);
        const diffNext = Math.abs(lumArr[y * aw + x] - lumArr[(y + 1) * aw + x]);
        if (diff > 0.14 && diffNext > 0.1) edgeHits++;
      }
      if (edgeHits > aw * 0.52) {
        const yPct = y / ah;
        if (!detectedHLines.some((ly) => Math.abs(ly - yPct) < 0.12)) {
          detectedHLines.push(yPct);
        }
      }
    }
  }
  const marginX = hasMatteFrame ? 0.115 : 0.068;
  detectedHLines.slice(0, 2).forEach((yPct) => {
    decorations.push({
      type: 'line',
      x1: marginX,
      y1: Number(yPct.toFixed(3)),
      x2: 1 - marginX,
      y2: Number(yPct.toFixed(3)),
      stroke: 'theme:line',
      strokeWidth: 1.4,
    });
  });
  if (detectedHLines.length > 0) {
    featuresSummary.push(`提取 ${Math.min(2, detectedHLines.length)} 条分割线`);
  }

  // 3. 计算前景显著能量图用于 XY-Cut 区块切分
  const energy = new Float32Array(aw * ah);
  let horizGrad = 0;
  let vertGrad = 0;
  let highFreq = 0;

  for (let y = 1; y < ah - 1; y++) {
    for (let x = 1; x < aw - 1; x++) {
      const idx = y * aw + x;
      const dx = Math.abs(lumArr[idx + 1] - lumArr[idx - 1]);
      const dy = Math.abs(lumArr[idx + aw] - lumArr[idx - aw]);
      const grad = dx + dy;
      const pix = getPixel(x, y);
      const localBg = hasHorizSplit && y >= ah * 0.5 ? avgBot : hasVertSplit && x >= aw * 0.5 ? avgRight : bgRgb;
      const dist = colorDist(pix, localBg) / 255;

      const e = grad * 1.4 + dist * 0.55;
      energy[idx] = e;
      if (grad > 0.18) {
        horizGrad += dx;
        vertGrad += dy;
      } else if (grad > 0.04) {
        highFreq++;
      }
    }
  }

  const safeMinX = hasMatteFrame ? 0.12 : 0.068;
  const safeMaxX = 1 - safeMinX;
  const safeMinY = hasMatteFrame ? 0.12 : 0.064;
  const safeMaxY = 1 - safeMinY;

  const rawBoxes = xyCutRegions(
    energy,
    lumArr,
    aw,
    ah,
    Math.round(aw * safeMinX),
    Math.round(ah * safeMinY),
    Math.round(aw * safeMaxX),
    Math.round(ah * safeMaxY),
    0
  );

  const regions: DetectedRegion[] = rawBoxes
    .map((b) => {
      const rw = b.x1 - b.x0;
      const rh = b.y1 - b.y0;
      const xPct0 = b.x0 / aw;
      const xPct1 = b.x1 / aw;
      const centerX = (xPct0 + xPct1) / 2;
      const align: TextAlign =
        Math.abs(centerX - 0.5) < 0.09 && rw / aw < 0.85
          ? 'center'
          : xPct0 > 0.42
          ? 'right'
          : 'left';
      const isVertical = rh > rw * 2.15 && rw / aw < 0.28;
      return {
        x0: xPct0,
        y0: b.y0 / ah,
        x1: xPct1,
        y1: b.y1 / ah,
        energy: b.energy,
        meanLum: 0.5,
        bgLum: relativeLuminance(bgRgb),
        align,
        isVertical,
      };
    })
    .filter((r) => (r.x1 - r.x0) * (r.y1 - r.y0) > 0.004);

  featuresSummary.push(`切分 ${regions.length} 个视觉区块`);

  const verticalBias = horizGrad / Math.max(0.01, vertGrad) > 1.3;
  const isSerifMood =
    (variantSeed % 3 === 1) ||
    (!verticalBias && rgbSaturation(bgRgb) < 0.28 && variantSeed % 3 !== 2);
  const zhFont = isSerifMood ? 'noto-serif-sc' : 'noto-sans-sc';
  const latinFont =
    variantSeed % 3 === 2
      ? 'syne'
      : isSerifMood
      ? 'playfair-display'
      : 'space-grotesk';
  const hlStyles: HighlightStyle[] = ['marker', 'outline-pill', 'pill', 'underline'];
  const titleHighlight = hlStyles[variantSeed % hlStyles.length];

  // 4. 将检测到的真实区块映射到 6 个语义槽位，缺失槽位自动分配安全留白
  const sortedByArea = [...regions].sort(
    (a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0)
  );
  const titleRegion = sortedByArea[0];
  const remaining = regions.filter((r) => r !== titleRegion).sort((a, b) => a.y0 - b.y0);

  const kickerRegion = remaining.find((r) => r.y0 < 0.25);
  const metaRegion = [...remaining].reverse().find((r) => r.y0 > 0.72 && r !== kickerRegion);
  const midPool = remaining.filter((r) => r !== kickerRegion && r !== metaRegion);
  const subtitleRegion = midPool[0];
  const bodyRegion = midPool[1];
  const accentRegion = midPool[2] ?? remaining.find((r) => r !== kickerRegion && r !== metaRegion && r !== subtitleRegion && r !== bodyRegion);

  const colorForPos = (yPct: number, xPct: number, fallback: string) => {
    if (hasHorizSplit && yPct >= 0.49) return 'theme:bg';
    if (hasVertSplit && xPct >= 0.49) return 'theme:bg';
    return fallback;
  };

  const titleX = titleRegion ? titleRegion.x0 : safeMinX;
  const titleY = titleRegion ? Math.min(0.46, Math.max(safeMinY + 0.07, titleRegion.y0)) : 0.17;
  const titleW = titleRegion ? Math.max(0.46, titleRegion.x1 - titleRegion.x0) : safeMaxX - safeMinX;
  const titleAlign = titleRegion ? titleRegion.align : 'left';
  const titleVert: WritingMode =
    titleRegion?.isVertical || (verticalBias && variantSeed % 2 === 1)
      ? 'vertical-rl'
      : 'horizontal-tb';

  const slots: Record<SemanticSlot, GeneratedSlotRule> = {
    kicker: {
      xPct: kickerRegion ? kickerRegion.x0 : safeMinX,
      yPct: kickerRegion ? kickerRegion.y0 : safeMinY,
      wPct: kickerRegion ? Math.max(0.28, kickerRegion.x1 - kickerRegion.x0) : 0.52,
      rotation: 0,
      zIndex: 14,
      opacity: 1,
      fontSizeRatio: 19,
      style: makeDefaultStyle({
        zhFontId: zhFont,
        latinFontId: 'jetbrains-mono',
        fontWeight: 600,
        letterSpacing: 0.14,
        uppercase: true,
        align: kickerRegion ? kickerRegion.align : 'left',
        color: colorForPos(kickerRegion ? kickerRegion.y0 : safeMinY, safeMinX, 'theme:accent'),
      }),
    },
    accent: {
      xPct: accentRegion ? accentRegion.x0 : safeMaxX - 0.28,
      yPct: accentRegion ? accentRegion.y0 : safeMinY,
      wPct: accentRegion ? Math.max(0.2, accentRegion.x1 - accentRegion.x0) : 0.28,
      rotation: 0,
      zIndex: 13,
      opacity: 1,
      fontSizeRatio: accentRegion && accentRegion.y0 > 0.3 ? 58 : 42,
      style: makeDefaultStyle({
        zhFontId: zhFont,
        latinFontId: 'jetbrains-mono',
        fontWeight: 700,
        lineHeight: 1,
        align: accentRegion ? accentRegion.align : 'right',
        color: colorForPos(accentRegion ? accentRegion.y0 : safeMinY, safeMaxX - 0.28, 'theme:primary'),
      }),
    },
    title: {
      xPct: titleX,
      yPct: titleY,
      wPct: titleVert === 'vertical-rl' ? 0.28 : titleW,
      maxHeightPct: titleVert === 'vertical-rl' ? 0.45 : undefined,
      rotation: 0,
      zIndex: 20,
      opacity: 1,
      fontSizeRatio: titleVert === 'vertical-rl' ? 74 : Math.round(86 + Math.min(24, titleW * 26)),
      style: makeDefaultStyle({
        zhFontId: zhFont,
        latinFontId: latinFont,
        fontWeight: isSerifMood ? 700 : 900,
        lineHeight: isSerifMood ? 1.2 : 1.08,
        letterSpacing: isSerifMood ? 0.03 : -0.02,
        align: titleAlign,
        writingMode: titleVert,
        tateChuYoko: titleVert === 'vertical-rl',
        highlightStyle: titleHighlight,
        color: colorForPos(titleY, titleX, 'theme:primary'),
      }),
    },
    subtitle: {
      xPct: subtitleRegion ? subtitleRegion.x0 : titleAlign === 'center' ? safeMinX + 0.08 : safeMinX,
      yPct: subtitleRegion ? subtitleRegion.y0 : Math.min(0.66, titleY + 0.34),
      wPct: subtitleRegion ? Math.max(0.36, subtitleRegion.x1 - subtitleRegion.x0) : 0.72,
      rotation: 0,
      zIndex: 16,
      opacity: 1,
      fontSizeRatio: 26,
      style: makeDefaultStyle({
        zhFontId: zhFont,
        latinFontId: latinFont,
        fontWeight: 600,
        lineHeight: 1.48,
        align: subtitleRegion ? subtitleRegion.align : titleAlign,
        borderStyle: detectedHLines.length === 0 ? 'left-bar' : 'none',
        paddingX: detectedHLines.length === 0 ? 16 : 0,
        paddingY: detectedHLines.length === 0 ? 4 : 0,
        color: colorForPos(subtitleRegion ? subtitleRegion.y0 : 0.56, safeMinX, 'theme:primary'),
      }),
    },
    body: {
      xPct: bodyRegion ? bodyRegion.x0 : titleAlign === 'center' ? safeMinX + 0.1 : safeMinX,
      yPct: bodyRegion ? bodyRegion.y0 : 0.7,
      wPct: bodyRegion ? Math.max(0.38, bodyRegion.x1 - bodyRegion.x0) : 0.64,
      rotation: 0,
      zIndex: 15,
      opacity: 1,
      fontSizeRatio: 20,
      style: makeDefaultStyle({
        zhFontId: zhFont,
        latinFontId: 'inter',
        fontWeight: 400,
        lineHeight: 1.72,
        align: bodyRegion ? bodyRegion.align : titleAlign,
        highlightStyle: 'underline',
        color: colorForPos(bodyRegion ? bodyRegion.y0 : 0.7, safeMinX, 'theme:secondary'),
      }),
    },
    meta: {
      xPct: metaRegion ? metaRegion.x0 : safeMinX,
      yPct: metaRegion ? metaRegion.y0 : safeMaxY - 0.06,
      wPct: metaRegion ? Math.max(0.35, metaRegion.x1 - metaRegion.x0) : safeMaxX - safeMinX,
      rotation: 0,
      zIndex: 14,
      opacity: 1,
      fontSizeRatio: 16,
      style: makeDefaultStyle({
        zhFontId: zhFont,
        latinFontId: 'jetbrains-mono',
        fontWeight: 500,
        lineHeight: 1.5,
        letterSpacing: 0.1,
        align: metaRegion ? metaRegion.align : titleAlign === 'center' ? 'center' : 'right',
        color: colorForPos(metaRegion ? metaRegion.y0 : safeMaxY - 0.06, safeMinX, 'theme:secondary'),
      }),
    },
    custom: {
      xPct: 0.15,
      yPct: 0.45,
      wPct: 0.5,
      rotation: 0,
      zIndex: 25,
      opacity: 1,
      fontSizeRatio: 26,
      style: makeDefaultStyle({ zhFontId: zhFont }),
    },
  };

  const normalizedSlots = enforceNonOverlappingSlots(
    slots,
    sizeInfo.targetWidth,
    sizeInfo.targetHeight,
    safeMinX,
    safeMaxX,
    safeMinY,
    safeMaxY
  );

  const textureRatio = highFreq / Math.max(1, aw * ah);
  const suggestedTexture: BackgroundTexture =
    textureRatio > 0.24
      ? 'paper-grain'
      : textureRatio > 0.14
      ? 'film-noise'
      : relativeLuminance(bgRgb) < 0.25
      ? 'mesh-gradient'
      : 'none';

  return {
    id: `gen-${Date.now()}-${variantSeed}`,
    name: `参考模板 ${new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`,
    createdAt: Date.now(),
    source: 'local-cv',
    thumbnail,
    aspectWidth: sizeInfo.targetWidth,
    aspectHeight: sizeInfo.targetHeight,
    matchedPresetId: sizeInfo.matchedPresetId,
    palette,
    texture: suggestedTexture,
    textureOpacity: suggestedTexture === 'none' ? 0.25 : 0.34,
    featuresSummary,
    decorations,
    slots: normalizedSlots,
  };
}

function prepareVisionImageDataUrl(img: HTMLImageElement, maxSide = 1024): string {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const scale = Math.min(1, maxSide / Math.max(natW, natH));
  const w = Math.max(32, Math.round(natW * scale));
  const h = Math.max(32, Math.round(natH * scale));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return img.src;
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL('image/jpeg', 0.84);
}

function resolveChatCompletionsUrl(rawBaseUrl: string): string {
  const cleaned = rawBaseUrl.trim().replace(/\/+$/, '');
  if (!cleaned) return 'https://api.openai.com/v1/chat/completions';
  if (cleaned.endsWith('/chat/completions')) return cleaned;
  try {
    const parsed = new URL(cleaned);
    if (!parsed.pathname || parsed.pathname === '/') {
      return `${cleaned}/v1/chat/completions`;
    }
  } catch {
    // ignore URL parse error, fallback to appending
  }
  return `${cleaned}/chat/completions`;
}

function stripModelReasoningArtifacts(raw: string): string {
  let text = raw.replace(/^\uFEFF/, '');
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, '');
  const danglingCloseIdx = text.search(/<\/think>/i);
  if (danglingCloseIdx !== -1) {
    text = text.slice(danglingCloseIdx + '</think>'.length);
  }
  text = text.replace(/<\|begin_of_box\|>|<\|end_of_box\|>/gi, '');
  return text.trim();
}

function extractBalancedJsonObjects(text: string): string[] {
  const results: string[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === '}') {
      if (depth > 0) {
        depth--;
        if (depth === 0 && start !== -1) {
          results.push(text.slice(start, i + 1));
          start = -1;
        }
      }
    }
  }

  return results;
}

function nextNonWhitespaceIndex(str: string, from: number): number {
  for (let i = from; i < str.length; i++) {
    if (!/\s/.test(str[i])) return i;
  }
  return -1;
}

function repairJsonSyntax(input: string): string {
  let out = '';
  let inString = false;
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];

    if (!inString) {
      if (ch === '/' && input[i + 1] === '/') {
        const nl = input.indexOf('\n', i + 2);
        if (nl === -1) break;
        i = nl - 1;
        continue;
      }
      if (ch === '/' && input[i + 1] === '*') {
        const end = input.indexOf('*/', i + 2);
        if (end === -1) break;
        i = end + 1;
        continue;
      }
      if (ch === '"') {
        inString = true;
      }
      out += ch;
      continue;
    }

    if (escaped) {
      out += ch;
      escaped = false;
      continue;
    }

    if (ch === '\\') {
      out += ch;
      escaped = true;
      continue;
    }

    if (ch === '\r') {
      if (input[i + 1] === '\n') i++;
      out += '\\n';
      continue;
    }

    if (ch === '\n') {
      out += '\\n';
      continue;
    }

    if (ch === '\t') {
      out += '\\t';
      continue;
    }

    if (ch === '"') {
      const nextIdx = nextNonWhitespaceIndex(input, i + 1);
      if (nextIdx === -1) {
        inString = false;
        out += '"';
        continue;
      }

      const nextChar = input[nextIdx];
      if (nextChar === ':' || nextChar === '}' || nextChar === ']') {
        inString = false;
        out += '"';
        continue;
      }

      if (nextChar === ',') {
        const afterCommaIdx = nextNonWhitespaceIndex(input, nextIdx + 1);
        if (
          afterCommaIdx === -1 ||
          /^["{\[\-0-9tfn}\]]$/.test(input[afterCommaIdx])
        ) {
          inString = false;
          out += '"';
          continue;
        }
      }

      out += '\\"';
      continue;
    }

    out += ch;
  }

  return out.replace(/,\s*([}\]])/g, '$1');
}

function closeTruncatedJson(input: string): string {
  let out = input.trimEnd();
  const stack: string[] = [];
  let inString = false;
  let escaped = false;

  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      stack.push('}');
    } else if (ch === '[') {
      stack.push(']');
    } else if (ch === '}' || ch === ']') {
      if (stack.length > 0 && stack[stack.length - 1] === ch) {
        stack.pop();
      }
    }
  }

  if (inString) {
    if (escaped) {
      out = out.slice(0, -1);
    }
    out += '"';
  }

  out = out.replace(/,\s*"(?:[^"\\]|\\.)*"\s*:\s*$/, '');
  out = out.replace(/:\s*$/, ': null');
  out = out.replace(/,\s*$/, '');

  while (stack.length > 0) {
    out += stack.pop();
  }

  return out;
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

/**
 * 从视觉大模型的原始文本回复中容错提取并解析模板 JSON
 */
export function extractAndParseVisionJson(rawContent: string): Record<string, unknown> {
  const cleaned = stripModelReasoningArtifacts(rawContent);

  if (!cleaned.includes('{')) {
    const lower = cleaned.toLowerCase();
    if (
      /无法.*图|不支持.*图|只能处理文本|纯文本|cannot.*image|don't support image|unable to view|text-only|vision/i.test(
        lower
      )
    ) {
      throw new Error(
        '当前模型不支持图片识别（Vision），请改用多模态视觉模型（如 glm-4v-flash / qwen-vl-max / gemini-2.5-flash / gpt-4o-mini）。'
      );
    }
    const snippet = cleaned.slice(0, 140);
    throw new Error(
      snippet ? `模型未返回 JSON，原始回复：${snippet}` : '模型返回内容为空，请检查模型名称与多模态权限'
    );
  }

  const candidates: string[] = [];
  const seen = new Set<string>();
  const addCandidate = (s: string) => {
    const trimmed = s.trim();
    if (trimmed && trimmed.includes('{') && !seen.has(trimmed)) {
      seen.add(trimmed);
      candidates.push(trimmed);
    }
  };

  // 1. 优先采集 fenced code blocks（倒序优先最后一个块）
  const codeBlockMatches = [...cleaned.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)];
  for (let i = codeBlockMatches.length - 1; i >= 0; i--) {
    addCandidate(codeBlockMatches[i][1]);
  }
  const unclosedFenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*)$/i);
  if (unclosedFenceMatch) {
    addCandidate(unclosedFenceMatch[1]);
  }

  // 2. 提取平衡的顶层 { ... } 对象（优先包含 slots/palette，其次按长度降序）
  const balancedObjects = extractBalancedJsonObjects(cleaned).sort((a, b) => {
    const aHasSchema = /"(?:slots|palette)"/.test(a) ? 1 : 0;
    const bHasSchema = /"(?:slots|palette)"/.test(b) ? 1 : 0;
    if (aHasSchema !== bHasSchema) return bHasSchema - aHasSchema;
    return b.length - a.length;
  });
  for (const obj of balancedObjects) {
    addCandidate(obj);
  }

  // 3. 兜底子串（应对首尾噪声或末尾截断无闭合括号）
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    addCandidate(cleaned.slice(firstBrace, lastBrace + 1));
  }
  if (firstBrace !== -1) {
    addCandidate(cleaned.slice(firstBrace));
  }

  let fallbackObj: Record<string, unknown> | null = null;
  let lastError = '格式不符合 JSON 规范';

  for (const candidate of candidates) {
    const repaired = repairJsonSyntax(candidate);
    const attempts = [candidate, repaired, closeTruncatedJson(repaired)];
    for (const attempt of attempts) {
      try {
        const parsed = JSON.parse(attempt) as unknown;
        if (isPlainRecord(parsed)) {
          if ('slots' in parsed || 'palette' in parsed || 'decorations' in parsed) {
            return parsed;
          }
          if (!fallbackObj) {
            fallbackObj = parsed;
          }
          break;
        }
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
      }
    }
  }

  if (fallbackObj) {
    return fallbackObj;
  }

  throw new Error(`模型返回的 JSON 解析失败（${lastError}），请重试或切换视觉模型`);
}

/**
 * 可选：使用视觉大模型直接分析参考图并合成标准化 GeneratedTemplate
 */
export async function generateTemplateWithVisionAI(
  imageDataUrl: string,
  config: VisionAIConfig
): Promise<{
  template: GeneratedTemplate;
  ocrContents?: Partial<Record<SemanticSlot, string>>;
}> {
  if (!config.apiKey.trim()) {
    throw new Error('请先填写视觉模型 API Key');
  }

  const img = await loadImage(imageDataUrl);
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  const sizeInfo = matchCanvasSize(natW, natH);
  const thumbnail = createThumbnail(img, 180);
  const payloadImageUrl = prepareVisionImageDataUrl(img, 1024);

  const endpoint = resolveChatCompletionsUrl(config.baseUrl);
  const systemPrompt = `你是一位平面排版工程师。请把用户提供的参考海报抽象为可复用的排版模板规则（所有坐标和宽高用 0~1 的小数比例表示），仅返回合法 JSON，不要附带任何解释文字。
严格遵守标准 JSON 语法：字符串内部的引号请改用中文引号“”或转义为 \\"，字符串内不得包含真实换行符，不得出现尾逗号、注释或任何 Markdown 之外的解释文字。
JSON 结构如下：
{
  "name": "简短中文模板名",
  "palette": { "bg": "#HEX", "primary": "#HEX", "secondary": "#HEX", "accent": "#HEX" },
  "decorations": [
    { "type": "line", "x1": 0.07, "y1": 0.5, "x2": 0.93, "y2": 0.5, "stroke": "theme:line" },
    { "type": "rect", "x": 0, "y": 0.5, "w": 1, "h": 0.5, "fill": "theme:primary" }
  ],
  "slots": {
    "kicker": { "xPct": 0.07, "yPct": 0.06, "wPct": 0.5, "fontSizeRatio": 20, "align": "left", "writingMode": "horizontal-tb", "color": "theme:accent", "content": "可选OCR" },
    "title": { "xPct": 0.07, "yPct": 0.16, "wPct": 0.86, "fontSizeRatio": 96, "align": "left", "writingMode": "horizontal-tb", "color": "theme:primary", "content": "可选OCR" },
    "subtitle": { "xPct": 0.07, "yPct": 0.52, "wPct": 0.72, "fontSizeRatio": 26, "align": "left", "writingMode": "horizontal-tb", "color": "theme:primary" },
    "body": { "xPct": 0.07, "yPct": 0.68, "wPct": 0.6, "fontSizeRatio": 20, "align": "left", "writingMode": "horizontal-tb", "color": "theme:secondary" },
    "meta": { "xPct": 0.07, "yPct": 0.88, "wPct": 0.86, "fontSizeRatio": 16, "align": "right", "writingMode": "horizontal-tb", "color": "theme:secondary" },
    "accent": { "xPct": 0.65, "yPct": 0.06, "wPct": 0.28, "fontSizeRatio": 42, "align": "right", "writingMode": "horizontal-tb", "color": "theme:primary" }
  }
}`;

  const requestPayload = {
    model: config.model.trim() || 'gpt-4o-mini',
    temperature: 0.2,
    max_tokens: 4096,
    messages: [
      { role: 'system', content: systemPrompt },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: '请解析这张海报，提取归一化模板 slots、decorations 和 palette JSON。',
          },
          { type: 'image_url', image_url: { url: payloadImageUrl } },
        ],
      },
    ],
  };

  let response: Response;
  try {
    response = await fetch('/api/vision-proxy', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        endpoint,
        apiKey: config.apiKey.trim(),
        payload: requestPayload,
      }),
    });

    if (response.status === 404 || response.status === 405) {
      response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.apiKey.trim()}`,
        },
        body: JSON.stringify(requestPayload),
      });
    }
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    if (/Failed to fetch|NetworkError|fetch/i.test(rawMsg)) {
      throw new Error(
        `网络请求被拦截或连接失败（常见原因：目标 API 不允许浏览器跨域 CORS 或代理未生效）。请确认页面运行在本地开发服务中并刷新重试；目标地址：${endpoint}`
      );
    }
    throw err;
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`视觉 API 请求失败 (${response.status}): ${errText.slice(0, 200) || response.statusText}`);
  }

  const data = (await response.json()) as {
    error?: { message?: string; code?: string };
    choices?: Array<{
      message?: {
        content?: string | Array<{ type?: string; text?: string }>;
      };
    }>;
  };

  if (data.error?.message) {
    throw new Error(`API 返回错误：${data.error.message}`);
  }

  const msgContent = data.choices?.[0]?.message?.content;
  const rawContent =
    typeof msgContent === 'string'
      ? msgContent
      : Array.isArray(msgContent)
      ? msgContent.map((part) => part.text ?? '').join('\n')
      : '';

  let parsedRaw: Record<string, unknown>;
  try {
    parsedRaw = extractAndParseVisionJson(rawContent);
  } catch (err) {
    console.warn('[VisionAI raw output]', rawContent);
    throw err;
  }

  const parsed = parsedRaw as {
    name?: string;
    palette?: Partial<{ bg: string; primary: string; secondary: string; accent: string }>;
    decorations?: GeneratedDecoration[];
    slots?: Partial<
      Record<
        SemanticSlot,
        {
          xPct?: number;
          yPct?: number;
          wPct?: number;
          fontSizeRatio?: number;
          align?: TextAlign;
          writingMode?: WritingMode;
          color?: string;
          content?: string;
        }
      >
    >;
  };

  const bg = parsed.palette?.bg || '#F3F1EC';
  const primary = parsed.palette?.primary || '#141413';
  const secondary = parsed.palette?.secondary || '#595854';
  const accent = parsed.palette?.accent || '#D9381E';

  const ocrContents: Partial<Record<SemanticSlot, string>> = {};
  const slotList: SemanticSlot[] = ['kicker', 'accent', 'title', 'subtitle', 'body', 'meta'];
  const builtSlots = {} as Record<SemanticSlot, GeneratedSlotRule>;

  slotList.forEach((slot, idx) => {
    const src = parsed.slots?.[slot];
    if (src?.content) ocrContents[slot] = src.content;
    const isVert = src?.writingMode === 'vertical-rl';
    builtSlots[slot] = {
      xPct: clamp01(src?.xPct ?? 0.07),
      yPct: clamp01(src?.yPct ?? 0.08 + idx * 0.14),
      wPct: Math.max(0.15, Math.min(0.9, src?.wPct ?? 0.65)),
      maxHeightPct: isVert ? 0.44 : undefined,
      rotation: 0,
      zIndex: slot === 'title' ? 20 : 14,
      opacity: 1,
      fontSizeRatio: Math.max(
        14,
        Math.min(180, Number(src?.fontSizeRatio ?? (slot === 'title' ? 92 : 24)))
      ),
      style: makeDefaultStyle({
        align: src?.align || 'left',
        writingMode: isVert ? 'vertical-rl' : 'horizontal-tb',
        tateChuYoko: isVert,
        color: src?.color || 'theme:primary',
      }),
    };
  });
  builtSlots.custom = {
    xPct: 0.15,
    yPct: 0.45,
    wPct: 0.5,
    rotation: 0,
    zIndex: 25,
    opacity: 1,
    fontSizeRatio: 26,
    style: makeDefaultStyle(),
  };

  const safeSlots = enforceNonOverlappingSlots(
    builtSlots,
    sizeInfo.targetWidth,
    sizeInfo.targetHeight,
    0.06,
    0.94,
    0.06,
    0.94
  );

  const template: GeneratedTemplate = {
    id: `gen-ai-${Date.now()}`,
    name: parsed.name || 'AI 复刻模板',
    createdAt: Date.now(),
    source: 'vision-ai',
    thumbnail,
    aspectWidth: sizeInfo.targetWidth,
    aspectHeight: sizeInfo.targetHeight,
    matchedPresetId: sizeInfo.matchedPresetId,
    palette: {
      bg,
      primary,
      secondary,
      accent,
      line: 'rgba(128, 128, 128, 0.24)',
    },
    texture: 'none',
    textureOpacity: 0.25,
    featuresSummary: [sizeInfo.ratioLabel, 'AI 视觉建模'],
    decorations: Array.isArray(parsed.decorations) ? parsed.decorations : [],
    slots: safeSlots,
  };

  return { template, ocrContents };
}
