import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { KineticStatementPayload, MoodPalette, SceneSpecV2 } from '../types/episode';
import { FONTS } from '../engine/palettes';
import { resolveSceneBeats } from '../engine/useBeat';
import { renderAccentText } from '../engine/AccentText';

export interface KineticStatementProps {
  scene: SceneSpecV2;
  data: KineticStatementPayload;
  palette: MoodPalette;
}

export const KineticStatement: React.FC<KineticStatementProps> = ({ scene, data, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedBeats = resolveSceneBeats(
    data.beats,
    scene.words,
    scene.durationInSeconds,
    fps,
    frame,
  );
  const beatMap = new Map(resolvedBeats.map((b) => [b.id, b]));

  const sizePx = (s?: string): number => (s === 'hero' ? 84 : s === 'medium' ? 40 : 60);
  const toneColor = (t?: string): string => {
    if (t === 'accent') return palette.accent;
    if (t === 'muted') return palette.muted;
    if (t === 'danger') return palette.danger;
    if (t === 'success') return palette.success;
    return palette.ink;
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'flex-start',
        padding: '80px 128px 120px',
        boxSizing: 'border-box',
        gap: 24,
      }}
    >
      {data.kicker ? (
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: palette.accent,
          }}
        >
          {data.kicker}
        </span>
      ) : null}

      {data.lines.map((line, idx) => {
        const beat = line.beatId ? beatMap.get(line.beatId) : resolvedBeats[idx];
        const t = beat ? beat.progress : 1;

        return (
          <div
            key={idx}
            style={{
              fontFamily: FONTS.sans,
              fontSize: sizePx(line.size),
              lineHeight: 1.14,
              fontWeight: line.size === 'medium' ? 600 : 900,
              letterSpacing: '-0.03em',
              color: toneColor(line.tone),
              opacity: interpolate(t, [0, 1], [0, 1]),
              transform: `translateY(${interpolate(t, [0, 1], [28, 0])}px)`,
              maxWidth: 1560,
            }}
          >
            {renderAccentText(line.text, line.accentWord, palette.accent)}
          </div>
        );
      })}

      {data.footerNote ? (
        <div
          style={{
            marginTop: 22,
            paddingTop: 20,
            borderTop: `1.5px solid ${palette.surfaceBorder}`,
            fontFamily: FONTS.mono,
            fontSize: 20,
            color: palette.muted,
            width: '100%',
          }}
        >
          {data.footerNote}
        </div>
      ) : null}
    </div>
  );
};
