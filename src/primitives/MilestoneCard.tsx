import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MilestonePayload, MoodPalette, VisualMode } from '../types/episode';
import { FONTS } from '../engine/palettes';
import { renderAccentText } from '../engine/AccentText';

export interface MilestoneCardProps {
  data: MilestonePayload;
  palette: MoodPalette;
  mode: VisualMode;
}

export const MilestoneCard: React.FC<MilestoneCardProps> = ({ data, palette, mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: mode === 'sleep_lecture' ? 30 : 18, stiffness: 120, mass: 0.9 },
  });
  const lineWidth = interpolate(enter, [0, 1], [0, 220]);
  const subOpacity = interpolate(frame, [10, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const isSerifMode = mode === 'sleep_lecture' || mode === 'editorial_hybrid';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 140px',
        textAlign: 'center',
        boxSizing: 'border-box',
        gap: 26,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '10px 22px',
          borderRadius: 999,
          border: `1.5px solid ${palette.surfaceBorder}`,
          backgroundColor: palette.surface,
          fontFamily: FONTS.mono,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: palette.accent,
          opacity: interpolate(enter, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(enter, [0, 1], [16, 0])}px)`,
        }}
      >
        <span>{data.kicker}</span>
        {data.timestampTag ? (
          <span style={{ color: palette.muted }}>· {data.timestampTag}</span>
        ) : null}
      </div>

      <h1
        style={{
          margin: 0,
          fontFamily: isSerifMode ? FONTS.serif : FONTS.sans,
          fontSize: mode === 'sleep_lecture' ? 78 : 88,
          lineHeight: 1.08,
          fontWeight: isSerifMode ? 700 : 900,
          letterSpacing: isSerifMode ? '-0.02em' : '-0.04em',
          color: palette.ink,
          opacity: interpolate(enter, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
          maxWidth: 1460,
        }}
      >
        {renderAccentText(data.headline, data.accentWord, palette.accent)}
      </h1>

      <div
        style={{
          width: lineWidth,
          height: 4,
          borderRadius: 99,
          backgroundColor: palette.accent,
          opacity: 0.9,
        }}
      />

      {data.subline ? (
        <p
          style={{
            margin: 0,
            fontFamily: FONTS.sans,
            fontSize: 30,
            lineHeight: 1.45,
            fontWeight: 500,
            color: palette.muted,
            maxWidth: 1120,
            opacity: subOpacity,
            transform: `translateY(${interpolate(subOpacity, [0, 1], [14, 0])}px)`,
          }}
        >
          {data.subline}
        </p>
      ) : null}
    </div>
  );
};
