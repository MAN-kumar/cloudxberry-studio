import React from 'react';
import { AbsoluteFill } from 'remotion';
import { EpisodeBlueprint } from '../types/episode';
import { resolvePalette } from '../engine/palettes';
import { SceneHost } from '../engine/SceneHost';
import { ChannelWatermark } from '../engine/ChannelWatermark';

export type ScenePreviewProps = {
  blueprint: EpisodeBlueprint;
  sceneIndex: number;
  showCaptions?: boolean;
};

export const ScenePreview: React.FC<ScenePreviewProps> = ({
  blueprint,
  sceneIndex,
  showCaptions = true,
}) => {
  const safeIdx = Math.min(Math.max(0, sceneIndex), Math.max(0, blueprint.scenes.length - 1));
  const scene = blueprint.scenes[safeIdx];
  const durationInFrames = Math.max(12, Math.round(scene.durationInSeconds * blueprint.meta.fps));
  const activeMode = scene.mode ?? blueprint.meta.mode;
  const activePalette = resolvePalette(activeMode, blueprint.meta.paletteOverride, scene.moodOverride);

  return (
    <AbsoluteFill>
      <SceneHost
        meta={blueprint.meta}
        scene={scene}
        sceneDurationInFrames={durationInFrames}
        useSceneAudio={Boolean(scene.audioFile)}
        showCaptions={showCaptions}
      />
      <ChannelWatermark
        config={{ initialDelaySec: 0.5, ...(blueprint.meta.watermark ?? {}) }}
        mode={activeMode}
        isDark={activePalette.isDark}
        totalFrames={durationInFrames}
      />
    </AbsoluteFill>
  );
};
