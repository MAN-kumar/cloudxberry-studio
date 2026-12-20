---
name: cloudxberry-motion-builder
description: Stages 3–6 of the CloudXBerry v2.1 pipeline. Reads production_script.md, builds reusable FX in src/fx/ and bespoke beat-synced TSX scenes in src/scenes/, compiles modular chapters into src/data/blueprint.json, runs all local QA gates (tsc, validate, test:unit, test:visual), inspects rendered snapshots, and pushes to GitHub Actions for free parallel cloud rendering (up to 5+ hours).
---

# Stages 3–6 — Motion Builder, QA & Cloud Render

## Step 1: Read the Director's Script & Engine Contracts
Before coding, read:
1. `episodes/<slug>/production_script.md` (or `production_script/*.md`)
2. `src/types/episode.ts`, `src/engine/useBeat.ts`, `src/engine/palettes.ts`, `src/fx/index.ts`, `src/scenes/registry.ts`

## Step 2: Arrange Reusable FX (`src/fx/`)
- Reuse starter FX already in `src/fx/`: `PathDraw` (powered by `@remotion/paths`), `StatusToast` (powered by `lucide-react`), and `CharacterAvatar` (consistent recurring characters).
- Build any additional reusable visual effects needed by the script inside `src/fx/` using CPU-fast libraries already installed: `@remotion/paths`, `@remotion/shapes`, `@remotion/noise`, `lucide-react`.
- **CPU Render Safety Rule (CRITICAL for 5-Hour GitHub Actions):**
  - NEVER install WebGL/Three.js or use CSS `filter: blur()`, CSS `drop-shadow()`, or heavy `box-shadow`.
  - If you install any new npm package, ALWAYS pin exact Remotion versions and commit BOTH `package.json` and `package-lock.json`.

## Step 3: Build Bespoke Animated Scenes (`src/scenes/*.tsx`) & Chapters
1. Create custom animated TSX scenes in `src/scenes/` for every custom scene specified in `production_script.md`, driving animations with `resolveSceneBeats` and `getActiveBeat` from `../engine/useBeat`.
2. Register EVERY custom scene component in `src/scenes/registry.ts` (validator will fail if any `custom_tsx.componentName` is unregistered).
3. Guarantee continuous motion across every scene (subtle ambient movement, camera drift, beat reveals)—zero frozen 20-second slides.
4. Create `episodes/<slug>/meta.json` (`fps: 24`, `width: 1920`, `height: 1080`, `masterAudioFile: ""`) and modular chapter JSONs in `episodes/<slug>/chapters/ch01.json`, `ch02.json`, ...
   - Never repeat the exact same `visual.kind` (or identical custom scene) in two consecutive scenes.
   - Keep `narration` 100% TTS-clean (no `*`, `#`, or backticks).
5. Update `project.json` `"activeEpisode"` to `"episodes/<slug>"` and compile:
   `node scripts/compile-episode.mjs --episode=episodes/<slug>`

## Step 4: Local QA Gates (Must All Pass Before Pushing)
Run in order and fix every error/warning:
1. `npx tsc --noEmit`
2. `npm run validate`
3. `npm run test:unit`
4. `npm run test:visual`
Inspect generated early/late PNG frames inside `out/qa_strip/` to confirm clear beat progression, readable contrast, and zero text overlap.

## Step 5: Push to Free Parallel GitHub Actions Cloud Farm
DO NOT render full videos locally. Commit all files and push to `main`:
```bash
git add src/ episodes/ project.json package.json package-lock.json
git commit -m "video: <episode title>"
git push origin main
```
GitHub Actions automatically runs up to 16 parallel Kokoro TTS + faster-whisper runners (`-14 LUFS` FLAC), pre-bundles Remotion once, renders up to 20 parallel chunk runners, mixes ambient sound, and publishes the finished MP4, `chapters.txt`, and `subtitles.srt` to **GitHub Releases**.

## Global Channel Watermark Safe Zone
- `<ChannelWatermark />` is automatically mounted at the composition level (`src/compositions/ExplainerVideo.tsx`) across every video and dissolves in/out periodically.
- Never duplicate a logo watermark manually inside custom scenes, and keep the bottom-right corner (`~150x150px`) clear of critical labels or captions.
