import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));

function findFiles(dir, regex) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findFiles(full, regex));
    else if (regex.test(entry.name)) out.push(full);
  }
  return out.sort((a, b) => path.basename(a).localeCompare(path.basename(b)));
}

function formatChapterTs(totalSec) {
  const secs = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatSrtTime(totalSec) {
  const msTotal = Math.max(0, Math.round(totalSec * 1000));
  const h = Math.floor(msTotal / 3600000);
  const m = Math.floor((msTotal % 3600000) / 60000);
  const s = Math.floor((msTotal % 60000) / 1000);
  const ms = msTotal % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

function main() {
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  const batchesDir = path.join(outDir, 'audio_batches');
  const blueprintPath = path.resolve(ROOT, PROJECT.blueprintPath);
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));
  const fps = blueprint.meta.fps || PROJECT.video.fps || 24;

  const jsonFiles = findFiles(batchesDir, /^batch_\d+\.json$/i);
  const flacFiles = findFiles(batchesDir, /^batch_\d+\.flac$/i);
  if (jsonFiles.length === 0 || flacFiles.length === 0) {
    throw new Error(`Missing batch audio files inside ${batchesDir}`);
  }

  const allUpdates = [];
  for (const jf of jsonFiles) {
    const data = JSON.parse(fs.readFileSync(jf, 'utf8'));
    allUpdates.push(...(data.updates || []));
  }
  allUpdates.sort((a, b) => a.sceneIndex - b.sceneIndex);

  let cursorFrames = 0;
  for (const u of allUpdates) {
    const scene = blueprint.scenes[u.sceneIndex];
    if (!scene) continue;
    scene.startInSeconds = Number((cursorFrames / fps).toFixed(6));
    scene.durationInSeconds = u.durationInSeconds;
    scene.words = u.words || [];
    scene.audioFile = '';
    cursorFrames += u.durationFrames;
  }

  blueprint.meta.masterAudioFile = '';
  fs.writeFileSync(blueprintPath, `${JSON.stringify(blueprint, null, 2)}\n`, 'utf8');

  const concatList = path.join(outDir, 'audio_concat.txt');
  fs.writeFileSync(
    concatList,
    flacFiles.map((f) => `file '${f.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n') + '\n',
    'utf8',
  );
  const masterFlac = path.join(outDir, 'master_vo.flac');
  const res = spawnSync(
    'ffmpeg',
    ['-y', '-f', 'concat', '-safe', '0', '-i', concatList, '-c:a', 'flac', '-compression_level', '5', masterFlac],
    { cwd: ROOT, stdio: 'inherit' },
  );
  if (res.status !== 0) throw new Error('FFmpeg audio batch concat failed');

  const seenChapters = new Set();
  const chapterLines = [];
  const srtCues = [];

  for (const scene of blueprint.scenes) {
    const start = scene.startInSeconds ?? 0;
    const chKey = `${scene.chapterIndex}::${scene.chapterTitle}`;
    if (!seenChapters.has(chKey)) {
      seenChapters.add(chKey);
      const ts = chapterLines.length === 0 ? '00:00' : formatChapterTs(start);
      chapterLines.push(`${ts} ${scene.chapterTitle}`);
    }

    const words = scene.words || [];
    for (let i = 0; i < words.length; i += 7) {
      const slice = words.slice(i, i + 7);
      if (slice.length === 0) continue;
      const cueStart = start + slice[0].start;
      const cueEnd = Math.max(cueStart + 0.25, start + slice[slice.length - 1].end);
      srtCues.push({ start: cueStart, end: cueEnd, text: slice.map((w) => w.word).join(' ') });
    }
  }

  fs.writeFileSync(
    path.join(outDir, 'chapters.txt'),
    `${blueprint.meta.title}\n\nChapters:\n${chapterLines.join('\n')}\n`,
    'utf8',
  );
  fs.writeFileSync(
    path.join(outDir, 'subtitles.srt'),
    srtCues.map((c, i) => `${i + 1}\n${formatSrtTime(c.start)} --> ${formatSrtTime(c.end)}\n${c.text}\n`).join('\n'),
    'utf8',
  );

  console.log(
    `[MERGE-AUDIO] Merged ${flacFiles.length} batch(es) -> ${masterFlac} | Total: ${(
      cursorFrames /
      (fps * 60)
    ).toFixed(2)} min (${cursorFrames} frames)`,
  );
}

main();
