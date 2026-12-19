import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { EpisodeMeta, SceneSpecV2, WordTimestamp } from '../types/episode';
import { FONTS, resolvePalette } from './palettes';
import { CameraRig } from './CameraRig';
import { SceneTransition } from './SceneTransition';
import { AtmosphereLayer } from './AtmosphereLayer';
import { MilestoneCard } from '../primitives/MilestoneCard';
import { StoryStage } from '../primitives/StoryStage';
import { LivingCanvas } from '../primitives/LivingCanvas';
import { DataStory } from '../primitives/DataStory';
import { KineticStatement } from '../primitives/KineticStatement';
import { CUSTOM_SCENE_REGISTRY } from '../scenes/registry';

export interface SceneHostProps {
  meta: EpisodeMeta;
  scene: SceneSpecV2;
  sceneDurationInFrames: number;
  useSceneAudio: boolean;
  showCaptions: boolean;
}

const resolveMediaSrc = (filePath: string): string => {
  if (/^https?:\/\//i.test(filePath)) {
    return filePath;
  }
  return staticFile(filePath.replace(/^\/+/, '').replace(/^public\//, ''));
};

const getActiveCaptionChunk = (
  words: WordTimestamp[] | undefined,
  currentTimeSec: number,
  windowSize = 7,
): { words: WordTimestamp[]; activeIndex: number } | null => {
  if (!words || words.length === 0) return null;

  let activeIdx = words.findIndex(
    (w) => currentTimeSec >= w.start && currentTimeSec <= w.end + 0.14,
  );
  if (activeIdx === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (currentTimeSec >= words[i].start) {
        activeIdx = i;
        break;
      }
    }
  }
  if (activeIdx === -1) return null;

  const chunkIdx = Math.floor(activeIdx / windowSize);
  const start = chunkIdx * windowSize;
  const end = Math.min(words.length, start + windowSize);
  return { words: words.slice(start, end), activeIndex: activeIdx - start };
};

export const SceneHost: React.FC<SceneHostProps> = ({
  meta,
  scene,
  sceneDurationInFrames,
  useSceneAudio,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeMode = scene.mode ?? meta.mode;
  const palette = resolvePalette(activeMode, meta.paletteOverride, scene.moodOverride);
  const captionChunk =
    showCaptions && activeMode !== 'sleep_lecture'
      ? getActiveCaptionChunk(scene.words, frame / fps)
      : null;

  const renderVisual = (): React.ReactNode => {
    switch (scene.visual.kind) {
      case 'milestone_card':
        return <MilestoneCard data={scene.visual.data} palette={palette} mode={activeMode} />;
      case 'story_stage':
        return <StoryStage scene={scene} data={scene.visual.data} palette={palette} />;
      case 'living_canvas':
        return <LivingCanvas scene={scene} data={scene.visual.data} palette={palette} />;
      case 'data_story':
        return <DataStory scene={scene} data={scene.visual.data} palette={palette} />;
      case 'kinetic_statement':
        return <KineticStatement scene={scene} data={scene.visual.data} palette={palette} />;
      case 'custom_tsx': {
        const CustomComp = CUSTOM_SCENE_REGISTRY[scene.visual.data.componentName];
        if (!CustomComp) {
          return (
            <div style={{ color: palette.danger, fontFamily: FONTS.mono, padding: 80 }}>
              Missing custom scene component: {scene.visual.data.componentName}
            </div>
          );
        }
        return (
          <CustomComp
            scene={scene}
            palette={palette}
            props={scene.visual.data.props}
            beats={scene.visual.data.beats}
          />
        );
      }
    }
  };

  return (
    <AbsoluteFill style={{ backgroundColor: palette.canvas }}>
      {useSceneAudio && scene.audioFile ? (
        <Audio src={resolveMediaSrc(scene.audioFile)} />
      ) : null}

      <SceneTransition
        kind={scene.transitionIn ?? (activeMode === 'sleep_lecture' ? 'dip_black' : 'fade')}
        durationInFrames={sceneDurationInFrames}
        isDark={palette.isDark}
      >
        <AtmosphereLayer kind={scene.atmosphere ?? 'none'} palette={palette} />
        <CameraRig durationInFrames={sceneDurationInFrames} camera={scene.camera}>
          {renderVisual()}
        </CameraRig>
      </SceneTransition>

      {captionChunk ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 28,
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 24px',
            borderRadius: 999,
            backgroundColor: palette.isDark
              ? 'rgba(7, 10, 16, 0.88)'
              : 'rgba(15, 23, 42, 0.92)',
            border: `1px solid ${palette.isDark ? palette.surfaceBorder : 'transparent'}`,
            fontFamily: FONTS.sans,
            fontSize: 22,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {captionChunk.words.map((w, idx) => (
            <span
              key={`${w.start}-${idx}`}
              style={{
                color: idx === captionChunk.activeIndex ? palette.accent : '#F8FAFC',
                fontWeight: idx === captionChunk.activeIndex ? 800 : 600,
              }}
            >
              {w.word}
            </span>
          ))}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
