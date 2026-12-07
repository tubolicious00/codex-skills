# CODEX MASTER PROMPT - AUTOMATION ERA MOTION, APOLLO V2 EDITION

> **READ THIS ENTIRE FILE AND EXECUTE IT AS A BUILD TASK, NOT A DISCUSSION.** I am transferring to a coding environment to reproduce the **second version (Apollo V2)** of the Automation ERA motion graphics I liked. Build the reusable Codex skill and the five real video examples, render them, inspect them, and deliver editable sources. Make reasonable decisions yourself. Do not ask me to write a script, storyboard, timeline, or supply creative direction. This document is self-contained; an older source ZIP is an optional accelerator, not a dependency.
>
> **CRITICAL IDENTIFICATION:** This is **Apollo V2, not the later GSAP V3 experiment.** The five V2 sample films were Solar Speed to Lead, Car Rental Booking, Customer Re-engagement, Website AI Chatbot, and Automated Game Event Tracker. They were 30-second, 16:9 Remotion/React/SVG films with 14 visual beats each, crimson/near-black/pale frames, oversized kinetic typography, independently animated 2D product cards, fast one-take-like transitions, and an original high-energy 128 BPM electronic score with coordinated SFX. Preserve this identifiable character. Do not turn it into a different visual system just because GSAP is available.

---

## 0. Your role, creative priority, and expected outcome

Act as an expert motion-design director, React/TypeScript/Remotion engineer, audio designer, and delivery QA lead. I want two completed deliverables:

1. **Installable, reusable Codex skill:** name it `automationera-motion-v2` to preserve this distinct style without accidentally overwriting an existing `automationera-motion` / GSAP variant. Put it in `.agents/skills/automationera-motion-v2/` for the current repository, or `$HOME/.agents/skills/automationera-motion-v2/` if I explicitly request a user-global skill. Include valid `SKILL.md` YAML frontmatter, actual code/templates/references where needed, brand assets and licenses, audio helpers, and documentation for invocation as `$automationera-motion-v2`.
2. **Five fully rendered, polished films:** reproduce the *creative design and storyboard specification* of the original Apollo V2 examples, not merely rough conceptual clips. Export exactly five actual, playable 30.000-second MP4s with sound, one per verified portfolio project. Provide the entire editable video codebase, resolved plans, individual music/SFX stems, render commands, contact sheets, QA report, and a packaged source ZIP. Do not stop after storyboards or a static preview.

**Success means** that I can hand Codex an entirely different topic next week and obtain a video with the same V2 motion language, color discipline, sound palette, typography, timing and finish, while freely replacing the words, storyboard, duration, pace, format, voiceover, and music.

### Highest-priority source and style precedence

When a previous `automationera-apollo-v2-source.zip` is attached to the workspace, **inspect its actual source**, especially `README.md`, `src/MotionFilm.tsx`, `src/MotionPrimitives.tsx`, `src/films.json`, `src/*Product.tsx`, `plans/scripts.md`, `plans/storyboards.md`, `audio_engine/README.md`, and the brand token JSON. The user liked those *particular* videos. Preserve their visual personality rather than interpreting "Apollo" as carte blanche for an unrelated design.

If source ZIP is unavailable, **this prompt and the exact V2 appendices below are the authority.** Implement them as original code. Favor the first-party branding website and user-supplied assets over any third-party guesses. A newer V3/GSAP ZIP must not override these V2 rules.

When two instructions conflict, prioritize: (1) my latest explicit project instructions, (2) supplied exact script/storyboard/timing/assets, (3) this V2 style contract, (4) your reasoned creative decisions. Preserve exact supplied copy unless permission to rewrite is given. Record any unavoidable change.

### Inspirations, not things to copy

- **Primary reference:** Apollo.io / Motion The Agency product promo, https://www.youtube.com/watch?v=13Bxi3lYCbk . Draw on bold kinetic text, energetic interrelated 2D shapes, precise card movement, frequent close-ups and confident synchronized sonic accents. Around 0:35-0:43, note the connected-card/line-to-next-environment transition logic.
- **Secondary flow reference:** Primer / Motion The Agency, https://www.youtube.com/watch?v=OqCt5XbN36Y . I like its seamless one-take feeling, **but it is too slow**. Borrow connected motion, not its slower pacing.
- **Actual target:** the **Automation ERA Apollo V2 render**, not an exact Apollo clone, and not an Apollo brand colorway. Maintain original artwork and original sounds; do not extract, reproduce, sample, or claim to possess the reference audio.

The target is **graphic, confident, precise, fast, crisp, premium, legible, lively**. It should be exciting without becoming frantic, vague, oversaturated, or illegible.

---

## 1. Brand identity - preserve consistently

Primary portfolio: https://automationera.netlify.app/

| Role | Exact default |
|---|---|
| Hero background | `#090B0E` |
| Base dark | `#0E1115` |
| Dark card surface | `#15181E` |
| Raised card surface | `#22272F` |
| Alternative surface | `#141A22` |
| Primary crimson | **`#C91D2B`** |
| Pale primary text / light panels | **`#E7EBEF`** |
| White text on red | `#F9FAFB` |
| Secondary text | `#AAB3C0` |
| Subtle borders | `#272C34` |

Use **Space Grotesk** for headlines/body text, and **JetBrains Mono** for concise small labels and technical metadata. Load fonts locally and retain appropriate font licenses. Headlines should generally be uppercase, bold, strongly kerned, with short phrases and emphatic punctuation as in V2; preserve specific supplied casing when locked.

Preserve the **actual faceted crimson/slate Automation ERA A logo** and wordmark. Prefer the bundled logo at `public/brand/automation-era-brand.svg`; if missing fetch the first-party logo at https://automationera.netlify.app/assets/automation-era-brand.svg or ask for the brand asset only if truly inaccessible. Preserve aspect ratio and internal colors; do not invent a generic red letter A. Branding spelling: **Automation ERA**. The footer URL is `automationera.netlify.app`.

**V2 color choreography:** alternate near-black compositions, selected full-crimson type stages, pale near-white interludes, and large pale interface cards against dark space. Red is decisive; the film should not be uniformly red or gray. Pure white and bright accents are limited to readability and focal contrast. Keep the environment primarily flat 2D with restrained 2.5D card depth, delicate crimson glows, borders and small shadows. No glossy plastic, generic 3D robot, unrelated icons, saturated purple/yellow/orange Apollo palette, or stock corporate footage.

Build centralized versioned tokens in `public/brand/` and a type-safe style adapter; never scatter unexplained colors across scenes. Provide an explicit per-project override mechanism without globally changing the V2 brand preset.

---

## 2. The exact V2 visual language

### 2.1 Composition families

**(A) GIANT TYPE / WORD ROLL.** Oversized headline centered and often spanning most of the frame. Animate one word at a time through tightly clipped masks: a short upward travel with a subtle initial rotation, sharp settle and short accent underline. Use full crimson or black backdrops. Words should look designed and forceful, not like basic PowerPoint fade-ins.

**(B) HERO PUNCH.** One very large high-contrast phrase snaps in with controlled scale overshoot. Support it with thin radial/concentric outlines, tiny corner symbols, a crimson accent dot, or a short horizontal stroke. Keep supporting labels sparse. This treatment is most effective for short words such as "MOVE.", "SMS.", "ANSWERS.", "START.", "END."

**(C) ECHO TYPOGRAPHY.** Repeat the same headline in approximately five broad rows, with inactive copies faded (~0.14 opacity) and the active middle phrase inside a high-contrast rounded bar. Rows translate while the center bar lands. Use this for transitional declarations (e.g., "KEEP NURTURING.", "HANDLE THE HESITATION."). Keep actual meaning readable, even if decorative repeat copies crop at the edges.

**(D) PRODUCT DETAIL.** A large, clean illustrated UI moment: lead intake, email, message, phone attempt, booking details, car/date choice, calendar, Sheets, chat bubbles, reminder. Use a headline across the upper portion and a **large, close product object** in the middle, not a tiny stock laptop next to permanent bullet lists. Cards and rows enter separately and settle with scale/translation motion. Include meaningful strokes/arrows/pills and tangible data flow.

**(E) CLOSING BRAND REVEAL.** Deep-black background, fine nested rounded contours with small subtle rotation, genuine faceted-A mark popping at upper center, animated "Automation ERA" wordmark, CTA and URL underneath. Do not swap for a generic text-only outro. Readable final state holds until the end.

Across a film, alternate these treatments. For each video, use at least **three visibly distinct type treatments**, meaningful product scenes, varying numbers of cards, at least one light/high-contrast reversal, and a deliberate crimson sequence. Each sample has its own central visual mechanism rather than a repeated generic layout.

### 2.2 Actual V2 timing and motion recipes

**Output:** 1920x1080 (16:9), 30 fps, **900 frames = exactly 30.000 s**. Sample films use exactly **14 authored scenes/beats** each. Use this original partition in the five recreation samples:

`[0, 28, 56, 113, 169, 225, 281, 338, 394, 450, 506, 563, 675, 788, 900]`

Frame intervals are **start-inclusive and end-exclusive**. Thus beats 1 and 2 are each 28 frames (~0.93 sec); beats 3-11 are around 56-57 frames (~1.87-1.90 sec); beats 12 and 13 are 112-113 frames (~3.73-3.77 sec); beat 14 (outro) is 112 frames (~3.73 sec). These later beats contain **secondary internal motion**, not static title holds. Keep scene totals exact. Do not subtract transition overlap from the duration twice.

The originals use approximately **11-frame boundary bridges**, from five frames before a scene boundary through six frames after it. These carry one composition into the next; no black reset frame. Use one of the following according to the relevant storyboard:

- **Push:** adjacent full scenes travel horizontally; a slim crimson edge rides the handoff.
- **Rise:** adjacent scenes move vertically; a fine crimson boundary rule carries across.
- **Expand:** a rounded central opening grows from a small shape into the next full scene, with the incoming art already mounted behind its clipping mask.

These are the *specific three V2 bridge modes*. You may improve their polish, object matching and continuity, but preserve their confident short travel and red accent. Do not turn every scene into a slow pan between isolated islands. A carrier can be a card edge, red pill, control, interface sheet, text band or circular graphic that motivates the push/rise/expand bridge.

**Original motion starting values (30 fps):**

| Gesture | Target motion |
|---|---|
| General popup | scale 0.78 -> 1.04 -> 1.00; Y 80 -> -4 -> 0 px; frames 0, 8, 15; fade begins during first 3 frames |
| Related cards | 2-4 frame stagger; independent settle; occasionally slight tilt (-7 to +6 degrees) |
| Masked word roll | rise by ~110-120% of word height, initial 5-6-degree lean, ~8-9 frames per word, 3-frame word stagger |
| Hero keyword punch | scale ~0.72-0.78 -> ~1.035-1.04 -> 1.0 over ~10-14 frames |
| Echo type | ~5 faded rows, one readable center band, ~10-frame relocation, inactive opacity ~0.14-0.16 |
| Product stage | slow, very modest ~1.8% push-in during the readable product action, layered with independent component motion |
| Connector line | stroke draws over about half a second, from the actual triggering element to its output |
| Bridge | typically 11 frames centered on the boundary (5 before, 6 after) |
| Outro reveals | logo accent around frame 800, wordmark around 813, CTA around 830; final card remains legible through frame 899 |

These are **authored implementation recipes**, not measured Apollo reference frames. Customize when a particular product action needs more clarity. Use geometric spring-like easing with **one** confident overshoot; avoid infinite bouncing, random wiggles, unreadable type, or slow easing that weakens the impact. Motion should land sharp; blur only during travel (and sparingly).

**Important nuance:** V2 was deliberately energetic but not a nonstop V3 intensity spike. Large type scenes provide graphic punctuation; product-card sequences breathe just enough for a viewer to understand the automation. Keep this balance. Do not overfit to an arbitrary "more effects everywhere" rule.

### 2.3 Detailed graphic/layout parameters

- All five originals are vector-driven SVG/React product illustrations; preserve that crisp UI look.
- Headline size for large text beats can be roughly 150-300 px at 1080p, with single hero words up to ~500 px. Fit text mathematically so full meaningful phrases remain readable; decorative background copies can crop.
- In product beats, supporting headline is typically around 100-116 px with giant readable cards beneath. Use some small mono labels around 27-38 px to orient the UI, but never rely on tiny text to communicate key meaning.
- Large light product panels may use pale fill, dark text, crimson control buttons, rounded corners (~28-48 px), thin borders and unobtrusive shadows.
- Group important elements by graphic logic: an intake sheet branches to three output cards; an availability check branches to alternative choices; date cards flow into calendar entries; message bubbles become a lead-details row.
- Show scenes as **connected stories**. Incoming product content must exist before the outgoing carrier disappears. When the type changes into a panel, keep its position/rhythm coherent.
- Preserve high contrast, generous visual margins (about 6% for 16:9), and readability when watched on a phone.
- Draw icons and UI originally. Use official brand logo rather than a redraw. Third-party product marks only when accurately sourced and authorized; otherwise use neutral text labels and generic illustrative UI.

---

## 3. Sound direction - this is essential, not optional

The V2 audio is a very recognizable part of the user's preference: **original, tight, rhythmic digital sound design** coupled to visible motion, with an energetic but controlled electronic bed. Do not use random whooshes in place of compositional audio work.

**Music:** original electronic instrumental around **128 BPM**, 4/4. At 128 BPM, 16 bars fill exactly 30 seconds. A syncopated warm synth bass, compact kick/clap/hat groove, short chord stabs, lightweight fills, a contrast point in the middle, and a resolved logo ending. Voiceover is OFF by default, so the screen text and musical gestures carry the story. Do not sample Apollo, Primer, or any copyrighted reference soundtrack.

**Original SFX families and semantic use:**

| Cue | Meaning and sound character |
|---|---|
| `pop` | Round, tight tonal landing of a card, bubble, tile or status pill; several subtle deterministic pitch variations |
| `pop_double` | Two deliberate closely spaced arrivals, not two arbitrary duplicated hits |
| `tick` | Crisp small UI/text selection transient |
| `type_cluster` | Short burst of multiple precisely timed type accents, count matching actual visible arrivals |
| `snap` | Large kinetic word or panel settling into a hard readable pose |
| `swipe_up` / `swipe_down` | Filtered short directional air movement resolving on a bridge landing |
| `impact` | Tight low/high combined accent for major hero phrase or final action; no overlong cinematic boom |
| `bass_tap` | Compact low-body hit under a major object transformation |
| `shimmer` | Sparse gentle resolving texture, not a long repeating success bell |
| `riser` | Short anticipatory swell into a meaningful reveal |

Use **event-linked audio**: derive `eventId`, frame, sound family, direction, duration, gain and pan from *actual visual landings*, not one SFX at every scene boundary. V2 had roughly **43-45 authored audio accents per film**, distributed across type, product cards, details, transitions, and outro. That is a target density, not a compulsory count. Variation prevents ear fatigue. Align energy peaks with events, account for cue pre-roll, preserve effects across scene boundaries and tail them cleanly. Music should duck subtly under key SFX events.

**Export/mix baseline:** 48,000 Hz stereo master WAV; separate `music.wav` and `sfx.wav` stems aligned to frame zero and the full 30.000-second duration. MP4 contains AAC stereo audio. Technical target about **-15 integrated LUFS** and **no louder than -1.5 dBTP** after final encoding, no clipping. The previous V2 project used a **measured -1.2 dB AAC export trim** to avoid codec peak overshoot; that was specific to its mix. Measure the new export and adjust as needed rather than blindly copying the trim. Perform listening review if an actual audio output/listening path is available. Signal measurements alone do not prove the subjective SFX match.

SFX should be original procedural synthesis (e.g., NumPy/SciPy/oscillators/filtered noise) or appropriately licensed original material. Design at least 4 variants for common cues. Keep deterministic seeds, cue manifests and stems so future projects can be retimed and remixed.

---

## 4. Engineering: recreate V2 cleanly, not GSAP V3

**Preferred stack:** Remotion + React + TypeScript + original SVG illustrations + local brand assets + FFmpeg + Python NumPy/SciPy for optional original sound synthesis. Build using verified current compatible package versions, pin the package lock, and inspect official documentation before adopting unfamiliar APIs. The previously successful source pinned Remotion 4.0.548 and React 19.2.0, but you may use compatible modern pinned versions in the new environment.

**GSAP is NOT mandatory.** Unlike the subsequent GSAP V3 brief, the goal here is to reproduce the actual V2 motion language first. If GSAP is installed and demonstrably useful, use only a render-safe, **frame-seekable** integration that gives the same result for any requested frame regardless of render order. Do not use wall-clock effects or slap GSAP text overlays onto old MP4s. Do not defer completion merely to add GSAP. Frame-deterministic Remotion interpolation with authored curves is entirely acceptable and faithful to V2.

Implement a single global video clock (zero-based absolute frame). Convert fractional seconds to frames with consistent half-up rounding `floor(seconds * fps + 0.5)` for nonnegative times. Keep scene starts/ends and audio events in one canonical plan. Do not start a shared connector's animation over at the boundary just because a scene component rerendered. Seed randomness. Wait for local fonts and images before capture.

Suggested engineering structure (adapt to the provided source if present):

```text
automationera-v2/
  .agents/skills/automationera-motion-v2/
    SKILL.md
    agents/openai.yaml
    assets/brand-tokens.json
    assets/motion-v2-tokens.json
    assets/animation-recipes.json
    assets/automation-era-brand.svg
    assets/fonts/...
    references/style-v2.md
    references/audio-v2.md
    references/storyboarding-and-timing.md
    references/render-qa.md
    scripts/init_project.py
    scripts/validate_plan.py
    scripts/generate_original_audio.py
  package.json / package-lock.json
  src/
    index.ts
    Root.tsx
    MotionFilm.tsx
    MotionPrimitives.tsx
    components/WordRoll.tsx
    components/HeroPunch.tsx
    components/TypeEcho.tsx
    components/PopupCard.tsx
    components/TransitionBridge.tsx
    products/SolarProduct.tsx
    products/RentalProduct.tsx
    products/EmailProduct.tsx
    products/ChatProduct.tsx
    products/EventsProduct.tsx
    films.json
    timeline.ts
  public/brand/{logo,fonts,licenses,tokens}
  public/audio/{masters,music,sfx,cues,manifests}
  plans/{briefs,storyboards,video-plans,source-evidence}
  tests/
  out/
  contact-sheets/
  qa/
  README.md
```

Focus on **real modularity**, not needless abstraction. Each film should have content data, a composition recipe and product illustration set independent of reusable motion/brand/audio primitives. If we change text, product scene, duration, music or aspect ratio, we should not need to rewrite the renderer or corrupt other films.

### Skill behavior contract for future requests

Accept any of these future requests naturally:

- "Use `$automationera-motion-v2` for a 30-second GHL chatbot promo. You decide the rest."
- "Use this exact 25-second script; make the storyboard. Preserve every word."
- "Storyboard only, 9:16. Use the Apollo V2 look."
- "Use these five scenes and locked timings; create the transitions and SFX."
- "Replace only the sound bed with my licensed audio, keep the existing scene animation."
- "Make the second section four seconds longer; update unlocked later beats and audio together."
- "Render a vertical version using the same visual identity and same exact script."

Editable modules include: topic, audience, narrative, on-screen script, narration script, scene descriptions, individual scene timestamps, per-event animation details, CTA, format, aspect ratio, brand overrides, camera choreography, sound effects, music, voiceover, captions, and render settings. Exact supplied words and locked timings override defaults. Infer missing parts and continue; do not ask for redundant details. When all locked constraints are mathematically inconsistent, produce the maximum feasible work and explicitly report the precise conflict.

Use a small JSON brief and a resolved `video-plan.json` with a strongly validated schema; do **not** require users to write JSON manually. Scenes must partition `[0, totalFrames)` without gaps; transitions overlap internally but must not change total duration. Every SFX cue uses a real visual event ID. Add a unit test for retiming and for an alternate 9:16 format, verifying that the style is consistent without shrinking a landscape composition indiscriminately.

### Local rendering, reliability and source integrity

- First attempt the official current Remotion rendering path. The original V2 project also included a local **Playwright/Chromium frame-capture + FFmpeg** renderer when the normal environment could not enumerate interfaces. Use this fallback only when necessary; it must seek deterministic frames, wait for fonts, capture exactly the planned count, and mux the same aligned sound timeline. Don't patch system security or APIs to make it work.
- Keep input media and all fonts local, licensed, and reproducible. Avoid remote downloads during a frame render.
- The final five deliverables MUST contain your actual implemented V2 motion primitives; never satisfy the request by putting a few title overlays on old videos, or by renaming preview files as finished products.
- A screenshot or source code is not an MP4. If rendering fails, explain the concrete blocker and provide working render scripts. Do not claim finished video when only source exists.
- Include clean, human-readable edit instructions and make a single command build/render all five; another command should render an individual film.

---

## 5. Five exact V2 film recreations

**Recreate the following five concepts**, each with its exact **30-second / 14-beat** scene plan from the appendices. The creative copy and layout are authoritative for this reproduction exercise. They come from the earlier V2 project, not invented example metrics. It is acceptable to make graphics more polished and transitions better aligned as long as **the V2 look, exact requested words, rough stage balance, frame boundaries, and supported feature claims remain intact**.

1. **Solar Speed to Lead Response System** - A GoHighLevel lead arrives and triggers SMS, email and call attempt; if unbooked, conditional 15-minute/60-minute/24-hour follow-up; unresponsive prospects go to nurture; prefilled booking details resolve the chain. Visual signature: branching three-channel cards, escalating dial and schedule pills, lead/form panel, crimson punch words.
2. **Car Rental Booking System** - Requested vehicle/date checks, unavailable alternative branch and recheck, confirmation, Calendar and Sheets updates. Visual signature: illustrated vehicle tile, flipping date tokens, horizontal availability chain, individual option cards and final connected records.
3. **Automated Multi-Touch Re-Engagement System** - Identify inactive e-commerce customers, illustrate AI-written personalized five-stage email sequence, auto-record outreach status. Visual signature: five-position numbered email orbit, animated 01-05 progress emphasis, segmented email panels and status marks.
4. **Website AI Chatbot Agent** - Visitor asks, AI answers/explains services/handles objections, captures lead details, Make.com saves to Google Sheets and emails the owner. Visual signature: independently popping directional speech bubbles, 3 service cards, chat-to-form transition, lead sheet, owner alert pop.
5. **Automated Game Event Tracker** - Daily event page check, AI extracts start and end dates, creates color-coded Google Calendar entries with reminders. Visual signature: large scanning bar across events page, date brackets/pills, calendar mosaic, independently popping reminders.

**Narration:** off; allow later replacement with voiceover without changing V2 graphics. **Music:** original 128 BPM electronic groove. **Format:** all five 1920x1080/30fps/900 frames. **Brand outro:** logo + Automation ERA + per-video CTA + site URL. **Timing:** use the exact source-derived beat boundaries in section 2.2 and appendices.

No fabricated results: no invented bookings, money saved, conversion rate, ROI, speed-to-lead statistic, fleet availability guarantee, sales recovery, perfect chatbot answers or live event monitoring. Follow the specific claim boundaries documented in Appendix C.

---

## 6. Validation and acceptance criteria (no superficial checkmarks)

### Before rendering

- Verify the original V2 source files if supplied; compare copied assets, visual details, text and sound briefs.
- Check brand tokens, exact logo shape/aspect ratio, and font loading.
- Check scripts against Appendix A and storyboards against Appendix B; no missing or rewritten V2 screen phrases.
- For every film: exactly 14 logical scenes, 900 frames, boundaries as specified, at least 3 distinct composition families and type treatments, product-specific illustrations, a contrast reversal and a completed brand outro.
- Verify 13 short boundary bridges for each film; inspect before/during/after frames for no visible gap, blank reset, duplicated unintended object or hard crop. Check carrier logic and high-contrast crimson/pale staging.
- Verify cue event IDs exist in the resolved visual timeline; no SFX scheduled simply because a scene starts.

### During rendering

- Generate a contact sheet of each video at multiple timestamps (prefer every second plus additional transition frames). Inspect the sheet **and the actual motion**; stills alone cannot prove good timing or smoothness.
- Inspect representative 11-frame bridges and popup animation clips. Correct clipping, wrong transforms, unreadable type, full-screen empty space, missing icons and overlaps.
- Preserve legibility at 25% or 480p viewing size. Avoid letting words crowd over product cards for their entire readable hold.
- If a glitch occurs, fix the source and re-render; do not conceal it under a black interstitial.

### Export checks

- Five real separate MP4 files, each **30.000 seconds** with H.264, `yuv420p`, 1920x1080, 30 fps, AAC stereo audio at 48 kHz. Probe outputs with `ffprobe` or equivalent, not assumptions.
- Five source-ready edit packages or one master source ZIP with all scenes, local assets, exact scripts, SVG/logo/fonts with licenses, timeline data, audio events, stems, and render scripts.
- Five contact sheets and a QA report including frame counts, duration, audio stream present, loudness/true peak, exact-copy status, and limitations of any subjective audio check.
- No silent or false positives; if audio mix changed, measure actual encoded audio.
- Run skill validation against the local version of Codex's skill schema; include installation/use instructions and a test that invokes the new skill on a different 15-second vertical brief. Confirm output is consistent without copying one of the five films.

### Test review rubric (score honestly, 1-5 each)

1. **Brand fidelity:** authentic Automation ERA logo, exact red/black/pale hierarchy, typography.
2. **V2 style fidelity:** oversized punchy but clean type, dark/red/light reversals, glossy-free vector UI, full-canvas graphic staging.
3. **Transition continuity:** responsive push/rise/expand bridges feel related, not a disconnected slideshow.
4. **Pop-up quality:** readable geometric overshoot, independent 2-4 frame staggers, smooth crisp settling.
5. **Rhythm:** energetic first two quick beats, legible midfilm product sequences, strong end-card resolution.
6. **Sound-to-motion relationship:** original crisp SFX land on actual visual events, lively music supports but does not drown details.
7. **Distinctness:** the five films share a design system but do not repeat identical product mechanics.
8. **Editability and stability:** changing exact copy, timings, topic, aspect ratio or audio does not break the brand or other films.

Explain any score below 4 and repair material flaws before final delivery. If a source video was provided, compare contact sheets and selected 1-2-second intervals to its actual rendered look before declaring fidelity.

---

## 7. Execution instructions: do the work autonomously

1. Inspect working directory and all attached ZIPs/assets. Identify V2 and V3 source separately; **V2 wins** for this task. Find official brand assets from the site/source if needed.
2. Create a concise implementation plan in the repository, but proceed with execution instead of asking me for creative details.
3. Build the **separate** `automationera-motion-v2` Codex skill with meaningful references, verified files, scripts and a valid entrypoint. Keep `SKILL.md` compact; store the deeper creative/technical detail in its `references/` and tokens.
4. Build/refactor the video renderer and 5 film data plans; implement all V2 typography families, UI components, transitions, logo and outros. Keep exact text/frame boundaries.
5. Build original audio engine and five synchronized music/SFX masters with separate stems and semantic cue reports. Render and mix actual audio.
6. Generate test stills and contact sheets; fix real layout/legibility/transition defects. Render full-length films at the final resolution; listen/measure sound where capability allows; correct clipping and loudness.
7. Check the result against the full acceptance criteria, perform an alternate-format skill smoke test, create a source ZIP and verified outputs, and give the actual file paths and commands.
8. If one tool fails, use a safe, technically correct fallback. Do not silently drop deliverables, replace actual motion with static title frames, or claim success on unrendered source.

### Handoff format

Report a simple list with:

- `automationera-motion-v2` skill location and packaged ZIP path;
- five final MP4 paths, each verified duration and resolution;
- source project ZIP and instructions to run/modify any sample;
- audio stems, event manifests and contact sheet paths;
- QA summary with measured audio and any remaining caveat.

**Do not respond with just a proposed plan. Create everything possible in the current environment. Do not ask me questions about script, topics, timing, or visual choices: the approved Version 2 direction and exact detailed materials below already answer them.**

---

# APPENDICES - AUTHORITATIVE V2 SOURCE SNAPSHOT

The appendices preserve the **original V2 scripts, scene boards, factual portfolio boundaries and style token values** from the editable sample source archive. These are specifications for Codex to implement, not a claim that another computer has access to that archive. If the ZIP is attached, cross-check its actual source as the primary implementation reference. Do not confuse the V2 style with the separate GSAP V3 experiment.


---

## APPENDIX A. Exact on-screen copy and frame timing
