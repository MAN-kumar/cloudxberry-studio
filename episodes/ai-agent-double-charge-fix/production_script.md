# PRODUCTION SCRIPT — How an Autonomous AI Agent Almost Double-Charged 10,000 Customers

## 1. Show Direction & Audio Spec
- **Episode Slug:** `ai-agent-double-charge-fix`
- **Primary Style Mode:** `narrative_system_story` (`@that_facelessguy` dark slate UI — crisp engineering storytelling, Slack approval cards, simulated live workflow runs, one sharp turning point, full-circle finale + viewer question)
- **Target Duration & Pacing:** `10.1 min` (`~1,432 spoken words` across 10 scenes, `24fps`, `1920x1080`)
- **Voice Preset (Kokoro-82M):** `am_michael` (steady, authentic first-person practitioner tone)
- **Voice Speed & Pause:** `voiceSpeed: 0.98` | `scenePauseSec: 0.55`
- **Ambience & Soundscape:** `ambiencePreset: warm_room` at `-28 dB`
- **Captions:** `showCaptions: true` (crisp bottom word-synced captions)
- **Era / Mood Palette Arc:** Base dark slate (`#0C111B` canvas, `#151D2E` surface, `#38BDF8` sky cyan accent). Tensions shift subtly with `moodOverride`: Calm Cyan (S01–S02) → Alert Crimson/Amber (S03, S05) → Shield Emerald/Cyan (S04, S06–S08) → Telemetry Indigo/Amber (S09) → Dawn Emerald/Slate (S10).
- **Pronunciation Guide (Kokoro TTS):** Write tricky values cleanly — "four point nine million dollars", "four hundred ninety dollars", "nine hundred eighty dollars", "four oh nine conflict", "SHA two fifty-six", "Debezium", "two fourteen AM", "invoice four thousand one hundred eighty-two". Zero `*`, `#`, or backticks inside voiceover.

## 2. Character & Recurring Entity Bible
Reuses `CharacterAvatar` (`src/fx/CharacterAvatar.tsx`) with distinct persistent designs across the episode:
- **Maya (Narrator / Staff Platform Engineer):** Role: `Platform Eng` | Shirt: `#38BDF8` (cyan), Skin: `#E0AC69`, Hair: `#1E293B` | States: `calm`, `thinking`, `stressed`, `shocked`, `happy`.
- **Devon (Head of Finance / Sponsor):** Role: `VP Finance` | Shirt: `#818CF8` (indigo), Skin: `#F1C27D`, Hair: `#3F2A1D` | States: `happy`, `calm`, `shocked`, `thinking`.
- **Sam (Customer #4,182):** Role: `Annual Plan` | Shirt: `#34D399` (emerald), Skin: `#C68642`, Hair: `#0F172A` | States: `calm`, `shocked`, `happy`.
- **Nova Agent (Autonomous Billing Tool Runner):** Geometric dark-slate hexagon badge with pulsing eye dot (cyan = idle/safe, amber = retrying, red = double-charge loop, emerald = shielded).
- **Invoice #4,182 Card:** Reusable UI token showing `Amount: $490.00`, `Key`, `Epoch`, and `Status` evolving cleanly across S03–S10.

## 3. Custom FX & Scene Components Needed
- **Existing FX Reused (`src/fx/`):** `CharacterAvatar`, `StatusToast`, `PathDraw`, `RadarRings`, `HudChrome`, `math`
- **New `src/fx/` Modules to Create:**
  - `PipelineNodeCard.tsx` — crisp dark-slate workflow node with live status border, pulsing badge, and icon (CPU-fast, no CSS blur/shadow)
  - `MetricStrip.tsx` — compact telemetry counters (`Processed`, `Duplicates`, `Exposure`, `Breaker State`) for live simulation headers
- **Bespoke `src/scenes/*.tsx` Components to Build & Register:**
  1. `SlackApprovalHookScene.tsx` (reused with `variant: 'hook' | 'finale'` for full-circle S01 & S10)
  2. `AgentLoopSimulatorScene.tsx` (S02 naive loop, S03 ambiguous timeout packet drop with Sam)
  3. `IdempotencyStateMachineScene.tsx` (S04 atomic claim & `409 Conflict` replay)
  4. `LlmKeyDriftTwistScene.tsx` (S05 plot twist: LLM minting two different UUIDs vs S06 deterministic SHA-256 runtime funnel)
  5. `OutboxCdcFlowScene.tsx` (S07 single ACID transaction + Debezium WAL stream)
  6. `FencingTokenGateScene.tsx` (S08 stalled Worker A `epoch 1` blocked after Worker B `epoch 2`)
  7. `SafetyCircuitBreakerScene.tsx` (S09 velocity limits, `$10k` human gate, live telemetry gauges)

*(Every scene uses `resolveSceneBeats` + `getActiveBeat`, zero consecutive repeated `visual.kind` or identical scene variants, continuous subtle breathing/packet motion, and zero WebGL or CSS blur/drop-shadow.)*

---

## 4. Scene-by-Scene Director's Script

### Scene 1 — The 2:14 AM Approval Card (`~58s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0C111B`, Accent `#38BDF8`, Danger `#F43F5E` | Atmosphere: `grid_dots`
- **CAMERA:** Slow push-in `1.00 -> 1.04`
- **VISUAL STAGE:** Minimalist dark Slack/ops workspace displaying one gleaming notification card: `Nova Billing Agent · Batch #884 · 10,000 renewals · $4,900,000`.
- **CHARACTERS & OBJECTS:** Maya (`stressed` → `thinking`), Devon (`happy` Slack message bubble), Batch `#884` approval card with `Approve` / `Hold` buttons, exposure counter ticking upward during canary alert.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "It was two fourteen in the morning when a single button almost cost my company four point nine million dollars. On my laptop sat a crisp Slack message from our new autonomous billing agent, Nova. Ten thousand annual renewals were queued for Friday morning, worth four hundred ninety dollars each. My head of finance, Devon, had green-lit the rollout after staging passed without a single glitch. I almost tapped approve and went straight back to sleep. Instead, I opened the shadow-replay logs for one quick sanity check. Within thirty seconds, a red toast flashed across my screen. One network timeout during our dry run had just charged the same simulated customer twice. Multiply that silent bug across ten thousand real accounts, and Friday morning would have turned into a catastrophe. Here is exactly what happened, and the five-layer architecture that stopped it."
- **VOICE DELIVERY NOTE:** Calm, grounded first-person confession. Slight crisp tension on "charged the same simulated customer twice."
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "two fourteen in"]` (`atSec: 1.2`) → Timestamp clock flips to `02:14 AM`; Maya avatar slides in looking tired/calm.
  2. `[triggerPhrase: "four point nine"]` (`atSec: 4.5`) → Batch `#884` card blooms with `$4,900,000` counter glowing cyan.
  3. `[triggerPhrase: "tapped approve"]` (`atSec: 17.5`) → Cursor hovers softly over the green `Approve` button, then pauses.
  4. `[triggerPhrase: "red toast flashed"]` (`atSec: 25.0`) → `StatusToast` (`danger`) drops from top: `SHADOW ALERT: Duplicate charge detected on #4,182`.
  5. `[triggerPhrase: "five-layer architecture"]` (`atSec: 49.0`) → Five faint shield slots illuminate cleanly along the bottom strip.
- **TRANSITION OUT:** `dip_black`

### Scene 2 — Inside Nova's Naive Loop (`~62s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0C111B`, Accent `#38BDF8`, Success `#10B981` | Atmosphere: `grid_dots`
- **CAMERA:** Gentle pan right `startX: -12 -> endX: 12`, scale `1.00 -> 1.03`
- **VISUAL STAGE:** Clean 4-node live workflow simulator: `Fetch Overdue` → `LLM Decide Retry` → `Charge Customer` → `Update Ledger`, plus live staging counter (`10 / 10 passed`).
- **CHARACTERS & OBJECTS:** Nova Agent emblem pulsing smoothly, moving packet dots traveling across nodes, Devon smiling small badge (`"Staging is green!"`).
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "To understand how a smart agent breaks billing, look at the four-step loop Nova originally ran. Step one, fetch overdue invoices from our Postgres database. Step two, pass the invoice history to a language model and ask whether retrying the payment makes sense. Step three, call the payment processor tool to charge the card. Step four, write the receipt back into our local ledger. In staging, with ten clean test accounts and zero latency spikes, every single step turned green in under a second. That is the dangerous illusion of small tests. On a spotless local network, happy-path code looks indistinguishable from resilient code. Nobody notices that step three talks to an outside bank over an unreliable internet pipe, and step four happens in a completely separate call afterward. When traffic climbs from ten invoices to ten thousand, rare hiccups become guaranteed events."
- **VOICE DELIVERY NOTE:** Clear, methodical walkthrough — conversational engineer explaining a whiteboard sketch.
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "four-step loop"]` (`atSec: 4.0`) → All 4 pipeline nodes appear horizontally with dimmed connectors.
  2. `[triggerPhrase: "language model"]` (`atSec: 12.2`) → Step 2 highlights with Nova reasoning pulse (`"Retry eligible: YES"`).
  3. `[triggerPhrase: "step three"]` (`atSec: 18.0`) → Step 3 flashes briefly as an external HTTP cloud boundary.
  4. `[triggerPhrase: "ten clean test"]` (`atSec: 27.5`) → Counter ticks smoothly `1/10 -> 10/10 GREEN`; Devon smiles.
  5. `[triggerPhrase: "guaranteed events"]` (`atSec: 55.5`) → Batch bar stretches from `10` to `10,000` and subtle amber jitter hits Step 3's pipe.
- **TRANSITION OUT:** `fade`

### Scene 3 — Customer #4,182 and the Ambiguous Timeout (`~60s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#100B11`, Accent `#F59E0B`, Danger `#F43F5E` | Atmosphere: `none`
- **CAMERA:** Slow push-in `1.00 -> 1.05`
- **VISUAL STAGE:** Split timeline diagram tracking one human invoice — Sam (`#4,182`, `$490.00`) — across three vertical lanes: `Nova Agent`, `Internet Pipe`, and `Payment Bank`.
- **CHARACTERS & OBJECTS:** Sam (`calm` → `shocked`), Invoice `#4,182` card, animated request arrow (`Charge $490`), broken dotted return arrow dropping mid-pipe, bank balance doubling `$490 -> $980`.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "Now zoom all the way into customer four thousand one hundred eighty-two. Let us call him Sam. Sam is on an annual plan worth four hundred ninety dollars. Nova sends a charge request across the network to our payment processor. The bank receives it, approves the card, and pulls four hundred ninety dollars out of Sam's account. Then a tiny router hiccup drops the confirmation packet before it reaches Nova. From Nova's perspective, waiting ten seconds with silence feels identical to a request that never left the building. So Nova does what every helpful retry loop does: it sends the charge again. The bank gladly pulls a second four hundred ninety dollars. Sam wakes up to a nine hundred eighty dollar overdraft alert and zero patience for our excuse. In distributed systems, a timeout never means no. It always means maybe."
- **VOICE DELIVERY NOTE:** Vivid storytelling; land the final two sentences slowly and sharply.
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "call him Sam"]` (`atSec: 5.0`) → Sam avatar appears calm next to Invoice `#4,182 · $490.00`.
  2. `[triggerPhrase: "pulls four hundred"]` (`atSec: 16.5`) → Bank lane turns solid green: `CHARGED #1: $490.00`.
  3. `[triggerPhrase: "drops the confirmation"]` (`atSec: 23.0`) → Return packet hits a jagged red lightning cut in the middle lane (`TIMEOUT 10.0s`).
  4. `[triggerPhrase: "sends the charge"]` (`atSec: 36.0`) → Second orange arrow fires right back across the pipe to the bank.
  5. `[triggerPhrase: "nine hundred eighty"]` (`atSec: 44.0`) → Sam flips to `shocked`; balance ticks `$490 -> $980` with red `DOUBLE CHARGE` toast.
- **TRANSITION OUT:** `dip_black`

### Scene 4 — Shield 1: Atomic Idempotency Keys (`~64s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0B121D`, Accent `#38BDF8`, Success `#10B981` | Atmosphere: `grid_dots`
- **CAMERA:** Gentle zoom push `1.00 -> 1.03`
- **VISUAL STAGE:** Live interactive state-machine diagram for `idempotency_keys` table: `ABSENT` → `STARTED (Locked)` → `COMPLETED (Cached Receipt)`, plus compact atomic SQL pill (`INSERT ... ON CONFLICT DO NOTHING`).
- **CHARACTERS & OBJECTS:** Invoice `#4,182`, Shield badge `01 / 05`, incoming duplicate retry pill bouncing off `STARTED` with `HTTP 409 Conflict` and replaying receipt on `COMPLETED`.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "Shield number one is the gold standard of payment engineering: atomic idempotency keys. Before touching a card, the caller attaches one unique key representing the intent to charge Sam. On the server side, we never run a lazy check-then-insert query, because two simultaneous retries can sneak through the gap between read and write. Instead, we rely on a database unique constraint and an atomic insert with on conflict do nothing. The key moves cleanly through three states: absent, started while in flight, and completed with the saved receipt. If a duplicate arrives while the first call is still running, the server returns a four oh nine conflict instead of charging again. Once finished, any retry within twenty-four hours simply replays the exact original receipt byte for byte. If the request amount mutates mid-flight, a saved request fingerprint rejects it immediately. In our first replay, Sam gets charged once."
- **VOICE DELIVERY NOTE:** Confident, crisp, clear pacing on the 3 states (`absent`, `started`, `completed`).
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "Shield number one"]` (`atSec: 0.5`) → Shield `01` locks cleanly onto top-left header.
  2. `[triggerPhrase: "on conflict do"]` (`atSec: 21.0`) → Atomic SQL bar glows cyan; race-window warning icon gets crossed out.
  3. `[triggerPhrase: "three states"]` (`atSec: 28.5`) → Nodes `ABSENT`, `STARTED`, `COMPLETED` light up in sequence left-to-right.
  4. `[triggerPhrase: "four oh nine"]` (`atSec: 39.0`) → Concurrent Retry `#2` hits `STARTED`, bounces off safely displaying `HTTP 409 CONFLICT`.
  5. `[triggerPhrase: "twenty-four hours"]` (`atSec: 47.0`) → Completed state stamps `24h TTL · REPLAY EXACT 201`; Sam counter shows `$490.00 ONCE`.
- **TRANSITION OUT:** `dip_black`

### Scene 5 — The Twist: Why AI Agents Break Naive Idempotency (`~66s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#120A0E`, Accent `#F59E0B`, Danger `#F43F5E` | Atmosphere: `none`
- **CAMERA:** Subtle tension push `1.00 -> 1.06`
- **VISUAL STAGE:** Dramatic dual-lane comparison! Top lane: `Classic HTTP SDK` retrying with the **same** UUID (`blocked!`). Bottom lane: `Autonomous LLM Agent` crashing, re-prompting, and minting a **brand-new** UUID + slightly rephrased JSON memo (`SLIPPED RIGHT THROUGH!`).
- **CHARACTERS & OBJECTS:** Maya (`shocked`), Devon (`shocked`), side-by-side JSON payload cards flashing red diffs (`uuid_a91f` vs `uuid_c40b`, `"memo": "Renewal"` vs `"memo": "Retry #2"`).
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "At three oh eight in the morning, Devon messaged asking if we were finally safe. I wish I had said yes. Instead, I killed Nova's container halfway through a shadow test and let it restart. That is when I caught the bug that almost ruins every AI agent team on earth. A normal HTTP client retries by resending the exact same bytes and the exact same UUID. An autonomous language model does not think like a dumb retry wrapper. When Nova woke up from the crash, it re-read the invoice history, decided to try again, generated a brand-new random UUID, and politely changed the memo field to retry attempt two. To our payment server, both keys looked completely unique, and both fingerprints looked brand new. Our shiny idempotency shield sat wide open while the agent happily charged Sam twice. Non-deterministic brains break client-side keys."
- **VOICE DELIVERY NOTE:** Build genuine suspense — pause right before "generated a brand-new random UUID."
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "three oh eight"]` (`atSec: 1.0`) → Clock jumps to `03:08 AM`; Maya & Devon look relieved for a brief beat.
  2. `[triggerPhrase: "killed Nova's container"]` (`atSec: 8.5`) → Bottom lane worker flashes red `CRASHED & RESTARTED`.
  3. `[triggerPhrase: "normal HTTP client"]` (`atSec: 17.5`) → Top lane shows identical `uuid_a91f` hitting green `BLOCKED · REPLAYED`.
  4. `[triggerPhrase: "brand-new random"]` (`atSec: 36.0`) → Bottom lane mutates visibly from `uuid_a91f` → `uuid_c40b` and highlights `"memo": "Retry #2"`.
  5. `[triggerPhrase: "happily charged Sam"]` (`atSec: 54.0`) → Both charges pass straight past the open shield; crimson alert banner drops: `IDEMPOTENCY BYPASSED`.
- **TRANSITION OUT:** `dip_black`

### Scene 6 — Shield 2: Deterministic Intent Keys (`~60s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0B131F`, Accent `#38BDF8`, Success `#10B981` | Atmosphere: `grid_dots`
- **CAMERA:** Smooth zoom settle `1.04 -> 1.00`
- **VISUAL STAGE:** Runtime boundary funnel! On the left, Nova Agent emits messy, varying LLM calls (new memo, random UUID). In the center, a locked **Deterministic Runtime Gate** strips LLM fields and hashes immutable business facts: `SHA-256(tenant + invoice + cycle + "charge_v1")`. On the right, **identical** output key every single time.
- **CHARACTERS & OBJECTS:** Shield badge `02 / 05`, Nova Agent locked behind boundary wall, immutable field pills glowing cyan, `HASH MATCH` green checkmarks.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "Shield number two fixes that flaw permanently: never let a language model invent its own idempotency key. You strip key generation out of the prompt and move it straight inside the deterministic tool runtime. Whenever Nova requests a charge, the runtime ignores any random UUID or creative memo text the model wrote. Instead, it hashes strictly immutable business facts: the tenant ID, the invoice ID, the billing cycle, and the action version using SHA two fifty-six. Now Nova can crash five times, rewrite its reasoning in three different paragraphs, or swap models overnight. As long as it targets Sam's twenty twenty-six annual renewal, the runtime produces the exact same locked key down to the final bit. Randomness stays on the creative side of the wall; money stays strictly deterministic."
- **VOICE DELIVERY NOTE:** Firm, authoritative engineering clarity.
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "Shield number two"]` (`atSec: 0.5`) → Shield `02` snaps cleanly into the header.
  2. `[triggerPhrase: "strip key generation"]` (`atSec: 9.0`) → Vertical steel-cyan runtime wall draws between Nova and the payment bank.
  3. `[triggerPhrase: "hashes strictly immutable"]` (`atSec: 23.0`) → Three pills (`tenant_42`, `inv_4182`, `2026-annual`) drop into the `SHA-256` funnel.
  4. `[triggerPhrase: "crash five times"]` (`atSec: 36.0`) → Three wildly different LLM memos enter the funnel and exit as the *exact same* hash `k_8f3d91c2`.
  5. `[triggerPhrase: "money stays strictly"]` (`atSec: 53.0`) → Green lock icon seals the payment bank side; duplicate alert drops to `0`.
- **TRANSITION OUT:** `fade`

### Scene 7 — Shield 3: Transactional Outbox & WAL CDC (`~62s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0A111B`, Accent `#818CF8` (indigo), Success `#10B981` | Atmosphere: `grid_dots`
- **CAMERA:** Gentle pan left-to-right `startX: -14 -> endX: 14`
- **VISUAL STAGE:** Two-step comparison morphing smoothly: first the broken **dual-write gap** (`Charge OK` → crash icon → `DB still says UNPAID!`), then snapping into a single **PostgreSQL ACID box** containing both `invoices` and `outbox` rows, feeding **Debezium WAL CDC** → `Execution Queue`.
- **CHARACTERS & OBJECTS:** Shield badge `03 / 05`, animated packet stream along curved Debezium path, `AT-LEAST-ONCE -> IDEMPOTENT SINK = SAFE` footer badge.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "Now ask the next uncomfortable question. What if our server records intent, calls the bank successfully, and dies before marking Sam's invoice paid inside Postgres? That classic failure is called a dual write. Two separate systems cannot magically commit together without heavy, fragile locking. Shield number three eliminates the gap with the transactional outbox pattern. Inside one single Postgres ACID transaction, we mark the invoice pending and insert a charge intent row into an outbox table at the exact same instant. Either both rows save together, or neither exists. Then a change-data-capture worker like Debezium tails Postgres's write-ahead log and reliably streams every outbox intent onto our execution queue. It guarantees at-least-once delivery—and because shields one and two already locked the key, every downstream retry lands safely."
- **VOICE DELIVERY NOTE:** Smooth architectural rhythm, like locking Lego bricks neatly into place.
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "dual write"]` (`atSec: 12.0`) → Red lightning split appears between `Bank PAID` and `DB UNPAID`.
  2. `[triggerPhrase: "Shield number three"]` (`atSec: 22.0`) → Shield `03` lights up; lightning fades as unified ACID boundary forms.
  3. `[triggerPhrase: "exact same instant"]` (`atSec: 32.5`) → Both `invoices` and `outbox` rows flash emerald simultaneously inside one container.
  4. `[triggerPhrase: "Debezium tails"]` (`atSec: 43.0`) → Animated WAL stream flows smoothly from database → `Debezium CDC` → `Queue`.
  5. `[triggerPhrase: "every downstream retry"]` (`atSec: 55.0`) → Checkmark joins `Shield 01 + 02 + 03 = Zero Lost Intent`.
- **TRANSITION OUT:** `dip_black`

### Scene 8 — Shield 4: Fencing Tokens Kill Zombie Workers (`~60s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0B111C`, Accent `#38BDF8`, Danger `#F43F5E`, Success `#10B981` | Atmosphere: `none`
- **CAMERA:** Slow zoom push `1.00 -> 1.04`
- **VISUAL STAGE:** Three-part distributed race lane: `Worker A (Epoch 1)` on top, `Worker B (Epoch 2)` on bottom, converging on a **Payment Gatekeeper** showing `Current Max Epoch: 2`.
- **CHARACTERS & OBJECTS:** Shield badge `04 / 05`, stalled hourglass icon on Worker A (`GC PAUSE · 14s`), Worker B racing past cleanly and raising gate counter `1 -> 2`, Worker A waking up as a "zombie" and slamming into a crimson `REJECTED: STALE EPOCH 1 < 2` barrier.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "Even a clean queue still has one sneaky ghost lurking inside it: the zombie worker. Imagine Worker A grabs Sam's outbox job with a lock lease, then freezes for fourteen seconds during a garbage-collection pause. Seeing silence, the orchestrator assumes Worker A is dead and assigns Invoice four thousand one hundred eighty-two to Worker B. Worker B completes the job quickly. Then suddenly Worker A wakes up, still convinced it owns the lock, and tries to execute the stale work. Shield number four slams the door using fencing tokens. Every time a job is reassigned, our coordinator increments a monotonically rising epoch number—one, then two, then three. The downstream gate stores the highest epoch it has ever seen. When zombie Worker A arrives waving token one, the gate sees two already recorded and rejects it instantly."
- **VOICE DELIVERY NOTE:** Playful tension on "zombie worker", crisp snap on "rejects it instantly."
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "zombie worker"]` (`atSec: 4.5`) → Shield `04` locks; Worker A glows amber with `EPOCH 1`.
  2. `[triggerPhrase: "freezes for fourteen"]` (`atSec: 12.0`) → Worker A halts mid-track with pulsing `PAUSED 14s` badge.
  3. `[triggerPhrase: "assigns Invoice"]` (`atSec: 21.5`) → Worker B launches cleanly on bottom lane stamped `EPOCH 2` and passes gate, flipping `MAX EPOCH: 2`.
  4. `[triggerPhrase: "wakes up"]` (`atSec: 33.5`) → Worker A suddenly darts rightward with faint zombie-red outline.
  5. `[triggerPhrase: "rejects it instantly"]` (`atSec: 54.0`) → Gate flashes crimson shield wall: `BLOCKED · 1 < 2`.
- **TRANSITION OUT:** `fade`

### Scene 9 — Shield 5: Circuit Breakers & Human Gates (`~60s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0C121D`, Accent `#F59E0B`, Success `#10B981`, Danger `#F43F5E` | Atmosphere: `grid_dots`
- **CAMERA:** Calm steady zoom `1.00 -> 1.03`
- **VISUAL STAGE:** Clean executive operations dashboard with 3 live gauges (`Timeout/5xx Rate: 5% Cap`, `Duplicate Anomaly: 0 Tolerance`, `Batch Value Gate: $10,000`) plus a crisp Slack approval modal wired straight to Maya (`Human-in-the-Loop`).
- **CHARACTERS & OBJECTS:** Shield badge `05 / 05`, Maya (`calm`), Devon (`calm`), circuit breaker switch snapping open when simulated error spikes past `5%`, preserving 98%+ of the batch untouched.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "Technical correctness handles individual invoices; shield number five protects the whole business when reality invents a surprise we never imagined. We wrap Nova inside three hard blast-radius walls. First, a circuit breaker watches live timeout and error rates. If five-xx responses cross five percent over sixty seconds, the breaker snaps open automatically instead of chewing through all ten thousand customers. Second, a zero-tolerance duplicate detector pauses the entire batch the instant even one conflicting charge attempt appears. Third, a financial policy gate enforces human-in-the-loop approval for any autonomous run exceeding ten thousand dollars, backed by scoped read-only dry runs first. Remember: an AI agent should earn autonomy one bounded batch at a time, never hold the keys to the whole treasury unattended."
- **VOICE DELIVERY NOTE:** Grounded leadership tone; warm emphasis on the closing principle.
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "shield number five"]` (`atSec: 3.0`) → Shield `05` completes the full `05 / 05` armor badge row.
  2. `[triggerPhrase: "circuit breaker watches"]` (`atSec: 12.5`) → Error-rate gauge ticks up `1.2% -> 5.4%`, snapping the breaker switch cleanly to `OPEN · PAUSED`.
  3. `[triggerPhrase: "duplicate detector"]` (`atSec: 28.0`) → Middle card pulses amber: `CONFLICTS: 0 ALLOWED -> BATCH HOLD`.
  4. `[triggerPhrase: "human-in-the-loop"]` (`atSec: 39.5`) → Third card locks `$10,000+` policy wired directly to Maya & Devon avatars.
  5. `[triggerPhrase: "earn autonomy"]` (`atSec: 52.0`) → All 3 blast-radius cards align cleanly under `BOUNDED AUTONOMY`.
- **TRANSITION OUT:** `dip_black`

### Scene 10 — Full-Circle Friday Morning (`~56s`)
- **MODE / MOOD:** `narrative_system_story` | Palette Override: Canvas `#0A121B`, Accent `#10B981`, Secondary `#38BDF8` | Atmosphere: `stars`
- **CAMERA:** Gentle pull-back `1.04 -> 1.00`
- **VISUAL STAGE:** Exact full-circle return to Scene 1's Slack Batch `#884` card — now crowned by all **5 glowing emerald shields** (`Idempotency`, `Deterministic Key`, `Outbox CDC`, `Fencing Token`, `Breaker + Gate`) and live completion telemetry.
- **CHARACTERS & OBJECTS:** Maya (`happy`), Devon (`happy`), Sam (`happy` subtle badge: `Charged once: $490.00`), bottom question card floating gently over subtle starfield.
- **VOICEOVER (Exact TTS-Clean Narration — zero markdown symbols):**
  > "Three hours later, as pale morning light crept through my window, I finally clicked approve on batch eight eighty-four. Ten thousand renewals flowed straight through all five shields. Three hundred twelve network timeouts hit during peak morning traffic. Fourteen crashed workers restarted mid-flight. Every single retry replayed safely, zero zombie calls slipped through, and zero customers were double-charged. Sam paid four hundred ninety dollars once, got his receipt, and never even noticed the storm beneath the surface. Autonomous agents are incredible teammates—as long as your architecture assumes they will crash, retry, and surprise you. Now I am curious: if you woke up to that two fourteen AM approve button, which single guardrail would you refuse to ship without? Tell me down in the comments."
- **VOICE DELIVERY NOTE:** Warm relief, quiet pride, inviting pause before the final question.
- **ANIMATION & BEAT CUES (Every 4–7s):**
  1. `[triggerPhrase: "finally clicked approve"]` (`atSec: 5.5`) → Cursor clicks `Approve` cleanly; Batch `#884` progress bar launches smoothly to `10,000 / 10,000`.
  2. `[triggerPhrase: "three hundred twelve"]` (`atSec: 15.0`) → Telemetry counters lock cleanly: `312 timeouts absorbed · 14 restarts · 0 double charges`.
  3. `[triggerPhrase: "paid four hundred"]` (`atSec: 27.5`) → Sam avatar smiles with crisp `$490.00 ONCE` pill.
  4. `[triggerPhrase: "assumes they will"]` (`atSec: 38.0`) → All 5 emerald shields glow together around Nova Agent.
  5. `[triggerPhrase: "single guardrail would"]` (`atSec: 47.0`) → Clean viewer-question card fades in gently above the bottom bar.
- **TRANSITION OUT:** `dip_black`
