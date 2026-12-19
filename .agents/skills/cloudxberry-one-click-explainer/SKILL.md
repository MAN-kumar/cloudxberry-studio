---
name: cloudxberry-one-click-explainer
description: Build context-adaptive, beat-synced animated explainer, story, or multi-hour sleep videos (up to 5+ hours) using custom scenes and motion primitives, verified locally and rendered in parallel on free GitHub Actions.
---

# CloudXBerry Studio v2 — Context-Adaptive Unlimited-Length Video Skill

## Core Philosophy (NO FIXED TEMPLATES)
Never force a topic into a rigid software-UI template. Every video adapts its visual world, color palette, typography, camera pacing, voice speed, and ambient soundscape to the topic:

1. **`living_canvas`** (`@TheCloudXBerry` style): Crisp bright canvas, progressive spatial diagrams where the camera pans/zooms to the active node on spoken beats, showing the problem breaking first and the fix snapping into place.
2. **`cinematic_story`** (`@OneYearInside` style): Atmospheric dark/moody storytelling, `milestone_card` day/chapter dividers, `story_stage` scenes (procedural animated SVG worlds or optional illustrated `imageSrc` layers in `public/scenes/` with parallax & flashlight/rain/dust atmosphere), shifting visual beats every 4–7 seconds.
3. **`sleep_lecture`** (`@Pillowacademy42` style): Low-glare dark canvas, slow voice (`voiceSpeed: 0.86`, `scenePauseSec: 0.75`), `ambiencePreset: "soft_rain"` or `"deep_night"` at `-28 dB`, `showCaptions: false`, worked mental-math reveals (`data_story` with `variant: "worked_math"`), gentle `dip_black` dissolves, and zero harsh flashes.
4. **`editorial_hybrid`** (Psychology, Science, History, Finance): Warm editorial canvas, `kinetic_statement` typography, `data_story` comparison bars & reality-gap drops, `story_stage` metaphors, and custom TSX visuals.

## Beat-Synced Animation Rule (Zero Frozen Slides)
- Every scene longer than 12 seconds MUST define **at least 2–5 `beats`** anchored via `triggerPhrase` (exact 2–3 word phrase from that scene's `narration`) + fallback `atSec`.
- `faster-whisper` automatically aligns every spoken word so animations fire on the exact syllable.
- When a topic needs a unique visual metaphor (e.g., an ECG heartbeat, a fracturing bridge, a rotating planet, or custom characters), write a custom TSX scene inside `src/scenes/<YourScene>.tsx`, register it in `src/scenes/registry.ts`, and reference it with `{ "kind": "custom_tsx", "data": { "componentName": "<YourScene>", "props": {...}, "beats": [...] } }`.
- **CPU Render Rule:** Avoid CSS `filter: blur()`, `drop-shadow()`, and heavy `box-shadow` so GitHub Actions CPU runners render fast.

## Modular Authoring Protocol (Scales Smoothly to 5+ Hours)
1. Create a modular folder: `episodes/<slug>/meta.json` and `episodes/<slug>/chapters/ch01.json`, `ch02.json`, ... (1 chapter per file so long 3–5 hour episodes never hit JSON truncation).
2. Set `fps: 24`, `width: 1920`, `height: 1080`, `masterAudioFile: ""`. Zero markdown symbols (`*`, `#`, backticks) in `narration`.
3. Compile chapters into `src/data/blueprint.json`:
   `node scripts/compile-episode.mjs --episode=episodes/<slug>`
4. Run Tier 1 local checks before pushing:
   - `npx tsc --noEmit`
   - `npm run validate`
   - `npm run test:unit`
5. DO NOT render long videos locally. Commit and push to trigger the free parallel GitHub Actions farm (up to 16 parallel TTS runners + 20 concurrent video chunk runners):
   - `git add src/ episodes/ project.json`
   - `git commit -m "video: <short title>"`
   - `git push origin main`
