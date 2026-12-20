---
name: cloudxberry-one-click-explainer
description: Autonomous script-first video director. Reads or writes the full script first, reasons through visual storytelling inspired by @TheCloudXBerry, @OneYearInside, @Pillowacademy42, @ZacharyLLM, and @that_facelessguy, arranges its own motion/FX library, builds custom beat-synced animated TSX frames, verifies locally, and pushes to the 5-hour GitHub Actions render farm.
---

# CloudXBerry Studio v2 — Autonomous Script-First Motion Director

## Golden Rule
NEVER copy a fixed template or wait for the user to dictate animations. **The script drives every frame.** You are both the Art Director and Motion Engineer.

Always execute these 5 stages strictly in order:

---

## Stage 1: Script First (No Visuals Yet)
1. Check if the user provided a script path (e.g., `episodes/<slug>/script.md` or `episodes/<slug>/script/*.md`).
   - If YES: Read the entire script carefully before designing anything. Only clean raw markdown (`*`, `#`, backticks) that breaks Kokoro TTS.
   - If NO (topic-only prompt): Write the complete, spoken-ready chapter scripts first into `episodes/<slug>/script/ch01.md`, `ch02.md`, ... matching the requested depth/runtime (write in batches so nothing truncates).
2. Break the script into natural beats (every 4–8 seconds of speech should correspond to a visual shift, failure state, approval gate, reveal, camera move, or state change).

---

## Stage 2: Autonomous Visual Thinking (`episodes/<slug>/visual_plan.md`)
Before writing React/TSX or chapter JSON, create `episodes/<slug>/visual_plan.md` choosing the visual philosophy that fits the script best:

- **`narrative_system_story` (`@that_facelessguy` style):**
  - **First-Person Practitioner Hook:** Open on a concrete UI notification, workplace moment, or uncomfortable personal question rather than a title lecture.
  - **Simulated Live Runs:** Animate realistic config states, active workflow paths lighting up, human-in-the-loop pause/reject/revise loops, and branching conditional paths around one concrete example.
  - **Edge-Case Pivot + Full-Circle Twist:** Center the climax on one specific failure or catch (e.g., a payment retry risk or hallucinated claim) and loop back to the opening image for a sharp final takeaway and viewer question.
- **`whiteboard_evolution` (`@ZacharyLLM` style):**
  - One recurring concrete example & cast scaling from 10 to 1,000,000 users.
  - Always animate the failure visually BEFORE adding the fix, keep the board persistent as new pieces snap in, and end by zooming out and stress-testing live failures.
- **`living_canvas` (`@TheCloudXBerry` style):**
  - Crisp bright canvas, continuous spatial camera following one request step-by-step across clean vector architecture and concise data flows.
- **`cinematic_story` (`@OneYearInside` style):**
  - Atmospheric dark/moody storytelling, `Day X` milestone dividers, shifting lighting/mood palettes, and bespoke animated scene shots every 5–8 seconds.
- **`sleep_lecture` (`@Pillowacademy42` style):**
  - Low-glare dark canvas, unhurried voice (`voiceSpeed: 0.86–0.88`, `scenePauseSec: 0.70–0.75`), continuous gentle ambience (`soft_rain` or `deep_night` at `-28 dB`), worked mental-math step reveals, `dip_black` dissolves, zero harsh flashes, and `showCaptions: false`.
- **`editorial_hybrid`:** Blend any of the above for psychology, science, history, or finance—never force non-tech topics into code/terminal boxes.

Document in `visual_plan.md`: base palette, era/mood shifts, voice & ambience, scene-by-scene visual metaphors, and the exact FX/libraries you plan to build.

---

## Stage 3: Arrange Your Own Motion & FX Library (`src/fx/`)
Inspect existing files in `src/engine/`, `src/primitives/`, `src/scenes/`, and `src/fx/` (create `src/fx/` if missing).
- Build reusable FX modules in `src/fx/` tailored to the script (animated SVG path drawers, notification/approval popups, active graph-edge highlighters, oscillating waveforms, token/packet counters, live failure shake/pulse indicators, kinetic masks, lighting layers).
- **Optional Package Installation (Self-Managed):**
  - Allowed & fast on CPU cloud runners: `@remotion/paths`, `@remotion/shapes`, `@remotion/noise`, `@remotion/transitions`, `lucide-react`, `d3-scale`, `d3-shape`.
  - **FORBIDDEN (slows CPU multi-hour GitHub Actions):** Three.js / WebGL / heavy Canvas shaders, CSS `filter: blur()`, CSS `drop-shadow()`, and heavy `box-shadow`.
  - Whenever you run `npm install <pkg>`, commit both `package.json` AND `package-lock.json` so `npm ci` passes on GitHub Actions.

---

## Stage 4: Build Animated Frames & Modular Chapters
Read `src/types/episode.ts`, `src/engine/useBeat.ts`, `src/scenes/registry.ts`, and `scripts/validate-v2.ts` before authoring code.
1. **Author Custom Animated Scenes (`src/scenes/*.tsx`):**
   - Build bespoke TSX scene components inside `src/scenes/` importing your `src/fx/` effects, and register every component in `src/scenes/registry.ts`.
   - Drive every visual shift using `resolveSceneBeats` and `getActiveBeat` from `../engine/useBeat` anchored to exact 2–3 word `triggerPhrase` cues from that scene's `narration` (plus fallback `atSec`).
   - Guarantee continuous subtle motion across the entire scene duration—zero frozen slides.
2. **Author Modular Chapter Files:**
   - Write `episodes/<slug>/meta.json` (`fps: 24`, `width: 1920`, `height: 1080`, `masterAudioFile: ""`) and `episodes/<slug>/chapters/ch01.json`, `ch02.json`, ...
   - Never repeat the exact same `visual.kind` (or identical custom scene) in two consecutive scenes.
   - Keep narration 100% TTS-clean (no `*`, `#`, or backticks; spell out units/abbreviations naturally).
3. Update `project.json` `"activeEpisode"` to `"episodes/<slug>"` and compile:
   `node scripts/compile-episode.mjs --episode=episodes/<slug>`

---

## Stage 5: Self-QA & Cloud Render Trigger
1. Run all local gates and fix every error/warning until clean:
   - `npx tsc --noEmit`
   - `npm run validate`
   - `npm run test:unit`
   - `npm run test:visual`
2. Inspect `out/qa_strip/` snapshots to confirm clear visual progression, readable contrast, and zero overlapping text.
3. DO NOT render full videos locally. Commit everything (including `package.json` and `package-lock.json` if packages were added) and push to trigger the free parallel GitHub Actions farm:
   - `git add src/ episodes/ project.json package.json package-lock.json .agents/`
   - `git commit -m "video: <episode title>"`
   - `git push origin main`