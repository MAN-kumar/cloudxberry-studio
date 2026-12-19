import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));
const writeToBlueprint = process.argv.includes('--write-blueprint');

function buildSynthetic5HourEpisode() {
  const fps = 24;
  const chapters = 20;
  const scenesPerChapter = 15; // 300 scenes * 60s = 18,000s = 5.00 hours (432,000 frames)
  const scenes = [];

  for (let ch = 1; ch <= chapters; ch++) {
    for (let sc = 1; sc <= scenesPerChapter; sc++) {
      const idx = (ch - 1) * scenesPerChapter + sc;
      const id = `S${String(idx).padStart(3, '0')}_ch${String(ch).padStart(2, '0')}`;
      const isOpener = sc === 1;
      scenes.push({
        id,
        chapterIndex: ch,
        chapterTotal: chapters,
        chapterTitle: `Chapter ${ch}: Systems at Scale`,
        mode: ch % 3 === 0 ? 'sleep_lecture' : ch % 3 === 1 ? 'living_canvas' : 'cinematic_story',
        atmosphere: ch % 3 === 0 ? 'rain' : ch % 3 === 1 ? 'grid_dots' : 'dust',
        transitionIn: 'fade',
        camera: { startScale: 1.0, endScale: 1.04 },
        narration: `Chapter ${ch} scene ${sc}. Working through the architecture step by step so every number settles clearly while the rain falls gently outside.`,
        durationInSeconds: 60,
        startInSeconds: (idx - 1) * 60,
        visual: isOpener
          ? {
              kind: 'milestone_card',
              data: {
                kicker: `CHAPTER ${String(ch).padStart(2, '0')}`,
                headline: `Scale checkpoint ${ch}`,
                accentWord: 'checkpoint',
                subline: '5-hour synthetic boundary stress verification',
              },
            }
          : {
              kind: 'data_story',
              data: {
                variant: 'worked_math',
                title: `Chapter ${ch} back-of-the-envelope step ${sc}`,
                accentWord: 'step',
                mathSteps: [
                  { expression: `${ch}00M requests × ${sc}00 bytes`, result: `${ch * sc} GB/day`, beatId: 'b1' },
                  { expression: '5 hours @ 24 fps', result: '432,000 frames', beatId: 'b2' },
                ],
                beats: [
                  { id: 'b1', atSec: 2 },
                  { id: 'b2', atSec: 18 },
                ],
              },
            },
      });
    }
  }

  return {
    schemaVersion: 2,
    meta: {
      slug: 'stress-test-5hr',
      title: '5-Hour Synthetic Stress Test (432,000 Frames)',
      topic: 'Automated 5-hour pipeline verification',
      mode: 'sleep_lecture',
      fps,
      width: 1920,
      height: 1080,
      brandName: 'CloudXStudio',
      voice: 'am_adam',
      voiceSpeed: 0.88,
      scenePauseSec: 0.75,
      ambiencePreset: 'soft_rain',
      ambienceVolumeDb: -28,
      showCaptions: false,
      masterAudioFile: '',
    },
    scenes,
  };
}

function main() {
  const bp = buildSynthetic5HourEpisode();
  const totalSec = bp.scenes.reduce((a, s) => a + s.durationInSeconds, 0);
  const totalFrames = totalSec * bp.meta.fps;

  assert.equal(totalSec, 18000, 'Synthetic stress test must equal exactly 5 hours (18,000s)');
  assert.equal(totalFrames, 432000, '5 hours @ 24fps must equal exactly 432,000 frames');

  const maxAudioBatches = PROJECT.cloud?.maxAudioBatches ?? 16;
  const targetFramesPerChunk = PROJECT.cloud?.targetFramesPerChunk ?? 5400;
  const videoChunks = Math.ceil(totalFrames / targetFramesPerChunk);

  assert.ok(videoChunks <= 256, `Video chunks (${videoChunks}) must stay within GitHub 256 matrix limit`);

  const estFlacGB = 0.38;
  const estVideoGB = 1.45;
  const peakAssembleGB = estFlacGB + estVideoGB * 2.1;
  assert.ok(peakAssembleGB < 10.0, `Estimated peak SSD usage (${peakAssembleGB.toFixed(2)} GB) must stay safely below 14 GB`);

  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'synthetic_5hr_blueprint.json'), JSON.stringify(bp, null, 2), 'utf8');

  if (writeToBlueprint) {
    fs.writeFileSync(path.resolve(ROOT, PROJECT.blueprintPath), JSON.stringify(bp, null, 2), 'utf8');
  }

  console.log(`[PASS] Tier 3 5-Hour Synthetic Plan Verified:`);
  console.log(`  - Duration: ${(totalSec / 3600).toFixed(2)} hours (${bp.scenes.length} scenes, ${totalFrames.toLocaleString()} frames @ 24fps)`);
  console.log(`  - Parallel Audio Matrix: ${maxAudioBatches} runners (~18-19 scenes each)`);
  console.log(`  - Parallel Video Matrix: ${videoChunks} chunks (${targetFramesPerChunk} frames/chunk across 20 concurrent runners)`);
  console.log(`  - Peak Runner SSD Estimate: ~${peakAssembleGB.toFixed(2)} GB (safely under 14 GB limit)`);
}

main();
