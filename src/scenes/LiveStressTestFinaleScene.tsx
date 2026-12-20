import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CheckCircle2, ShieldCheck, Server } from 'lucide-react';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CharacterAvatar, PadlockGlyph, PathDraw, WhiteboardFrame } from '../fx';

const ATTACKS = [
  { id: 'sniff', name: '1. Wi-Fi Sniffing', defense: 'ECDHE + AES-GCM', result: 'Sees random noise only' },
  { id: 'tamper', name: '2. 1-Bit Tampering', defense: '128-bit GCM Tag', result: 'Packet dropped instantly' },
  { id: 'fake', name: '3. Fake CafePay Server', defense: 'X.509 Chain + CT + HSTS', result: 'Blocked before sending $12' },
];

export const LiveStressTestFinaleScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const a1 = resolved[0]?.progress ?? 0;
  const a2 = resolved[1]?.progress ?? 0;
  const a3 = resolved[2]?.progress ?? 0;
  const okProg = resolved[3]?.progress ?? 0;

  return (
    <WhiteboardFrame
      kicker="CHAPTER 08 · LIVE 3-ATTACK STRESS TEST"
      title="Three live attacks, zero cracked packets"
      accentWord="zero"
      chapterTag="08 / 08"
      statusPill={{
        text: okProg > 0.2 ? 'COFFEE PAID: $12.00 ✓' : 'ALL 3 ATTACKS LIVE',
        tone: okProg > 0.2 ? 'success' : 'accent',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Launching sniffing, tampering, and fake-server attacks together'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'Every TLS 1.3 layer fires in real time on the same board'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 22 }}>
        {/* Top Live Secure Tunnel */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 28px', borderRadius: 20, backgroundColor: '#ECFDF5', border: '2.5px solid #059669' }}>
          <CharacterAvatar name="Maya" role="$12 Latte Paid!" emotion="happy" shirtColor="#2563EB" skinTone="#E0AC69" hairColor="#1E293B" size={114} palette={palette} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: '0 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <PadlockGlyph state="verified" size={44} />
              <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: '#065F46' }}>
                HTTPS · TLS 1.3 · 1-RTT · ECDHE · AES-128-GCM · HSTS
              </span>
            </div>
            <svg viewBox="0 0 640 30" style={{ width: '100%', height: 28 }}>
              <PathDraw d="M 8 15 L 632 15" progress={1} stroke="#059669" strokeWidth={5} />
              <circle cx={20 + ((frame * 5.2) % 600)} cy="15" r="7" fill="#059669" />
            </svg>
          </div>
          <div style={{ width: 118, height: 118, borderRadius: 22, backgroundColor: '#FFFFFF', border: '3px solid #059669', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
            <Server size={36} color="#059669" />
            <span style={{ fontFamily: FONTS.mono, fontSize: 12, fontWeight: 800, color: '#111827' }}>CafePay.com</span>
          </div>
        </div>

        {/* 3 Simultaneous Attacks Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 20 }}>
          {ATTACKS.map((atk, idx) => {
            const p = idx === 0 ? a1 : idx === 1 ? a2 : a3;
            return (
              <div
                key={atk.id}
                style={{
                  padding: '22px',
                  borderRadius: 18,
                  backgroundColor: '#FFFFFF',
                  border: `2.5px solid ${p > 0.2 ? '#059669' : '#DC2626'}`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  opacity: 0.35 + p * 0.65,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: FONTS.mono, fontSize: 13, fontWeight: 800, color: '#DC2626' }}>
                    {atk.name}
                  </span>
                  <ShieldCheck size={20} color="#059669" />
                </div>
                <div style={{ fontSize: 21, fontWeight: 800, color: '#111827' }}>
                  {atk.defense}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONTS.mono, fontSize: 13, fontWeight: 700, color: '#059669' }}>
                  <CheckCircle2 size={16} color="#059669" />
                  <span>BLOCKED: {atk.result}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Frustrated Eve */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '14px 24px', borderRadius: 16, backgroundColor: '#FEF2F2', border: '2px solid #DC2626' }}>
          <CharacterAvatar name="Eve" role="0 / 3 Succeeded" emotion="stressed" shirtColor="#DC2626" skinTone="#F1C27D" hairColor="#0F172A" size={90} palette={palette} />
          <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: '#991B1B' }}>
            Total stolen: $0.00 · Past traffic decrypted: 0 bytes · Fake certs accepted: 0
          </span>
        </div>
      </div>
    </WhiteboardFrame>
  );
};
