import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { KeyRound, Server, Wifi } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, PacketEnvelope, PadlockGlyph, PathDraw, StatusToast, WhiteboardFrame } from '../fx';

export const SharedKeyTrapScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const lockProg = resolved[0]?.progress ?? 0;
  const sendKeyProg = resolved[1]?.progress ?? 0;
  const stealProg = resolved[2]?.progress ?? 0;
  const crackProg = resolved[3]?.progress ?? 0;

  return (
    <WhiteboardFrame
      kicker="CHAPTER 02 · SYMMETRIC ENCRYPTION (AES)"
      title="A great lock fails if you mail the key"
      accentWord="mail"
      chapterTag="02 / 08"
      statusPill={{
        text: crackProg > 0.2 ? 'KEY STOLEN IN TRANSIT' : 'SYMMETRIC AES LOCK',
        tone: crackProg > 0.2 ? 'danger' : 'warning',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'AES scrambles $12 into unreadable gibberish'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'How do Maya and CafePay share the same key safely?'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: 82 }}>
          <StatusToast
            title="Key Distribution Problem!"
            message="Sending shared key K_secret across airport Wi-Fi lets Eve unlock every future AES packet."
            badge="BROKEN"
            tone="danger"
            progress={stealProg}
            palette={palette}
            width={780}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <CharacterAvatar name="Maya" role="Sends Key + Data" emotion={crackProg > 0.2 ? 'shocked' : 'thinking'} shirtColor="#2563EB" skinTone="#E0AC69" hairColor="#1E293B" size={142} speaking palette={palette} />
            <PadlockGlyph state={crackProg > 0.2 ? 'broken' : 'locked'} size={48} label="AES-128" />
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Top lane: Encrypted payload */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '16px 22px', borderRadius: 18, backgroundColor: '#FFFFFF', border: '2px solid #D6D3D1' }}>
              <PacketEnvelope label="PAYLOAD (AES)" bodyText="9xF3!qP7#mL2kZ8w..." state="encrypted" width={260} />
              <svg viewBox="0 0 280 34" style={{ flex: 1, height: 34 }}>
                <PathDraw d="M 6 17 L 274 17" progress={Math.max(0.25, lockProg)} stroke="#059669" strokeWidth={4} />
                <circle cx={14 + ((frame * 3.4) % 252)} cy="17" r="6" fill="#059669" />
              </svg>
              <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#059669' }}>
                GB/s FAST MATH
              </span>
            </div>

            {/* Bottom lane: Sending the key openly! */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '16px 22px', borderRadius: 18, backgroundColor: '#FFFBEB', border: `2px solid ${stealProg > 0.2 ? '#DC2626' : '#EA580C'}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <KeyRound size={24} color="#EA580C" />
                <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: '#9A3412' }}>
                  KEY: K_secret_881
                </span>
              </div>
              <svg viewBox="0 0 220 34" style={{ width: 190, height: 34 }}>
                <PathDraw d="M 6 17 L 214 17" progress={Math.max(0.2, sendKeyProg)} stroke="#DC2626" strokeWidth={4} />
              </svg>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Wifi size={22} color="#DC2626" />
                <CharacterAvatar name="Eve" role={crackProg > 0.2 ? 'COPIED KEY!' : 'Watching'} emotion={stealProg > 0.2 ? 'happy' : 'thinking'} shirtColor="#DC2626" skinTone="#F1C27D" hairColor="#0F172A" size={88} palette={palette} />
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 136, height: 136, borderRadius: 24, backgroundColor: '#FFFFFF', border: '3px solid #111827', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Server size={44} color="#2563EB" />
              <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#111827' }}>CafePay.com</span>
            </div>
            <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 700, color: crackProg > 0.2 ? '#DC2626' : '#059669' }}>
              {crackProg > 0.2 ? 'EXPOSED' : 'NEEDS KEY'}
            </span>
          </div>
        </div>
      </div>
    </WhiteboardFrame>
  );
};
