import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { PacketEnvelope, PadlockGlyph, PathDraw, WhiteboardFrame } from '../fx';

export const AesGcmTamperTagScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const flipProg = resolved[0]?.progress ?? 0;
  const tagProg = resolved[1]?.progress ?? 0;
  const rejectProg = resolved[2]?.progress ?? 0;

  return (
    <WhiteboardFrame
      kicker="CHAPTER 06 · AES-GCM (AEAD) INTEGRITY"
      title="Flip one single bit and the tag catches you"
      accentWord="one"
      chapterTag="06 / 08"
      statusPill={{
        text: rejectProg > 0.2 ? 'TAMPERING REJECTED' : '128-BIT AUTH TAG',
        tone: rejectProg > 0.2 ? 'success' : 'accent',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Eve flips 1 blind bit inside encrypted ciphertext'}
      beatSublabel={activeBeat?.cue.sublabel ?? '128-bit GCM tag fails verification immediately — packet dropped'}
    >
      <div style={{ width: '100%', maxWidth: 1500, display: 'flex', flexDirection: 'column', gap: 26 }}>
        {/* Clean Encrypted Packet */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 28px', borderRadius: 20, backgroundColor: '#FFFFFF', border: '2px solid #059669' }}>
          <PacketEnvelope label="CIPHERTEXT" bodyText="01101001 11010110 00111010" state="encrypted" width={360} />
          <div style={{ padding: '12px 20px', borderRadius: 12, backgroundColor: '#ECFDF5', border: '2px solid #059669', fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: '#065F46' }}>
            128-BIT TAG: a9f3...c812
          </div>
          <svg viewBox="0 0 110 34" style={{ width: 96, height: 34 }}>
            <PathDraw d="M 4 17 L 106 17" progress={0.95} stroke="#059669" strokeWidth={4} />
          </svg>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: '#059669' }}>
            <CheckCircle2 size={26} color="#059669" />
            <span>TAG MATCH ✓</span>
          </div>
        </div>

        {/* Tampered Packet with 1 flipped bit */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '22px 28px', borderRadius: 20, backgroundColor: '#FEF2F2', border: '2px solid #DC2626', opacity: 0.35 + flipProg * 0.65 }}>
          <div style={{ width: 360, padding: '12px 16px', borderRadius: 12, backgroundColor: '#FFFFFF', border: '2px solid #DC2626', fontFamily: FONTS.mono, fontSize: 14, fontWeight: 800, color: '#111827' }}>
            01101<span style={{ color: '#FFFFFF', backgroundColor: '#DC2626', padding: '1px 5px', borderRadius: 4 }}>1</span>01 11010110 00111010
          </div>
          <div style={{ padding: '12px 20px', borderRadius: 12, backgroundColor: '#FFFFFF', border: '2px solid #DC2626', fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: '#991B1B' }}>
            {tagProg > 0.2 ? 'GOT: 44b1...009e ≠ a9f3' : 'RECOMPUTING TAG...'}
          </div>
          <svg viewBox="0 0 110 34" style={{ width: 96, height: 34 }}>
            <PathDraw d="M 4 17 L 106 17" progress={Math.max(0.25, tagProg)} stroke="#DC2626" strokeWidth={4} />
          </svg>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: '#DC2626' }}>
            <XCircle size={26} color="#DC2626" />
            <span>{rejectProg > 0.2 ? 'DROPPED!' : 'CHECKING'}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 28px', borderRadius: 16, backgroundColor: '#FFFFFF', border: '2px solid #D6D3D1' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <ShieldAlert size={28} color="#2563EB" />
            <span style={{ fontSize: 19, fontWeight: 700, color: '#111827' }}>
              AEAD = Confidentiality (AES) + Tamper Detection (GCM Tag) in one pass.
            </span>
          </div>
          <PadlockGlyph state="verified" size={50} label="AEAD" />
        </div>
      </div>
    </WhiteboardFrame>
  );
};
