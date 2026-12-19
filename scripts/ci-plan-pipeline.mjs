import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));
const blueprintPath = path.resolve(ROOT, PROJECT.blueprintPath);
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

function parseArg(name, fallback) {
  const prefix = `--${name}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

function writeGhOutputs(pairs) {
  const ghOutput = process.env.GITHUB_OUTPUT;
  if (!ghOutput) return;
  for (const [k, v] of Object.entries(pairs)) {
    fs.appendFileSync(ghOutput, `${k}=${v}\n`);
  }
}

function planAudio() {
  const scenes = blueprint.scenes || [];
  const maxBatches = PROJECT.cloud?.maxAudioBatches ?? 16;
  const requested = parseArg('audio-batches', 'auto');

  let batchCount;
  if (requested === 'auto' || Number(requested) <= 0) {
    batchCount = Math.min(maxBatches, Math.max(1, Math.ceil(scenes.length / 10)));
  } else {
    batchCount = Math.min(maxBatches, Math.max(1, Math.floor(Number(requested))));
  }
  batchCount = Math.min(batchCount, Math.max(1, scenes.length));

  const base = Math.floor(scenes.length / batchCount);
  const rem = scenes.length % batchCount;
  const include = [];
  let cursor = 0;

  for (let i = 0; i < batchCount; i++) {
    const count = base + (i < rem ? 1 : 0);
    include.push({
      batchIndex: i,
      padIndex: String(i).padStart(3, '0'),
      startScene: cursor,
      endScene: cursor + count,
      sceneCount: count,
    });
    cursor += count;
  }

  const matrix = { include };
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'audio_matrix.json'), JSON.stringify(matrix, null, 2), 'utf8');
  writeGhOutputs({
    audio_batch_count: String(batchCount),
    audio_matrix: JSON.stringify(matrix),
  });
  console.log(`[PLAN-AUDIO] ${scenes.length} scenes split across ${batchCount} parallel TTS runner(s)`);
}

function planVideo() {
  const fps = blueprint.meta?.fps || PROJECT.video?.fps || 24;
  let totalFrames = 0;
  for (const scene of blueprint.scenes || []) {
    const from =
      typeof scene.startInSeconds === 'number'
        ? Math.max(totalFrames, Math.round(scene.startInSeconds * fps))
        : totalFrames;
    const dur = Math.max(12, Math.round((scene.durationInSeconds || 15) * fps));
    totalFrames = from + dur;
  }
  totalFrames = Math.max(24, totalFrames);

  const targetFrames = PROJECT.cloud?.targetFramesPerChunk ?? 5400;
  const maxChunks = PROJECT.cloud?.maxVideoChunks ?? 256;
  const requested = parseArg('chunks', 'auto');
  const boundaryOnly = process.argv.includes('--boundary-only');

  let chunkCount;
  if (requested === 'auto' || Number(requested) <= 0) {
    chunkCount = Math.min(maxChunks, Math.max(1, Math.ceil(totalFrames / targetFrames)));
  } else {
    chunkCount = Math.min(maxChunks, Math.max(1, Math.floor(Number(requested))));
  }
  if (chunkCount > totalFrames) chunkCount = 1;

  const base = Math.floor(totalFrames / chunkCount);
  const rem = totalFrames % chunkCount;
  const allChunks = [];
  let startFrame = 0;

  for (let i = 0; i < chunkCount; i++) {
    const count = base + (i < rem ? 1 : 0);
    const endFrame = startFrame + count - 1;
    allChunks.push({
      index: i,
      padIndex: String(i).padStart(3, '0'),
      startFrame,
      endFrame,
      frameCount: count,
    });
    startFrame = endFrame + 1;
  }

  let selected = allChunks;
  if (boundaryOnly && allChunks.length >= 3) {
    const mid = Math.floor(allChunks.length / 2);
    selected = [allChunks[0], allChunks[mid], allChunks[allChunks.length - 1]].map((c, idx) => ({
      index: idx,
      padIndex: String(idx).padStart(3, '0'),
      startFrame: c.startFrame,
      endFrame: Math.min(c.endFrame, c.startFrame + 119),
      frameCount: Math.min(120, c.frameCount),
      originalChunkIndex: c.index,
    }));
  }

  const matrix = { include: selected };
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'video_matrix.json'),
    JSON.stringify({ totalFrames, fullChunkCount: chunkCount, selectedCount: selected.length, matrix }, null, 2),
    'utf8',
  );
  writeGhOutputs({
    total_frames: String(totalFrames),
    chunk_count: String(selected.length),
    full_chunk_count: String(chunkCount),
    video_matrix: JSON.stringify(matrix),
  });
  console.log(
    `[PLAN-VIDEO] ${totalFrames} total frames (~${(totalFrames / (fps * 60)).toFixed(2)} min) -> ${selected.length} scheduled chunk(s) (full matrix=${chunkCount})`,
  );
}

const stage = parseArg('stage', 'video');
if (stage === 'audio') {
  planAudio();
} else {
  planVideo();
}
