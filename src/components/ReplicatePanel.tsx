import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  ImagePlus,
  Palette,
  RefreshCw,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { usePosterStore } from '../store/usePosterStore';
import {
  generateTemplateFromImage,
  generateTemplateWithVisionAI,
} from '../utils/imageReplicate';
import { GeneratedTemplate } from '../types/poster';

const AI_CONFIG_KEY = 'typo-poster-studio:vision-ai-config:v1';

const VISION_PRESETS = [
  {
    label: '智谱免费',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4',
    model: 'glm-4v-flash',
  },
  {
    label: '硅基流动',
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2.5-VL-72B-Instruct',
  },
  {
    label: '通义千问',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-vl-max',
  },
  {
    label: 'Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.5-flash',
  },
  {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
];

interface SavedAIConfig {
  baseUrl: string;
  model: string;
  apiKey: string;
  replaceText: boolean;
}

function loadAIConfig(): SavedAIConfig {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedAIConfig>;
      return {
        baseUrl: parsed.baseUrl || 'https://api.openai.com/v1',
        model: parsed.model || 'gpt-4o-mini',
        apiKey: parsed.apiKey || '',
        replaceText: Boolean(parsed.replaceText),
      };
    }
  } catch {
    // ignore
  }
  return {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    apiKey: '',
    replaceText: false,
  };
}

export const ReplicatePanel: React.FC = () => {
  const doc = usePosterStore((s) => s.doc);
  const referenceImage = usePosterStore((s) => s.referenceImage);
  const referenceOverlayVisible = usePosterStore((s) => s.referenceOverlayVisible);
  const referenceOverlayOpacity = usePosterStore((s) => s.referenceOverlayOpacity);
  const referenceOverlayBlend = usePosterStore((s) => s.referenceOverlayBlend);
  const generatedTemplates = usePosterStore((s) => s.generatedTemplates);

  const setReferenceImage = usePosterStore((s) => s.setReferenceImage);
  const setReferenceOverlay = usePosterStore((s) => s.setReferenceOverlay);
  const applyGeneratedTemplate = usePosterStore((s) => s.applyGeneratedTemplate);
  const renameGeneratedTemplate = usePosterStore((s) => s.renameGeneratedTemplate);
  const deleteGeneratedTemplate = usePosterStore((s) => s.deleteGeneratedTemplate);
  const applyExtractedPaletteOnly = usePosterStore((s) => s.applyExtractedPaletteOnly);
  const showToast = usePosterStore((s) => s.showToast);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [generating, setGenerating] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [syncCanvasSize, setSyncCanvasSize] = useState(true);
  const [variantSeed, setVariantSeed] = useState(0);
  const [latestGenerated, setLatestGenerated] = useState<GeneratedTemplate | null>(
    () => (doc.templateId === 'generated' ? doc.generatedTemplate ?? null : null)
  );

  const [aiOpen, setAiOpen] = useState(false);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [aiConfig, setAiConfig] = useState<SavedAIConfig>(() => loadAIConfig());
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(aiConfig));
    } catch {
      // ignore
    }
  }, [aiConfig]);

  const handleProcessDataUrl = useCallback(
    async (dataUrl: string, seed = 0) => {
      setGenerating(true);
      setAiError(null);
      setReferenceImage(dataUrl);
      try {
        const tpl = await generateTemplateFromImage(dataUrl, seed);
        setLatestGenerated(tpl);
        applyGeneratedTemplate(tpl, { syncCanvasSize, saveToLibrary: true });
      } catch (err) {
        showToast(err instanceof Error ? err.message : '参考图生成模板失败');
      } finally {
        setGenerating(false);
      }
    },
    [applyGeneratedTemplate, setReferenceImage, showToast, syncCanvasSize]
  );

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showToast('请上传图片文件（PNG / JPG / WebP）');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setVariantSeed(0);
          void handleProcessDataUrl(reader.result, 0);
        }
      };
      reader.readAsDataURL(file);
    },
    [handleProcessDataUrl, showToast]
  );

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            handleFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFile]);

  const handleRegenerateVariant = () => {
    if (!referenceImage) return;
    const nextSeed = variantSeed + 1;
    setVariantSeed(nextSeed);
    void handleProcessDataUrl(referenceImage, nextSeed);
  };

  const handleRunAI = async () => {
    if (!referenceImage) {
      showToast('请先上传参考海报图片');
      return;
    }
    setAiLoading(true);
    setAiError(null);
    try {
      const { template, ocrContents } = await generateTemplateWithVisionAI(
        referenceImage,
        aiConfig
      );
      setLatestGenerated(template);
      applyGeneratedTemplate(template, {
        syncCanvasSize,
        ocrContents: aiConfig.replaceText ? ocrContents : undefined,
        saveToLibrary: true,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'AI 生成模板失败';
      setAiError(msg);
      showToast(msg);
    } finally {
      setAiLoading(false);
    }
  };

  const activeGenerated =
    doc.templateId === 'generated' && doc.generatedTemplate
      ? doc.generatedTemplate
      : latestGenerated;

  return (
    <div className="space-y-3">
      {/* 上传与粘贴区 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
        className="hidden"
      />

      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={`border border-dashed rounded-lg p-3.5 text-center cursor-pointer transition-colors ${
          dragOver
            ? 'border-[#3B82F6] bg-[#3B82F6]/10'
            : 'border-white/15 bg-[#141518] hover:border-white/30 hover:bg-[#191B20]'
        }`}
      >
        <ImagePlus className="w-5 h-5 text-[#93C5FD] mx-auto mb-1.5" />
        <div className="text-[12px] font-medium text-[#E5E7EB]">
          {generating
            ? '正在提取结构并生成模板...'
            : referenceImage
            ? '再上传一张参考图，继续生成新模板'
            : '上传参考海报，自动生成全新模板'}
        </div>
        <div className="text-[10.5px] text-[#71717A] mt-1 leading-relaxed">
          支持拖入或 <code className="text-[#93C5FD]">Ctrl+V</code> 粘贴截图
          <br />
          自动切分版面区块、色板与装饰线，直接入库复用
        </div>
      </div>

      {/* 同步画布比例选项 */}
      <label className="flex items-center justify-between bg-[#1B1D22] border border-white/8 rounded-md px-2.5 py-2 text-[11px] text-[#D1D5DB] cursor-pointer">
        <span>生成模板时同步参考图画布比例</span>
        <input
          type="checkbox"
          checked={syncCanvasSize}
          onChange={(e) => setSyncCanvasSize(e.target.checked)}
          className="accent-[#3B82F6]"
        />
      </label>

      {/* 当前生成的动态模板信息卡 */}
      {activeGenerated && (
        <div className="bg-[#1B1D22] border border-[#3B82F6]/50 rounded-lg p-2.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            {activeGenerated.thumbnail && (
              <img
                src={activeGenerated.thumbnail}
                alt="参考图缩略图"
                className="w-12 h-16 object-cover rounded border border-white/12 shrink-0 bg-[#0D0E10]"
              />
            )}
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#3B82F6]/20 text-[#93C5FD] font-medium flex items-center gap-1">
                  <Wand2 className="w-2.5 h-2.5" />
                  {activeGenerated.source === 'vision-ai' ? 'AI 视觉建模' : 'XY-Cut 视觉生成'}
                </span>
                <span className="text-[10px] text-[#71717A] tabular-nums">
                  {activeGenerated.aspectWidth}×{activeGenerated.aspectHeight}
                </span>
              </div>

              <input
                type="text"
                value={activeGenerated.name}
                onChange={(e) =>
                  renameGeneratedTemplate(activeGenerated.id, e.target.value)
                }
                aria-label="生成模板名称"
                className="w-full bg-[#111214] border border-white/10 rounded px-2 py-1 text-[12px] font-medium text-[#F3F4F6] focus:outline-none focus:border-[#3B82F6]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {activeGenerated.featuresSummary.map((feat) => (
              <span
                key={feat}
                className="text-[10px] px-1.5 py-0.5 rounded bg-white/6 text-[#D1D5DB]"
              >
                {feat}
              </span>
            ))}
          </div>

          {/* 4 色色板 + 操作 */}
          <div className="pt-1.5 border-t border-white/6 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-[#9CA3AF] flex items-center gap-1">
                <Palette className="w-3 h-3" /> 提取色板
              </span>
              <button
                type="button"
                onClick={() => applyExtractedPaletteOnly(activeGenerated.palette)}
                className="text-[10.5px] text-[#93C5FD] hover:text-white"
              >
                仅套用配色
              </button>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['底色', activeGenerated.palette.bg],
                  ['主字', activeGenerated.palette.primary],
                  ['辅字', activeGenerated.palette.secondary],
                  ['强调', activeGenerated.palette.accent],
                ] as const
              ).map(([label, hex]) => (
                <div
                  key={label}
                  className="bg-[#111214] border border-white/8 rounded p-1 text-center"
                >
                  <div
                    className="h-3 w-full rounded-sm border border-white/15 mb-0.5"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="text-[9.5px] text-[#9CA3AF]">{label}</div>
                </div>
              ))}
            </div>

            {referenceImage && (
              <button
                type="button"
                onClick={handleRegenerateVariant}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded bg-[#23262E] hover:bg-[#2B2F3A] border border-white/10 text-[11.5px] text-[#E5E7EB] transition-colors"
              >
                <RefreshCw className="w-3 h-3 text-[#93C5FD]" />
                <span>基于原图换一套字体/高亮变体</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 参考图生成的模板库（可随时切换复用） */}
      <div className="space-y-1.5 pt-1">
        <div className="text-[11px] font-medium text-[#71717A] uppercase tracking-wider px-0.5 flex items-center justify-between">
          <span>参考图生成的模板库</span>
          <span className="tabular-nums">{generatedTemplates.length} 套</span>
        </div>

        {generatedTemplates.length === 0 ? (
          <div className="text-[11px] text-[#71717A] bg-[#141518] border border-dashed border-white/8 rounded-lg p-3 text-center leading-relaxed">
            上传任意海报截图，系统会自动提炼构图与色板并保存为专属模板，方便后续换文案一键复用。
          </div>
        ) : (
          <div className="space-y-1.5">
            {generatedTemplates.map((tpl) => {
              const isCurrent =
                doc.templateId === 'generated' && doc.generatedTemplate?.id === tpl.id;
              return (
                <div
                  key={tpl.id}
                  className={`flex items-center justify-between gap-2 rounded-lg p-2 border transition-colors ${
                    isCurrent
                      ? 'bg-[#23262E] border-[#3B82F6]'
                      : 'bg-[#1B1D22] border-white/8 hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      applyGeneratedTemplate(tpl, {
                        syncCanvasSize,
                        saveToLibrary: false,
                      })
                    }
                    className="flex items-center gap-2 min-w-0 flex-1 text-left"
                  >
                    {tpl.thumbnail ? (
                      <img
                        src={tpl.thumbnail}
                        alt={tpl.name}
                        className="w-8 h-10 object-cover rounded border border-white/12 shrink-0"
                      />
                    ) : (
                      <div
                        className="w-8 h-10 rounded border border-white/12 shrink-0"
                        style={{ backgroundColor: tpl.palette.bg }}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[12px] font-medium text-[#F3F4F6] truncate">
                        {tpl.name}
                      </div>
                      <div className="text-[10px] text-[#9CA3AF] truncate mt-0.5">
                        {tpl.featuresSummary.slice(0, 2).join(' · ')}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteGeneratedTemplate(tpl.id)}
                    title="删除该生成模板"
                    className="p-1 text-[#71717A] hover:text-red-400 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 可选折叠区 1：AI 视觉精准建模 */}
      <div className="bg-[#1B1D22] border border-white/8 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          className="w-full px-2.5 py-2 flex items-center justify-between text-left hover:bg-white/4 transition-colors"
        >
          <span className="text-[11.5px] font-medium text-[#E5E7EB] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#93C5FD]" />
            <span>AI 视觉精准生成模板（可选 API）</span>
          </span>
          {aiOpen ? (
            <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-[#71717A]" />
          )}
        </button>

        {aiOpen && (
          <div className="p-2.5 pt-1 border-t border-white/8 space-y-2">
            <div className="text-[10.5px] text-[#71717A] leading-relaxed">
              需选用支持看图（Vision）的多模态接口（纯文本模型如 DeepSeek 文本接口无法看图）：
            </div>
            <div className="flex flex-wrap gap-1">
              {VISION_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setAiError(null);
                    setAiConfig({
                      ...aiConfig,
                      baseUrl: preset.baseUrl,
                      model: preset.model,
                    });
                  }}
                  className={`px-1.5 py-0.5 rounded text-[10px] border transition-colors ${
                    aiConfig.model === preset.model
                      ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                      : 'bg-[#111214] border-white/10 text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            <label className="block">
              <span className="text-[10.5px] text-[#9CA3AF] block mb-0.5">Base URL</span>
              <input
                type="text"
                value={aiConfig.baseUrl}
                onChange={(e) => setAiConfig({ ...aiConfig, baseUrl: e.target.value })}
                placeholder="https://api.openai.com/v1"
                className="w-full bg-[#111214] border border-white/10 rounded px-2 py-1 text-[11px] text-[#E5E7EB] focus:outline-none focus:border-[#3B82F6]"
              />
            </label>
            <label className="block">
              <span className="text-[10.5px] text-[#9CA3AF] block mb-0.5">模型名称</span>
              <input
                type="text"
                value={aiConfig.model}
                onChange={(e) => setAiConfig({ ...aiConfig, model: e.target.value })}
                placeholder="gpt-4o-mini"
                className="w-full bg-[#111214] border border-white/10 rounded px-2 py-1 text-[11px] text-[#E5E7EB] focus:outline-none focus:border-[#3B82F6]"
              />
            </label>
            <label className="block">
              <span className="text-[10.5px] text-[#9CA3AF] block mb-0.5">API Key</span>
              <input
                type="password"
                value={aiConfig.apiKey}
                onChange={(e) => setAiConfig({ ...aiConfig, apiKey: e.target.value })}
                placeholder="sk-..."
                className="w-full bg-[#111214] border border-white/10 rounded px-2 py-1 text-[11px] text-[#E5E7EB] focus:outline-none focus:border-[#3B82F6]"
              />
            </label>
            <label className="flex items-center justify-between text-[11px] text-[#D1D5DB] pt-0.5 cursor-pointer">
              <span>同时 OCR 提取原图文案</span>
              <input
                type="checkbox"
                checked={aiConfig.replaceText}
                onChange={(e) =>
                  setAiConfig({ ...aiConfig, replaceText: e.target.checked })
                }
                className="accent-[#3B82F6]"
              />
            </label>

            {aiError && (
              <div className="text-[10.5px] text-red-400 bg-red-500/10 border border-red-500/25 rounded p-1.5 break-all">
                {aiError}
              </div>
            )}

            <button
              type="button"
              disabled={aiLoading || !referenceImage}
              onClick={handleRunAI}
              className="w-full py-1.5 rounded bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-45 text-white text-[11.5px] font-medium transition-colors"
            >
              {aiLoading ? 'AI 建模生成中...' : '使用视觉 AI 生成模板'}
            </button>
          </div>
        )}
      </div>

      {/* 可选折叠区 2：原图对照校对（默认关闭） */}
      {referenceImage && (
        <div className="bg-[#1B1D22] border border-white/8 rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setOverlayOpen((v) => !v)}
            className="w-full px-2.5 py-2 flex items-center justify-between text-left hover:bg-white/4 transition-colors"
          >
            <span className="text-[11.5px] font-medium text-[#E5E7EB] flex items-center gap-1.5">
              {referenceOverlayVisible ? (
                <Eye className="w-3.5 h-3.5 text-[#93C5FD]" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-[#71717A]" />
              )}
              <span>原图对比校对（可选辅助）</span>
            </span>
            {overlayOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-[#71717A]" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-[#71717A]" />
            )}
          </button>

          {overlayOpen && (
            <div className="p-2.5 pt-2 border-t border-white/8 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#9CA3AF]">在画布叠放参考原图</span>
                <button
                  type="button"
                  onClick={() =>
                    setReferenceOverlay({ visible: !referenceOverlayVisible })
                  }
                  className={`px-2 py-0.5 rounded text-[11px] border ${
                    referenceOverlayVisible
                      ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                      : 'bg-[#141518] border-white/10 text-[#9CA3AF]'
                  }`}
                >
                  {referenceOverlayVisible ? '开启中' : '已关闭'}
                </button>
              </div>
              {referenceOverlayVisible && (
                <>
                  <div>
                    <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                      <span>透明度</span>
                      <span className="tabular-nums">
                        {Math.round(referenceOverlayOpacity * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={0.8}
                      step={0.05}
                      value={referenceOverlayOpacity}
                      onChange={(e) =>
                        setReferenceOverlay({ opacity: Number(e.target.value) })
                      }
                      className="studio-slider w-full"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setReferenceOverlay({ blend: 'normal' })}
                      className={`py-1 rounded text-[11px] border ${
                        referenceOverlayBlend === 'normal'
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                          : 'bg-[#141518] border-white/8 text-[#9CA3AF]'
                      }`}
                    >
                      半透明叠加
                    </button>
                    <button
                      type="button"
                      onClick={() => setReferenceOverlay({ blend: 'difference' })}
                      className={`py-1 rounded text-[11px] border ${
                        referenceOverlayBlend === 'difference'
                          ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                          : 'bg-[#141518] border-white/8 text-[#9CA3AF]'
                      }`}
                    >
                      差值对比
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
