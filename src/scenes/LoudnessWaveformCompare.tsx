import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';

interface WaveColumn {
  title: string;
  era: string;
  badge: string;
  peakMode: 'dynamic' | 'brickwall' | 'normalized';
  lufs: string;
}

const DEFAULT_COLS: WaveColumn[] = [
  { title: 'Analog Tape', era: '1975', badge: 'DR 14', peakMode: 'dynamic', lufs: '-18 LUFS' },
  { title: 'Loudness War CD', era: '2003', badge: 'DR 4', peakMode: 'brickwall', lufs: '-6 LUFS' },
  { title: 'Streaming Target', era: '2025', badge: 'NORM', peakMode: 'normalized', lufs: '-14 LUFS' },
];

export const LoudnessWaveformCompare: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  props,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const title = String(props.title ?? 'Dynamic Range vs. The Loudness War');
  const cols = Array.isArray(props.columns) ? (props.columns as WaveColumn[]) : DEFAULT_COLS;
  const activeIdx = Math.min(cols.length - 1, Math.max(0, resolved.filter((b) => b.isActive).length - 1));
  const bars = 28;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '64px 96px',
        boxSizing: 'border-box',
        gap: 34,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 16, letterSpacing: '0.14em', color: palette.accent, textTransform: 'uppercase' }}>
          MASTERING & PSYCHOACOUSTICS
        </div>
        <div style={{ fontSize: 50, fontWeight: 700, color: palette.ink, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 28 }}>
        {cols.map((col, cIdx) => {
          const isCurrent = cIdx === activeIdx;
          const isUnlocked = cIdx <= activeIdx || frame < 10;
          const color =
            col.peakMode === 'brickwall'
              ? palette.danger
              : col.peakMode === 'normalized'
                ? palette.success
                : palette.accent;

          return (
            <div
              key={col.title}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
                padding: '26px 24px',
                borderRadius: 22,
                backgroundColor: palette.surface,
                border: `1.5px solid ${isCurrent ? color : palette.surfaceBorder}`,
                opacity: isUnlocked ? 1 : 0.28,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: palette.ink }}>{col.title}</div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: palette.muted }}>{col.era}</div>
                </div>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 13,
                    fontWeight: 700,
                    color,
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: `1px solid ${color}`,
                  }}
                >
                  {col.badge}
                </span>
              </div>

              <svg viewBox="0 0 360 220" style={{ width: '100%', height: 220 }}>
                <line x1="0" y1="110" x2="360" y2="110" stroke={palette.surfaceBorder} strokeWidth="1.5" />
                {col.peakMode === 'brickwall' ? (
                  <>
                    <line x1="0" y1="18" x2="360" y2="18" stroke={palette.danger} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.65" />
                    <line x1="0" y1="202" x2="360" y2="202" stroke={palette.danger} strokeWidth="1.5" strokeDasharray="6 4" opacity="0.65" />
                  </>
                ) : null}
                {Array.from({ length: bars }).map((_, bIdx) => {
                  const seed = Math.abs(Math.sin(bIdx * 1.37 + frame * 0.08 + cIdx * 2.1));
                  const baseH =
                    col.peakMode === 'brickwall'
                      ? 84 + seed * 16
                      : col.peakMode === 'normalized'
                        ? 34 + seed * 42
                        : 14 + Math.pow(seed, 1.55) * 82;
                  const x = 6 + bIdx * 12.6;
                  return (
                    <rect
                      key={bIdx}
                      x={x}
                      y={110 - baseH}
                      width={7.5}
                      height={baseH * 2}
                      rx={3.5}
                      fill={color}
                      opacity={isCurrent ? 0.92 : 0.62}
                    />
                  );
                })}
              </svg>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 15, color: palette.muted }}>Integrated Loudness</span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 20, fontWeight: 700, color }}>
                  {col.lufs}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19 }}>
        <span style={{ color: palette.accent, fontFamily: FONTS.mono, fontWeight: 600 }}>
          {activeBeat?.cue.label ?? 'Turning quiet parts up crushes the emotional contrast of peaks'}
        </span>
        <span style={{ color: palette.muted }}>
          {activeBeat?.cue.sublabel ?? 'Normalization ended the advantage of clipping'}
        </span>
      </div>
    </div>
  );
};
