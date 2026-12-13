import React, { useState } from 'react';
import { ArrowLeftRight, RotateCcw, Sparkles } from 'lucide-react';
import {
  ColorTheme,
  TextEffect,
  TextEffectConfig,
  TextStyleProps,
} from '../types/poster';
import {
  countActiveTextEffects,
  resolveEffectTokenColor,
  resolveTextEffectConfig,
  TEXT_EFFECT_PRESETS,
} from '../config/textEffects';

type EffectTabId = 'stroke' | 'gradient' | 'light' | 'depth' | 'warp';

interface TextEffectEditorProps {
  style: TextStyleProps;
  theme: ColorTheme;
  onApplyPreset: (preset: TextEffect) => void;
  onUpdateEffect: (partial: Partial<TextEffectConfig>, skipHistory?: boolean) => void;
  onSnapshot: () => void;
}

interface ColorTokenRowProps {
  label: string;
  value: string;
  style: TextStyleProps;
  theme: ColorTheme;
  allowAuto?: boolean;
  allowNone?: boolean;
  onChange: (next: string, skipHistory?: boolean) => void;
  onSnapshot: () => void;
}

const ColorTokenRow: React.FC<ColorTokenRowProps> = ({
  label,
  value,
  style,
  theme,
  allowAuto,
  allowNone,
  onChange,
  onSnapshot,
}) => {
  const resolvedHex =
    value === 'none'
      ? theme.accent
      : resolveEffectTokenColor(value, style, theme);
  const safeColorInput = /^#[0-9a-f]{6}$/i.test(resolvedHex)
    ? resolvedHex
    : '#ffffff';

  const quickTokens: { token: string; hex?: string; title: string; text?: string }[] = [];
  if (allowNone) {
    quickTokens.push({ token: 'none', title: '关闭', text: '无' });
  }
  if (allowAuto) {
    quickTokens.push({ token: 'auto', title: '跟随字色', text: '字' });
  }
  quickTokens.push(
    { token: 'theme:primary', hex: theme.primary, title: '主色' },
    { token: 'theme:accent', hex: theme.accent, title: '强调色' },
    { token: 'theme:bg', hex: theme.bg, title: '底色/反白' }
  );

  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-[11px] text-[#9CA3AF] shrink-0">{label}</span>
      <div className="flex items-center gap-1">
        {quickTokens.map((item) => {
          const active = value === item.token;
          if (item.text) {
            return (
              <button
                key={item.token}
                type="button"
                title={item.title}
                onClick={() => onChange(item.token)}
                className={`px-1.5 h-5 rounded text-[10px] border transition-colors ${
                  active
                    ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                    : 'bg-[#111214] border-white/10 text-[#9CA3AF] hover:text-white'
                }`}
              >
                {item.text}
              </button>
            );
          }
          return (
            <button
              key={item.token}
              type="button"
              title={item.title}
              onClick={() => onChange(item.token)}
              className={`w-4 h-4 rounded-full border transition-transform ${
                active
                  ? 'border-[#3B82F6] scale-110 ring-1 ring-[#3B82F6]/50'
                  : 'border-white/25 hover:scale-105'
              }`}
              style={{ backgroundColor: item.hex }}
            />
          );
        })}

        <label
          title="自由取色"
          className="w-5 h-5 rounded border border-white/15 bg-[#111214] flex items-center justify-center cursor-pointer overflow-hidden"
        >
          <input
            type="color"
            value={safeColorInput}
            onPointerDown={() => onSnapshot()}
            onChange={(e) => onChange(e.target.value, true)}
            className="w-6 h-6 border-0 bg-transparent p-0 cursor-pointer"
          />
        </label>
      </div>
    </div>
  );
};

interface TogglePillProps {
  label: string;
  checked: boolean;
  onToggle: (next: boolean) => void;
}

const TogglePill: React.FC<TogglePillProps> = ({ label, checked, onToggle }) => (
  <div className="flex items-center justify-between">
    <span className="text-[11px] text-[#E5E7EB] font-medium">{label}</span>
    <button
      type="button"
      onClick={() => onToggle(!checked)}
      aria-pressed={checked}
      className={`w-8 h-4 rounded-full p-0.5 transition-colors ${
        checked ? 'bg-[#3B82F6]' : 'bg-[#2C2F36]'
      }`}
    >
      <div
        className={`w-3 h-3 rounded-full bg-white transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  </div>
);

export const TextEffectEditor: React.FC<TextEffectEditorProps> = ({
  style,
  theme,
  onApplyPreset,
  onUpdateEffect,
  onSnapshot,
}) => {
  const [activeTab, setActiveTab] = useState<EffectTabId>('stroke');
  const cfg = resolveTextEffectConfig(style);
  const activeCount = countActiveTextEffects(cfg);
  const hasWarp =
    (cfg.textPathMode && cfg.textPathMode !== 'none') ||
    Math.abs(cfg.skewX) > 0.1 ||
    Math.abs(cfg.skewY ?? 0) > 0.1 ||
    Math.abs((cfg.scaleX ?? 1) - 1) > 0.01 ||
    Math.abs(cfg.scaleY - 1) > 0.01 ||
    Math.abs(cfg.perspectiveTilt ?? 0) > 0.1;

  const tabs: { id: EffectTabId; label: string; enabled: boolean }[] = [
    { id: 'stroke', label: '描边', enabled: cfg.strokeEnabled },
    { id: 'gradient', label: '渐变', enabled: cfg.gradientEnabled },
    { id: 'light', label: '光影', enabled: cfg.shadowEnabled || cfg.glowEnabled },
    {
      id: 'depth',
      label: '立体',
      enabled: cfg.extrudeEnabled || cfg.glitchEnabled || (cfg.echoCount ?? 0) > 0,
    },
    { id: 'warp', label: '字形', enabled: Boolean(hasWarp) },
  ];

  const isPurePresetMatch = (presetId: TextEffect) => {
    if (presetId === 'none') return activeCount === 0;
    return style.effect === presetId && activeCount > 0;
  };

  return (
    <div className="space-y-2.5 bg-[#131418] border border-white/8 rounded-md p-2.5">
      {/* 标题与状态统计 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#93C5FD]" />
          <span className="text-[11.5px] font-medium text-[#E5E7EB]">
            文字特效自定义
          </span>
          {activeCount > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#3B82F6]/20 text-[#93C5FD] tabular-nums">
              已启 {activeCount} 项
            </span>
          )}
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => onApplyPreset('none')}
            className="flex items-center gap-1 text-[10.5px] text-[#9CA3AF] hover:text-white transition-colors"
            title="清除当前文字块的所有特效"
          >
            <RotateCcw className="w-3 h-3" />
            <span>清空</span>
          </button>
        )}
      </div>

      {/* 一键特效预设 */}
      <div className="grid grid-cols-2 gap-1">
        {TEXT_EFFECT_PRESETS.map((preset) => {
          const active = isPurePresetMatch(preset.id);
          return (
            <button
              key={preset.id}
              type="button"
              title={preset.desc}
              onClick={() => onApplyPreset(preset.id)}
              className={`px-2 py-1 rounded text-left border transition-colors ${
                active
                  ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                  : 'bg-[#1A1C21] border-white/6 text-[#9CA3AF] hover:text-[#E5E7EB] hover:border-white/15'
              }`}
            >
              <div className="text-[11px] font-medium truncate">{preset.label}</div>
            </button>
          );
        })}
      </div>

      {/* 5 大可叠加参数标签页 */}
      <div className="grid grid-cols-5 gap-1 pt-0.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`relative py-1 rounded text-[11px] border transition-colors ${
              activeTab === tab.id
                ? 'bg-[#252830] border-white/25 text-white font-medium'
                : 'bg-[#191B20] border-white/6 text-[#9CA3AF] hover:text-[#E5E7EB]'
            }`}
          >
            <span>{tab.label}</span>
            {tab.enabled && (
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
            )}
          </button>
        ))}
      </div>

      {/* 标签详情面板 */}
      <div className="bg-[#181A1F] border border-white/6 rounded p-2.5 space-y-2.5">
        {activeTab === 'stroke' && (
          <>
            <TogglePill
              label="启用文字描边"
              checked={cfg.strokeEnabled}
              onToggle={(next) => onUpdateEffect({ strokeEnabled: next })}
            />
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() =>
                  onUpdateEffect({ strokeEnabled: true, hollow: false })
                }
                className={`py-1 rounded text-[11px] border transition-colors ${
                  !cfg.hollow && cfg.strokeEnabled
                    ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                    : 'bg-[#111214] border-white/8 text-[#9CA3AF]'
                }`}
              >
                实心外描边
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateEffect({ strokeEnabled: true, hollow: true })
                }
                className={`py-1 rounded text-[11px] border transition-colors ${
                  cfg.hollow && cfg.strokeEnabled
                    ? 'bg-[#3B82F6]/15 border-[#3B82F6] text-white'
                    : 'bg-[#111214] border-white/8 text-[#9CA3AF]'
                }`}
              >
                空心镂空字
              </button>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                <span>描边粗细</span>
                <span className="tabular-nums">{cfg.strokeWidth.toFixed(1)} px</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={12}
                step={0.5}
                value={cfg.strokeWidth}
                onPointerDown={() => onSnapshot()}
                onChange={(e) =>
                  onUpdateEffect(
                    { strokeEnabled: true, strokeWidth: Number(e.target.value) },
                    true
                  )
                }
                className="studio-slider w-full"
              />
            </div>
            <ColorTokenRow
              label="描边颜色"
              value={cfg.strokeColor}
              style={style}
              theme={theme}
              allowAuto
              onChange={(val, skip) =>
                onUpdateEffect(
                  { strokeEnabled: true, strokeColor: val },
                  Boolean(skip)
                )
              }
              onSnapshot={onSnapshot}
            />
          </>
        )}

        {activeTab === 'gradient' && (
          <>
            <TogglePill
              label="启用渐变填充"
              checked={cfg.gradientEnabled}
              onToggle={(next) =>
                onUpdateEffect({
                  gradientEnabled: next,
                  ...(next && cfg.hollow ? { hollow: false } : {}),
                })
              }
            />
            {cfg.hollow && cfg.gradientEnabled && (
              <div className="text-[10px] text-[#FBBF24]">
                当前为空心字，关闭空心镂空后渐变填色生效。
              </div>
            )}
            <div>
              <div className="flex items-center justify-between text-[11px] text-[#9CA3AF] mb-1">
                <span>渐变角度</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    title="反转渐变起止色"
                    onClick={() =>
                      onUpdateEffect({
                        gradientEnabled: true,
                        gradientFrom: cfg.gradientTo,
                        gradientTo: cfg.gradientFrom,
                      })
                    }
                    className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#111214] border border-white/10 text-[10px] text-[#9CA3AF] hover:text-white"
                  >
                    <ArrowLeftRight className="w-2.5 h-2.5" />
                    <span>反转</span>
                  </button>
                  <span className="tabular-nums">{cfg.gradientAngle}°</span>
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                step={5}
                value={cfg.gradientAngle}
                onPointerDown={() => onSnapshot()}
                onChange={(e) =>
                  onUpdateEffect(
                    { gradientEnabled: true, gradientAngle: Number(e.target.value) },
                    true
                  )
                }
                className="studio-slider w-full"
              />
              <div className="grid grid-cols-5 gap-1 mt-1">
                {[0, 45, 90, 135, 180].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() =>
                      onUpdateEffect({ gradientEnabled: true, gradientAngle: deg })
                    }
                    className={`py-0.5 rounded text-[10px] border tabular-nums ${
                      cfg.gradientAngle === deg
                        ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                        : 'bg-[#111214] border-white/8 text-[#9CA3AF]'
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
            <ColorTokenRow
              label="起始色"
              value={cfg.gradientFrom}
              style={style}
              theme={theme}
              allowAuto
              onChange={(val, skip) =>
                onUpdateEffect(
                  { gradientEnabled: true, gradientFrom: val },
                  Boolean(skip)
                )
              }
              onSnapshot={onSnapshot}
            />
            <ColorTokenRow
              label="中段色"
              value={cfg.gradientVia}
              style={style}
              theme={theme}
              allowNone
              onChange={(val, skip) =>
                onUpdateEffect(
                  { gradientEnabled: true, gradientVia: val },
                  Boolean(skip)
                )
              }
              onSnapshot={onSnapshot}
            />
            <ColorTokenRow
              label="结束色"
              value={cfg.gradientTo}
              style={style}
              theme={theme}
              onChange={(val, skip) =>
                onUpdateEffect(
                  { gradientEnabled: true, gradientTo: val },
                  Boolean(skip)
                )
              }
              onSnapshot={onSnapshot}
            />
          </>
        )}

        {activeTab === 'light' && (
          <div className="space-y-3">
            {/* 投影 */}
            <div className="space-y-2">
              <TogglePill
                label="空间投影 Shadow"
                checked={cfg.shadowEnabled}
                onToggle={(next) => onUpdateEffect({ shadowEnabled: next })}
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                    <span>X 偏移</span>
                    <span className="tabular-nums">{cfg.shadowOffsetX} px</span>
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={cfg.shadowOffsetX}
                    onPointerDown={() => onSnapshot()}
                    onChange={(e) =>
                      onUpdateEffect(
                        { shadowEnabled: true, shadowOffsetX: Number(e.target.value) },
                        true
                      )
                    }
                    className="studio-slider w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                    <span>Y 偏移</span>
                    <span className="tabular-nums">{cfg.shadowOffsetY} px</span>
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={cfg.shadowOffsetY}
                    onPointerDown={() => onSnapshot()}
                    onChange={(e) =>
                      onUpdateEffect(
                        { shadowEnabled: true, shadowOffsetY: Number(e.target.value) },
                        true
                      )
                    }
                    className="studio-slider w-full"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                    <span>模糊度</span>
                    <span className="tabular-nums">{cfg.shadowBlur} px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={1}
                    value={cfg.shadowBlur}
                    onPointerDown={() => onSnapshot()}
                    onChange={(e) =>
                      onUpdateEffect(
                        { shadowEnabled: true, shadowBlur: Number(e.target.value) },
                        true
                      )
                    }
                    className="studio-slider w-full"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                    <span>浓淡</span>
                    <span className="tabular-nums">
                      {Math.round(cfg.shadowOpacity * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.05}
                    max={1}
                    step={0.05}
                    value={cfg.shadowOpacity}
                    onPointerDown={() => onSnapshot()}
                    onChange={(e) =>
                      onUpdateEffect(
                        { shadowEnabled: true, shadowOpacity: Number(e.target.value) },
                        true
                      )
                    }
                    className="studio-slider w-full"
                  />
                </div>
              </div>
              <ColorTokenRow
                label="投影颜色"
                value={cfg.shadowColor}
                style={style}
                theme={theme}
                onChange={(val, skip) =>
                  onUpdateEffect(
                    { shadowEnabled: true, shadowColor: val },
                    Boolean(skip)
                  )
                }
                onSnapshot={onSnapshot}
              />
            </div>

            {/* 霓虹发光 */}
            <div className="pt-2.5 border-t border-white/8 space-y-2">
              <TogglePill
                label="霓虹发光 Glow"
                checked={cfg.glowEnabled}
                onToggle={(next) => onUpdateEffect({ glowEnabled: next })}
              />
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                  <span>光晕半径</span>
                  <span className="tabular-nums">{cfg.glowRadius} px</span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={64}
                  step={2}
                  value={cfg.glowRadius}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect(
                      { glowEnabled: true, glowRadius: Number(e.target.value) },
                      true
                    )
                  }
                  className="studio-slider w-full"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#9CA3AF]">发光叠层</span>
                <div className="grid grid-cols-3 gap-1 w-28">
                  {[1, 2, 3].map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() =>
                        onUpdateEffect({ glowEnabled: true, glowIntensity: lv })
                      }
                      className={`py-0.5 rounded text-[10.5px] border ${
                        cfg.glowIntensity === lv
                          ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white'
                          : 'bg-[#111214] border-white/8 text-[#9CA3AF]'
                      }`}
                    >
                      {lv}x
                    </button>
                  ))}
                </div>
              </div>
              <ColorTokenRow
                label="发光颜色"
                value={cfg.glowColor}
                style={style}
                theme={theme}
                onChange={(val, skip) =>
                  onUpdateEffect(
                    { glowEnabled: true, glowColor: val },
                    Boolean(skip)
                  )
                }
                onSnapshot={onSnapshot}
              />
            </div>
          </div>
        )}

        {activeTab === 'depth' && (
          <div className="space-y-3">
            {/* 3D 挤压 */}
            <div className="space-y-2">
              <TogglePill
                label="3D 立体挤压"
                checked={cfg.extrudeEnabled}
                onToggle={(next) => onUpdateEffect({ extrudeEnabled: next })}
              />
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                  <span>立体深度</span>
                  <span className="tabular-nums">{cfg.extrudeDepth} 层</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={16}
                  step={1}
                  value={cfg.extrudeDepth}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect(
                      { extrudeEnabled: true, extrudeDepth: Number(e.target.value) },
                      true
                    )
                  }
                  className="studio-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                  <span>挤压方向</span>
                  <span className="tabular-nums">{cfg.extrudeAngle}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={15}
                  value={cfg.extrudeAngle}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect(
                      { extrudeEnabled: true, extrudeAngle: Number(e.target.value) },
                      true
                    )
                  }
                  className="studio-slider w-full"
                />
              </div>
              <ColorTokenRow
                label="立体面颜色"
                value={cfg.extrudeColor}
                style={style}
                theme={theme}
                onChange={(val, skip) =>
                  onUpdateEffect(
                    { extrudeEnabled: true, extrudeColor: val },
                    Boolean(skip)
                  )
                }
                onSnapshot={onSnapshot}
              />
            </div>

            {/* 故障色差 */}
            <div className="pt-2.5 border-t border-white/8 space-y-2">
              <TogglePill
                label="故障色差 Glitch"
                checked={cfg.glitchEnabled}
                onToggle={(next) => onUpdateEffect({ glitchEnabled: next })}
              />
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                  <span>通道偏移距离</span>
                  <span className="tabular-nums">{cfg.glitchOffset} px</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={16}
                  step={1}
                  value={cfg.glitchOffset}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect(
                      { glitchEnabled: true, glitchOffset: Number(e.target.value) },
                      true
                    )
                  }
                  className="studio-slider w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center justify-between bg-[#111214] border border-white/8 rounded px-2 py-1 cursor-pointer">
                  <span className="text-[10.5px] text-[#9CA3AF]">左通道</span>
                  <input
                    type="color"
                    value={cfg.glitchColorA}
                    onPointerDown={() => onSnapshot()}
                    onChange={(e) =>
                      onUpdateEffect(
                        { glitchEnabled: true, glitchColorA: e.target.value },
                        true
                      )
                    }
                    className="w-4 h-4 border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between bg-[#111214] border border-white/8 rounded px-2 py-1 cursor-pointer">
                  <span className="text-[10.5px] text-[#9CA3AF]">右通道</span>
                  <input
                    type="color"
                    value={cfg.glitchColorB}
                    onPointerDown={() => onSnapshot()}
                    onChange={(e) =>
                      onUpdateEffect(
                        { glitchEnabled: true, glitchColorB: e.target.value },
                        true
                      )
                    }
                    className="w-4 h-4 border-0 bg-transparent p-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>

            {/* 多重回声叠影 */}
            <div className="pt-2.5 border-t border-white/8 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[#E5E7EB] font-medium">
                  多重回声叠影 Echo
                </span>
                <span className="text-[10.5px] text-[#93C5FD] tabular-nums">
                  {cfg.echoCount ?? 0} 层
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={6}
                step={1}
                value={cfg.echoCount ?? 0}
                onPointerDown={() => onSnapshot()}
                onChange={(e) =>
                  onUpdateEffect({ echoCount: Number(e.target.value) }, true)
                }
                className="studio-slider w-full"
              />
              {(cfg.echoCount ?? 0) > 0 && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                        <span>X 步距</span>
                        <span className="tabular-nums">{cfg.echoOffsetX ?? 0} px</span>
                      </div>
                      <input
                        type="range"
                        min={-60}
                        max={60}
                        step={2}
                        value={cfg.echoOffsetX ?? 0}
                        onPointerDown={() => onSnapshot()}
                        onChange={(e) =>
                          onUpdateEffect({ echoOffsetX: Number(e.target.value) }, true)
                        }
                        className="studio-slider w-full"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-0.5">
                        <span>Y 步距</span>
                        <span className="tabular-nums">{cfg.echoOffsetY ?? 36} px</span>
                      </div>
                      <input
                        type="range"
                        min={-60}
                        max={60}
                        step={2}
                        value={cfg.echoOffsetY ?? 36}
                        onPointerDown={() => onSnapshot()}
                        onChange={(e) =>
                          onUpdateEffect({ echoOffsetY: Number(e.target.value) }, true)
                        }
                        className="studio-slider w-full"
                      />
                    </div>
                  </div>
                  <TogglePill
                    label="空心线框回声"
                    checked={cfg.echoHollow ?? true}
                    onToggle={(next) => onUpdateEffect({ echoHollow: next })}
                  />
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'warp' && (
          <div className="space-y-2.5">
            <div>
              <span className="text-[11px] text-[#9CA3AF] block mb-1.5">
                创意排版形态 Path & Cascade
              </span>
              <div className="grid grid-cols-5 gap-1">
                {(
                  [
                    { id: 'none', label: '常规' },
                    { id: 'wave', label: '波浪' },
                    { id: 'arch', label: '拱形' },
                    { id: 'circle', label: '环形' },
                    { id: 'cascade', label: '阶梯' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateEffect({ textPathMode: opt.id })}
                    className={`py-1 rounded text-[10.5px] border transition-colors ${
                      (cfg.textPathMode ?? 'none') === opt.id
                        ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-white font-medium'
                        : 'bg-[#111214] border-white/8 text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {(cfg.textPathMode ?? 'none') !== 'none' && (
              <div>
                <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                  <span>扭曲 / 错位强度</span>
                  <span className="tabular-nums">{cfg.warpIntensity ?? 55}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={2}
                  value={cfg.warpIntensity ?? 55}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect({ warpIntensity: Number(e.target.value) }, true)
                  }
                  className="studio-slider w-full"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                  <span>横向拉伸 X</span>
                  <span className="tabular-nums">
                    {Math.round((cfg.scaleX ?? 1) * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.05}
                  value={cfg.scaleX ?? 1}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect({ scaleX: Number(e.target.value) }, true)
                  }
                  className="studio-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                  <span>纵向拉伸 Y</span>
                  <span className="tabular-nums">{Math.round(cfg.scaleY * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2.4}
                  step={0.05}
                  value={cfg.scaleY}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect({ scaleY: Number(e.target.value) }, true)
                  }
                  className="studio-slider w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                  <span>斜切 Skew X</span>
                  <span className="tabular-nums">{cfg.skewX}°</span>
                </div>
                <input
                  type="range"
                  min={-28}
                  max={28}
                  step={1}
                  value={cfg.skewX}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect({ skewX: Number(e.target.value) }, true)
                  }
                  className="studio-slider w-full"
                />
              </div>
              <div>
                <div className="flex justify-between text-[10.5px] text-[#9CA3AF] mb-1">
                  <span>斜切 Skew Y</span>
                  <span className="tabular-nums">{cfg.skewY ?? 0}°</span>
                </div>
                <input
                  type="range"
                  min={-28}
                  max={28}
                  step={1}
                  value={cfg.skewY ?? 0}
                  onPointerDown={() => onSnapshot()}
                  onChange={(e) =>
                    onUpdateEffect({ skewY: Number(e.target.value) }, true)
                  }
                  className="studio-slider w-full"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                <span>3D 透视倾角</span>
                <span className="tabular-nums">{cfg.perspectiveTilt ?? 0}°</span>
              </div>
              <input
                type="range"
                min={-45}
                max={45}
                step={2}
                value={cfg.perspectiveTilt ?? 0}
                onPointerDown={() => onSnapshot()}
                onChange={(e) =>
                  onUpdateEffect({ perspectiveTilt: Number(e.target.value) }, true)
                }
                className="studio-slider w-full"
              />
            </div>

            {hasWarp && (
              <button
                type="button"
                onClick={() =>
                  onUpdateEffect({
                    textPathMode: 'none',
                    warpIntensity: 55,
                    skewX: 0,
                    skewY: 0,
                    scaleX: 1,
                    scaleY: 1,
                    perspectiveTilt: 0,
                  })
                }
                className="w-full py-1 rounded bg-[#111214] hover:bg-[#23262D] border border-white/10 text-[11px] text-[#9CA3AF] hover:text-white transition-colors"
              >
                还原默认形态与字形
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
