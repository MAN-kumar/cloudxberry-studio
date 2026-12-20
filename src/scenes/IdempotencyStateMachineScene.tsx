import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, MetricStrip, PathDraw, PipelineNodeCard } from '../fx';

export const IdempotencyStateMachineScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const sqlProg = resolved[1]?.progress ?? 0;
  const statesProg = resolved[2]?.progress ?? 0;
  const conflictProg = resolved[3]?.progress ?? 0;
  const replayProg = resolved[4]?.progress ?? 0;

  return (
    <HudChrome
      kicker="SHIELD 01 / 05 · ATOMIC IDEMPOTENCY"
      title="Lock the key before touching money"
      accentWord="Lock"
      chapterTag="04 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Unique constraint + atomic insert prevents races'}
      beatSublabel={activeBeat?.cue.sublabel ?? '409 Conflict in flight · Exact receipt replay for 24h'}
    >
      <div style={{ width: '100%', maxWidth: 1500, display: 'flex', flexDirection: 'column', gap: 28 }}>
        {/* Atomic SQL bar */}
        <div
          style={{
            padding: '18px 26px',
            borderRadius: 16,
            backgroundColor: '#070B12',
            border: `2px solid ${sqlProg > 0.2 ? palette.accent : palette.surfaceBorder}`,
            fontFamily: FONTS.mono,
            fontSize: 20,
            color: palette.ink,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <span>
            <span style={{ color: '#C084FC' }}>INSERT INTO</span> idempotency_keys (key, hash, status){' '}
            <span style={{ color: '#38BDF8' }}>ON CONFLICT</span> (key){' '}
            <span style={{ color: '#34D399' }}>DO NOTHING</span>;
          </span>
          <span style={{ fontSize: 13, fontWeight: 700, color: palette.success }}>ATOMIC CLAIM</span>
        </div>

        {/* 3 State Machine Nodes */}
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px' }}>
          <svg
            viewBox="0 0 1380 80"
            style={{ position: 'absolute', left: 60, top: '50%', transform: 'translateY(-50%)', width: '92%', height: 80, pointerEvents: 'none' }}
          >
            <PathDraw d="M 180 40 L 1180 40" progress={Math.max(0.25, statesProg)} stroke={palette.accent} strokeWidth={4} />
            <circle cx={260 + ((frame * 4.2) % 860)} cy={40} r={7} fill={palette.success} />
          </svg>

          <PipelineNodeCard
            stepTag="STATE 01"
            title="ABSENT"
            subtitle="First time seeing key"
            status={statesProg > 0.1 ? 'active' : 'idle'}
            icon={<ShieldCheck size={18} color={palette.accent} />}
            palette={palette}
            width={285}
          />
          <PipelineNodeCard
            stepTag="STATE 02"
            title="STARTED"
            subtitle="In-flight lock held"
            badge={conflictProg > 0.2 ? '409 CONFLICT' : 'LOCKED'}
            status={conflictProg > 0.2 ? 'warning' : statesProg > 0.2 ? 'active' : 'idle'}
            icon={<Lock size={18} color={conflictProg > 0.2 ? '#F59E0B' : palette.accent} />}
            palette={palette}
            width={305}
            pulse={conflictProg > 0.2 && replayProg < 0.2}
          />
          <PipelineNodeCard
            stepTag="STATE 03"
            title="COMPLETED"
            subtitle="24h cached receipt"
            badge={replayProg > 0.2 ? 'REPLAY 201' : 'SAVED'}
            status={replayProg > 0.2 ? 'success' : statesProg > 0.4 ? 'success' : 'idle'}
            icon={<CheckCircle2 size={18} color={palette.success} />}
            palette={palette}
            width={295}
          />
        </div>

        {/* Duplicate behavior badges */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div
            style={{
              padding: '20px 24px',
              borderRadius: 16,
              backgroundColor: palette.surface,
              border: `1.5px solid ${conflictProg > 0.2 ? '#F59E0B' : palette.surfaceBorder}`,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              opacity: 0.35 + conflictProg * 0.65,
            }}
          >
            <XCircle size={28} color="#F59E0B" />
            <div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 17, fontWeight: 800, color: '#F59E0B' }}>
                Concurrent Retry → HTTP 409 Conflict
              </div>
              <div style={{ fontSize: 16, color: palette.muted }}>
                Second thread backs off instead of racing the bank charge.
              </div>
            </div>
          </div>

          <div
            style={{
              padding: '20px 24px',
              borderRadius: 16,
              backgroundColor: palette.surface,
              border: `1.5px solid ${replayProg > 0.2 ? palette.success : palette.surfaceBorder}`,
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              opacity: 0.35 + replayProg * 0.65,
            }}
          >
            <CheckCircle2 size={28} color={palette.success} />
            <div>
              <div style={{ fontFamily: FONTS.mono, fontSize: 17, fontWeight: 800, color: palette.success }}>
                Late Retry (≤ 24h) → Exact 201 Replay
              </div>
              <div style={{ fontSize: 16, color: palette.muted }}>
                Fingerprint matches; returns byte-for-byte original receipt.
              </div>
            </div>
          </div>
        </div>

        <MetricStrip
          palette={palette}
          items={[
            { label: 'Key Retention', value: '24 Hours', tone: 'accent' },
            { label: 'Param Mismatch', value: 'REJECTED', tone: 'warning' },
            { label: 'Sam Charged', value: '$490.00 (1x)', tone: 'success' },
          ]}
        />
      </div>
    </HudChrome>
  );
};
