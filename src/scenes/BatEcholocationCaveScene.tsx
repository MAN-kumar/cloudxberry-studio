import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, RadarRings } from '../fx';

export const BatEcholocationCaveScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const clicksProg = resolved[1]?.progress ?? 0;
  const echoProg = resolved[2]?.progress ?? 0;
  const mapProg = resolved[3]?.progress ?? 0;

  // Bat gently bobs while wings flap smoothly
  const batX = 270 + Math.sin(frame * 0.04) * 18;
  const batY = 275 + Math.sin(frame * 0.075) * 16;
  const wingFlap = Math.sin(frame * 0.28) * 34;

  // Moth flutters ahead inside the sonar beam
  const mothX = 920 + Math.cos(frame * 0.06) * 28;
  const mothY = 245 + Math.sin(frame * 0.11) * 38;
  const mothWing = Math.abs(Math.sin(frame * 0.45)) * 18 + 6;

  return (
    <HudChrome
      kicker="MIDNIGHT CAVE · BIOSONAR"
      title="Painting a 3D map with echoes"
      accentWord="echoes"
      chapterTag="03 / 06"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Flying blind through pitch-black limestone'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Up to 200 ultrasonic clicks per second'}
    >
      <svg viewBox="0 0 1280 560" style={{ width: '100%', maxHeight: 640 }}>
        <defs>
          <clipPath id="cave-interior">
            <rect x="0" y="0" width="1280" height="560" rx="26" />
          </clipPath>
        </defs>
        {/* Cave Frame */}
        <rect x="0" y="0" width="1280" height="560" rx="26" fill={palette.surface} stroke={palette.surfaceBorder} strokeWidth="2" />
        <g clipPath="url(#cave-interior)">

        {/* 3D wireframe depth grid painted by echoes */}
        <g opacity={0.14 + mapProg * 0.52}>
          {Array.from({ length: 11 }).map((_, idx) => {
            const x = 420 + idx * 78;
            return (
              <line key={`v${idx}`} x1={x} y1={70} x2={x} y2={490} stroke="#34D399" strokeWidth="1" opacity="0.45" />
            );
          })}
          {Array.from({ length: 6 }).map((_, idx) => {
            const y = 90 + idx * 76;
            return (
              <line key={`h${idx}`} x1={380} y1={y} x2={1220} y2={y} stroke="#34D399" strokeWidth="1" opacity="0.45" />
            );
          })}
        </g>

        {/* Jagged cave stalactites (top) */}
        <path
          d="M0 0 L1280 0 L1280 78 L1190 126 L1120 68 L1010 112 L920 56 L820 132 L730 62 L620 108 L510 54 L410 118 L290 66 L190 122 L95 58 L0 94 Z"
          fill="#060A0F"
          stroke={mapProg > 0.2 ? '#34D399' : '#1E293B'}
          strokeWidth={1.8}
        />

        {/* Jagged cave stalagmites (bottom) */}
        <path
          d="M0 560 L1280 560 L1280 462 L1170 434 L1065 492 L960 448 L860 494 L750 432 L645 496 L530 442 L430 492 L310 438 L205 494 L105 446 L0 482 Z"
          fill="#060A0F"
          stroke={mapProg > 0.2 ? '#34D399' : '#1E293B'}
          strokeWidth={1.8}
        />

        {/* Outgoing ultrasonic clicks (emerald arcs) */}
        <g opacity={0.35 + clicksProg * 0.65}>
          <RadarRings
            cx={batX + 34}
            cy={batY}
            frame={frame}
            count={6}
            maxRadius={680}
            speed={0.026}
            color="#34D399"
            strokeWidth={2.8}
            arcSpreadDeg={54}
            directionDeg={-3}
          />
        </g>

        {/* Returning echoes from moth back to bat (ice blue) */}
        {echoProg > 0.05 ? (
          <g opacity={echoProg * 0.85}>
            <RadarRings
              cx={mothX - 18}
              cy={mothY}
              frame={frame}
              count={4}
              maxRadius={580}
              speed={0.024}
              color="#60A5FA"
              strokeWidth={2.4}
              arcSpreadDeg={48}
              directionDeg={176}
            />
          </g>
        ) : null}

        {/* Stylized Bat Silhouette */}
        <g transform={`translate(${batX}, ${batY})`}>
          <path
            d={`M -8 -6 Q -55 ${-48 - wingFlap} -112 ${-12 - wingFlap * 0.7} Q -70 ${20 - wingFlap * 0.2} -36 16 Q -18 22 -8 10 Z`}
            fill="#E2E8F0"
            opacity="0.92"
          />
          <path
            d={`M 8 -6 Q 55 ${-48 - wingFlap * 0.85} 98 ${-18 - wingFlap * 0.6} Q 60 ${16 - wingFlap * 0.2} 32 14 Q 18 20 8 10 Z`}
            fill="#CBD5E1"
            opacity="0.72"
          />
          <ellipse cx="0" cy="4" rx="22" ry="14" fill="#E2E8F0" />
          <polygon points="-8,-6 -14,-24 -2,-10" fill="#E2E8F0" />
          <polygon points="8,-6 14,-24 2,-10" fill="#E2E8F0" />
          <circle cx="14" cy="0" r="3" fill="#34D399" />
        </g>

        {/* Moth Target + Lock Box */}
        <g transform={`translate(${mothX}, ${mothY})`}>
          {mapProg > 0.15 ? (
            <g opacity={mapProg}>
              <rect x="-46" y="-44" width="92" height="88" rx="10" fill="none" stroke="#FBBF24" strokeWidth="2.2" strokeDasharray="8 6" />
              <text x="0" y="-54" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill="#FBBF24">
                TARGET LOCK · Δt 3.8ms
              </text>
            </g>
          ) : null}
          <ellipse cx="-14" cy="0" rx={mothWing} ry="12" fill="#FBBF24" opacity="0.88" />
          <ellipse cx="14" cy="0" rx={mothWing} ry="12" fill="#FBBF24" opacity="0.88" />
          <ellipse cx="0" cy="0" rx="5" ry="14" fill="#FEF3C7" />
        </g>

        </g>
        {/* Telemetry pill */}
        <g transform="translate(36, 488)">
          <rect x="0" y="0" width="290" height="44" rx="12" fill="#060A0F" stroke="#34D399" strokeWidth="1.5" />
          <text x="18" y="27" fontFamily={FONTS.mono} fontSize="15" fontWeight="700" fill="#34D399">
            {clicksProg > 0.3 ? '200 CLICKS / SEC · 45 kHz' : 'APPROACHING CAVE WALL'}
          </text>
        </g>
      </svg>
    </HudChrome>
  );
};
