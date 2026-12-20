export const clamp = (v: number, min = 0, max = 1): number =>
  Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const easeOutCubic = (t: number): number => {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 3);
};

export const easeInOutSine = (t: number): number => {
  const c = clamp(t);
  return -(Math.cos(Math.PI * c) - 1) / 2;
};

/** Deterministic pseudo-random in [0, 1] from integer seed. */
export const hash01 = (seed: number): number => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

/** Smooth triangle-bell pulse peaking at centerFrame with given halfWidth. */
export const pulseWindow = (
  frame: number,
  centerFrame: number,
  halfWidth: number,
): number => {
  const d = Math.abs(frame - centerFrame) / Math.max(1, halfWidth);
  if (d >= 1) return 0;
  return Math.cos(d * (Math.PI / 2));
};

export const mixHex = (a: string, b: string, t: number): string => {
  const k = clamp(t);
  const pa = a.replace('#', '');
  const pb = b.replace('#', '');
  if (pa.length !== 6 || pb.length !== 6) return k < 0.5 ? a : b;
  const r = Math.round(lerp(parseInt(pa.slice(0, 2), 16), parseInt(pb.slice(0, 2), 16), k));
  const g = Math.round(lerp(parseInt(pa.slice(2, 4), 16), parseInt(pb.slice(2, 4), 16), k));
  const bl = Math.round(lerp(parseInt(pa.slice(4, 6), 16), parseInt(pb.slice(4, 6), 16), k));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${bl.toString(16).padStart(2, '0')}`;
};
