import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';

interface HarmonicMode {
  ratio: string;
  label: string;
  n: number;
  note: string;
}

const DEFAULT_MODES: HarmonicMode[] = [
  { ratio: '1:1', label: 'Fundamental', n: 1, note: '220 Hz · A3' },
  { ratio: '2:1', label: 'Octave Split', n: 2, note: '440 Hz · A4' },
  { ratio: '3:2', label: 'Perfect Fifth', n: 3, note: '330 Hz · E4' },
];

const buildSinePath = (
  x0: number,
  width: number,
  centerY: number,
  amplitude: number,
  harmonics: number,
  phase: number,
  samples = 120,
): string => {
  const pts: string[] = [];
  const oscillation = Math.cos(phase);
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const x = x0 + t * width;
    const y = centerY + Math.sin(t * harmonics * Math.PI) * amplitude * oscillation;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};

export const AcousticWaveHarmonics: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  props,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const title = String(props.title ?? 'String Ratios & Harmonic Overtones');
  const subtitle = String(props.subtitle ?? 'How vibrating physics creates musical consonance');
  const baseHz = Number(props.baseHz ?? 220);
  const modes = Array.isArray(props.modes) ? (props.modes as HarmonicMode[]) : DEFAULT_MODES;

  const beatCount = resolved.filter((b) => b.isActive).length;
  const activeStage = Math.min(modes.length - 1, Math.max(0, beatCount - 1));
  const phase = frame * 0.14;
  const slowBreath = Math.sin(frame * 0.04) * 3;

  const stringX = 215;
  const stringW = 815;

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
        gap: 28,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 16,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: palette.accent,
          }}
        >
          ACOUSTIC PHYSICS · {baseHz} HZ FUNDAMENTAL
        </div>
        <div style={{ fontSize: 52, fontWeight: 700, color: palette.ink, letterSpacing: '-0.03em' }}>
          {title}
        </div>
        <div style={{ fontSize: 22, color: palette.muted }}>{subtitle}</div>
      </div>

      <div
        style={{
          width: '100%',
          backgroundColor: palette.surface,
          border: `1.5px solid ${palette.surfaceBorder}`,
          borderRadius: 24,
          padding: '28px 36px',
          boxSizing: 'border-box',
        }}
      >
        <svg viewBox="0 0 1200 470" style={{ width: '100%', height: 470 }}>
          {modes.map((mode, idx) => {
            const cy = 95 + idx * 145;
            const unlocked = idx <= activeStage || frame < 12;
            const beatProg = resolved[idx]?.progress ?? (idx === 0 ? 1 : 0);
            const isCurrent = idx === activeStage;
            const opacity = unlocked ? interpolate(beatProg, [0, 1], [0.22, 1]) : 0.16;
            const amp = (isCurrent ? 34 : 22) + (idx === 0 ? slowBreath * 0.5 : 0);
            const waveColor = idx === 0 ? palette.accent : idx === 1 ? palette.secondary : palette.success;

            const nodes = Array.from({ length: mode.n + 1 }, (_, k) => stringX + (k / mode.n) * stringW);

            return (
              <g key={mode.ratio} opacity={opacity}>
                <line
                  x1={stringX}
                  y1={cy}
                  x2={stringX + stringW}
                  y2={cy}
                  stroke={palette.surfaceBorder}
                  strokeWidth={2}
                  strokeDasharray="6 6"
                />
                <path
                  d={buildSinePath(stringX, stringW, cy, amp, mode.n, phase + idx * 1.1)}
                  fill="none"
                  stroke={waveColor}
                  strokeWidth={isCurrent ? 5 : 3.2}
                  strokeLinecap="round"
                />
                <path
                  d={buildSinePath(stringX, stringW, cy, -amp * 0.72, mode.n, -phase + idx * 0.7)}
                  fill="none"
                  stroke={waveColor}
                  strokeWidth={2}
                  opacity={0.35}
                />
                {nodes.map((nx, nIdx) => (
                  <circle
                    key={nIdx}
                    cx={nx}
                    cy={cy}
                    r={nIdx === 0 || nIdx === mode.n ? 7 : 5.5}
                    fill={palette.canvas}
                    stroke={waveColor}
                    strokeWidth={3}
                  />
                ))}
                <text x={36} y={cy - 4} fontFamily={FONTS.mono} fontSize={26} fontWeight={700} fill={waveColor}>
                  {mode.ratio}
                </text>
                <text x={36} y={cy + 22} fontFamily={FONTS.sans} fontSize={14} fill={palette.muted}>
                  {mode.label}
                </text>
                <text
                  x={1062}
                  y={cy + 6}
                  fontFamily={FONTS.mono}
                  fontSize={16}
                  fontWeight={600}
                  fill={isCurrent ? palette.ink : palette.muted}
                >
                  {mode.note}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 19 }}>
        <span style={{ color: palette.accent, fontFamily: FONTS.mono, fontWeight: 600 }}>
          {activeBeat?.cue.label ?? 'Whole string vibrates as one fundamental pitch'}
        </span>
        <span style={{ color: palette.muted }}>
          {activeBeat?.cue.sublabel ?? 'Halving string length doubles frequency'}
        </span>
      </div>
    </div>
  );
};
