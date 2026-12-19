import React from 'react';
import { Composition } from 'remotion';
import rawBlueprint from './data/blueprint.json';
import { VideoBlueprint } from './types/blueprint';
import {
  ExplainerVideo,
  ExplainerVideoProps,
  computeSceneSchedule,
} from './compositions/ExplainerVideo';
import { ScenePreview, ScenePreviewProps } from './compositions/ScenePreview';

const defaultBlueprint = rawBlueprint as VideoBlueprint;

export const RemotionRoot: React.FC = () => {
  const initialSchedule = computeSceneSchedule(defaultBlueprint, defaultBlueprint.meta.fps);

  return (
    <>
      <Composition<ExplainerVideoProps>
        id="ExplainerVideo"
        component={ExplainerVideo}
        width={defaultBlueprint.meta.width}
        height={defaultBlueprint.meta.height}
        fps={defaultBlueprint.meta.fps}
        durationInFrames={initialSchedule.totalFrames}
        defaultProps={{
          blueprint: defaultBlueprint,
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const bp = props.blueprint ?? defaultBlueprint;
          const fps = bp.meta.fps || 30;
          const { totalFrames } = computeSceneSchedule(bp, fps);
          return {
            fps,
            width: bp.meta.width || 1920,
            height: bp.meta.height || 1080,
            durationInFrames: totalFrames,
          };
        }}
      />

      <Composition<ScenePreviewProps>
        id="ScenePreview"
        component={ScenePreview}
        width={defaultBlueprint.meta.width}
        height={defaultBlueprint.meta.height}
        fps={defaultBlueprint.meta.fps}
        durationInFrames={Math.max(
          30,
          Math.round(
            (defaultBlueprint.scenes[0]?.durationInSeconds ?? 15) * defaultBlueprint.meta.fps,
          ),
        )}
        defaultProps={{
          blueprint: defaultBlueprint,
          sceneIndex: 0,
          showCaptions: true,
        }}
        calculateMetadata={({ props }) => {
          const bp = props.blueprint ?? defaultBlueprint;
          const fps = bp.meta.fps || 30;
          const idx = Math.min(Math.max(0, props.sceneIndex ?? 0), Math.max(0, bp.scenes.length - 1));
          const scene = bp.scenes[idx];
          return {
            fps,
            width: bp.meta.width || 1920,
            height: bp.meta.height || 1080,
            durationInFrames: Math.max(15, Math.round((scene?.durationInSeconds ?? 15) * fps)),
          };
        }}
      />
    </>
  );
};
