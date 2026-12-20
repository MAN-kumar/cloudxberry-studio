import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { findPhraseTimeSec, resolveSceneBeats } from '../src/engine/useBeat';
import { MODE_PALETTES, resolvePalette } from '../src/engine/palettes';
import { computeSceneSchedule } from '../src/compositions/ExplainerVideo';
import { CUSTOM_SCENE_REGISTRY } from '../src/scenes/registry';
import type { EpisodeBlueprint, VisualMode } from '../src/types/episode';

// 1. Beat phrase matching test
const sampleWords = [
  { word: 'When', start: 0.0, end: 0.2 },
  { word: 'the', start: 0.2, end: 0.35 },
  { word: 'database', start: 0.4, end: 0.9 },
  { word: 'buckles,', start: 0.95, end: 1.45 },
  { word: 'add', start: 1.6, end: 1.8 },
  { word: 'Redis.', start: 1.85, end: 2.3 },
];

const hit = findPhraseTimeSec(sampleWords, 'database buckles');
assert.equal(hit, 0.4, 'Exact phrase trigger should match punctuation-normalized start time');

const beats = resolveSceneBeats(
  [
    { id: 'b1', triggerPhrase: 'database buckles' },
    { id: 'b2', triggerPhrase: 'add Redis' },
  ],
  sampleWords,
  10,
  24,
  30,
);
assert.equal(beats[0].isActive, true, 'Beat 1 should be active at frame 30 (1.25s)');
assert.equal(beats[1].isActive, false, 'Beat 2 (1.6s = frame 38) should not yet be active at frame 30');

// 2. All 6 visual modes must resolve clean palettes
const allModes: VisualMode[] = [
  'living_canvas',
  'whiteboard_evolution',
  'narrative_system_story',
  'cinematic_story',
  'sleep_lecture',
  'editorial_hybrid',
];
for (const mode of allModes) {
  assert.ok(MODE_PALETTES[mode], `Missing MODE_PALETTES entry for ${mode}`);
  const pal = resolvePalette(mode);
  assert.ok(pal.canvas && pal.accent && pal.ink, `Incomplete palette for ${mode}`);
}

// 3. Registry & schedule check
assert.ok(CUSTOM_SCENE_REGISTRY.SampleCustomMetaphor, 'SampleCustomMetaphor must remain registered');
const bp = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'src/data/blueprint.json'), 'utf8'),
) as EpisodeBlueprint;
const { schedule, totalFrames } = computeSceneSchedule(bp, bp.meta.fps);
assert.ok(schedule.length === bp.scenes.length && totalFrames > 0, 'Schedule must map every scene');

console.log('[PASS] Tier 1 unit tests passed (beat-sync, all 6 modes, custom registry, timeline schedule).');
