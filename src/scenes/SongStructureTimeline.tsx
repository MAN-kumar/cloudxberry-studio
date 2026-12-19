import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';

interface SectionBlock {
  label: string;
  weight: number;
  tone?: 'accent' | 'secondary' | 'success' | 'danger' | 'muted';
}

interface StructureRow {
  era: string;
  duration: string;
  blocks: SectionBlock[];
}

const DEFAULT_ROWS: StructureRow[] = [
  {
    era: '1920s · 32-Bar AABA',
    duration: '2:55',
    blocks: [
      { label: 'Intro', weight: 10, tone: 'muted' },
      { label: 'A', weight: 22, tone: 'secondary' },
      { label: 'A', weight: 22, tone: 'secondary' },
      { label: 'B (Bridge)', weight: 22, tone: 'danger' },
      { label: 'A', weight: 24, tone: 'accent' },
    ],
  },
  {
    era: '1970s · Album Rock Epic',
    duration: '5:40',
    blocks: [
      { label: 'Intro', weight: 18, tone: 'muted' },
      { label: 'Verse', weight: 18, tone: 'secondary' },
      { label: 'Chorus', weight: 14, tone: 'accent' },
      { label: 'Solo / Bridge', weight: 24, tone: 'success' },
      { label: 'Chorus', weight: 14, tone: 'accent' },
      { label: 'Outro', weight: 12, tone: 'muted' },
    ],
  },
  {
    era: '2020s · Streaming Hook-First',
    duration: '2:28',
    blocks: [
      { label: 'Hook', weight: 14, tone: 'accent' },
      { label: 'Verse', weight: 20, tone: 'secondary' },
      { label: 'Pre', weight: 10, tone: 'muted' },
      { label: 'Chorus', weight: 24, tone: 'accent' },
      { label: 'V2', weight: 14, tone: 'secondary' },
      { label: 'Ch', weight: 18, tone: 'accent' },
    ],
  },
];

export const SongStructureTimeline: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  props,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const title = String(props.title ?? 'How Song Blueprints Evolved Across a Century');
  const rows = Array.isArray(props.rows) ? (props.rows as StructureRow[]) : DEFAULT_ROWS;
  const activeCount = Math.max(1, resolved.filter((b) => b.isActive).length);
  const pulse = 0.92 + Math.sin(frame * 0.08) * 0.08;

  const toneColor = (tone?: SectionBlock['tone']): string => {
    switch (tone) {
      case 'accent': return palette.accent;
      case 'secondary': return palette.secondary;
      case 'success': return palette.success;
      case 'danger': return palette.danger;
      default: return palette.surfaceBorder;
    }
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '64px 96px',
        boxSizing: 'border-box',
        gap: 34,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 16, letterSpacing: '0.14em', color: palette.accent, textTransform: 'uppercase' }}>
          ARRANGEMENT ARCHITECTURE
        </div>
        <div style={{ fontSize: 50, fontWeight: 700, color: palette.ink, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {rows.map((row, rIdx) => {
          const isUnlocked = rIdx < activeCount || frame < 10;
          const prog = resolved[rIdx]?.progress ?? (rIdx === 0 ? 1 : 0);
          const rowOpacity = isUnlocked ? interpolate(prog, [0, 1], [0.25, 1]) : 0.16;
          const isActive = rIdx === Math.min(rows.length - 1, activeCount - 1);
          const totalW = row.blocks.reduce((sum, b) => sum + b.weight, 0);

          return (
            <div
              key={row.era}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                padding: '22px 26px',
                borderRadius: 20,
                backgroundColor: palette.surface,
                border: `1.5px solid ${isActive ? palette.accent : palette.surfaceBorder}`,
                opacity: rowOpacity,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 22, fontWeight: 700, color: palette.ink }}>{row.era}</span>
                <span style={{ fontFamily: FONTS.mono, fontSize: 18, color: palette.accent, fontWeight: 700 }}>
                  {row.duration}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8, width: '100%', height: 68 }}>
                {row.blocks.map((block, bIdx) => {
                  const pct = (block.weight / totalW) * 100;
                  const bg = toneColor(block.tone);
                  const isHook = block.tone === 'accent';
                  return (
                    <div
                      key={`${row.era}-${bIdx}`}
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        borderRadius: 12,
                        backgroundColor: bg,
                        opacity: isHook && isActive ? pulse : block.tone === 'muted' ? 0.55 : 0.85,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: block.tone === 'muted' ? palette.ink : palette.canvas,
                        fontWeight: 700,
                        fontSize: 16,
                        letterSpacing: '-0.01em',
                        overflow: 'hidden',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {block.label}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19 }}>
        <span style={{ color: palette.accent, fontFamily: FONTS.mono, fontWeight: 600 }}>
          {activeBeat?.cue.label ?? 'Intros shrink whenever listeners gain a skip button'}
        </span>
        <span style={{ color: palette.muted }}>{activeBeat?.cue.sublabel ?? 'Form follows economics and attention'}</span>
      </div>
    </div>
  );
};
