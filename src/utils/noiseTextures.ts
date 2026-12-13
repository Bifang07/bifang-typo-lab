/**
 * 确定性离屏位图噪点纹理生成器
 * 用真实透明底 PNG 平铺图案替代 SVG <feTurbulence> Data URL，
 * 避免 SVG foreignObject 导出管线中滤镜失效退化为纯黑半透明蒙版的问题。
 */

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cachedPaperGrainUrl: string | null = null;
let cachedFilmNoiseUrl: string | null = null;

/**
 * 生成 200×200 可无缝平铺宣纸微颗粒 PNG Data URL。
 * 采用透明底 + 低透明度双极微点（暖微白与极淡暖褐交错 + 轻微纤维方向微扰动），
 * 确保在 overlay / soft-light / multiply / normal 下保持底色明亮通透。
 */
export function getPaperGrainDataUrl(): string {
  if (cachedPaperGrainUrl !== null) return cachedPaperGrainUrl;
  if (typeof document === 'undefined') {
    return '';
  }

  const size = 200;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    cachedPaperGrainUrl = '';
    return '';
  }

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;
  const rng = createSeededRng(20260401);

  // 预生成轻微水平与垂直宣纸纤维条纹偏移，使纹理具备纸张交织质感且无缝首尾相接
  const hFibers = new Float32Array(size);
  const vFibers = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    hFibers[i] = (rng() - 0.5) * 0.55;
    vFibers[i] = (rng() - 0.5) * 0.45;
  }

  for (let y = 0; y < size; y++) {
    const hf = hFibers[y];
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const n1 = rng() - 0.5;
      const n2 = rng() - 0.5;
      const vf = vFibers[x];
      const signal = n1 * 0.65 + n2 * 0.35 + (hf + vf) * 0.25;

      if (Math.abs(signal) < 0.08) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }

      const norm = Math.min(1, (Math.abs(signal) - 0.08) / 0.55);
      const alpha = Math.round((0.04 + norm * 0.1) * 255);

      if (signal > 0) {
        // 柔和偏暖高亮微点（overlay / soft-light 下提亮纸面高光纤维）
        data[idx] = 250;
        data[idx + 1] = 247;
        data[idx + 2] = 240;
        data[idx + 3] = alpha;
      } else {
        // 极淡暖褐微点（勾勒纸张纤维阴影细节，同时避免整体压暗）
        data[idx] = 96;
        data[idx + 1] = 88;
        data[idx + 2] = 76;
        data[idx + 3] = Math.round(alpha * 0.85);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  cachedPaperGrainUrl = canvas.toDataURL('image/png');
  return cachedPaperGrainUrl;
}

/**
 * 生成 180×180 可无缝平铺胶片细颗粒 PNG Data URL。
 * 采用透明底 + 高频双极黑白微颗粒（正负亮度均衡分布），明度均值中性稳定。
 */
export function getFilmNoiseDataUrl(): string {
  if (cachedFilmNoiseUrl !== null) return cachedFilmNoiseUrl;
  if (typeof document === 'undefined') {
    return '';
  }

  const size = 180;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    cachedFilmNoiseUrl = '';
    return '';
  }

  const imageData = ctx.createImageData(size, size);
  const data = imageData.data;
  const rng = createSeededRng(20260919);

  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    // 三角分布伪高斯颗粒，质感更细腻自然
    const tri = rng() - rng();
    if (Math.abs(tri) < 0.14) {
      data[idx] = 0;
      data[idx + 1] = 0;
      data[idx + 2] = 0;
      data[idx + 3] = 0;
      continue;
    }

    const strength = Math.min(1, (Math.abs(tri) - 0.14) / 0.86);
    const alpha = Math.round((0.05 + strength * 0.13) * 255);

    if (tri > 0) {
      data[idx] = 252;
      data[idx + 1] = 252;
      data[idx + 2] = 250;
      data[idx + 3] = alpha;
    } else {
      data[idx] = 28;
      data[idx + 1] = 28;
      data[idx + 2] = 32;
      data[idx + 3] = alpha;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  cachedFilmNoiseUrl = canvas.toDataURL('image/png');
  return cachedFilmNoiseUrl;
}

export function getPaperGrainCssUrl(): string {
  const url = getPaperGrainDataUrl();
  return url ? `url("${url}")` : 'none';
}

export function getFilmNoiseCssUrl(): string {
  const url = getFilmNoiseDataUrl();
  return url ? `url("${url}")` : 'none';
}
