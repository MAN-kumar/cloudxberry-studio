import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { ArchEdge, ArchNode, ArchNodeIcon, ArchitectureProps } from '../types/blueprint';
import { THEME } from '../styles/theme';

export interface ArchitectureCanvasProps extends ArchitectureProps {
  delayFrames?: number;
}

const NODE_STATUS_COLORS: Record<
  NonNullable<ArchNode['status']>,
  { border: string; bg: string; icon: string; badgeBg: string; badgeFg: string }
> = {
  idle: {
    border: THEME.colors.borderMedium,
    bg: '#FFFFFF',
    icon: THEME.colors.inkPrimary,
    badgeBg: THEME.colors.canvasSubtle,
    badgeFg: THEME.colors.inkSecondary,
  },
  active: {
    border: THEME.colors.accentPurple,
    bg: '#FAF5FF',
    icon: THEME.colors.accentPurple,
    badgeBg: THEME.colors.accentPurpleSoft,
    badgeFg: THEME.colors.accentPurple,
  },
  success: {
    border: THEME.colors.green,
    bg: '#ECFDF5',
    icon: THEME.colors.green,
    badgeBg: THEME.colors.greenSoft,
    badgeFg: THEME.colors.green,
  },
  warning: {
    border: THEME.colors.amber,
    bg: '#FFFBEB',
    icon: THEME.colors.amber,
    badgeBg: THEME.colors.amberSoft,
    badgeFg: THEME.colors.amber,
  },
  error: {
    border: THEME.colors.red,
    bg: '#FEF2F2',
    icon: THEME.colors.red,
    badgeBg: THEME.colors.redSoft,
    badgeFg: THEME.colors.red,
  },
};

const EDGE_COLORS: Record<NonNullable<ArchEdge['status']>, string> = {
  normal: '#94A3B8',
  active: THEME.colors.accentPurple,
  success: THEME.colors.green,
  error: THEME.colors.red,
};

const NodeGlyph: React.FC<{ icon: ArchNodeIcon; color: string }> = ({ icon, color }) => {
  switch (icon) {
    case 'laptop':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-15" y="-12" width="30" height="19" rx="2.5" />
          <path d="M-20 11 H20" />
        </g>
      );
    case 'mobile':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-10" y="-16" width="20" height="32" rx="4" />
          <line x1="-3" y1="11" x2="3" y2="11" />
        </g>
      );
    case 'server':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-16" y="-14" width="32" height="11" rx="2.5" />
          <rect x="-16" y="3" width="32" height="11" rx="2.5" />
          <circle cx="-10" cy="-8.5" r="1.4" fill={color} />
          <circle cx="-10" cy="8.5" r="1.4" fill={color} />
          <line x1="2" y1="-8.5" x2="10" y2="-8.5" />
          <line x1="2" y1="8.5" x2="10" y2="8.5" />
        </g>
      );
    case 'database':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="0" cy="-11" rx="14" ry="5" />
          <path d="M-14 -11 V11 C-14 14 14 14 14 11 V-11" />
          <path d="M-14 0 C-14 3.5 14 3.5 14 0" />
        </g>
      );
    case 'redis':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="0,-15 16,-7 0,1 -16,-7" />
          <polyline points="-16,1 0,9 16,1" />
          <polyline points="-16,8 0,16 16,8" />
        </g>
      );
    case 'queue':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <rect x="-17" y="-11" width="9" height="22" rx="2" />
          <rect x="-4.5" y="-11" width="9" height="22" rx="2" />
          <rect x="8" y="-11" width="9" height="22" rx="2" />
        </g>
      );
    case 'cdn':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="14" />
          <ellipse cx="0" cy="0" rx="6" ry="14" />
          <line x1="-14" y1="0" x2="14" y2="0" />
        </g>
      );
    case 'load_balancer':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="-13" cy="0" r="4" />
          <circle cx="13" cy="-11" r="4" />
          <circle cx="13" cy="0" r="4" />
          <circle cx="13" cy="11" r="4" />
          <path d="M-9 0 H1 L9 -11 M1 0 H9 M1 0 L9 11" />
        </g>
      );
    case 'cloud':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M-11 10 H12 C16 10 18 7 18 3.5 C18 0 15 -2.5 11.5 -2.5 C10.5 -9.5 4.5 -14 -2 -12.5 C-7.5 -11.5 -10.5 -7 -10.5 -2 C-14.5 -1.5 -17.5 1.5 -17.5 5 C-17.5 8 -14.5 10 -11 10 Z" />
        </g>
      );
    case 'worker':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="0" cy="0" r="6" />
          <path d="M0 -15 V-10 M0 10 V15 M-15 0 H-10 M10 0 H15 M-10.6 -10.6 L-7 -7 M7 7 L10.6 10.6 M10.6 -10.6 L7 -7 M-7 7 L-10.6 10.6" />
        </g>
      );
    case 'gateway':
      return (
        <g stroke={color} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M0 -16 L14 -10 V1 C14 9 8 14 0 17 C-8 14 -14 9 -14 1 V-10 Z" />
          <polyline points="-5,1 -1,5 6,-4" />
        </g>
      );
  }
};

export const ArchitectureCanvas: React.FC<ArchitectureCanvasProps> = ({
  nodes,
  edges,
  callout,
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);

  const wrapperEnter = spring({
    frame: localFrame,
    fps,
    config: THEME.spring.smooth,
  });

  const nodeMap = new Map<string, ArchNode>();
  for (const node of nodes) {
    nodeMap.set(node.id, node);
  }

  return (
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        backgroundColor: THEME.colors.canvas,
        backgroundImage: `radial-gradient(${THEME.colors.gridDot} 1.4px, transparent 1.4px)`,
        backgroundSize: '28px 28px',
        borderRadius: THEME.radii.lg,
        border: `1.5px solid ${THEME.colors.borderLight}`,
        boxShadow: THEME.shadows.card,
        overflow: 'hidden',
        opacity: interpolate(wrapperEnter, [0, 1], [0, 1]),
        transform: `scale(${interpolate(wrapperEnter, [0, 1], [0.985, 1])})`,
      }}
    >
      <svg
        viewBox="0 0 900 520"
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: '100%' }}
      >
        <defs>
          {(['normal', 'active', 'success', 'error'] as const).map((statusKey) => (
            <marker
              key={statusKey}
              id={`arrow-${statusKey}`}
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill={EDGE_COLORS[statusKey]} />
            </marker>
          ))}
        </defs>

        {edges.map((edge, idx) => {
          const fromNode = nodeMap.get(edge.from);
          const toNode = nodeMap.get(edge.to);
          if (!fromNode || !toNode) {
            return null;
          }

          const dx = toNode.x - fromNode.x;
          const dy = toNode.y - fromNode.y;
          const dist = Math.hypot(dx, dy) || 1;
          const trim = 56;
          const ux = dx / dist;
          const uy = dy / dist;

          const x1 = fromNode.x + ux * trim;
          const y1 = fromNode.y + uy * trim;
          const x2 = toNode.x - ux * trim;
          const y2 = toNode.y - uy * trim;

          const edgeStatus = edge.status ?? 'normal';
          const strokeColor = EDGE_COLORS[edgeStatus];
          const startFrame = Math.round((edge.delaySec ?? idx * 0.25) * fps) + 8;
          const drawProgress = interpolate(localFrame, [startFrame, startFrame + 16], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          });

          const lineLen = Math.hypot(x2 - x1, y2 - y1);
          const packetT = ((localFrame - startFrame) % 48) / 48;
          const showPacket = edge.animated && localFrame > startFrame + 10;
          const px = x1 + (x2 - x1) * packetT;
          const py = y1 + (y2 - y1) * packetT;

          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2 - 14;

          return (
            <g key={edge.id} opacity={drawProgress > 0 ? 1 : 0}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={strokeColor}
                strokeWidth={edgeStatus === 'normal' ? 2.5 : 3}
                strokeDasharray={lineLen}
                strokeDashoffset={lineLen * (1 - drawProgress)}
                markerEnd={drawProgress > 0.85 ? `url(#arrow-${edgeStatus})` : undefined}
                markerStart={
                  edge.bidirectional && drawProgress > 0.85 ? `url(#arrow-${edgeStatus})` : undefined
                }
              />

              {showPacket ? (
                <circle
                  cx={px}
                  cy={py}
                  r={5.5}
                  fill={strokeColor}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                />
              ) : null}

              {edge.label && drawProgress > 0.5 ? (
                <g transform={`translate(${midX}, ${midY})`} opacity={interpolate(drawProgress, [0.5, 1], [0, 1])}>
                  <rect
                    x={-(edge.label.length * 4.2 + 12)}
                    y={-12}
                    width={edge.label.length * 8.4 + 24}
                    height={24}
                    rx={12}
                    fill="#FFFFFF"
                    stroke={THEME.colors.borderLight}
                    strokeWidth={1.2}
                  />
                  <text
                    x={0}
                    y={4}
                    textAnchor="middle"
                    fontFamily={THEME.fonts.mono}
                    fontSize={12}
                    fontWeight={600}
                    fill={THEME.colors.inkSecondary}
                  >
                    {edge.label}
                  </text>
                </g>
              ) : null}
            </g>
          );
        })}

        {nodes.map((node, idx) => {
          const nodeSpring = spring({
            frame: localFrame - idx * 4,
            fps,
            config: THEME.spring.pop,
          });
          const scale = interpolate(nodeSpring, [0, 1], [0.7, 1]);
          const nodeOpacity = interpolate(nodeSpring, [0, 1], [0, 1]);
          const palette = NODE_STATUS_COLORS[node.status ?? 'idle'];

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y}) scale(${scale})`}
              opacity={nodeOpacity}
            >
              <rect
                x={-48}
                y={-42}
                width={96}
                height={84}
                rx={18}
                fill={palette.bg}
                stroke={palette.border}
                strokeWidth={2.4}
              />
              <g transform="translate(0, -4)">
                <NodeGlyph icon={node.icon} color={palette.icon} />
              </g>

              {node.badge ? (
                <g transform="translate(0, -54)">
                  <rect
                    x={-(node.badge.length * 3.8 + 10)}
                    y={-11}
                    width={node.badge.length * 7.6 + 20}
                    height={21}
                    rx={10}
                    fill={palette.badgeBg}
                    stroke={palette.border}
                    strokeWidth={1}
                  />
                  <text
                    x={0}
                    y={3.5}
                    textAnchor="middle"
                    fontFamily={THEME.fonts.mono}
                    fontSize={11}
                    fontWeight={700}
                    fill={palette.badgeFg}
                  >
                    {node.badge}
                  </text>
                </g>
              ) : null}

              <text
                x={0}
                y={62}
                textAnchor="middle"
                fontFamily={THEME.fonts.sans}
                fontSize={15}
                fontWeight={700}
                fill={THEME.colors.inkPrimary}
              >
                {node.label}
              </text>
              {node.sublabel ? (
                <text
                  x={0}
                  y={81}
                  textAnchor="middle"
                  fontFamily={THEME.fonts.mono}
                  fontSize={12.5}
                  fontWeight={500}
                  fill={THEME.colors.inkSecondary}
                >
                  {node.sublabel}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      {callout ? (
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: THEME.colors.inkPrimary,
            color: '#FFFFFF',
            fontFamily: THEME.fonts.sans,
            fontSize: 16,
            fontWeight: 600,
            padding: '10px 22px',
            borderRadius: THEME.radii.pill,
            boxShadow: THEME.shadows.pill,
            whiteSpace: 'nowrap',
          }}
        >
          {callout}
        </div>
      ) : null}
    </div>
  );
};
