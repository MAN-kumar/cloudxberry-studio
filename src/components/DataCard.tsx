import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { DataCardProps, DataCardRow } from '../types/blueprint';
import { ACCENT_MAP, THEME } from '../styles/theme';

export interface DataCardComponentProps extends DataCardProps {
  delayFrames?: number;
}

const ROW_HIGHLIGHT: Record<
  NonNullable<DataCardRow['highlight']>,
  { bg: string; fg: string; border: string }
> = {
  none: {
    bg: 'transparent',
    fg: THEME.colors.inkPrimary,
    border: 'transparent',
  },
  purple: {
    bg: THEME.colors.accentPurpleSoft,
    fg: THEME.colors.accentPurple,
    border: THEME.colors.accentPurpleBorder,
  },
  green: {
    bg: THEME.colors.greenSoft,
    fg: '#047857',
    border: THEME.colors.greenBorder,
  },
  red: {
    bg: THEME.colors.redSoft,
    fg: '#B91C1C',
    border: THEME.colors.redBorder,
  },
  amber: {
    bg: THEME.colors.amberSoft,
    fg: '#B45309',
    border: THEME.colors.amberBorder,
  },
};

export const DataCard: React.FC<DataCardComponentProps> = ({
  title,
  subtitle,
  badge,
  accent = 'purple',
  rows,
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);

  const cardEnter = spring({
    frame: localFrame,
    fps,
    config: THEME.spring.snappy,
  });

  const accentPalette = ACCENT_MAP[accent];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: THEME.radii.lg,
        border: `1.5px solid ${THEME.colors.borderLight}`,
        boxShadow: THEME.shadows.card,
        overflow: 'hidden',
        opacity: interpolate(cardEnter, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
        fontFamily: THEME.fonts.sans,
      }}
    >
      <div style={{ height: 6, width: '100%', backgroundColor: accentPalette.fg }} />

      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 12,
          padding: '24px 26px 18px',
          borderBottom: `1px solid ${THEME.colors.borderLight}`,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span
            style={{
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: THEME.colors.inkPrimary,
            }}
          >
            {title}
          </span>
          {subtitle ? (
            <span
              style={{
                fontFamily: THEME.fonts.mono,
                fontSize: 14,
                fontWeight: 600,
                color: THEME.colors.inkMuted,
              }}
            >
              {subtitle}
            </span>
          ) : null}
        </div>

        {badge ? (
          <span
            style={{
              fontFamily: THEME.fonts.mono,
              fontSize: 12,
              fontWeight: 700,
              color: accentPalette.fg,
              backgroundColor: accentPalette.bg,
              border: `1px solid ${accentPalette.border}`,
              padding: '6px 12px',
              borderRadius: THEME.radii.pill,
              whiteSpace: 'nowrap',
            }}
          >
            {badge}
          </span>
        ) : null}
      </div>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          padding: '18px 26px 26px',
          gap: 14,
          justifyContent: 'center',
        }}
      >
        {rows.map((row, idx) => {
          const rowSpring = spring({
            frame: localFrame - (8 + idx * 5),
            fps,
            config: THEME.spring.smooth,
          });
          const styleTone = ROW_HIGHLIGHT[row.highlight ?? 'none'];

          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 16,
                padding: '14px 16px',
                borderRadius: THEME.radii.sm,
                backgroundColor:
                  row.highlight && row.highlight !== 'none'
                    ? styleTone.bg
                    : THEME.colors.canvasSubtle,
                border: `1px solid ${
                  row.highlight && row.highlight !== 'none'
                    ? styleTone.border
                    : THEME.colors.borderLight
                }`,
                opacity: interpolate(rowSpring, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(rowSpring, [0, 1], [12, 0])}px)`,
              }}
            >
              <span
                style={{
                  fontFamily: THEME.fonts.mono,
                  fontSize: 16,
                  fontWeight: 600,
                  color: THEME.colors.inkSecondary,
                }}
              >
                {row.key}
              </span>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {row.strikeOldValue ? (
                  <span
                    style={{
                      fontFamily: THEME.fonts.mono,
                      fontSize: 16,
                      fontWeight: 600,
                      color: THEME.colors.red,
                      textDecoration: 'line-through',
                      opacity: 0.75,
                    }}
                  >
                    {row.strikeOldValue}
                  </span>
                ) : null}
                <span
                  style={{
                    fontFamily: THEME.fonts.mono,
                    fontSize: 18,
                    fontWeight: 700,
                    color: styleTone.fg,
                  }}
                >
                  {row.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
