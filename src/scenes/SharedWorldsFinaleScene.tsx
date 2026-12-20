import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, hash01 } from '../fx';

const WORLDS = [
  { name: 'UV & Polarization', species: 'Mantis Shrimp', color: '#E879F9', ox: -165, oy: -75 },
  { name: '3D Biosonar', species: 'Cave Bat', color: '#34D399', ox: 165, oy: -75 },
  { name: 'Living Skin', species: 'Cuttlefish', color: '#F59E0B', ox: -165, oy: 85 },
  { name: 'Magnetic Tilt', species: 'Sea Turtle', color: '#60A5FA', ox: 165, oy: 85 },
];

export const SharedWorldsFinaleScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const revealProg = resolved[1]?.progress ?? 0;
  const expandProg = resolved[2]?.progress ?? 0;

  return (
    <HudChrome
      kicker="SYNTHESIS · SHARED PLANET"
      title="We are sharing millions of worlds"
      accentWord="millions"
      chapterTag="06 / 06"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Four creatures, four completely different realities'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Every hidden sense rewrites what is possible'}
    >
      <svg viewBox="0 0 1280 560" style={{ width: '100%', maxHeight: 560 }}>
        {/* Expanding constellation of millions of sensory realities */}
        {Array.from({ length: 48 }).map((_, i) => {
          const ang = hash01(i * 11) * Math.PI * 2;
          const dist = 120 + hash01(i * 17) * 460 * (0.45 + expandProg * 0.55);
          const x = 640 + Math.cos(ang + frame * 0.002 * (i % 2 === 0 ? 1 : -1)) * dist;
          const y = 275 + Math.sin(ang + frame * 0.002 * (i % 2 === 0 ? 1 : -1)) * dist * 0.52;
          const colors = ['#E879F9', '#34D399', '#F59E0B', '#60A5FA', '#FDE047'];
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={2.5 + hash01(i * 23) * 3}
              fill={colors[i % colors.length]}
              opacity={(0.12 + expandProg * 0.6) * (0.7 + Math.sin(frame * 0.07 + i) * 0.3)}
            />
          );
        })}

        {/* Four Overlapping Umwelt Lenses */}
        {WORLDS.map((w, idx) => {
          const driftX = Math.sin(frame * 0.03 + idx * 1.5) * 10;
          const driftY = Math.cos(frame * 0.035 + idx * 1.2) * 8;
          const spread = 1 + expandProg * 0.25;
          const cx = 640 + w.ox * spread + driftX;
          const cy = 275 + w.oy * spread + driftY;
          return (
            <g key={w.species} opacity={0.45 + revealProg * 0.55}>
              <circle cx={cx} cy={cy} r={118} fill={w.color} opacity={0.12} />
              <circle cx={cx} cy={cy} r={118} fill="none" stroke={w.color} strokeWidth={2.6} />
              <text x={cx} y={cy - 6} textAnchor="middle" fontFamily={FONTS.sans} fontSize="19" fontWeight="800" fill={palette.ink}>
                {w.species}
              </text>
              <text x={cx} y={cy + 20} textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fill={w.color}>
                {w.name}
              </text>
            </g>
          );
        })}

        {/* Central Shared Earth Core */}
        <g transform="translate(640, 275)">
          <circle cx="0" cy="0" r={66 + Math.sin(frame * 0.05) * 3} fill={palette.canvas} stroke={palette.ink} strokeWidth={2.5} />
          <text x="0" y="-4" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill={palette.accent}>
            ONE EARTH
          </text>
          <text x="0" y="18" textAnchor="middle" fontFamily={FONTS.sans} fontSize="16" fontWeight="700" fill={palette.ink}>
            ∞ Views
          </text>
        </g>
      </svg>
    </HudChrome>
  );
};
