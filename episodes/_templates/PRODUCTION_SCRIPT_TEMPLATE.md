# PRODUCTION SCRIPT — <Episode Title>

## 1. Show Direction & Audio Spec
- **Episode Slug:** `<slug>`
- **Primary Style Mode:** `<living_canvas | whiteboard_evolution | narrative_system_story | cinematic_story | sleep_lecture | editorial_hybrid>`
- **Target Duration & Pacing:** `<e.g., 2 min | 25 min | 3.5 hr | 5 hr>` (`24fps`, `1920x1080`)
- **Voice Preset (Kokoro-82M):** `<am_adam | am_michael | af_heart | af_bella | bm_george | bm_lewis | bf_emma>`
- **Voice Speed & Pause:** `voiceSpeed: <0.86–1.02>` | `scenePauseSec: <0.50–0.75>`
- **Ambience & Soundscape:** `ambiencePreset: <none | soft_rain | deep_night | warm_room>` at `<volumeDb>` dB
- **Captions:** `showCaptions: <true | false>` (default `false` for `sleep_lecture`)
- **Era / Mood Palette Arc:** `<How colors, lighting, and atmosphere evolve across chapters>`
- **Pronunciation Guide (Kokoro TTS):** `<Phonetic spellings for names, acronyms, and tricky numbers>`

## 2. Character & Recurring Entity Bible
Define every recurring character, narrator persona, or visual metaphor object so shapes, colors, and props stay consistent across scenes:
- **<Character / Entity 1>:** Role | Visual Design (shirt/skin/hair or SVG icon/palette) | Emotional States (`calm`, `thinking`, `stressed`, `shocked`, `happy`)
- **<Character / Entity 2>:** Role | Visual Design | Emotional States

## 3. Custom FX & Scene Components Needed
- **Starter FX Used (`src/fx/`):** `CharacterAvatar`, `StatusToast`, `PathDraw`
- **New `src/fx/` Modules to Create:** `<List any reusable waves, charts, counters, or lighting layers>`
- **Bespoke `src/scenes/*.tsx` Components to Build & Register:** `<List every custom scene component>`

---

## 4. Scene-by-Scene Director's Script

### Scene <ID> — <Chapter Title / Scene Title> (`~<sec>s`)
- **MODE / MOOD:** `<mode>` | Palette Override: `<hex / mood note>` | Atmosphere: `<none | grid_dots | rain | embers | dust | flashlight | stars>`
- **CAMERA:** `<e.g., Slow push-in 1.00 -> 1.06, subtle pan right>`
- **VISUAL STAGE:** `<Exact environment, living diagram, whiteboard state, or illustrated SVG world>`
- **CHARACTERS & OBJECTS:** `<Who/what is on screen, position, props, expression>`
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "<Exact spoken lines ready for Kokoro TTS>"
- **VOICE DELIVERY NOTE:** `<Tone, rhythm, pauses>`
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "<exact 2–3 words>"]` (`atSec: <n>`) → `<Exact visual change / failure / reveal>`
  2. `[triggerPhrase: "<exact 2–3 words>"]` (`atSec: <n>`) → `<Exact visual change>`
  3. `[triggerPhrase: "<exact 2–3 words>"]` (`atSec: <n>`) → `<Exact visual change>`
- **TRANSITION OUT:** `<cut | fade | dip_black | slide_left | zoom_push | wipe_up>`
