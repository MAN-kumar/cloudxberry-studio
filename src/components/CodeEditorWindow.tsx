import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { CodeEditorProps } from '../types/blueprint';
import { THEME } from '../styles/theme';

export interface CodeEditorWindowProps extends CodeEditorProps {
  delayFrames?: number;
}

const KEYWORDS = new Set([
  'async',
  'await',
  'const',
  'let',
  'var',
  'return',
  'if',
  'else',
  'for',
  'while',
  'function',
  'export',
  'import',
  'from',
  'try',
  'catch',
  'throw',
  'new',
  'class',
  'def',
  'SELECT',
  'FROM',
  'WHERE',
  'INSERT',
  'INTO',
  'UPDATE',
  'SET',
  'DELETE',
  'JOIN',
  'ORDER',
  'BY',
  'LIMIT',
  'AND',
  'OR',
  'VALUES',
  'true',
  'false',
  'null',
]);

const tokenizeLine = (line: string): Array<{ text: string; color: string }> => {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('#') || trimmed.startsWith('--')) {
    return [{ text: line, color: '#64748B' }];
  }

  const tokenRegex =
    /('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  const segments: Array<{ text: string; color: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(line);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: line.slice(lastIndex, match.index),
        color: '#CBD5E1',
      });
    }

    const token = match[0];
    let color = '#E2E8F0';
    if (token.startsWith("'") || token.startsWith('"') || token.startsWith('`')) {
      color = '#86EFAC';
    } else if (/^\d/.test(token)) {
      color = '#FDBA74';
    } else if (KEYWORDS.has(token)) {
      color = '#C084FC';
    } else if (line[match.index + token.length] === '(') {
      color = '#38BDF8';
    }

    segments.push({ text: token, color });
    lastIndex = match.index + token.length;
    match = tokenRegex.exec(line);
  }

  if (lastIndex < line.length) {
    segments.push({
      text: line.slice(lastIndex),
      color: '#CBD5E1',
    });
  }

  return segments;
};

export const CodeEditorWindow: React.FC<CodeEditorWindowProps> = ({
  filename,
  language,
  lines,
  highlightLines = [],
  revealMode = 'line_by_line',
  startLineNumber = 1,
  badge,
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);

  const containerEnter = spring({
    frame: localFrame,
    fps,
    config: THEME.spring.smooth,
  });

  const translateY = interpolate(containerEnter, [0, 1], [24, 0]);
  const opacity = interpolate(containerEnter, [0, 1], [0, 1]);
  const highlightSet = new Set(highlightLines);

  const totalChars = lines.reduce((acc, l) => acc + l.length + 1, 0);
  const charsVisible =
    revealMode === 'typewriter'
      ? Math.floor(
          interpolate(localFrame, [6, Math.max(36, totalChars * 0.45)], [0, totalChars], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        )
      : totalChars;

  let runningChars = 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: THEME.colors.darkSurface,
        borderRadius: THEME.radii.lg,
        border: `1.5px solid ${THEME.colors.darkBorder}`,
        boxShadow: THEME.shadows.window,
        overflow: 'hidden',
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 22px',
          backgroundColor: THEME.colors.darkSurfaceRaised,
          borderBottom: `1px solid ${THEME.colors.darkBorder}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#EF4444' }} />
            <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#F59E0B' }} />
            <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#10B981' }} />
          </div>
          <span
            style={{
              fontFamily: THEME.fonts.mono,
              fontSize: 16,
              fontWeight: 600,
              color: THEME.colors.darkText,
            }}
          >
            {filename}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {badge ? (
            <span
              style={{
                fontFamily: THEME.fonts.sans,
                fontSize: 13,
                fontWeight: 700,
                color: '#DDD6FE',
                backgroundColor: 'rgba(124, 58, 237, 0.25)',
                border: '1px solid rgba(167, 139, 250, 0.45)',
                padding: '4px 12px',
                borderRadius: THEME.radii.pill,
              }}
            >
              {badge}
            </span>
          ) : null}
          <span
            style={{
              fontFamily: THEME.fonts.mono,
              fontSize: 12,
              fontWeight: 600,
              textTransform: 'uppercase',
              color: THEME.colors.darkMuted,
              padding: '4px 9px',
              borderRadius: 6,
              backgroundColor: 'rgba(148, 163, 184, 0.12)',
            }}
          >
            {language}
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          padding: '22px 0',
          fontFamily: THEME.fonts.mono,
          fontSize: 19,
          lineHeight: 1.65,
          justifyContent: 'center',
        }}
      >
        {lines.map((rawLine, idx) => {
          const lineNumber = startLineNumber + idx;
          const isHighlighted = highlightSet.has(lineNumber);

          const lineStartChar = runningChars;
          runningChars += rawLine.length + 1;

          let visibleLine = rawLine;
          let lineOpacity = 1;
          let lineOffset = 0;

          if (revealMode === 'typewriter') {
            const take = Math.max(0, Math.min(rawLine.length, charsVisible - lineStartChar));
            visibleLine = rawLine.slice(0, take);
            lineOpacity = charsVisible >= lineStartChar ? 1 : 0;
          } else if (revealMode === 'line_by_line') {
            const lineStartFrame = 6 + idx * 4;
            const prog = interpolate(localFrame, [lineStartFrame, lineStartFrame + 10], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
            lineOpacity = prog;
            lineOffset = interpolate(prog, [0, 1], [10, 0]);
          }

          const tokens = tokenizeLine(visibleLine);
          const showCursor =
            revealMode === 'typewriter' &&
            charsVisible >= lineStartChar &&
            charsVisible <= lineStartChar + rawLine.length &&
            Math.floor(localFrame / 12) % 2 === 0;

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                padding: '2px 24px',
                backgroundColor: isHighlighted ? 'rgba(124, 58, 237, 0.18)' : 'transparent',
                borderLeft: isHighlighted
                  ? `4px solid ${THEME.colors.accentPurple}`
                  : '4px solid transparent',
                opacity: lineOpacity,
                transform: `translateX(${lineOffset}px)`,
                minHeight: 31,
              }}
            >
              <span
                style={{
                  width: 40,
                  flexShrink: 0,
                  color: isHighlighted ? '#C4B5FD' : '#475569',
                  fontSize: 15,
                  userSelect: 'none',
                }}
              >
                {lineNumber}
              </span>
              <span style={{ whiteSpace: 'pre', flex: 1 }}>
                {tokens.length === 0 ? ' ' : null}
                {tokens.map((tok, tIdx) => (
                  <span key={tIdx} style={{ color: tok.color }}>
                    {tok.text}
                  </span>
                ))}
                {showCursor ? (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 10,
                      height: 20,
                      marginLeft: 2,
                      verticalAlign: 'middle',
                      backgroundColor: THEME.colors.accentPurple,
                    }}
                  />
                ) : null}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
