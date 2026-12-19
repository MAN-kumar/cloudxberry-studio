import { MoodPalette, VisualMode } from '../types/episode';

export const MODE_PALETTES: Record<VisualMode, MoodPalette> = {
  living_canvas: {
    canvas: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceBorder: '#E2E8F0',
    ink: '#0F172A',
    muted: '#64748B',
    accent: '#7C3AED',
    secondary: '#0EA5E9',
    danger: '#EF4444',
    success: '#10B981',
    isDark: false,
    vignette: 0,
  },
  cinematic_story: {
    canvas: '#090C12',
    surface: '#131926',
    surfaceBorder: '#263248',
    ink: '#F1F5F9',
    muted: '#94A3B8',
    accent: '#F59E0B',
    secondary: '#38BDF8',
    danger: '#EF4444',
    success: '#34D399',
    isDark: true,
    vignette: 0.55,
  },
  sleep_lecture: {
    canvas: '#0B0F17',
    surface: '#141B29',
    surfaceBorder: '#243047',
    ink: '#E2E8F0',
    muted: '#8B9BB4',
    accent: '#93C5FD',
    secondary: '#C4B5FD',
    danger: '#FCA5A5',
    success: '#86EFAC',
    isDark: true,
    vignette: 0.45,
  },
  editorial_hybrid: {
    canvas: '#FAF7F2',
    surface: '#FFFFFF',
    surfaceBorder: '#E7E0D6',
    ink: '#1C1917',
    muted: '#78716C',
    accent: '#E11D48',
    secondary: '#4F46E5',
    danger: '#DC2626',
    success: '#059669',
    isDark: false,
    vignette: 0.08,
  },
};

export const FONTS = {
  sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  serif: '"Georgia", "Iowan Old Style", "Times New Roman", serif',
  mono: '"JetBrains Mono", "Fira Code", Consolas, monospace',
} as const;

export const resolvePalette = (
  mode: VisualMode,
  episodeOverride?: Partial<MoodPalette>,
  sceneOverride?: Partial<MoodPalette>,
): MoodPalette => ({
  ...MODE_PALETTES[mode],
  ...(episodeOverride ?? {}),
  ...(sceneOverride ?? {}),
});
