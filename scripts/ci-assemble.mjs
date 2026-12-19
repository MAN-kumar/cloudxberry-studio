import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const IS_WIN = process.platform === 'win32';
const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));

function run(cmd, args, label, captureStderr = false) {
  console.log(`\n==> ${label}`);
  const result = spawnSync(cmd, args, {
    cwd: ROOT,
    stdio: captureStderr ? ['ignore', 'pipe', 'pipe'] : 'inherit',
    shell: false,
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

function parseLoudnormStats(stderrText) {
  const matches = stderrText.match(/\{[\s\S]*?"input_i"[\s\S]*?\}/g);
  if (!matches || matches.length === 0) {
    throw new Error('Failed to parse FFmpeg loudnorm JSON output.');
  }
  return JSON.parse(matches[matches.length - 1]);
}

function formatChapterTimestamp(totalSeconds) {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function formatSrtTime(totalSeconds) {
  const msTotal = Math.max(0, Math.round(totalSeconds * 1000));
  const hrs = Math.floor(msTotal / 3600000);
  const mins = Math.floor((msTotal % 3600000) / 60000);
  const secs = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function buildTimeline(scenes) {
  let cursor = 0;
  return scenes.map((scene) => {
    const start =
      typeof scene.startInSeconds === 'number'
        ? Math.max(cursor, scene.startInSeconds)
        : cursor;
    const duration = Math.max(0.5, Number(scene.durationInSeconds) || 15);
    cursor = start + duration;
    return { scene, start, duration };
  });
}

function buildChapters(blueprint, timeline) {
  const entries = [];
  const seen = new Set();
  for (const item of timeline) {
    const key = `${item.scene.chapterIndex}::${item.scene.chapterLabel}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const label = item.scene.chapterLabel.replace(/^\d+\s*[-:.]?\s*/, '').trim();
    const ts = entries.length === 0 ? '00:00' : formatChapterTimestamp(item.start);
    entries.push(`${ts} ${label || item.scene.title}`);
  }
  return [
    blueprint.meta.title,
    '',
    blueprint.meta.topic,
    '',
    'Chapters:',
    ...entries,
    '',
  ].join('\n');
}

function buildSrt(timeline) {
  const cues = [];
  const maxWords = 8;
  const maxChars = 46;
  const maxGap = 0.65;

  for (const { scene, start, duration } of timeline) {
    const words = Array.isArray(scene.words) ? scene.words : [];
    if (words.length > 0) {
      let bucket = [];
      let chars = 0;
      const flush = () => {
        if (bucket.length === 0) return;
        const s = start + bucket[0].start;
        const e = Math.max(s + 0.25, start + bucket[bucket.length - 1].end);
        cues.push({ start: s, end: e, text: bucket.map((w) => w.word).join(' ') });
        bucket = [];
        chars = 0;
      };
      for (const w of words) {
        const token = String(w.word || '').trim();
        if (!token) continue;
        const prev = bucket[bucket.length - 1];
        if (
          (prev && w.start - prev.end > maxGap) ||
          bucket.length >= maxWords ||
          (bucket.length > 0 && chars + token.length + 1 > maxChars)
        ) {
          flush();
        }
        bucket.push({ word: token, start: Number(w.start) || 0, end: Number(w.end) || 0 });
        chars += token.length + 1;
        if (/[.?!]$/.test(token) && bucket.length >= 4) flush();
      }
      flush();
    } else if (scene.narration) {
      const tokens = scene.narration.trim().split(/\s+/).filter(Boolean);
      const chunks = [];
      for (let i = 0; i < tokens.length; i += maxWords) {
        chunks.push(tokens.slice(i, i + maxWords).join(' '));
      }
      const slice = duration / Math.max(1, chunks.length);
      chunks.forEach((text, i) => {
        cues.push({ start: start + i * slice, end: start + (i + 1) * slice - 0.05, text });
      });
    }
  }

  return cues
    .map((c, i) => `${i + 1}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${c.text}\n`)
    .join('\n');
}

function findChunksRecursive(dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...findChunksRecursive(full));
    } else if (/^chunk_\d+\.mp4$/i.test(entry.name)) {
      found.push(full);
    }
  }
  return found.sort((a, b) => path.basename(a).localeCompare(path.basename(b)));
}

function main() {
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  const chunksDir = path.join(outDir, 'chunks');
  const finalVideoPath = path.resolve(ROOT, PROJECT.finalVideoPath);
  fs.mkdirSync(outDir, { recursive: true });

  const chunkFiles = findChunksRecursive(chunksDir);
  if (chunkFiles.length === 0) {
    throw new Error(`No chunk_*.mp4 files found inside ${chunksDir}`);
  }
  console.log(`[ASSEMBLE] Found ${chunkFiles.length} video chunk(s)`);

  const concatListPath = path.join(outDir, 'concat_list.txt');
  const concatLines = chunkFiles.map(
    (f) => `file '${f.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`,
  );
  fs.writeFileSync(concatListPath, `${concatLines.join('\n')}\n`, 'utf8');

  const stitchedSilentPath = path.join(outDir, 'stitched_silent.mp4');
  run(
    'ffmpeg',
    [
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      concatListPath,
      '-c:v',
      'copy',
      '-an',
      stitchedSilentPath,
    ],
    'FFmpeg Lossless Video Chunk Concat',
  );

  const flacPath = path.join(outDir, 'master_vo.flac');
  const wavPath = path.resolve(ROOT, 'public', PROJECT.masterAudioRelPath);
  const audioInput = fs.existsSync(flacPath) ? flacPath : wavPath;
  if (!fs.existsSync(audioInput)) {
    throw new Error(`Master audio not found at ${flacPath} or ${wavPath}`);
  }

  const { targetLUFS, truePeakDB, lra, audioBitrate } = PROJECT.mastering;
  const measureFilter = `loudnorm=I=${targetLUFS}:TP=${truePeakDB}:LRA=${lra}:print_format=json`;
  const pass1 = run(
    'ffmpeg',
    ['-y', '-i', audioInput, '-af', measureFilter, '-f', 'null', IS_WIN ? 'NUL' : '/dev/null'],
    'FFmpeg Loudness Pass 1 (Measure Master Audio)',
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

  run(
    'ffmpeg',
    [
      '-y',
      '-i',
      stitchedSilentPath,
      '-i',
      audioInput,
      '-map',
      '0:v:0',
      '-map',
      '1:a:0',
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
      '-shortest',
      '-movflags',
      '+faststart',
      finalVideoPath,
    ],
    `FFmpeg Mux + Loudness Pass 2 (${targetLUFS} LUFS Master)`,
  );

  const blueprint = JSON.parse(
    fs.readFileSync(path.resolve(ROOT, PROJECT.blueprintPath), 'utf8'),
  );
  const timeline = buildTimeline(blueprint.scenes || []);
  const totalSec = timeline.reduce((sum, item) => sum + item.duration, 0);

  const chaptersText = buildChapters(blueprint, timeline);
  fs.writeFileSync(path.join(outDir, 'chapters.txt'), chaptersText, 'utf8');
  fs.writeFileSync(path.join(outDir, 'subtitles.srt'), buildSrt(timeline), 'utf8');

  const sizeMB = (fs.statSync(finalVideoPath).size / (1024 * 1024)).toFixed(2);
  const releaseNotes = [
    `# ${blueprint.meta.title}`,
    '',
    `- **Duration:** ${(totalSec / 60).toFixed(2)} minutes (${blueprint.scenes.length} scenes)`,
    `- **Resolution:** ${blueprint.meta.width}x${blueprint.meta.height} @ ${blueprint.meta.fps}fps`,
    `- **Audio Master:** ${targetLUFS} LUFS (EBU R128 2-pass)`,
    `- **File Size:** ${sizeMB} MB`,
    '',
    '## YouTube Chapters',
    '```text',
    chaptersText.trim(),
    '```',
  ].join('\n');
  fs.writeFileSync(path.join(outDir, 'release_notes.md'), `${releaseNotes}\n`, 'utf8');

  console.log(`\n[DONE] Assembled master video: ${finalVideoPath} (${sizeMB} MB)`);
}

try {
  main();
} catch (err) {
  console.error(`[ASSEMBLE FAILED] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
