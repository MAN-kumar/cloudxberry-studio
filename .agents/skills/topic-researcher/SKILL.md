---
name: topic-researcher
description: Stage 1 of the CloudXBerry v2.1 pipeline. Researches a user topic thoroughly, verifies real facts/stats/timelines, designs a concrete running example and chapter outline sized to the target runtime, and writes episodes/<slug>/research.md before any script or animation is created.
---

# Stage 1 — Topic Researcher (`research.md`)

## Purpose
Ground every episode in verified facts, vivid real-world mechanisms, and one memorable narrative spine BEFORE anyone writes narration or visuals.

## Workflow
1. **Determine Scope & Word Budget:**
   - Standard explainers / stories: `~135–150` spoken words per minute.
   - `sleep_lecture` mode: `~125–135` spoken words per minute (calmer pacing).
   - For multi-hour topics (1–5 hours), split the outline cleanly into 12–20 modular chapters (~10–15 min per chapter).
2. **Research Deeply (Never Invent Fake Stats):**
   - If web search / MCP fetch tools are available, verify dates, metrics, real studies, names, and technical specs directly from primary sources.
   - If running offline, stick strictly to well-established verifiable facts and flag any approximate numbers transparently as rough back-of-the-envelope estimates.
3. **Find the Narrative Spine:**
   - Identify **one concrete running example or recurring cast** (e.g., an evolving app like Lunch Roulette, one user request, one survival timeline, or one realistic workplace scenario) so the video never reads like disconnected Wikipedia bullet points.
   - Identify **3–6 sharp turning points or edge cases** (things breaking, surprising reality gaps, or counterintuitive mechanisms) that naturally create strong visual moments.
4. **Write `episodes/<slug>/research.md`** containing:
   - `## 1. Core Premise & Hook Angle`
   - `## 2. Verified Facts, Numbers & Timeline`
   - `## 3. Running Example / Cast & Real-World Anchor`
   - `## 4. Key Turning Points, Failures & Edge Cases`
   - `## 5. Chapter-by-Chapter Outline` (with target minutes and word count per chapter)
   - `## 6. Fact-Check & Source Notes`

## Handoff Rule
Do NOT write React/TSX or blueprint JSON in this stage. Once `episodes/<slug>/research.md` is saved, hand off directly to **`video-script-director`**.
