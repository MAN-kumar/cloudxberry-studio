import React from 'react';
import { Composition } from 'remotion';
import rawBlueprint from './data/blueprint.json';
import { EpisodeBlueprint } from './types/episode';
import { ExplainerVideo, computeSceneSchedule } from './compositions/ExplainerVideo';
import { ScenePreview } from './compositions/ScenePreview';

const defaultBlueprint = rawBlueprint as unknown as EpisodeBlueprint;

export const RemotionRoot: React.FC = () => {
  const initialSchedule = computeSceneSchedule(defaultBlueprint, defaultBlueprint.meta.fps || 24);

  return (
    <>
      <Composition
        id="ExplainerVideo"
        component={ExplainerVideo}
        width={defaultBlueprint.meta.width || 1920}
        height={defaultBlueprint.meta.height || 1080}
        fps={defaultBlueprint.meta.fps || 24}
        durationInFrames={initialSchedule.totalFrames}
        defaultProps={{
          blueprint: defaultBlueprint,
          showCaptions: defaultBlueprint.meta.showCaptions ?? true,
        }}
        calculateMetadata={({ props }) => {
          const bp = props.blueprint ?? defaultBlueprint;
          const fps = bp.meta.fps || 24;
          const { totalFrames } = computeSceneSchedule(bp, fps);
          return {
            fps,
            width: bp.meta.width || 1920,
            height: bp.meta.height || 1080,
            durationInFrames: totalFrames,
          };
        }}
      />

      <Composition
        id="ScenePreview"
        component={ScenePreview}
        width={defaultBlueprint.meta.width || 1920}
        height={defaultBlueprint.meta.height || 1080}
        fps={defaultBlueprint.meta.fps || 24}
        durationInFrames={Math.max(
          24,
          Math.round((defaultBlueprint.scenes[0]?.durationInSeconds ?? 14) * (defaultBlueprint.meta.fps || 24)),
        )}
        defaultProps={{
          blueprint: defaultBlueprint,
          sceneIndex: 0,
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const bp = props.blueprint ?? defaultBlueprint;
          const fps = bp.meta.fps || 24;
          const idx = Math.min(Math.max(0, props.sceneIndex ?? 0), Math.max(0, bp.scenes.length - 1));
          const scene = bp.scenes[idx];
          return {
            fps,
            width: bp.meta.width || 1920,
            height: bp.meta.height || 1080,
            durationInFrames: Math.max(12, Math.round((scene?.durationInSeconds ?? 14) * fps)),
          };
        }}
      />
    </>
  );
};
