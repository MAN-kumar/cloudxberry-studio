import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { VideoBlueprint } from '../types/blueprint';
import { THEME } from '../styles/theme';
import { SceneRenderer } from '../components/SceneRenderer';

export interface ExplainerVideoProps {
  blueprint: VideoBlueprint;
  showCaptions?: boolean;
}

interface ScheduledScene {
  index: number;
  from: number;
  durationInFrames: number;
}

export const computeSceneSchedule = (
  blueprint: VideoBlueprint,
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
    const durationInFrames = Math.max(15, Math.round(scene.durationInSeconds * fps));

    schedule.push({
      index: i,
      from,
      durationInFrames,
    });
    cursor = from + durationInFrames;
  }

  return {
    schedule,
    totalFrames: Math.max(30, cursor),
  };
};

const resolveMasterAudio = (filePath: string): string => {
  if (/^https?:\/\//i.test(filePath)) {
    return filePath;
  }
  return staticFile(filePath.replace(/^\/+/, '').replace(/^public\//, ''));
};

export const ExplainerVideo: React.FC<ExplainerVideoProps> = ({
  blueprint,
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { schedule, totalFrames } = useMemo(
    () => computeSceneSchedule(blueprint, fps),
    [blueprint, fps],
  );

  const hasMasterAudio = Boolean(
    blueprint.meta.masterAudioFile && blueprint.meta.masterAudioFile.trim().length > 0,
  );

  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, totalFrames - 1)) * 100));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.colors.canvas,
        fontFamily: THEME.fonts.sans,
      }}
    >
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
            name={`${scene.chapterLabel} - ${scene.id}`}
          >
            <SceneRenderer
              scene={scene}
              sceneDurationInFrames={slot.durationInFrames}
              useSceneAudio={!hasMasterAudio}
              showCaptions={showCaptions}
            />
          </Sequence>
        );
      })}

      <div
        style={{
          position: 'absolute',
          right: THEME.layout.paddingX,
          bottom: 16,
          fontFamily: THEME.fonts.mono,
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: '0.02em',
          color: THEME.colors.inkMuted,
          opacity: 0.75,
          pointerEvents: 'none',
        }}
      >
        {blueprint.meta.brandName}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 5,
          backgroundColor: THEME.colors.borderLight,
        }}
      >
        <div
          style={{
            width: `${progressPct}%`,
            height: '100%',
            backgroundColor: THEME.colors.accentPurple,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
