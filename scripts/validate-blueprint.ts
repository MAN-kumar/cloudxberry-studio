import fs from 'node:fs';
import path from 'node:path';
import type {
  ArchNodeIcon,
  LayoutMode,
  PanelSpec,
  VideoBlueprint,
} from '../src/types/blueprint';

const VALID_LAYOUTS = new Set<LayoutMode>([
  'hero',
  'single',
  'split_left_right',
  'split_top_bottom',
  'tri_stage',
]);

const VALID_LANGUAGES = new Set(['ts', 'js', 'py', 'sql', 'json', 'bash']);

const VALID_ICONS = new Set<ArchNodeIcon>([
  'laptop',
  'mobile',
  'server',
  'database',
  'redis',
  'queue',
  'cdn',
  'load_balancer',
  'cloud',
  'worker',
  'gateway',
]);

const VALID_STATUSES = new Set(['healthy', 'warning', 'critical']);
const VALID_CHART_TYPES = new Set(['bar', 'sparkline', 'gauge']);

function validatePanel(panel: PanelSpec, sceneId: string, panelIdx: number, errors: string[]): void {
  const prefix = `Scene "${sceneId}" panel[${panelIdx}] (${panel.kind})`;

  switch (panel.kind) {
    case 'code_editor': {
      const p = panel.props;
      if (!p.filename?.trim()) errors.push(`${prefix}: missing filename`);
      if (!VALID_LANGUAGES.has(p.language)) errors.push(`${prefix}: invalid language "${p.language}"`);
      if (!Array.isArray(p.lines) || p.lines.length === 0) {
        errors.push(`${prefix}: lines must be a non-empty array`);
      } else if (p.lines.length > 18) {
        errors.push(`${prefix}: ${p.lines.length} lines exceeds readable limit (max 18)`);
      }
      break;
    }

    case 'terminal': {
      const p = panel.props;
      if (!p.title?.trim()) errors.push(`${prefix}: missing title`);
      if (!Array.isArray(p.lines) || p.lines.length === 0) {
        errors.push(`${prefix}: lines must be a non-empty array`);
      } else if (p.lines.length > 12) {
        errors.push(`${prefix}: ${p.lines.length} lines exceeds readable limit (max 12)`);
      }
      break;
    }

    case 'architecture': {
      const p = panel.props;
      if (!Array.isArray(p.nodes) || p.nodes.length === 0) {
        errors.push(`${prefix}: nodes must be a non-empty array`);
        return;
      }
      const nodeIds = new Set<string>();
      for (const node of p.nodes) {
        if (!node.id?.trim()) errors.push(`${prefix}: node missing id`);
        if (nodeIds.has(node.id)) errors.push(`${prefix}: duplicate node id "${node.id}"`);
        nodeIds.add(node.id);

        if (!VALID_ICONS.has(node.icon)) {
          errors.push(`${prefix}: node "${node.id}" has invalid icon "${node.icon}"`);
        }
        if (node.x < 90 || node.x > 810 || node.y < 80 || node.y > 440) {
          errors.push(
            `${prefix}: node "${node.id}" at (${node.x}, ${node.y}) out of safe bounds x:[90..810], y:[80..440]`,
          );
        }
      }

      for (let i = 0; i < p.nodes.length; i++) {
        for (let j = i + 1; j < p.nodes.length; j++) {
          const a = p.nodes[i];
          const b = p.nodes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 110) {
            errors.push(
              `${prefix}: nodes "${a.id}" and "${b.id}" overlap risk (distance ${Math.round(dist)}px < 110px)`,
            );
          }
        }
      }

      if (Array.isArray(p.edges)) {
        for (const edge of p.edges) {
          if (!nodeIds.has(edge.from)) {
            errors.push(`${prefix}: edge "${edge.id}" references unknown from-node "${edge.from}"`);
          }
          if (!nodeIds.has(edge.to)) {
            errors.push(`${prefix}: edge "${edge.id}" references unknown to-node "${edge.to}"`);
          }
        }
      }
      break;
    }

    case 'data_card': {
      const p = panel.props;
      if (!p.title?.trim()) errors.push(`${prefix}: missing title`);
      if (!Array.isArray(p.rows) || p.rows.length === 0) {
        errors.push(`${prefix}: rows must be a non-empty array`);
      }
      break;
    }

    case 'metric_card': {
      const p = panel.props;
      if (!p.title?.trim()) errors.push(`${prefix}: missing title`);
      if (!VALID_STATUSES.has(p.status)) errors.push(`${prefix}: invalid status "${p.status}"`);
      if (!VALID_CHART_TYPES.has(p.chartType)) {
        errors.push(`${prefix}: invalid chartType "${p.chartType}"`);
      }
      if (!Array.isArray(p.series) || p.series.length === 0) {
        errors.push(`${prefix}: series must be a non-empty array`);
      }
      break;
    }

    case 'browser_mock': {
      const p = panel.props;
      if (!p.url?.trim()) errors.push(`${prefix}: missing url`);
      if (p.device !== 'desktop' && p.device !== 'mobile') {
        errors.push(`${prefix}: invalid device "${p.device}"`);
      }
      if (!p.headline?.trim()) errors.push(`${prefix}: missing headline`);
      break;
    }

    default:
      errors.push(`${prefix}: unknown panel kind`);
  }
}

function main(): void {
  const projectConfigPath = path.resolve(process.cwd(), 'project.json');
  const projectConfig = JSON.parse(fs.readFileSync(projectConfigPath, 'utf8')) as {
    blueprintPath: string;
  };
  const blueprintPath = path.resolve(process.cwd(), projectConfig.blueprintPath);

  if (!fs.existsSync(blueprintPath)) {
    console.error(`Blueprint not found at: ${blueprintPath}`);
    process.exit(1);
  }

  const bp = JSON.parse(fs.readFileSync(blueprintPath, 'utf8')) as VideoBlueprint;
  const errors: string[] = [];

  if (!bp.meta) {
    errors.push('Missing top-level "meta" object');
  } else {
    if (!bp.meta.title?.trim()) errors.push('meta.title is required');
    if (bp.meta.fps <= 0) errors.push('meta.fps must be > 0');
    if (bp.meta.width !== 1920 || bp.meta.height !== 1080) {
      errors.push(`meta dimensions must be 1920x1080, got ${bp.meta.width}x${bp.meta.height}`);
    }
  }

  if (!Array.isArray(bp.scenes) || bp.scenes.length === 0) {
    errors.push('scenes must be a non-empty array');
  } else {
    const seenIds = new Set<string>();
    let totalWords = 0;
    let totalDurationSec = 0;

    bp.scenes.forEach((scene, idx) => {
      const label = `Scene[${idx}] "${scene.id ?? 'UNKNOWN'}"`;

      if (!scene.id?.trim()) errors.push(`${label}: missing id`);
      if (seenIds.has(scene.id)) errors.push(`${label}: duplicate scene id`);
      seenIds.add(scene.id);

      if (!VALID_LAYOUTS.has(scene.layout)) {
        errors.push(`${label}: invalid layout "${scene.layout}"`);
      }
      if (idx > 0 && bp.scenes[idx - 1].layout === scene.layout) {
        errors.push(`${label}: repeats consecutive layout "${scene.layout}"`);
      }

      if (!scene.title?.trim()) errors.push(`${label}: missing title`);
      if (scene.accentWord && !scene.title.toLowerCase().includes(scene.accentWord.toLowerCase())) {
        errors.push(`${label}: accentWord "${scene.accentWord}" not found in title "${scene.title}"`);
      }

      if (!scene.narration?.trim()) {
        errors.push(`${label}: missing narration`);
      } else {
        if (/[`*#]/.test(scene.narration)) {
          errors.push(`${label}: narration contains raw markdown symbols (\`, *, #)`);
        }
        totalWords += scene.narration.trim().split(/\s+/).length;
      }

      if (scene.chapterIndex < 1 || scene.chapterIndex > scene.chapterTotal) {
        errors.push(
          `${label}: chapterIndex (${scene.chapterIndex}) out of range 1..${scene.chapterTotal}`,
        );
      }

      if (typeof scene.durationInSeconds !== 'number' || scene.durationInSeconds <= 0) {
        errors.push(`${label}: durationInSeconds must be > 0`);
      } else {
        totalDurationSec += scene.durationInSeconds;
      }

      if (!Array.isArray(scene.panels) || scene.panels.length === 0) {
        errors.push(`${label}: panels must be a non-empty array`);
      } else {
        if (scene.layout === 'split_left_right' && scene.panels.length !== 2) {
          errors.push(`${label}: split_left_right requires exactly 2 panels`);
        }
        if (scene.layout === 'split_top_bottom' && scene.panels.length !== 2) {
          errors.push(`${label}: split_top_bottom requires exactly 2 panels`);
        }
        if (scene.layout === 'tri_stage' && scene.panels.length !== 3) {
          errors.push(`${label}: tri_stage requires exactly 3 panels`);
        }
        scene.panels.forEach((panel, pIdx) => validatePanel(panel, scene.id, pIdx, errors));
      }
    });

    if (errors.length === 0) {
      const estMins = (totalDurationSec / 60).toFixed(2);
      console.log(
        `[OK] Blueprint valid: ${bp.scenes.length} scenes | ${totalWords} words | ${estMins} min`,
      );
    }
  }

  if (errors.length > 0) {
    console.error(`[FAIL] Blueprint validation failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
}

main();
