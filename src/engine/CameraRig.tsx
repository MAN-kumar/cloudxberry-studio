import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { CameraMove } from '../types/episode';

export interface CameraRigProps {
  durationInFrames: number;
  camera?: CameraMove;
  children: React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  durationInFrames,
  camera,
  children,
}) => {
  const frame = useCurrentFrame();
  const maxFrame = Math.max(1, durationInFrames - 1);

  const startScale = camera?.startScale ?? 1.0;
  const endScale = camera?.endScale ?? 1.035;
  const startX = camera?.startX ?? 0;
  const endX = camera?.endX ?? 0;
  const startY = camera?.startY ?? 0;
  const endY = camera?.endY ?? 0;
  const shake = camera?.shake ?? 0;

  const t = interpolate(frame, [0, maxFrame], [0, 1], {
    easing: Easing.inOut(Easing.sin),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale = startScale + (endScale - startScale) * t;
  const tx = startX + (endX - startX) * t + (shake > 0 ? Math.sin(frame * 0.45) * shake : 0);
  const ty = startY + (endY - startY) * t + (shake > 0 ? Math.cos(frame * 0.37) * shake * 0.7 : 0);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
        transformOrigin: 'center center',
        willChange: 'transform',
      }}
    >
      {children}
    </div>
  );
};
