import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Database, Layers, Send } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, MetricStrip, PathDraw, PipelineNodeCard } from '../fx';

export const OutboxCdcFlowScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const dualProg = resolved[0]?.progress ?? 0;
  const acidProg = resolved[2]?.progress ?? 0;
  const cdcProg = resolved[3]?.progress ?? 0;
  const safeProg = resolved[4]?.progress ?? 0;

  return (
    <HudChrome
      kicker="SHIELD 03 / 05 · TRANSACTIONAL OUTBOX"
      title="Close the dual-write gap atomically"
      accentWord="atomically"
      chapterTag="07 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Dual writes break when a process dies mid-flight'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'One ACID transaction + Debezium WAL stream seals it'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 28, alignItems: 'stretch' }}>
          {/* Left: Broken Dual Write */}
          <div
            style={{
              padding: '24px',
              borderRadius: 20,
              backgroundColor: palette.surface,
              border: `2px solid ${dualProg > 0.1 ? palette.danger : palette.surfaceBorder}`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 16,
              opacity: acidProg > 0.4 ? 0.52 : 1,
            }}
          >
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: palette.danger }}>
              BEFORE · DUAL WRITE GAP
            </div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 16, color: palette.ink, backgroundColor: palette.canvas, padding: '14px 16px', borderRadius: 12 }}>
              1. Bank charge → <span style={{ color: palette.success }}>PAID $490</span>
              <br />
              <span style={{ color: palette.danger }}>⚡ Container dies here</span>
              <br />
              2. Postgres UPDATE → <span style={{ color: palette.danger }}>NEVER RAN</span>
            </div>
            <div style={{ fontSize: 16, color: palette.muted }}>
              Database forgets it already collected Sam&rsquo;s money.
            </div>
          </div>

          {/* Right: Single ACID Outbox + Debezium CDC */}
          <div
            style={{
              padding: '24px 28px',
              borderRadius: 20,
              backgroundColor: palette.surface,
              border: `2px solid ${acidProg > 0.2 ? palette.success : palette.accent}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: palette.success }}>
              AFTER · SINGLE POSTGRES ACID TRANSACTION
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
              <div
                style={{
                  padding: '16px 20px',
                  borderRadius: 16,
                  backgroundColor: palette.canvas,
                  border: `2px solid ${acidProg > 0.2 ? palette.success : palette.surfaceBorder}`,
                  width: 300,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: palette.accent }}>
                  <Database size={16} />
                  <span>BEGIN ... COMMIT</span>
                </div>
                <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: palette.success, padding: '8px 10px', borderRadius: 8, backgroundColor: palette.surface }}>
                  invoices: #4182 → PENDING
                </div>
                <div style={{ fontFamily: FONTS.mono, fontSize: 14, color: palette.success, padding: '8px 10px', borderRadius: 8, backgroundColor: palette.surface }}>
                  outbox: k_8f3d91c2 → QUEUED
                </div>
              </div>

              <svg viewBox="0 0 110 40" style={{ width: 96, height: 36 }}>
                <PathDraw d="M 4 20 L 106 20" progress={Math.max(0.2, cdcProg)} stroke={palette.accent} strokeWidth={4} />
                <circle cx={8 + ((frame * 3.2) % 94)} cy="20" r="6" fill={palette.success} />
              </svg>

              <PipelineNodeCard
                stepTag="WAL CDC"
                title="Debezium"
                subtitle="Tails Postgres log"
                status={cdcProg > 0.2 ? 'active' : 'idle'}
                icon={<Layers size={18} color={palette.accent} />}
                palette={palette}
                width={205}
              />

              <svg viewBox="0 0 80 40" style={{ width: 70, height: 36 }}>
                <PathDraw d="M 4 20 L 76 20" progress={Math.max(0.2, cdcProg)} stroke={palette.success} strokeWidth={4} />
              </svg>

              <PipelineNodeCard
                stepTag="QUEUE"
                title="Work Bus"
                subtitle="At-least-once"
                status={safeProg > 0.2 ? 'success' : 'idle'}
                icon={<Send size={18} color={palette.success} />}
                palette={palette}
                width={190}
              />
            </div>
          </div>
        </div>

        <MetricStrip
          palette={palette}
          items={[
            { label: 'Commit Boundary', value: 'Single ACID Tx', tone: 'success' },
            { label: 'Relay Semantics', value: 'At-Least-Once', tone: 'accent' },
            { label: 'With Shields 1+2', value: 'Effectively-Once', tone: 'success' },
          ]}
        />
      </div>
    </HudChrome>
  );
};
