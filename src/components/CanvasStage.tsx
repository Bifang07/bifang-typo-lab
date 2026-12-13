import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { usePosterStore } from '../store/usePosterStore';
import { resolveBlockProps } from '../config/templates';
import { resolveTheme, resolveThemeColorToken } from '../config/themes';
import { resolveBgImageRegion, resolveCurrentBgRectPercent } from '../config/bgRegions';
import { resolveBgImageConfig } from '../config/bgImage';
import { resolveFontStack } from '../config/fonts';
import { computeSnappedPosition, RectBox } from '../utils/snap';
import { GuideLine } from '../types/poster';
import { PosterCanvas } from './PosterCanvas';

interface MeasuredRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const GridOverlaySvg: React.FC<{
  width: number;
  height: number;
  mode: string;
}> = ({ width: w, height: h, mode }) => {
  if (mode === 'none') return null;
  const m = Math.round(Math.min(w, h) * 0.066);
  const uw = w - m * 2;
  const uh = h - m * 2;

  if (mode === 'margins') {
    return (
      <svg width={w} height={h} className="absolute inset-0 pointer-events-none">
        <rect
          x={m}
          y={m}
          width={uw}
          height={uh}
          fill="none"
          stroke="rgba(59, 130, 246, 0.55)"
          strokeWidth={2}
          strokeDasharray="8 6"
        />
        <line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke="rgba(59, 130, 246, 0.3)" strokeWidth={1.5} />
        <line x1={0} y1={h / 2} x2={w} y2={h / 2} stroke="rgba(59, 130, 246, 0.3)" strokeWidth={1.5} />
      </svg>
    );
  }

  if (mode === 'thirds') {
    return (
      <svg width={w} height={h} className="absolute inset-0 pointer-events-none">
        <line x1={w / 3} y1={0} x2={w / 3} y2={h} stroke="rgba(236, 72, 153, 0.48)" strokeWidth={1.5} />
        <line x1={(w * 2) / 3} y1={0} x2={(w * 2) / 3} y2={h} stroke="rgba(236, 72, 153, 0.48)" strokeWidth={1.5} />
        <line x1={0} y1={h / 3} x2={w} y2={h / 3} stroke="rgba(236, 72, 153, 0.48)" strokeWidth={1.5} />
        <line x1={0} y1={(h * 2) / 3} x2={w} y2={(h * 2) / 3} stroke="rgba(236, 72, 153, 0.48)" strokeWidth={1.5} />
      </svg>
    );
  }

  const cols = mode === 'swiss-12' ? 12 : 6;
  const gutter = 18;
  const colW = (uw - gutter * (cols - 1)) / cols;

  return (
    <svg width={w} height={h} className="absolute inset-0 pointer-events-none">
      {Array.from({ length: cols }).map((_, idx) => {
        const cx = m + idx * (colW + gutter);
        return (
          <rect
            key={idx}
            x={cx}
            y={m}
            width={colW}
            height={uh}
            fill="rgba(239, 68, 68, 0.08)"
            stroke="rgba(239, 68, 68, 0.28)"
            strokeWidth={1}
          />
        );
      })}
    </svg>
  );
};

export const CanvasStage: React.FC = () => {
  const doc = usePosterStore((s) => s.doc);
  const selectedBlockId = usePosterStore((s) => s.selectedBlockId);
  const editingBlockId = usePosterStore((s) => s.editingBlockId);
  const bgImageEditingMode = usePosterStore((s) => s.bgImageEditingMode);
  const viewportScale = usePosterStore((s) => s.viewportScale);
  const viewportOffset = usePosterStore((s) => s.viewportOffset);
  const fitRequestNonce = usePosterStore((s) => s.fitRequestNonce);
  const gridOverlay = usePosterStore((s) => s.gridOverlay);
  const snapEnabled = usePosterStore((s) => s.snapEnabled);
  const referenceImage = usePosterStore((s) => s.referenceImage);
  const referenceOverlayVisible = usePosterStore((s) => s.referenceOverlayVisible);
  const referenceOverlayOpacity = usePosterStore((s) => s.referenceOverlayOpacity);
  const referenceOverlayBlend = usePosterStore((s) => s.referenceOverlayBlend);

  const setSelectedBlockId = usePosterStore((s) => s.setSelectedBlockId);
  const setEditingBlockId = usePosterStore((s) => s.setEditingBlockId);
  const setBgImageEditingMode = usePosterStore((s) => s.setBgImageEditingMode);
  const updateBgImageCustomRect = usePosterStore((s) => s.updateBgImageCustomRect);
  const updateBgImageConfig = usePosterStore((s) => s.updateBgImageConfig);
  const setViewportScale = usePosterStore((s) => s.setViewportScale);
  const setViewportOffset = usePosterStore((s) => s.setViewportOffset);
  const updateBlockLayout = usePosterStore((s) => s.updateBlockLayout);
  const updateBlockContent = usePosterStore((s) => s.updateBlockContent);
  const recordSnapshot = usePosterStore((s) => s.recordSnapshot);

  const stageRef = useRef<HTMLDivElement>(null);
  const bgFrameRef = useRef<HTMLDivElement>(null);
  const blockRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [measuredRects, setMeasuredRects] = useState<Record<string, MeasuredRect>>({});
  const [guides, setGuides] = useState<GuideLine[]>([]);
  const [spacePressed, setSpacePressed] = useState(false);
  const [bgDragTool, setBgDragTool] = useState<'frame' | 'image'>('frame');

  useEffect(() => {
    if (bgImageEditingMode) {
      setBgDragTool('frame');
    }
  }, [bgImageEditingMode]);

  // 自动计算适应屏幕的缩放比例
  const fitToContainer = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const padW = 96;
    const padH = 104;
    const availW = Math.max(240, rect.width - padW);
    const availH = Math.max(240, rect.height - padH);
    const nextScale = Math.min(availW / doc.width, availH / doc.height, 1);
    setViewportScale(Number(nextScale.toFixed(3)));
  }, [doc.width, doc.height, setViewportScale]);

  useEffect(() => {
    fitToContainer();
  }, [fitToContainer, fitRequestNonce]);

  useEffect(() => {
    const onResize = () => fitToContainer();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fitToContainer]);

  // 空格平移画布 & Esc 退出底图构图模式监听
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        setSpacePressed(true);
      } else if (e.code === 'Escape' && bgImageEditingMode) {
        setBgImageEditingMode(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpacePressed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [bgImageEditingMode, setBgImageEditingMode]);

  // 底图构图取景框内绑定非被动滚轮事件以平滑缩放底图
  useEffect(() => {
    const frameEl = bgFrameRef.current;
    if (!frameEl || !bgImageEditingMode || !doc.bgImage) return;
    const onNativeWheel = (ev: WheelEvent) => {
      if (ev.ctrlKey || ev.metaKey) return;
      ev.preventDefault();
      ev.stopPropagation();
      const curr = resolveBgImageConfig(usePosterStore.getState().doc);
      const step = ev.deltaY > 0 ? -0.06 : 0.06;
      const nextScale = Math.max(0.5, Math.min(3, Number((curr.scale + step).toFixed(2))));
      updateBgImageConfig({ scale: nextScale }, true);
    };
    frameEl.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => frameEl.removeEventListener('wheel', onNativeWheel);
  }, [bgImageEditingMode, doc.bgImage, updateBgImageConfig]);

  // 测量每个文字块渲染后的精确逻辑宽高（适配竖排与动态断行）
  useLayoutEffect(() => {
    const next: Record<string, MeasuredRect> = {};
    for (const block of doc.blocks) {
      if (!block.visible) continue;
      const { layout } = resolveBlockProps(block, doc);
      const domEl = blockRefs.current[block.id];
      const w = domEl ? Math.max(28, domEl.offsetWidth) : layout.width;
      const h = domEl ? Math.max(24, domEl.offsetHeight) : 48;
      next[block.id] = { x: layout.x, y: layout.y, width: w, height: h };
    }
    setMeasuredRects(next);
  }, [doc, editingBlockId]);

  // Ctrl/Meta + 滚轮缩放
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.05 : 0.05;
      setViewportScale(viewportScale + delta);
    }
  };

  // 画布平移拖拽（空格+左键，或中键）
  const handleStageMouseDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (spacePressed || e.button === 1) {
      e.preventDefault();
      const startX = e.clientX;
      const startY = e.clientY;
      const initOffset = { ...viewportOffset };

      const onMove = (ev: PointerEvent) => {
        setViewportOffset({
          x: initOffset.x + (ev.clientX - startX),
          y: initOffset.y + (ev.clientY - startY),
        });
      };
      const onUp = () => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      return;
    }

    // 点击舞台空白处取消选中
    if (e.target === e.currentTarget) {
      setSelectedBlockId(null);
      setEditingBlockId(null);
    }
  };

  // 开始拖拽文字块位置
  const startMoveBlock = (e: React.PointerEvent, blockId: string) => {
    if (spacePressed || e.button !== 0) return;
    e.stopPropagation();

    const block = doc.blocks.find((b) => b.id === blockId);
    if (!block) return;

    setSelectedBlockId(blockId);
    if (editingBlockId && editingBlockId !== blockId) {
      setEditingBlockId(null);
    }
    if (block.locked || editingBlockId === blockId) return;

    const resolved = resolveBlockProps(block, doc);
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const startX = resolved.layout.x;
    const startY = resolved.layout.y;
    const myRect = measuredRects[blockId] ?? {
      x: startX,
      y: startY,
      width: resolved.layout.width,
      height: 60,
    };

    const otherRects: RectBox[] = doc.blocks
      .filter((b) => b.visible && b.id !== blockId)
      .map((b) => {
        const mr = measuredRects[b.id];
        if (mr) return mr;
        const rl = resolveBlockProps(b, doc).layout;
        return { x: rl.x, y: rl.y, width: rl.width, height: 60 };
      });

    let snapshotTaken = false;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / viewportScale;
      const dy = (ev.clientY - startClientY) / viewportScale;

      if (!snapshotTaken && (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5)) {
        recordSnapshot();
        snapshotTaken = true;
      }

      const rawX = Math.round(startX + dx);
      const rawY = Math.round(startY + dy);

      if (snapEnabled && !ev.altKey) {
        const snapped = computeSnappedPosition(
          { x: rawX, y: rawY, width: myRect.width, height: myRect.height },
          doc.width,
          doc.height,
          gridOverlay,
          otherRects
        );
        setGuides(snapped.guides);
        updateBlockLayout(blockId, { x: snapped.x, y: snapped.y }, true);
      } else {
        setGuides([]);
        updateBlockLayout(blockId, { x: rawX, y: rawY }, true);
      }
    };

    const onUp = () => {
      setGuides([]);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // 左右手柄拖拽改变文本框宽度（横排改变断行宽度；左拉同时调整 x）
  const startResizeWidth = (
    e: React.PointerEvent,
    blockId: string,
    side: 'left' | 'right'
  ) => {
    e.stopPropagation();
    const block = doc.blocks.find((b) => b.id === blockId);
    if (!block || block.locked) return;

    const resolved = resolveBlockProps(block, doc);
    const startClientX = e.clientX;
    const startX = resolved.layout.x;
    const startW = resolved.layout.width;
    let snapshotTaken = false;

    const onMove = (ev: PointerEvent) => {
      const dx = (ev.clientX - startClientX) / viewportScale;
      if (!snapshotTaken && Math.abs(dx) > 1.5) {
        recordSnapshot();
        snapshotTaken = true;
      }

      if (side === 'right') {
        const nextW = Math.max(80, Math.round(startW + dx));
        updateBlockLayout(blockId, { width: nextW }, true);
      } else {
        const nextW = Math.max(80, Math.round(startW - dx));
        const actualDx = startW - nextW;
        updateBlockLayout(
          blockId,
          { x: Math.round(startX + actualDx), width: nextW },
          true
        );
      }
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // 顶部旋转手柄
  const startRotateBlock = (e: React.PointerEvent, blockId: string) => {
    e.stopPropagation();
    const block = doc.blocks.find((b) => b.id === blockId);
    if (!block || block.locked) return;

    const rect = measuredRects[blockId];
    if (!rect) return;

    const stageEl = document.getElementById('poster-interactive-overlay');
    if (!stageEl) return;
    const stageBounds = stageEl.getBoundingClientRect();

    const centerX = stageBounds.left + (rect.x + rect.width / 2) * viewportScale;
    const centerY = stageBounds.top + (rect.y + rect.height / 2) * viewportScale;

    recordSnapshot();

    const onMove = (ev: PointerEvent) => {
      const angleRad = Math.atan2(ev.clientY - centerY, ev.clientX - centerX);
      let angleDeg = (angleRad * 180) / Math.PI + 90;
      if (angleDeg > 180) angleDeg -= 360;
      if (ev.shiftKey) {
        angleDeg = Math.round(angleDeg / 15) * 15;
      } else {
        angleDeg = Math.round(angleDeg);
      }
      updateBlockLayout(blockId, { rotation: angleDeg }, true);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const theme = resolveTheme(doc);
  const selectedBlock = doc.blocks.find((b) => b.id === selectedBlockId && b.visible);
  const selectedResolved = selectedBlock ? resolveBlockProps(selectedBlock, doc) : null;
  const selectedRect = selectedBlock ? measuredRects[selectedBlock.id] : null;

  const editingBlock = doc.blocks.find((b) => b.id === editingBlockId && b.visible);
  const editingResolved = editingBlock ? resolveBlockProps(editingBlock, doc) : null;

  const activeBgRegion =
    bgImageEditingMode && doc.bgImage ? resolveBgImageRegion(doc) : null;
  const activeBgCfg =
    bgImageEditingMode && doc.bgImage ? resolveBgImageConfig(doc) : null;
  const activeBgRectPct =
    bgImageEditingMode && doc.bgImage ? resolveCurrentBgRectPercent(doc) : null;

  const startMoveBgFrame = (e: React.PointerEvent<HTMLDivElement>) => {
    if (spacePressed || e.button !== 0 || !activeBgRectPct) return;
    e.stopPropagation();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const initX = activeBgRectPct.x;
    const initY = activeBgRectPct.y;
    const wPct = activeBgRectPct.width;
    const hPct = activeBgRectPct.height;
    let snapshotTaken = false;

    const snapCoord = (val: number, maxVal: number) => {
      if (!snapEnabled) return val;
      const targets = [0, maxVal / 2, maxVal];
      for (const t of targets) {
        if (Math.abs(val - t) <= 1.2) return t;
      }
      return val;
    };

    const onMove = (ev: PointerEvent) => {
      if ((ev.buttons & 1) === 0) {
        onUp();
        return;
      }
      const dxPct = ((ev.clientX - startClientX) / viewportScale / Math.max(1, doc.width)) * 100;
      const dyPct = ((ev.clientY - startClientY) / viewportScale / Math.max(1, doc.height)) * 100;
      if (!snapshotTaken && (Math.abs(ev.clientX - startClientX) > 1.5 || Math.abs(ev.clientY - startClientY) > 1.5)) {
        recordSnapshot();
        snapshotTaken = true;
      }
      const maxX = Math.max(0, 100 - wPct);
      const maxY = Math.max(0, 100 - hPct);
      const rawX = Math.max(0, Math.min(maxX, initX + dxPct));
      const rawY = Math.max(0, Math.min(maxY, initY + dyPct));
      const nextX = Math.round(snapCoord(rawX, maxX) * 10) / 10;
      const nextY = Math.round(snapCoord(rawY, maxY) * 10) / 10;
      updateBgImageCustomRect({ x: nextX, y: nextY }, true);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('mouseup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
      window.removeEventListener('blur', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('mouseup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);
    window.addEventListener('blur', onUp);
  };

  type BgResizeDir = 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';
  const startResizeBgFrame = (
    e: React.PointerEvent<HTMLDivElement>,
    dir: BgResizeDir
  ) => {
    if (spacePressed || e.button !== 0 || !activeBgRectPct) return;
    e.stopPropagation();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const x0 = activeBgRectPct.x;
    const y0 = activeBgRectPct.y;
    const w0 = activeBgRectPct.width;
    const h0 = activeBgRectPct.height;
    const r0 = x0 + w0;
    const b0 = y0 + h0;
    let snapshotTaken = false;

    const snapEdge = (val: number) => {
      if (!snapEnabled) return val;
      for (const t of [0, 50, 100]) {
        if (Math.abs(val - t) <= 1.2) return t;
      }
      return val;
    };

    const onMove = (ev: PointerEvent) => {
      if ((ev.buttons & 1) === 0) {
        onUp();
        return;
      }
      const dxPct = ((ev.clientX - startClientX) / viewportScale / Math.max(1, doc.width)) * 100;
      const dyPct = ((ev.clientY - startClientY) / viewportScale / Math.max(1, doc.height)) * 100;
      if (!snapshotTaken && (Math.abs(ev.clientX - startClientX) > 1.5 || Math.abs(ev.clientY - startClientY) > 1.5)) {
        recordSnapshot();
        snapshotTaken = true;
      }

      let nextX = x0;
      let nextY = y0;
      let nextW = w0;
      let nextH = h0;

      if (dir.includes('w')) {
        const rawLeft = Math.max(0, Math.min(r0 - 10, snapEdge(x0 + dxPct)));
        nextX = Math.max(0, Math.min(r0 - 10, rawLeft));
        nextW = r0 - nextX;
      } else if (dir.includes('e')) {
        const rawRight = Math.max(x0 + 10, Math.min(100, snapEdge(r0 + dxPct)));
        nextW = Math.max(10, Math.min(100 - x0, rawRight - x0));
      }

      if (dir.includes('n')) {
        const rawTop = Math.max(0, Math.min(b0 - 10, snapEdge(y0 + dyPct)));
        nextY = Math.max(0, Math.min(b0 - 10, rawTop));
        nextH = b0 - nextY;
      } else if (dir.includes('s')) {
        const rawBottom = Math.max(y0 + 10, Math.min(100, snapEdge(b0 + dyPct)));
        nextH = Math.max(10, Math.min(100 - y0, rawBottom - y0));
      }

      updateBgImageCustomRect(
        {
          x: Math.round(nextX * 10) / 10,
          y: Math.round(nextY * 10) / 10,
          width: Math.round(nextW * 10) / 10,
          height: Math.round(nextH * 10) / 10,
        },
        true
      );
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('mouseup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
      window.removeEventListener('blur', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('mouseup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);
    window.addEventListener('blur', onUp);
  };

  const startDragBgImage = (e: React.PointerEvent<HTMLDivElement>) => {
    if (spacePressed || e.button !== 0 || !activeBgRegion || !activeBgCfg) return;
    e.stopPropagation();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const initOffsetX = activeBgCfg.offsetX;
    const initOffsetY = activeBgCfg.offsetY;
    const regionW = Math.max(120, activeBgRegion.width);
    const regionH = Math.max(120, activeBgRegion.height);
    let snapshotTaken = false;

    const onMove = (ev: PointerEvent) => {
      if ((ev.buttons & 1) === 0) {
        onUp();
        return;
      }
      const dxPx = (ev.clientX - startClientX) / viewportScale;
      const dyPx = (ev.clientY - startClientY) / viewportScale;
      if (!snapshotTaken && (Math.abs(dxPx) > 1.5 || Math.abs(dyPx) > 1.5)) {
        recordSnapshot();
        snapshotTaken = true;
      }
      const nextX = Math.max(
        -50,
        Math.min(50, Math.round((initOffsetX + (dxPx / regionW) * 100) * 10) / 10)
      );
      const nextY = Math.max(
        -50,
        Math.min(50, Math.round((initOffsetY + (dyPx / regionH) * 100) * 10) / 10)
      );
      updateBgImageConfig({ offsetX: nextX, offsetY: nextY }, true);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp, true);
      window.removeEventListener('mouseup', onUp, true);
      window.removeEventListener('pointercancel', onUp, true);
      window.removeEventListener('blur', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp, true);
    window.addEventListener('mouseup', onUp, true);
    window.addEventListener('pointercancel', onUp, true);
    window.addEventListener('blur', onUp);
  };

  return (
    <main
      ref={stageRef}
      onWheel={handleWheel}
      onPointerDown={handleStageMouseDown}
      className={`flex-1 relative overflow-hidden bg-[#0D0E11] flex items-center justify-center ${
        spacePressed ? 'cursor-grab active:cursor-grabbing' : ''
      }`}
      style={{
        backgroundImage:
          'radial-gradient(rgba(255,255,255,0.055) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* 居中缩放与平移容器 */}
      <div
        style={{
          width: `${doc.width}px`,
          height: `${doc.height}px`,
          transform: `translate(${viewportOffset.x}px, ${viewportOffset.y}px) scale(${viewportScale})`,
          transformOrigin: 'center center',
        }}
        className="relative shrink-0 shadow-[0_32px_96px_rgba(0,0,0,0.78)] ring-1 ring-white/12"
      >
        {/* 纯净画布渲染层（用于展示与高清导出） */}
        <PosterCanvas
          doc={doc}
          editingBlockId={editingBlockId}
          blockRefs={blockRefs}
        />

        {/* 交互与辅助线叠加层（不参与图片导出） */}
        <div
          id="poster-interactive-overlay"
          data-editor-only="true"
          onPointerDown={(e) => {
            if (e.target === e.currentTarget && !spacePressed) {
              setSelectedBlockId(null);
              setEditingBlockId(null);
            }
          }}
          className="absolute inset-0 z-50"
        >
          {/* 参考图透视描红对比层（仅编辑器可见，导出时自动忽略） */}
          {referenceImage && referenceOverlayVisible && (
            <img
              src={referenceImage}
              alt="参考图透视层"
              data-editor-only="true"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'fill',
                opacity: referenceOverlayOpacity,
                mixBlendMode: referenceOverlayBlend,
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />
          )}

          {/* 辅助网格 */}
          <GridOverlaySvg width={doc.width} height={doc.height} mode={gridOverlay} />

          {/* 底图构图直接拖拽与缩放控制框（仅编辑模式可见，导出忽略） */}
          {bgImageEditingMode && activeBgRegion && activeBgCfg && activeBgRectPct && (() => {
            const invScale = Math.min(2.8, Math.max(1, 0.52 / Math.max(0.18, viewportScale)));
            const cornerSize = Math.round(13 * invScale);
            const barLong = Math.round(28 * invScale);
            const barShort = Math.round(8 * invScale);
            const placeBarOutside = activeBgRegion.y >= 64;
            const handles: {
              dir: 'n' | 's' | 'e' | 'w' | 'nw' | 'ne' | 'sw' | 'se';
              style: React.CSSProperties;
            }[] = [
              { dir: 'nw', style: { left: -cornerSize / 2, top: -cornerSize / 2, width: cornerSize, height: cornerSize, cursor: 'nwse-resize', borderRadius: 3 } },
              { dir: 'ne', style: { right: -cornerSize / 2, top: -cornerSize / 2, width: cornerSize, height: cornerSize, cursor: 'nesw-resize', borderRadius: 3 } },
              { dir: 'sw', style: { left: -cornerSize / 2, bottom: -cornerSize / 2, width: cornerSize, height: cornerSize, cursor: 'nesw-resize', borderRadius: 3 } },
              { dir: 'se', style: { right: -cornerSize / 2, bottom: -cornerSize / 2, width: cornerSize, height: cornerSize, cursor: 'nwse-resize', borderRadius: 3 } },
              { dir: 'n', style: { left: '50%', top: -barShort / 2, width: barLong, height: barShort, transform: 'translateX(-50%)', cursor: 'ns-resize', borderRadius: 999 } },
              { dir: 's', style: { left: '50%', bottom: -barShort / 2, width: barLong, height: barShort, transform: 'translateX(-50%)', cursor: 'ns-resize', borderRadius: 999 } },
              { dir: 'w', style: { left: -barShort / 2, top: '50%', width: barShort, height: barLong, transform: 'translateY(-50%)', cursor: 'ew-resize', borderRadius: 999 } },
              { dir: 'e', style: { right: -barShort / 2, top: '50%', width: barShort, height: barLong, transform: 'translateY(-50%)', cursor: 'ew-resize', borderRadius: 999 } },
            ];

            return (
              <div
                ref={bgFrameRef}
                data-bg-editor-frame="true"
                onPointerDown={bgDragTool === 'frame' ? startMoveBgFrame : startDragBgImage}
                style={{
                  position: 'absolute',
                  left: `${activeBgRegion.x}px`,
                  top: `${activeBgRegion.y}px`,
                  width: `${activeBgRegion.width}px`,
                  height: `${activeBgRegion.height}px`,
                  borderRadius: activeBgRegion.borderRadius
                    ? `${activeBgRegion.borderRadius}px`
                    : undefined,
                  border: `2.5px ${bgDragTool === 'frame' ? 'solid' : 'dashed'} #3B82F6`,
                  backgroundColor: 'rgba(59, 130, 246, 0.05)',
                  cursor: 'move',
                  zIndex: 80,
                }}
              >
                {/* 三分构图参考线 */}
                <svg
                  width={activeBgRegion.width}
                  height={activeBgRegion.height}
                  className="absolute inset-0 pointer-events-none"
                >
                  <line
                    x1={activeBgRegion.width / 3}
                    y1={0}
                    x2={activeBgRegion.width / 3}
                    y2={activeBgRegion.height}
                    stroke="rgba(59, 130, 246, 0.4)"
                    strokeWidth={1.5}
                    strokeDasharray="6 6"
                  />
                  <line
                    x1={(activeBgRegion.width * 2) / 3}
                    y1={0}
                    x2={(activeBgRegion.width * 2) / 3}
                    y2={activeBgRegion.height}
                    stroke="rgba(59, 130, 246, 0.4)"
                    strokeWidth={1.5}
                    strokeDasharray="6 6"
                  />
                  <line
                    x1={0}
                    y1={activeBgRegion.height / 3}
                    x2={activeBgRegion.width}
                    y2={activeBgRegion.height / 3}
                    stroke="rgba(59, 130, 246, 0.4)"
                    strokeWidth={1.5}
                    strokeDasharray="6 6"
                  />
                  <line
                    x1={0}
                    y1={(activeBgRegion.height * 2) / 3}
                    x2={activeBgRegion.width}
                    y2={(activeBgRegion.height * 2) / 3}
                    stroke="rgba(59, 130, 246, 0.4)"
                    strokeWidth={1.5}
                    strokeDasharray="6 6"
                  />
                </svg>

                {/* 调画框模式：8向拖拽调节底图占比面积手柄 */}
                {bgDragTool === 'frame' &&
                  handles.map((h) => (
                    <div
                      key={h.dir}
                      data-bg-resize-handle={h.dir}
                      onPointerDown={(e) => startResizeBgFrame(e, h.dir)}
                      style={{
                        position: 'absolute',
                        backgroundColor: '#FFFFFF',
                        border: `${Math.max(1.5, Math.round(2 * invScale))}px solid #3B82F6`,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.45)',
                        zIndex: 85,
                        ...h.style,
                      }}
                    />
                  ))}

                {/* 浮动操作胶囊（自适应画布缩放，不换行） */}
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    ...(placeBarOutside
                      ? { top: '-10px', left: '0px', transform: `translateY(-100%) scale(${Math.min(1.9, Math.max(0.85, 0.42 / Math.max(0.2, viewportScale)))})`, transformOrigin: 'bottom left' }
                      : { top: '12px', left: '12px', transform: `scale(${Math.min(1.9, Math.max(0.85, 0.42 / Math.max(0.2, viewportScale)))})`, transformOrigin: 'top left' }),
                    whiteSpace: 'nowrap',
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#111214]/94 border border-[#3B82F6]/65 text-white shadow-xl backdrop-blur-sm text-[13px]"
                >
                  <div className="flex items-center rounded-full bg-white/8 p-0.5">
                    <button
                      type="button"
                      onClick={() => setBgDragTool('frame')}
                      className={`px-2 py-0.5 rounded-full text-[12px] font-medium transition-colors ${
                        bgDragTool === 'frame'
                          ? 'bg-[#3B82F6] text-white'
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      调画框
                    </button>
                    <button
                      type="button"
                      onClick={() => setBgDragTool('image')}
                      className={`px-2 py-0.5 rounded-full text-[12px] font-medium transition-colors ${
                        bgDragTool === 'image'
                          ? 'bg-[#3B82F6] text-white'
                          : 'text-[#9CA3AF] hover:text-white'
                      }`}
                    >
                      调画面
                    </button>
                  </div>
                  <span className="font-medium text-[#93C5FD] tabular-nums px-1">
                    {bgDragTool === 'frame'
                      ? `${Math.round(activeBgRectPct.width)}%×${Math.round(activeBgRectPct.height)}% · (${Math.round(activeBgRectPct.x)}%,${Math.round(activeBgRectPct.y)}%)`
                      : `${Math.round(activeBgCfg.scale * 100)}%`}
                  </span>
                  {bgDragTool === 'frame' ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateBgImageCustomRect({ x: 0, y: 0, width: 100, height: 100 })
                      }
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[12px] transition-colors"
                    >
                      满屏
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        updateBgImageConfig({
                          offsetX: 0,
                          offsetY: 0,
                          scale: 1,
                          rotation: 0,
                        })
                      }
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[12px] transition-colors"
                    >
                      居中
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setBgImageEditingMode(false)}
                    className="px-2.5 py-0.5 rounded bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium text-[12px] transition-colors"
                  >
                    完成
                  </button>
                </div>
              </div>
            );
          })()}

          {/* 每个可见文字块的透明命中区 */}
          {doc.blocks
            .filter((b) => b.visible)
            .map((block) => {
              const { layout } = resolveBlockProps(block, doc);
              const mr = measuredRects[block.id] ?? {
                x: layout.x,
                y: layout.y,
                width: layout.width,
                height: 60,
              };
              const isSelected = selectedBlockId === block.id;
              return (
                <div
                  key={`hit-${block.id}`}
                  onPointerDown={(e) => startMoveBlock(e, block.id)}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    if (!block.locked) {
                      recordSnapshot();
                      setSelectedBlockId(block.id);
                      setEditingBlockId(block.id);
                    }
                  }}
                  style={{
                    position: 'absolute',
                    left: `${mr.x}px`,
                    top: `${mr.y}px`,
                    width: `${mr.width}px`,
                    height: `${mr.height}px`,
                    transform: layout.rotation ? `rotate(${layout.rotation}deg)` : undefined,
                    transformOrigin: 'center center',
                    zIndex: layout.zIndex,
                    cursor: block.locked ? 'not-allowed' : 'move',
                  }}
                  className={`group ${
                    !isSelected ? 'hover:outline hover:outline-1 hover:outline-[#3B82F6]/60' : ''
                  }`}
                />
              );
            })}

          {/* 选中框、坐标气泡与缩放/旋转手柄 */}
          {selectedBlock && selectedResolved && selectedRect && editingBlockId !== selectedBlock.id && (
            <div
              style={{
                position: 'absolute',
                left: `${selectedRect.x}px`,
                top: `${selectedRect.y}px`,
                width: `${selectedRect.width}px`,
                height: `${selectedRect.height}px`,
                transform: selectedResolved.layout.rotation
                  ? `rotate(${selectedResolved.layout.rotation}deg)`
                  : undefined,
                transformOrigin: 'center center',
                zIndex: 999,
                pointerEvents: 'none',
              }}
              className="outline outline-2 outline-[#3B82F6]"
            >
              {/* 顶部尺寸坐标气泡（反向缩放保证字号清晰可读） */}
              <div
                style={{
                  transform: `scale(${1 / viewportScale})`,
                  transformOrigin: 'bottom left',
                }}
                className="absolute -top-7 left-0 bg-[#3B82F6] text-white text-[11px] font-medium px-2 py-0.5 rounded shadow whitespace-nowrap flex items-center gap-2 tabular-nums"
              >
                <span>{selectedBlock.label}</span>
                <span className="opacity-85">
                  X:{selectedResolved.layout.x} Y:{selectedResolved.layout.y} W:{Math.round(selectedRect.width)}
                  {selectedResolved.layout.rotation !== 0 ? ` ${selectedResolved.layout.rotation}°` : ''}
                </span>
              </div>

              {!selectedBlock.locked && (
                <>
                  {/* 底部旋转手柄（与上方坐标气泡错开，避免重叠遮挡） */}
                  <div
                    onPointerDown={(e) => startRotateBlock(e, selectedBlock.id)}
                    style={{
                      pointerEvents: 'auto',
                      transform: `translateX(-50%) scale(${1 / viewportScale})`,
                      transformOrigin: 'top center',
                    }}
                    title="拖拽旋转（按住 Shift 以 15° 吸附）"
                    className="absolute -bottom-8 left-1/2 w-6 h-6 rounded-full bg-[#18191C] border border-[#3B82F6] text-[#93C5FD] hover:bg-[#3B82F6] hover:text-white flex items-center justify-center cursor-grab shadow"
                  >
                    <RotateCw className="w-3 h-3" />
                  </div>

                  {/* 左右宽度调节手柄 */}
                  {selectedResolved.style.writingMode !== 'vertical-rl' && (
                    <>
                      <div
                        onPointerDown={(e) => startResizeWidth(e, selectedBlock.id, 'left')}
                        style={{
                          pointerEvents: 'auto',
                          transform: `translate(-50%, -50%) scale(${1 / viewportScale})`,
                        }}
                        title="拖动调整文本框宽度"
                        className="absolute left-0 top-1/2 w-2.5 h-6 rounded-sm bg-white border border-[#3B82F6] cursor-ew-resize shadow"
                      />
                      <div
                        onPointerDown={(e) => startResizeWidth(e, selectedBlock.id, 'right')}
                        style={{
                          pointerEvents: 'auto',
                          transform: `translate(50%, -50%) scale(${1 / viewportScale})`,
                        }}
                        title="拖动调整文本框宽度"
                        className="absolute right-0 top-1/2 w-2.5 h-6 rounded-sm bg-white border border-[#3B82F6] cursor-ew-resize shadow"
                      />
                    </>
                  )}
                </>
              )}
            </div>
          )}

          {/* 画布双击就地编辑器 */}
          {editingBlock && editingResolved && (
            <textarea
              autoFocus
              value={editingBlock.content}
              onChange={(e) => updateBlockContent(editingBlock.id, e.target.value, true)}
              onBlur={() => setEditingBlockId(null)}
              onPointerDown={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                left: `${editingResolved.layout.x}px`,
                top: `${editingResolved.layout.y}px`,
                width: `${Math.max(200, editingResolved.layout.width)}px`,
                height: `${Math.max(120, (measuredRects[editingBlock.id]?.height ?? 120) + 24)}px`,
                transform: editingResolved.layout.rotation
                  ? `rotate(${editingResolved.layout.rotation}deg)`
                  : undefined,
                transformOrigin: 'center center',
                zIndex: 1000,
                fontFamily: resolveFontStack(
                  editingResolved.style.zhFontId,
                  editingResolved.style.latinFontId
                ),
                fontSize: `${editingResolved.style.fontSize}px`,
                fontWeight: editingResolved.style.fontWeight,
                lineHeight: editingResolved.style.lineHeight,
                letterSpacing: `${editingResolved.style.letterSpacing}em`,
                textAlign: editingResolved.style.align,
                color: resolveThemeColorToken(editingResolved.style.color, theme),
                background: 'rgba(17, 18, 20, 0.25)',
                backdropFilter: 'blur(4px)',
                outline: '2px solid #3B82F6',
                borderRadius: '4px',
                padding: '4px',
                resize: 'none',
              }}
            />
          )}

          {/* 智能吸附洋红色对齐参考线 */}
          {guides.map((g, i) =>
            g.orientation === 'vertical' ? (
              <div
                key={`gv-${i}`}
                style={{
                  position: 'absolute',
                  left: `${g.position}px`,
                  top: 0,
                  bottom: 0,
                  width: `${Math.max(1, 1.5 / viewportScale)}px`,
                  backgroundColor: '#EC4899',
                  pointerEvents: 'none',
                  zIndex: 1001,
                }}
              />
            ) : (
              <div
                key={`gh-${i}`}
                style={{
                  position: 'absolute',
                  top: `${g.position}px`,
                  left: 0,
                  right: 0,
                  height: `${Math.max(1, 1.5 / viewportScale)}px`,
                  backgroundColor: '#EC4899',
                  pointerEvents: 'none',
                  zIndex: 1001,
                }}
              />
            )
          )}
        </div>
      </div>

      {/* 底部极简操作速查条 */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 max-w-[calc(100%-24px)] bg-[#141519]/90 backdrop-blur-md border border-white/[0.09] rounded-full px-3.5 py-1 text-[11px] text-[#8E95A5] flex items-center gap-3 pointer-events-none shadow-[0_8px_24px_rgba(0,0,0,0.5)] whitespace-nowrap overflow-hidden">
        <span className="tabular-nums text-[#E8EAEE] font-medium shrink-0">
          {doc.width} × {doc.height} px
        </span>
        <span className="text-white/15 shrink-0">|</span>
        <span className="truncate">拖动移位 · 拖左右边改宽 · 方向键 1px 微调 · 双击改字 · R 灵感抽卡 · 空格拖画布</span>
      </div>
    </main>
  );
};
