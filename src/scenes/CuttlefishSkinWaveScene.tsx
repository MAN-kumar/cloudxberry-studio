import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, hash01, mixHex } from '../fx';

const TERRAINS = [
  { name: 'VOLCANIC ROCK', primary: '#64748B', secondary: '#334155', accent: '#94A3B8' },
  { name: 'GOLDEN SAND', primary: '#D97706', secondary: '#78350F', accent: '#FBBF24' },
  { name: 'REEF CORAL', primary: '#14B8A6', secondary: '#0F766E', accent: '#FB7185' },
];

export const CuttlefishSkinWaveScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const skinProg = resolved[1]?.progress ?? 0;
  const waveProg = resolved[2]?.progress ?? 0;
  const blindProg = resolved[3]?.progress ?? 0;

  // Cycle smoothly across rock -> sand -> coral as beats advance
  const terrainIdx = Math.min(2, Math.floor((waveProg * 2.1 + (frame * 0.008)) % 3));
  const curTerrain = TERRAINS[terrainIdx];
  const nextTerrain = TERRAINS[(terrainIdx + 1) % 3];
  const blend = ((frame * 0.015) % 1);
  const baseTone = mixHex(curTerrain.primary, nextTerrain.primary, blend * 0.35);
  const darkTone = mixHex(curTerrain.secondary, nextTerrain.secondary, blend * 0.35);
  const scanX = 320 + ((frame * 8.5) % 640);

  // Chromatophore lattice inside the mantle ellipse
  const dots: Array<{ cx: number; cy: number; seed: number }> = [];
  for (let row = -5; row <= 5; row++) {
    for (let col = -9; col <= 9; col++) {
      const lx = col * 27;
      const ly = row * 21;
      if ((lx * lx) / (248 * 248) + (ly * ly) / (112 * 112) <= 0.88) {
        dots.push({ cx: 640 + lx, cy: 255 + ly, seed: row * 17 + col * 31 });
      }
    }
  }

  return (
    <HudChrome
      kicker="OCEAN FLOOR · CHROMATOPHORES"
      title="Living pixels in 200 milliseconds"
      accentWord="milliseconds"
      chapterTag="04 / 06"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Millions of elastic pigment sacs line its skin'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Matches rock, sand, and coral while colorblind'}
    >
      <svg viewBox="0 0 1280 560" style={{ width: '100%', maxHeight: 560 }}>
        {/* Seafloor background strips: Rock / Sand / Coral */}
        {TERRAINS.map((ter, i) => {
          const isActive = i === terrainIdx;
          const x = 40 + i * 408;
          return (
            <g key={ter.name}>
              <rect
                x={x}
                y={40}
                width={384}
                height={430}
                rx={24}
                fill={blindProg > 0.35 && i !== 1 ? '#1E242B' : ter.secondary}
                opacity={isActive ? 0.55 : 0.22}
                stroke={isActive ? ter.accent : palette.surfaceBorder}
                strokeWidth={isActive ? 2.5 : 1.5}
              />
              <text
                x={x + 192}
                y={442}
                textAnchor="middle"
                fontFamily={FONTS.mono}
                fontSize="14"
                fontWeight="700"
                fill={isActive ? ter.accent : palette.muted}
              >
                {ter.name}
              </text>
            </g>
          );
        })}

        {/* Neural scanline wave sweeping across mantle */}
        {waveProg > 0.1 ? (
          <line
            x1={scanX}
            y1={115}
            x2={scanX}
            y2={395}
            stroke={curTerrain.accent}
            strokeWidth={3}
            opacity={0.75}
          />
        ) : null}

        {/* Stylized top-down Cuttlefish Body */}
        <g transform={`translate(0, ${Math.sin(frame * 0.06) * 6})`}>
          {/* Undulating fin ribbon */}
          <ellipse cx="640" cy="255" rx="285" ry="134" fill={darkTone} stroke={curTerrain.accent} strokeWidth="2.5" opacity="0.7" />
          {/* Tentacle arms */}
          {[-28, -14, 0, 14, 28].map((dy, i) => (
            <path
              key={i}
              d={`M 900 ${255 + dy} Q 960 ${255 + dy + Math.sin(frame * 0.12 + i) * 16} 1020 ${255 + dy * 1.4}`}
              fill="none"
              stroke={baseTone}
              strokeWidth={11}
              strokeLinecap="round"
            />
          ))}
          {/* Main mantle shell */}
          <ellipse cx="640" cy="255" rx="262" ry="118" fill={palette.canvas} stroke={baseTone} strokeWidth="3.5" />

          {/* Elastic Chromatophore Pigment Cells */}
          {dots.map((d, idx) => {
            const wavePhase = Math.sin(d.cx * 0.025 - frame * 0.14 + hash01(d.seed) * 2.4);
            const r = (4 + (wavePhase * 0.5 + 0.5) * (6.2 + skinProg * 3.5));
            const useAccent = hash01(d.seed + 7) > 0.68;
            const fillColor =
              blindProg > 0.45 && idx % 3 === 0
                ? '#CBD5E1'
                : useAccent
                  ? curTerrain.accent
                  : baseTone;
            return (
              <circle
                key={idx}
                cx={d.cx}
                cy={d.cy}
                r={r}
                fill={fillColor}
                opacity={0.45 + (wavePhase * 0.5 + 0.5) * 0.52}
              />
            );
          })}

          {/* Distinctive W-shaped cuttlefish eyes */}
          <circle cx="870" cy="218" r="14" fill="#0B1117" stroke="#E2E8F0" strokeWidth="2.5" />
          <circle cx="870" cy="292" r="14" fill="#0B1117" stroke="#E2E8F0" strokeWidth="2.5" />
          <path d="M 862 218 Q 870 226 878 218" fill="none" stroke="#F8FAFC" strokeWidth="2.5" />
          <path d="M 862 292 Q 870 284 878 292" fill="none" stroke="#F8FAFC" strokeWidth="2.5" />
        </g>

        {/* Bottom Paradox Badge */}
        <g transform="translate(360, 492)" opacity={0.4 + blindProg * 0.6}>
          <rect x="0" y="0" width="560" height="44" rx="22" fill={palette.surface} stroke={blindProg > 0.35 ? '#FB7185' : palette.surfaceBorder} strokeWidth="2" />
          <text x="280" y="28" textAnchor="middle" fontFamily={FONTS.mono} fontSize="15" fontWeight="700" fill={blindProg > 0.35 ? '#FB7185' : palette.ink}>
            {blindProg > 0.35
              ? 'RETINA CHECK: 100% COLORBLIND · MATCHES VIA POLARIZATION'
              : 'RESPONSE SPEED: < 200 MILLISECONDS ACROSS ENTIRE MANTLE'}
          </text>
        </g>
      </svg>
    </HudChrome>
  );
};
