import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { AlertTriangle, CheckCircle2, Lock, ShieldAlert, ShieldCheck } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { HudChrome, MetricStrip, PathDraw, StatusToast } from '../fx';

export const LlmKeyDriftTwistScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const crashProg = resolved[1]?.progress ?? 0;
  const httpProg = resolved[2]?.progress ?? 0;
  const driftProg = resolved[3]?.progress ?? 0;
  const bypassProg = resolved[4]?.progress ?? 0;

  return (
    <HudChrome
      kicker="03:08 AM · PLOT TWIST — NON-DETERMINISTIC RETRIES"
      title="Why AI agents break naive UUIDs"
      accentWord="break"
      chapterTag="05 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Killed container mid-flight to test crash recovery'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'LLM regenerated a fresh UUID and memo on restart'}
    >
      <div style={{ width: '100%', maxWidth: 1500, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: 82 }}>
          <StatusToast
            title="IDEMPOTENCY BYPASSED: Key Drift Detected"
            message="Nova minted uuid_c40b with memo 'Retry #2' — looked brand new to the server!"
            badge="TWIST"
            tone="danger"
            progress={bypassProg}
            palette={palette}
            width={820}
          />
        </div>

        {/* Lane 1: Classic HTTP SDK */}
        <div
          style={{
            padding: '22px 26px',
            borderRadius: 20,
            backgroundColor: palette.surface,
            border: `2px solid ${httpProg > 0.2 ? palette.success : palette.surfaceBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div style={{ width: 230 }}>
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: palette.success, fontWeight: 700 }}>
              CLASSIC HTTP SDK
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: palette.ink }}>Replays Exact Bytes</div>
          </div>
          <div style={{ flex: 1, fontFamily: FONTS.mono, fontSize: 15, color: palette.ink, backgroundColor: palette.canvas, padding: '14px 18px', borderRadius: 12 }}>
            Attempt 1: key=<span style={{ color: palette.success }}>uuid_a91f</span> · memo=&ldquo;Renewal&rdquo;
            <br />
            Attempt 2: key=<span style={{ color: palette.success }}>uuid_a91f</span> · memo=&ldquo;Renewal&rdquo;
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: 210, justifyContent: 'center', fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: palette.success }}>
            <CheckCircle2 size={22} color={palette.success} />
            <span>BLOCKED · SAFE</span>
          </div>
        </div>

        {/* Lane 2: Autonomous LLM Agent */}
        <div
          style={{
            padding: '22px 26px',
            borderRadius: 20,
            backgroundColor: palette.surface,
            border: `2px solid ${driftProg > 0.2 ? palette.danger : crashProg > 0.2 ? '#F59E0B' : palette.surfaceBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
          }}
        >
          <div style={{ width: 230 }}>
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, color: palette.danger, fontWeight: 700 }}>
              AUTONOMOUS LLM AGENT
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: palette.ink }}>Re-Prompts On Crash</div>
          </div>
          <div style={{ flex: 1, fontFamily: FONTS.mono, fontSize: 15, color: palette.ink, backgroundColor: palette.canvas, padding: '14px 18px', borderRadius: 12 }}>
            Attempt 1: key=<span style={{ color: palette.accent }}>uuid_a91f</span> · memo=&ldquo;Renewal&rdquo;
            <br />
            Attempt 2: key=<span style={{ color: driftProg > 0.1 ? palette.danger : palette.muted, fontWeight: 800 }}>{driftProg > 0.1 ? 'uuid_c40b' : '...restarting'}</span>
            {driftProg > 0.1 ? <> · memo=<span style={{ color: palette.danger, fontWeight: 800 }}>&ldquo;Retry #2&rdquo;</span></> : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: 210, justifyContent: 'center', fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: palette.danger }}>
            <ShieldAlert size={22} color={palette.danger} />
            <span>{bypassProg > 0.2 ? '2x CHARGED!' : 'KEY DRIFT'}</span>
          </div>
        </div>

        <MetricStrip
          palette={palette}
          items={[
            { label: 'Client UUID Match', value: driftProg > 0.2 ? 'MISMATCH' : 'Checking...', tone: 'danger' },
            { label: 'Payload Hash Match', value: driftProg > 0.2 ? 'CHANGED' : 'Checking...', tone: 'warning' },
            { label: 'Root Cause', value: 'LLM Mints Key', tone: 'danger' },
          ]}
        />
      </div>
    </HudChrome>
  );
};

export const DeterministicKeyFunnelScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const wallProg = resolved[1]?.progress ?? 0;
  const hashProg = resolved[2]?.progress ?? 0;
  const multiProg = resolved[3]?.progress ?? 0;
  const lockProg = resolved[4]?.progress ?? 0;

  return (
    <HudChrome
      kicker="SHIELD 02 / 05 · DETERMINISTIC RUNTIME"
      title="Never let the LLM invent the key"
      accentWord="Never"
      chapterTag="06 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Strip key generation out of the prompt'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'SHA-256 of immutable business facts locks every retry'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <svg viewBox="0 0 1440 360" style={{ width: '100%', height: 360 }}>
          {/* Creative LLM inputs (left) */}
          {[
            { y: 78, text: 'Retry #1 · "Annual billing"' },
            { y: 180, text: 'Retry #2 · "Please process"' },
            { y: 282, text: 'Retry #3 · random uuid_9f2a' },
          ].map((row, idx) => (
            <g key={row.text} opacity={idx === 0 || multiProg > 0.15 ? 1 : 0.25}>
              <rect x="24" y={row.y - 28} width="356" height="56" rx="14" fill={palette.surface} stroke="#F59E0B" strokeWidth="2" />
              <text x="202" y={row.y + 6} textAnchor="middle" fontFamily={FONTS.mono} fontSize="15" fontWeight="700" fill="#FBBF24">
                {row.text}
              </text>
              <PathDraw d={`M 380 ${row.y} L 548 180`} progress={Math.max(0.25, wallProg)} stroke="#F59E0B" strokeWidth={3} />
            </g>
          ))}

          {/* Steel runtime boundary wall */}
          <line x1="485" y1="20" x2="485" y2="340" stroke={palette.accent} strokeWidth="4" strokeDasharray="10 8" opacity={0.35 + wallProg * 0.65} />
          <text x="485" y="16" textAnchor="middle" fontFamily={FONTS.mono} fontSize="12" fontWeight="700" fill={palette.accent}>
            RUNTIME WALL
          </text>

          {/* Center SHA-256 Deterministic Funnel */}
          <rect x="548" y="64" width="380" height="232" rx="22" fill={palette.surface} stroke={palette.accent} strokeWidth="3" />
          <text x="738" y="106" textAnchor="middle" fontFamily={FONTS.mono} fontSize="16" fontWeight="800" fill={palette.accent}>
            DETERMINISTIC HASH
          </text>
          <text x="738" y="142" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fill={palette.muted}>
            SHA-256 (immutable facts only)
          </text>

          <g opacity={0.25 + hashProg * 0.75}>
            <rect x="580" y="166" width="316" height="32" rx="8" fill={palette.canvas} stroke={palette.surfaceBorder} />
            <text x="738" y="187" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fill={palette.ink}>
              tenant_42 : inv_4182
            </text>
            <rect x="580" y="210" width="316" height="32" rx="8" fill={palette.canvas} stroke={palette.surfaceBorder} />
            <text x="738" y="231" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fill={palette.ink}>
              2026-annual : charge_v1
            </text>
            <text x="738" y="274" textAnchor="middle" fontFamily={FONTS.mono} fontSize="12" fill={palette.muted}>
              Drops LLM memo & random UUID
            </text>
          </g>

          {/* Output wire to single identical locked key */}
          <PathDraw d="M 928 180 L 1068 180" progress={Math.max(0.2, lockProg)} stroke={palette.success} strokeWidth={5} />
          <circle cx={936 + ((frame * 3.5) % 124)} cy="180" r="7" fill={palette.success} />

          {/* Locked identical output */}
          <rect x="1068" y="110" width="348" height="140" rx="22" fill={palette.surface} stroke={palette.success} strokeWidth="3" />
          <text x="1242" y="156" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill={palette.success}>
            IDENTICAL EVERY TIME
          </text>
          <text x="1242" y="198" textAnchor="middle" fontFamily={FONTS.mono} fontSize="24" fontWeight="800" fill={palette.ink}>
            k_8f3d91c2a7
          </text>
          <text x="1242" y="226" textAnchor="middle" fontFamily={FONTS.sans} fontSize="13" fill={palette.muted}>
            5 crashes → 1 unique key
          </text>
        </svg>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 24px', borderRadius: 16, backgroundColor: palette.surface, border: `1.5px solid ${palette.success}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {lockProg > 0.2 ? <ShieldCheck size={24} color={palette.success} /> : <Lock size={24} color={palette.accent} />}
            <span style={{ fontSize: 19, fontWeight: 700, color: palette.ink }}>
              Creativity stays on the prompt side. Money stays strictly deterministic.
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.mono, fontSize: 14, color: palette.success, fontWeight: 700 }}>
            <AlertTriangle size={16} color={palette.success} />
            <span>DUPLICATES: 0</span>
          </div>
        </div>
      </div>
    </HudChrome>
  );
};
