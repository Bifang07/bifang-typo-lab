import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Dices,
  Eye,
  EyeOff,
  Layers,
  LayoutTemplate,
  Lock,
  Plus,
  RotateCcw,
  ScanSearch,
  Shuffle,
  Trash2,
  Unlock,
} from 'lucide-react';
import { usePosterStore } from '../store/usePosterStore';
import { getTemplateVariant, MASTER_TEMPLATES, resolveBlockProps } from '../config/templates';
import { ReplicatePanel } from './ReplicatePanel';
import { TemplateThumbnail } from './TemplateThumbnail';

type StyleCategory = 'all' | 'classic' | 'trend' | 'experimental';

const STYLE_CATEGORIES: { id: StyleCategory; label: string; ids?: string[] }[] = [
  { id: 'all', label: '全部' },
  {
    id: 'classic',
    label: '经典出版',
    ids: ['swiss-grid', 'editorial-serif', 'zen-vertical', 'exhibition-print', 'gallery-minimal'],
  },
  {
    id: 'trend',
    label: '视觉潮流',
    ids: ['brutalist-kinetic', 'cyber-spec', 'matte-frame', 'arch-index'],
  },
  {
    id: 'experimental',
    label: '艺术实验',
    ids: [
      'ink-alchemy',
      'acid-neon',
      'pop-collage',
      'echo-bleed',
      'kinetic-slash',
      'orbit-scatter',
      'acid-monolith',
    ],
  },
];

export const LeftSidebar: React.FC = () => {
  const [styleCategory, setStyleCategory] = useState<StyleCategory>('all');
  const doc = usePosterStore((s) => s.doc);
  const leftTab = usePosterStore((s) => s.leftTab);
  const selectedBlockId = usePosterStore((s) => s.selectedBlockId);
  const keepLayoutOnTemplateSwitch = usePosterStore((s) => s.keepLayoutOnTemplateSwitch);
  const savedTemplates = usePosterStore((s) => s.savedTemplates);
  const generatedTemplates = usePosterStore((s) => s.generatedTemplates);

  const setLeftTab = usePosterStore((s) => s.setLeftTab);
  const applyTemplate = usePosterStore((s) => s.applyTemplate);
  const applyLayoutVariant = usePosterStore((s) => s.applyLayoutVariant);
  const applyGeneratedTemplate = usePosterStore((s) => s.applyGeneratedTemplate);
  const randomizeLayout = usePosterStore((s) => s.randomizeLayout);
  const toggleKeepLayoutOnTemplateSwitch = usePosterStore(
    (s) => s.toggleKeepLayoutOnTemplateSwitch
  );
  const setSelectedBlockId = usePosterStore((s) => s.setSelectedBlockId);
  const addCustomBlock = usePosterStore((s) => s.addCustomBlock);
  const deleteBlock = usePosterStore((s) => s.deleteBlock);
  const toggleBlockVisible = usePosterStore((s) => s.toggleBlockVisible);
  const toggleBlockLocked = usePosterStore((s) => s.toggleBlockLocked);
  const reorderBlock = usePosterStore((s) => s.reorderBlock);
  const updateBlockContent = usePosterStore((s) => s.updateBlockContent);
  const resetAllLayouts = usePosterStore((s) => s.resetAllLayouts);
  const applyCustomTemplate = usePosterStore((s) => s.applyCustomTemplate);
  const deleteCustomTemplate = usePosterStore((s) => s.deleteCustomTemplate);
  const recordSnapshot = usePosterStore((s) => s.recordSnapshot);

  // 按图层 zIndex 降序展示
  const orderedBlocks = [...doc.blocks].sort((a, b) => {
    const za = resolveBlockProps(a, doc).layout.zIndex;
    const zb = resolveBlockProps(b, doc).layout.zIndex;
    return zb - za;
  });

  const hasAnyOverride = doc.blocks.some((b) => Object.keys(b.layoutOverrides).length > 0);
  const activeCategoryMeta = STYLE_CATEGORIES.find((c) => c.id === styleCategory);
  const filteredTemplates =
    activeCategoryMeta && activeCategoryMeta.ids
      ? MASTER_TEMPLATES.filter((t) => activeCategoryMeta.ids!.includes(t.id))
      : MASTER_TEMPLATES;

  return (
    <aside className="w-[296px] shrink-0 studio-panel-surface border-r border-white/[0.07] flex flex-col h-full select-none z-20">
      {/* 顶部 Tab 切换 */}
      <div className="p-2.5 border-b border-white/[0.07]">
        <div className="grid grid-cols-3 bg-[#0E0F12] rounded-lg p-0.5 border border-white/[0.06]">
          <button
            type="button"
            onClick={() => setLeftTab('templates')}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11.5px] font-medium transition-all ${
              leftTab === 'templates'
                ? 'bg-[#21242D] text-white shadow-[0_1px_4px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)]'
                : 'text-[#8E95A5] hover:text-[#E8EAEE]'
            }`}
          >
            <LayoutTemplate className="w-3.5 h-3.5" />
            <span>模板</span>
          </button>
          <button
            type="button"
            onClick={() => setLeftTab('content')}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11.5px] font-medium transition-all ${
              leftTab === 'content'
                ? 'bg-[#21242D] text-white shadow-[0_1px_4px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)]'
                : 'text-[#8E95A5] hover:text-[#E8EAEE]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>文案</span>
          </button>
          <button
            type="button"
            onClick={() => setLeftTab('replicate')}
            className={`flex items-center justify-center gap-1 py-1.5 rounded-md text-[11.5px] font-medium transition-all ${
              leftTab === 'replicate'
                ? 'bg-[#21242D] text-white shadow-[0_1px_4px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.06)]'
                : 'text-[#8E95A5] hover:text-[#E8EAEE]'
            }`}
          >
            <ScanSearch className="w-3.5 h-3.5" />
            <span>生模板</span>
          </button>
        </div>
      </div>

      {/* 内容滚动区 */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {leftTab === 'replicate' ? (
          <ReplicatePanel />
        ) : leftTab === 'templates' ? (
          <>
            {/* 灵感抽卡快捷条 */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => randomizeLayout('all')}
                title={`跨全部 ${MASTER_TEMPLATES.reduce((sum, t) => sum + t.variants.length, 0)} 套构图、配色与纹理随机抽卡 (快捷键 R)`}
                className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-gradient-to-b from-[#458CF9] to-[#2B6FE8] hover:from-[#5698FA] hover:to-[#3278F0] text-white text-[12px] font-medium shadow-[0_2px_10px_rgba(59,130,246,0.3),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all"
              >
                <Dices className="w-3.5 h-3.5" />
                <span>灵感抽卡 (R)</span>
              </button>
              <button
                type="button"
                onClick={() => randomizeLayout('current-style')}
                title="保持当前流派，随机切换本风格下的其他构图变体"
                className="flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg bg-[#1B1D23] hover:bg-[#242730] border border-white/[0.09] text-[#E8EAEE] text-[12px] font-medium transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5 text-[#60A5FA]" />
                <span>同风格换构图</span>
              </button>
            </div>

            {/* 保留手调位置紧凑切换条 */}
            <div className="bg-[#1A1C22] border border-white/[0.07] rounded-lg px-2.5 py-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[11.5px] font-medium text-[#E8EAEE]">
                    换模板时保留手调位置
                  </div>
                  <div className="text-[10px] text-[#788091] truncate mt-0.5">
                    {keepLayoutOnTemplateSwitch
                      ? '锁定手调坐标宽高，仅换字体配色'
                      : '自动重排为新大师网格构图'}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={keepLayoutOnTemplateSwitch}
                  onClick={toggleKeepLayoutOnTemplateSwitch}
                  className={`w-8 h-4.5 rounded-full transition-colors relative shrink-0 ${
                    keepLayoutOnTemplateSwitch ? 'bg-[#3B82F6]' : 'bg-white/15'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                      keepLayoutOnTemplateSwitch ? 'translate-x-3.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* 流派快捷筛选胶囊 */}
            <div className="grid grid-cols-4 gap-1 bg-[#0E0F12] p-0.5 rounded-lg border border-white/[0.06]">
              {STYLE_CATEGORIES.map((cat) => {
                const active = styleCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setStyleCategory(cat.id)}
                    className={`py-1 rounded-md text-[10.5px] font-medium transition-all ${
                      active
                        ? 'bg-[#21242D] text-white shadow-sm'
                        : 'text-[#8E95A5] hover:text-[#E8EAEE]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* 大师模板卡片（含 16 套差异化专属 SVG 缩略图） */}
            <div className="space-y-2">
              <div className="text-[11px] font-medium text-[#788091] tracking-wide px-0.5 flex items-center justify-between">
                <span>大师排版范式 ({filteredTemplates.length})</span>
                <span className="tabular-nums">
                  共 {filteredTemplates.reduce((sum, t) => sum + t.variants.length, 0)} 套构图
                </span>
              </div>
              {filteredTemplates.map((tpl) => {
                const isActive = doc.templateId === tpl.id;
                const activeVariant = getTemplateVariant(tpl.id, doc.layoutVariantId);
                return (
                  <div
                    key={tpl.id}
                    className={`rounded-xl border studio-card ${
                      isActive
                        ? 'bg-[#1F2430] border-[#3B82F6]/80 shadow-[0_6px_20px_rgba(37,99,235,0.16),0_0_0_1px_rgba(59,130,246,0.22)]'
                        : 'bg-[#1A1C22] border-white/[0.06] hover:border-white/[0.15] hover:bg-[#20232B]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => applyTemplate(tpl.id)}
                      className="w-full text-left p-2.5 group"
                    >
                      <div className="flex items-start gap-2.5">
                        <TemplateThumbnail
                          templateId={tpl.id}
                          previewColors={tpl.previewColors}
                          isActive={isActive}
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-[12.5px] font-semibold text-[#F5F6F8] truncate">
                              {tpl.name}
                            </span>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded-full shrink-0 tabular-nums ${
                                isActive
                                  ? 'bg-[#3B82F6]/20 text-[#93C5FD] border border-[#3B82F6]/30'
                                  : 'bg-white/[0.06] text-[#9CA3AF]'
                              }`}
                            >
                              {tpl.variants.length} 构图
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[#788091] font-medium mt-0.5 truncate">
                            {tpl.enName} · {tpl.tag}
                          </div>
                          <p className="text-[11px] text-[#9BA3B4] mt-1 leading-relaxed line-clamp-2">
                            {tpl.description}
                          </p>
                        </div>
                      </div>
                    </button>

                    {/* 选中时展开该流派下的构图变体 */}
                    {isActive && (
                      <div className="px-2.5 pb-2.5 pt-2 border-t border-white/[0.07] space-y-1.5">
                        <div
                          className={`grid gap-1.5 ${
                            tpl.variants.length >= 4 ? 'grid-cols-2' : 'grid-cols-3'
                          }`}
                        >
                          {tpl.variants.map((variant) => {
                            const varActive = activeVariant.id === variant.id;
                            return (
                              <button
                                key={variant.id}
                                type="button"
                                onClick={() => applyLayoutVariant(variant.id)}
                                title={variant.summary}
                                className={`py-1.5 px-2 rounded-md text-[11px] font-medium border text-center truncate transition-all flex items-center justify-center gap-1.5 ${
                                  varActive
                                    ? 'bg-[#3B82F6]/22 border-[#3B82F6]/80 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                                    : 'bg-[#12141A] border-white/[0.07] text-[#9BA3B4] hover:text-white hover:border-white/20'
                                }`}
                              >
                                {varActive && (
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA] shrink-0" />
                                )}
                                <span className="truncate">{variant.name}</span>
                              </button>
                            );
                          })}
                        </div>
                        <div className="text-[10.5px] text-[#9BA3B4] leading-snug px-0.5">
                          {activeVariant.summary}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 参考图生成的模板快捷区 */}
            {generatedTemplates.length > 0 && (
              <div className="pt-2 border-t border-white/8 space-y-2">
                <div className="text-[11px] font-medium text-[#71717A] uppercase tracking-wider px-0.5 flex items-center justify-between">
                  <span>参考图生成的模板 ({generatedTemplates.length})</span>
                  <button
                    type="button"
                    onClick={() => setLeftTab('replicate')}
                    className="text-[10.5px] text-[#93C5FD] hover:text-white normal-case"
                  >
                    + 新建
                  </button>
                </div>
                <div className="space-y-1.5">
                  {generatedTemplates.map((tpl) => {
                    const isCur =
                      doc.templateId === 'generated' &&
                      doc.generatedTemplate?.id === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() =>
                          applyGeneratedTemplate(tpl, {
                            syncCanvasSize: true,
                            saveToLibrary: false,
                          })
                        }
                        className={`w-full flex items-center gap-2 rounded-md px-2 py-1.5 border text-left transition-colors ${
                          isCur
                            ? 'bg-[#23262E] border-[#3B82F6]'
                            : 'bg-[#1D1F24] border-white/8 hover:border-white/20'
                        }`}
                      >
                        {tpl.thumbnail ? (
                          <img
                            src={tpl.thumbnail}
                            alt={tpl.name}
                            className="w-7 h-9 object-cover rounded border border-white/12 shrink-0"
                          />
                        ) : (
                          <div
                            className="w-7 h-9 rounded border border-white/12 shrink-0"
                            style={{ backgroundColor: tpl.palette.bg }}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="text-[12px] font-medium text-[#E5E7EB] truncate">
                            {tpl.name}
                          </div>
                          <div className="text-[10px] text-[#71717A] truncate">
                            {tpl.featuresSummary.slice(0, 2).join(' · ')}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 我的自定义模板 */}
            <div className="pt-2 border-t border-white/8 space-y-2">
              <div className="text-[11px] font-medium text-[#71717A] uppercase tracking-wider px-0.5">
                我的自定义模板 ({savedTemplates.length})
              </div>
              {savedTemplates.length === 0 ? (
                <div className="text-[11px] text-[#71717A] bg-[#141518] border border-dashed border-white/8 rounded-lg p-3 text-center leading-relaxed">
                  调整好满意的构图后，点击顶部「存为模板」即可沉淀自己的排版库。
                </div>
              ) : (
                <div className="space-y-1.5">
                  {savedTemplates.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 bg-[#1D1F24] border border-white/8 rounded-md px-2.5 py-2 hover:border-white/20"
                    >
                      <button
                        type="button"
                        onClick={() => applyCustomTemplate(item.id)}
                        className="text-left min-w-0 flex-1"
                      >
                        <div className="text-[12px] font-medium text-[#E5E7EB] truncate">
                          {item.name}
                        </div>
                        <div className="text-[10px] text-[#71717A] tabular-nums">
                          {item.document.width}×{item.document.height}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCustomTemplate(item.id)}
                        title="删除自建模板"
                        className="p-1 text-[#71717A] hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            {/* 文案与图层操作头 */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={addCustomBlock}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-md bg-[#3B82F6] hover:bg-[#2563EB] text-white text-[12px] font-medium transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>新增自由文字块</span>
              </button>
              {hasAnyOverride && (
                <button
                  type="button"
                  onClick={resetAllLayouts}
                  title="重置所有文字块位置到模板基准"
                  className="p-1.5 rounded-md bg-[#23252A] hover:bg-[#2A2D34] text-[#D1D5DB] border border-white/8 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="text-[10.5px] text-[#71717A] bg-[#141518] border border-white/6 rounded px-2.5 py-1.5 leading-relaxed">
              语法提示：<code className="text-[#93C5FD]">==高亮==</code> 可套用荧光/胶囊强调，
              <code className="text-[#93C5FD]">**加粗**</code> 自动套用主题强调色。
            </div>

            {/* 图层列表 + 文案直填 */}
            <div className="space-y-2">
              {orderedBlocks.map((block, index) => {
                const isSelected = selectedBlockId === block.id;
                const hasMoved = Object.keys(block.layoutOverrides).length > 0;
                return (
                  <div
                    key={block.id}
                    onClick={() => setSelectedBlockId(block.id)}
                    className={`rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-[#23262E] border-[#3B82F6]/70'
                        : 'bg-[#1B1D22] border-white/6 hover:border-white/14'
                    } ${!block.visible ? 'opacity-55' : ''}`}
                  >
                    {/* 图层头 */}
                    <div className="flex items-center justify-between px-2.5 py-1.5 border-b border-white/6">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[12px] font-medium text-[#E5E7EB] truncate">
                          {block.label}
                        </span>
                        {hasMoved && block.slot !== 'custom' && (
                          <span
                            title="已手动调整位置"
                            className="w-1.5 h-1.5 rounded-full bg-[#3B82F6] shrink-0"
                          />
                        )}
                      </div>

                      <div
                        className="flex items-center gap-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => reorderBlock(block.id, 'up')}
                          disabled={index === 0}
                          title="上移图层"
                          className="p-1 text-[#9CA3AF] hover:text-white disabled:opacity-25"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => reorderBlock(block.id, 'down')}
                          disabled={index === orderedBlocks.length - 1}
                          title="下移图层"
                          className="p-1 text-[#9CA3AF] hover:text-white disabled:opacity-25"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBlockLocked(block.id)}
                          title={block.locked ? '解锁图层' : '锁定图层'}
                          className={`p-1 ${
                            block.locked ? 'text-amber-400' : 'text-[#9CA3AF] hover:text-white'
                          }`}
                        >
                          {block.locked ? (
                            <Lock className="w-3 h-3" />
                          ) : (
                            <Unlock className="w-3 h-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleBlockVisible(block.id)}
                          title={block.visible ? '隐藏图层' : '显示图层'}
                          className="p-1 text-[#9CA3AF] hover:text-white"
                        >
                          {block.visible ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                        </button>
                        {block.slot === 'custom' && (
                          <button
                            type="button"
                            onClick={() => deleteBlock(block.id)}
                            title="删除自由文字块"
                            className="p-1 text-[#9CA3AF] hover:text-red-400"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* 文案快捷输入框 */}
                    <div className="p-2" onClick={(e) => e.stopPropagation()}>
                      <textarea
                        rows={block.slot === 'title' || block.slot === 'body' ? 3 : 2}
                        value={block.content}
                        onFocus={() => {
                          setSelectedBlockId(block.id);
                          recordSnapshot();
                        }}
                        onChange={(e) => updateBlockContent(block.id, e.target.value, true)}
                        placeholder="输入文案..."
                        className="w-full bg-[#121316] border border-white/8 rounded px-2 py-1.5 text-[12px] text-[#E5E7EB] leading-relaxed resize-y focus:outline-none focus:border-[#3B82F6] placeholder:text-[#52525B]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
