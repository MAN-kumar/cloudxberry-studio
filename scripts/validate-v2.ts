import fs from 'node:fs';
import path from 'node:path';
import type { EpisodeBlueprint, VisualMode } from '../src/types/episode';
import { CUSTOM_SCENE_REGISTRY } from '../src/scenes/registry';

const VALID_MODES = new Set<VisualMode>([
  'living_canvas',
  'whiteboard_evolution',
  'narrative_system_story',
  'cinematic_story',
  'sleep_lecture',
  'editorial_hybrid',
]);

const VALID_KINDS = new Set([
  'milestone_card',
  'story_stage',
  'living_canvas',
  'data_story',
  'kinetic_statement',
  'custom_tsx',
]);

function main(): void {
  const projectCfg = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'project.json'), 'utf8'),
  ) as { blueprintPath: string };
  const blueprintPath = path.resolve(process.cwd(), projectCfg.blueprintPath);

  if (!fs.existsSync(blueprintPath)) {
    console.error(`[FAIL] Missing blueprint: ${blueprintPath}`);
    process.exit(1);
  }

  const rawText = fs.readFileSync(blueprintPath, 'utf8');
  const bp = JSON.parse(rawText) as EpisodeBlueprint;
  const errors: string[] = [];
  const warnings: string[] = [];

  if (bp.schemaVersion !== 2) {
    errors.push(`Expected schemaVersion: 2, got ${String((bp as { schemaVersion?: unknown }).schemaVersion)}`);
  }

  if (/STOREFRONT PREVIEW/i.test(rawText)) {
    errors.push('Legacy template artifact "STOREFRONT PREVIEW" detected in blueprint.');
  }

  if (!bp.meta || !VALID_MODES.has(bp.meta.mode)) {
    errors.push(`Invalid meta.mode: "${bp.meta?.mode}"`);
  }

  if (!bp.meta?.voice?.trim()) {
    errors.push('meta.voice must specify a valid Kokoro voice ID (e.g. am_adam, bm_george, af_heart)');
  }

  if (bp.meta?.mode === 'sleep_lecture' && bp.meta.showCaptions === true) {
    warnings.push('sleep_lecture mode usually sets showCaptions: false for a calm screen');
  }

  if (!Array.isArray(bp.scenes) || bp.scenes.length === 0) {
    errors.push('scenes must be a non-empty array');
  } else {
    const seenIds = new Set<string>();
    let totalSec = 0;
    let totalWords = 0;

    bp.scenes.forEach((scene, idx) => {
      const tag = `Scene[${idx}] "${scene.id ?? 'UNKNOWN'}"`;
      if (!scene.id?.trim()) errors.push(`${tag}: missing id`);
      if (seenIds.has(scene.id)) errors.push(`${tag}: duplicate scene id`);
      seenIds.add(scene.id);

      if (scene.mode && !VALID_MODES.has(scene.mode)) {
        errors.push(`${tag}: invalid mode "${scene.mode}"`);
      }

      if (!scene.narration?.trim()) {
        errors.push(`${tag}: missing narration`);
      } else {
        if (/[`*#]/.test(scene.narration)) {
          errors.push(`${tag}: narration contains raw markdown symbols (*, #, backticks)`);
        }
        totalWords += scene.narration.trim().split(/\s+/).length;
      }

      if (typeof scene.durationInSeconds !== 'number' || scene.durationInSeconds <= 0) {
        errors.push(`${tag}: durationInSeconds must be > 0`);
      } else {
        totalSec += scene.durationInSeconds;
      }

      if (!scene.visual || !VALID_KINDS.has(scene.visual.kind)) {
        errors.push(`${tag}: invalid visual.kind "${scene.visual?.kind}"`);
      } else {
        const visualData = scene.visual.data as { beats?: unknown[] };
        if (
          scene.visual.kind !== 'milestone_card' &&
          scene.durationInSeconds >= 12 &&
          (!Array.isArray(visualData.beats) || visualData.beats.length < 2)
        ) {
          warnings.push(
            `${tag}: ${scene.durationInSeconds}s scene has fewer than 2 beat triggers (add beats to avoid static visuals)`,
          );
        }

        if (scene.visual.kind === 'living_canvas') {
          const ids = new Set(scene.visual.data.nodes.map((n) => n.id));
          for (const edge of scene.visual.data.edges) {
            if (!ids.has(edge.from) || !ids.has(edge.to)) {
              errors.push(`${tag}: living_canvas edge "${edge.id}" references missing node`);
            }
          }
        }

        if (scene.visual.kind === 'custom_tsx') {
          const compName = scene.visual.data.componentName;
          if (!compName || !Object.prototype.hasOwnProperty.call(CUSTOM_SCENE_REGISTRY, compName)) {
            errors.push(
              `${tag}: custom_tsx componentName "${compName}" is not registered in src/scenes/registry.ts`,
            );
          }
        }
      }
    });

    if (errors.length === 0) {
      console.log(
        `[OK] v2.1 Blueprint valid: ${bp.scenes.length} scenes | ${totalWords} words | ${(
          totalSec / 60
        ).toFixed(2)} min | mode=${bp.meta.mode}`,
      );
    }
  }

  for (const w of warnings) {
    console.warn(`[WARN] ${w}`);
  }

  if (errors.length > 0) {
    console.error(`[FAIL] Validation failed with ${errors.length} error(s):`);
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
  }
}

main();
