import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { resolveSceneBeats } from '../engine/useBeat';

export const SampleCustomMetaphor: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  props,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const beat0 = resolved[0]?.progress ?? 1;
  const beat1 = resolved[1]?.progress ?? 0;

  const leftTitle = String(props.leftTitle ?? 'Expected Load');
  const rightTitle = String(props.rightTitle ?? 'Actual Reality');
  const pulseRadius = 110 + Math.sin(frame * 0.1) * 10;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 32,
        padding: '64px 100px',
        boxSizing: 'border-box',
      }}
    >
      <svg viewBox="0 0 1200 420" style={{ width: '100%', maxWidth: 1200, height: 420 }}>
        <circle cx="300" cy="210" r={pulseRadius * beat0} fill={palette.accent} opacity={0.16} />
        <circle cx="300" cy="210" r={82 * beat0} fill={palette.surface} stroke={palette.accent} strokeWidth={4} />
        <text x="300" y="218" textAnchor="middle" fontFamily={FONTS.sans} fontSize="24" fontWeight="800" fill={palette.ink}>
          {leftTitle}
        </text>

        <line
          x1="390"
          y1="210"
          x2={390 + 420 * beat1}
          y2="210"
          stroke={palette.secondary}
          strokeWidth={6}
          strokeDasharray="14 10"
        />

        <g opacity={beat1} transform={`translate(900, 210) scale(${interpolate(beat1, [0, 1], [0.7, 1])})`}>
          <circle cx="0" cy="0" r={88} fill={palette.surface} stroke={palette.success} strokeWidth={4} />
          <text x="0" y="8" textAnchor="middle" fontFamily={FONTS.sans} fontSize="24" fontWeight="800" fill={palette.ink}>
            {rightTitle}
          </text>
        </g>
      </svg>
    </div>
  );
};
