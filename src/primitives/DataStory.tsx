import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { DataStoryPayload, MoodPalette, SceneSpecV2 } from '../types/episode';
import { FONTS } from '../engine/palettes';
import { resolveSceneBeats } from '../engine/useBeat';
import { renderAccentText } from '../engine/AccentText';

export interface DataStoryProps {
  scene: SceneSpecV2;
  data: DataStoryPayload;
  palette: MoodPalette;
}

export const DataStory: React.FC<DataStoryProps> = ({ scene, data, palette }) => {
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

  const toneColor = (tone?: string): string => {
    if (tone === 'secondary') return palette.secondary;
    if (tone === 'danger') return palette.danger;
    if (tone === 'success') return palette.success;
    if (tone === 'muted') return palette.muted;
    return palette.accent;
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '56px 96px 110px',
        boxSizing: 'border-box',
        gap: 32,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2
          style={{
            margin: 0,
            fontFamily: FONTS.sans,
            fontSize: 52,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            color: palette.ink,
          }}
        >
          {renderAccentText(data.title, data.accentWord, palette.accent)}
        </h2>
        {data.subtitle ? (
          <p style={{ margin: 0, fontFamily: FONTS.sans, fontSize: 24, color: palette.muted }}>
            {data.subtitle}
          </p>
        ) : null}
      </div>

      {data.variant === 'comparison_bars' && data.bars ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 }}>
          {data.bars.map((bar, idx) => {
            const beat = bar.beatId ? beatMap.get(bar.beatId) : resolvedBeats[idx];
            const t = beat ? beat.progress : 1;
            const maxVal = Math.max(100, ...data.bars!.map((b) => b.value));
            const widthPct = Math.max(2, (bar.value / maxVal) * 100 * t);
            const color = toneColor(bar.tone);

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  opacity: interpolate(t, [0, 1], [0.15, 1]),
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontFamily: FONTS.sans, fontSize: 28, fontWeight: 700, color: palette.ink }}>
                    {bar.label}
                  </span>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 34, fontWeight: 800, color }}>
                    {bar.displayValue ?? `${Math.round(bar.value * t)}%`}
                  </span>
                </div>
                <div
                  style={{
                    width: '100%',
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: palette.surface,
                    border: `1.5px solid ${palette.surfaceBorder}`,
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ width: `${widthPct}%`, height: '100%', borderRadius: 16, backgroundColor: color }} />
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {data.variant === 'stat_drop' ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 80 }}>
          {(() => {
            const dropBeat = data.dropBeatId ? beatMap.get(data.dropBeatId) : resolvedBeats[1];
            const dropT = dropBeat ? dropBeat.progress : 1;
            return (
              <>
                <div
                  style={{
                    flex: 1,
                    padding: '48px 40px',
                    borderRadius: 24,
                    backgroundColor: palette.surface,
                    border: `2px solid ${palette.surfaceBorder}`,
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontFamily: FONTS.mono, fontSize: 112, fontWeight: 900, color: palette.accent }}>
                    {data.fromValue}
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 700, color: palette.muted, marginTop: 12 }}>
                    {data.fromLabel}
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 54,
                    fontWeight: 900,
                    color: palette.danger,
                    opacity: dropT,
                    transform: `translateX(${interpolate(dropT, [0, 1], [-24, 0])}px)`,
                  }}
                >
                  →
                </div>

                <div
                  style={{
                    flex: 1,
                    padding: '48px 40px',
                    borderRadius: 24,
                    backgroundColor: palette.surface,
                    border: `2.5px solid ${palette.danger}`,
                    textAlign: 'center',
                    opacity: dropT,
                    transform: `translateY(${interpolate(dropT, [0, 1], [36, 0])}px)`,
                  }}
                >
                  <div style={{ fontFamily: FONTS.mono, fontSize: 112, fontWeight: 900, color: palette.danger }}>
                    {data.toValue}
                  </div>
                  <div style={{ fontFamily: FONTS.sans, fontSize: 26, fontWeight: 700, color: palette.ink, marginTop: 12 }}>
                    {data.toLabel}
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      ) : null}

      {data.variant === 'worked_math' && data.mathSteps ? (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 22 }}>
          {data.mathSteps.map((step, idx) => {
            const beat = step.beatId ? beatMap.get(step.beatId) : resolvedBeats[idx];
            const t = beat ? beat.progress : 1;

            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '26px 34px',
                  borderRadius: 18,
                  backgroundColor: palette.surface,
                  border: `1.5px solid ${t > 0.5 ? palette.accent : palette.surfaceBorder}`,
                  opacity: interpolate(t, [0, 1], [0, 1]),
                  transform: `translateY(${interpolate(t, [0, 1], [18, 0])}px)`,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 30, fontWeight: 700, color: palette.ink }}>
                    {step.expression}
                  </span>
                  {step.note ? (
                    <span style={{ fontFamily: FONTS.sans, fontSize: 20, color: palette.muted }}>
                      {step.note}
                    </span>
                  ) : null}
                </div>
                <span style={{ fontFamily: FONTS.mono, fontSize: 38, fontWeight: 900, color: palette.accent }}>
                  = {step.result}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
