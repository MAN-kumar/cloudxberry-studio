import React from 'react';
import { Mail, Lock, ShieldAlert, XCircle } from 'lucide-react';
import { FONTS } from '../engine/palettes';

export type PacketState = 'plaintext' | 'encrypted' | 'tampered' | 'rejected';

export interface PacketEnvelopeProps {
  label: string;
  bodyText: string;
  state: PacketState;
  width?: number;
}

export const PacketEnvelope: React.FC<PacketEnvelopeProps> = ({
  label,
  bodyText,
  state,
  width = 230,
}) => {
  const palette =
    state === 'encrypted'
      ? { bg: '#ECFDF5', border: '#059669', fg: '#065F46', tag: 'LOCKED' }
      : state === 'tampered'
        ? { bg: '#FEF2F2', border: '#DC2626', fg: '#991B1B', tag: 'MODIFIED' }
        : state === 'rejected'
          ? { bg: '#FFF1F2', border: '#E11D48', fg: '#9F1239', tag: 'DROPPED' }
          : { bg: '#FFFBEB', border: '#EA580C', fg: '#9A3412', tag: 'PLAIN' };

  const Icon =
    state === 'encrypted'
      ? Lock
      : state === 'tampered'
        ? ShieldAlert
        : state === 'rejected'
          ? XCircle
          : Mail;

  return (
    <div
      style={{
        width,
        padding: '10px 14px',
        borderRadius: 12,
        backgroundColor: palette.bg,
        border: `2px solid ${palette.border}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 5,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icon size={14} color={palette.border} strokeWidth={2.5} />
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 11,
              fontWeight: 800,
              color: palette.fg,
              letterSpacing: '0.06em',
            }}
          >
            {label}
          </span>
        </div>
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 9.5,
            fontWeight: 800,
            color: '#FFFFFF',
            backgroundColor: palette.border,
            padding: '2px 7px',
            borderRadius: 999,
          }}
        >
          {palette.tag}
        </span>
      </div>
      <div
        style={{
          fontFamily: FONTS.mono,
          fontSize: 12.5,
          fontWeight: 700,
          color: '#111827',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {bodyText}
      </div>
    </div>
  );
};
