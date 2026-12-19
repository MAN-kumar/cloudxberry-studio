import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { MetricCardProps } from '../types/blueprint';
import { THEME } from '../styles/theme';

export interface MetricCardComponentProps extends MetricCardProps {
  delayFrames?: number;
}

const STATUS_STYLE: Record<
  MetricCardProps['status'],
  { color: string; bg: string; label: string }
> = {
  healthy: { color: THEME.colors.green, bg: 'rgba(16, 185, 129, 0.16)', label: 'HEALTHY' },
  warning: { color: THEME.colors.amber, bg: 'rgba(245, 158, 11, 0.16)', label: 'ELEVATED' },
  critical: { color: THEME.colors.red, bg: 'rgba(239, 68, 68, 0.16)', label: 'CRITICAL' },
};

export const MetricCard: React.FC<MetricCardComponentProps> = ({
  title,
  value,
  unit = '',
  delta,
  status,
  chartType,
  series,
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

  const tone = STATUS_STYLE[status];
  const maxVal = Math.max(100, ...series.map((s) => s.value));

  const parsedNum = Number(value);
  const isNumeric = !Number.isNaN(parsedNum);
  const countProgress = interpolate(localFrame, [4, 28], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const decimals = value.includes('.') ? value.split('.')[1].length : 0;
  const displayValue = isNumeric ? (parsedNum * countProgress).toFixed(decimals) : value;

  const sparkW = 540;
  const sparkH = 190;
  const padX = 24;
  const padY = 20;

  const sparkPoints = series.map((pt, idx) => {
    const x =
      series.length <= 1
        ? sparkW / 2
        : padX + (idx / (series.length - 1)) * (sparkW - padX * 2);
    const y = sparkH - padY - (pt.value / maxVal) * (sparkH - padY * 2);
    return { x, y, label: pt.label, value: pt.value };
  });

  const polylineStr = sparkPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaStr =
    sparkPoints.length > 0
      ? `M ${sparkPoints[0].x} ${sparkH - padY} ` +
        sparkPoints.map((p) => `L ${p.x} ${p.y}`).join(' ') +
        ` L ${sparkPoints[sparkPoints.length - 1].x} ${sparkH - padY} Z`
      : '';

  const lineDraw = interpolate(localFrame, [8, 36], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const gaugePct = Math.min(1, Math.max(0, (isNumeric ? parsedNum : 50) / 100)) * lineDraw;
  const gaugeRadius = 82;
  const gaugeCircumference = Math.PI * gaugeRadius;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: '28px 30px',
        backgroundColor: THEME.colors.darkSurface,
        borderRadius: THEME.radii.lg,
        border: `1.5px solid ${THEME.colors.darkBorder}`,
        boxShadow: THEME.shadows.window,
        fontFamily: THEME.fonts.sans,
        opacity: interpolate(enter, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <span
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: THEME.colors.darkText,
          }}
        >
          {title}
        </span>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            borderRadius: THEME.radii.pill,
            backgroundColor: tone.bg,
          }}
        >
          <div style={{ width: 8, height: 8, borderRadius: 999, backgroundColor: tone.color }} />
          <span
            style={{
              fontFamily: THEME.fonts.mono,
              fontSize: 12,
              fontWeight: 700,
              color: tone.color,
            }}
          >
            {tone.label}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginTop: 8 }}>
        <span
          style={{
            fontFamily: THEME.fonts.mono,
            fontSize: 64,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            color: '#FFFFFF',
            lineHeight: 1,
          }}
        >
          {displayValue}
          <span style={{ fontSize: 32, color: THEME.colors.darkMuted, marginLeft: 4 }}>{unit}</span>
        </span>

        {delta ? (
          <span
            style={{
              fontFamily: THEME.fonts.mono,
              fontSize: 16,
              fontWeight: 700,
              color: tone.color,
              backgroundColor: tone.bg,
              padding: '5px 12px',
              borderRadius: THEME.radii.pill,
            }}
          >
            {delta}
          </span>
        ) : null}
      </div>

      <div
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          marginTop: 22,
          paddingTop: 18,
          borderTop: `1px solid ${THEME.colors.darkBorder}`,
        }}
      >
        {chartType === 'bar' ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: 16,
              width: '100%',
              height: 220,
            }}
          >
            {series.map((pt, idx) => {
              const barSpring = spring({
                frame: localFrame - (6 + idx * 4),
                fps,
                config: THEME.spring.snappy,
              });
              const heightPct = Math.max(6, (pt.value / maxVal) * 100) * barSpring;
              const isPeak = idx === series.length - 1;

              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    flex: 1,
                    height: '100%',
                    gap: 10,
                  }}
                >
                  <span
                    style={{
                      fontFamily: THEME.fonts.mono,
                      fontSize: 13,
                      fontWeight: 700,
                      color: isPeak ? tone.color : THEME.colors.darkMuted,
                    }}
                  >
                    {pt.value}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 68,
                      height: `${heightPct}%`,
                      borderRadius: '10px 10px 4px 4px',
                      backgroundColor: isPeak ? tone.color : 'rgba(148, 163, 184, 0.28)',
                    }}
                  />
                  <span
                    style={{
                      fontFamily: THEME.fonts.mono,
                      fontSize: 13,
                      color: THEME.colors.darkMuted,
                    }}
                  >
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        {chartType === 'sparkline' ? (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <svg viewBox={`0 0 ${sparkW} ${sparkH}`} style={{ width: '100%', height: 200 }}>
              <defs>
                <linearGradient id={`grad-${status}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={tone.color} stopOpacity="0.35" />
                  <stop offset="100%" stopColor={tone.color} stopOpacity="0.02" />
                </linearGradient>
              </defs>
              <path d={areaStr} fill={`url(#grad-${status})`} opacity={lineDraw} />
              <polyline
                points={polylineStr}
                fill="none"
                stroke={tone.color}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                strokeDasharray={100}
                strokeDashoffset={100 * (1 - lineDraw)}
              />
              {sparkPoints.map((pt, idx) => (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={5.5}
                  fill="#0F172A"
                  stroke={tone.color}
                  strokeWidth={3}
                  opacity={lineDraw}
                />
              ))}
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 10px' }}>
              {series.map((pt, idx) => (
                <span
                  key={idx}
                  style={{
                    fontFamily: THEME.fonts.mono,
                    fontSize: 13,
                    color: THEME.colors.darkMuted,
                  }}
                >
                  {pt.label}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        {chartType === 'gauge' ? (
          <svg viewBox="0 0 240 140" style={{ width: 320, height: 185 }}>
            <path
              d="M 38 118 A 82 82 0 0 1 202 118"
              fill="none"
              stroke={THEME.colors.darkBorder}
              strokeWidth={18}
              strokeLinecap="round"
            />
            <path
              d="M 38 118 A 82 82 0 0 1 202 118"
              fill="none"
              stroke={tone.color}
              strokeWidth={18}
              strokeLinecap="round"
              strokeDasharray={gaugeCircumference}
              strokeDashoffset={gaugeCircumference * (1 - gaugePct)}
            />
          </svg>
        ) : null}
      </div>
    </div>
  );
};
