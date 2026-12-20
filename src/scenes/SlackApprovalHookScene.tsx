import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, Clock, Shield, ShieldCheck, Zap } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, HudChrome, MetricStrip, StatusToast } from '../fx';

const SHIELDS = [
  '01 Idempotency',
  '02 Determ. Key',
  '03 Outbox CDC',
  '04 Fencing',
  '05 Breaker+Gate',
];

export const SlackApprovalHookScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const cardProg = resolved[1]?.progress ?? 0;
  const hoverProg = resolved[2]?.progress ?? 0;
  const toastProg = resolved[3]?.progress ?? 0;
  const shieldProg = resolved[4]?.progress ?? 0;

  const exposure = toastProg > 0.2 ? '$980.00 (2x)' : '$4,900,000';
  const cursorX = interpolate(hoverProg, [0, 1], [110, 0]);
  const cursorY = interpolate(hoverProg, [0, 1], [65, 6]);
  const pulseDot = 0.55 + Math.sin(frame * 0.2) * 0.45;

  return (
    <HudChrome
      kicker="NORTHBEAM BILLING · 02:14 AM INCIDENT"
      title="One approve button, $4.9M at risk"
      accentWord="$4.9M"
      chapterTag="01 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? '02:14 AM — Slack approval request arrived'}
      beatSublabel={activeBeat?.cue.sublabel ?? '10,000 annual renewals queued for Friday morning'}
    >
      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 26, maxWidth: 1520 }}>
        {/* Alert toast pops in on beat 4 */}
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: 86 }}>
          <StatusToast
            title="SHADOW ALERT: Duplicate Charge Detected"
            message="Customer #4,182 (Sam) charged $490.00 twice after 10s network timeout."
            badge="CRITICAL"
            tone="danger"
            progress={toastProg}
            palette={palette}
            width={780}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 48 }}>
          {/* Maya narrator avatar */}
          <CharacterAvatar
            name="Maya"
            role="Platform Eng"
            emotion={toastProg > 0.2 ? 'stressed' : hoverProg > 0.3 ? 'thinking' : 'calm'}
            shirtColor="#38BDF8"
            skinTone="#E0AC69"
            hairColor="#1E293B"
            size={175}
            speaking
            palette={palette}
          />

          {/* Central Slack Approval Card */}
          <div
            style={{
              flex: 1,
              backgroundColor: palette.surface,
              border: `2px solid ${toastProg > 0.2 ? palette.danger : palette.accent}`,
              borderRadius: 22,
              padding: '26px 32px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
              opacity: 0.35 + cardProg * 0.65,
              transform: `scale(${interpolate(cardProg, [0, 1], [0.95, 1]).toFixed(4)})`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: palette.canvas,
                    border: `1.5px solid ${palette.accent}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Zap size={20} color={palette.accent} />
                </div>
                <div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: palette.ink }}>
                    Nova Billing Agent · #billing-ops
                  </div>
                  <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: palette.muted }}>
                    Batch #884 · Autonomous Annual Renewals
                  </div>
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontFamily: FONTS.mono,
                  fontSize: 14,
                  color: toastProg > 0.2 ? palette.danger : palette.accent,
                }}
              >
                <Clock size={16} />
                <span>02:14 AM</span>
                <div
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: '50%',
                    backgroundColor: toastProg > 0.2 ? palette.danger : palette.success,
                    opacity: pulseDot,
                  }}
                />
              </div>
            </div>

            <MetricStrip
              palette={palette}
              items={[
                { label: 'Invoices Queued', value: '10,000', tone: 'accent' },
                { label: 'Unit Renewal', value: '$490.00', tone: 'ink' },
                { label: toastProg > 0.2 ? 'Shadow Hit #4182' : 'Total Exposure', value: exposure, tone: toastProg > 0.2 ? 'danger' : 'success' },
              ]}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              <span style={{ fontSize: 16, color: palette.muted }}>
                Devon: &ldquo;Staging passed 10/10 — safe to ship Friday morning.&rdquo;
              </span>
              <div style={{ position: 'relative', display: 'flex', gap: 12 }}>
                <div
                  style={{
                    padding: '11px 22px',
                    borderRadius: 12,
                    border: `1.5px solid ${palette.surfaceBorder}`,
                    backgroundColor: palette.canvas,
                    color: palette.ink,
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 700,
                  }}
                >
                  Hold Batch
                </div>
                <div
                  style={{
                    padding: '11px 24px',
                    borderRadius: 12,
                    backgroundColor: toastProg > 0.2 ? palette.surfaceBorder : palette.success,
                    color: toastProg > 0.2 ? palette.muted : palette.canvas,
                    fontFamily: FONTS.mono,
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  Approve $4.9M
                </div>
                {hoverProg > 0.05 && toastProg < 0.2 ? (
                  <div
                    style={{
                      position: 'absolute',
                      right: 16 + cursorX,
                      bottom: -24 + cursorY,
                      width: 18,
                      height: 18,
                      borderRadius: '50% 50% 50% 0',
                      backgroundColor: '#FFFFFF',
                      border: `2px solid ${palette.canvas}`,
                      transform: 'rotate(-45deg)',
                    }}
                  />
                ) : null}
              </div>
            </div>
          </div>

          {/* Devon sponsor avatar */}
          <CharacterAvatar
            name="Devon"
            role="VP Finance"
            emotion={toastProg > 0.2 ? 'shocked' : 'happy'}
            shirtColor="#818CF8"
            skinTone="#F1C27D"
            hairColor="#3F2A1D"
            size={175}
            palette={palette}
          />
        </div>

        {/* 5 faint shield slots previewed at bottom */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 14, opacity: 0.25 + shieldProg * 0.75 }}>
          {SHIELDS.map((label) => (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '10px 14px',
                borderRadius: 12,
                backgroundColor: palette.surface,
                border: `1.5px solid ${shieldProg > 0.3 ? palette.accent : palette.surfaceBorder}`,
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: shieldProg > 0.3 ? palette.ink : palette.muted,
              }}
            >
              <Shield size={16} color={shieldProg > 0.3 ? palette.accent : palette.muted} />
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </HudChrome>
  );
};

export const FullCircleFinaleScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const approveProg = resolved[0]?.progress ?? 0;
  const statsProg = resolved[1]?.progress ?? 0;
  const samProg = resolved[2]?.progress ?? 0;
  const shieldProg = resolved[3]?.progress ?? 0;
  const askProg = resolved[4]?.progress ?? 0;

  const processed = Math.round(interpolate(approveProg, [0, 1], [0, 10000]));
  const pct = Math.round(interpolate(approveProg, [0, 1], [0, 100]));

  return (
    <HudChrome
      kicker="FRIDAY MORNING · POSTMORTEM COMPLETE"
      title="10,000 renewals, zero double charges"
      accentWord="zero"
      chapterTag="10 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Approved Batch #884 through all 5 shields'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Assume crashes, retries, and surprises by design'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 40 }}>
          <CharacterAvatar
            name="Maya"
            role="Platform Eng"
            emotion="happy"
            shirtColor="#38BDF8"
            skinTone="#E0AC69"
            hairColor="#1E293B"
            size={165}
            speaking
            palette={palette}
          />

          <div
            style={{
              flex: 1,
              backgroundColor: palette.surface,
              border: `2px solid ${palette.success}`,
              borderRadius: 22,
              padding: '24px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CheckCircle2 size={26} color={palette.success} />
                <span style={{ fontSize: 24, fontWeight: 800, color: palette.ink }}>
                  Batch #884 · Completed Cleanly
                </span>
              </div>
              <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 700, color: palette.success }}>
                {processed.toLocaleString()} / 10,000
              </span>
            </div>

            <div style={{ width: '100%', height: 14, borderRadius: 999, backgroundColor: palette.canvas, overflow: 'hidden' }}>
              <div style={{ width: `${pct}%`, height: '100%', backgroundColor: palette.success, borderRadius: 999 }} />
            </div>

            <MetricStrip
              palette={palette}
              items={[
                { label: 'Timeouts Absorbed', value: statsProg > 0.2 ? '312' : '—', tone: 'accent' },
                { label: 'Workers Restarted', value: statsProg > 0.2 ? '14' : '—', tone: 'warning' },
                { label: 'Double Charges', value: '0', tone: 'success' },
                { label: 'Leaked Dollars', value: '$0.00', tone: 'success' },
              ]}
            />
          </div>

          <CharacterAvatar
            name="Sam"
            role={samProg > 0.2 ? '$490.00 ONCE' : 'Customer #4182'}
            emotion="happy"
            shirtColor="#34D399"
            skinTone="#C68642"
            hairColor="#0F172A"
            size={165}
            palette={palette}
          />
        </div>

        {/* 5 lit emerald shields */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 14 }}>
          {SHIELDS.map((label, idx) => (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '12px 14px',
                borderRadius: 12,
                backgroundColor: palette.surface,
                border: `2px solid ${shieldProg > 0.1 || idx < 5 ? palette.success : palette.surfaceBorder}`,
                fontFamily: FONTS.mono,
                fontSize: 14,
                fontWeight: 700,
                color: palette.success,
              }}
            >
              <ShieldCheck size={18} color={palette.success} />
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* Viewer Question Card */}
        <div
          style={{
            padding: '18px 28px',
            borderRadius: 16,
            backgroundColor: palette.surface,
            border: `1.5px solid ${palette.accent}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            opacity: 0.2 + askProg * 0.8,
            transform: `translate3d(0, ${interpolate(askProg, [0, 1], [14, 0]).toFixed(1)}px, 0)`,
          }}
        >
          <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: palette.accent }}>
            YOUR TURN →
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: palette.ink }}>
            Which single guardrail would you refuse to ship an AI billing agent without?
          </span>
        </div>
      </div>
    </HudChrome>
  );
};
