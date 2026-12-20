import React from 'react';
import { FONTS } from '../engine/palettes';
import { MoodPalette } from '../types/episode';

export interface HudChromeProps {
  kicker: string;
  title: string;
  accentWord?: string;
  palette: MoodPalette;
  beatLabel?: string;
  beatSublabel?: string;
  chapterTag?: string;
  children: React.ReactNode;
}

const renderAccent = (text: string, accent: string | undefined, color: string): React.ReactNode => {
  if (!accent?.trim()) return text;
  const escaped = accent.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((p, i) =>
    p.toLowerCase() === accent.toLowerCase() ? (
      <span key={i} style={{ color }}>
        {p}
      </span>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    ),
  );
};

export const HudChrome: React.FC<HudChromeProps> = ({
  kicker,
  title,
  accentWord,
  palette,
  beatLabel,
  beatSublabel,
  chapterTag,
  children,
}) => {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '44px 76px 88px',
        boxSizing: 'border-box',
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: palette.accent,
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
              color: palette.ink,
            }}
          >
            {renderAccent(title, accentWord, palette.accent)}
          </div>
        </div>

        {chapterTag ? (
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 14,
              fontWeight: 700,
              color: palette.muted,
              padding: '9px 18px',
              borderRadius: 999,
              backgroundColor: palette.surface,
              border: `1.5px solid ${palette.surfaceBorder}`,
              whiteSpace: 'nowrap',
              marginTop: 4,
            }}
          >
            {chapterTag}
          </div>
        ) : null}
      </div>

      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          paddingTop: 12,
          borderTop: `1px solid ${palette.surfaceBorder}`,
        }}
      >
        <span style={{ fontFamily: FONTS.mono, fontSize: 17, fontWeight: 700, color: palette.accent }}>
          {beatLabel ?? ''}
        </span>
        <span style={{ fontSize: 18, color: palette.muted }}>
          {beatSublabel ?? ''}
        </span>
      </div>
    </div>
  );
};
