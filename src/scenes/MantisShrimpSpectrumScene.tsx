import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, WavePath, pulseWindow } from '../fx';

const CONE_COLORS = [
  '#4C1D95', '#6D28D9', '#8B5CF6', '#A855F7',
  '#C026D3', '#E879F9', '#2563EB', '#38BDF8',
  '#06B6D4', '#2DD4BF', '#10B981', '#84CC16',
  '#EAB308', '#F59E0B', '#F97316', '#EF4444',
];

export const MantisShrimpSpectrumScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const conesProg = resolved[1]?.progress ?? 0;
  const uvProg = resolved[2]?.progress ?? 0;
  const strikeProg = resolved[3]?.progress ?? 0;
  const strikeStart = resolved[3]?.startFrame ?? 9999;

  // Dramatic cavitation flash centered right after strike hits
  const flashIntensity =
    strikeProg > 0 ? pulseWindow(frame, strikeStart + 18, 12) : 0;
  const shockR =
    strikeProg > 0 && frame > strikeStart + 12
      ? Math.min(200, (frame - strikeStart - 12) * 5.2)
      : 0;
  const clubX = 110 + interpolate(strikeProg, [0, 1], [0, 260]);

  return (
    <HudChrome
      kicker="CORAL REEF · VISION & CAVITATION"
      title="Sixteen color channels and a flash"
      accentWord="Sixteen"
      chapterTag="02 / 06"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Human eyes rely on three color receptors'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Mantis shrimp pack sixteen channels plus UV'}
    >
      <svg viewBox="0 0 1280 560" style={{ width: '100%', maxHeight: 560 }}>
        {/* Left panel: Human 3 cones */}
        <g transform="translate(50, 44)">
          <rect x="0" y="0" width="350" height="230" rx="22" fill={palette.surface} stroke={palette.surfaceBorder} strokeWidth="2" />
          <text x="28" y="42" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill={palette.muted}>
            HUMAN RETINA
          </text>
          <text x="28" y="76" fontFamily={FONTS.sans} fontSize="30" fontWeight="800" fill={palette.ink}>
            3 Receptors
          </text>
          {[
            { label: 'Blue', color: '#3B82F6', h: 72 },
            { label: 'Green', color: '#22C55E', h: 86 },
            { label: 'Red', color: '#EF4444', h: 78 },
          ].map((c, i) => (
            <g key={c.label} transform={`translate(${66 + i * 90}, 190)`}>
              <rect
                x={-22}
                y={-c.h * (0.92 + Math.sin(frame * 0.06 + i) * 0.06)}
                width={44}
                height={c.h * (0.92 + Math.sin(frame * 0.06 + i) * 0.06)}
                rx={10}
                fill={c.color}
              />
              <text x="0" y="22" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fill={palette.muted}>
                {c.label}
              </text>
            </g>
          ))}
        </g>

        {/* Right panel: Mantis Shrimp 16 cones */}
        <g transform="translate(440, 44)">
          <rect x="0" y="0" width="790" height="230" rx="22" fill={palette.surface} stroke={conesProg > 0.2 ? '#E879F9' : palette.surfaceBorder} strokeWidth="2" />
          <text x="30" y="42" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill="#E879F9">
            MANTIS SHRIMP · COMPOUND EYE
          </text>
          <text x="30" y="76" fontFamily={FONTS.sans} fontSize="30" fontWeight="800" fill={palette.ink}>
            16 Photoreceptor Channels
          </text>
          <text x="640" y="42" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill="#2DD4BF">
            UV + POLARIZED
          </text>

          {CONE_COLORS.map((col, idx) => {
            const delayT = Math.max(0, Math.min(1, conesProg * 1.4 - idx * 0.04));
            const h = (52 + Math.sin(frame * 0.08 + idx * 0.55) * 14 + (idx < 5 ? 24 : 8)) * (0.15 + delayT * 0.85);
            const x = 42 + idx * 44.5;
            return (
              <rect
                key={idx}
                x={x}
                y={192 - h}
                width={28}
                height={h}
                rx={7}
                fill={col}
                opacity={0.25 + delayT * 0.75}
              />
            );
          })}
          <text x="42" y="214" fontFamily={FONTS.mono} fontSize="12" fill="#E879F9">
            UV (300nm)
          </text>
          <text x="662" y="214" fontFamily={FONTS.mono} fontSize="12" fill="#F87171">
            Far Red (720nm)
          </text>
        </g>

        {/* Bottom-left: Polarized light wave visual */}
        <g transform="translate(50, 310)">
          <rect x="0" y="0" width="560" height="210" rx="22" fill={palette.surface} stroke={uvProg > 0.2 ? '#2DD4BF' : palette.surfaceBorder} strokeWidth="2" />
          <text x="28" y="38" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill="#2DD4BF">
            POLARIZED WAVE ORIENTATION
          </text>
          <WavePath
            x0={34}
            y0={120}
            width={492}
            amplitude={34}
            cycles={4}
            phase={frame * 0.1}
            stroke="#E879F9"
            strokeWidth={3.5}
            progress={0.45 + uvProg * 0.55}
          />
          <WavePath
            x0={34}
            y0={120}
            width={492}
            amplitude={24}
            cycles={4}
            phase={frame * 0.1 + 1.57}
            stroke="#2DD4BF"
            strokeWidth={2.5}
            dashed
            progress={0.35 + uvProg * 0.65}
          />
          <text x="28" y="186" fontFamily={FONTS.sans} fontSize="15" fill={palette.muted}>
            Detects linear & circular wave twists invisible to humans
          </text>
        </g>

        {/* Bottom-right: Bullet-speed cavitation strike & light flash */}
        <g transform="translate(650, 310)">
          <rect x="0" y="0" width="580" height="210" rx="22" fill={palette.surface} stroke={strikeProg > 0.2 ? '#FDE047' : palette.surfaceBorder} strokeWidth="2" />
          <text x="28" y="38" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill="#FDE047">
            RAPTORIAL STRIKE · 10,400 G
          </text>

          {/* Motion trail behind club */}
          <line x1={90} y1={122} x2={clubX} y2={122} stroke="#2DD4BF" strokeWidth={8} strokeLinecap="round" opacity={0.45} />

          {/* Stylized armored club */}
          <g transform={`translate(${clubX}, 122)`}>
            <ellipse cx="0" cy="0" rx="34" ry="20" fill="#2DD4BF" stroke="#E2E8F0" strokeWidth="2.5" />
            <circle cx="14" cy="-5" r="5" fill="#06111B" />
          </g>

          {/* Target shell */}
          <circle cx="430" cy="122" r="28" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />

          {/* Cavitation shockwave & sonoluminescence flash */}
          {shockR > 0 ? (
            <circle
              cx="402"
              cy="122"
              r={shockR}
              fill="none"
              stroke="#FDE047"
              strokeWidth={3.5}
              opacity={Math.max(0, 1 - shockR / 200)}
            />
          ) : null}
          {flashIntensity > 0.02 ? (
            <>
              <circle cx="402" cy="122" r={46 * flashIntensity} fill="#FEF08A" opacity={0.5 * flashIntensity} />
              <circle cx="402" cy="122" r={22 * flashIntensity} fill="#FFFFFF" opacity={0.95 * flashIntensity} />
            </>
          ) : null}

          <text x="28" y="186" fontFamily={FONTS.sans} fontSize="15" fill={palette.muted}>
            {strikeProg > 0.4 ? 'Collapsing bubble flashes with brief sonoluminescence light' : 'Accelerates faster than a .22 caliber bullet'}
          </text>
        </g>
      </svg>
    </HudChrome>
  );
};
