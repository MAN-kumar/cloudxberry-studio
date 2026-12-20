import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, MetricStrip, PathDraw } from '../fx';

export const FencingTokenGateScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const pauseProg = resolved[1]?.progress ?? 0;
  const workerBProg = resolved[2]?.progress ?? 0;
  const wakeProg = resolved[3]?.progress ?? 0;
  const rejectProg = resolved[4]?.progress ?? 0;

  // Worker A stalls near x=360, then rushes to x=655 (cleanly left of barrier at x=746!)
  const workerAX =
    wakeProg > 0.05
      ? interpolate(wakeProg, [0, 1], [360, 650])
      : interpolate(pauseProg, [0, 1], [190, 360]);
  // Worker B passes through gate (760..910) and parks cleanly at x=1025 (left of PAID ONCE at 1148!)
  const workerBX = interpolate(workerBProg, [0, 1], [190, 1025]);
  const maxEpoch = workerBProg > 0.45 ? 2 : 1;

  return (
    <HudChrome
      kicker="SHIELD 04 / 05 · FENCING TOKENS"
      title="Kill zombie workers at the gate"
      accentWord="zombie"
      chapterTag="08 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Worker A stalls mid-flight under a 14s GC pause'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Monotonic epoch rejects stale token 1 < 2 instantly'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <svg viewBox="0 0 1440 360" style={{ width: '100%', height: 360 }}>
          {/* Track A: Worker A (Epoch 1) */}
          <line x1="100" y1="110" x2="1140" y2="110" stroke={palette.surfaceBorder} strokeWidth="3" strokeDasharray="10 8" />
          <text x="100" y="74" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill={wakeProg > 0.2 ? palette.danger : '#F59E0B'}>
            WORKER A · STALE LEASE · EPOCH 1
          </text>

          {/* Worker A block */}
          <g transform={`translate(${workerAX}, 110)`}>
            <rect x="-86" y="-32" width="172" height="64" rx="14" fill={palette.surface} stroke={wakeProg > 0.1 ? palette.danger : '#F59E0B'} strokeWidth="2.8" />
            <text x="0" y="-4" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fontWeight="800" fill={palette.ink}>
              {wakeProg > 0.1 ? 'ZOMBIE A' : pauseProg > 0.2 ? 'PAUSED 14s' : 'WORKER A'}
            </text>
            <text x="0" y="19" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fill={wakeProg > 0.1 ? palette.danger : '#FBBF24'}>
              token = 1
            </text>
          </g>

          {/* Track B: Worker B (Epoch 2) */}
          <line x1="100" y1="255" x2="1148" y2="255" stroke={palette.surfaceBorder} strokeWidth="3" strokeDasharray="10 8" />
          <text x="100" y="218" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill={palette.success}>
            WORKER B · NEW OWNER · EPOCH 2
          </text>
          <PathDraw d="M 100 255 L 1148 255" progress={workerBProg} stroke={palette.success} strokeWidth={4} />

          <g transform={`translate(${workerBX}, 255)`} opacity={0.25 + workerBProg * 0.75}>
            <rect x="-86" y="-32" width="172" height="64" rx="14" fill={palette.surface} stroke={palette.success} strokeWidth="2.8" />
            <text x="0" y="-4" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fontWeight="800" fill={palette.ink}>
              WORKER B
            </text>
            <text x="0" y="19" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fill={palette.success}>
              token = 2
            </text>
          </g>

          {/* Gatekeeper Wall */}
          <rect
            x="760"
            y="42"
            width="154"
            height="282"
            rx="20"
            fill={palette.surface}
            stroke={rejectProg > 0.2 ? palette.danger : palette.accent}
            strokeWidth="3.2"
          />
          <text x="837" y="148" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill={palette.muted}>
            MAX EPOCH
          </text>
          <text x="837" y="196" textAnchor="middle" fontFamily={FONTS.mono} fontSize="48" fontWeight="800" fill={palette.success}>
            {maxEpoch}
          </text>
          {rejectProg > 0.15 ? (
            <g>
              <line x1="746" y1="62" x2="746" y2="156" stroke={palette.danger} strokeWidth="6" strokeLinecap="round" />
              <text x="837" y="294" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13.5" fontWeight="800" fill={palette.danger}>
                1 &lt; 2 REJECTED
              </text>
            </g>
          ) : null}

          {/* Payment sink */}
          <rect x="1148" y="220" width="222" height="72" rx="16" fill="#064E3B" stroke={palette.success} strokeWidth="2.2" opacity={workerBProg > 0.7 ? 1 : 0.3} />
          <text x="1259" y="262" textAnchor="middle" fontFamily={FONTS.mono} fontSize="15" fontWeight="800" fill="#86EFAC">
            PAID ONCE ✓
          </text>
        </svg>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div style={{ padding: '18px 22px', borderRadius: 16, backgroundColor: palette.surface, border: `1.5px solid ${palette.danger}`, display: 'flex', alignItems: 'center', gap: 14 }}>
            <ShieldAlert size={26} color={palette.danger} />
            <span style={{ fontSize: 18, color: palette.ink, fontWeight: 700 }}>
              Zombie Worker A (token 1) slammed at gate: 1 &lt; 2
            </span>
          </div>
          <div style={{ padding: '18px 22px', borderRadius: 16, backgroundColor: palette.surface, border: `1.5px solid ${palette.success}`, display: 'flex', alignItems: 'center', gap: 14 }}>
            <ShieldCheck size={26} color={palette.success} />
            <span style={{ fontSize: 18, color: palette.ink, fontWeight: 700 }}>
              Monotonic fencing tokens defeat delayed replays permanently
            </span>
          </div>
        </div>

        <MetricStrip
          palette={palette}
          items={[
            { label: 'Worker A Status', value: rejectProg > 0.2 ? 'BLOCKED' : 'Stalled', tone: 'danger' },
            { label: 'Worker B Status', value: workerBProg > 0.4 ? 'COMMITTED' : 'Pending', tone: 'success' },
            { label: 'Gate Max Epoch', value: `epoch = ${maxEpoch}`, tone: 'accent' },
          ]}
        />
      </div>
    </HudChrome>
  );
};
