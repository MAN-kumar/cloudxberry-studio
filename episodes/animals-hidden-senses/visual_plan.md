# Visual Direction Plan — Hidden Superpowers of the Animal Kingdom

## 1. Core Visual Identity
- **Mode:** `cinematic_story` (deep atmospheric contrast, luminous science-documentary palettes, gentle vignette `0.42`).
- **Voice:** `bm_george` (`voiceSpeed: 0.96`, `scenePauseSec: 0.55`) — warm, curious, measured natural-history tone.
- **Ambience:** `deep_night` at `-28 dB` (subtle spatial bed beneath voiceover, zero masking).
- **Captions:** `showCaptions: true` (crisp bottom word-synced captions for a punchy ~2-minute explainer).
- **Performance Rule:** 100% crisp SVG + flexbox HTML. Zero WebGL, zero CSS `filter: blur()`, zero `drop-shadow()`, zero heavy `box-shadow` so GitHub Actions CPU runners render rapidly.

## 2. Emotional & Color Progression (Per-Scene Worlds)
| Scene | Duration Target | Palette World | Atmosphere | Transition | Camera Move |
| --- | --- | --- | --- | --- | --- |
| 1. Opening Hook | ~16s | Deep Observational Navy · Cyan / Violet / Gold | `stars` | `fade` | `1.00 -> 1.04` |
| 2. Mantis Shrimp | ~24s | Coral Reef Abyss · Teal / UV Magenta / Flash Yellow | `dust` | `dip_black` | `1.00 -> 1.05` |
| 3. Bat Echolocation | ~22s | Midnight Limestone Cave · Sonar Emerald / Ice Blue | `none` | `dip_black` | `1.00 -> 1.04` |
| 4. Cuttlefish Camouflage | ~24s | Shifting Ocean Floor · Amber / Teal / Coral Pink | `dust` | `fade` | `1.00 -> 1.03` |
| 5. Sea Turtle Navigation | ~22s | Open Pacific Globe · Ocean Blue / Geomagnetic Green | `stars` | `dip_black` | `1.00 -> 1.05` |
| 6. Closing Synthesis | ~16s | Cosmic Shared Horizon · Four-Spectrum Harmony | `stars` | `fade` | `1.02 -> 1.00` |

## 3. Scene-by-Scene Visual Metaphors (Beat-Synced)
1. **`SensingBeyondHumanScene` (Scene 1 — Opening Hook):**
   - Opens on a clean narrow human sensory aperture (`eyes and ears`).
   - On `"They do not"`, the aperture fractures and widens cleanly with animated dashed horizon ticks.
   - On `"animals are sensing"`, 4 distinct orbital sensory emblems spring outward (UV Spectrum, Sonar Echo, Chromatophore Wave, Magnetic Field) with subtle orbiting particle beacons.
   - On `"invisible forces"`, connecting field lines pulse softly across the whole viewport.
2. **`MantisShrimpSpectrumScene` (Scene 2 — Mantis Shrimp):**
   - Left column shows **Human Vision: 3 cone bars (Red, Green, Blue)**.
   - On `"packs sixteen"`, the right spectral arc blooms open with **16 crisp receptor bands** spanning red through violet into UV.
   - On `"polarized waves"`, oscillating perpendicular wave paths sweep across the upper-right frame.
   - On `"faster than a bullet"` and `"flashes with brief light"`, a stylized mantis raptorial club snaps forward along an arc, igniting a sharp concentric **cavitation shockwave and brief warm-white flash**.
3. **`BatEcholocationCaveScene` (Scene 3 — Bat Echolocation):**
   - Silhouetted jagged limestone cave ceiling and floor frame a smooth gliding bat with continuously flapping wings.
   - On `"two hundred ultrasonic"`, rapid concentric emerald sonar arcs radiate forward from the bat's head toward cave walls and a darting moth.
   - On `"echo bounces back"`, crisp blue return arcs converge backward to the bat.
   - On `"three-dimensional map"`, a subtle glowing wireframe depth-grid locks onto the moth silhouette in real time.
4. **`CuttlefishSkinWaveScene` (Scene 4 — Cuttlefish Camouflage):**
   - Centerpiece top-down stylized cuttlefish rendered with a procedural lattice of **90+ elastic chromatophore circles** that continuously breathe and shift color in traveling neural waves.
   - On `"two hundred milliseconds"`, a rapid crisp scanline sweep passes head-to-mantle while the underlying seafloor bands morph from **Rock** → **Sand** → **Coral**.
   - On `"completely colorblind"`, the outer color strip drops to clean grayscale while the chromatophore match remains locked—highlighting the biological paradox.
5. **`SeaTurtleMagneticsScene` (Scene 5 — Sea Turtle Navigation):**
   - Curved Earth hemisphere rim draped with smooth symmetrical **geomagnetic dipole field lines**.
   - On `"thousands of miles"`, an animated dashed ocean-migration arc draws out from a golden nesting beach across open water while a swimming sea turtle silhouette glides along the curve.
   - On `"returns decades later"`, the loop arcs back accurately to the pulsing beach marker.
   - On `"living compass"` and `"magnetic field"`, a rotating geomagnetic inclination dial locks to the local field angle (`dip angle` readout).
6. **`SharedWorldsFinaleScene` (Scene 6 — Closing Synthesis):**
   - Four translucent overlapping sensory rings (UV Magenta, Sonar Emerald, Skin Amber, Magnetic Blue) breathe around a calm central Earth disc representing the concept of *umwelt* (unique sensory worlds).
   - On `"hidden sense"`, each ring illuminates cleanly with its species label.
   - On `"sharing millions"`, dozens of tiny orbital points bloom gently across the frame into an expansive shared constellation.

## 4. Reusable Motion & FX Library (`src/fx/`)
No heavy third-party packages are needed—all geometry, deterministic noise, wave math, and radar rings are built cleanly in pure TypeScript + SVG inside `src/fx/`:
- `src/fx/math.ts` — deterministic pseudo-random generator, easing curves, `clamp`, `pulseWindow`, hex blending.
- `src/fx/WavePath.tsx` — animated sine / polarized wave SVG paths with progressive draw support.
- `src/fx/RadarRings.tsx` — concentric expanding sonar pulses and echo ripples.
- `src/fx/HudChrome.tsx` — lightweight top editorial label + bottom beat-synced subtitle ribbon (no blur/shadows).
- `src/fx/index.ts` — unified barrel export.
