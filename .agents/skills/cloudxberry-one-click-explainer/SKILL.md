---
name: cloudxberry-one-click-explainer
description: Generate a complete 24-minute, 1080p 2D technical explainer video (CloudXBerry white-canvas style) from a single topic prompt in one command with zero manual chunking.
---

# CloudXBerry 1-Click 24-Minute Explainer Pipeline

## Objective
Given a single topic from the user, produce a complete, production-ready `src/data/blueprint.json` covering ~24 minutes (~3,400–3,600 spoken words at ~145 WPM across 20 chapters / 40–48 scenes), then immediately trigger `npm run one-click` to synthesize local voiceover, align word timestamps, render `1920x1080` MP4 via Remotion, and master audio to `-14 LUFS` via FFmpeg.

## Hard Visual Rules (CloudXBerry Style)
1. **Canvas:** Pure `#FFFFFF` background. Never use dark full-screen backgrounds, 3D renders, or stock video.
2. **Typography & Title Bar:** Every non-hero scene MUST have a top-left bold heading (`4–7 words max`) with exactly ONE `accentWord` highlighted in `#7C3AED`, and a top-right chapter progress pill (`01` through `20`).
3. **Single Running Example:** Anchor all 20 chapters around ONE concrete software product (e.g., an online store `shop.dev`, a ride-sharing app, or a streaming backend) so concepts escalate naturally from 1 user to 1,000,000 users.
4. **7-Component Visual Grammar:** Every scene uses ONLY these panel kinds:
   - `code_editor` (macOS window, max 14 lines, concise readable code, `highlightLines` synced to concept)
   - `terminal` (dark console logs, CLI commands, status outputs, max 10 lines)
   - `architecture` (flat vector nodes + animated SVG connectors on a 900x520 coordinate space)
   - `data_card` (clean white elevated card showing live DB rows, cache keys, or crossed-out stale values)
   - `metric_card` (dark telemetry card with CPU, latency, error rate, or throughput bars/sparklines)
   - `browser_mock` (minimalist desktop or mobile app UI showing the user-facing symptom or fix)
5. **Anti-Monotony Rule:**
   - Never repeat the same `layout` in two consecutive scenes.
   - Never exceed 50 seconds per scene (target 25–42 seconds / 60–100 words per scene).
   - Every scene must visually demonstrate the exact concrete claim in its `narration` (no generic filler slides).

## Narration Style Rules
- Spoken, punchy, engineer-to-engineer voice. Short sentences. Active verbs.
- Explain failure first, then mechanism, then trade-off.
- Avoid filler phrases ("In this video we will...", "Let's dive in", "As you can see").
- No markdown symbols (`**`, `` ` ``, `#`) inside `narration` strings because TTS reads them aloud.

## Schema Compliance
Output MUST strictly conform to `src/types/blueprint.ts`.
- `meta.fps`: `30`
- `meta.width`: `1920`
- `meta.height`: `1080`
- `meta.targetMinutes`: `24`
- `scenes`: Array of 40–48 `SceneSpec` objects.
- `architecture` node coordinates: `x` in `[90, 810]`, `y` in `[80, 440]`, minimum `180px` horizontal spacing and `120px` vertical spacing between nodes to prevent overlap.

## Execution Protocol (Zero Manual Chunking)
1. Write the complete validated JSON directly to `src/data/blueprint.json`.
2. Run TypeScript schema validation: `npx tsx scripts/validate-blueprint.ts`
3. If validation fails, fix `src/data/blueprint.json` immediately and re-validate.
4. Execute the single-pass pipeline: `npm run one-click`
