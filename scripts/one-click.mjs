import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const IS_WIN = process.platform === 'win32';
const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));

const args = new Set(process.argv.slice(2));
const skipTts = args.has('--skip-tts');
const skipQa = args.has('--skip-qa');
const skipRender = args.has('--skip-render');
const showCaptions = !args.has('--no-captions');

function runCommand(cmd, cmdArgs, label, captureStderr = false) {
  console.log(`\n==> ${label}`);
  const result = spawnSync(cmd, cmdArgs, {
    cwd: ROOT,
    stdio: captureStderr ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    shell: IS_WIN,
    encoding: 'utf8',
  });

  if (result.error) {
    throw new Error(`${label} failed to spawn: ${result.error.message}`);
  }
  if (result.status !== 0) {
    if (captureStderr && result.stderr) {
      console.error(result.stderr);
    }
    throw new Error(`${label} exited with code ${result.status}`);
  }
  return result;
}

function resolvePythonBin() {
  const venvPy = IS_WIN
    ? path.join(ROOT, '.venv', 'Scripts', 'python.exe')
    : path.join(ROOT, '.venv', 'bin', 'python');
  if (fs.existsSync(venvPy)) {
    return venvPy;
  }
  for (const candidate of ['python', 'py', 'python3']) {
    const check = spawnSync(candidate, ['--version'], {
      stdio: 'ignore',
      shell: IS_WIN,
    });
    if (check.status === 0) {
      return candidate;
    }
  }
  throw new Error('Python executable not found in .venv or PATH.');
}

function parseLoudnormStats(stderrText) {
  const matches = stderrText.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/g);
  if (!matches || matches.length === 0) {
    throw new Error('Failed to parse FFmpeg loudnorm JSON output.');
  }
  return JSON.parse(matches[matches.length - 1]);
}

function masterAudioLoudnorm(inputVideo, outputVideo, masteringCfg) {
  const { targetLUFS, truePeakDB, lra, audioBitrate } = masteringCfg;

  const measureFilter = `loudnorm=I=${targetLUFS}:TP=${truePeakDB}:LRA=${lra}:print_format=json`;
  const pass1 = runCommand(
    'ffmpeg',
    ['-y', '-i', inputVideo, '-af', measureFilter, '-f', 'null', IS_WIN ? 'NUL' : '/dev/null'],
    'FFmpeg Loudness Pass 1 (Measure EBU R128)',
    true,
  );

  const stats = parseLoudnormStats(pass1.stderr || '');
  const applyFilter = [
    `loudnorm=I=${targetLUFS}`,
    `TP=${truePeakDB}`,
    `LRA=${lra}`,
    `measured_I=${stats.input_i}`,
    `measured_LRA=${stats.input_lra}`,
    `measured_TP=${stats.input_tp}`,
    `measured_thresh=${stats.input_thresh}`,
    `offset=${stats.target_offset}`,
    'linear=true',
    'print_format=summary',
  ].join(':');

  runCommand(
    'ffmpeg',
    [
      '-y',
      '-i',
      inputVideo,
      '-c:v',
      'copy',
      '-af',
      applyFilter,
      '-c:a',
      'aac',
      '-b:a',
      audioBitrate,
      '-ar',
      '48000',
      '-movflags',
      '+faststart',
      outputVideo,
    ],
    `FFmpeg Loudness Pass 2 (Master to ${targetLUFS} LUFS)`,
  );
}

function main() {
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  const qaDir = path.join(outDir, 'qa');
  fs.mkdirSync(outDir, { recursive: true });
  fs.mkdirSync(qaDir, { recursive: true });

  runCommand('npx', ['tsx', 'scripts/validate-blueprint.ts'], 'Step 1/5: Validate Blueprint');

  if (!skipTts) {
    const pyBin = resolvePythonBin();
    runCommand(pyBin, ['scripts/tts_sync.py'], 'Step 2/5: Local Kokoro TTS + faster-whisper Sync');
  }

  const blueprintPath = path.resolve(ROOT, PROJECT.blueprintPath);
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
  const propsPath = path.join(outDir, 'render_props.json');
  fs.writeFileSync(
    propsPath,
    JSON.stringify({ blueprint, showCaptions }, null, 2),
    'utf8',
  );

  if (!skipQa && blueprint.scenes.length > 0) {
    const fps = blueprint.meta.fps || 30;
    const firstMid = Math.max(15, Math.round((blueprint.scenes[0].durationInSeconds * fps) / 2));
    runCommand(
      'npx',
      [
        'remotion',
        'still',
        PROJECT.entryPoint,
        PROJECT.compositionId,
        path.join(qaDir, 'qa_first_scene.png'),
        `--frame=${firstMid}`,
        `--props=${propsPath}`,
      ],
      'Step 3/5: Visual QA Frame Smoke Check',
    );
  }

  const rawVideoPath = path.resolve(ROOT, PROJECT.rawVideoPath);
  const finalVideoPath = path.resolve(ROOT, PROJECT.finalVideoPath);

  if (!skipRender) {
    runCommand(
      'npx',
      [
        'remotion',
        'render',
        PROJECT.entryPoint,
        PROJECT.compositionId,
        rawVideoPath,
        `--codec=${PROJECT.video.codec}`,
        `--crf=${PROJECT.video.crf}`,
        `--concurrency=${PROJECT.video.concurrency}`,
        '--pixel-format=yuv420p',
        `--props=${propsPath}`,
      ],
      'Step 4/5: Single-Pass Remotion 1080p Render',
    );
  }

  masterAudioLoudnorm(rawVideoPath, finalVideoPath, PROJECT.mastering);

  const stats = fs.statSync(finalVideoPath);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\n[DONE] Final mastered video: ${finalVideoPath} (${sizeMB} MB)`);
}

try {
  main();
} catch (err) {
  console.error(`\n[PIPELINE FAILED] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
