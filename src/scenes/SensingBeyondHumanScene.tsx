import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, RadarRings, WavePath } from '../fx';

const SENSES = [
  { id: 'uv', label: 'UV & Polarized Light', sub: 'Mantis Shrimp · 16 cones', angle: -135, color: '#E879F9' },
  { id: 'sonar', label: '3D Echolocation', sub: 'Bat · 200 clicks/sec', angle: -45, color: '#34D399' },
  { id: 'skin', label: 'Skin Camouflage', sub: 'Cuttlefish · 200 ms', angle: 45, color: '#F59E0B' },
  { id: 'mag', label: 'Magnetic Compass', sub: 'Sea Turtle · Dipole tilt', angle: 135, color: '#60A5FA' },
];

export const SensingBeyondHumanScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const widenProg = resolved[1]?.progress ?? 0;
  const sensesProg = resolved[2]?.progress ?? 0;
  const forcesProg = resolved[3]?.progress ?? 0;

  const apertureR = 92 + widenProg * 120 + Math.sin(frame * 0.06) * 5;
  const spin = frame * 0.18;

  return (
    <HudChrome
      kicker="SENSORY BIOLOGY · OPENING"
      title="Beyond the human window"
      accentWord="window"
      chapterTag="01 / 06"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Human eyes and ears see only a narrow slice'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Invisible spectra surround us right now'}
    >
      <svg viewBox="0 0 1280 560" style={{ width: '100%', maxHeight: 560 }}>
        {/* Background horizon wave field */}
        <g opacity={0.18 + forcesProg * 0.32}>
          <WavePath x0={40} y0={120} width={1200} amplitude={16} cycles={5} phase={frame * 0.05} stroke="#E879F9" strokeWidth={2} />
          <WavePath x0={40} y0={280} width={1200} amplitude={24} cycles={3.5} phase={-frame * 0.04} stroke="#38BDF8" strokeWidth={2} dashed />
          <WavePath x0={40} y0={440} width={1200} amplitude={14} cycles={6} phase={frame * 0.06} stroke="#34D399" strokeWidth={2} />
        </g>

        {/* Expanding radar rings from center */}
        <g opacity={0.25 + widenProg * 0.5}>
          <RadarRings cx={640} cy={280} frame={frame} count={4} maxRadius={300} speed={0.015} color={palette.accent} strokeWidth={1.8} />
        </g>

        {/* Outer rotating degree dial */}
        <g transform={`translate(640, 280) rotate(${spin})`} opacity={0.3 + widenProg * 0.45}>
          <circle cx="0" cy="0" r={apertureR} fill="none" stroke={palette.surfaceBorder} strokeWidth={2} strokeDasharray="10 10" />
          <circle cx="0" cy="0" r={apertureR + 18} fill="none" stroke={palette.accent} strokeWidth={1.4} strokeDasharray="3 18" opacity={0.7} />
        </g>

        {/* Central Human Window */}
        <g transform="translate(640, 280)">
          <circle cx="0" cy="0" r={84} fill={palette.surface} stroke={palette.accent} strokeWidth={3} />
          <path
            d="M -44 0 Q 0 -36 44 0 Q 0 36 -44 0 Z"
            fill="none"
            stroke={palette.ink}
            strokeWidth={3}
          />
          <circle cx={Math.sin(frame * 0.05) * 4} cy="0" r="12" fill={palette.accent} />
          <circle cx={Math.sin(frame * 0.05) * 4} cy="0" r="5" fill={palette.canvas} />
          <text x="0" y="56" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill={palette.muted}>
            HUMAN VIEW
          </text>
        </g>

        {/* 4 Hidden Animal Sense Orbits */}
        {SENSES.map((s, idx) => {
          const rad = (s.angle * Math.PI) / 180;
          const dist = 215 + interpolate(sensesProg, [0, 1], [-80, 0]);
          const bob = Math.sin(frame * 0.055 + idx * 1.4) * 6;
          const x = 640 + Math.cos(rad) * 320;
          const y = 280 + Math.sin(rad) * dist + bob;
          const lineOpacity = sensesProg * 0.72;
          const boxScale = 0.7 + sensesProg * 0.3;

          return (
            <g key={s.id} opacity={interpolate(sensesProg, [0, 1], [0.08, 1])}>
              <line
                x1={640 + Math.cos(rad) * 90}
                y1={280 + Math.sin(rad) * 90}
                x2={x}
                y2={y}
                stroke={s.color}
                strokeWidth={2.2}
                strokeDasharray="7 6"
                opacity={lineOpacity}
              />
              <circle
                cx={640 + Math.cos(rad) * (90 + ((frame * 2.2 + idx * 35) % 190))}
                cy={280 + Math.sin(rad) * (90 + ((frame * 1.5 + idx * 25) % 120))}
                r={4.5}
                fill={s.color}
                opacity={forcesProg * 0.9}
              />
              <g transform={`translate(${x}, ${y}) scale(${boxScale})`}>
                <rect x={-118} y={-40} width={236} height={80} rx={18} fill={palette.surface} stroke={s.color} strokeWidth={2.5} />
                <text x="0" y="-6" textAnchor="middle" fontFamily={FONTS.sans} fontSize="18" fontWeight="700" fill={palette.ink}>
                  {s.label}
                </text>
                <text x="0" y="20" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fill={s.color}>
                  {s.sub}
                </text>
              </g>
            </g>
          );
        })}
      </svg>
    </HudChrome>
  );
};
