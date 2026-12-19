export type LayoutMode =
  | 'hero'
  | 'single'
  | 'split_left_right'
  | 'split_top_bottom'
  | 'tri_stage';

export type AccentTone = 'purple' | 'green' | 'red' | 'amber' | 'slate';

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
}

export interface CodeEditorProps {
  filename: string;
  language: 'ts' | 'js' | 'py' | 'sql' | 'json' | 'bash';
  lines: string[];
  highlightLines?: number[];
  revealMode?: 'typewriter' | 'line_by_line' | 'instant';
  startLineNumber?: number;
  badge?: string;
}

export interface TerminalLine {
  text: string;
  kind?: 'command' | 'info' | 'success' | 'warn' | 'error' | 'dim';
  delaySec?: number;
}

export interface TerminalProps {
  title: string;
  prompt?: string;
  lines: TerminalLine[];
}

export type ArchNodeIcon =
  | 'laptop'
  | 'mobile'
  | 'server'
  | 'database'
  | 'redis'
  | 'queue'
  | 'cdn'
  | 'load_balancer'
  | 'cloud'
  | 'worker'
  | 'gateway';

export interface ArchNode {
  id: string;
  label: string;
  sublabel?: string;
  icon: ArchNodeIcon;
  x: number;
  y: number;
  status?: 'idle' | 'active' | 'warning' | 'error' | 'success';
  badge?: string;
}

export interface ArchEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  animated?: boolean;
  bidirectional?: boolean;
  status?: 'normal' | 'active' | 'error' | 'success';
  delaySec?: number;
}

export interface ArchitectureProps {
  nodes: ArchNode[];
  edges: ArchEdge[];
  callout?: string;
}

export interface DataCardRow {
  key: string;
  value: string;
  highlight?: 'none' | 'purple' | 'green' | 'red' | 'amber';
  strikeOldValue?: string;
}

export interface DataCardProps {
  title: string;
  subtitle?: string;
  badge?: string;
  accent?: AccentTone;
  rows: DataCardRow[];
}

export interface MetricSeriesPoint {
  label: string;
  value: number;
}

export interface MetricCardProps {
  title: string;
  value: string;
  unit?: string;
  delta?: string;
  status: 'healthy' | 'warning' | 'critical';
  chartType: 'bar' | 'sparkline' | 'gauge';
  series: MetricSeriesPoint[];
}

export interface BrowserMockItem {
  name: string;
  meta: string;
  badge?: string;
}

export interface BrowserMockProps {
  url: string;
  device: 'desktop' | 'mobile';
  headline: string;
  price?: string;
  oldPrice?: string;
  buttonText?: string;
  buttonState?: 'idle' | 'loading' | 'success' | 'error';
  bannerText?: string;
  bannerTone?: 'info' | 'success' | 'error';
  items?: BrowserMockItem[];
}

export type PanelSpec =
  | { kind: 'code_editor'; props: CodeEditorProps }
  | { kind: 'terminal'; props: TerminalProps }
  | { kind: 'architecture'; props: ArchitectureProps }
  | { kind: 'data_card'; props: DataCardProps }
  | { kind: 'metric_card'; props: MetricCardProps }
  | { kind: 'browser_mock'; props: BrowserMockProps };

export interface SceneSpec {
  id: string;
  chapterIndex: number;
  chapterTotal: number;
  chapterLabel: string;
  title: string;
  accentWord: string;
  subtitle?: string;
  narration: string;
  durationInSeconds: number;
  startInSeconds?: number;
  audioFile?: string;
  words?: WordTimestamp[];
  layout: LayoutMode;
  panels: PanelSpec[];
}

export interface VideoMeta {
  title: string;
  topic: string;
  fps: number;
  width: number;
  height: number;
  brandName: string;
  voice: string;
  targetMinutes: number;
  masterAudioFile?: string;
}

export interface VideoBlueprint {
  meta: VideoMeta;
  scenes: SceneSpec[];
}
