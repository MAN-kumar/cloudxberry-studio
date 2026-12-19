---
name: cloudxberry-one-click-explainer
description: Generate a complete, unlimited-length 1080p 2D technical explainer video (CloudXBerry white-canvas style) from a single topic prompt and trigger automatic parallel cloud rendering via GitHub Actions.
---

# CloudXBerry 1-Click Unlimited-Length Cloud Explainer Pipeline

## Objective
Given a topic from the user, generate a complete, validated `src/data/blueprint.json` with **no fixed time limit**—scale the chapter count, scene count, and total runtime naturally to cover the topic thoroughly (or match whatever length the user specifies). Verify locally with `npm run validate` and `npx tsc --noEmit`, then push `src/data/blueprint.json` to `main` so GitHub Actions synthesizes voiceover, renders across parallel cloud runners, masters audio to `-14 LUFS`, and publishes the final MP4, chapters, and SRT captions to GitHub Releases.

## Hard Visual Rules (CloudXBerry Style)
1. **Canvas:** Pure `#FFFFFF` background. Never use dark full-screen backgrounds, 3D renders, or stock video.
2. **Typography & Title Bar:** Every scene MUST have a top-left bold heading (`4–7 words max`) with exactly ONE `accentWord` (verbatim substring of `title`) highlighted in `#7C3AED`, and a top-right chapter progress pill (`01` through `chapterTotal`).
3. **Single Running Example:** Anchor all chapters around ONE concrete software system (e.g., an online store `shop.dev`) so concepts escalate cleanly end-to-end.
4. **7-Component Visual Grammar:** Every scene uses ONLY these panel kinds:
   - `code_editor` (macOS window, max 14 lines, `language` in `ts | js | py | sql | json | bash`, `highlightLines` synced to concept)
   - `terminal` (dark console logs, max 10 lines)
   - `architecture` (flat vector nodes + animated SVG connectors; `x` in `[90..810]`, `y` in `[80..440]`, `>= 160px` spacing; `icon` in `laptop | mobile | server | database | redis | queue | cdn | load_balancer | cloud | worker | gateway`)
   - `data_card` (elevated white card showing live DB rows, cache keys, or crossed-out stale values)
   - `metric_card` (dark telemetry card; `status` in `healthy | warning | critical`, `chartType` in `bar | sparkline | gauge`)
   - `browser_mock` (`device` in `desktop | mobile`)
5. **Anti-Monotony & Pacing Rules:**
   - Never repeat the same `layout` in two consecutive scenes.
   - Exact panel counts: `hero` / `single` = 1 panel, `split_left_right` = 2 panels, `split_top_bottom` = 2 panels, `tri_stage` = 3 panels.
   - Keep individual scenes tight (~60–110 spoken words / ~25–45s per scene) so visuals stay dynamic regardless of total video length.
   - Set `chapterTotal` on every scene to the actual total number of chapters in the video.

## Narration Style Rules
- Spoken, punchy, engineer-to-engineer voice. Short sentences. Active verbs.
- Explain failure first, then mechanism, then trade-off.
- Zero markdown symbols (`*`, `#`, backticks) inside `narration`.

## Cloud Execution Protocol (Never Render Locally Unless Explicitly Asked)
1. To prevent JSON truncation on long videos, write a temporary Node script (`scripts/_build_blueprint.mjs`) that constructs and writes `src/data/blueprint.json` (`meta.fps = 30`, `meta.width = 1920`, `meta.height = 1080`, `meta.voice = "am_adam"`, `meta.masterAudioFile = ""`), run it, then delete the temporary script.
2. Run `npm run validate` and `npx tsc --noEmit`. Fix any errors and re-run until both pass with exit code 0.
3. Commit and push `src/data/blueprint.json` to trigger the free GitHub Actions cloud render farm:
   - `git add src/data/blueprint.json`
   - `git commit -m "video: <short topic title>"`
   - `git push origin main`
4. Do NOT run `npm run one-click` locally unless the user explicitly asks for a local render.