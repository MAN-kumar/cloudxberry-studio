import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PROJECT = JSON.parse(fs.readFileSync(path.join(ROOT, 'project.json'), 'utf8'));

function parseArg(name, fallback) {
  const prefix = `--${name}=`;
  const hit = process.argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
}

function main() {
  const episodeDirRel = parseArg('episode', PROJECT.activeEpisode);
  const episodeDir = path.resolve(ROOT, episodeDirRel);
  const metaPath = path.join(episodeDir, 'meta.json');
  const chaptersDir = path.join(episodeDir, 'chapters');

  if (!fs.existsSync(metaPath) || !fs.existsSync(chaptersDir)) {
    throw new Error(`Episode folder must contain meta.json and chapters/: ${episodeDir}`);
  }

  const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
  const chapterFiles = fs
    .readdirSync(chaptersDir)
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (chapterFiles.length === 0) {
    throw new Error(`No chapter JSON files found in ${chaptersDir}`);
  }

  const chapters = chapterFiles.map((file) =>
    JSON.parse(fs.readFileSync(path.join(chaptersDir, file), 'utf8')),
  );
  chapters.sort((a, b) => (a.chapterIndex ?? 0) - (b.chapterIndex ?? 0));

  const chapterTotal = chapters.length;
  const scenes = [];

  for (const ch of chapters) {
    for (const scene of ch.scenes || []) {
      scenes.push({
        ...scene,
        chapterIndex: ch.chapterIndex,
        chapterTotal,
        chapterTitle: ch.chapterTitle,
      });
    }
  }

  const compiled = {
    schemaVersion: 2,
    meta,
    scenes,
  };

  const outPath = path.resolve(ROOT, PROJECT.blueprintPath);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(compiled, null, 2)}\n`, 'utf8');

  const totalSec = scenes.reduce((sum, s) => sum + (Number(s.durationInSeconds) || 0), 0);
  console.log(
    `[COMPILE] Built ${outPath} from ${episodeDirRel} | ${chapterTotal} chapters | ${scenes.length} scenes | ${(
      totalSec / 60
    ).toFixed(2)} min`,
  );
}

try {
  main();
} catch (err) {
  console.error(`[COMPILE FAILED] ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
