import React from 'react';
import { useCurrentFrame } from 'remotion';
import { MoodPalette } from '../types/episode';
import { FONTS } from '../engine/palettes';

export type CharacterEmotion = 'calm' | 'thinking' | 'stressed' | 'shocked' | 'happy';

export interface CharacterAvatarProps {
  name: string;
  role?: string;
  emotion?: CharacterEmotion;
  shirtColor?: string;
  skinTone?: string;
  hairColor?: string;
  size?: number;
  speaking?: boolean;
  palette: MoodPalette;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  name,
  role,
  emotion = 'calm',
  shirtColor,
  skinTone = '#F1C27D',
  hairColor = '#1E293B',
  size = 180,
  speaking = false,
  palette,
}) => {
  const frame = useCurrentFrame();
  const breathY = Math.sin(frame * 0.08) * 2.2;
  const talkPhase = speaking ? Math.abs(Math.sin(frame * 0.45)) : 0;
  const shakeX = emotion === 'stressed' ? Math.sin(frame * 0.9) * 2.5 : 0;

  const ringColor =
    emotion === 'stressed' || emotion === 'shocked'
      ? palette.danger
      : emotion === 'happy'
        ? palette.success
        : emotion === 'thinking'
          ? palette.secondary
          : palette.accent;

  const torsoColor = shirtColor ?? palette.accent;

  const renderMouth = (): React.ReactNode => {
    if (speaking && talkPhase > 0.35) {
      return <ellipse cx="80" cy="84" rx="7" ry={3 + talkPhase * 4.5} fill="#0F172A" />;
    }
    if (emotion === 'happy') {
      return <path d="M 68 81 Q 80 92 92 81" fill="none" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />;
    }
    if (emotion === 'stressed') {
      return <path d="M 69 87 Q 80 79 91 87" fill="none" stroke="#0F172A" strokeWidth="3.2" strokeLinecap="round" />;
    }
    if (emotion === 'shocked') {
      return <circle cx="80" cy="85" r="6" fill="#0F172A" />;
    }
    if (emotion === 'thinking') {
      return <line x1="72" y1="84" x2="88" y2="82" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />;
    }
    return <path d="M 71 83 Q 80 87 89 83" fill="none" stroke="#0F172A" strokeWidth="3" strokeLinecap="round" />;
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        transform: `translate3d(${shakeX.toFixed(1)}px, ${breathY.toFixed(1)}px, 0)`,
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          backgroundColor: palette.surface,
          border: `3.5px solid ${ringColor}`,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg viewBox="0 0 160 160" style={{ width: '100%', height: '100%' }}>
          {/* Shoulders / torso */}
          <path d="M 28 160 C 32 118 52 108 80 108 C 108 108 128 118 132 160 Z" fill={torsoColor} />
          {/* Neck */}
          <rect x="70" y="94" width="20" height="20" rx="8" fill={skinTone} />
          {/* Head */}
          <circle cx="80" cy="68" r="32" fill={skinTone} />
          {/* Hair cap */}
          <path d="M 48 64 C 48 40 62 32 80 32 C 98 32 112 42 112 64 C 102 52 90 49 80 49 C 68 49 58 53 48 64 Z" fill={hairColor} />
          {/* Eyes */}
          <circle cx="68" cy="68" r={emotion === 'shocked' ? 4.4 : 3.4} fill="#0F172A" />
          <circle cx="92" cy="68" r={emotion === 'shocked' ? 4.4 : 3.4} fill="#0F172A" />
          {/* Brows for stressed / thinking */}
          {emotion === 'stressed' ? (
            <>
              <line x1="61" y1="58" x2="73" y2="62" stroke={hairColor} strokeWidth="3" strokeLinecap="round" />
              <line x1="99" y1="58" x2="87" y2="62" stroke={hairColor} strokeWidth="3" strokeLinecap="round" />
            </>
          ) : null}
          {emotion === 'thinking' ? (
            <line x1="86" y1="58" x2="98" y2="56" stroke={hairColor} strokeWidth="3" strokeLinecap="round" />
          ) : null}
          {renderMouth()}
        </svg>
      </div>

      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 22,
            fontWeight: 800,
            color: palette.ink,
          }}
        >
          {name}
        </span>
        {role ? (
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 14,
              fontWeight: 600,
              color: palette.muted,
            }}
          >
            {role}
          </span>
        ) : null}
      </div>
    </div>
  );
};
