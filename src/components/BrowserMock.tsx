import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BrowserMockProps } from '../types/blueprint';
import { THEME } from '../styles/theme';

export interface BrowserMockComponentProps extends BrowserMockProps {
  delayFrames?: number;
}

const BANNER_STYLES = {
  info: {
    bg: THEME.colors.accentPurpleSoft,
    border: THEME.colors.accentPurpleBorder,
    fg: THEME.colors.accentPurple,
  },
  success: {
    bg: THEME.colors.greenSoft,
    border: THEME.colors.greenBorder,
    fg: '#047857',
  },
  error: {
    bg: THEME.colors.redSoft,
    border: THEME.colors.redBorder,
    fg: '#B91C1C',
  },
} as const;

const BUTTON_STYLES = {
  idle: { bg: THEME.colors.inkPrimary, fg: '#FFFFFF' },
  loading: { bg: THEME.colors.accentPurple, fg: '#FFFFFF' },
  success: { bg: THEME.colors.green, fg: '#FFFFFF' },
  error: { bg: THEME.colors.red, fg: '#FFFFFF' },
} as const;

export const BrowserMock: React.FC<BrowserMockComponentProps> = ({
  url,
  device,
  headline,
  price,
  oldPrice,
  buttonText,
  buttonState = 'idle',
  bannerText,
  bannerTone = 'info',
  items = [],
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);

  const enter = spring({
    frame: localFrame,
    fps,
    config: THEME.spring.snappy,
  });

  const bannerEnter = spring({
    frame: localFrame - 14,
    fps,
    config: THEME.spring.smooth,
  });

  const isMobile = device === 'mobile';
  const btnTone = BUTTON_STYLES[buttonState];
  const bannerStyle = BANNER_STYLES[bannerTone];
  const spinnerDeg = (localFrame * 10) % 360;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        height: '100%',
        opacity: interpolate(enter, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(enter, [0, 1], [24, 0])}px)`,
        fontFamily: THEME.fonts.sans,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          width: isMobile ? 390 : '100%',
          height: '100%',
          backgroundColor: '#FFFFFF',
          borderRadius: isMobile ? 34 : THEME.radii.lg,
          border: isMobile
            ? `6px solid ${THEME.colors.inkPrimary}`
            : `1.5px solid ${THEME.colors.borderMedium}`,
          boxShadow: THEME.shadows.card,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: isMobile ? '14px 18px' : '14px 20px',
            backgroundColor: THEME.colors.canvasSubtle,
            borderBottom: `1px solid ${THEME.colors.borderLight}`,
          }}
        >
          {!isMobile ? (
            <div style={{ display: 'flex', gap: 7 }}>
              <div style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: '#CBD5E1' }} />
              <div style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: '#CBD5E1' }} />
              <div style={{ width: 10, height: 10, borderRadius: 999, backgroundColor: '#CBD5E1' }} />
            </div>
          ) : null}
          <div
            style={{
              flex: 1,
              padding: '7px 14px',
              backgroundColor: '#FFFFFF',
              borderRadius: THEME.radii.pill,
              border: `1px solid ${THEME.colors.borderLight}`,
              fontFamily: THEME.fonts.mono,
              fontSize: 13,
              color: THEME.colors.inkSecondary,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {url}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            justifyContent: 'space-between',
            padding: isMobile ? '24px 22px' : '30px 32px',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                width: '100%',
                height: items.length > 0 ? 74 : 118,
                borderRadius: THEME.radii.md,
                background: 'linear-gradient(135deg, #F3E8FF 0%, #EEF2FF 100%)',
                border: `1px solid ${THEME.colors.accentPurpleBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: THEME.fonts.mono,
                  fontSize: 15,
                  fontWeight: 700,
                  color: THEME.colors.accentPurple,
                }}
              >
                STOREFRONT PREVIEW
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span
                style={{
                  fontSize: isMobile ? 24 : 28,
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: THEME.colors.inkPrimary,
                }}
              >
                {headline}
              </span>

              {price ? (
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: THEME.fonts.mono,
                      fontSize: 32,
                      fontWeight: 800,
                      color: THEME.colors.inkPrimary,
                    }}
                  >
                    {price}
                  </span>
                  {oldPrice ? (
                    <span
                      style={{
                        fontFamily: THEME.fonts.mono,
                        fontSize: 16,
                        fontWeight: 600,
                        color: THEME.colors.inkMuted,
                      }}
                    >
                      {oldPrice}
                    </span>
                  ) : null}
                </div>
              ) : null}
            </div>

            {items.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: THEME.radii.sm,
                      backgroundColor: THEME.colors.canvasSubtle,
                      border: `1px solid ${THEME.colors.borderLight}`,
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span style={{ fontSize: 15, fontWeight: 700, color: THEME.colors.inkPrimary }}>
                        {item.name}
                      </span>
                      <span
                        style={{
                          fontFamily: THEME.fonts.mono,
                          fontSize: 12,
                          color: THEME.colors.inkMuted,
                        }}
                      >
                        {item.meta}
                      </span>
                    </div>
                    {item.badge ? (
                      <span
                        style={{
                          fontFamily: THEME.fonts.mono,
                          fontSize: 12,
                          fontWeight: 700,
                          color: THEME.colors.accentPurple,
                          backgroundColor: THEME.colors.accentPurpleSoft,
                          padding: '4px 10px',
                          borderRadius: THEME.radii.pill,
                        }}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {buttonText ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: '15px 20px',
                  borderRadius: THEME.radii.sm,
                  backgroundColor: btnTone.bg,
                  color: btnTone.fg,
                  fontSize: 17,
                  fontWeight: 700,
                }}
              >
                {buttonState === 'loading' ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    style={{ transform: `rotate(${spinnerDeg}deg)` }}
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="3"
                      strokeDasharray="40 20"
                    />
                  </svg>
                ) : null}
                <span>{buttonText}</span>
              </div>
            ) : null}

            {bannerText ? (
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: THEME.radii.sm,
                  backgroundColor: bannerStyle.bg,
                  border: `1px solid ${bannerStyle.border}`,
                  color: bannerStyle.fg,
                  fontSize: 14,
                  fontWeight: 700,
                  lineHeight: 1.35,
                  opacity: interpolate(bannerEnter, [0, 1], [0, 1]),
                  transform: `translateY(${interpolate(bannerEnter, [0, 1], [8, 0])}px)`,
                }}
              >
                {bannerText}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
