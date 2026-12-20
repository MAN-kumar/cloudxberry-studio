import React from 'react';
import { FONTS } from '../engine/palettes';
import { MoodPalette } from '../types/episode';

export type NodeStatus = 'idle' | 'active' | 'warning' | 'danger' | 'success';

export interface PipelineNodeCardProps {
  stepTag?: string;
  title: string;
  subtitle?: string;
  badge?: string;
  status?: NodeStatus;
  icon?: React.ReactNode;
  width?: number;
  palette: MoodPalette;
  pulse?: boolean;
}

export const PipelineNodeCard: React.FC<PipelineNodeCardProps> = ({
  stepTag,
  title,
  subtitle,
  badge,
  status = 'idle',
  icon,
  width = 230,
  palette,
  pulse = false,
}) => {
  const toneColor =
    status === 'danger'
      ? palette.danger
      : status === 'success'
        ? palette.success
        : status === 'warning'
          ? '#F59E0B'
          : status === 'active'
            ? palette.accent
            : palette.surfaceBorder;

  const textColor = status === 'idle' ? palette.muted : toneColor;

  return (
    <div
      style={{
        width,
        padding: '18px 20px',
        borderRadius: 18,
        backgroundColor: palette.surface,
        border: `2px solid ${toneColor}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        boxSizing: 'border-box',
        transform: pulse ? 'scale(1.03)' : 'scale(1)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {icon ? (
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: palette.canvas,
                border: `1.5px solid ${toneColor}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {icon}
            </div>
          ) : null}
          {stepTag ? (
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: textColor,
                textTransform: 'uppercase',
              }}
            >
              {stepTag}
            </span>
          ) : null}
        </div>

        {badge ? (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 700,
              color: textColor,
              padding: '3px 9px',
              borderRadius: 999,
              backgroundColor: palette.canvas,
              border: `1px solid ${toneColor}`,
              whiteSpace: 'nowrap',
            }}
          >
            {badge}
          </span>
        ) : null}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 20,
            fontWeight: 800,
            color: palette.ink,
            letterSpacing: '-0.02em',
          }}
        >
          {title}
        </span>
        {subtitle ? (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              color: palette.muted,
            }}
          >
            {subtitle}
          </span>
        ) : null}
      </div>
    </div>
  );
};
