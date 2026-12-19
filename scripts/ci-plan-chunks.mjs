import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));
const blueprintPath = path.resolve(ROOT, PROJECT.blueprintPath);
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

const MAX_MATRIX_CHUNKS = 256;
const TARGET_FRAMES_PER_CHUNK = 6000;

function parseArg(name, fallback) {
  const prefix = `--${name}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

function computeTotalFrames(bp) {
  const fps = bp.meta?.fps || PROJECT.video?.fps || 30;
  let cursor = 0;

  for (const scene of bp.scenes || []) {
    const from =
      typeof scene.startInSeconds === 'number'
        ? Math.max(cursor, Math.round(scene.startInSeconds * fps))
        : cursor;
    const durationInFrames = Math.max(15, Math.round((scene.durationInSeconds || 15) * fps));
    cursor = from + durationInFrames;
  }

  return Math.max(30, cursor);
}

function main() {
  const totalFrames = computeTotalFrames(blueprint);
  const chunksArg = parseArg('chunks', 'auto');

  let chunkCount;
  if (chunksArg === 'auto' || chunksArg === '' || Number(chunksArg) <= 0) {
    chunkCount = Math.min(
      MAX_MATRIX_CHUNKS,
      Math.max(1, Math.ceil(totalFrames / TARGET_FRAMES_PER_CHUNK)),
    );
  } else {
    chunkCount = Math.min(MAX_MATRIX_CHUNKS, Math.max(1, Math.floor(Number(chunksArg))));
  }

  if (chunkCount > totalFrames) {
    chunkCount = 1;
  }

  const baseSize = Math.floor(totalFrames / chunkCount);
  const remainder = totalFrames % chunkCount;

  const include = [];
  let startFrame = 0;

  for (let i = 0; i < chunkCount; i++) {
    const count = baseSize + (i < remainder ? 1 : 0);
    const endFrame = startFrame + count - 1;
    include.push({
      index: i,
      padIndex: String(i).padStart(3, '0'),
      startFrame,
      endFrame,
      frameCount: count,
    });
    startFrame = endFrame + 1;
  }

  const matrixObj = { include };
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, 'ci_matrix.json'),
    JSON.stringify({ totalFrames, chunkCount, matrix: matrixObj }, null, 2),
    'utf8',
  );

  const ghOutput = process.env.GITHUB_OUTPUT;
  if (ghOutput) {
    fs.appendFileSync(ghOutput, `total_frames=${totalFrames}\n`);
    fs.appendFileSync(ghOutput, `chunk_count=${chunkCount}\n`);
    fs.appendFileSync(ghOutput, `matrix=${JSON.stringify(matrixObj)}\n`);
  }

  const fps = blueprint.meta?.fps || PROJECT.video?.fps || 30;
  console.log(
    `[CI-PLAN] Planned ${chunkCount} parallel chunk(s) for ${totalFrames} frames (~${(
      totalFrames /
      (fps * 60)
    ).toFixed(2)} min)`,
  );
  for (const c of include) {
    console.log(
      `  - chunk_${c.padIndex}: frames ${c.startFrame}-${c.endFrame} (${c.frameCount} frames)`,
    );
  }
}

main();