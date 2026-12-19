import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { CustomSceneComponentProps } from './registry';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';

interface TreeNode {
  id: string;
  label: string;
  era: string;
  x: number;
  y: number;
  stage: number;
}

interface TreeEdge {
  from: string;
  to: string;
  stage: number;
}

const DEFAULT_NODES: TreeNode[] = [
  { id: 'roots', label: 'Polyrhythm & Work Songs', era: '1700s', x: 140, y: 240, stage: 0 },
  { id: 'blues', label: 'Spirituals & Blues', era: '1890s', x: 390, y: 150, stage: 1 },
  { id: 'folk', label: 'Ballads & Folk', era: '1890s', x: 390, y: 330, stage: 1 },
  { id: 'jazz', label: 'Jazz & Swing', era: '1920s', x: 650, y: 95, stage: 2 },
  { id: 'rnb', label: 'R&B & Gospel', era: '1940s', x: 650, y: 240, stage: 2 },
  { id: 'country', label: 'Country', era: '1930s', x: 650, y: 385, stage: 2 },
  { id: 'rock', label: 'Rock & Roll', era: '1950s', x: 910, y: 315, stage: 3 },
  { id: 'soul', label: 'Soul & Funk', era: '1960s', x: 910, y: 165, stage: 3 },
  { id: 'hiphop', label: 'Disco · Hip-Hop · Pop', era: '1970s+', x: 1120, y: 240, stage: 4 },
];

const DEFAULT_EDGES: TreeEdge[] = [
  { from: 'roots', to: 'blues', stage: 1 },
  { from: 'roots', to: 'folk', stage: 1 },
  { from: 'blues', to: 'jazz', stage: 2 },
  { from: 'blues', to: 'rnb', stage: 2 },
  { from: 'folk', to: 'country', stage: 2 },
  { from: 'rnb', to: 'soul', stage: 3 },
  { from: 'rnb', to: 'rock', stage: 3 },
  { from: 'country', to: 'rock', stage: 3 },
  { from: 'soul', to: 'hiphop', stage: 4 },
  { from: 'rock', to: 'hiphop', stage: 4 },
];

export const GenreFamilyTreeCanvas: React.FC<CustomSceneComponentProps> = ({
  scene,
  palette,
  props,
  beats,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const resolved = resolveSceneBeats(beats, scene.words, scene.durationInSeconds, fps, frame);
  const activeBeat = getActiveBeat(resolved);

  const title = String(props.title ?? 'Lineage of Modern Popular Song');
  const nodes = Array.isArray(props.nodes) ? (props.nodes as TreeNode[]) : DEFAULT_NODES;
  const edges = Array.isArray(props.edges) ? (props.edges as TreeEdge[]) : DEFAULT_EDGES;

  const activeStage = Math.min(4, Math.max(0, resolved.filter((b) => b.isActive).length - 1));
  const nodeMap = new Map(nodes.map((nd) => [nd.id, nd]));
  const dashOffset = -(frame * 1.1) % 36;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '64px 86px',
        boxSizing: 'border-box',
        gap: 28,
        fontFamily: FONTS.sans,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ fontFamily: FONTS.mono, fontSize: 16, letterSpacing: '0.14em', color: palette.accent, textTransform: 'uppercase' }}>
          MUSICAL LINEAGE · BRANCHING EVOLUTION
        </div>
        <div style={{ fontSize: 50, fontWeight: 700, color: palette.ink, letterSpacing: '-0.03em' }}>
          {title}
        </div>
      </div>

      <div
        style={{
          width: '100%',
          backgroundColor: palette.surface,
          border: `1.5px solid ${palette.surfaceBorder}`,
          borderRadius: 24,
          padding: '24px 20px',
          boxSizing: 'border-box',
        }}
      >
        <svg viewBox="0 0 1260 470" style={{ width: '100%', height: 470 }}>
          {edges.map((ed, idx) => {
            const a = nodeMap.get(ed.from);
            const b = nodeMap.get(ed.to);
            if (!a || !b) return null;
            const visible = ed.stage <= activeStage;
            const isCurrent = ed.stage === activeStage;
            const cx1 = a.x + (b.x - a.x) * 0.5;
            return (
              <path
                key={idx}
                d={`M ${a.x + 84} ${a.y} C ${cx1} ${a.y}, ${cx1} ${b.y}, ${b.x - 84} ${b.y}`}
                fill="none"
                stroke={isCurrent ? palette.accent : visible ? palette.secondary : palette.surfaceBorder}
                strokeWidth={isCurrent ? 3.8 : 2.2}
                strokeDasharray={isCurrent ? '12 6' : undefined}
                strokeDashoffset={isCurrent ? dashOffset : undefined}
                opacity={visible ? (isCurrent ? 0.98 : 0.6) : 0.16}
              />
            );
          })}

          {nodes.map((nd) => {
            const visible = nd.stage <= activeStage;
            const isCurrent = nd.stage === activeStage;
            const beatProg = resolved[Math.min(resolved.length - 1, nd.stage)]?.progress ?? 1;
            const op = visible ? interpolate(beatProg, [0, 1], [0.35, 1]) : 0.18;
            return (
              <g key={nd.id} transform={`translate(${nd.x}, ${nd.y})`} opacity={op}>
                <rect
                  x={-92}
                  y={-34}
                  width={184}
                  height={68}
                  rx={16}
                  fill={palette.canvas}
                  stroke={isCurrent ? palette.accent : visible ? palette.secondary : palette.surfaceBorder}
                  strokeWidth={isCurrent ? 3 : 1.8}
                />
                <text x="0" y="-4" textAnchor="middle" fontFamily={FONTS.sans} fontSize={14} fontWeight={700} fill={palette.ink}>
                  {nd.label}
                </text>
                <text x="0" y="18" textAnchor="middle" fontFamily={FONTS.mono} fontSize={12} fill={isCurrent ? palette.accent : palette.muted}>
                  {nd.era}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 19 }}>
        <span style={{ color: palette.accent, fontFamily: FONTS.mono, fontWeight: 600 }}>
          {activeBeat?.cue.label ?? 'Every genre borrows rhythm, harmony, or phrasing from earlier roots'}
        </span>
        <span style={{ color: palette.muted }}>{activeBeat?.cue.sublabel ?? 'Innovation is creative recombination'}</span>
      </div>
    </div>
  );
};
