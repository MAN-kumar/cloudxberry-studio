import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Server, Wifi } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, PacketEnvelope, PadlockGlyph, PathDraw, StatusToast, WhiteboardFrame } from '../fx';

export const HttpPlaintextLeakScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const sendProg = resolved[0]?.progress ?? 0;
  const sniffProg = resolved[1]?.progress ?? 0;
  const alterProg = resolved[2]?.progress ?? 0;
  const lossProg = resolved[3]?.progress ?? 0;

  const packetX = interpolate(Math.min(1, frame * 0.008), [0, 1], [0, 10]);

  return (
    <WhiteboardFrame
      kicker="CHAPTER 01 · PLAIN HTTP (PORT 80)"
      title="HTTP sends postcards across airport Wi-Fi"
      accentWord="postcards"
      chapterTag="01 / 08"
      statusPill={{
        text: alterProg > 0.2 ? 'ATTACK: $12 → $1,200' : 'NO ENCRYPTION',
        tone: 'danger',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Maya buys a $12 coffee on open airport Wi-Fi'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Eve reads and edits every plain-text byte in transit'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'center', minHeight: 84 }}>
          <StatusToast
            title="Wi-Fi Intercept: Plaintext Altered!"
            message="POST /pay changed from amount=$12.00 to amount=$1,200.00 before reaching CafePay."
            badge="EXPOSED"
            tone="danger"
            progress={alterProg}
            palette={palette}
            width={780}
          />
        </div>

        {/* Persistent Whiteboard Anchors: Maya | Router+Eve | CafePay */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28 }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <CharacterAvatar name="Maya" role="Phone · $12 Latte" emotion={lossProg > 0.2 ? 'shocked' : 'calm'} shirtColor="#2563EB" skinTone="#E0AC69" hairColor="#1E293B" size={146} speaking palette={palette} />
            <PadlockGlyph state="open" size={48} label="HTTP" />
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, width: '100%', justifyContent: 'space-between' }}>
              <PacketEnvelope
                label="MAYA'S PHONE →"
                bodyText="amount=$12.00&card=4242"
                state="plaintext"
                width={265}
              />
              <svg viewBox="0 0 180 40" style={{ width: 150, height: 36 }}>
                <PathDraw d="M 4 20 L 176 20" progress={Math.max(0.25, sendProg)} stroke="#EA580C" strokeWidth={4} />
                <circle cx={14 + ((frame * 3.8 + packetX) % 150)} cy="20" r="6" fill="#EA580C" />
              </svg>
              <div style={{ padding: '14px 20px', borderRadius: 16, backgroundColor: '#FFFFFF', border: '2px solid #DC2626', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                <Wifi size={28} color="#DC2626" />
                <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: '#DC2626' }}>FREE_AIRPORT_WIFI</span>
              </div>
              <svg viewBox="0 0 180 40" style={{ width: 150, height: 36 }}>
                <PathDraw d="M 4 20 L 176 20" progress={Math.max(0.25, sniffProg)} stroke={alterProg > 0.2 ? '#DC2626' : '#EA580C'} strokeWidth={4} />
                <circle cx={14 + ((frame * 3.8) % 150)} cy="20" r="6" fill={alterProg > 0.2 ? '#DC2626' : '#EA580C'} />
              </svg>
              <PacketEnvelope
                label="→ CAFEPAY"
                bodyText={alterProg > 0.2 ? 'amount=$1,200&acct=EVE' : 'amount=$12.00&card=4242'}
                state={alterProg > 0.2 ? 'tampered' : 'plaintext'}
                width={275}
              />
            </div>

            {/* Eve sits right underneath the router */}
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 22, padding: '14px 26px', borderRadius: 18, backgroundColor: '#FEF2F2', border: '2px solid #DC2626', opacity: 0.35 + sniffProg * 0.65 }}>
              <CharacterAvatar name="Eve" role="Router Sniffer" emotion={alterProg > 0.2 ? 'happy' : 'thinking'} shirtColor="#DC2626" skinTone="#F1C27D" hairColor="#0F172A" size={108} palette={palette} />
              <div style={{ fontFamily: FONTS.mono, fontSize: 15, color: '#991B1B', fontWeight: 700, lineHeight: 1.5 }}>
                {alterProg > 0.2
                  ? '✓ Read card 4242 · Edited $12 → $1,200!'
                  : '👀 Reading plain ASCII text on port 80...'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 136, height: 136, borderRadius: 24, backgroundColor: '#FFFFFF', border: '3px solid #111827', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Server size={44} color="#2563EB" />
              <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#111827' }}>CafePay.com</span>
            </div>
            <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 700, color: lossProg > 0.2 ? '#DC2626' : '#57534E' }}>
              {lossProg > 0.2 ? 'BILLED $1,200!' : 'PORT 80'}
            </span>
          </div>
        </div>
      </div>
    </WhiteboardFrame>
  );
};
