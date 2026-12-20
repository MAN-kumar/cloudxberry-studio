import React from 'react';
import { evolvePath } from '@remotion/paths';

export interface PathDrawProps {
  d: string;
  progress: number;
  stroke: string;
  strokeWidth?: number;
  fill?: string;
  opacity?: number;
  strokeLinecap?: 'butt' | 'round' | 'square';
  strokeLinejoin?: 'miter' | 'round' | 'bevel';
  markerEnd?: string;
}

export const PathDraw: React.FC<PathDrawProps> = ({
  d,
  progress,
  stroke,
  strokeWidth = 3.5,
  fill = 'none',
  opacity = 1,
  strokeLinecap = 'round',
  strokeLinejoin = 'round',
  markerEnd,
}) => {
  const clamped = Math.max(0, Math.min(1, progress));
  const evolution = evolvePath(clamped, d);

  return (
    <path
      d={d}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      strokeLinejoin={strokeLinejoin}
      strokeDasharray={evolution.strokeDasharray}
      strokeDashoffset={evolution.strokeDashoffset}
      opacity={clamped <= 0.001 ? 0 : opacity}
      markerEnd={clamped > 0.85 ? markerEnd : undefined}
    />
  );
};
