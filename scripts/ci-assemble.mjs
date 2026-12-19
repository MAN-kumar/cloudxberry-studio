import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));

function run(cmd, args, label) {
  console.log(`\n==> ${label}`);
  const res = spawnSync(cmd, args, { cwd: ROOT, stdio: 'inherit', shell: false });
  if (res.error) throw new Error(`${label} failed: ${res.error.message}`);
  if (res.status !== 0) throw new Error(`${label} exited with code ${res.status}`);
}

function findChunks(dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...findChunks(full));
    else if (/^chunk_\d+\.mp4$/i.test(entry.name)) found.push(full);
  }
  return found.sort((a, b) => path.basename(a).localeCompare(path.basename(b)));
}

function main() {
  const outDir = path.resolve(ROOT, PROJECT.outputDir);
  const chunksDir = path.join(outDir, 'chunks');
  const finalVideoPath = path.resolve(ROOT, PROJECT.finalVideoPath);
  const blueprint = JSON.parse(fs.readFileSync(path.resolve(ROOT, PROJECT.blueprintPath), 'utf8'));

  const chunkFiles = findChunks(chunksDir);
  if (chunkFiles.length === 0) throw new Error(`No chunk_*.mp4 found in ${chunksDir}`);
  console.log(`[ASSEMBLE] Stitching ${chunkFiles.length} chunk(s)...`);

  const concatList = path.join(outDir, 'video_concat.txt');
  fs.writeFileSync(
    concatList,
    chunkFiles.map((f) => `file '${f.replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n') + '\n',
    'utf8',
  );

  const stitchedSilent = path.join(outDir, 'stitched_silent.mp4');
  run(
    'ffmpeg',
    ['-y', '-f', 'concat', '-safe', '0', '-i', concatList, '-c:v', 'copy', '-an', stitchedSilent],
    'Step 1/3: Lossless Video Concat (-c:v copy)',
  );

  for (const f of chunkFiles) {
    try { fs.unlinkSync(f); } catch {}
  }

  const audioInput = path.join(outDir, 'master_vo.flac');
  if (!fs.existsSync(audioInput)) {
    throw new Error(`Missing merged master audio at ${audioInput}`);
  }

  const preset = blueprint.meta.ambiencePreset || PROJECT.ambience?.preset || 'none';
  const ambienceFile = blueprint.meta.ambienceFile || PROJECT.ambience?.file || '';
  const volDb = blueprint.meta.ambienceVolumeDb ?? PROJECT.ambience?.volumeDb ?? -28;
  const bitrate = PROJECT.mastering?.audioBitrate || '192k';

  const hasCustomAmbienceFile = ambienceFile && fs.existsSync(path.resolve(ROOT, ambienceFile));

  if (hasCustomAmbienceFile) {
    run(
      'ffmpeg',
      [
        '-y',
        '-i', stitchedSilent,
        '-i', audioInput,
        '-stream_loop', '-1', '-i', path.resolve(ROOT, ambienceFile),
        '-filter_complex', `[2:a]volume=${volDb}dB[amb];[1:a][amb]amix=inputs=2:duration=first:normalize=0[aout]`,
        '-map', '0:v:0', '-map', '[aout]',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', bitrate, '-ar', '48000',
        '-shortest', '-movflags', '+faststart', finalVideoPath,
      ],
      `Step 2/3: Mux Video + Voice + Custom Ambience (${volDb} dB)`,
    );
  } else if (preset !== 'none') {
    const noiseFilter =
      preset === 'soft_rain'
        ? `anoisesrc=c=pink:r=48000:a=0.12,highpass=f=320,lowpass=f=2400,volume=${volDb}dB[amb]`
        : preset === 'deep_night'
          ? `anoisesrc=c=brown:r=48000:a=0.15,lowpass=f=500,volume=${volDb}dB[amb]`
          : `anoisesrc=c=brown:r=48000:a=0.1,lowpass=f=900,volume=${volDb}dB[amb]`;
    run(
      'ffmpeg',
      [
        '-y',
        '-i', stitchedSilent,
        '-i', audioInput,
        '-filter_complex', `${noiseFilter};[1:a][amb]amix=inputs=2:duration=first:normalize=0[aout]`,
        '-map', '0:v:0', '-map', '[aout]',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', bitrate, '-ar', '48000',
        '-shortest', '-movflags', '+faststart', finalVideoPath,
      ],
      `Step 2/3: Mux Video + Voice + Procedural Ambience (${preset} @ ${volDb} dB)`,
    );
  } else {
    run(
      'ffmpeg',
      [
        '-y',
        '-i', stitchedSilent,
        '-i', audioInput,
        '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', bitrate, '-ar', '48000',
        '-shortest', '-movflags', '+faststart', finalVideoPath,
      ],
      'Step 2/3: Mux Video + Pre-Mastered Voiceover',
    );
  }

  try { fs.unlinkSync(stitchedSilent); } catch {}

  const sizeMB = (fs.statSync(finalVideoPath).size / (1024 * 1024)).toFixed(2);
  const chaptersPath = path.join(outDir, 'chapters.txt');
  const chaptersText = fs.existsSync(chaptersPath) ? fs.readFileSync(chaptersPath, 'utf8') : '';
  const totalSec = (blueprint.scenes || []).reduce((acc, s) => acc + (s.durationInSeconds || 0), 0);

  const notes = [
    `# ${blueprint.meta.title}`,
    '',
    `- **Visual Mode:** \`${blueprint.meta.mode}\``,
    `- **Duration:** ${(totalSec / 60).toFixed(2)} min (${blueprint.scenes.length} scenes)`,
    `- **Format:** ${blueprint.meta.width}x${blueprint.meta.height} @ ${blueprint.meta.fps}fps`,
    `- **Audio:** -14 LUFS EBU R128 + Ambience \`${preset}\``,
    `- **File Size:** ${sizeMB} MB`,
    '',
    '## Chapters',
    '```text',
    chaptersText.trim(),
    '```',
  ].join('\n');

  fs.writeFileSync(path.join(outDir, 'release_notes.md'), `${notes}\n`, 'utf8');
  console.log(`\n[DONE] Final mastered video ready: ${finalVideoPath} (${sizeMB} MB)`);
}

try {
  main();
} catch (err) {
  console.error(`[ASSEMBLE FAILED] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
