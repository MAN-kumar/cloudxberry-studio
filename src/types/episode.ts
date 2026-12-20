export type VisualMode =
  | 'living_canvas'
  | 'whiteboard_evolution'
  | 'narrative_system_story'
  | 'cinematic_story'
  | 'sleep_lecture'
  | 'editorial_hybrid';

export type TransitionKind =
  | 'cut'
  | 'fade'
  | 'dip_black'
  | 'slide_left'
  | 'zoom_push'
  | 'wipe_up';

export type AtmosphereKind =
  | 'none'
  | 'grid_dots'
  | 'rain'
  | 'embers'
  | 'dust'
  | 'flashlight'
  | 'stars';

export type AmbiencePreset =
  | 'none'
  | 'soft_rain'
  | 'deep_night'
  | 'warm_room';

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
}

export interface MoodPalette {
  canvas: string;
  surface: string;
  surfaceBorder: string;
  ink: string;
  muted: string;
  accent: string;
  secondary: string;
  danger: string;
  success: string;
  isDark: boolean;
  vignette?: number;
}

export interface CameraMove {
  startScale?: number;
  endScale?: number;
  startX?: number;
  endX?: number;
  startY?: number;
  endY?: number;
  shake?: number;
}

export interface BeatCue {
  id: string;
  triggerPhrase?: string;
  atSec?: number;
  label?: string;
  sublabel?: string;
  focusNodeId?: string;
  status?: 'neutral' | 'accent' | 'danger' | 'success';
}

export interface MilestonePayload {
  kicker: string;
  headline: string;
  accentWord?: string;
  subline?: string;
  timestampTag?: string;
}

export type ProceduralBackdrop =
  | 'dark_aisle'
  | 'rain_window'
  | 'night_rooftop'
  | 'warm_desk'
  | 'neural_waves'
  | 'horizon_minimal';

export interface StoryStagePayload {
  backdrop: ProceduralBackdrop;
  imageSrc?: string;
  locationTag?: string;
  headline?: string;
  accentWord?: string;
  beats: BeatCue[];
}

export interface CanvasNode {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  shape?: 'box' | 'pill' | 'circle' | 'cylinder';
  initialState?: 'idle' | 'active' | 'danger' | 'success';
  revealBeatId?: string;
  dangerBeatId?: string;
  fixBeatId?: string;
}

export interface CanvasEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  animated?: boolean;
  revealBeatId?: string;
  status?: 'normal' | 'active' | 'danger' | 'success';
}

export interface LivingCanvasPayload {
  title: string;
  accentWord?: string;
  nodes: CanvasNode[];
  edges: CanvasEdge[];
  beats: BeatCue[];
}

export interface DataBarItem {
  label: string;
  value: number;
  displayValue?: string;
  tone?: 'accent' | 'secondary' | 'danger' | 'success' | 'muted';
  beatId?: string;
}

export interface MathStep {
  expression: string;
  result: string;
  note?: string;
  beatId?: string;
}

export interface DataStoryPayload {
  variant: 'comparison_bars' | 'stat_drop' | 'worked_math';
  title: string;
  accentWord?: string;
  subtitle?: string;
  bars?: DataBarItem[];
  fromValue?: string;
  fromLabel?: string;
  toValue?: string;
  toLabel?: string;
  dropBeatId?: string;
  mathSteps?: MathStep[];
  beats: BeatCue[];
}

export interface KineticLine {
  text: string;
  accentWord?: string;
  size?: 'hero' | 'large' | 'medium';
  tone?: 'ink' | 'accent' | 'muted' | 'danger' | 'success';
  beatId?: string;
}

export interface KineticStatementPayload {
  kicker?: string;
  lines: KineticLine[];
  footerNote?: string;
  beats: BeatCue[];
}

export interface CustomTsxPayload {
  componentName: string;
  props: Record<string, unknown>;
  beats?: BeatCue[];
}

export type SceneVisual =
  | { kind: 'milestone_card'; data: MilestonePayload }
  | { kind: 'story_stage'; data: StoryStagePayload }
  | { kind: 'living_canvas'; data: LivingCanvasPayload }
  | { kind: 'data_story'; data: DataStoryPayload }
  | { kind: 'kinetic_statement'; data: KineticStatementPayload }
  | { kind: 'custom_tsx'; data: CustomTsxPayload };

export interface SceneSpecV2 {
  id: string;
  chapterIndex: number;
  chapterTotal: number;
  chapterTitle: string;
  mode?: VisualMode;
  moodOverride?: Partial<MoodPalette>;
  atmosphere?: AtmosphereKind;
  transitionIn?: TransitionKind;
  camera?: CameraMove;
  narration: string;
  durationInSeconds: number;
  startInSeconds?: number;
  audioFile?: string;
  words?: WordTimestamp[];
  visual: SceneVisual;
}

export interface WatermarkConfig {
  enabled?: boolean;
  src?: string;
  darkSrc?: string;
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  sizePx?: number;
  maxOpacity?: number;
  minOpacity?: number;
  cycleSec?: number;
  visibleSec?: number;
  fadeSec?: number;
  initialDelaySec?: number;
}

export interface EpisodeMeta {
  slug: string;
  title: string;
  topic: string;
  mode: VisualMode;
  fps: number;
  width: number;
  height: number;
  brandName: string;
  voice: string;
  voiceSpeed?: number;
  scenePauseSec?: number;
  ambiencePreset?: AmbiencePreset;
  ambienceFile?: string;
  ambienceVolumeDb?: number;
  showCaptions?: boolean;
  paletteOverride?: Partial<MoodPalette>;
  masterAudioFile?: string;
  watermark?: WatermarkConfig;
}

export interface ChapterFile {
  chapterIndex: number;
  chapterTitle: string;
  scenes: Omit<SceneSpecV2, 'chapterIndex' | 'chapterTotal' | 'chapterTitle'>[];
}

export interface EpisodeBlueprint {
  schemaVersion: 2;
  meta: EpisodeMeta;
  scenes: SceneSpecV2[];
}
