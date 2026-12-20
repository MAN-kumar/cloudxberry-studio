import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { EpisodeBlueprint } from '../types/episode';
import { resolvePalette } from '../engine/palettes';
import { SceneHost } from '../engine/SceneHost';
import { ChannelWatermark } from '../engine/ChannelWatermark';

export type ExplainerVideoProps = {
  blueprint: EpisodeBlueprint;
  showCaptions?: boolean;
};

export interface ScheduledScene {
  index: number;
  from: number;
  durationInFrames: number;
}

export const computeSceneSchedule = (
  blueprint: EpisodeBlueprint,
  fps: number,
): { schedule: ScheduledScene[]; totalFrames: number } => {
  const schedule: ScheduledScene[] = [];
  let cursor = 0;

  for (let i = 0; i < blueprint.scenes.length; i++) {
    const scene = blueprint.scenes[i];
    const from =
      typeof scene.startInSeconds === 'number'
        ? Math.max(cursor, Math.round(scene.startInSeconds * fps))
        : cursor;
    const durationInFrames = Math.max(12, Math.round(scene.durationInSeconds * fps));
    schedule.push({ index: i, from, durationInFrames });
    cursor = from + durationInFrames;
  }

  return { schedule, totalFrames: Math.max(24, cursor) };
};

const resolveMasterAudio = (filePath: string): string => {
  if (/^https?:\/\//i.test(filePath)) {
    return filePath;
  }
  return staticFile(filePath.replace(/^\/+/, '').replace(/^public\//, ''));
};

export const ExplainerVideo: React.FC<ExplainerVideoProps> = ({
  blueprint,
  showCaptions,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { schedule, totalFrames } = useMemo(
    () => computeSceneSchedule(blueprint, fps),
    [blueprint, fps],
  );

  const effectiveCaptions = showCaptions ?? blueprint.meta.showCaptions ?? true;
  const hasMasterAudio = Boolean(
    blueprint.meta.masterAudioFile && blueprint.meta.masterAudioFile.trim().length > 0,
  );
  const rootPalette = resolvePalette(blueprint.meta.mode, blueprint.meta.paletteOverride);
  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, totalFrames - 1)) * 100));

  // Detect active scene palette so the dissolving watermark adapts cleanly to dark vs light scenes
  let activeScene = blueprint.scenes[0];
  for (let i = 0; i < schedule.length; i++) {
    const slot = schedule[i];
    if (frame >= slot.from && frame < slot.from + slot.durationInFrames) {
      activeScene = blueprint.scenes[slot.index];
      break;
    }
  }
  const activeMode = activeScene?.mode ?? blueprint.meta.mode;
  const activePalette = resolvePalette(
    activeMode,
    blueprint.meta.paletteOverride,
    activeScene?.moodOverride,
  );

  return (
    <AbsoluteFill style={{ backgroundColor: rootPalette.canvas }}>
      {hasMasterAudio && blueprint.meta.masterAudioFile ? (
        <Audio src={resolveMasterAudio(blueprint.meta.masterAudioFile)} />
      ) : null}

      {schedule.map((slot) => {
        const scene = blueprint.scenes[slot.index];
        return (
          <Sequence
            key={scene.id}
            from={slot.from}
            durationInFrames={slot.durationInFrames}
            name={`Ch${String(scene.chapterIndex).padStart(2, '0')} - ${scene.id}`}
          >
            <SceneHost
              meta={blueprint.meta}
              scene={scene}
              sceneDurationInFrames={slot.durationInFrames}
              useSceneAudio={!hasMasterAudio}
              showCaptions={effectiveCaptions}
            />
          </Sequence>
        );
      })}

      <ChannelWatermark
        config={blueprint.meta.watermark}
        mode={activeMode}
        isDark={activePalette.isDark}
        totalFrames={totalFrames}
      />

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 4,
          backgroundColor: rootPalette.isDark
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(15,23,42,0.08)',
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: rootPalette.accent,
            opacity: blueprint.meta.mode === 'sleep_lecture' ? 0.45 : 0.9,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
