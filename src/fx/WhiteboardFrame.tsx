import React from 'react';
import { FONTS } from '../engine/palettes';
import { MoodPalette } from '../types/episode';

export interface WhiteboardFrameProps {
  kicker: string;
  title: string;
  accentWord?: string;
  chapterTag: string;
  beatLabel?: string;
  beatSublabel?: string;
  statusPill?: { text: string; tone: 'danger' | 'success' | 'accent' | 'warning' };
  palette: MoodPalette;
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

export const WhiteboardFrame: React.FC<WhiteboardFrameProps> = ({
  kicker,
  title,
  accentWord,
  chapterTag,
  beatLabel,
  beatSublabel,
  statusPill,
  palette,
  children,
}) => {
  const pillColor =
    statusPill?.tone === 'danger'
      ? '#DC2626'
      : statusPill?.tone === 'success'
        ? '#059669'
        : statusPill?.tone === 'warning'
          ? '#EA580C'
          : '#2563EB';

  const pillBg =
    statusPill?.tone === 'danger'
      ? '#FEF2F2'
      : statusPill?.tone === 'success'
        ? '#ECFDF5'
        : statusPill?.tone === 'warning'
          ? '#FFF7ED'
          : '#EFF6FF';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: palette.canvas,
        backgroundImage: 'radial-gradient(#D6D3D1 1.4px, transparent 1.4px)',
        backgroundSize: '30px 30px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '40px 72px 84px',
        boxSizing: 'border-box',
        fontFamily: FONTS.sans,
      }}
    >
      {/* Top Whiteboard Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: 14, fontWeight: 700, letterSpacing: '0.14em', color: palette.accent, textTransform: 'uppercase' }}>
            {kicker}
          </div>
          <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.03em', color: palette.ink }}>
            {renderAccent(title, accentWord, palette.accent)}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
          {statusPill ? (
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 999,
                backgroundColor: pillBg,
                border: `2px solid ${pillColor}`,
                fontFamily: FONTS.mono,
                fontSize: 13,
                fontWeight: 800,
                color: pillColor,
                whiteSpace: 'nowrap',
              }}
            >
              {statusPill.text}
            </div>
          ) : null}
          <div
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #D6D3D1',
              fontFamily: FONTS.mono,
              fontSize: 13,
              fontWeight: 700,
              color: '#57534E',
              whiteSpace: 'nowrap',
            }}
          >
            {chapterTag}
          </div>
        </div>
      </div>

      {/* Persistent Board Area */}
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
        }}
      >
        {children}
      </div>

      {/* Bottom Beat Caption Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 24,
          paddingTop: 12,
          borderTop: '2px solid #E7E5E4',
        }}
      >
        <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: palette.accent }}>
          {beatLabel ?? ''}
        </span>
        <span style={{ fontSize: 17, fontWeight: 500, color: '#57534E' }}>
          {beatSublabel ?? ''}
        </span>
      </div>
    </div>
  );
};
