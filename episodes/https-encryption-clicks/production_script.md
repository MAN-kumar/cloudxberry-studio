# PRODUCTION SCRIPT — Give Me 25 Minutes, I'll Make How HTTPS & Encryption Actually Work Click Forever

## 1. Show Direction & Audio Spec
- **Episode Slug:** `https-encryption-clicks`
- **Primary Style Mode:** `whiteboard_evolution` (strict `@ZacharyLLM` warm off-white `#FCFCFA` persistent whiteboard; **always animate the attack breaking the board before snapping on the fix**)
- **Target Duration & Pacing:** `25.0 min` (`~3,600 spoken words` across 8 chapters / 24 scenes, `24fps`, `1920x1080`)
- **Voice Preset (Kokoro-82M):** `am_adam`
- **Voice Speed & Pause:** `voiceSpeed: 0.96` | `scenePauseSec: 0.55`
- **Ambience & Soundscape:** `ambiencePreset: none`
- **Captions:** `showCaptions: true`
- **Mood / Palette Arc:** Warm off-white whiteboard (`#FCFCFA` canvas, `#FFFFFF` card surfaces, `#D6D3D1` borders, `#111827` crisp ink, `#2563EB` primary blue, `#EA580C` warm orange secondary, `#DC2626` attack crimson, `#059669` verified emerald). Subtle chapter accents shift gently while keeping the exact same living board readable across all 25 minutes.
- **Pronunciation Guide (Kokoro TTS):** Always spell out: `"T-L-S one point three"`, `"H-T-T-P-S"`, `"H-T-T-P"`, `"A-E-S"`, `"G-C-M"`, `"A-E-A-D"`, `"Diffie-Hellman"`, `"X-five-oh-nine"`, `"H-S-T-S"`, `"one-R-T-T"`, `"two-R-T-T"`, `"S-C-T"`. Zero `*`, `#`, or backticks inside voiceover.

## 2. Character & Recurring Entity Bible
Reuses `CharacterAvatar` (`src/fx/CharacterAvatar.tsx`) consistently across all 8 chapters:
- **Maya (Client / Traveler):** Phone holder paying `$12` for coffee on `cafepay.com` | Shirt: `#2563EB` (blue), Skin: `#E0AC69`, Hair: `#1E293B` | States: `calm`, `thinking`, `shocked`, `happy`.
- **Eve (Network Attacker):** Sits on `"FREE_AIRPORT_WIFI"` router sniffing, stealing, splitting, and tampering packets | Shirt: `#DC2626` (crimson), Skin: `#F1C27D`, Hair: `#0F172A` | States: `happy` (when attack works), `stressed`/`shocked` (when blocked).
- **CafePay Server (Origin):** Blue/slate server icon (`cafepay.com`) holding its private key and payment ledger.
- **Trusted CA (Root + Intermediate):** Emerald/slate shield authority pre-installed in Maya's OS trust store.
- **Persistent Whiteboard Anchors:** Left = **Maya's Phone** | Center = **Airport Wi-Fi + Eve** | Right = **CafePay.com** (+ top authority rail for **Trusted CA + CT Logs** starting in Chapter 5).

## 3. Custom FX & Scene Components
- **Existing FX Reused (`src/fx/`):** `CharacterAvatar`, `StatusToast`, `PathDraw`, `RadarRings`, `math`
- **New Crypto FX Modules (`src/fx/`, append-only in `src/fx/index.ts`):**
  1. `PacketEnvelope.tsx` — animated plaintext/encrypted/tampered/rejected packet envelope card
  2. `PadlockGlyph.tsx` — open / locked / broken / verified padlock vector glyph
  3. `ColorMixBeaker.tsx` — iconic Diffie-Hellman paint-mixing beaker with animated liquid wave
  4. `CertStamp.tsx` — X.509 certificate seal card (Valid Chain / Forged / CT SCT Verified)
  5. `WhiteboardFrame.tsx` — clean persistent `#FCFCFA` whiteboard shell with header, chapter badge, faint dot grid, and beat footer
- **Bespoke `src/scenes/*.tsx` Components (Registered in `src/scenes/registry.ts`):**
  1. `HttpPlaintextLeakScene.tsx` (Ch 01 — Eve reads & modifies `$12 -> $1,200` plaintext)
  2. `SharedKeyTrapScene.tsx` (Ch 02 — Symmetric AES lock broken by Eve stealing the key in transit)
  3. `DiffieHellmanBeakersScene.tsx` (Ch 03 — Live paint-mixing Diffie-Hellman + ephemeral forward secrecy)
  4. `MitmExchangeAttackScene.tsx` (Ch 04 — Eve splits DH into two encrypted tunnels)
  5. `CertificateChainScene.tsx` (Ch 05 — Forged self-signed cert blocked by Root → Intermediate → Leaf + CT SCT)
  6. `AesGcmTamperTagScene.tsx` (Ch 06 — Active 1-bit flip caught by 128-bit GCM auth tag)
  7. `Tls13HandshakeScene.tsx` (Ch 07 — 1-RTT ClientHello/key_share + ServerHello + HSTS Preload)
  8. `LiveStressTestFinaleScene.tsx` (Ch 08 — Simultaneous 3-attack live stress test on the complete HTTPS board)

*(Each chapter alternates strictly `milestone_card -> custom_tsx -> data_story / kinetic_statement / living_canvas`, guaranteeing ZERO consecutive repeated `visual.kind` across all 24 scenes.)*

---

## 4. Chapter & Scene Plan (8 Chapters · 24 Scenes · ~3,600 Spoken Words)
- **Ch 01 — Plain HTTP: Postcards at the Airport:** `ch01_s01` (`milestone_card`), `ch01_s02` (`HttpPlaintextLeakScene`), `ch01_s03` (`kinetic_statement`)
- **Ch 02 — Symmetric Keys & The Courier Problem:** `ch02_s01` (`milestone_card`), `ch02_s02` (`SharedKeyTrapScene`), `ch02_s03` (`data_story` `comparison_bars`)
- **Ch 03 — Diffie-Hellman & Forward Secrecy:** `ch03_s01` (`milestone_card`), `ch03_s02` (`DiffieHellmanBeakersScene`), `ch03_s03` (`living_canvas` ephemeral key lifecycle)
- **Ch 04 — The Man-in-the-Middle Split:** `ch04_s01` (`milestone_card`), `ch04_s02` (`MitmExchangeAttackScene`), `ch04_s03` (`kinetic_statement`)
- **Ch 05 — Certificates, CAs & Chain of Trust:** `ch05_s01` (`milestone_card`), `ch05_s02` (`CertificateChainScene`), `ch05_s03` (`living_canvas` CT SCT log pipeline)
- **Ch 06 — AES-GCM: Stopping Silent Tampering:** `ch06_s01` (`milestone_card`), `ch06_s02` (`AesGcmTamperTagScene`), `ch06_s03` (`data_story` `worked_math` 2^128 tag odds)
- **Ch 07 — TLS 1.3 (1-RTT) & HSTS Preload:** `ch07_s01` (`milestone_card`), `ch07_s02` (`Tls13HandshakeScene`), `ch07_s03` (`data_story` `stat_drop` 2-RTT → 1-RTT)
- **Ch 08 — Live 3-Attack Stress Test & Synthesis:** `ch08_s01` (`milestone_card`), `ch08_s02` (`LiveStressTestFinaleScene`), `ch08_s03` (`kinetic_statement` full-board synthesis & closing takeaway)

*(Every chapter JSON in `episodes/https-encryption-clicks/chapters/ch01.json` through `ch08.json` carries the full ~450-word spoken script verbatim with 3–5 exact `triggerPhrase` beats on every non-milestone scene, zero markdown symbols, and TTS-friendly phonetic spelling.)*
