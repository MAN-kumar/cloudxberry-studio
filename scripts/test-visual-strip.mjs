import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const IS_WIN = process.platform === 'win32';
const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));
const bp = JSON.parse(fs.readFileSync(path.resolve(ROOT, PROJECT.blueprintPath), 'utf8'));

function quoteWin(a) {
  return /[\s"&|<>^()]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a;
}

function runNpx(args) {
  const res = IS_WIN
    ? spawnSync(['npx', ...args].map(quoteWin).join(' '), { cwd: ROOT, stdio: 'inherit', shell: true })
    : spawnSync('npx', args, { cwd: ROOT, stdio: 'inherit', shell: false });
  if (res.status !== 0) throw new Error(`npx ${args.join(' ')} failed`);
}

function main() {
  const qaDir = path.resolve(ROOT, PROJECT.outputDir, 'qa_strip');
  fs.mkdirSync(qaDir, { recursive: true });

  const cleanBp = structuredClone(bp);
  cleanBp.meta.masterAudioFile = '';
  cleanBp.scenes.forEach((s) => { s.audioFile = ''; });

  const propsPath = path.join(qaDir, 'strip_props.json');
  fs.writeFileSync(propsPath, JSON.stringify({ blueprint: cleanBp, showCaptions: false }, null, 2));

  const fps = cleanBp.meta.fps || 24;
  let cursor = 0;

  for (const scene of cleanBp.scenes.slice(0, 4)) {
    const durFrames = Math.max(24, Math.round(scene.durationInSeconds * fps));
    const earlyFrame = cursor + Math.min(durFrames - 2, Math.round(durFrames * 0.25));
    const lateFrame = cursor + Math.min(durFrames - 2, Math.round(durFrames * 0.78));

    for (const [label, frameNum] of [['early', earlyFrame], ['late', lateFrame]]) {
      const outPng = path.join(qaDir, `${scene.id}_${label}_f${frameNum}.png`);
      console.log(`==> Rendering QA snapshot ${path.basename(outPng)}`);
      runNpx([
        'remotion', 'still', PROJECT.entryPoint, PROJECT.compositionId, outPng,
        `--frame=${frameNum}`, `--props=${propsPath}`,
      ]);
    }
    cursor += durFrames;
  }

  console.log(`\n[PASS] Tier 2 visual strip complete. Inspect PNGs inside: ${qaDir}`);
}

main();
