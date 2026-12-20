import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bot, CreditCard, Database, FileText, Zap } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, HudChrome, MetricStrip, PathDraw, PipelineNodeCard, StatusToast } from '../fx';

export const AgentNaiveLoopScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const loopProg = resolved[0]?.progress ?? 0;
  const llmProg = resolved[1]?.progress ?? 0;
  const extProg = resolved[2]?.progress ?? 0;
  const testProg = resolved[3]?.progress ?? 0;
  const scaleProg = resolved[4]?.progress ?? 0;

  const passedCount = Math.min(10, Math.round(interpolate(testProg, [0, 1], [1, 10])));
  const dotX = 240 + ((frame * 5.2) % 940);
  const jitter = scaleProg > 0.2 ? Math.sin(frame * 1.1) * 3.5 : 0;

  return (
    <HudChrome
      kicker="NOVA AGENT · ORIGINAL WORKFLOW"
      title="Happy-path code hides real-world risk"
      accentWord="hides"
      chapterTag="02 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Nova originally ran a four-step linear loop'}
      beatSublabel={activeBeat?.cue.sublabel ?? '10 happy staging tests hid external network risk'}
    >
      <div style={{ width: '100%', maxWidth: 1500, display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 0' }}>
          {/* Animated connecting wire behind nodes */}
          <svg
            viewBox="0 0 1440 80"
            style={{ position: 'absolute', left: 30, top: '50%', transform: 'translateY(-50%)', width: '96%', height: 80, pointerEvents: 'none' }}
          >
            <PathDraw d="M 100 40 L 1340 40" progress={Math.max(0.2, loopProg)} stroke={scaleProg > 0.2 ? '#F59E0B' : palette.accent} strokeWidth={4} />
            <circle cx={dotX} cy={40 + (dotX > 760 && dotX < 1050 ? jitter : 0)} r={8} fill={scaleProg > 0.2 && dotX > 760 ? palette.danger : palette.success} />
          </svg>

          <PipelineNodeCard
            stepTag="STEP 01"
            title="Fetch Overdue"
            subtitle="SELECT FROM invoices"
            status="active"
            icon={<Database size={18} color={palette.accent} />}
            palette={palette}
            width={255}
          />
          <PipelineNodeCard
            stepTag="STEP 02"
            title="LLM Decide Retry"
            subtitle={llmProg > 0.2 ? 'Retry eligible: YES' : 'Model reasoning'}
            badge="AI"
            status={llmProg > 0.2 ? 'active' : 'idle'}
            icon={<Bot size={18} color={palette.accent} />}
            palette={palette}
            width={265}
            pulse={llmProg > 0.2 && extProg < 0.2}
          />
          <PipelineNodeCard
            stepTag="STEP 03"
            title="Charge Customer"
            subtitle={extProg > 0.2 ? 'External HTTP Pipe' : 'call_payment_api()'}
            badge={scaleProg > 0.2 ? 'UNRELIABLE' : 'EXT API'}
            status={scaleProg > 0.2 ? 'danger' : extProg > 0.2 ? 'warning' : 'idle'}
            icon={<CreditCard size={18} color={scaleProg > 0.2 ? palette.danger : extProg > 0.2 ? '#F59E0B' : palette.muted} />}
            palette={palette}
            width={275}
          />
          <PipelineNodeCard
            stepTag="STEP 04"
            title="Update Ledger"
            subtitle="Separate DB write"
            status={testProg > 0.2 ? 'success' : 'idle'}
            icon={<FileText size={18} color={testProg > 0.2 ? palette.success : palette.muted} />}
            palette={palette}
            width={255}
          />
        </div>

        <MetricStrip
          palette={palette}
          items={[
            { label: 'Staging Accounts', value: `${passedCount} / 10 OK`, tone: 'success' },
            { label: 'Production Batch', value: scaleProg > 0.2 ? '10,000 invoices' : 'Pending', tone: scaleProg > 0.2 ? 'warning' : 'ink' },
            { label: 'Step 3 & 4 Coupling', value: 'Separate Calls', tone: 'danger' },
            { label: 'Timeout Protection', value: 'NONE', tone: 'danger' },
          ]}
        />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', borderRadius: 16, backgroundColor: palette.surface, border: `1.5px solid ${palette.surfaceBorder}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Zap size={22} color={scaleProg > 0.2 ? palette.danger : palette.accent} />
            <span style={{ fontSize: 19, color: palette.ink, fontWeight: 600 }}>
              {scaleProg > 0.2
                ? 'At 10,000 calls, rare internet timeouts stop being edge cases — they become guarantees.'
                : 'On a spotless local network, happy-path code looks indistinguishable from resilient code.'}
            </span>
          </div>
          <span style={{ fontFamily: FONTS.mono, fontSize: 14, color: scaleProg > 0.2 ? palette.danger : palette.success, fontWeight: 700 }}>
            {scaleProg > 0.2 ? 'BLAST RADIUS: HIGH' : 'STAGING: 100% GREEN'}
          </span>
        </div>
      </div>
    </HudChrome>
  );
};

export const AmbiguousTimeoutScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const samProg = resolved[0]?.progress ?? 0;
  const charge1Prog = resolved[1]?.progress ?? 0;
  const dropProg = resolved[2]?.progress ?? 0;
  const retryProg = resolved[3]?.progress ?? 0;
  const dblProg = resolved[4]?.progress ?? 0;

  const totalCharged = dblProg > 0.15 ? '$980.00' : charge1Prog > 0.15 ? '$490.00' : '$0.00';

  return (
    <HudChrome
      kicker="CUSTOMER #4,182 · THE AMBIGUOUS TIMEOUT"
      title="A timeout never means no"
      accentWord="timeout"
      chapterTag="03 / 10"
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Sam owes one $490.00 annual renewal'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Silent dropped packets trigger a duplicate retry'}
    >
      <div style={{ width: '100%', maxWidth: 1500, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: 82 }}>
          <StatusToast
            title="OVERDRAFT ALERT: Sam Charged Twice"
            message="Bank pulled $490.00 + $490.00 = $980.00. Timeout masked the first success."
            badge="2x CHARGE"
            tone="danger"
            progress={dblProg}
            palette={palette}
            width={760}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 36 }}>
          <CharacterAvatar
            name="Sam"
            role="Customer #4182"
            emotion={dblProg > 0.2 ? 'shocked' : 'calm'}
            shirtColor="#34D399"
            skinTone="#C68642"
            hairColor="#0F172A"
            size={165}
            palette={palette}
          />

          <svg viewBox="0 0 1000 320" style={{ flex: 1, height: 320 }}>
            {/* Lane headers */}
            <rect x="20" y="16" width="220" height="52" rx="12" fill={palette.surface} stroke={palette.accent} strokeWidth="2" />
            <text x="130" y="48" textAnchor="middle" fontFamily={FONTS.mono} fontSize="16" fontWeight="700" fill={palette.ink}>NOVA AGENT</text>

            <rect x="390" y="16" width="220" height="52" rx="12" fill={palette.surface} stroke={dropProg > 0.2 ? palette.danger : palette.surfaceBorder} strokeWidth="2" />
            <text x="500" y="48" textAnchor="middle" fontFamily={FONTS.mono} fontSize="16" fontWeight="700" fill={dropProg > 0.2 ? palette.danger : palette.muted}>INTERNET PIPE</text>

            <rect x="760" y="16" width="220" height="52" rx="12" fill={palette.surface} stroke={palette.success} strokeWidth="2" />
            <text x="870" y="48" textAnchor="middle" fontFamily={FONTS.mono} fontSize="16" fontWeight="700" fill={palette.ink}>PAYMENT BANK</text>

            {/* Vertical lifelines */}
            <line x1="130" y1="68" x2="130" y2="305" stroke={palette.surfaceBorder} strokeWidth="2" strokeDasharray="6 6" />
            <line x1="500" y1="68" x2="500" y2="305" stroke={palette.surfaceBorder} strokeWidth="2" strokeDasharray="6 6" />
            <line x1="870" y1="68" x2="870" y2="305" stroke={palette.surfaceBorder} strokeWidth="2" strokeDasharray="6 6" />

            {/* 1. First charge request */}
            <PathDraw d="M 130 110 L 860 110" progress={Math.max(0.2, samProg)} stroke={palette.accent} strokeWidth={4} />
            <text x="500" y="99" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill={palette.accent}>
              1. POST /charge $490.00
            </text>

            {/* Bank charge #1 badge */}
            {charge1Prog > 0.1 ? (
              <g>
                <rect x="772" y="122" width="196" height="32" rx="8" fill="#064E3B" stroke={palette.success} strokeWidth="1.5" />
                <text x="870" y="143" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="700" fill="#86EFAC">
                  CHARGED #1: $490
                </text>
              </g>
            ) : null}

            {/* 2. Dropped confirmation packet */}
            {dropProg > 0.1 ? (
              <g>
                <PathDraw d="M 860 176 L 520 176" progress={dropProg} stroke={palette.danger} strokeWidth={4} />
                <line x1="484" y1="160" x2="516" y2="192" stroke={palette.danger} strokeWidth="5" strokeLinecap="round" />
                <line x1="516" y1="160" x2="484" y2="192" stroke={palette.danger} strokeWidth="5" strokeLinecap="round" />
                <text x="315" y="182" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill={palette.danger}>
                  SILENCE · 10.0s TIMEOUT
                </text>
              </g>
            ) : null}

            {/* 3. Duplicate retry request */}
            {retryProg > 0.1 ? (
              <g>
                <PathDraw d="M 130 236 L 860 236" progress={retryProg} stroke="#F59E0B" strokeWidth={4} />
                <text x="500" y="225" textAnchor="middle" fontFamily={FONTS.mono} fontSize="14" fontWeight="700" fill="#F59E0B">
                  2. RETRY POST /charge $490.00
                </text>
              </g>
            ) : null}

            {/* Bank charge #2 badge */}
            {dblProg > 0.1 ? (
              <g>
                <rect x="772" y="250" width="196" height="34" rx="8" fill="#4C0519" stroke={palette.danger} strokeWidth="2" />
                <text x="870" y="272" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="800" fill="#FDA4AF">
                  CHARGED #2: $490!
                </text>
              </g>
            ) : null}
          </svg>
        </div>

        <MetricStrip
          palette={palette}
          items={[
            { label: 'Invoice #4182 Owed', value: '$490.00', tone: 'ink' },
            { label: 'Actually Debited', value: totalCharged, tone: dblProg > 0.15 ? 'danger' : 'success' },
            { label: 'Timeout Meaning', value: 'MAYBE (NOT NO)', tone: 'warning' },
          ]}
        />
      </div>
    </HudChrome>
  );
};
