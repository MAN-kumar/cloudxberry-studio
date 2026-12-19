import React from 'react';
import { VideoBlueprint } from '../types/blueprint';
import { SceneRenderer } from '../components/SceneRenderer';

export type ScenePreviewProps = {
  blueprint: VideoBlueprint;
  sceneIndex: number;
  showCaptions?: boolean;
};

export const ScenePreview: React.FC<ScenePreviewProps> = ({
  blueprint,
  sceneIndex,
  showCaptions = true,
}) => {
  const safeIndex = Math.min(Math.max(0, sceneIndex), Math.max(0, blueprint.scenes.length - 1));
  const scene = blueprint.scenes[safeIndex];
  const durationInFrames = Math.max(
    15,
    Math.round(scene.durationInSeconds * blueprint.meta.fps),
  );

  return (
    <SceneRenderer
      scene={scene}
      sceneDurationInFrames={durationInFrames}
      useSceneAudio={Boolean(scene.audioFile)}
      showCaptions={showCaptions}
    />
  );
};