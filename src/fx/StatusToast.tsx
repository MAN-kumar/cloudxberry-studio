import React from 'react';
import { interpolate } from 'remotion';
import { AlertTriangle, Bell, CheckCircle2, Clock, ShieldAlert } from 'lucide-react';
import { MoodPalette } from '../types/episode';
import { FONTS } from '../engine/palettes';

export type ToastTone = 'info' | 'accent' | 'success' | 'danger' | 'warning';

export interface StatusToastProps {
  title: string;
  message: string;
  badge?: string;
  tone?: ToastTone;
  progress: number;
  palette: MoodPalette;
  width?: number;
}

export const StatusToast: React.FC<StatusToastProps> = ({
  title,
  message,
  badge,
  tone = 'accent',
  progress,
  palette,
  width = 560,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped <= 0.01) return null;

  const toneColor =
    tone === 'danger'
      ? palette.danger
      : tone === 'success'
        ? palette.success
        : tone === 'warning'
          ? palette.secondary
          : tone === 'info'
            ? palette.muted
            : palette.accent;

  const Icon =
    tone === 'danger'
      ? ShieldAlert
      : tone === 'success'
        ? CheckCircle2
        : tone === 'warning'
          ? AlertTriangle
          : tone === 'info'
            ? Clock
            : Bell;

  return (
    <div
      style={{
        width,
        padding: '18px 22px',
        borderRadius: 16,
        backgroundColor: palette.surface,
        border: `2px solid ${toneColor}`,
        display: 'flex',
        alignItems: 'flex-start',
        gap: 16,
        opacity: interpolate(clamped, [0, 1], [0, 1]),
        transform: `translate3d(0, ${interpolate(clamped, [0, 1], [-18, 0]).toFixed(1)}px, 0) scale(${interpolate(
          clamped,
          [0, 1],
          [0.95, 1],
        ).toFixed(4)})`,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 12,
          backgroundColor: palette.canvas,
          border: `1.5px solid ${toneColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={22} color={toneColor} strokeWidth={2.4} />
      </div>

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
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
          {badge ? (
            <span
              style={{
                padding: '3px 10px',
                borderRadius: 999,
                backgroundColor: palette.canvas,
                border: `1px solid ${toneColor}`,
                fontFamily: FONTS.mono,
                fontSize: 12,
                fontWeight: 700,
                color: toneColor,
                textTransform: 'uppercase',
              }}
            >
              {badge}
            </span>
          ) : null}
        </div>
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 16,
            lineHeight: 1.4,
            color: palette.muted,
          }}
        >
          {message}
        </span>
      </div>
    </div>
  );
};
