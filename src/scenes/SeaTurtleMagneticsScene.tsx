import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, RadarRings } from '../fx';

export const SeaTurtleMagneticsScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const swimProg = resolved[1]?.progress ?? 0;
  const returnProg = resolved[2]?.progress ?? 0;
  const compassProg = resolved[3]?.progress ?? 0;

  // Parametric ocean migration loop from beach (320, 310) -> open gyre -> back to beach
  const loopT = Math.min(1, 0.08 + swimProg * 0.44 + returnProg * 0.48);
  const angle = Math.PI + loopT * Math.PI * 2;
  const tx = 640 + Math.cos(angle) * 320;
  const ty = 285 + Math.sin(angle) * 145;
  const flipper = Math.sin(frame * 0.2) * 12;
  const dipAngle = 32 + Math.sin(frame * 0.05) * 18;
  const dashOffset = -(frame * 1.4) % 28;

  return (
    <HudChrome
      kicker="OPEN OCEAN · MAGNETORECEPTION"
      title="A living compass across Earth"
      accentWord="compass"
      chapterTag="05 / 06"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Hatches on a quiet beach and enters open water'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Reads Earth magnetic field inclination to return home'}
    >
      <svg viewBox="0 0 1280 560" style={{ width: '100%', maxHeight: 560 }}>
        {/* Geomagnetic dipole field arcs */}
        <g opacity={0.28 + compassProg * 0.52}>
          {[190, 260, 330, 410].map((ry, idx) => (
            <ellipse
              key={idx}
              cx="640"
              cy="285"
              rx={ry + 115}
              ry={ry * 0.62}
              fill="none"
              stroke="#34D399"
              strokeWidth={1.6}
              strokeDasharray="10 10"
              strokeDashoffset={dashOffset * (idx % 2 === 0 ? 1 : -1)}
              opacity={0.75 - idx * 0.12}
            />
          ))}
        </g>

        {/* Central Ocean Globe */}
        <circle cx="640" cy="285" r="195" fill="#0B1B33" stroke="#60A5FA" strokeWidth="2.8" />
        <ellipse cx="640" cy="285" rx="195" ry="68" fill="none" stroke="#1E3A5F" strokeWidth="1.5" />
        <ellipse cx="640" cy="285" rx="100" ry="195" fill="none" stroke="#1E3A5F" strokeWidth="1.5" />

        {/* Migration Gyre Path */}
        <ellipse
          cx="640"
          cy="285"
          rx="320"
          ry="145"
          fill="none"
          stroke="#FBBF24"
          strokeWidth={3.2}
          strokeDasharray="12 8"
          strokeDashoffset={dashOffset}
          opacity={0.35 + swimProg * 0.55}
        />

        {/* Nesting Beach Beacon */}
        <g transform="translate(320, 285)">
          <RadarRings cx={0} cy={0} frame={frame} count={3} maxRadius={72} speed={0.02} color="#FBBF24" strokeWidth={2} opacity={0.8} />
          <circle cx="0" cy="0" r="14" fill="#FBBF24" stroke="#050B16" strokeWidth="3" />
          <text x="-48" y="-34" textAnchor="end" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill="#FBBF24">
            HOME BEACH
          </text>
          <text x="-48" y="-14" textAnchor="end" fontFamily={FONTS.sans} fontSize="12.5" fill={palette.muted}>
            Returns decades later
          </text>
        </g>

        {/* Swimming Sea Turtle Silhouette */}
        <g transform={`translate(${tx}, ${ty})`}>
          <ellipse cx="0" cy="0" rx="22" ry="15" fill="#34D399" stroke="#E2E8F0" strokeWidth="2" />
          <circle cx="24" cy="0" r="8" fill="#86EFAC" />
          <path d={`M 6 -12 Q 20 ${-28 - flipper} 32 -16`} fill="none" stroke="#34D399" strokeWidth="6" strokeLinecap="round" />
          <path d={`M 6 12 Q 20 ${28 + flipper} 32 16`} fill="none" stroke="#34D399" strokeWidth="6" strokeLinecap="round" />
          <text x="0" y="46" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill="#86EFAC">
            {Math.round(loopT * 8200)} mi
          </text>
        </g>

        {/* Geomagnetic Inclination Compass Dial */}
        <g transform="translate(1075, 130)" opacity={0.35 + compassProg * 0.65}>
          <circle cx="0" cy="0" r="72" fill={palette.surface} stroke="#34D399" strokeWidth="2.5" />
          <line x1="-58" y1="0" x2="58" y2="0" stroke={palette.surfaceBorder} strokeWidth="1.5" />
          <line x1="0" y1="-58" x2="0" y2="58" stroke={palette.surfaceBorder} strokeWidth="1.5" />
          <g transform={`rotate(${dipAngle})`}>
            <polygon points="0,-52 8,0 -8,0" fill="#FBBF24" />
            <polygon points="0,52 8,0 -8,0" fill="#60A5FA" />
          </g>
          <circle cx="0" cy="0" r="6" fill={palette.ink} />
          <text x="0" y="102" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill="#34D399">
            DIP ANGLE {Math.round(Math.abs(dipAngle))}°
          </text>
        </g>

        {/* Bottom latitude note */}
        <text x="640" y="534" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fill={palette.muted}>
          MAGNETIC INTENSITY + INCLINATION ACT LIKE BIOLOGICAL LATITUDE & LONGITUDE
        </text>
      </svg>
    </HudChrome>
  );
};
