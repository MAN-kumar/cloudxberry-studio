---
name: video-script-director
description: Stage 2 of the CloudXBerry v2.1 pipeline. Reads episodes/<slug>/research.md and episodes/_templates/PRODUCTION_SCRIPT_TEMPLATE.md, selects the best of the 6 visual modes, chooses the Kokoro voice and Character Bible, and authors a complete prompt-format Director's Script (production_script.md) with beat-synced animations. Pauses for user approval by default unless AUTO-PROCEED is requested.
---

# Stage 2 — Video Script Director (`production_script.md`)

## Purpose
Transform raw research (`episodes/<slug>/research.md`) into a complete, filmable **Prompt-Format Director's Script** covering voice, characters, era palettes, scene staging, and spoken animation beats.

## Step 1: Read Inputs First
Always read:
1. `episodes/<slug>/research.md` (or the user's supplied script if they skipped Stage 1)
2. `episodes/_templates/PRODUCTION_SCRIPT_TEMPLATE.md`
3. `src/types/episode.ts` and `src/engine/palettes.ts`

## Step 2: Select the Best Visual Mode (All 6 Supported Natively)
Choose the primary `mode` that fits the story (scenes may also override `mode` or `moodOverride` per chapter):
- **`living_canvas`** (`@TheCloudXBerry`): Bright clean canvas following one concrete request progressively across zooming spatial nodes.
- **`whiteboard_evolution`** (`@ZacharyLLM`): Warm off-white whiteboard; one concrete app/cast scaling from 10 to 1M users; **always animate the failure before adding the fix**; zoom out for a live stress-test finale.
- **`narrative_system_story`** (`@that_facelessguy`): Dark slate UI; first-person practitioner hook (notification/approval prompt), simulated live workflow runs, one sharp edge-case turning point, full-circle ending + viewer question.
- **`cinematic_story`** (`@OneYearInside`): Moody dark atmospheric storytelling, `Day X` milestone cards, flashlight/dust/rain lighting shifts, beat-driven scene cuts every 5–8s.
- **`sleep_lecture`** (`@Pillowacademy42`): Low-glare dark canvas, slow calm voice (`bm_george` or `af_heart`, `voiceSpeed: 0.86–0.88`, `scenePauseSec: 0.70–0.75`), continuous `soft_rain` or `deep_night` ambience (`-28 dB`), worked mental-math reveals, `dip_black` dissolves, `showCaptions: false`, zero harsh flashes.
- **`editorial_hybrid`**: Warm editorial canvas mixing custom visual metaphors, kinetic statements, and animated comparison charts (ideal for nature, psychology, science, history).

## Step 3: Author `production_script.md` (Modular for Long Videos)
- For videos `<= 25 min`: Write `episodes/<slug>/production_script.md`.
- For videos `> 25 min` (1–5 hours): Write `episodes/<slug>/production_script/00_bible.md` plus batched chapter scripts `ch01.md`, `ch02.md`, ... so no chapter is ever summarized or truncated.
- **Narration Rules:** Zero raw markdown (`*`, `#`, backticks). Spell tricky acronyms, units, and names cleanly for Kokoro TTS.
- **Beat Density Rule:** Every scene `>= 12s` MUST list **2 to 5 exact spoken `triggerPhrase` beats** (2–3 exact words from that scene's voiceover) so animations react continuously every 4–7 seconds.
- **Zero Fixed Templates:** Design custom scenes in `src/scenes/` whenever a metaphor deserves bespoke motion (never stuff non-tech stories into code/terminal cards).

## Step 4: Approval Gate (Default Pause)
- **Default behavior (unless user explicitly wrote `AUTO-PROCEED`):** STOP right here after saving `production_script.md`. Present a concise summary of the chosen mode, voice, Character Bible, and custom scenes planned, and ask the user to approve or request edits before handing off to **`cloudxberry-motion-builder`**.
- **If user wrote `AUTO-PROCEED`:** Immediately hand off to **`cloudxberry-motion-builder`**.
