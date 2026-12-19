import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { PanelSpec, SceneSpec, WordTimestamp } from '../types/blueprint';
import { THEME } from '../styles/theme';
import { HeaderPill } from './HeaderPill';
import { CodeEditorWindow } from './CodeEditorWindow';
import { TerminalWindow } from './TerminalWindow';
import { ArchitectureCanvas } from './ArchitectureCanvas';
import { DataCard } from './DataCard';
import { MetricCard } from './MetricCard';
import { BrowserMock } from './BrowserMock';

export interface SceneRendererProps {
  scene: SceneSpec;
  sceneDurationInFrames: number;
  useSceneAudio?: boolean;
  showCaptions?: boolean;
}

const resolveMediaSrc = (filePath: string): string => {
  if (/^https?:\/\//i.test(filePath)) {
    return filePath;
  }
  return staticFile(filePath.replace(/^\/+/, '').replace(/^public\//, ''));
};

const renderPanel = (panel: PanelSpec, index: number): React.ReactNode => {
  const delayFrames = 6 + index * 6;

  switch (panel.kind) {
    case 'code_editor':
      return <CodeEditorWindow {...panel.props} delayFrames={delayFrames} />;
    case 'terminal':
      return <TerminalWindow {...panel.props} delayFrames={delayFrames} />;
    case 'architecture':
      return <ArchitectureCanvas {...panel.props} delayFrames={delayFrames} />;
    case 'data_card':
      return <DataCard {...panel.props} delayFrames={delayFrames} />;
    case 'metric_card':
      return <MetricCard {...panel.props} delayFrames={delayFrames} />;
    case 'browser_mock':
      return <BrowserMock {...panel.props} delayFrames={delayFrames} />;
  }
};

const getActiveCaptionChunk = (
  words: WordTimestamp[] | undefined,
  currentTimeSec: number,
  windowSize = 8,
): { words: WordTimestamp[]; activeIndex: number } | null => {
  if (!words || words.length === 0) {
    return null;
  }

  let activeIdx = words.findIndex(
    (w) => currentTimeSec >= w.start && currentTimeSec <= w.end + 0.12,
  );

  if (activeIdx === -1) {
    for (let i = words.length - 1; i >= 0; i--) {
      if (currentTimeSec >= words[i].start) {
        activeIdx = i;
        break;
      }
    }
  }

  if (activeIdx === -1) {
    return null;
  }

  const chunkIndex = Math.floor(activeIdx / windowSize);
  const start = chunkIndex * windowSize;
  const end = Math.min(words.length, start + windowSize);

  return {
    words: words.slice(start, end),
    activeIndex: activeIdx - start,
  };
};

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  sceneDurationInFrames,
  useSceneAudio = false,
  showCaptions = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeInFrames = 8;
  const fadeOutFrames = 8;
  const fadeOutStart = Math.max(fadeInFrames + 1, sceneDurationInFrames - fadeOutFrames);

  const opacity = interpolate(
    frame,
    [0, fadeInFrames, fadeOutStart, sceneDurationInFrames],
    [0, 1, 1, 0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    },
  );

  const isHero = scene.layout === 'hero';
  const currentTimeSec = frame / fps;
  const captionChunk = showCaptions
    ? getActiveCaptionChunk(scene.words, currentTimeSec)
    : null;

  const getStageStyle = (): React.CSSProperties => {
    const gap = THEME.layout.panelGap;

    switch (scene.layout) {
      case 'hero':
      case 'single':
        return {
          display: 'grid',
          gridTemplateColumns:
            scene.panels.length > 1 ? `repeat(${scene.panels.length}, minmax(0, 1fr))` : '1fr',
          gridTemplateRows: 'minmax(0, 1fr)',
          gap,
        };
      case 'split_left_right':
        return {
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gridTemplateRows: 'minmax(0, 1fr)',
          gap,
        };
      case 'split_top_bottom':
        return {
          display: 'grid',
          gridTemplateColumns: '1fr',
          gridTemplateRows: 'repeat(2, minmax(0, 1fr))',
          gap: 24,
        };
      case 'tri_stage':
        return {
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gridTemplateRows: 'minmax(0, 1fr)',
          gap: 28,
        };
    }
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.colors.canvas,
        paddingLeft: THEME.layout.paddingX,
        paddingRight: THEME.layout.paddingX,
        paddingTop: THEME.layout.paddingTop,
        paddingBottom: THEME.layout.paddingBottom,
        display: 'flex',
        flexDirection: 'column',
        gap: isHero ? 28 : 30,
        opacity,
        boxSizing: 'border-box',
      }}
    >
      {useSceneAudio && scene.audioFile ? (
        <Audio src={resolveMediaSrc(scene.audioFile)} />
      ) : null}

      <HeaderPill
        title={scene.title}
        accentWord={scene.accentWord}
        chapterIndex={scene.chapterIndex}
        chapterTotal={scene.chapterTotal}
        chapterLabel={scene.chapterLabel}
        subtitle={scene.subtitle}
        isHero={isHero}
      />

      <div
        style={{
          flex: 1,
          minHeight: 0,
          width: '100%',
          ...getStageStyle(),
        }}
      >
        {scene.panels.map((panel, idx) => (
          <div
            key={`${scene.id}-panel-${idx}`}
            style={{
              width: '100%',
              height: '100%',
              minWidth: 0,
              minHeight: 0,
              display: 'flex',
            }}
          >
            {renderPanel(panel, idx)}
          </div>
        ))}
      </div>

      {captionChunk ? (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 22,
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 22px',
            borderRadius: THEME.radii.pill,
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            boxShadow: THEME.shadows.pill,
            fontFamily: THEME.fonts.sans,
            fontSize: 21,
            fontWeight: 600,
            maxWidth: '78%',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          {captionChunk.words.map((w, idx) => {
            const isCurrent = idx === captionChunk.activeIndex;
            return (
              <span
                key={`${w.start}-${idx}`}
                style={{
                  color: isCurrent ? '#C4B5FD' : '#F8FAFC',
                  fontWeight: isCurrent ? 800 : 600,
                }}
              >
                {w.word}
              </span>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
