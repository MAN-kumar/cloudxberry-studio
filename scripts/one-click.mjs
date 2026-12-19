import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const IS_WIN = process.platform === 'win32';
const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));
const args = new Set(process.argv.slice(2));

function quoteWin(a) {
  return /[\s"&|<>^()]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a;
}

function run(cmd, cmdArgs, label) {
  console.log(`\n==> ${label}`);
  const useShell = IS_WIN && (cmd === 'npx' || cmd === 'npm');
  const res = useShell
    ? spawnSync([cmd, ...cmdArgs].map(quoteWin).join(' '), { cwd: ROOT, stdio: 'inherit', shell: true })
    : spawnSync(cmd, cmdArgs, { cwd: ROOT, stdio: 'inherit', shell: false });
  if (res.status !== 0) throw new Error(`${label} exited with code ${res.status}`);
}

function resolvePython() {
  const venv = IS_WIN ? path.join(ROOT, '.venv', 'Scripts', 'python.exe') : path.join(ROOT, '.venv', 'bin', 'python');
  return fs.existsSync(venv) ? venv : 'python';
}

function main() {
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  fs.mkdirSync(outDir, { recursive: true });

  run('npx', ['tsx', 'scripts/validate-v2.ts'], 'Step 1/3: Validate v2 Blueprint');
  if (!args.has('--skip-tts')) {
    run(resolvePython(), ['scripts/tts_sync.py'], 'Step 2/3: Kokoro TTS + faster-whisper Sync');
  }

  const bp = JSON.parse(fs.readFileSync(path.resolve(ROOT, PROJECT.blueprintPath), 'utf8'));
  const propsPath = path.join(outDir, 'render_props.json');
  fs.writeFileSync(propsPath, JSON.stringify({ blueprint: bp, showCaptions: !args.has('--no-captions') }, null, 2));

  run(
    'npx',
    [
      'remotion', 'render', PROJECT.entryPoint, PROJECT.compositionId,
      path.resolve(ROOT, PROJECT.finalVideoPath),
      `--codec=${PROJECT.video.codec}`,
      `--crf=${PROJECT.video.crf}`,
      `--image-format=${PROJECT.video.imageFormat}`,
      `--jpeg-quality=${PROJECT.video.jpegQuality}`,
      `--concurrency=${PROJECT.video.concurrency}`,
      '--pixel-format=yuv420p',
      `--props=${propsPath}`,
    ],
    'Step 3/3: Local Remotion Render',
  );
  console.log(`\n[DONE] Local output written to ${PROJECT.finalVideoPath}`);
}

try {
  main();
} catch (err) {
  console.error(`[PIPELINE FAILED] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
