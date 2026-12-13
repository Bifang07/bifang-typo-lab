import React from 'react';

interface TemplateThumbnailProps {
  templateId: string;
  previewColors: [string, string, string];
  isActive?: boolean;
}

/**
 * 为全站 16 套大师排版风格提供高辨识度的微型 3:4 SVG 海报缩略图
 * 避免千篇一律的纯色横杠，直观呈现每套风格的骨架结构与空间节奏
 */
export const TemplateThumbnail: React.FC<TemplateThumbnailProps> = ({
  templateId,
  previewColors,
  isActive = false,
}) => {
  const [bg, primary, accent] = previewColors;

  const renderArtwork = () => {
    switch (templateId) {
      case 'swiss-grid':
        return (
          <>
            {/* 6 列细网格发丝线 */}
            <line x1="5" y1="12" x2="47" y2="12" stroke={primary} strokeOpacity="0.22" strokeWidth="0.8" />
            <line x1="5" y1="36" x2="47" y2="36" stroke={primary} strokeOpacity="0.22" strokeWidth="0.8" />
            <line x1="5" y1="56" x2="47" y2="56" stroke={primary} strokeOpacity="0.18" strokeWidth="0.8" />
            <line x1="30" y1="36" x2="30" y2="56" stroke={primary} strokeOpacity="0.2" strokeWidth="0.8" />
            {/* 顶部微标 & 右上编号 */}
            <rect x="5" y="6" width="12" height="2" rx="1" fill={accent} />
            <rect x="37" y="6" width="10" height="2.2" rx="1" fill={primary} fillOpacity="0.65" />
            {/* 重磅左上双行主标 */}
            <rect x="5" y="16" width="34" height="5" rx="1.2" fill={primary} />
            <rect x="5" y="23.5" width="26" height="5" rx="1.2" fill={primary} />
            {/* 标志性中右红点 */}
            <circle cx="42" cy="44" r="3.6" fill={accent} />
            {/* 下栏文本条 */}
            <rect x="5" y="41" width="20" height="2" rx="0.8" fill={primary} fillOpacity="0.65" />
            <rect x="5" y="45" width="16" height="1.6" rx="0.8" fill={primary} fillOpacity="0.4" />
            <rect x="5" y="60" width="14" height="1.5" rx="0.7" fill={primary} fillOpacity="0.35" />
          </>
        );

      case 'editorial-serif':
        return (
          <>
            {/* 对称页眉页脚细线 */}
            <line x1="8" y1="11" x2="44" y2="11" stroke={primary} strokeOpacity="0.22" strokeWidth="0.8" />
            <line x1="8" y1="57" x2="44" y2="57" stroke={primary} strokeOpacity="0.22" strokeWidth="0.8" />
            {/* 顶部微字 */}
            <rect x="20" y="6.5" width="12" height="1.6" rx="0.8" fill={primary} fillOpacity="0.45" />
            {/* 居中典雅衬线大标题 */}
            <rect x="11" y="21" width="30" height="3.8" rx="1" fill={primary} />
            <rect x="14" y="27" width="24" height="3.8" rx="1" fill={primary} />
            {/* 中轴短强调线 */}
            <line x1="21" y1="36.5" x2="31" y2="36.5" stroke={accent} strokeWidth="1.6" strokeLinecap="round" />
            {/* 居中书摘短行 */}
            <rect x="15" y="42" width="22" height="1.8" rx="0.9" fill={primary} fillOpacity="0.6" />
            <rect x="18" y="46" width="16" height="1.5" rx="0.7" fill={primary} fillOpacity="0.38" />
            <rect x="19" y="60.5" width="14" height="1.4" rx="0.7" fill={primary} fillOpacity="0.35" />
          </>
        );

      case 'zen-vertical':
        return (
          <>
            {/* 宣纸细外框 + 虚纵线 */}
            <rect x="4" y="4" width="44" height="60" fill="none" stroke={primary} strokeOpacity="0.2" strokeWidth="0.8" />
            <line x1="26" y1="9" x2="26" y2="50" stroke={primary} strokeOpacity="0.2" strokeWidth="0.8" strokeDasharray="2 2" />
            {/* 右起三列竖排文字柱 */}
            <rect x="37" y="10" width="4.2" height="28" rx="1" fill={primary} />
            <rect x="31" y="10" width="4.2" height="22" rx="1" fill={primary} fillOpacity="0.82" />
            <rect x="20" y="13" width="2.4" height="21" rx="0.8" fill={primary} fillOpacity="0.58" />
            <rect x="13" y="16" width="1.8" height="18" rx="0.8" fill={primary} fillOpacity="0.36" />
            {/* 左下朱砂实底印章 */}
            <rect x="7.5" y="51" width="7.5" height="9.5" rx="1" fill={accent} />
            <line x1="11.2" y1="53" x2="11.2" y2="58.5" stroke={bg} strokeWidth="1.2" strokeLinecap="round" />
            <rect x="18" y="57.5" width="16" height="1.5" rx="0.7" fill={primary} fillOpacity="0.4" />
          </>
        );

      case 'brutalist-kinetic':
        return (
          <>
            {/* 左上斜角反白标签 */}
            <g transform="rotate(-4 14 9)">
              <rect x="5" y="6" width="18" height="4.5" rx="0.8" fill={accent} />
            </g>
            {/* 右上空心描边年份框 */}
            <rect x="26" y="10" width="21" height="8" rx="1" fill="none" stroke={accent} strokeWidth="1.4" />
            {/* 巨型主标横块 */}
            <rect x="5" y="21" width="42" height="6.2" rx="1" fill={primary} />
            <rect x="5" y="29" width="35" height="6.2" rx="1" fill={primary} />
            {/* 通栏 2px 粗黑横线 + 斜三角 & 空心圆 */}
            <line x1="0" y1="40" x2="52" y2="40" stroke={primary} strokeWidth="2.2" />
            <circle cx="40" cy="49" r="4.5" fill="none" stroke={accent} strokeWidth="1.6" />
            <polygon points="44,40 49,36.5 49,43.5" fill={accent} />
            <rect x="5" y="45" width="24" height="2.6" rx="0.8" fill={primary} fillOpacity="0.8" />
            <rect x="5" y="51" width="18" height="1.8" rx="0.8" fill={primary} fillOpacity="0.45" />
          </>
        );

      case 'exhibition-print':
        return (
          <>
            {/* 三段表格式完整活版边框 */}
            <rect x="4.5" y="4.5" width="43" height="59" fill="none" stroke={primary} strokeWidth="1.3" />
            <line x1="4.5" y1="12" x2="47.5" y2="12" stroke={primary} strokeWidth="1" />
            <line x1="4.5" y1="44" x2="47.5" y2="44" stroke={primary} strokeWidth="1" />
            <line x1="29" y1="44" x2="29" y2="63.5" stroke={primary} strokeWidth="1" />
            {/* 表头元素 */}
            <rect x="7" y="7" width="12" height="2" rx="0.7" fill={accent} />
            <rect x="35" y="7" width="10" height="2" rx="0.7" fill={primary} fillOpacity="0.6" />
            {/* 主格大字 */}
            <rect x="7" y="17" width="36" height="5.2" rx="1" fill={primary} />
            <rect x="7" y="24.5" width="29" height="5.2" rx="1" fill={primary} />
            <rect x="7" y="34" width="22" height="2.4" rx="0.8" fill={primary} fillOpacity="0.55" />
            {/* 下双栏展讯 */}
            <rect x="7" y="48" width="17" height="2" rx="0.7" fill={primary} fillOpacity="0.6" />
            <rect x="7" y="52" width="14" height="1.6" rx="0.7" fill={primary} fillOpacity="0.38" />
            <rect x="32" y="48" width="12" height="2" rx="0.7" fill={accent} fillOpacity="0.85" />
          </>
        );

      case 'gallery-minimal':
        return (
          <>
            {/* 纤细外框 */}
            <rect x="5" y="5" width="42" height="58" fill="none" stroke={primary} strokeOpacity="0.22" strokeWidth="0.9" />
            <line x1="5" y1="16" x2="47" y2="16" stroke={primary} strokeOpacity="0.16" strokeWidth="0.8" />
            {/* 黄金偏心主标题（左靠中上部） */}
            <rect x="9" y="22" width="28" height="4" rx="1" fill={primary} />
            <rect x="9" y="28" width="21" height="4" rx="1" fill={primary} />
            {/* 右缩进极简副标与正文 */}
            <rect x="19" y="39" width="23" height="2" rx="0.9" fill={primary} fillOpacity="0.7" />
            <rect x="19" y="44" width="20" height="1.5" rx="0.7" fill={primary} fillOpacity="0.38" />
            <rect x="19" y="47.5" width="15" height="1.5" rx="0.7" fill={primary} fillOpacity="0.32" />
            {/* 高亮点缀 */}
            <circle cx="11" cy="57" r="1.8" fill={accent} />
            <rect x="31" y="9.5" width="11" height="1.6" rx="0.8" fill={accent} />
          </>
        );

      case 'cyber-spec':
        return (
          <>
            {/* 顶圆角双色调高亮视窗 */}
            <rect x="5" y="5" width="42" height="13" rx="3.2" fill={accent} />
            <rect x="8.5" y="8.5" width="14" height="2" rx="1" fill={bg} fillOpacity="0.9" />
            <rect x="32" y="10.5" width="11" height="3.5" rx="1" fill={bg} fillOpacity="0.95" />
            {/* 中部紧缩重磅黑字 */}
            <rect x="5" y="22" width="42" height="5.5" rx="1.2" fill={primary} />
            <rect x="5" y="29.5" width="33" height="5.5" rx="1.2" fill={primary} />
            {/* 45° 锐角折线大箭头 ↘ */}
            <path
              d="M 35 42 L 44 51 M 37.5 51 L 44 51 L 44 44.5"
              fill="none"
              stroke={accent}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="5" y="43" width="24" height="2.4" rx="1" fill={primary} fillOpacity="0.75" />
            {/* 底栏进度条 */}
            <line x1="5" y1="57" x2="47" y2="57" stroke={primary} strokeOpacity="0.22" strokeWidth="1" />
            <rect x="5" y="60" width="14" height="2.2" rx="1.1" fill={accent} />
          </>
        );

      case 'matte-frame':
        return (
          <>
            {/* 极宽深色外框四边（真实画框感） */}
            <rect x="0" y="0" width="52" height="68" fill={primary} />
            <rect x="6.5" y="6.5" width="39" height="55" fill={bg} />
            {/* 中央细线与居中物语排印 */}
            <rect x="14" y="15" width="24" height="3.6" rx="0.9" fill={primary} />
            <rect x="16" y="20.5" width="20" height="3.6" rx="0.9" fill={primary} />
            <line x1="12" y1="31" x2="40" y2="31" stroke={primary} strokeOpacity="0.25" strokeWidth="0.9" />
            <rect x="13" y="36" width="26" height="2" rx="0.8" fill={primary} fillOpacity="0.65" />
            <rect x="12" y="46" width="15" height="1.5" rx="0.7" fill={primary} fillOpacity="0.4" />
            <rect x="31" y="45" width="9" height="3.5" rx="0.8" fill={accent} />
          </>
        );

      case 'arch-index':
        return (
          <>
            {/* 建筑工程分栏线 + 右侧标题 */}
            <line x1="5" y1="11" x2="47" y2="11" stroke={primary} strokeOpacity="0.2" strokeWidth="0.9" />
            <line x1="5" y1="36" x2="47" y2="36" stroke={primary} strokeOpacity="0.2" strokeWidth="0.9" />
            <rect x="5" y="15" width="38" height="4.8" rx="1" fill={primary} />
            <rect x="5" y="22" width="30" height="4.8" rx="1" fill={primary} />
            <rect x="5" y="40" width="16" height="2" rx="0.7" fill={primary} fillOpacity="0.6" />
            <rect x="28" y="40" width="19" height="2" rx="0.7" fill={primary} fillOpacity="0.42" />
            {/* 底部 1px 刻度时间轴 */}
            <line x1="5" y1="53.5" x2="47" y2="53.5" stroke={primary} strokeWidth="1" />
            {[8, 17, 26, 35, 44].map((tx, idx) => (
              <g key={tx}>
                <line x1={tx} y1="50.5" x2={tx} y2="56.5" stroke={primary} strokeWidth="0.9" />
                {idx === 2 && <circle cx={tx} cy="53.5" r="2.2" fill={accent} />}
              </g>
            ))}
            <rect x="5" y="60" width="18" height="1.5" rx="0.7" fill={primary} fillOpacity="0.38" />
          </>
        );

      case 'ink-alchemy':
        return (
          <>
            {/* 左侧水墨晕染圆斑 + 飞白点 */}
            <circle cx="15" cy="30" r="13" fill={primary} fillOpacity="0.14" />
            <circle cx="21" cy="24" r="7" fill={primary} fillOpacity="0.1" />
            <circle cx="12" cy="18" r="1.4" fill={primary} fillOpacity="0.55" />
            {/* 右侧朱砂竖排飘带 */}
            <rect x="37" y="28" width="6.5" height="24" rx="1.2" fill={accent} />
            <line x1="40.2" y1="32" x2="40.2" y2="48" stroke={bg} strokeWidth="1.2" strokeDasharray="3 2" />
            {/* 大字毛笔标题块 */}
            <rect x="6" y="13" width="26" height="5.5" rx="1.5" fill={primary} />
            <rect x="8" y="21" width="22" height="5.5" rx="1.5" fill={primary} />
            {/* 飞白弧线与落款 */}
            <path d="M 6 44 Q 20 39 33 45" fill="none" stroke={primary} strokeOpacity="0.28" strokeWidth="1.2" />
            <rect x="6" y="54" width="20" height="2" rx="0.8" fill={primary} fillOpacity="0.5" />
          </>
        );

      case 'acid-neon':
        return (
          <>
            {/* 荧光发光光晕 */}
            <circle cx="18" cy="24" r="14" fill={accent} fillOpacity="0.16" />
            {/* 右上 10 角星爆 */}
            <polygon
              points="41,6 42.6,10.5 47,9 44,12.8 48,15.5 43.2,15.8 44.5,20 41,16.8 37.5,20 38.8,15.8 34,15.5 38,12.8 35,9 39.4,10.5"
              fill={accent}
              fillOpacity="0.88"
            />
            {/* 斜穿椭圆轨道 */}
            <ellipse
              cx="26"
              cy="34"
              rx="22"
              ry="7"
              transform="rotate(-16 26 34)"
              fill="none"
              stroke={accent}
              strokeWidth="1.1"
              strokeOpacity="0.7"
            />
            {/* 斜体荧光主标 */}
            <g transform="skewX(-10)">
              <rect x="11" y="20" width="28" height="5.2" rx="1" fill={primary} />
              <rect x="13" y="27.5" width="24" height="5.2" rx="1" fill={accent} />
            </g>
            {/* 左下角准星与胶囊 */}
            <rect x="6" y="45" width="26" height="4.5" rx="2.2" fill={accent} />
            <rect x="6" y="55" width="18" height="1.8" rx="0.8" fill={primary} fillOpacity="0.45" />
          </>
        );

      case 'pop-collage':
        return (
          <>
            {/* 锯齿撕纸撞色底带 */}
            <polygon
              points="0,33 10,30 19,34 29,30 39,34 52,31 52,46 0,44"
              fill={accent}
              fillOpacity="0.28"
            />
            {/* 左上斜贴半透明胶带 */}
            <rect
              x="4"
              y="10"
              width="14"
              height="4"
              transform="rotate(-22 4 10)"
              fill={accent}
              fillOpacity="0.65"
            />
            {/* 右上贴纸星章 */}
            <circle cx="42" cy="11" r="5" fill={accent} />
            <circle cx="42" cy="11" r="2.2" fill={bg} />
            {/* 微倾粗描边错位大标 */}
            <g transform="rotate(-3 24 23)">
              <rect x="7" y="17" width="32" height="5.5" rx="1.2" fill={primary} />
              <rect x="9" y="24.5" width="26" height="5.5" rx="1.2" fill={primary} />
            </g>
            {/* 白底粗框贴纸副标 */}
            <rect x="10" y="42" width="32" height="6" rx="1" fill={bg} stroke={primary} strokeWidth="1.5" />
            <rect x="6" y="55" width="20" height="2" rx="0.8" fill={primary} fillOpacity="0.55" />
          </>
        );

      case 'echo-bleed':
        return (
          <>
            {/* 左右朱砂细竖线 */}
            <line x1="7" y1="6" x2="7" y2="62" stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
            <line x1="45" y1="6" x2="45" y2="62" stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
            {/* 3 层递进空心回声叠影 */}
            <rect x="9" y="31" width="34" height="5.5" rx="1" fill="none" stroke={accent} strokeOpacity="0.32" strokeWidth="1" />
            <rect x="9" y="25" width="34" height="5.5" rx="1" fill="none" stroke={accent} strokeOpacity="0.56" strokeWidth="1.1" />
            <rect x="9" y="19" width="34" height="5.5" rx="1" fill="none" stroke={accent} strokeOpacity="0.82" strokeWidth="1.2" />
            {/* 最前实心出血主标 */}
            <rect x="6" y="13" width="40" height="6" rx="1" fill={primary} />
            {/* 底部反白左竖标 */}
            <line x1="8" y1="47" x2="8" y2="55" stroke={accent} strokeWidth="2.2" />
            <rect x="12" y="48.5" width="24" height="2.4" rx="0.8" fill={primary} fillOpacity="0.75" />
            <rect x="12" y="53" width="18" height="1.6" rx="0.8" fill={primary} fillOpacity="0.4" />
          </>
        );

      case 'kinetic-slash':
        return (
          <>
            {/* -18° 对角斜劈撞色块面 */}
            <polygon points="0,38 52,18 52,46 0,66" fill={accent} fillOpacity="0.2" />
            <line x1="0" y1="38" x2="52" y2="18" stroke={accent} strokeWidth="1.6" />
            {/* 右上斜角标 */}
            <rect x="34" y="6" width="13" height="3.5" rx="0.8" fill="none" stroke={accent} strokeWidth="1.2" />
            {/* 沿斜刀口方向 -16° 狂飙斜体巨标 */}
            <g transform="rotate(-16 26 26)">
              <rect x="4" y="17" width="42" height="6" rx="1" fill={primary} />
              <rect x="6" y="25" width="36" height="6" rx="1" fill={primary} />
              <rect x="10" y="35" width="30" height="4.5" rx="0.8" fill={accent} />
            </g>
            <rect x="5" y="55" width="20" height="1.8" rx="0.8" fill={primary} fillOpacity="0.5" />
          </>
        );

      case 'orbit-scatter':
        return (
          <>
            <defs>
              <radialGradient id="thumbOrbitSphere" cx="35%" cy="32%" r="68%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.92" />
                <stop offset="48%" stopColor={accent} stopOpacity="0.85" />
                <stop offset="100%" stopColor={primary} stopOpacity="0.9" />
              </radialGradient>
            </defs>
            {/* 居中 3D 渐光浮球 */}
            <circle cx="26" cy="29" r="11.5" fill="url(#thumbOrbitSphere)" />
            {/* 360° 环形虚线与模拟文字环点 */}
            <circle cx="26" cy="29" r="17" fill="none" stroke={primary} strokeOpacity="0.55" strokeWidth="2.2" strokeDasharray="3.2 2.4" />
            <circle cx="26" cy="29" r="20.5" fill="none" stroke={accent} strokeOpacity="0.38" strokeWidth="0.9" strokeDasharray="2 2" />
            {/* 左上微号 & 底部副标 */}
            <rect x="5" y="5.5" width="15" height="3" rx="0.8" fill="none" stroke={accent} strokeWidth="1.1" />
            <line x1="6" y1="53" x2="6" y2="59" stroke={accent} strokeWidth="2" />
            <rect x="10" y="54.5" width="24" height="2.2" rx="0.8" fill={primary} fillOpacity="0.72" />
            <rect x="26" y="60" width="20" height="1.6" rx="0.7" fill={primary} fillOpacity="0.4" />
          </>
        );

      case 'acid-monolith':
        return (
          <>
            {/* 左侧 35% 全高深色实心巨柱 */}
            <rect x="0" y="0" width="18" height="68" fill={primary} />
            {/* 柱内反白竖排巨字条 */}
            <rect x="6" y="12" width="4.5" height="44" rx="1" fill={bg} />
            {/* 右栏工业分割线 + 红点 + 条码 */}
            <line x1="22" y1="27" x2="47" y2="27" stroke={primary} strokeOpacity="0.22" strokeWidth="1" />
            <circle cx="18" cy="27" r="2.2" fill={accent} />
            <rect x="23" y="10" width="22" height="5.5" rx="1" fill={accent} />
            <rect x="23" y="32" width="22" height="2.6" rx="0.8" fill={primary} fillOpacity="0.85" />
            <rect x="23" y="38" width="19" height="1.8" rx="0.7" fill={primary} fillOpacity="0.45" />
            <rect x="23" y="42" width="15" height="1.8" rx="0.7" fill={primary} fillOpacity="0.38" />
            {/* 右下刊物条形码 */}
            <g transform="translate(23, 55)">
              <rect x="0" y="0" width="1.6" height="5" fill={primary} fillOpacity="0.55" />
              <rect x="3" y="0" width="2.8" height="5" fill={primary} fillOpacity="0.55" />
              <rect x="7" y="0" width="1.2" height="5" fill={primary} fillOpacity="0.55" />
              <rect x="9.5" y="0" width="3.2" height="5" fill={primary} fillOpacity="0.55" />
              <rect x="14" y="0" width="1.8" height="5" fill={primary} fillOpacity="0.55" />
            </g>
          </>
        );

      default:
        return (
          <>
            <rect x="6" y="7" width="14" height="2.5" rx="1" fill={accent} />
            <rect x="6" y="20" width="38" height="4.5" rx="1" fill={primary} />
            <rect x="6" y="27" width="28" height="4.5" rx="1" fill={primary} fillOpacity="0.7" />
            <rect x="6" y="54" width="20" height="2" rx="1" fill={primary} fillOpacity="0.4" />
          </>
        );
    }
  };

  return (
    <div
      className={`w-[52px] h-[68px] rounded-[5px] shrink-0 overflow-hidden relative transition-transform duration-200 group-hover:scale-[1.03] ${
        isActive
          ? 'ring-2 ring-[#3B82F6] shadow-[0_4px_14px_rgba(59,130,246,0.32)]'
          : 'ring-1 ring-white/12 shadow-[0_3px_10px_rgba(0,0,0,0.45)]'
      }`}
      style={{ backgroundColor: bg }}
    >
      <svg
        width="52"
        height="68"
        viewBox="0 0 52 68"
        className="w-full h-full block"
        aria-hidden="true"
      >
        {renderArtwork()}
      </svg>
    </div>
  );
};
