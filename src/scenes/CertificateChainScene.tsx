import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { CertStamp, CharacterAvatar, PathDraw, WhiteboardFrame } from '../fx';

export const CertificateChainScene: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const fakeProg = resolved[0]?.progress ?? 0;
  const rootProg = resolved[1]?.progress ?? 0;
  const chainProg = resolved[2]?.progress ?? 0;
  const ctProg = resolved[3]?.progress ?? 0;

  return (
    <WhiteboardFrame
      kicker="CHAPTER 05 · X.509 CERTIFICATES & TRUST CHAIN"
      title="Who vouches for CafePay's identity?"
      accentWord="vouches"
      chapterTag="05 / 08"
      statusPill={{
        text: chainProg > 0.2 ? 'CHAIN VERIFIED' : 'CHECKING SIGNATURE',
        tone: chainProg > 0.2 ? 'success' : 'accent',
      }}
      palette={palette}
      beatLabel={activeBeat?.cue.label ?? 'Eve tries presenting a forged self-signed certificate'}
      beatSublabel={activeBeat?.cue.sublabel ?? 'OS Trust Store + Root→Intermediate→Leaf + CT Logs block fakes'}
    >
      <div style={{ width: '100%', maxWidth: 1520, display: 'flex', flexDirection: 'column', gap: 26 }}>
        {/* Valid 3-Tier Chain of Trust */}
        <div style={{ padding: '24px 30px', borderRadius: 22, backgroundColor: '#FFFFFF', border: '2px solid #059669', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ opacity: 0.3 + rootProg * 0.7 }}>
            <CertStamp tier="ROOT CA (OFFLINE)" domain="Global Root Trust" issuer="Pre-installed in OS" status="valid" sctNote="Trust Anchor" width={295} />
          </div>
          <svg viewBox="0 0 80 34" style={{ width: 66, height: 34 }}>
            <PathDraw d="M 4 17 L 76 17" progress={Math.max(0.25, chainProg)} stroke="#059669" strokeWidth={4} />
          </svg>
          <div style={{ opacity: 0.3 + chainProg * 0.7 }}>
            <CertStamp tier="INTERMEDIATE CA" domain="Web TLS Issuer" issuer="Signed by Root CA" status="valid" sctNote="Isolates Root key" width={295} />
          </div>
          <svg viewBox="0 0 80 34" style={{ width: 66, height: 34 }}>
            <PathDraw d="M 4 17 L 76 17" progress={Math.max(0.25, chainProg)} stroke="#059669" strokeWidth={4} />
          </svg>
          <div style={{ opacity: 0.3 + chainProg * 0.7 }}>
            <CertStamp tier="LEAF X.509 CERT" domain="cafepay.com" issuer="Signed by Intermediate" status="valid" sctNote={ctProg > 0.2 ? '✓ CT Log SCT Present' : 'Checking CT log...'} width={305} />
          </div>
        </div>

        {/* Rejected Fake Self-Signed Certificate from Eve */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 28, padding: '20px 30px', borderRadius: 22, backgroundColor: '#FEF2F2', border: '2px solid #DC2626', opacity: 0.35 + fakeProg * 0.65 }}>
          <CharacterAvatar name="Eve" role="Forged Cert" emotion={chainProg > 0.2 ? 'stressed' : 'happy'} shirtColor="#DC2626" skinTone="#F1C27D" hairColor="#0F172A" size={108} palette={palette} />
          <CertStamp tier="SELF-SIGNED FAKE" domain="cafepay.com" issuer="Eve (Untrusted!)" status="forged" sctNote="✕ Not in Root Store · Missing SCT" width={340} />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span style={{ fontFamily: FONTS.mono, fontSize: 16, fontWeight: 800, color: '#991B1B' }}>
              BROWSER BLOCK: ERR_CERT_AUTHORITY_INVALID
            </span>
            <span style={{ fontSize: 16, color: '#57534E' }}>
              Eve cannot forge a CA signature or hide a fake issuance from public Certificate Transparency logs.
            </span>
          </div>
          <CharacterAvatar name="Maya" role="Protected" emotion="happy" shirtColor="#2563EB" skinTone="#E0AC69" hairColor="#1E293B" size={108} palette={palette} />
        </div>
      </div>
    </WhiteboardFrame>
  );
};
