import React, { useRef, useState } from 'react';
import {
  BookmarkPlus,
  Check,
  ChevronDown,
  Dices,
  Download,
  FileJson,
  Grid3X3,
  Magnet,
  Maximize2,
  Minus,
  Plus,
  Redo2,
  RotateCcw,
  ScanSearch,
  Undo2,
  Upload,
} from 'lucide-react';
import { usePosterStore } from '../store/usePosterStore';
import { CANVAS_PRESETS } from '../config/canvasPresets';
import { GridOverlayMode } from '../types/poster';
import { exportPosterImage, exportProjectJson, parseProjectJson } from '../utils/exportPoster';

const GRID_OPTIONS: { id: GridOverlayMode; label: string }[] = [
  { id: 'none', label: '无网格' },
  { id: 'swiss-6', label: '6 列瑞士网格' },
  { id: 'swiss-12', label: '12 列精排网格' },
  { id: 'thirds', label: '三分构图线' },
  { id: 'margins', label: '安全边距框' },
];

export const TopToolbar: React.FC = () => {
  const doc = usePosterStore((s) => s.doc);
  const pastCount = usePosterStore((s) => s.past.length);
  const futureCount = usePosterStore((s) => s.future.length);
  const viewportScale = usePosterStore((s) => s.viewportScale);
  const gridOverlay = usePosterStore((s) => s.gridOverlay);
  const snapEnabled = usePosterStore((s) => s.snapEnabled);
  const editingBlockId = usePosterStore((s) => s.editingBlockId);
  const bgImageEditingMode = usePosterStore((s) => s.bgImageEditingMode);

  const undo = usePosterStore((s) => s.undo);
  const redo = usePosterStore((s) => s.redo);
  const setCanvasPreset = usePosterStore((s) => s.setCanvasPreset);
  const setGridOverlay = usePosterStore((s) => s.setGridOverlay);
  const toggleSnapEnabled = usePosterStore((s) => s.toggleSnapEnabled);
  const setViewportScale = usePosterStore((s) => s.setViewportScale);
  const requestFitViewport = usePosterStore((s) => s.requestFitViewport);
  const randomizeLayout = usePosterStore((s) => s.randomizeLayout);
  const setLeftTab = usePosterStore((s) => s.setLeftTab);
  const saveAsCustomTemplate = usePosterStore((s) => s.saveAsCustomTemplate);
  const loadDocument = usePosterStore((s) => s.loadDocument);
  const resetToDefault = usePosterStore((s) => s.resetToDefault);
  const setEditingBlockId = usePosterStore((s) => s.setEditingBlockId);
  const setBgImageEditingMode = usePosterStore((s) => s.setBgImageEditingMode);
  const showToast = usePosterStore((s) => s.showToast);

  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'png' | 'jpeg'>('png');
  const [exportScale, setExportScale] = useState<1 | 2 | 3>(2);
  const [exporting, setExporting] = useState(false);

  const [saveOpen, setSaveOpen] = useState(false);
  const [tplName, setTplName] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    try {
      setExporting(true);
      if (editingBlockId !== null || bgImageEditingMode) {
        setEditingBlockId(null);
        setBgImageEditingMode(false);
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        );
      }
      const el = document.getElementById('poster-export-root');
      if (!el) {
        showToast('未找到画布根节点，导出失败');
        return;
      }
      await exportPosterImage(el, {
        format: exportFormat,
        scale: exportScale,
        filename: doc.name || 'bifang-typo-lab',
        width: doc.width,
        height: doc.height,
      });
      setExportOpen(false);
      showToast(
        `已导出 ${doc.width * exportScale}×${doc.height * exportScale} ${exportFormat.toUpperCase()}`
      );
    } catch (err) {
      console.error(err);
      showToast('导出失败，请检查底图跨域或稍后重试');
    } finally {
      setExporting(false);
    }
  };

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const imported = await parseProjectJson(file);
      loadDocument(imported);
    } catch (err) {
      showToast(err instanceof Error ? err.message : '工程文件解析失败');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveTemplateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    saveAsCustomTemplate(tplName);
    setTplName('');
    setSaveOpen(false);
  };

  return (
    <header className="h-[52px] shrink-0 bg-[#141519]/95 backdrop-blur-md border-b border-white/[0.07] px-3.5 flex items-center justify-between gap-2 select-none z-30 relative whitespace-nowrap shadow-[inset_0_-1px_0_rgba(255,255,255,0.02)]">
      {/* 左侧：比方的排版实验室 · BIFANG 品牌标识与画布尺寸 */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <div className="flex items-center gap-2.5 pr-3 border-r border-white/[0.08]">
          <div className="w-8 h-7 flex items-center justify-center shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}bifang-logo-white.png`}
              alt="比方的排版实验室 BIFANG Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-[13px] font-semibold text-[#F5F6F8] tracking-tight leading-none">
              比方的排版实验室
            </span>
            <span className="text-[9.5px] font-mono font-semibold tracking-[0.22em] text-[#8E95A5] uppercase leading-none mt-1">
              BIFANG
            </span>
          </div>
        </div>

        {/* 画布比例快捷切换 */}
        <div className="flex items-center gap-1.5">
          <div className="relative">
            <select
              aria-label="画布比例预设"
              value={doc.presetId}
              onChange={(e) => setCanvasPreset(e.target.value)}
              className="appearance-none bg-[#1B1D23] hover:bg-[#23262F] text-[12px] text-[#E8EAEE] pl-2.5 pr-6 py-1.5 rounded-md border border-white/[0.08] focus:outline-none focus:border-[#3B82F6] cursor-pointer transition-colors"
            >
              {CANVAS_PRESETS.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} ({preset.ratioLabel})
                </option>
              ))}
              {doc.presetId === 'custom' && <option value="custom">自定义尺寸</option>}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#8E95A5] pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
          </div>
          <span className="hidden 2xl:inline-block text-[11px] text-[#717888] tabular-nums">
            {doc.width} × {doc.height}
          </span>
        </div>
      </div>

      {/* 中间：精工胶囊岛（撤销重做、网格、吸附、缩放） */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="flex items-center gap-1 bg-[#0E0F12] border border-white/[0.07] rounded-lg p-0.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.4)]">
          <button
            type="button"
            onClick={undo}
            disabled={pastCount === 0}
            title="撤销 (Ctrl+Z)"
            className="p-1.5 rounded-md text-[#D1D5DB] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={redo}
            disabled={futureCount === 0}
            title="重做 (Ctrl+Shift+Z)"
            className="p-1.5 rounded-md text-[#D1D5DB] hover:bg-white/[0.08] disabled:opacity-30 disabled:pointer-events-none transition-colors"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-4 bg-white/[0.08] mx-0.5" />

          {/* 辅助网格 */}
          <div className="relative flex items-center">
            <Grid3X3 className="w-3.5 h-3.5 text-[#8E95A5] absolute left-2 pointer-events-none" />
            <select
              aria-label="辅助网格"
              value={gridOverlay}
              onChange={(e) => setGridOverlay(e.target.value as GridOverlayMode)}
              title="辅助网格 (快捷键 G)"
              className={`appearance-none text-[11.5px] pl-6.5 pr-5 py-1 rounded-md transition-colors cursor-pointer focus:outline-none ${
                gridOverlay !== 'none'
                  ? 'bg-[#3B82F6]/20 text-[#93C5FD]'
                  : 'bg-transparent text-[#D1D5DB] hover:bg-white/[0.06]'
              }`}
            >
              {GRID_OPTIONS.map((g) => (
                <option key={g.id} value={g.id} className="bg-[#141519] text-[#E8EAEE]">
                  {g.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-[#8E95A5] pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
          </div>

          {/* 智能吸附 */}
          <button
            type="button"
            onClick={toggleSnapEnabled}
            title="智能对齐吸附"
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] transition-colors ${
              snapEnabled
                ? 'bg-[#3B82F6]/20 text-[#93C5FD]'
                : 'text-[#8E95A5] hover:text-[#E8EAEE] hover:bg-white/[0.06]'
            }`}
          >
            <Magnet className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">吸附</span>
          </button>

          {/* 画布缩放控制 */}
          <div className="hidden sm:flex items-center border-l border-white/[0.08] pl-1 ml-0.5">
            <button
              type="button"
              onClick={() => setViewportScale(viewportScale - 0.08)}
              title="缩小画布"
              className="p-1.5 rounded-md text-[#D1D5DB] hover:bg-white/[0.08] transition-colors"
            >
              <Minus className="w-3 h-3" />
            </button>
            <span className="w-10 text-center text-[11px] text-[#D1D5DB] tabular-nums">
              {Math.round(viewportScale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setViewportScale(viewportScale + 0.08)}
              title="放大画布"
              className="p-1.5 rounded-md text-[#D1D5DB] hover:bg-white/[0.08] transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={requestFitViewport}
              title="适应屏幕"
              className="p-1.5 rounded-md text-[#8E95A5] hover:text-[#E8EAEE] hover:bg-white/[0.08] transition-colors"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* 灵感抽卡快捷按钮 */}
        <button
          type="button"
          onClick={() => randomizeLayout('all')}
          title="随机抽取风格、构图与配色 (快捷键 R)"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11.5px] font-medium bg-[#1B1D23] hover:bg-[#242730] text-[#E8EAEE] border border-white/[0.09] hover:border-[#3B82F6]/60 transition-colors"
        >
          <Dices className="w-3.5 h-3.5 text-[#60A5FA]" />
          <span className="hidden xl:inline">灵感抽卡</span>
        </button>

        {/* 图生模板快捷按钮 */}
        <button
          type="button"
          onClick={() => setLeftTab('replicate')}
          title="上传参考海报自动生成新模板"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11.5px] font-medium bg-[#1B1D23] hover:bg-[#242730] text-[#E8EAEE] border border-white/[0.09] hover:border-[#3B82F6]/60 transition-colors"
        >
          <ScanSearch className="w-3.5 h-3.5 text-[#60A5FA]" />
          <span className="hidden xl:inline">图生模板</span>
        </button>
      </div>

      {/* 右侧：工程与导出 */}
      <div className="flex items-center gap-1.5 shrink-0">
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImportJson}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="导入 JSON 工程"
          className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-md text-[11.5px] text-[#D1D5DB] bg-[#1B1D23] hover:bg-[#242730] border border-white/[0.08] transition-colors"
        >
          <Upload className="w-3.5 h-3.5" />
          <span className="hidden 2xl:inline">导入</span>
        </button>
        <button
          type="button"
          onClick={() => exportProjectJson(doc)}
          title="导出 JSON 工程文件"
          className="hidden md:flex items-center gap-1 px-2 py-1.5 rounded-md text-[11.5px] text-[#D1D5DB] bg-[#1B1D23] hover:bg-[#242730] border border-white/[0.08] transition-colors"
        >
          <FileJson className="w-3.5 h-3.5" />
          <span className="hidden 2xl:inline">存工程</span>
        </button>

        {/* 另存为模板 */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setSaveOpen((v) => !v);
              setExportOpen(false);
            }}
            title="另存为我的自定义模板"
            className="flex items-center gap-1 px-2 py-1.5 rounded-md text-[11.5px] text-[#D1D5DB] bg-[#1B1D23] hover:bg-[#242730] border border-white/[0.08] transition-colors"
          >
            <BookmarkPlus className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">存为模板</span>
          </button>

          {saveOpen && (
            <form
              onSubmit={handleSaveTemplateSubmit}
              className="absolute right-0 top-full mt-2 w-64 bg-[#1A1C23] border border-white/12 rounded-xl shadow-[0_16px_40px_rgba(0,0,0,0.65)] p-3 z-50"
            >
              <div className="text-[12px] font-medium text-[#F5F6F8] mb-2">
                保存当前版式为我的模板
              </div>
              <input
                type="text"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="输入模板名称，如：展讯黑红"
                autoFocus
                className="w-full bg-[#0E0F12] border border-white/10 rounded-md px-2.5 py-1.5 text-[12px] text-[#F5F6F8] focus:outline-none focus:border-[#3B82F6] mb-2.5"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setSaveOpen(false)}
                  className="px-2.5 py-1 rounded text-[11px] text-[#8E95A5] hover:text-[#E8EAEE]"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded text-[11px] bg-[#3B82F6] hover:bg-[#2563EB] text-white font-medium flex items-center gap-1"
                >
                  <Check className="w-3 h-3" /> 保存
                </button>
              </div>
            </form>
          )}
        </div>

        <button
          type="button"
          onClick={resetToDefault}
          title="恢复默认示例"
          className="p-1.5 rounded-md text-[#8E95A5] hover:text-[#E8EAEE] hover:bg-white/[0.08] transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        {/* 导出高清海报按钮 */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setExportOpen((v) => !v);
              setSaveOpen(false);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-semibold bg-gradient-to-b from-[#458CF9] to-[#2B6FE8] hover:from-[#5698FA] hover:to-[#3278F0] text-white shadow-[0_2px_10px_rgba(59,130,246,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出海报</span>
          </button>

          {exportOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-[#1F2126] border border-white/12 rounded-lg shadow-2xl p-3.5 z-50">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[12px] font-semibold text-[#F3F4F6]">导出高清图片</span>
                <span className="text-[11px] text-[#9CA3AF] tabular-nums">
                  {doc.width * exportScale} × {doc.height * exportScale} px
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <div className="text-[11px] text-[#9CA3AF] mb-1.5">图片格式</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['png', 'jpeg'] as const).map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => setExportFormat(fmt)}
                        className={`py-1.5 rounded text-[12px] font-medium border transition-colors ${
                          exportFormat === fmt
                            ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                            : 'bg-[#111214]/60 border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                        }`}
                      >
                        {fmt.toUpperCase()} {fmt === 'png' ? '(无损)' : '(轻量)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-[#9CA3AF] mb-1.5">分辨率倍率</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {([1, 2, 3] as const).map((sc) => (
                      <button
                        key={sc}
                        type="button"
                        onClick={() => setExportScale(sc)}
                        className={`py-1.5 rounded text-[12px] font-medium tabular-nums border transition-colors ${
                          exportScale === sc
                            ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                            : 'bg-[#111214]/60 border-white/8 text-[#9CA3AF] hover:text-[#E5E7EB]'
                        }`}
                      >
                        {sc}x
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExport}
                  className="w-full py-2 rounded bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-50 text-white text-[12px] font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  {exporting ? '正在渲染高清导出...' : `立即下载 ${exportFormat.toUpperCase()}`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
