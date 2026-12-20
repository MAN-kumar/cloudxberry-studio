import React from 'react';
import { EpisodeBlueprint } from '../types/episode';
import { SceneHost } from '../engine/SceneHost';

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

  return (
    <SceneHost
      meta={blueprint.meta}
      scene={scene}
      sceneDurationInFrames={durationInFrames}
      useSceneAudio={Boolean(scene.audioFile)}
      showCaptions={showCaptions}
    />
  );
};
