import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Server } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, PacketEnvelope, PadlockGlyph, PathDraw, StatusToast, WhiteboardFrame } from '../fx';

export const MitmExchangeAttackScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const interceptProg = resolved[0]?.progress ?? 0;
  const tunnel1Prog = resolved[1]?.progress ?? 0;
  const editProg = resolved[2]?.progress ?? 0;
  const needIdProg = resolved[3]?.progress ?? 0;

  return (
    <WhiteboardFrame
      kicker="CHAPTER 04 · MAN-IN-THE-MIDDLE (MitM)"
      title="Encryption without identity locks you in with Eve"
      accentWord="identity"
      chapterTag="04 / 08"
      statusPill={{
        text: editProg > 0.2 ? '2 FAKE TUNNELS ACTIVE' : 'ACTIVE INTERCEPTION',
        tone: 'danger',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Eve hijacks Diffie-Hellman by standing in the middle'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'We need cryptographic proof of who CafePay really is'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: 82 }}>
          <StatusToast
            title="MAN-IN-THE-MIDDLE: Two Separate Keys!"
            message="Maya encrypts with Eve (Key A). Eve decrypts, edits $12 → $1,200, re-encrypts with CafePay (Key B)."
            badge="MitM"
            tone="danger"
            progress={tunnel1Prog}
            palette={palette}
            width={820}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 22 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <CharacterAvatar name="Maya" role="Thinks: CafePay" emotion={needIdProg > 0.2 ? 'shocked' : 'calm'} shirtColor="#2563EB" skinTone="#E0AC69" hairColor="#1E293B" size={142} palette={palette} />
            <PadlockGlyph state="locked" size={44} label="KEY A" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <svg viewBox="0 0 210 40" style={{ width: 190, height: 36 }}>
              <PathDraw d="M 4 20 L 206 20" progress={Math.max(0.25, interceptProg)} stroke="#DC2626" strokeWidth={4} />
              <circle cx={14 + ((frame * 3.5) % 180)} cy="20" r="6" fill="#DC2626" />
            </svg>
            <PacketEnvelope label="ENCRYPTED (KEY A)" bodyText="$12.00 → Eve" state="encrypted" width={220} />
          </div>

          {/* Eve splits the board right in the middle */}
          <div style={{ padding: '20px 24px', borderRadius: 22, backgroundColor: '#FEF2F2', border: '3px solid #DC2626', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <CharacterAvatar name="Eve" role="Fake CafePay!" emotion="happy" shirtColor="#DC2626" skinTone="#F1C27D" hairColor="#0F172A" size={126} palette={palette} />
            <div style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#991B1B', textAlign: 'center' }}>
              {editProg > 0.2 ? 'DECRYPTS & EDITS $12→$1,200' : 'HOLDS KEY A & KEY B'}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <svg viewBox="0 0 210 40" style={{ width: 190, height: 36 }}>
              <PathDraw d="M 4 20 L 206 20" progress={Math.max(0.25, tunnel1Prog)} stroke="#DC2626" strokeWidth={4} />
              <circle cx={14 + ((frame * 3.5) % 180)} cy="20" r="6" fill="#DC2626" />
            </svg>
            <PacketEnvelope label="KEY B PACKET" bodyText="$1,200.00 → Bank" state={editProg > 0.2 ? 'tampered' : 'encrypted'} width={235} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 132, height: 132, borderRadius: 24, backgroundColor: '#FFFFFF', border: '3px solid #111827', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Server size={40} color="#2563EB" />
              <span style={{ fontFamily: FONTS.mono, fontSize: 12.5, fontWeight: 800, color: '#111827' }}>CafePay.com</span>
            </div>
            <PadlockGlyph state="locked" size={44} label="KEY B" />
          </div>
        </div>

        <div style={{ padding: '16px 24px', borderRadius: 14, backgroundColor: '#FFFFFF', border: '2px solid #2563EB', fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: '#1E3A8A', textAlign: 'center', opacity: 0.35 + needIdProg * 0.65 }}>
          LESSON: A padlock means nothing until you verify WHO handed you the key!
        </div>
      </div>
    </WhiteboardFrame>
  );
};
