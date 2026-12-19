import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { AtmosphereKind, MoodPalette } from '../types/episode';

export interface AtmosphereLayerProps {
  kind?: AtmosphereKind;
  palette: MoodPalette;
}

const deterministicSeed = (i: number, salt: number): number => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const AtmosphereLayer: React.FC<AtmosphereLayerProps> = ({ kind = 'none', palette }) => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {kind === 'grid_dots' ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundImage: `radial-gradient(${palette.surfaceBorder} 1.4px, transparent 1.4px)`,
            backgroundSize: '30px 30px',
            opacity: palette.isDark ? 0.35 : 0.85,
          }}
        />
      ) : null}

      {kind === 'rain' ? (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%', opacity: 0.32 }}>
          {Array.from({ length: 48 }).map((_, i) => {
            const baseX = deterministicSeed(i, 1) * 2040 - 60;
            const speed = 14 + deterministicSeed(i, 2) * 18;
            const len = 36 + deterministicSeed(i, 3) * 44;
            const y = ((deterministicSeed(i, 4) * 1200 + frame * speed) % 1240) - 100;
            return (
              <line
                key={i}
                x1={baseX}
                y1={y}
                x2={baseX - 9}
                y2={y + len}
                stroke={palette.accent}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
            );
          })}
        </svg>
      ) : null}

      {kind === 'embers' || kind === 'dust' || kind === 'stars' ? (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
          {Array.from({ length: kind === 'stars' ? 65 : 32 }).map((_, i) => {
            const xBase = deterministicSeed(i, 7) * 1920;
            const yBase = deterministicSeed(i, 13) * 1080;
            const radius = 1.4 + deterministicSeed(i, 19) * (kind === 'stars' ? 2.2 : 3.2);
            const driftSpeed = kind === 'stars' ? 0.15 : 0.8 + deterministicSeed(i, 23) * 1.6;
            const y =
              kind === 'embers'
                ? ((yBase - frame * driftSpeed) % 1120 + 1120) % 1120 - 20
                : yBase + Math.sin(frame * 0.02 + i) * 14;
            const x = xBase + Math.cos(frame * 0.015 + i * 2) * (kind === 'stars' ? 2 : 18);
            const pulse = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.05 + i * 1.7));

            return (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={radius}
                fill={kind === 'embers' ? '#F59E0B' : palette.accent}
                opacity={pulse}
              />
            );
          })}
        </svg>
      ) : null}

      {kind === 'flashlight' ? (
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `radial-gradient(circle 520px at ${50 + Math.sin(frame * 0.025) * 14}% ${
              48 + Math.cos(frame * 0.02) * 8
            }%, rgba(248, 250, 252, 0.08) 0%, rgba(9, 12, 18, 0.72) 72%, rgba(4, 6, 10, 0.92) 100%)`,
          }}
        />
      ) : null}

      {(palette.vignette ?? 0) > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse at center, transparent 52%, rgba(0, 0, 0, ${palette.vignette}) 100%)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
