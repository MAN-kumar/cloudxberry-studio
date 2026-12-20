import React from 'react';
import { FONTS } from '../engine/palettes';

export interface ColorMixBeakerProps {
  label: string;
  sublabel?: string;
  liquidColor: string;
  topColor?: string;
  fillPct?: number;
  frame: number;
  size?: number;
}

export const ColorMixBeaker: React.FC<ColorMixBeakerProps> = ({
  label,
  sublabel,
  liquidColor,
  topColor,
  fillPct = 0.62,
  frame,
  size = 128,
}) => {
  const clamped = Math.max(0.08, Math.min(0.92, fillPct));
  const waveY = 126 - clamped * 84;
  const ripple = Math.sin(frame * 0.14) * 3.5;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <svg width={size} height={size * 1.05} viewBox="0 0 120 140">
        <defs>
          <clipPath id={`beaker-${label.replace(/[^a-zA-Z0-9]/g, '')}`}>
            <path d="M 38 22 L 82 22 L 96 120 Q 96 130 86 130 L 34 130 Q 24 130 24 120 Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#beaker-${label.replace(/[^a-zA-Z0-9]/g, '')})`}>
          {/* Base liquid fill */}
          <path
            d={`M 18 ${waveY} Q 42 ${waveY + ripple} 60 ${waveY} T 102 ${waveY} L 102 135 L 18 135 Z`}
            fill={liquidColor}
          />
          {topColor ? (
            <rect x="18" y={waveY - 2} width="84" height="22" fill={topColor} opacity="0.65" />
          ) : null}
        </g>
        {/* Glass flask outline */}
        <path
          d="M 34 18 L 86 18 M 38 18 L 38 28 L 24 120 Q 24 130 34 130 L 86 130 Q 96 130 96 120 L 82 28 L 82 18"
          fill="none"
          stroke="#111827"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Measurement ticks */}
        <line x1="36" y1="68" x2="46" y2="68" stroke="#111827" strokeWidth="2" opacity="0.45" />
        <line x1="33" y1="92" x2="45" y2="92" stroke="#111827" strokeWidth="2" opacity="0.45" />
        <line x1="30" y1="114" x2="43" y2="114" stroke="#111827" strokeWidth="2" opacity="0.45" />
      </svg>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: 15,
          fontWeight: 800,
          color: '#111827',
        }}
      >
        {label}
      </span>
      {sublabel ? (
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11.5,
            fontWeight: 600,
            color: '#57534E',
          }}
        >
          {sublabel}
        </span>
      ) : null}
    </div>
  );
};
