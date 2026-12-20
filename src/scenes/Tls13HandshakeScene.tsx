import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Server, ShieldCheck } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, PathDraw, WhiteboardFrame } from '../fx';

export const Tls13HandshakeScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const f1Prog = resolved[0]?.progress ?? 0;
  const f2Prog = resolved[1]?.progress ?? 0;
  const appProg = resolved[2]?.progress ?? 0;
  const hstsProg = resolved[3]?.progress ?? 0;

  return (
    <WhiteboardFrame
      kicker="CHAPTER 07 · TLS 1.3 (RFC 8446) & HSTS"
      title="The complete handshake in one round trip"
      accentWord="one"
      chapterTag="07 / 08"
      statusPill={{
        text: hstsProg > 0.2 ? '1-RTT + HSTS PRELOAD' : 'TLS 1.3 HANDSHAKE',
        tone: 'success',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'ClientHello sends ephemeral X25519 key_share upfront'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'HSTS Preload blocks plain-HTTP SSL stripping on visit #1'}
    >
      <div style={{ width: '100%', maxWidth: 1500, display: 'flex', flexDirection: 'column', gap: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 30 }}>
          <CharacterAvatar name="Maya" role="Browser" emotion="happy" shirtColor="#2563EB" skinTone="#E0AC69" hairColor="#1E293B" size={142} palette={palette} />

          <svg viewBox="0 0 920 290" style={{ flex: 1, height: 290 }}>
            {/* Lifelines */}
            <line x1="60" y1="20" x2="60" y2="270" stroke="#2563EB" strokeWidth="3" strokeDasharray="6 6" />
            <line x1="860" y1="20" x2="860" y2="270" stroke="#059669" strokeWidth="3" strokeDasharray="6 6" />

            {/* Flight 1 */}
            <PathDraw d="M 60 66 L 856 66" progress={Math.max(0.25, f1Prog)} stroke="#2563EB" strokeWidth={5} />
            <text x="460" y="52" textAnchor="middle" fontFamily={FONTS.mono} fontSize="16" fontWeight="800" fill="#1E40AF">
              1. ClientHello + key_share (X25519) + AES-GCM Suites
            </text>

            {/* Flight 2 */}
            <PathDraw d="M 856 142 L 60 142" progress={Math.max(0.15, f2Prog)} stroke="#059669" strokeWidth={5} />
            <text x="460" y="128" textAnchor="middle" fontFamily={FONTS.mono} fontSize="16" fontWeight="800" fill="#065F46">
              2. ServerHello + key_share + {`{Certificate · Verify · Finished}`}
            </text>

            {/* Round trip marker */}
            <rect x="330" y="162" width="260" height="32" rx="16" fill="#ECFDF5" stroke="#059669" strokeWidth="2" opacity={0.25 + f2Prog * 0.75} />
            <text x="460" y="183" textAnchor="middle" fontFamily={FONTS.mono} fontSize="13" fontWeight="800" fill="#065F46">
              1-RTT COMPLETE · KEYS LIVE
            </text>

            {/* Encrypted application data */}
            <PathDraw d="M 60 236 L 856 236" progress={Math.max(0.15, appProg)} stroke="#059669" strokeWidth={6} />
            <circle cx={72 + ((frame * 5) % 776)} cy="236" r="8" fill="#059669" opacity={appProg} />
            <text x="460" y="220" textAnchor="middle" fontFamily={FONTS.mono} fontSize="16" fontWeight="800" fill="#059669">
              🔒 Encrypted App Data: POST /pay $12.00 (AEAD)
            </text>
          </svg>

          <div style={{ width: 132, height: 132, borderRadius: 24, backgroundColor: '#FFFFFF', border: '3px solid #059669', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Server size={40} color="#059669" />
            <span style={{ fontFamily: FONTS.mono, fontSize: 12.5, fontWeight: 800, color: '#111827' }}>CafePay.com</span>
          </div>
        </div>

        {/* HSTS Preload bar stopping SSL stripping */}
        <div style={{ padding: '18px 26px', borderRadius: 16, backgroundColor: '#EFF6FF', border: '2px solid #2563EB', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: 0.35 + hstsProg * 0.65 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <ShieldCheck size={26} color="#2563EB" />
            <span style={{ fontFamily: FONTS.mono, fontSize: 15, fontWeight: 800, color: '#1E3A8A' }}>
              Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
            </span>
          </div>
          <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#059669' }}>
            NO HTTP FALLBACK
          </span>
        </div>
      </div>
    </WhiteboardFrame>
  );
};
