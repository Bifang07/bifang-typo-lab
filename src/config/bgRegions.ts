import { BgImageCustomRect, BgImageRegion, PosterDocument } from '../types/poster';
import { getTemplateVariant } from './templates';

export interface ResolvedBgRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  borderRadius: number;
  /** true 时底图放在 zIndex: 5（纯色分割块上方、材质与文字下方），否则放在 zIndex: 1（分割块/线框下方） */
  placeAboveColorBlock: boolean;
  /** 是否属于存在显式分割/画框结构的模板 */
  hasSplitZone: boolean;
  /** 当前生效区域的中文描述 */
  activeLabel: string;
  /** auto 按钮对应的具体区域名 */
  autoLabel: string;
  /** accent-zone 按钮对应的具体区域名 */
  altLabel: string;
}

interface ZonePair {
  hasSplitZone: boolean;
  autoLabel: string;
  altLabel: string;
  autoBox: {
    x: number;
    y: number;
    width: number;
    height: number;
    borderRadius: number;
    placeAboveColorBlock: boolean;
  };
  altBox: {
    x: number;
    y: number;
    width: number;
    height: number;
    borderRadius: number;
    placeAboveColorBlock: boolean;
  };
}

function resolveTemplateZonePair(doc: PosterDocument): ZonePair {
  const { width: w, height: h } = doc;
  const isWide = w > h * 1.15;
  const s = isWide ? Math.min(w / 1600, h / 900) : Math.min(w / 1080, h / 1440);

  if (doc.templateId === 'generated' && doc.generatedTemplate) {
    const decos = doc.generatedTemplate.decorations;
    const frameDeco = decos.find((d) => d.type === 'frame');
    if (frameDeco && frameDeco.type === 'frame') {
      const t = Math.round(Math.min(w, h) * frameDeco.thickness);
      return {
        hasSplitZone: true,
        autoLabel: '画框内区',
        altLabel: '下半区',
        autoBox: {
          x: t,
          y: t,
          width: Math.max(40, w - t * 2),
          height: Math.max(40, h - t * 2),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: t,
          y: Math.round(h * 0.5),
          width: Math.max(40, w - t * 2),
          height: Math.max(40, h - Math.round(h * 0.5) - t),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
      };
    }

    const splitRect = decos.find(
      (d) =>
        d.type === 'rect' &&
        (d.opacity ?? 1) >= 0.65 &&
        d.w * d.h >= 0.2 &&
        d.w * d.h <= 0.68
    );

    if (splitRect && splitRect.type === 'rect') {
      const rx = Math.round(splitRect.x * w);
      const ry = Math.round(splitRect.y * h);
      const rw = Math.round(splitRect.w * w);
      const rh = Math.round(splitRect.h * h);

      // 下半实色块 -> 默认填上半留白，反选嵌下半色块
      if (splitRect.y >= 0.35 && splitRect.w >= 0.8) {
        return {
          hasSplitZone: true,
          autoLabel: '留白主区',
          altLabel: '实色块内',
          autoBox: {
            x: 0,
            y: 0,
            width: w,
            height: Math.max(40, ry),
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
          altBox: {
            x: rx,
            y: ry,
            width: rw,
            height: rh,
            borderRadius: splitRect.rx ? Math.round(splitRect.rx * s) : 0,
            placeAboveColorBlock: true,
          },
        };
      }

      // 上半实色块 -> 默认填下半留白，反选嵌上半色块
      if (splitRect.y <= 0.15 && splitRect.h <= 0.65 && splitRect.w >= 0.8) {
        const bottomStart = ry + rh;
        return {
          hasSplitZone: true,
          autoLabel: '留白主区',
          altLabel: '实色块内',
          autoBox: {
            x: 0,
            y: bottomStart,
            width: w,
            height: Math.max(40, h - bottomStart),
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
          altBox: {
            x: rx,
            y: ry,
            width: rw,
            height: rh,
            borderRadius: splitRect.rx ? Math.round(splitRect.rx * s) : 0,
            placeAboveColorBlock: true,
          },
        };
      }

      // 左半实色块 -> 默认填右半留白，反选嵌左半色块
      if (splitRect.x <= 0.15 && splitRect.w <= 0.65 && splitRect.h >= 0.7) {
        const rightStart = rx + rw;
        return {
          hasSplitZone: true,
          autoLabel: '右侧留白',
          altLabel: '左侧色块',
          autoBox: {
            x: rightStart,
            y: 0,
            width: Math.max(40, w - rightStart),
            height: h,
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
          altBox: {
            x: rx,
            y: ry,
            width: rw,
            height: rh,
            borderRadius: splitRect.rx ? Math.round(splitRect.rx * s) : 0,
            placeAboveColorBlock: true,
          },
        };
      }

      // 右半实色块 -> 默认填左半留白，反选嵌右半色块
      if (splitRect.x >= 0.35 && splitRect.h >= 0.7) {
        return {
          hasSplitZone: true,
          autoLabel: '左侧留白',
          altLabel: '右侧色块',
          autoBox: {
            x: 0,
            y: 0,
            width: Math.max(40, rx),
            height: h,
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
          altBox: {
            x: rx,
            y: ry,
            width: rw,
            height: rh,
            borderRadius: splitRect.rx ? Math.round(splitRect.rx * s) : 0,
            placeAboveColorBlock: true,
          },
        };
      }
    }
  }

  const variant = getTemplateVariant(doc.templateId, doc.layoutVariantId);

  switch (variant.decorationVariant) {
    case 'matte-split': {
      if (isWide) {
        const splitX = Math.round(w * 0.5);
        return {
          hasSplitZone: true,
          autoLabel: '左半留白区',
          altLabel: '右半色块区',
          autoBox: {
            x: 0,
            y: 0,
            width: splitX,
            height: h,
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
          altBox: {
            x: splitX,
            y: 0,
            width: w - splitX,
            height: h,
            borderRadius: 0,
            placeAboveColorBlock: true,
          },
        };
      }
      const splitY = Math.round(h * 0.5);
      return {
        hasSplitZone: true,
        autoLabel: '上半留白区',
        altLabel: '下半色块区',
        autoBox: {
          x: 0,
          y: 0,
          width: w,
          height: splitY,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: 0,
          y: splitY,
          width: w,
          height: h - splitY,
          borderRadius: 0,
          placeAboveColorBlock: true,
        },
      };
    }

    case 'matte-window': {
      const frame = Math.round(Math.min(w, h) * 0.088);
      const innerW = Math.max(40, w - frame * 2);
      const innerH = Math.max(40, h - frame * 2);
      const upperH = Math.max(40, Math.round(h * 0.48) - frame);
      return {
        hasSplitZone: true,
        autoLabel: '中央画窗',
        altLabel: '画窗上半区',
        autoBox: {
          x: frame,
          y: frame,
          width: innerW,
          height: innerH,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: frame,
          y: frame,
          width: innerW,
          height: upperH,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
      };
    }

    case 'cyber-spec': {
      const m = Math.round(Math.min(w, h) * 0.058);
      const uw = w - m * 2;
      if (isWide) {
        return {
          hasSplitZone: true,
          autoLabel: '左上视觉窗',
          altLabel: '全画布底层',
          autoBox: {
            x: m,
            y: m,
            width: Math.round(uw * 0.54),
            height: Math.round(h * 0.24),
            borderRadius: Math.round(18 * s),
            placeAboveColorBlock: true,
          },
          altBox: {
            x: 0,
            y: 0,
            width: w,
            height: h,
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
        };
      }
      const winH = Math.max(40, Math.round(h * 0.265 - m));
      const lowerY = Math.round(h * 0.28);
      return {
        hasSplitZone: true,
        autoLabel: '顶部圆角窗',
        altLabel: '下方内容区',
        autoBox: {
          x: m,
          y: m,
          width: uw,
          height: winH,
          borderRadius: Math.round(22 * s),
          placeAboveColorBlock: true,
        },
        altBox: {
          x: 0,
          y: lowerY,
          width: w,
          height: h - lowerY,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
      };
    }

    case 'cyber-split': {
      const m = Math.round(Math.min(w, h) * 0.058);
      const uw = w - m * 2;
      if (isWide) {
        const podX = Math.round(w * 0.62);
        const podY = Math.round(h * 0.52);
        return {
          hasSplitZone: true,
          autoLabel: '主视觉留白区',
          altLabel: '右下仪表舱',
          autoBox: {
            x: 0,
            y: 0,
            width: Math.round(w * 0.60),
            height: h,
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
          altBox: {
            x: podX,
            y: podY,
            width: Math.max(40, w - m - podX),
            height: Math.max(40, h - m - podY),
            borderRadius: Math.round(18 * s),
            placeAboveColorBlock: true,
          },
        };
      }
      const podY = Math.round(h * 0.56);
      const podW = Math.round(uw * 0.42);
      return {
        hasSplitZone: true,
        autoLabel: '上半主视区',
        altLabel: '左下仪表舱',
        autoBox: {
          x: m,
          y: m,
          width: uw,
          height: Math.max(40, Math.round(h * 0.50) - m),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: m,
          y: podY,
          width: podW,
          height: Math.max(40, h - m - podY),
          borderRadius: Math.round(20 * s),
          placeAboveColorBlock: true,
        },
      };
    }

    case 'matte-cinema': {
      const sideTrack = Math.round(78 * s);
      const topBar = Math.round(68 * s);
      const bottomBar = Math.round(78 * s);
      const innerW = Math.max(40, w - sideTrack * 2);
      const innerH = Math.max(40, h - topBar - bottomBar);
      return {
        hasSplitZone: true,
        autoLabel: '35mm宽银幕内',
        altLabel: '画幅下半区',
        autoBox: {
          x: sideTrack,
          y: topBar,
          width: innerW,
          height: innerH,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: sideTrack,
          y: Math.round(topBar + innerH * 0.45),
          width: innerW,
          height: Math.max(40, Math.round(innerH * 0.55)),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
      };
    }

    case 'cyber-right': {
      const m = Math.round(Math.min(w, h) * 0.058);
      const podX = Math.round(w * 0.36);
      const podW = Math.max(40, w - m - podX);
      if (isWide) {
        return {
          hasSplitZone: true,
          autoLabel: '左侧留白区',
          altLabel: '右上机能舱',
          autoBox: {
            x: 0,
            y: 0,
            width: podX,
            height: h,
            borderRadius: 0,
            placeAboveColorBlock: false,
          },
          altBox: {
            x: podX,
            y: m,
            width: podW,
            height: Math.max(40, h - m * 2),
            borderRadius: Math.round(22 * s),
            placeAboveColorBlock: true,
          },
        };
      }
      return {
        hasSplitZone: true,
        autoLabel: '左侧/下半留白区',
        altLabel: '右上机能舱',
        autoBox: {
          x: 0,
          y: Math.round(h * 0.56),
          width: w,
          height: Math.max(40, h - Math.round(h * 0.56)),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: podX,
          y: m,
          width: podW,
          height: Math.max(40, Math.round(h * 0.48)),
          borderRadius: Math.round(22 * s),
          placeAboveColorBlock: true,
        },
      };
    }

    case 'matte-right': {
      const splitX = Math.round(w * 0.40);
      return {
        hasSplitZone: true,
        autoLabel: '左翼浅底区',
        altLabel: '右翼暗幕内',
        autoBox: {
          x: 0,
          y: 0,
          width: splitX,
          height: h,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: splitX,
          y: 0,
          width: Math.max(40, w - splitX),
          height: h,
          borderRadius: 0,
          placeAboveColorBlock: true,
        },
      };
    }

    case 'monolith-right': {
      const splitX = Math.round(w * 0.38);
      return {
        hasSplitZone: true,
        autoLabel: '左侧工业区',
        altLabel: '右侧巨碑壁',
        autoBox: {
          x: 0,
          y: 0,
          width: splitX,
          height: h,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: splitX,
          y: 0,
          width: Math.max(40, w - splitX),
          height: h,
          borderRadius: 0,
          placeAboveColorBlock: true,
        },
      };
    }

    case 'arch-perimeter': {
      return {
        hasSplitZone: true,
        autoLabel: '建筑画框内',
        altLabel: '画框上半区',
        autoBox: {
          x: Math.round(w * 0.13),
          y: Math.round(h * 0.14),
          width: Math.round(w * 0.74),
          height: Math.round(h * 0.72),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: Math.round(w * 0.13),
          y: Math.round(h * 0.14),
          width: Math.round(w * 0.74),
          height: Math.round(h * 0.27),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
      };
    }

    default:
      return {
        hasSplitZone: false,
        autoLabel: '全画布',
        altLabel: '下半 50%',
        autoBox: {
          x: 0,
          y: 0,
          width: w,
          height: h,
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
        altBox: {
          x: 0,
          y: Math.round(h * 0.5),
          width: w,
          height: h - Math.round(h * 0.5),
          borderRadius: 0,
          placeAboveColorBlock: false,
        },
      };
  }
}

function clampNum(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

/**
 * 解析当前底图应当渲染的画布裁切矩形与层级关系
 */
export function resolveBgImageRegion(doc: PosterDocument): ResolvedBgRegion {
  const { width: w, height: h } = doc;
  const isWide = w > h * 1.15;
  const region: BgImageRegion = doc.bgImageRegion ?? 'auto';
  const pair = resolveTemplateZonePair(doc);
  const variant =
    doc.templateId !== 'generated'
      ? getTemplateVariant(doc.templateId, doc.layoutVariantId)
      : null;

  if (region === 'custom') {
    const rect = doc.bgImageCustomRect ?? {
      x: 10,
      y: 10,
      width: 80,
      height: 80,
      borderRadius: 0,
      aboveDecorations: false,
    };
    const pctW = clampNum(rect.width, 10, 100);
    const pctH = clampNum(rect.height, 10, 100);
    const pctX = clampNum(rect.x, 0, 100 - pctW);
    const pctY = clampNum(rect.y, 0, 100 - pctH);
    return {
      x: Math.round((w * pctX) / 100),
      y: Math.round((h * pctY) / 100),
      width: Math.max(40, Math.round((w * pctW) / 100)),
      height: Math.max(40, Math.round((h * pctH) / 100)),
      borderRadius: Math.max(0, Math.round(rect.borderRadius ?? 0)),
      placeAboveColorBlock: Boolean(rect.aboveDecorations),
      hasSplitZone: pair.hasSplitZone,
      activeLabel: `自由 ${Math.round(pctW)}%×${Math.round(pctH)}%`,
      autoLabel: pair.autoLabel,
      altLabel: pair.altLabel,
    };
  }

  if (region === 'auto') {
    return {
      ...pair.autoBox,
      hasSplitZone: pair.hasSplitZone,
      activeLabel: pair.autoLabel,
      autoLabel: pair.autoLabel,
      altLabel: pair.altLabel,
    };
  }

  if (region === 'accent-zone') {
    return {
      ...pair.altBox,
      hasSplitZone: pair.hasSplitZone,
      activeLabel: pair.altLabel,
      autoLabel: pair.autoLabel,
      altLabel: pair.altLabel,
    };
  }

  if (region === 'full') {
    return {
      x: 0,
      y: 0,
      width: w,
      height: h,
      borderRadius: 0,
      placeAboveColorBlock: false,
      hasSplitZone: pair.hasSplitZone,
      activeLabel: '全画布（半透保留分割）',
      autoLabel: pair.autoLabel,
      altLabel: pair.altLabel,
    };
  }

  const isMatteSplit = variant?.decorationVariant === 'matte-split';
  const splitY = Math.round(h * 0.5);
  const splitX = Math.round(w * 0.5);

  switch (region) {
    case 'top':
      return {
        x: 0,
        y: 0,
        width: w,
        height: splitY,
        borderRadius: 0,
        placeAboveColorBlock: variant?.decorationVariant === 'cyber-spec',
        hasSplitZone: pair.hasSplitZone,
        activeLabel: '上半 50%',
        autoLabel: pair.autoLabel,
        altLabel: pair.altLabel,
      };
    case 'bottom':
      return {
        x: 0,
        y: splitY,
        width: w,
        height: h - splitY,
        borderRadius: 0,
        placeAboveColorBlock: isMatteSplit && !isWide,
        hasSplitZone: pair.hasSplitZone,
        activeLabel: '下半 50%',
        autoLabel: pair.autoLabel,
        altLabel: pair.altLabel,
      };
    case 'left':
      return {
        x: 0,
        y: 0,
        width: splitX,
        height: h,
        borderRadius: 0,
        placeAboveColorBlock: variant?.decorationVariant === 'cyber-split',
        hasSplitZone: pair.hasSplitZone,
        activeLabel: '左半 50%',
        autoLabel: pair.autoLabel,
        altLabel: pair.altLabel,
      };
    case 'right':
      return {
        x: splitX,
        y: 0,
        width: w - splitX,
        height: h,
        borderRadius: 0,
        placeAboveColorBlock: isMatteSplit && isWide,
        hasSplitZone: pair.hasSplitZone,
        activeLabel: '右半 50%',
        autoLabel: pair.autoLabel,
        altLabel: pair.altLabel,
      };
    case 'inset': {
      const pad = Math.round(Math.min(w, h) * 0.07);
      return {
        x: pad,
        y: pad,
        width: Math.max(40, w - pad * 2),
        height: Math.max(40, h - pad * 2),
        borderRadius: 0,
        placeAboveColorBlock: false,
        hasSplitZone: pair.hasSplitZone,
        activeLabel: '留白画框',
        autoLabel: pair.autoLabel,
        altLabel: pair.altLabel,
      };
    }
    default:
      return {
        ...pair.autoBox,
        hasSplitZone: pair.hasSplitZone,
        activeLabel: pair.autoLabel,
        autoLabel: pair.autoLabel,
        altLabel: pair.altLabel,
      };
  }
}

/**
 * 将当前底图所在的像素区域统一解析为百分比矩形，便于从任何预设无缝切换到自由调整
 */
export function resolveCurrentBgRectPercent(doc: PosterDocument): BgImageCustomRect {
  if (doc.bgImageRegion === 'custom' && doc.bgImageCustomRect) {
    const width = round1(clampNum(doc.bgImageCustomRect.width, 10, 100));
    const height = round1(clampNum(doc.bgImageCustomRect.height, 10, 100));
    const x = round1(clampNum(doc.bgImageCustomRect.x, 0, 100 - width));
    const y = round1(clampNum(doc.bgImageCustomRect.y, 0, 100 - height));
    return {
      x,
      y,
      width,
      height,
      borderRadius: Math.max(0, Math.round(doc.bgImageCustomRect.borderRadius ?? 0)),
      aboveDecorations: Boolean(doc.bgImageCustomRect.aboveDecorations),
    };
  }
  const pxRect = resolveBgImageRegion(doc);
  const w = Math.max(1, doc.width);
  const h = Math.max(1, doc.height);
  const width = round1(clampNum((pxRect.width / w) * 100, 10, 100));
  const height = round1(clampNum((pxRect.height / h) * 100, 10, 100));
  const x = round1(clampNum((pxRect.x / w) * 100, 0, 100 - width));
  const y = round1(clampNum((pxRect.y / h) * 100, 0, 100 - height));
  return {
    x,
    y,
    width,
    height,
    borderRadius: Math.max(0, Math.round(pxRect.borderRadius ?? 0)),
    aboveDecorations: pxRect.placeAboveColorBlock,
  };
}
