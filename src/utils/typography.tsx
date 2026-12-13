import React from 'react';
import { ColorTheme, HighlightStyle, TextStyleProps } from '../types/poster';
import { resolveThemeColorToken } from '../config/themes';

function applyPanguSpacing(text: string): React.ReactNode[] {
  // 在中文字符与英文/数字之间自动插入微间距
  const parts = text.split(/([\u4e00-\u9fa5])(?=[A-Za-z0-9])|([A-Za-z0-9])(?=[\u4e00-\u9fa5])/g);
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part === undefined || part === '') continue;
    nodes.push(part);
    // 每 3 个分组里，第 1 或第 2 捕获组表示恰好命中中英/英中边界
    if (i % 3 === 1 || i % 3 === 2) {
      nodes.push(
        <span
          key={`pg-${i}`}
          style={{ display: 'inline-block', width: '0.16em' }}
          aria-hidden="true"
        />
      );
    }
  }
  return nodes;
}

function renderPlainSegment(
  text: string,
  style: TextStyleProps,
  keyPrefix: string
): React.ReactNode {
  if (!text) return null;

  // 若启用竖排纵中横，将 2-4 位数字或短英文编号包入 .tate-chu-yoko
  if (style.writingMode === 'vertical-rl' && style.tateChuYoko) {
    const tcyRegex = /(\b\d{2,4}\b|[A-Z]{2,3})/g;
    const chunks = text.split(tcyRegex);
    return chunks.map((chunk, idx) => {
      if (!chunk) return null;
      if (idx % 2 === 1) {
        return (
          <span key={`${keyPrefix}-tcy-${idx}`} className="tate-chu-yoko">
            {chunk}
          </span>
        );
      }
      return (
        <React.Fragment key={`${keyPrefix}-txt-${idx}`}>
          {style.autoPanguSpace ? applyPanguSpacing(chunk) : chunk}
        </React.Fragment>
      );
    });
  }

  return style.autoPanguSpace ? applyPanguSpacing(text) : text;
}

function renderHighlightSpan(
  inner: string,
  highlightStyle: HighlightStyle,
  style: TextStyleProps,
  theme: ColorTheme,
  key: string
): React.ReactNode {
  const accentColor = theme.accent;
  const textColor = resolveThemeColorToken(style.color, theme);
  const bgFillColor =
    style.backgroundFill && style.backgroundFill !== 'none'
      ? resolveThemeColorToken(style.backgroundFill, theme)
      : null;
  const sameAsBlockBg = Boolean(
    bgFillColor && accentColor.toLowerCase() === bgFillColor.toLowerCase()
  );
  const safeAccent = sameAsBlockBg ? textColor : accentColor;

  let inlineStyle: React.CSSProperties = {};
  switch (highlightStyle) {
    case 'marker': {
      const markColor = sameAsBlockBg ? `${textColor}38` : `${accentColor}52`;
      inlineStyle = {
        backgroundImage: `linear-gradient(90deg, ${markColor}, ${markColor})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: '100% 42%',
        backgroundPosition: '0 88%',
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
        padding: '0 0.06em',
        borderRadius: '0.06em',
        WebkitTextFillColor: textColor,
      };
      break;
    }
    case 'underline':
      inlineStyle = {
        borderBottom: `0.11em solid ${safeAccent}`,
        paddingBottom: '0.04em',
        WebkitTextFillColor: textColor,
      };
      break;
    case 'pill': {
      const pillBg = sameAsBlockBg ? textColor : accentColor;
      const pillFg = sameAsBlockBg ? bgFillColor! : theme.bg;
      inlineStyle = {
        backgroundColor: pillBg,
        color: pillFg,
        WebkitTextFillColor: pillFg,
        padding: '0.02em 0.16em',
        borderRadius: '0.12em',
        margin: '0 0.04em',
      };
      break;
    }
    case 'outline-pill': {
      const pillColor =
        safeAccent === textColor && !sameAsBlockBg ? textColor : safeAccent;
      inlineStyle = {
        border: `0.055em solid ${pillColor}`,
        color: pillColor,
        WebkitTextFillColor: pillColor,
        borderRadius: '999px',
        padding: '0.02em 0.34em',
        margin: '0 0.06em',
        display: 'inline-block',
        lineHeight: 1.15,
      };
      break;
    }
    case 'accent-text':
    default: {
      const hlColor = sameAsBlockBg
        ? textColor
        : accentColor === textColor
        ? theme.primary
        : accentColor;
      inlineStyle = {
        color: hlColor,
        WebkitTextFillColor: hlColor,
        ...(sameAsBlockBg ? { borderBottom: `0.09em solid ${textColor}` } : {}),
      };
      break;
    }
  }

  return (
    <span key={key} style={inlineStyle}>
      {renderPlainSegment(inner, style, key)}
    </span>
  );
}

export function renderFormattedText(
  content: string,
  style: TextStyleProps,
  theme: ColorTheme
): React.ReactNode {
  const lines = content.split('\n');
  const tokenRegex = /(==[^=]+==|\*\*[^*]+\*\*)/g;
  const textColor = resolveThemeColorToken(style.color, theme);
  const bgFillColor =
    style.backgroundFill && style.backgroundFill !== 'none'
      ? resolveThemeColorToken(style.backgroundFill, theme)
      : null;
  const strongSameAsBg = Boolean(
    bgFillColor && theme.accent.toLowerCase() === bgFillColor.toLowerCase()
  );
  const strongColor = strongSameAsBg ? textColor : theme.accent;

  return lines.map((line, lineIndex) => {
    const tokens = line.split(tokenRegex);
    return (
      <React.Fragment key={`line-${lineIndex}`}>
        {line === '' ? (
          '\u00A0'
        ) : (
          tokens.map((tok, tokIdx) => {
            if (!tok) return null;
            if (tok.startsWith('==') && tok.endsWith('==') && tok.length > 4) {
              const inner = tok.slice(2, -2);
              return renderHighlightSpan(
                inner,
                style.highlightStyle,
                style,
                theme,
                `hl-${lineIndex}-${tokIdx}`
              );
            }
            if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
              const inner = tok.slice(2, -2);
              return (
                <strong
                  key={`b-${lineIndex}-${tokIdx}`}
                  style={{
                    fontWeight: 900,
                    color: strongColor,
                    WebkitTextFillColor: strongColor,
                    ...(strongSameAsBg
                      ? {
                          borderBottom: `0.09em solid ${textColor}`,
                          paddingBottom: '0.02em',
                        }
                      : {}),
                  }}
                >
                  {renderPlainSegment(inner, style, `b-${lineIndex}-${tokIdx}`)}
                </strong>
              );
            }
            return (
              <React.Fragment key={`p-${lineIndex}-${tokIdx}`}>
                {renderPlainSegment(tok, style, `p-${lineIndex}-${tokIdx}`)}
              </React.Fragment>
            );
          })
        )}
        {lineIndex < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}
