import React from 'react';

export interface WavePathProps {
  x0: number;
  y0: number;
  width: number;
  amplitude: number;
  cycles: number;
  phase: number;
  stroke: string;
  strokeWidth?: number;
  opacity?: number;
  progress?: number;
  dashed?: boolean;
  samples?: number;
}

export const buildWaveD = (
  x0: number,
  y0: number,
  width: number,
  amplitude: number,
  cycles: number,
  phase: number,
  progress = 1,
  samples = 80,
): string => {
  const activeSamples = Math.max(2, Math.floor(samples * Math.max(0, Math.min(1, progress))));
  const pts: string[] = [];
  for (let i = 0; i <= activeSamples; i++) {
    const t = i / samples;
    const x = x0 + t * width;
    const y = y0 + Math.sin(t * cycles * Math.PI * 2 + phase) * amplitude;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
};

export const WavePath: React.FC<WavePathProps> = ({
  x0,
  y0,
  width,
  amplitude,
  cycles,
  phase,
  stroke,
  strokeWidth = 3,
  opacity = 1,
  progress = 1,
  dashed = false,
  samples = 80,
}) => {
  if (progress <= 0.01) return null;
  return (
    <path
      d={buildWaveD(x0, y0, width, amplitude, cycles, phase, progress, samples)}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={dashed ? '8 7' : undefined}
      opacity={opacity}
    />
  );
};
