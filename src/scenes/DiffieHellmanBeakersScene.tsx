import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { ColorMixBeaker, PadlockGlyph, PathDraw, WhiteboardFrame } from '../fx';

export const DiffieHellmanBeakersScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const pubProg = resolved[0]?.progress ?? 0;
  const mixProg = resolved[1]?.progress ?? 0;
  const swapProg = resolved[2]?.progress ?? 0;
  const matchProg = resolved[3]?.progress ?? 0;

  return (
    <WhiteboardFrame
      kicker="CHAPTER 03 · DIFFIE-HELLMAN & ECDHE (X25519)"
      title="Mix the exact same secret in plain sight"
      accentWord="same"
      chapterTag="03 / 08"
      statusPill={{
        text: matchProg > 0.2 ? 'PASSIVE EVE DEFEATED' : 'COLOR-MIXING MATH',
        tone: matchProg > 0.2 ? 'success' : 'accent',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Both sides start with one shared public color'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Ephemeral keys are destroyed after the coffee checkout'}
    >
      <div style={{ width: '100%', maxWidth: 1500, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 36px', borderRadius: 24, backgroundColor: '#FFFFFF', border: '2px solid #D6D3D1', gap: 20 }}>
          {/* Maya Column */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#2563EB' }}>MAYA (SECRET: RED)</span>
            <div style={{ display: 'flex', gap: 16 }}>
              <ColorMixBeaker label="Public" sublabel="Yellow" liquidColor="#FACC15" fillPct={0.45 + pubProg * 0.2} frame={frame} size={100} />
              <ColorMixBeaker label="Maya Mix" sublabel="Sent Openly" liquidColor="#F97316" topColor="#FACC15" fillPct={0.3 + mixProg * 0.4} frame={frame + 8} size={100} />
            </div>
            <div style={{ opacity: 0.25 + matchProg * 0.75, marginTop: 6 }}>
              <ColorMixBeaker label="FINAL KEY" sublabel="Identical Brown!" liquidColor="#7C2D12" fillPct={0.78} frame={frame + 4} size={116} />
            </div>
          </div>

          {/* Center Public Channel (Eve only sees mixtures!) */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: '#57534E' }}>
              PUBLIC AIRPORT WI-FI (SWAP MIXTURES)
            </span>
            <svg viewBox="0 0 360 110" style={{ width: 340, height: 100 }}>
              <PathDraw d="M 10 32 L 350 32" progress={Math.max(0.25, swapProg)} stroke="#F97316" strokeWidth={5} />
              <circle cx={20 + ((frame * 3.5) % 320)} cy="32" r="8" fill="#F97316" />
              <PathDraw d="M 350 78 L 10 78" progress={Math.max(0.25, swapProg)} stroke="#14B8A6" strokeWidth={5} />
              <circle cx={340 - ((frame * 3.5) % 320)} cy="78" r="8" fill="#14B8A6" />
            </svg>
            <div style={{ padding: '12px 20px', borderRadius: 14, backgroundColor: '#FEF2F2', border: '2px solid #DC2626', fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: '#991B1B', textAlign: 'center' }}>
              Eve sees Yellow, Orange &amp; Teal — cannot un-mix either secret!
            </div>
            <div style={{ opacity: 0.25 + matchProg * 0.75 }}>
              <PadlockGlyph state="locked" size={50} label="FORWARD SECRECY" />
            </div>
          </div>

          {/* CafePay Column */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#059669' }}>CAFEPAY (SECRET: BLUE)</span>
            <div style={{ display: 'flex', gap: 16 }}>
              <ColorMixBeaker label="CafePay Mix" sublabel="Sent Openly" liquidColor="#14B8A6" topColor="#FACC15" fillPct={0.3 + mixProg * 0.4} frame={frame + 12} size={100} />
              <ColorMixBeaker label="Public" sublabel="Yellow" liquidColor="#FACC15" fillPct={0.45 + pubProg * 0.2} frame={frame + 16} size={100} />
            </div>
            <div style={{ opacity: 0.25 + matchProg * 0.75, marginTop: 6 }}>
              <ColorMixBeaker label="FINAL KEY" sublabel="Identical Brown!" liquidColor="#7C2D12" fillPct={0.78} frame={frame + 20} size={116} />
            </div>
          </div>
        </div>
      </div>
    </WhiteboardFrame>
  );
};
