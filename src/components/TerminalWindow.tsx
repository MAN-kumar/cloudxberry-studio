import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { TerminalLine, TerminalProps } from '../types/blueprint';
import { THEME } from '../styles/theme';

export interface TerminalWindowProps extends TerminalProps {
  delayFrames?: number;
}

const LINE_COLORS: Record<NonNullable<TerminalLine['kind']>, string> = {
  command: '#F8FAFC',
  info: '#CBD5E1',
  success: '#34D399',
  warn: '#FBBF24',
  error: '#F87171',
  dim: '#64748B',
};

export const TerminalWindow: React.FC<TerminalWindowProps> = ({
  title,
  prompt = '$',
  lines,
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);

  const enter = spring({
    frame: localFrame,
    fps,
    config: THEME.spring.smooth,
  });

  const translateY = interpolate(enter, [0, 1], [24, 0]);
  const opacity = interpolate(enter, [0, 1], [0, 1]);
  const cursorVisible = Math.floor(localFrame / 14) % 2 === 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#090D16',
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
          padding: '15px 22px',
          backgroundColor: '#111827',
          borderBottom: `1px solid ${THEME.colors.darkBorder}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#EF4444' }} />
          <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#F59E0B' }} />
          <div style={{ width: 12, height: 12, borderRadius: 999, backgroundColor: '#10B981' }} />
        </div>
        <span
          style={{
            fontFamily: THEME.fonts.mono,
            fontSize: 15,
            fontWeight: 600,
            color: THEME.colors.darkMuted,
          }}
        >
          {title}
        </span>
        <div style={{ width: 48 }} />
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          padding: '26px 28px',
          gap: 12,
          fontFamily: THEME.fonts.mono,
          fontSize: 19,
          lineHeight: 1.5,
          justifyContent: 'flex-start',
        }}
      >
        {lines.map((line, idx) => {
          const kind = line.kind ?? 'info';
          const startFrame = Math.round((line.delaySec ?? idx * 0.45) * fps);
          const elapsed = localFrame - startFrame;

          if (elapsed < 0) {
            return null;
          }

          const lineOpacity = interpolate(elapsed, [0, 8], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          const isCommand = kind === 'command';
          const displayText = isCommand
            ? line.text.slice(
                0,
                Math.floor(
                  interpolate(elapsed, [0, Math.max(12, line.text.length * 1.1)], [0, line.text.length], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  }),
                ),
              )
            : line.text;

          const isLastVisible =
            idx === lines.length - 1 ||
            localFrame < Math.round((lines[idx + 1].delaySec ?? (idx + 1) * 0.45) * fps);

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'baseline',
                gap: 10,
                opacity: lineOpacity,
                color: LINE_COLORS[kind],
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {isCommand ? (
                <span style={{ color: '#A78BFA', fontWeight: 700, flexShrink: 0 }}>{prompt}</span>
              ) : null}
              <span>
                {displayText}
                {isLastVisible && cursorVisible ? (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 10,
                      height: 20,
                      marginLeft: 6,
                      verticalAlign: 'middle',
                      backgroundColor: '#A78BFA',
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
