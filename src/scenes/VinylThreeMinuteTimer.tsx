import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';

export const VinylThreeMinuteTimer: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  props,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const title = String(props.title ?? 'How Disc Physics Created the 3-Minute Song');
  const rpm = Number(props.rpm ?? 78);
  const diameterInch = Number(props.diameterInch ?? 10);
  const maxMinutes = String(props.maxMinutes ?? '3:00');
  const labelText = String(props.labelText ?? '10" SHELLAC');

  const progress = Math.min(1, frame / Math.max(1, Math.round(scene.durationInSeconds * fps)));
  // Smooth continuous spin scaled visually so it stays calm and CPU-friendly
  const spinDeg = (frame * (rpm / 78) * 1.45) % 360;
  // Tonearm sweeps slowly inward as playback progresses
  const armAngle = 14 + progress * 17;
  const grooveCount = 14;
  const activeGrooveIdx = Math.floor(progress * (grooveCount - 1));

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '64px 96px',
        boxSizing: 'border-box',
        gap: 64,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 16,
            letterSpacing: '0.14em',
            color: palette.accent,
            textTransform: 'uppercase',
          }}
        >
          PHYSICAL FORMAT · {rpm} RPM · {diameterInch}-INCH DISC
        </div>
        <div style={{ fontSize: 48, fontWeight: 700, color: palette.ink, lineHeight: 1.12, letterSpacing: '-0.03em' }}>
          {title}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { k: 'Rotation Speed', v: `${rpm} revolutions / min` },
            { k: 'Disc Diameter', v: `${diameterInch} inches` },
            { k: 'Side Playtime Limit', v: maxMinutes },
            { k: 'Active Stage', v: activeBeat?.cue.label ?? 'Outer groove starts fast' },
          ].map((item, idx) => {
            const on = idx < Math.max(2, resolved.filter((b) => b.isActive).length + 1);
            return (
              <div
                key={item.k}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '16px 20px',
                  borderRadius: 14,
                  backgroundColor: palette.surface,
                  border: `1.5px solid ${idx === 3 ? palette.accent : palette.surfaceBorder}`,
                  opacity: on ? 1 : 0.3,
                }}
              >
                <span style={{ color: palette.muted, fontSize: 18 }}>{item.k}</span>
                <span style={{ color: idx === 3 ? palette.accent : palette.ink, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 18 }}>
                  {item.v}
                </span>
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 18, color: palette.muted, lineHeight: 1.45 }}>
          {activeBeat?.cue.sublabel ?? 'Finer microgrooves later unlocked the 22-minute LP side'}
        </div>
      </div>

      <div style={{ width: 540, height: 540, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg viewBox="0 0 540 540" style={{ width: 540, height: 540 }}>
          <rect x="20" y="20" width="500" height="500" rx="34" fill={palette.surface} stroke={palette.surfaceBorder} strokeWidth="2" />
          <g transform={`translate(245, 275) rotate(${spinDeg})`}>
            <circle cx="0" cy="0" r="198" fill="#0B0E14" stroke={palette.surfaceBorder} strokeWidth="3" />
            {Array.from({ length: grooveCount }).map((_, idx) => {
              const r = 186 - idx * 8.2;
              const isLit = idx === activeGrooveIdx;
              return (
                <circle
                  key={idx}
                  cx="0"
                  cy="0"
                  r={r}
                  fill="none"
                  stroke={isLit ? palette.accent : '#253042'}
                  strokeWidth={isLit ? 2.4 : 1}
                  opacity={isLit ? 0.95 : 0.65}
                />
              );
            })}
            <path d="M -180 0 A 180 180 0 0 1 -105 -146" fill="none" stroke="#FFFFFF" strokeWidth="10" opacity="0.06" />
            <path d="M 180 0 A 180 180 0 0 1 105 146" fill="none" stroke="#FFFFFF" strokeWidth="10" opacity="0.06" />
            <circle cx="0" cy="0" r="68" fill={palette.accent} opacity="0.92" />
            <circle cx="0" cy="0" r="56" fill="none" stroke={palette.canvas} strokeWidth="1.5" opacity="0.45" />
            <text x="0" y="-12" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill={palette.canvas}>
              {labelText}
            </text>
            <text x="0" y="18" textAnchor="middle" fontFamily={FONTS.sans} fontSize="22" fontWeight="800" fill={palette.canvas}>
              {rpm} RPM
            </text>
            <circle cx="0" cy="0" r="8" fill={palette.canvas} />
          </g>

          <g transform={`translate(458, 92) rotate(${armAngle})`}>
            <circle cx="0" cy="0" r="24" fill={palette.surfaceBorder} stroke={palette.muted} strokeWidth="2" />
            <circle cx="0" cy="0" r="9" fill={palette.ink} />
            <line x1="0" y1="0" x2="-48" y2="270" stroke={palette.ink} strokeWidth="7" strokeLinecap="round" />
            <rect x="-64" y="256" width="26" height="36" rx="5" fill={palette.secondary} transform="rotate(14 -48 270)" />
            <circle cx="-54" cy="292" r="4" fill={palette.accent} />
          </g>
        </svg>
      </div>
    </div>
  );
};
