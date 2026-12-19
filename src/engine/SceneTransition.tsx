import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { TransitionKind } from '../types/episode';

export interface SceneTransitionProps {
  kind?: TransitionKind;
  durationInFrames: number;
  isDark: boolean;
  children: React.ReactNode;
}

export const SceneTransition: React.FC<SceneTransitionProps> = ({
  kind = 'fade',
  durationInFrames,
  isDark,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enterLen = Math.min(Math.round(fps * 0.45), Math.floor(durationInFrames / 3));
  const exitLen = Math.min(Math.round(fps * 0.35), Math.floor(durationInFrames / 3));
  const exitStart = Math.max(enterLen + 1, durationInFrames - exitLen);

  if (kind === 'cut') {
    return <AbsoluteFill>{children}</AbsoluteFill>;
  }

  const enterT = interpolate(frame, [0, Math.max(1, enterLen)], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const exitT = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    easing: Easing.in(Easing.quad),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  let transform = 'none';
  let opacity = Math.min(enterT, exitT);
  let clipPath: string | undefined;

  if (kind === 'slide_left') {
    const xPct = interpolate(enterT, [0, 1], [6, 0]);
    transform = `translate3d(${xPct}%, 0, 0)`;
  } else if (kind === 'zoom_push') {
    const sc = interpolate(enterT, [0, 1], [0.95, 1]);
    transform = `scale(${sc.toFixed(4)})`;
  } else if (kind === 'wipe_up') {
    const pct = interpolate(enterT, [0, 1], [100, 0]);
    clipPath = `inset(${pct}% 0% 0% 0%)`;
    opacity = exitT;
  }

  const dipOverlayOpacity =
    kind === 'dip_black'
      ? Math.max(
          interpolate(frame, [0, Math.max(1, enterLen)], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          interpolate(frame, [exitStart, durationInFrames], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        )
      : 0;

  return (
    <AbsoluteFill
      style={{
        opacity: kind === 'dip_black' ? 1 : opacity,
        transform,
        clipPath,
      }}
    >
      {children}
      {kind === 'dip_black' && dipOverlayOpacity > 0.01 ? (
        <AbsoluteFill
          style={{
            backgroundColor: isDark ? '#04060A' : '#0F172A',
            opacity: dipOverlayOpacity,
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
