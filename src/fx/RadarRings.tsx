import React from 'react';

export interface RadarRingsProps {
  cx: number;
  cy: number;
  frame: number;
  count?: number;
  maxRadius?: number;
  speed?: number;
  color: string;
  strokeWidth?: number;
  arcSpreadDeg?: number;
  directionDeg?: number;
  opacity?: number;
}

const polarPt = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const rad = (deg * Math.PI) / 180;
  return [cx + Math.cos(rad) * r, cy + Math.sin(rad) * r];
};

export const RadarRings: React.FC<RadarRingsProps> = ({
  cx,
  cy,
  frame,
  count = 4,
  maxRadius = 260,
  speed = 0.025,
  color,
  strokeWidth = 2.6,
  arcSpreadDeg,
  directionDeg = 0,
  opacity = 0.85,
}) => {
  return (
    <g>
      {Array.from({ length: count }).map((_, idx) => {
        const t = ((frame * speed + idx / count) % 1 + 1) % 1;
        const r = 18 + t * (maxRadius - 18);
        const alpha = (1 - t) * (1 - t * 0.45) * opacity;

        if (!arcSpreadDeg || arcSpreadDeg >= 360) {
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              opacity={alpha}
            />
          );
        }

        const half = arcSpreadDeg / 2;
        const [sx, sy] = polarPt(cx, cy, r, directionDeg - half);
        const [ex, ey] = polarPt(cx, cy, r, directionDeg + half);
        const largeArc = arcSpreadDeg > 180 ? 1 : 0;
        const d = `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${largeArc} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
        return (
          <path
            key={idx}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            opacity={alpha}
          />
        );
      })}
    </g>
  );
};
