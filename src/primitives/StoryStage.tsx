import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { MoodPalette, ProceduralBackdrop, SceneSpecV2, StoryStagePayload } from '../types/episode';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { renderAccentText } from '../engine/AccentText';

export interface StoryStageProps {
  scene: SceneSpecV2;
  data: StoryStagePayload;
  palette: MoodPalette;
}

const resolveImageSrc = (src: string): string => {
  if (/^https?:\/\//i.test(src)) {
    return src;
  }
  return staticFile(src.replace(/^\/+/, '').replace(/^public\//, ''));
};

const ProceduralSceneArt: React.FC<{
  backdrop: ProceduralBackdrop;
  palette: MoodPalette;
  frame: number;
  activeBeatIdx: number;
}> = ({ backdrop, palette, frame, activeBeatIdx }) => {
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.08);
  const driftX = Math.sin(frame * 0.012) * 18;

  switch (backdrop) {
    case 'dark_aisle':
      return (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
          <rect width="1920" height="1080" fill="#070A10" />
          <polygon points="0,0 740,420 740,660 0,1080" fill="#101724" />
          <polygon points="1920,0 1180,420 1180,660 1920,1080" fill="#101724" />
          <polygon points="0,1080 740,660 1180,660 1920,1080" fill="#0C111B" />
          {[0, 1, 2, 3].map((i) => {
            const t = i / 4;
            const lx = 110 + t * 540;
            const lyTop = 140 + t * 255;
            const lyBot = 920 - t * 240;
            const rx = 1810 - t * 540;
            return (
              <g key={i} stroke="#1F2C44" strokeWidth={2.5} opacity={0.85 - t * 0.3}>
                <line x1={lx} y1={lyTop} x2={lx} y2={lyBot} />
                <line x1={rx} y1={lyTop} x2={rx} y2={lyBot} />
              </g>
            );
          })}
          <rect
            x="905"
            y="435"
            width="110"
            height="34"
            rx="6"
            fill={activeBeatIdx >= 1 ? '#7F1D1D' : '#1E293B'}
            stroke={activeBeatIdx >= 1 ? '#EF4444' : '#334155'}
            strokeWidth={2}
          />
          <text
            x="960"
            y="458"
            textAnchor="middle"
            fontFamily={FONTS.mono}
            fontSize="18"
            fontWeight="800"
            fill={activeBeatIdx >= 1 ? '#FCA5A5' : '#64748B'}
            opacity={0.7 + pulse * 0.3}
          >
            LOCKED
          </text>
          {[220, 440, 620].map((yPos, idx) => {
            const w = 520 - idx * 140;
            const isOut = activeBeatIdx >= 2 && idx !== 2;
            return (
              <rect
                key={idx}
                x={960 - w / 2}
                y={yPos}
                width={w}
                height={10}
                rx={5}
                fill={isOut ? '#1E293B' : palette.accent}
                opacity={isOut ? 0.25 : 0.35 + pulse * 0.35}
              />
            );
          })}
        </svg>
      );

    case 'rain_window':
      return (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
          <defs>
            <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#09111E" />
              <stop offset="100%" stopColor="#142238" />
            </linearGradient>
          </defs>
          <rect width="1920" height="1080" fill="url(#nightSky)" />
          <g transform={`translate(${driftX.toFixed(1)}, 0)`} fill="#0B1320">
            <rect x="60" y="610" width="150" height="470" />
            <rect x="240" y="520" width="190" height="560" />
            <rect x="470" y="650" width="140" height="430" />
            <rect x="660" y="480" width="210" height="600" />
            <rect x="920" y="580" width="180" height="500" />
            <rect x="1150" y="500" width="230" height="580" />
            <rect x="1420" y="620" width="170" height="460" />
            <rect x="1630" y="540" width="220" height="540" />
          </g>
          {[
            [290, 580], [340, 640], [720, 540], [790, 610], [1220, 560], [1290, 650], [1710, 600],
          ].map(([wx, wy], i) => (
            <rect
              key={i}
              x={wx + driftX}
              y={wy}
              width={22}
              height={32}
              rx={3}
              fill={i === activeBeatIdx % 7 ? palette.accent : '#FDE68A'}
              opacity={0.32 + 0.25 * Math.sin(frame * 0.03 + i)}
            />
          ))}
          <rect x="0" y="0" width="1920" height="1080" fill="none" stroke="#0B0F17" strokeWidth="48" />
          <line x1="960" y1="0" x2="960" y2="1080" stroke="#0B0F17" strokeWidth="18" opacity="0.7" />
          <line x1="0" y1="540" x2="1920" y2="540" stroke="#0B0F17" strokeWidth="16" opacity="0.6" />
        </svg>
      );

    case 'night_rooftop':
      return (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
          <rect width="1920" height="1080" fill="#070B14" />
          <circle cx="1520" cy="210" r="68" fill="#E2E8F0" opacity="0.16" />
          <rect x="0" y="760" width="1920" height="320" fill="#0D1422" />
          <rect x="1280" y="420" width="120" height="340" fill="#111A2C" />
          <line x1="1340" y1="360" x2="1340" y2="420" stroke="#334155" strokeWidth="4" />
          <circle cx="1340" cy="355" r={8 + pulse * 6} fill={palette.accent} opacity={0.35 + pulse * 0.65} />
          <circle cx="1340" cy="355" r={28 + pulse * 22} fill={palette.accent} opacity={0.14 * pulse} />
        </svg>
      );

    case 'warm_desk':
      return (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
          <rect width="1920" height="1080" fill={palette.canvas} />
          <circle cx="960" cy="420" r="460" fill={palette.accent} opacity="0.08" />
          <rect x="180" y="790" width="1560" height="18" rx="9" fill={palette.surfaceBorder} />
          <rect x="660" y="680" width="600" height="110" rx="12" fill={palette.surface} stroke={palette.surfaceBorder} strokeWidth="2" />
          <line x1="960" y1="680" x2="960" y2="790" stroke={palette.surfaceBorder} strokeWidth="2" />
        </svg>
      );

    case 'neural_waves':
      return (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
          <rect width="1920" height="1080" fill={palette.canvas} />
          {[0, 1, 2, 3].map((band) => {
            const yOffset = 340 + band * 120;
            const amp = 34 + band * 14;
            const pts: string[] = [];
            for (let x = 0; x <= 1920; x += 48) {
              const y = yOffset + Math.sin(x * 0.005 + frame * 0.04 + band * 1.3) * amp;
              pts.push(`${x},${y.toFixed(1)}`);
            }
            return (
              <polyline
                key={band}
                points={pts.join(' ')}
                fill="none"
                stroke={band % 2 === 0 ? palette.accent : palette.secondary}
                strokeWidth={3}
                opacity={0.22 + (band === activeBeatIdx % 4 ? 0.35 : 0)}
              />
            );
          })}
        </svg>
      );

    case 'horizon_minimal':
    default:
      return (
        <svg viewBox="0 0 1920 1080" style={{ width: '100%', height: '100%' }}>
          <rect width="1920" height="1080" fill={palette.canvas} />
          <circle cx="960" cy="640" r="320" fill={palette.accent} opacity="0.1" />
          <line x1="0" y1="680" x2="1920" y2="680" stroke={palette.surfaceBorder} strokeWidth="2" />
        </svg>
      );
  }
};

export const StoryStage: React.FC<StoryStageProps> = ({ scene, data, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedBeats = resolveSceneBeats(
    data.beats,
    scene.words,
    scene.durationInSeconds,
    fps,
    frame,
  );
  const activeBeat = getActiveBeat(resolvedBeats);
  const activeBeatIdx = activeBeat ? resolvedBeats.findIndex((b) => b.id === activeBeat.id) : 0;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {data.imageSrc ? (
        <Img
          src={resolveImageSrc(data.imageSrc)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <ProceduralSceneArt
          backdrop={data.backdrop}
          palette={palette}
          frame={frame}
          activeBeatIdx={Math.max(0, activeBeatIdx)}
        />
      )}

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: palette.isDark
            ? 'linear-gradient(180deg, rgba(7,10,16,0.72) 0%, rgba(7,10,16,0.18) 45%, rgba(7,10,16,0.82) 100%)'
            : 'linear-gradient(180deg, rgba(255,255,255,0.65) 0%, transparent 45%, rgba(255,255,255,0.75) 100%)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 80,
          right: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {data.locationTag ? (
            <span
              style={{
                fontFamily: FONTS.mono,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: palette.accent,
              }}
            >
              {data.locationTag}
            </span>
          ) : null}
          {data.headline ? (
            <h2
              style={{
                margin: 0,
                fontFamily: FONTS.sans,
                fontSize: 48,
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: palette.ink,
              }}
            >
              {renderAccentText(data.headline, data.accentWord, palette.accent)}
            </h2>
          ) : null}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {resolvedBeats.map((b, idx) => (
            <div
              key={b.id}
              style={{
                width: idx === activeBeatIdx ? 26 : 9,
                height: 9,
                borderRadius: 99,
                backgroundColor: b.isActive ? palette.accent : palette.surfaceBorder,
                opacity: idx === activeBeatIdx ? 1 : 0.55,
              }}
            />
          ))}
        </div>
      </div>

      {activeBeat && (activeBeat.cue.label || activeBeat.cue.sublabel) ? (
        <div
          style={{
            position: 'absolute',
            left: 80,
            right: 80,
            bottom: 126,
            display: 'flex',
            justifyContent: 'center',
            opacity: interpolate(activeBeat.progress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(activeBeat.progress, [0, 1], [20, 0])}px)`,
          }}
        >
          <div
            style={{
              maxWidth: 1120,
              padding: '24px 36px',
              borderRadius: 20,
              backgroundColor: palette.isDark
                ? 'rgba(15, 23, 42, 0.84)'
                : 'rgba(255, 255, 255, 0.92)',
              border: `1.5px solid ${
                activeBeat.cue.status === 'danger'
                  ? palette.danger
                  : activeBeat.cue.status === 'success'
                    ? palette.success
                    : palette.surfaceBorder
              }`,
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              textAlign: 'center',
            }}
          >
            {activeBeat.cue.label ? (
              <span
                style={{
                  fontFamily: FONTS.sans,
                  fontSize: 34,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color:
                    activeBeat.cue.status === 'danger'
                      ? palette.danger
                      : activeBeat.cue.status === 'accent'
                        ? palette.accent
                        : palette.ink,
                }}
              >
                {activeBeat.cue.label}
              </span>
            ) : null}
            {activeBeat.cue.sublabel ? (
              <span
                style={{
                  fontFamily: FONTS.mono,
                  fontSize: 19,
                  fontWeight: 500,
                  color: palette.muted,
                }}
              >
                {activeBeat.cue.sublabel}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
};
