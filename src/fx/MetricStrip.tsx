import React from 'react';
import { FONTS } from '../engine/palettes';
import { MoodPalette } from '../types/episode';

export interface MetricStripItem {
  label: string;
  value: string;
  tone?: 'ink' | 'accent' | 'success' | 'danger' | 'warning';
}

export interface MetricStripProps {
  items: MetricStripItem[];
  palette: MoodPalette;
}

export const MetricStrip: React.FC<MetricStripProps> = ({ items, palette }) => {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
        gap: 16,
        width: '100%',
      }}
    >
      {items.map((item) => {
        const fg =
          item.tone === 'danger'
            ? palette.danger
            : item.tone === 'success'
              ? palette.success
              : item.tone === 'warning'
                ? '#F59E0B'
                : item.tone === 'accent'
                  ? palette.accent
                  : palette.ink;
        const border = item.tone && item.tone !== 'ink' ? fg : palette.surfaceBorder;

        return (
          <div
            key={item.label}
            style={{
              padding: '14px 18px',
              borderRadius: 14,
              backgroundColor: palette.surface,
              border: `1.5px solid ${border}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 4,
            }}
          >
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: palette.muted,
              }}
            >
              {item.label}
            </span>
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 28,
                fontWeight: 800,
                color: fg,
                letterSpacing: '-0.02em',
              }}
            >
              {item.value}
            </span>
          </div>
        );
      })}
    </div>
  );
};
