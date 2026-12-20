import React from 'react';
import { Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { VisualMode, WatermarkConfig } from '../types/episode';

export interface ChannelWatermarkProps {
  config?: WatermarkConfig;
  mode: VisualMode;
  isDark: boolean;
  totalFrames: number;
}

const resolveAssetSrc = (src: string): string => {
  if (/^https?:\/\//i.test(src)) {
    return src;
  }
  return staticFile(src.replace(/^\/+/, '').replace(/^public\//, ''));
};

export const ChannelWatermark: React.FC<ChannelWatermarkProps> = ({
  config,
  mode,
  isDark,
  totalFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (config?.enabled === false) {
    return null;
  }

  const position = config?.position ?? 'bottom-right';
  const sizePx = config?.sizePx ?? 108;
  const maxOpacity = config?.maxOpacity ?? (mode === 'sleep_lecture' ? 0.36 : 0.72);
  const minOpacity = config?.minOpacity ?? 0;

  // Periodic dissolve timing (deterministic from frame -> 100% safe for 5-hr parallel chunks)
  const initialDelaySec = config?.initialDelaySec ?? 2.5;
  const cycleSec = Math.max(10, config?.cycleSec ?? 42);
  const visibleSec = Math.min(cycleSec - 2, Math.max(6, config?.visibleSec ?? 16));
  const fadeSec = Math.min(visibleSec / 2 - 0.25, Math.max(0.5, config?.fadeSec ?? 2.8));

  const timeSec = frame / fps;
  const totalSec = totalFrames / fps;

  // Wait for initial opening breath before first dissolve-in
  if (timeSec < initialDelaySec) {
    return null;
  }

  // Smooth dissolve-out in the final 2 seconds of the video
  const outroFade =
    totalSec > 4
      ? interpolate(timeSec, [Math.max(0, totalSec - 2.2), totalSec], [1, 0], {
          easing: Easing.inOut(Easing.quad),
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const elapsed = timeSec - initialDelaySec;
  const phase = elapsed % cycleSec;

  // Completely hidden between dissolve cycles (zero extra paint work)
  if (phase >= visibleSec) {
    if (minOpacity <= 0.005) {
      return null;
    }
  }

  let envelope = 0;
  let scale = 1;

  if (phase < fadeSec) {
    // Smooth dissolve IN
    const t = interpolate(phase, [0, fadeSec], [0, 1], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    envelope = t;
    scale = interpolate(t, [0, 1], [0.92, 1]);
  } else if (phase < visibleSec - fadeSec) {
    // Subtle breathing glow while visible
    const breathe = 0.94 + 0.06 * Math.sin((phase - fadeSec) * 1.4);
    envelope = breathe;
    scale = 1 + 0.012 * Math.sin((phase - fadeSec) * 1.1);
  } else if (phase < visibleSec) {
    // Smooth dissolve OUT into the video
    const t = interpolate(phase, [visibleSec - fadeSec, visibleSec], [1, 0], {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    envelope = t;
    scale = interpolate(t, [0, 1], [0.95, 1]);
  } else {
    envelope = 0;
  }

  const opacity = (minOpacity + (maxOpacity - minOpacity) * envelope) * outroFade;
  if (opacity <= 0.008) {
    return null;
  }

  const lightSrc = config?.src ?? 'brand/mani-watermark.png';
  const darkSrc = config?.darkSrc ?? 'brand/mani-watermark-nobg.png';
  const chosenSrc = isDark ? darkSrc : lightSrc;

  const posStyle: React.CSSProperties =
    position === 'top-left'
      ? { top: 28, left: 36 }
      : position === 'top-right'
        ? { top: 28, right: 36 }
        : position === 'bottom-left'
          ? { bottom: 30, left: 36 }
          : { bottom: 30, right: 36 };

  return (
    <div
      style={{
        position: 'absolute',
        ...posStyle,
        width: sizePx,
        height: sizePx,
        opacity,
        transform: `scale(${scale.toFixed(4)})`,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        zIndex: 40,
        borderRadius: isDark ? 0 : 20,
        border: isDark ? 'none' : '1.5px solid rgba(56, 189, 248, 0.35)',
        overflow: 'hidden',
      }}
    >
      <Img
        src={resolveAssetSrc(chosenSrc)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          display: 'block',
        }}
      />
    </div>
  );
};
