import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { THEME } from '../styles/theme';

export interface HeaderPillProps {
  title: string;
  accentWord: string;
  chapterIndex: number;
  chapterTotal: number;
  chapterLabel: string;
  subtitle?: string;
  isHero?: boolean;
}

const renderAccentedTitle = (title: string, accentWord: string): React.ReactNode => {
  if (!accentWord.trim()) {
    return title;
  }
  const escaped = accentWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = title.split(regex);

  return parts.map((part, idx) => {
    const isMatch = part.toLowerCase() === accentWord.toLowerCase();
    if (!isMatch) {
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    }
    return (
      <span
        key={idx}
        style={{
          color: THEME.colors.accentPurple,
          position: 'relative',
          display: 'inline-block',
        }}
      >
        {part}
      </span>
    );
  });
};

export const HeaderPill: React.FC<HeaderPillProps> = ({
  title,
  accentWord,
  chapterIndex,
  chapterTotal,
  chapterLabel,
  subtitle,
  isHero = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleEnter = spring({
    frame,
    fps,
    config: THEME.spring.snappy,
  });

  const pillEnter = spring({
    frame: frame - 4,
    fps,
    config: THEME.spring.smooth,
  });

  const titleY = interpolate(titleEnter, [0, 1], [18, 0]);
  const titleOpacity = interpolate(titleEnter, [0, 1], [0, 1]);
  const pillY = interpolate(pillEnter, [0, 1], [-12, 0]);
  const pillOpacity = interpolate(pillEnter, [0, 1], [0, 1]);

  const maxDots = Math.min(Math.max(chapterTotal, 1), 10);
  const filledDots = Math.max(
    1,
    Math.round((Math.min(chapterIndex, chapterTotal) / Math.max(chapterTotal, 1)) * maxDots),
  );

  return (
    <div
      style={{
        display: 'flex',
        alignItems: isHero ? 'flex-start' : 'center',
        justifyContent: 'space-between',
        width: '100%',
        minHeight: isHero ? 124 : THEME.layout.headerHeight,
        fontFamily: THEME.fonts.sans,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          maxWidth: '72%',
          opacity: titleOpacity,
          transform: `translateY(${titleY}px)`,
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: isHero ? 64 : 46,
            lineHeight: 1.08,
            fontWeight: 800,
            letterSpacing: '-0.035em',
            color: THEME.colors.inkPrimary,
          }}
        >
          {renderAccentedTitle(title, accentWord)}
        </h1>
        {subtitle ? (
          <p
            style={{
              margin: 0,
              fontSize: isHero ? 24 : 20,
              lineHeight: 1.35,
              fontWeight: 500,
              color: THEME.colors.inkSecondary,
            }}
          >
            {subtitle}
          </p>
        ) : null}
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '12px 20px',
          backgroundColor: THEME.colors.canvasSubtle,
          border: `1.5px solid ${THEME.colors.borderLight}`,
          borderRadius: THEME.radii.pill,
          boxShadow: THEME.shadows.pill,
          opacity: pillOpacity,
          transform: `translateY(${pillY}px)`,
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontSize: 17,
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: THEME.colors.inkPrimary,
            whiteSpace: 'nowrap',
          }}
        >
          {chapterLabel}
        </span>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
          }}
        >
          {Array.from({ length: maxDots }).map((_, dotIdx) => {
            const isActive = dotIdx < filledDots;
            const isCurrent = dotIdx === filledDots - 1;
            return (
              <div
                key={dotIdx}
                style={{
                  width: isCurrent ? 18 : 8,
                  height: 8,
                  borderRadius: THEME.radii.pill,
                  backgroundColor: isActive
                    ? THEME.colors.accentPurple
                    : THEME.colors.borderMedium,
                  opacity: isActive ? (isCurrent ? 1 : 0.45) : 0.5,
                }}
              />
            );
          })}
        </div>
        <span
          style={{
            fontFamily: THEME.fonts.mono,
            fontSize: 14,
            fontWeight: 600,
            color: THEME.colors.inkMuted,
          }}
        >
          {String(chapterIndex).padStart(2, '0')}/{String(chapterTotal).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
};
