---
name: cloudxberry-one-click-explainer
description: Master orchestrator for CloudXBerry Studio v2.1. Chains the 3 split skills in strict order: topic-researcher -> video-script-director -> (Approval Gate unless AUTO-PROCEED) -> cloudxberry-motion-builder.
---

# CloudXBerry Studio v2.1 — Master Pipeline Orchestrator

When invoked with a topic, run the 3 specialized workspace skills strictly in sequence:

1. **Stage 1 — Research:** Follow `.agents/skills/topic-researcher/SKILL.md` to produce `episodes/<slug>/research.md`.
   *(Skip Stage 1 only if the user already supplied a complete verbatim script.)*
2. **Stage 2 — Director's Script:** Follow `.agents/skills/video-script-director/SKILL.md` to produce `episodes/<slug>/production_script.md` (using `episodes/_templates/PRODUCTION_SCRIPT_TEMPLATE.md`).
3. **Approval Gate:**
   - **Default:** Pause after Stage 2 and ask the user to approve or tweak `production_script.md`.
   - **If the prompt explicitly says `AUTO-PROCEED`:** Continue immediately to Stage 3 without pausing.
4. **Stages 3–6 — FX, Custom TSX, QA & Cloud Push:** Follow `.agents/skills/cloudxberry-motion-builder/SKILL.md` to build `src/fx/` + `src/scenes/*.tsx`, compile modular chapters, pass all local QA checks (`tsc`, `validate`, `test:unit`, `test:visual`), and push to `main` for parallel GitHub Actions rendering.
