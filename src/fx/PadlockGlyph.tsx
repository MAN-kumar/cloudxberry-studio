import React from 'react';
import { FONTS } from '../engine/palettes';

export type PadlockState = 'open' | 'locked' | 'broken' | 'verified';

export interface PadlockGlyphProps {
  state: PadlockState;
  size?: number;
  label?: string;
}

export const PadlockGlyph: React.FC<PadlockGlyphProps> = ({
  state,
  size = 54,
  label,
}) => {
  const color =
    state === 'verified' || state === 'locked'
      ? '#059669'
      : state === 'broken'
        ? '#DC2626'
        : '#EA580C';

  const bg =
    state === 'verified' || state === 'locked'
      ? '#ECFDF5'
      : state === 'broken'
        ? '#FEF2F2'
        : '#FFF7ED';

  const shackleShift = state === 'open' ? -6 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
      <svg width={size} height={size} viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="30" fill={bg} stroke={color} strokeWidth="2.5" />
        {/* Shackle */}
        {state === 'broken' ? (
          <path
            d="M 22 29 V 21 A 10 10 0 0 1 38 14"
            fill="none"
            stroke={color}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        ) : (
          <path
            d={`M 22 ${29 + shackleShift} V ${22 + shackleShift} A 10 10 0 0 1 42 ${22 + shackleShift} V 29`}
            fill="none"
            stroke={color}
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        )}
        {/* Body */}
        <rect x="17" y="29" width="30" height="22" rx="6" fill={color} />
        {state === 'verified' ? (
          <polyline
            points="25,40 30,45 39,35"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <circle cx="32" cy="40" r="3.8" fill="#FFFFFF" />
        )}
      </svg>
      {label ? (
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 11,
            fontWeight: 800,
            color,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
};
