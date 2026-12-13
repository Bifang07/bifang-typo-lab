import { domToJpeg, domToPng } from 'modern-screenshot';
import { PosterDocument } from '../types/poster';

export interface ExportOptions {
  format: 'png' | 'jpeg';
  scale: 1 | 2 | 3;
  filename: string;
  width: number;
  height: number;
}

interface FontUsageInfo {
  weights: Set<number>;
  styles: Set<string>;
  codePoints: Set<number>;
}

interface ParsedFontFaceRule {
  familyKey: string;
  familyRaw: string;
  weightMin: number;
  weightMax: number;
  fontStyle: string;
  unicodeRanges: [number, number][];
  srcUrl: string;
  srcFormat: string;
  fontDisplay?: string;
}

const fontDataUrlCache = new Map<string, string>();
const remoteCssTextCache = new Map<string, string>();

function normalizeFamilyName(raw: string): string {
  return raw.trim().replace(/^['"]+|['"]+$/g, '').toLowerCase();
}

function splitFontFamilies(fontFamilyCss: string): string[] {
  const result: string[] = [];
  let current = '';
  let quote: string | null = null;
  for (let i = 0; i < fontFamilyCss.length; i++) {
    const ch = fontFamilyCss[i];
    if ((ch === '"' || ch === "'") && fontFamilyCss[i - 1] !== '\\') {
      if (quote === ch) quote = null;
      else if (!quote) quote = ch;
      current += ch;
    } else if (ch === ',' && !quote) {
      const cleaned = normalizeFamilyName(current);
      if (cleaned) result.push(cleaned);
      current = '';
    } else {
      current += ch;
    }
  }
  const tail = normalizeFamilyName(current);
  if (tail) result.push(tail);
  return result;
}

function normalizeFontWeightValue(raw: string | null | undefined): [number, number] {
  const val = (raw ?? '400').trim().toLowerCase();
  if (!val) return [400, 400];
  const parts = val.split(/\s+/).filter(Boolean);
  const parseSingle = (token: string): number => {
    if (token === 'normal') return 400;
    if (token === 'bold') return 700;
    const n = Number(token);
    return Number.isFinite(n) && n > 0 ? n : 400;
  };
  if (parts.length >= 2) {
    const a = parseSingle(parts[0]);
    const b = parseSingle(parts[1]);
    return [Math.min(a, b), Math.max(a, b)];
  }
  const single = parseSingle(parts[0]);
  return [single, single];
}

function parseUnicodeRange(rangeCss: string | null | undefined): [number, number][] {
  if (!rangeCss) return [];
  const ranges: [number, number][] = [];
  const tokens = rangeCss.split(',');
  for (const rawTok of tokens) {
    const tok = rawTok.trim().toUpperCase();
    if (!tok.startsWith('U+')) continue;
    const body = tok.slice(2).trim();
    if (!body) continue;

    if (body.includes('-')) {
      const [startHex, endHex] = body.split('-');
      const start = parseInt(startHex, 16);
      const end = parseInt(endHex, 16);
      if (!Number.isNaN(start) && !Number.isNaN(end)) {
        ranges.push([Math.min(start, end), Math.max(start, end)]);
      }
    } else if (body.includes('?')) {
      const start = parseInt(body.replace(/\?/g, '0'), 16);
      const end = parseInt(body.replace(/\?/g, 'F'), 16);
      if (!Number.isNaN(start) && !Number.isNaN(end)) {
        ranges.push([start, end]);
      }
    } else {
      const cp = parseInt(body, 16);
      if (!Number.isNaN(cp)) {
        ranges.push([cp, cp]);
      }
    }
  }
  return ranges;
}

function hasUnicodeIntersection(
  ranges: [number, number][],
  usedCodePoints: Set<number>
): boolean {
  if (ranges.length === 0) return true;
  if (usedCodePoints.size === 0) return false;
  for (const cp of usedCodePoints) {
    for (let i = 0; i < ranges.length; i++) {
      if (cp >= ranges[i][0] && cp <= ranges[i][1]) {
        return true;
      }
    }
  }
  return false;
}

function pickBestFontSrc(
  srcValue: string,
  baseUrl: string | null
): { url: string; format: string } | null {
  const candidates: { url: string; format: string; score: number }[] = [];
  const partRegex =
    /url\(\s*(?:"([^"]+)"|'([^']+)'|([^)\s]+))\s*\)(?:\s*format\(\s*(?:"([^"]+)"|'([^']+)'|([^)\s]+))\s*\))?/gi;

  let match: RegExpExecArray | null;
  while ((match = partRegex.exec(srcValue)) !== null) {
    const rawUrl = (match[1] || match[2] || match[3] || '').trim();
    if (!rawUrl) continue;
    const rawFmt = (match[4] || match[5] || match[6] || '').trim().toLowerCase();

    let resolvedUrl = rawUrl;
    if (!rawUrl.startsWith('data:')) {
      try {
        resolvedUrl = new URL(rawUrl, baseUrl || window.location.href).href;
      } catch {
        resolvedUrl = rawUrl;
      }
    }

    let score = 1;
    let fmt = rawFmt;
    if (!fmt) {
      if (/\.woff2(\?|$)/i.test(resolvedUrl)) fmt = 'woff2';
      else if (/\.woff(\?|$)/i.test(resolvedUrl)) fmt = 'woff';
      else if (/\.ttf(\?|$)/i.test(resolvedUrl)) fmt = 'truetype';
      else if (/\.otf(\?|$)/i.test(resolvedUrl)) fmt = 'opentype';
    }
    if (fmt === 'woff2') score = 5;
    else if (fmt === 'woff') score = 4;
    else if (fmt === 'truetype') score = 3;
    else if (fmt === 'opentype') score = 2;

    candidates.push({ url: resolvedUrl, format: fmt || 'woff2', score });
  }

  if (candidates.length === 0) return null;
  candidates.sort((a, b) => b.score - a.score);
  return { url: candidates[0].url, format: candidates[0].format };
}

function unwrapCssRules(rules: CSSRuleList, out: CSSRule[] = []): CSSRule[] {
  for (const rule of Array.from(rules)) {
    if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules) {
      unwrapCssRules((rule as CSSGroupingRule).cssRules, out);
    } else {
      out.push(rule);
    }
  }
  return out;
}

function parseFontFaceBlocksFromCssText(
  cssText: string,
  baseUrl: string | null
): ParsedFontFaceRule[] {
  const results: ParsedFontFaceRule[] = [];
  const blockRegex = /@font-face\s*\{([^}]+)\}/gi;
  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(cssText)) !== null) {
    const body = match[1];
    const props = new Map<string, string>();
    const declRegex = /([a-zA-Z-]+)\s*:\s*([^;]+);?/g;
    let decl: RegExpExecArray | null;
    while ((decl = declRegex.exec(body)) !== null) {
      props.set(decl[1].trim().toLowerCase(), decl[2].trim());
    }

    const familyRaw = props.get('font-family');
    const srcRaw = props.get('src');
    if (!familyRaw || !srcRaw) continue;

    const picked = pickBestFontSrc(srcRaw, baseUrl);
    if (!picked) continue;

    const [weightMin, weightMax] = normalizeFontWeightValue(props.get('font-weight'));
    const fontStyle = (props.get('font-style') || 'normal').trim().toLowerCase();
    const unicodeRanges = parseUnicodeRange(props.get('unicode-range'));
    const familyKey = normalizeFamilyName(familyRaw);

    results.push({
      familyKey,
      familyRaw: familyRaw.trim(),
      weightMin,
      weightMax,
      fontStyle,
      unicodeRanges,
      srcUrl: picked.url,
      srcFormat: picked.format,
      fontDisplay: props.get('font-display'),
    });
  }
  return results;
}

function parseFontFaceFromRule(
  rule: CSSFontFaceRule,
  baseUrl: string | null
): ParsedFontFaceRule | null {
  const familyRaw = rule.style.getPropertyValue('font-family');
  const srcRaw = rule.style.getPropertyValue('src');
  if (!familyRaw || !srcRaw) return null;

  const picked = pickBestFontSrc(srcRaw, baseUrl);
  if (!picked) return null;

  const [weightMin, weightMax] = normalizeFontWeightValue(
    rule.style.getPropertyValue('font-weight')
  );
  const fontStyle = (rule.style.getPropertyValue('font-style') || 'normal')
    .trim()
    .toLowerCase();
  const unicodeRangeProp =
    (rule.style as unknown as { unicodeRange?: string }).unicodeRange ||
    rule.style.getPropertyValue('unicode-range');
  const unicodeRanges = parseUnicodeRange(unicodeRangeProp);
  const familyKey = normalizeFamilyName(familyRaw);

  return {
    familyKey,
    familyRaw: familyRaw.trim(),
    weightMin,
    weightMax,
    fontStyle,
    unicodeRanges,
    srcUrl: picked.url,
    srcFormat: picked.format,
    fontDisplay: rule.style.getPropertyValue('font-display') || undefined,
  };
}

function isEditorOnlySubtree(node: Node): boolean {
  let curr: Node | null = node;
  while (curr) {
    if (curr instanceof HTMLElement && curr.dataset.editorOnly === 'true') {
      return true;
    }
    curr = curr.parentNode;
  }
  return false;
}

function collectCanvasFontUsage(root: HTMLElement): Map<string, FontUsageInfo> {
  const usageMap = new Map<string, FontUsageInfo>();
  const addTextUsage = (
    fontFamilyCss: string,
    fontWeightCss: string,
    fontStyleCss: string,
    textTransformCss: string,
    text: string
  ) => {
    const families = splitFontFamilies(fontFamilyCss);
    if (families.length === 0) return;

    const [w] = normalizeFontWeightValue(fontWeightCss);
    const styleVal = (fontStyleCss || 'normal').trim().toLowerCase();
    const effectiveStyle = styleVal === 'oblique' ? 'italic' : styleVal;

    const variants = [text];
    if (textTransformCss === 'uppercase') variants.push(text.toUpperCase());
    else if (textTransformCss === 'lowercase') variants.push(text.toLowerCase());
    else if (textTransformCss === 'capitalize') {
      variants.push(text.toUpperCase(), text.toLowerCase());
    }

    const cps: number[] = [];
    for (const v of variants) {
      for (const ch of v) {
        const cp = ch.codePointAt(0);
        if (cp !== undefined && !/\s/.test(ch)) {
          cps.push(cp);
        }
      }
    }
    if (cps.length === 0) return;

    for (const fam of families) {
      let info = usageMap.get(fam);
      if (!info) {
        info = {
          weights: new Set<number>(),
          styles: new Set<string>(),
          codePoints: new Set<number>(),
        };
        usageMap.set(fam, info);
      }
      info.weights.add(w);
      info.styles.add(effectiveStyle);
      for (let i = 0; i < cps.length; i++) {
        info.codePoints.add(cps[i]);
      }
    }
  };

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let textNode: Node | null;
  while ((textNode = walker.nextNode()) !== null) {
    const text = textNode.textContent ?? '';
    if (!/\S/.test(text)) continue;
    const parentEl = textNode.parentElement;
    if (!parentEl || isEditorOnlySubtree(parentEl)) continue;

    const computed = window.getComputedStyle(parentEl);
    addTextUsage(
      computed.fontFamily,
      computed.fontWeight,
      computed.fontStyle,
      computed.textTransform,
      text
    );
  }

  // 同时遍历 SVG 文字元素（<text> / <textPath> / <tspan>），确保即使存在嵌套继承也完整收集
  const svgTexts = root.querySelectorAll('text, textPath, tspan');
  svgTexts.forEach((el) => {
    if (isEditorOnlySubtree(el)) return;
    const text = el.textContent ?? '';
    if (!/\S/.test(text)) return;
    const computed = window.getComputedStyle(el);
    addTextUsage(
      computed.fontFamily,
      computed.fontWeight,
      computed.fontStyle,
      computed.textTransform,
      text
    );
  });

  return usageMap;
}

async function collectAllFontFaceRules(): Promise<ParsedFontFaceRule[]> {
  const rules: ParsedFontFaceRule[] = [];
  const seenSheetHrefs = new Set<string>();

  for (const sheet of Array.from(document.styleSheets)) {
    const href = sheet.href;
    try {
      const flattened = unwrapCssRules(sheet.cssRules);
      if (href) seenSheetHrefs.add(href);
      for (const r of flattened) {
        if (r instanceof CSSFontFaceRule) {
          const parsed = parseFontFaceFromRule(r, href);
          if (parsed) rules.push(parsed);
        }
      }
    } catch {
      // 跨域样式表受限，稍后通过 CORS fetch 补充读取
    }
  }

  // 兜底检查页面上的 <link rel="stylesheet">，拉取任何未能直接读取 cssRules 的外部字体样式表
  const links = Array.from(
    document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"][href]')
  );
  await Promise.all(
    links.map(async (link) => {
      const href = link.href;
      if (!href || seenSheetHrefs.has(href)) return;
      seenSheetHrefs.add(href);
      try {
        let cssText = remoteCssTextCache.get(href);
        if (!cssText) {
          const resp = await fetch(href, { mode: 'cors' });
          if (!resp.ok) return;
          cssText = await resp.text();
          remoteCssTextCache.set(href, cssText);
        }
        rules.push(...parseFontFaceBlocksFromCssText(cssText, href));
      } catch (err) {
        console.warn(`[exportPoster] 跳过无法跨域读取的样式表: ${href}`, err);
      }
    })
  );

  return rules;
}

function selectMatchedFontFaces(
  allRules: ParsedFontFaceRule[],
  usageMap: Map<string, FontUsageInfo>
): ParsedFontFaceRule[] {
  const byFamily = new Map<string, ParsedFontFaceRule[]>();
  for (const rule of allRules) {
    if (!usageMap.has(rule.familyKey)) continue;
    const list = byFamily.get(rule.familyKey) ?? [];
    list.push(rule);
    byFamily.set(rule.familyKey, list);
  }

  const selected: ParsedFontFaceRule[] = [];
  const dedupeKey = new Set<string>();

  byFamily.forEach((familyRules, familyKey) => {
    const usage = usageMap.get(familyKey);
    if (!usage) return;

    // 针对该字体族下用到的每个 style 和 weight，寻找最佳匹配的字重区间/最接近字重
    const availableStyles = new Set(familyRules.map((r) => r.fontStyle));
    const targetStyles = new Set<string>();
    usage.styles.forEach((st) => {
      targetStyles.add(availableStyles.has(st) ? st : 'normal');
    });

    const matchedRulesForFamily: ParsedFontFaceRule[] = [];

    targetStyles.forEach((targetStyle) => {
      const styleRules = familyRules.filter(
        (r) => r.fontStyle === targetStyle || (!availableStyles.has(targetStyle) && r.fontStyle === 'normal')
      );
      if (styleRules.length === 0) return;

      usage.weights.forEach((targetWeight) => {
        // 先找范围覆盖 targetWeight 的规则（包括可变字体 100..900 或精确字重）
        let weightMatches = styleRules.filter(
          (r) => targetWeight >= r.weightMin && targetWeight <= r.weightMax
        );

        // 若该字体未提供精确字重（例如使用了 900 但字体只发布了 400/700），自动匹配最接近的可用字重
        if (weightMatches.length === 0) {
          let bestDist = Infinity;
          let bestMin = styleRules[0].weightMin;
          let bestMax = styleRules[0].weightMax;
          for (const r of styleRules) {
            const dist =
              targetWeight < r.weightMin
                ? r.weightMin - targetWeight
                : targetWeight > r.weightMax
                ? targetWeight - r.weightMax
                : 0;
            if (dist < bestDist) {
              bestDist = dist;
              bestMin = r.weightMin;
              bestMax = r.weightMax;
            }
          }
          weightMatches = styleRules.filter(
            (r) => r.weightMin === bestMin && r.weightMax === bestMax
          );
        }

        for (const r of weightMatches) {
          if (hasUnicodeIntersection(r.unicodeRanges, usage.codePoints)) {
            matchedRulesForFamily.push(r);
          }
        }
      });
    });

    for (const r of matchedRulesForFamily) {
      const key = `${r.familyKey}|${r.weightMin}-${r.weightMax}|${r.fontStyle}|${r.srcUrl}`;
      if (!dedupeKey.has(key)) {
        dedupeKey.add(key);
        selected.push(r);
      }
    }
  });

  return selected;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode.apply(null, Array.from(slice));
  }
  return window.btoa(binary);
}

function getFontMimeType(format: string, url: string): string {
  const fmt = format.toLowerCase();
  if (fmt === 'woff2' || /\.woff2(\?|$)/i.test(url)) return 'font/woff2';
  if (fmt === 'woff' || /\.woff(\?|$)/i.test(url)) return 'font/woff';
  if (fmt === 'truetype' || /\.ttf(\?|$)/i.test(url)) return 'font/ttf';
  if (fmt === 'opentype' || /\.otf(\?|$)/i.test(url)) return 'font/otf';
  return 'font/woff2';
}

async function fetchFontAsDataUrl(url: string, format: string): Promise<string | null> {
  if (url.startsWith('data:')) return url;
  const cached = fontDataUrlCache.get(url);
  if (cached) return cached;

  try {
    const resp = await fetch(url, { mode: 'cors' });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const buf = await resp.arrayBuffer();
    const mime = getFontMimeType(format, url);
    const dataUrl = `data:${mime};base64,${arrayBufferToBase64(buf)}`;
    fontDataUrlCache.set(url, dataUrl);
    return dataUrl;
  } catch (err) {
    console.warn(`[exportPoster] 字体嵌入失败，已跳过: ${url}`, err);
    return null;
  }
}

async function buildScopedFontCss(root: HTMLElement): Promise<string> {
  const usageMap = collectCanvasFontUsage(root);
  if (usageMap.size === 0) return '';

  const allRules = await collectAllFontFaceRules();
  if (allRules.length === 0) return '';

  const matched = selectMatchedFontFaces(allRules, usageMap);
  if (matched.length === 0) return '';

  // 并发限流（最多同时 6 个）拉取命中的精准字体子集并转成 Base64 Data URL
  const results: string[] = [];
  const concurrency = 6;
  let cursor = 0;

  const workers = Array.from({ length: Math.min(concurrency, matched.length) }).map(
    async () => {
      while (cursor < matched.length) {
        const idx = cursor++;
        const rule = matched[idx];
        const dataUrl = await fetchFontAsDataUrl(rule.srcUrl, rule.srcFormat);
        if (!dataUrl) continue;
        const weightVal =
          rule.weightMin === rule.weightMax
            ? `${rule.weightMin}`
            : `${rule.weightMin} ${rule.weightMax}`;
        const familyCss = /^['"]/.test(rule.familyRaw)
          ? rule.familyRaw
          : `"${rule.familyRaw}"`;
        results.push(
          `@font-face {\n  font-family: ${familyCss};\n  font-style: ${rule.fontStyle};\n  font-weight: ${weightVal};\n  font-display: swap;\n  src: url("${dataUrl}") format("${rule.srcFormat}");\n}`
        );
      }
    }
  );

  await Promise.all(workers);
  return results.join('\n');
}

async function waitForImagesDecoded(root: HTMLElement): Promise<void> {
  const imgs = Array.from(root.querySelectorAll('img')).filter(
    (img) => !isEditorOnlySubtree(img)
  );
  await Promise.all(
    imgs.map(async (img) => {
      if (!img.complete) {
        await new Promise<void>((resolve) => {
          const done = () => {
            img.removeEventListener('load', done);
            img.removeEventListener('error', done);
            resolve();
          };
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
        });
      }
      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {});
      }
    })
  );
}

export async function exportPosterImage(
  element: HTMLElement,
  options: ExportOptions
): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  await waitForImagesDecoded(element);
  const scopedFontCss = await buildScopedFontCss(element);

  const computedBg = window.getComputedStyle(element).backgroundColor;
  const fallbackBg =
    computedBg && computedBg !== 'rgba(0, 0, 0, 0)' && computedBg !== 'transparent'
      ? computedBg
      : '#FFFFFF';

  const commonConfig = {
    width: options.width,
    height: options.height,
    scale: options.scale,
    quality: 0.96,
    backgroundColor: fallbackBg,
    font: scopedFontCss ? { cssText: scopedFontCss } : undefined,
    style: {
      transform: 'none',
      margin: '0',
      isolation: 'isolate',
    },
    filter: (node: Node) => {
      if (node instanceof HTMLElement && node.dataset.editorOnly === 'true') {
        return false;
      }
      return true;
    },
  };

  const dataUrl =
    options.format === 'png'
      ? await domToPng(element, commonConfig)
      : await domToJpeg(element, commonConfig);

  const link = document.createElement('a');
  link.download = `${options.filename}-${options.width * options.scale}x${options.height * options.scale}.${options.format}`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportProjectJson(doc: PosterDocument): void {
  const json = JSON.stringify(doc, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${doc.name || 'bifang-typo-lab'}.typoposter.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function parseProjectJson(file: File): Promise<PosterDocument> {
  const text = await file.text();
  const parsed = JSON.parse(text) as PosterDocument;
  if (
    !parsed ||
    typeof parsed.width !== 'number' ||
    typeof parsed.height !== 'number' ||
    !Array.isArray(parsed.blocks)
  ) {
    throw new Error('无效的比方排版实验室工程文件格式');
  }
  return parsed;
}
