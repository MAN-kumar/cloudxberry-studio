import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { LivingCanvasPayload, MoodPalette, SceneSpecV2 } from '../types/episode';
import { FONTS } from '../engine/palettes';
import { getActiveBeat, resolveSceneBeats } from '../engine/useBeat';
import { renderAccentText } from '../engine/AccentText';

export interface LivingCanvasProps {
  scene: SceneSpecV2;
  data: LivingCanvasPayload;
  palette: MoodPalette;
}

export const LivingCanvas: React.FC<LivingCanvasProps> = ({ scene, data, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const resolvedBeats = resolveSceneBeats(
    data.beats,
    scene.words,
    scene.durationInSeconds,
    fps,
    frame,
  );
  const beatMap = new Map(resolvedBeats.map((b) => [b.id, b]));
  const activeBeat = getActiveBeat(resolvedBeats);

  const nodeMap = new Map(data.nodes.map((n) => [n.id, n]));
  const focusedNode = activeBeat?.cue.focusNodeId
    ? nodeMap.get(activeBeat.cue.focusNodeId)
    : undefined;

  const targetPanX = focusedNode ? (800 - focusedNode.x) * 0.22 : 0;
  const targetPanY = focusedNode ? (410 - focusedNode.y) * 0.22 : 0;
  const targetZoom = focusedNode ? 1.09 : 1.0;

  const focusT = activeBeat ? activeBeat.progress : 0;
  const panX = targetPanX * focusT;
  const panY = targetPanY * focusT;
  const zoom = 1 + (targetZoom - 1) * focusT;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '48px 72px 86px',
        boxSizing: 'border-box',
        gap: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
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
          {renderAccentText(data.title, data.accentWord, palette.accent)}
        </h2>

        {activeBeat?.cue.label ? (
          <div
            style={{
              padding: '10px 22px',
              borderRadius: 999,
              backgroundColor: palette.surface,
              border: `1.5px solid ${
                activeBeat.cue.status === 'danger'
                  ? palette.danger
                  : activeBeat.cue.status === 'success'
                    ? palette.success
                    : palette.accent
              }`,
              fontFamily: FONTS.mono,
              fontSize: 17,
              fontWeight: 700,
              color:
                activeBeat.cue.status === 'danger'
                  ? palette.danger
                  : activeBeat.cue.status === 'success'
                    ? palette.success
                    : palette.accent,
              opacity: interpolate(activeBeat.progress, [0, 1], [0.2, 1]),
            }}
          >
            {activeBeat.cue.label}
          </div>
        ) : null}
      </div>

      <div
        style={{
          flex: 1,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 22,
          border: `1.5px solid ${palette.surfaceBorder}`,
          backgroundColor: palette.isDark ? 'rgba(15,23,42,0.55)' : 'rgba(255,255,255,0.75)',
        }}
      >
        <svg
          viewBox="0 0 1600 820"
          style={{
            width: '100%',
            height: '100%',
            transform: `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${zoom.toFixed(4)})`,
            transformOrigin: 'center center',
          }}
        >
          <defs>
            {(['normal', 'active', 'danger', 'success'] as const).map((k) => {
              const color =
                k === 'danger'
                  ? palette.danger
                  : k === 'success'
                    ? palette.success
                    : k === 'active'
                      ? palette.accent
                      : palette.muted;
              return (
                <marker
                  key={k}
                  id={`lc-arrow-${k}`}
                  viewBox="0 0 10 10"
                  refX="8.5"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 9 5 L 0 9 z" fill={color} />
                </marker>
              );
            })}
          </defs>

          {data.edges.map((edge) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;

            const revealBeat = edge.revealBeatId ? beatMap.get(edge.revealBeatId) : undefined;
            const drawT = revealBeat ? revealBeat.progress : 1;
            if (drawT <= 0.01) return null;

            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const dist = Math.hypot(dx, dy) || 1;
            const trim = 92;
            const x1 = from.x + (dx / dist) * trim;
            const y1 = from.y + (dy / dist) * trim;
            const x2 = to.x - (dx / dist) * trim;
            const y2 = to.y - (dy / dist) * trim;
            const len = Math.hypot(x2 - x1, y2 - y1);

            const st = edge.status ?? 'active';
            const stroke =
              st === 'danger'
                ? palette.danger
                : st === 'success'
                  ? palette.success
                  : st === 'active'
                    ? palette.accent
                    : palette.muted;

            const packetT = (frame % 42) / 42;
            const px = x1 + (x2 - x1) * packetT;
            const py = y1 + (y2 - y1) * packetT;

            return (
              <g key={edge.id}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={3.5}
                  strokeDasharray={len}
                  strokeDashoffset={len * (1 - drawT)}
                  markerEnd={drawT > 0.8 ? `url(#lc-arrow-${st})` : undefined}
                />
                {edge.animated && drawT > 0.85 ? (
                  <circle cx={px} cy={py} r={6.5} fill={stroke} stroke={palette.canvas} strokeWidth={2.5} />
                ) : null}
                {edge.label && drawT > 0.65 ? (
                  <g transform={`translate(${(x1 + x2) / 2}, ${(y1 + y2) / 2 - 18})`}>
                    <rect
                      x={-(edge.label.length * 4.8 + 14)}
                      y={-14}
                      width={edge.label.length * 9.6 + 28}
                      height={28}
                      rx={14}
                      fill={palette.canvas}
                      stroke={palette.surfaceBorder}
                      strokeWidth={1.5}
                    />
                    <text
                      x={0}
                      y={5}
                      textAnchor="middle"
                      fontFamily={FONTS.mono}
                      fontSize={14}
                      fontWeight={700}
                      fill={palette.muted}
                    >
                      {edge.label}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}

          {data.nodes.map((node) => {
            const revealBeat = node.revealBeatId ? beatMap.get(node.revealBeatId) : undefined;
            const enterT = revealBeat ? revealBeat.progress : 1;
            if (enterT <= 0.01) return null;

            const dangerBeat = node.dangerBeatId ? beatMap.get(node.dangerBeatId) : undefined;
            const fixBeat = node.fixBeatId ? beatMap.get(node.fixBeatId) : undefined;

            let state: 'idle' | 'active' | 'danger' | 'success' = node.initialState ?? 'idle';
            if (dangerBeat?.isActive) state = 'danger';
            if (fixBeat?.isActive) state = 'success';
            if (activeBeat?.cue.focusNodeId === node.id && state === 'idle') state = 'active';

            const borderColor =
              state === 'danger'
                ? palette.danger
                : state === 'success'
                  ? palette.success
                  : state === 'active'
                    ? palette.accent
                    : palette.surfaceBorder;

            const isFocused = activeBeat?.cue.focusNodeId === node.id;
            const scale = interpolate(enterT, [0, 1], [0.72, isFocused ? 1.06 : 1]);

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y}) scale(${scale.toFixed(4)})`}
                opacity={enterT}
              >
                <rect
                  x={-110}
                  y={-58}
                  width={220}
                  height={116}
                  rx={node.shape === 'pill' ? 58 : 20}
                  fill={palette.surface}
                  stroke={borderColor}
                  strokeWidth={isFocused ? 4 : 2.5}
                />
                <text
                  x={0}
                  y={-4}
                  textAnchor="middle"
                  fontFamily={FONTS.sans}
                  fontSize={22}
                  fontWeight={800}
                  fill={palette.ink}
                >
                  {node.label}
                </text>
                {node.sublabel ? (
                  <text
                    x={0}
                    y={26}
                    textAnchor="middle"
                    fontFamily={FONTS.mono}
                    fontSize={15}
                    fontWeight={600}
                    fill={
                      state === 'danger'
                        ? palette.danger
                        : state === 'success'
                          ? palette.success
                          : palette.muted
                    }
                  >
                    {node.sublabel}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
