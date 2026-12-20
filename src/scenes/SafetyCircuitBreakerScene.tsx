import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { AlertOctagon, ShieldCheck, UserCheck } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, HudChrome, MetricStrip } from '../fx';

export const SafetyCircuitBreakerScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const breakerProg = resolved[1]?.progress ?? 0;
  const dupProg = resolved[2]?.progress ?? 0;
  const humanProg = resolved[3]?.progress ?? 0;
  const autonomyProg = resolved[4]?.progress ?? 0;

  const errorPct = interpolate(breakerProg, [0, 1], [1.2, 5.4]).toFixed(1);
  const isTripped = breakerProg > 0.55;

  return (
    <HudChrome
      kicker="SHIELD 05 / 05 · BLAST-RADIUS CONTROLS"
      title="Bounded autonomy beats blind trust"
      accentWord="Bounded"
      chapterTag="09 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Three hard walls protect the entire business'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'AI agents earn autonomy one bounded batch at a time'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 28 }}>
        {/* 3 Blast Radius Wall Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 24 }}>
          {/* Card 1: Circuit Breaker */}
          <div
            style={{
              padding: '26px',
              borderRadius: 20,
              backgroundColor: palette.surface,
              border: `2px solid ${isTripped ? palette.danger : palette.accent}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <AlertOctagon size={28} color={isTripped ? palette.danger : palette.accent} />
              <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: isTripped ? palette.danger : palette.success }}>
                {isTripped ? 'OPEN · PAUSED' : 'CLOSED · OK'}
              </span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: palette.ink }}>5% Circuit Breaker</div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 44, fontWeight: 800, color: isTripped ? palette.danger : palette.ink }}>
              {errorPct}%
            </div>
            <div style={{ width: '100%', height: 12, borderRadius: 999, backgroundColor: palette.canvas, overflow: 'hidden' }}>
              <div style={{ width: `${Math.min(100, Number(errorPct) * 14)}%`, height: '100%', backgroundColor: isTripped ? palette.danger : palette.accent }} />
            </div>
            <div style={{ fontSize: 15, color: palette.muted }}>
              Auto-halts batch if 5xx timeouts exceed 5% over 60 seconds.
            </div>
          </div>

          {/* Card 2: Duplicate Zero-Tolerance */}
          <div
            style={{
              padding: '26px',
              borderRadius: 20,
              backgroundColor: palette.surface,
              border: `2px solid ${dupProg > 0.2 ? '#F59E0B' : palette.surfaceBorder}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              opacity: 0.35 + dupProg * 0.65,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <ShieldCheck size={28} color="#F59E0B" />
              <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: '#F59E0B' }}>
                0 TOLERANCE
              </span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: palette.ink }}>Duplicate Anomaly Cap</div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 44, fontWeight: 800, color: '#FBBF24' }}>
              1 → HALT
            </div>
            <div style={{ fontSize: 15, color: palette.muted }}>
              A single conflicting charge attempt freezes all remaining queued invoices immediately.
            </div>
          </div>

          {/* Card 3: Human-in-the-Loop Gate */}
          <div
            style={{
              padding: '26px',
              borderRadius: 20,
              backgroundColor: palette.surface,
              border: `2px solid ${humanProg > 0.2 ? palette.success : palette.surfaceBorder}`,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              opacity: 0.35 + humanProg * 0.65,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <UserCheck size={28} color={palette.success} />
              <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: palette.success }}>
                HUMAN GATE
              </span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: palette.ink }}>$10,000+ Policy Gate</div>
            <div style={{ fontFamily: FONTS.mono, fontSize: 44, fontWeight: 800, color: palette.success }}>
              REVIEW
            </div>
            <div style={{ fontSize: 15, color: palette.muted }}>
              Requires explicit Slack sign-off plus scoped read-only dry run before release.
            </div>
          </div>
        </div>

        {/* Bottom team governance row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 34px', borderRadius: 18, backgroundColor: palette.surface, border: `1.5px solid ${autonomyProg > 0.2 ? palette.success : palette.surfaceBorder}` }}>
          <CharacterAvatar name="Maya" role="Approver" emotion="calm" shirtColor="#38BDF8" skinTone="#E0AC69" hairColor="#1E293B" size={96} palette={palette} />
          <div style={{ flex: 1, padding: '0 32px' }}>
            <MetricStrip
              palette={palette}
              items={[
                { label: 'Shields Active', value: '5 / 5', tone: 'success' },
                { label: 'Dry-Run Mode', value: 'REQUIRED', tone: 'accent' },
                { label: 'Autonomy Scope', value: 'BOUNDED', tone: 'success' },
              ]}
            />
          </div>
          <CharacterAvatar name="Devon" role="Finance" emotion="calm" shirtColor="#818CF8" skinTone="#F1C27D" hairColor="#3F2A1D" size={96} palette={palette} />
        </div>
      </div>
    </HudChrome>
  );
};
