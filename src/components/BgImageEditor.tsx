import React, { useRef, useState } from 'react';
import {
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  Move,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { usePosterStore } from '../store/usePosterStore';
import { resolveTheme, resolveThemeColorToken } from '../config/themes';
import { resolveBgImageRegion, resolveCurrentBgRectPercent } from '../config/bgRegions';
import {
  BG_IMAGE_BLEND_MODES,
  BG_IMAGE_FILTER_PRESETS,
  BG_IMAGE_OVERLAY_STYLES,
  resolveBgImageConfig,
} from '../config/bgImage';
import { BgImageBlendMode, BgImageRegion } from '../types/poster';

type BgTabId = 'crop' | 'tone' | 'blend';

export const BgImageEditor: React.FC = () => {
  const doc = usePosterStore((s) => s.doc);
  const bgImageEditingMode = usePosterStore((s) => s.bgImageEditingMode);
  const setBgImage = usePosterStore((s) => s.setBgImage);
  const setBgImageProps = usePosterStore((s) => s.setBgImageProps);
  const setBgImageEditingMode = usePosterStore((s) => s.setBgImageEditingMode);
  const updateBgImageSettings = usePosterStore((s) => s.updateBgImageSettings);
  const updateBgImageCustomRect = usePosterStore((s) => s.updateBgImageCustomRect);
  const updateBgImageConfig = usePosterStore((s) => s.updateBgImageConfig);
  const applyBgImagePreset = usePosterStore((s) => s.applyBgImagePreset);
  const resetBgImageAdjustments = usePosterStore((s) => s.resetBgImageAdjustments);
  const recordSnapshot = usePosterStore((s) => s.recordSnapshot);

  const bgInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<BgTabId>('crop');

  const theme = resolveTheme(doc);
  const bgRegion = resolveBgImageRegion(doc);
  const rectPct = resolveCurrentBgRectPercent(doc);
  const bgCfg = resolveBgImageConfig(doc);
  const currentBgRegion: BgImageRegion = doc.bgImageRegion ?? 'auto';
  const bgOpacity = doc.bgImageOpacity ?? 1;
  const bgPosX = doc.bgImagePosX ?? 50;
  const bgPosY = doc.bgImagePosY ?? 50;

  const hasCropEdit =
    currentBgRegion === 'custom' ||
    bgCfg.fit !== 'cover' ||
    Math.abs(bgCfg.scale - 1) > 0.01 ||
    Math.abs(bgCfg.offsetX) > 0.1 ||
    Math.abs(bgCfg.offsetY) > 0.1 ||
    Math.abs(bgCfg.rotation) > 0.1 ||
    bgCfg.flipX ||
    bgCfg.flipY;

  const hasToneEdit =
    bgCfg.brightness !== 100 ||
    bgCfg.contrast !== 100 ||
    bgCfg.saturate !== 100 ||
    bgCfg.hueRotate !== 0 ||
    bgCfg.sepia !== 0 ||
    doc.bgImageBlur > 0;

  const hasBlendEdit =
    bgCfg.blendMode !== 'normal' ||
    bgCfg.overlayStyle !== 'solid' ||
    bgCfg.overlayColor !== '#000000' ||
    bgOpacity < 0.99;

  const handleUploadBgImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setBgImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const resolvedOverlayHex = resolveThemeColorToken(bgCfg.overlayColor, theme);
  const safeOverlayColorInput = /^#[0-9a-f]{6}$/i.test(resolvedOverlayHex)
    ? resolvedOverlayHex
    : '#000000';

  return (
    <div className="pt-3 border-t border-white/8 space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#9CA3AF]">
          自定义氛围底图
        </div>
        {doc.bgImage && (
          <button
            type="button"
            onClick={() => resetBgImageAdjustments()}
            title="恢复底图默认构图与调色"
            className="flex items-center gap-1 text-[10.5px] text-[#9CA3AF] hover:text-white transition-colors"
          >
            <RotateCcw className="w-3 h-3" />
            <span>重置</span>
          </button>
        )}
      </div>

      <input
        ref={bgInputRef}
        type="file"
        accept="image/*"
        onChange={handleUploadBgImage}
        className="hidden"
      />

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => bgInputRef.current?.click()}
          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded bg-[#23252A] hover:bg-[#2A2D34] border border-white/10 text-[12px] text-[#E5E7EB] transition-colors"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>{doc.bgImage ? '更换底图' : '上传底图'}</span>
        </button>
        {doc.bgImage && (
          <button
            type="button"
            onClick={() => setBgImage(null)}
            title="移除底图"
            className="p-2 rounded bg-[#23252A] hover:bg-red-500/20 border border-white/10 text-[#9CA3AF] hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {doc.bgImage && (
        <div className="space-y-2.5 pt-0.5">
          {/* 画布直接拖拽缩放按钮 */}
          <button
            type="button"
            onClick={() => setBgImageEditingMode(!bgImageEditingMode)}
            className={`w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded border text-[11.5px] font-medium transition-colors ${
              bgImageEditingMode
                ? 'bg-[#3B82F6] border-[#60A5FA] text-white shadow-[0_0_16px_rgba(59,130,246,0.35)]'
                : 'bg-[#1F2430] hover:bg-[#252D3D] border-[#3B82F6]/35 text-[#93C5FD]'
            }`}
          >
            <Move className="w-3.5 h-3.5" />
            <span>
              {bgImageEditingMode
                ? '退出底图自由调整 (Esc)'
                : '画布自由调底图（拖框位置 + 拉边改面积）'}
            </span>
          </button>

          {/* 3 大底图调整模块标签页 */}
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'crop', label: '构图', active: hasCropEdit },
                { id: 'tone', label: '调色', active: hasToneEdit },
                { id: 'blend', label: '融合', active: hasBlendEdit },
              ] as { id: BgTabId; label: string; active: boolean }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative py-1.5 rounded text-[11.5px] border transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#252830] border-white/25 text-white font-medium'
                    : 'bg-[#191B20] border-white/6 text-[#9CA3AF] hover:text-[#E5E7EB]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.active && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
                )}
              </button>
            ))}
          </div>

          <div className="bg-[#131418] border border-white/8 rounded-md p-2.5 space-y-2.5">
            {activeTab === 'crop' && (
              <>
                {/* 分割区域适配 */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1.5">
                    <span>底图适应区域</span>
                    <span className="text-[10px] text-[#93C5FD] truncate max-w-[140px]">
                      {bgRegion.activeLabel}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 mb-1.5">
                    <button
                      type="button"
                      onClick={() => updateBgImageSettings({ bgImageRegion: 'auto' })}
                      className={`py-1.5 px-1.5 rounded border text-center transition-colors ${
                        currentBgRegion === 'auto'
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                          : 'bg-[#1F2126] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                      }`}
                    >
                      <div className="text-[11px] font-medium">智能贴合</div>
                      <div className="text-[9.5px] opacity-75 truncate">
                        {bgRegion.autoLabel}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateBgImageSettings({ bgImageRegion: 'accent-zone' })
                      }
                      className={`py-1.5 px-1.5 rounded border text-center transition-colors ${
                        currentBgRegion === 'accent-zone'
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                          : 'bg-[#1F2126] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                      }`}
                    >
                      <div className="text-[11px] font-medium truncate">
                        {bgRegion.altLabel}
                      </div>
                      <div className="text-[9.5px] opacity-75">嵌入分割区</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBgImageSettings({ bgImageRegion: 'full' })}
                      className={`py-1.5 px-1.5 rounded border text-center transition-colors ${
                        currentBgRegion === 'full'
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                          : 'bg-[#1F2126] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                      }`}
                    >
                      <div className="text-[11px] font-medium">全画布</div>
                      <div className="text-[9.5px] opacity-75">
                        {bgRegion.hasSplitZone ? '半透保留分割' : '整版铺满'}
                      </div>
                    </button>
                  </div>
                  <div className="grid grid-cols-6 gap-1">
                    {(
                      [
                        { id: 'top', label: '上半' },
                        { id: 'bottom', label: '下半' },
                        { id: 'left', label: '左半' },
                        { id: 'right', label: '右半' },
                        { id: 'inset', label: '画窗' },
                      ] as { id: BgImageRegion; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateBgImageSettings({ bgImageRegion: opt.id })}
                        className={`py-1 rounded border text-[10px] transition-colors ${
                          currentBgRegion === opt.id
                            ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                            : 'bg-[#1F2126] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => updateBgImageCustomRect({})}
                      className={`py-1 rounded border text-[10px] transition-colors ${
                        currentBgRegion === 'custom'
                          ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                          : 'bg-[#1F2126] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                      }`}
                    >
                      自由
                    </button>
                  </div>
                </div>

                {/* 画框占比面积与位置自由调节 */}
                <div className="pt-2 border-t border-white/6 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-[#9CA3AF]">
                    <span>画框占比与位置</span>
                    <span className="text-[10px] text-[#93C5FD] tabular-nums">
                      {Math.round(rectPct.width)}%×{Math.round(rectPct.height)}% · ({Math.round(rectPct.x)}%, {Math.round(rectPct.y)}%)
                    </span>
                  </div>

                  {/* 常用占比一键预设 */}
                  <div className="grid grid-cols-5 gap-1">
                    {[
                      { label: '左35%', rect: { x: 0, y: 0, width: 35, height: 100, borderRadius: 0 } },
                      { label: '右35%', rect: { x: 65, y: 0, width: 35, height: 100, borderRadius: 0 } },
                      { label: '上45%', rect: { x: 0, y: 0, width: 100, height: 45, borderRadius: 0 } },
                      { label: '下45%', rect: { x: 0, y: 55, width: 100, height: 45, borderRadius: 0 } },
                      { label: '画窗', rect: { x: 12, y: 16, width: 76, height: 56, borderRadius: 12 } },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => updateBgImageCustomRect(preset.rect)}
                        className="py-1 rounded border border-white/8 bg-[#181A1F] hover:border-[#3B82F6]/50 hover:text-white text-[10px] text-[#9CA3AF] transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {/* W / H / X / Y 四维滑块 */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                        <span>宽度占比 W</span>
                        <span className="tabular-nums text-white">{Math.round(rectPct.width)}%</span>
                      </div>
                      <input
                        type="range"
                        aria-label="宽度占比 W"
                        min={10}
                        max={100}
                        step={1}
                        value={Math.round(rectPct.width)}
                        onPointerDown={() => recordSnapshot()}
                        onChange={(e) =>
                          updateBgImageCustomRect({ width: Number(e.target.value) }, true)
                        }
                        className="studio-slider w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                        <span>高度占比 H</span>
                        <span className="tabular-nums text-white">{Math.round(rectPct.height)}%</span>
                      </div>
                      <input
                        type="range"
                        aria-label="高度占比 H"
                        min={10}
                        max={100}
                        step={1}
                        value={Math.round(rectPct.height)}
                        onPointerDown={() => recordSnapshot()}
                        onChange={(e) =>
                          updateBgImageCustomRect({ height: Number(e.target.value) }, true)
                        }
                        className="studio-slider w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                        <span>水平位置 X</span>
                        <span className="tabular-nums text-white">{Math.round(rectPct.x)}%</span>
                      </div>
                      <input
                        type="range"
                        aria-label="水平位置 X"
                        min={0}
                        max={90}
                        step={1}
                        value={Math.round(rectPct.x)}
                        onPointerDown={() => recordSnapshot()}
                        onChange={(e) =>
                          updateBgImageCustomRect({ x: Number(e.target.value) }, true)
                        }
                        className="studio-slider w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                        <span>垂直位置 Y</span>
                        <span className="tabular-nums text-white">{Math.round(rectPct.y)}%</span>
                      </div>
                      <input
                        type="range"
                        aria-label="垂直位置 Y"
                        min={0}
                        max={90}
                        step={1}
                        value={Math.round(rectPct.y)}
                        onPointerDown={() => recordSnapshot()}
                        onChange={(e) =>
                          updateBgImageCustomRect({ y: Number(e.target.value) }, true)
                        }
                        className="studio-slider w-full"
                      />
                    </div>
                  </div>

                  {/* 快速对齐 */}
                  <div className="grid grid-cols-6 gap-1">
                    {[
                      { label: '靠左', action: () => updateBgImageCustomRect({ x: 0 }) },
                      {
                        label: '居中',
                        action: () =>
                          updateBgImageCustomRect({
                            x: Math.max(0, Math.round((100 - rectPct.width) / 2)),
                          }),
                      },
                      {
                        label: '靠右',
                        action: () =>
                          updateBgImageCustomRect({
                            x: Math.max(0, Math.round(100 - rectPct.width)),
                          }),
                      },
                      { label: '靠顶', action: () => updateBgImageCustomRect({ y: 0 }) },
                      {
                        label: '垂中',
                        action: () =>
                          updateBgImageCustomRect({
                            y: Math.max(0, Math.round((100 - rectPct.height) / 2)),
                          }),
                      },
                      {
                        label: '靠底',
                        action: () =>
                          updateBgImageCustomRect({
                            y: Math.max(0, Math.round(100 - rectPct.height)),
                          }),
                      },
                    ].map((btn) => (
                      <button
                        key={btn.label}
                        type="button"
                        onClick={btn.action}
                        className="py-1 rounded border border-white/8 bg-[#181A1F] hover:bg-[#23252C] hover:text-white text-[10px] text-[#9CA3AF] transition-colors"
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>

                  {/* 画框圆角 + 层级开关 */}
                  <div className="flex items-center gap-3 pt-0.5">
                    <div className="flex-1">
                      <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                        <span>画框圆角</span>
                        <span className="tabular-nums">{rectPct.borderRadius}px</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={120}
                        step={2}
                        value={rectPct.borderRadius}
                        onPointerDown={() => recordSnapshot()}
                        onChange={(e) =>
                          updateBgImageCustomRect(
                            { borderRadius: Number(e.target.value) },
                            true
                          )
                        }
                        className="studio-slider w-full"
                      />
                    </div>
                    <label className="flex items-center gap-1.5 text-[10.5px] text-[#D1D5DB] cursor-pointer pt-3 shrink-0">
                      <input
                        type="checkbox"
                        checked={Boolean(rectPct.aboveDecorations)}
                        onChange={(e) =>
                          updateBgImageCustomRect({ aboveDecorations: e.target.checked })
                        }
                        className="rounded border-white/20 bg-[#181A1F] text-[#3B82F6]"
                      />
                      <span>置于色块上</span>
                    </label>
                  </div>
                </div>

                {/* 填充方式与镜像翻转 */}
                <div className="pt-2 border-t border-white/6 space-y-2">
                  <div className="text-[10.5px] text-[#9CA3AF]">框内画面微调（裁切与缩放）</div>
                  <div className="flex items-center gap-1.5">
                  <div className="grid grid-cols-2 flex-1 gap-1">
                    <button
                      type="button"
                      onClick={() => updateBgImageConfig({ fit: 'cover' })}
                      className={`py-1 rounded text-[11px] border transition-colors ${
                        bgCfg.fit === 'cover'
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                          : 'bg-[#181A1F] border-white/8 text-[#9CA3AF]'
                      }`}
                    >
                      铺满裁切
                    </button>
                    <button
                      type="button"
                      onClick={() => updateBgImageConfig({ fit: 'contain' })}
                      className={`py-1 rounded text-[11px] border transition-colors ${
                        bgCfg.fit === 'contain'
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                          : 'bg-[#181A1F] border-white/8 text-[#9CA3AF]'
                      }`}
                    >
                      完整显示
                    </button>
                  </div>
                  <button
                    type="button"
                    title="水平翻转"
                    onClick={() => updateBgImageConfig({ flipX: !bgCfg.flipX })}
                    className={`p-1.5 rounded border transition-colors ${
                      bgCfg.flipX
                        ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                        : 'bg-[#181A1F] border-white/8 text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="垂直翻转"
                    onClick={() => updateBgImageConfig({ flipY: !bgCfg.flipY })}
                    className={`p-1.5 rounded border transition-colors ${
                      bgCfg.flipY
                        ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                        : 'bg-[#181A1F] border-white/8 text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    <FlipVertical2 className="w-3.5 h-3.5" />
                  </button>
                  </div>
                </div>

                {/* 缩放与旋转 */}
                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>缩放比例</span>
                    <span className="tabular-nums">{Math.round(bgCfg.scale * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={3}
                    step={0.05}
                    value={bgCfg.scale}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBgImageConfig({ scale: Number(e.target.value) }, true)
                    }
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>旋转角度</span>
                    <span className="tabular-nums">{bgCfg.rotation}°</span>
                  </div>
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    step={1}
                    value={bgCfg.rotation}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBgImageConfig({ rotation: Number(e.target.value) }, true)
                    }
                    className="studio-slider w-full"
                  />
                </div>

                {/* 平移偏移 X/Y */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                      <span>水平平移 X</span>
                      <span className="tabular-nums">{bgCfg.offsetX}%</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={bgCfg.offsetX}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateBgImageConfig({ offsetX: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                      <span>垂直平移 Y</span>
                      <span className="tabular-nums">{bgCfg.offsetY}%</span>
                    </div>
                    <input
                      type="range"
                      min={-50}
                      max={50}
                      step={1}
                      value={bgCfg.offsetY}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateBgImageConfig({ offsetY: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                </div>

                {/* 焦点 X/Y */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                      <span>裁剪焦点 X</span>
                      <span className="tabular-nums">{bgPosX}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={bgPosX}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateBgImageSettings({ bgImagePosX: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                      <span>裁剪焦点 Y</span>
                      <span className="tabular-nums">{bgPosY}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={bgPosY}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateBgImageSettings({ bgImagePosY: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                </div>
              </>
            )}

            {activeTab === 'tone' && (
              <>
                <div>
                  <span className="text-[11px] text-[#9CA3AF] block mb-1.5">
                    一键氛围调色预设
                  </span>
                  <div className="grid grid-cols-3 gap-1">
                    {BG_IMAGE_FILTER_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        title={preset.desc}
                        onClick={() => applyBgImagePreset(preset.id)}
                        className="py-1.5 px-1 rounded border bg-[#191B20] hover:bg-[#232730] border-white/8 hover:border-[#3B82F6]/60 text-[11px] text-[#E5E7EB] transition-colors truncate"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>亮度 Brightness</span>
                    <span className="tabular-nums">{bgCfg.brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={160}
                    step={2}
                    value={bgCfg.brightness}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBgImageConfig({ brightness: Number(e.target.value) }, true)
                    }
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>对比度 Contrast</span>
                    <span className="tabular-nums">{bgCfg.contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={180}
                    step={2}
                    value={bgCfg.contrast}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBgImageConfig({ contrast: Number(e.target.value) }, true)
                    }
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>饱和度 Saturate</span>
                    <span className="tabular-nums">{bgCfg.saturate}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    step={2}
                    value={bgCfg.saturate}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBgImageConfig({ saturate: Number(e.target.value) }, true)
                    }
                    className="studio-slider w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                      <span>色相偏移</span>
                      <span className="tabular-nums">{bgCfg.hueRotate}°</span>
                    </div>
                    <input
                      type="range"
                      min={-180}
                      max={180}
                      step={5}
                      value={bgCfg.hueRotate}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateBgImageConfig({ hueRotate: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                      <span>复古暖调</span>
                      <span className="tabular-nums">{bgCfg.sepia}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={bgCfg.sepia}
                      onPointerDown={() => recordSnapshot()}
                      onChange={(e) =>
                        updateBgImageConfig({ sepia: Number(e.target.value) }, true)
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>高斯模糊 Blur</span>
                    <span className="tabular-nums">{doc.bgImageBlur} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    step={1}
                    value={doc.bgImageBlur}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      setBgImageProps(Number(e.target.value), doc.bgImageDim, true)
                    }
                    className="studio-slider w-full"
                  />
                </div>
              </>
            )}

            {activeTab === 'blend' && (
              <>
                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>底图不透明度</span>
                    <span className="tabular-nums">{Math.round(bgOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.15}
                    max={1}
                    step={0.05}
                    value={bgOpacity}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      updateBgImageSettings({ bgImageOpacity: Number(e.target.value) }, true)
                    }
                    className="studio-slider w-full"
                  />
                </div>

                <label className="block">
                  <span className="text-[11px] text-[#9CA3AF] block mb-1">
                    底图混合模式
                  </span>
                  <select
                    value={bgCfg.blendMode}
                    onChange={(e) =>
                      updateBgImageConfig({
                        blendMode: e.target.value as BgImageBlendMode,
                      })
                    }
                    className="w-full bg-[#111214] border border-white/10 rounded px-2 py-1.5 text-[11.5px] text-[#E5E7EB]"
                  >
                    {BG_IMAGE_BLEND_MODES.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div>
                  <span className="text-[11px] text-[#9CA3AF] block mb-1.5">
                    保护文字遮罩样式
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {BG_IMAGE_OVERLAY_STYLES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => updateBgImageConfig({ overlayStyle: st.id })}
                        className={`py-1.5 px-2 rounded text-[11px] border transition-colors ${
                          bgCfg.overlayStyle === st.id
                            ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                            : 'bg-[#181A1F] border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#9CA3AF] shrink-0">遮罩颜色</span>
                  <div className="flex items-center gap-1.5">
                    {(
                      [
                        ['#000000', '#000000', '纯黑压暗'],
                        ['theme:bg', theme.bg, '主题底色柔雾'],
                        ['theme:accent', theme.accent, '主题强调色染色'],
                      ] as const
                    ).map(([token, hex, tip]) => (
                      <button
                        key={token}
                        type="button"
                        title={tip}
                        onClick={() => updateBgImageConfig({ overlayColor: token })}
                        className={`w-5 h-5 rounded-full border transition-transform ${
                          bgCfg.overlayColor === token
                            ? 'border-[#3B82F6] scale-110 ring-2 ring-[#3B82F6]/40'
                            : 'border-white/25 hover:scale-105'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                    <label
                      title="自由取色"
                      className="w-5 h-5 rounded border border-white/15 bg-[#111214] flex items-center justify-center cursor-pointer overflow-hidden"
                    >
                      <input
                        type="color"
                        value={safeOverlayColorInput}
                        onPointerDown={() => recordSnapshot()}
                        onChange={(e) =>
                          updateBgImageConfig({ overlayColor: e.target.value }, true)
                        }
                        className="w-6 h-6 border-0 bg-transparent p-0 cursor-pointer"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                    <span>遮罩浓度（保护文字可读性）</span>
                    <span className="tabular-nums">
                      {Math.round(doc.bgImageDim * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={0.9}
                    step={0.05}
                    value={doc.bgImageDim}
                    onPointerDown={() => recordSnapshot()}
                    onChange={(e) =>
                      setBgImageProps(doc.bgImageBlur, Number(e.target.value), true)
                    }
                    className="studio-slider w-full"
                  />
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
