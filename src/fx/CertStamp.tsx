import React from 'react';
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { FONTS } from '../engine/palettes';

export interface CertStampProps {
  tier: string;
  domain: string;
  issuer: string;
  status: 'valid' | 'forged' | 'pending';
  sctNote?: string;
  width?: number;
}

export const CertStamp: React.FC<CertStampProps> = ({
  tier,
  domain,
  issuer,
  status,
  sctNote,
  width = 270,
}) => {
  const palette =
    status === 'valid'
      ? { bg: '#ECFDF5', border: '#059669', fg: '#065F46' }
      : status === 'forged'
        ? { bg: '#FEF2F2', border: '#DC2626', fg: '#991B1B' }
        : { bg: '#F5F5F4', border: '#78716C', fg: '#44403C' };

  const Icon =
    status === 'valid'
      ? ShieldCheck
      : status === 'forged'
        ? ShieldAlert
        : CheckCircle2;

  return (
    <div
      style={{
        width,
        padding: '14px 18px',
        borderRadius: 14,
        backgroundColor: palette.bg,
        border: `2.5px solid ${palette.border}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontFamily: FONTS.mono, fontSize: 11, fontWeight: 800, color: palette.fg, letterSpacing: '0.08em' }}>
          {tier}
        </span>
        <Icon size={18} color={palette.border} strokeWidth={2.5} />
      </div>
      <div style={{ fontFamily: FONTS.sans, fontSize: 18, fontWeight: 800, color: '#111827' }}>
        {domain}
      </div>
      <div style={{ fontFamily: FONTS.mono, fontSize: 11.5, color: '#57534E' }}>
        Issuer: {issuer}
      </div>
      {sctNote ? (
        <div
          style={{
            marginTop: 2,
            fontFamily: FONTS.mono,
            fontSize: 10.5,
            fontWeight: 700,
            color: palette.fg,
          }}
        >
          {sctNote}
        </div>
      ) : null}
    </div>
  );
};
