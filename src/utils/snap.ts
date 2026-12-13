import { GridOverlayMode, GuideLine } from '../types/poster';

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function computeSnappedPosition(
  dragRect: RectBox,
  canvasW: number,
  canvasH: number,
  gridOverlay: GridOverlayMode,
  otherRects: RectBox[],
  threshold = 8
): { x: number; y: number; guides: GuideLine[] } {
  const xTargets: number[] = [0, canvasW / 2, canvasW];
  const yTargets: number[] = [0, canvasH / 2, canvasH];

  // 安全边距
  const margin = Math.round(Math.min(canvasW, canvasH) * 0.066);
  xTargets.push(margin, canvasW - margin);
  yTargets.push(margin, canvasH - margin);

  // 当前辅助网格列线
  if (gridOverlay === 'swiss-6' || gridOverlay === 'swiss-12') {
    const cols = gridOverlay === 'swiss-6' ? 6 : 12;
    const usableW = canvasW - margin * 2;
    const colW = usableW / cols;
    for (let i = 0; i <= cols; i++) {
      xTargets.push(Math.round(margin + colW * i));
    }
  } else if (gridOverlay === 'thirds') {
    xTargets.push(Math.round(canvasW / 3), Math.round((canvasW * 2) / 3));
    yTargets.push(Math.round(canvasH / 3), Math.round((canvasH * 2) / 3));
  }

  // 其他元素对齐点
  for (const r of otherRects) {
    xTargets.push(r.x, r.x + r.width / 2, r.x + r.width);
    yTargets.push(r.y, r.y + r.height / 2, r.y + r.height);
  }

  const guides: GuideLine[] = [];
  let snappedX = dragRect.x;
  let snappedY = dragRect.y;

  // 水平方向吸附（左、中、右）
  const xCandidates = [
    { offset: 0, val: dragRect.x },
    { offset: dragRect.width / 2, val: dragRect.x + dragRect.width / 2 },
    { offset: dragRect.width, val: dragRect.x + dragRect.width },
  ];
  let bestDx = threshold + 1;
  let bestXTarget: number | null = null;
  let bestXOffset = 0;

  for (const cand of xCandidates) {
    for (const target of xTargets) {
      const diff = Math.abs(cand.val - target);
      if (diff < bestDx) {
        bestDx = diff;
        bestXTarget = target;
        bestXOffset = cand.offset;
      }
    }
  }

  if (bestXTarget !== null && bestDx <= threshold) {
    snappedX = Math.round(bestXTarget - bestXOffset);
    guides.push({ orientation: 'vertical', position: bestXTarget });
  }

  // 垂直方向吸附（顶、中、底）
  const yCandidates = [
    { offset: 0, val: dragRect.y },
    { offset: dragRect.height / 2, val: dragRect.y + dragRect.height / 2 },
    { offset: dragRect.height, val: dragRect.y + dragRect.height },
  ];
  let bestDy = threshold + 1;
  let bestYTarget: number | null = null;
  let bestYOffset = 0;

  for (const cand of yCandidates) {
    for (const target of yTargets) {
      const diff = Math.abs(cand.val - target);
      if (diff < bestDy) {
        bestDy = diff;
        bestYTarget = target;
        bestYOffset = cand.offset;
      }
    }
  }

  if (bestYTarget !== null && bestDy <= threshold) {
    snappedY = Math.round(bestYTarget - bestYOffset);
    guides.push({ orientation: 'horizontal', position: bestYTarget });
  }

  return { x: snappedX, y: snappedY, guides };
}
