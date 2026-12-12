# Production and QA

## Choose tools based on the signature motion

| Need | Default route |
| --- | --- |
| Probe, seek, cut candidates, inspect sound, make sheets | Prefer a local FFmpeg/ffprobe build with the filters you need and a permitted source file. Use a fallback decoder or an available video review skill such as watch when suitable. Inspect the skill's behavior before invoking it. |
| Deterministic vector layers, React layouts, reusable components | Use Remotion/React/TypeScript and SVG. Read the installed remotion-best-practices skill and its relevant references when available. Drive motion with the composition frame. Use a pinned dependency set and the official renderer. |
| HTML/CSS scene composition, established web assets, timeline tooling | Use HyperFrames when the HTML renderer fits the effects and selected output. Read the installed hyperframes and hyperframes-cli skills where available. Use CSS, WAAPI, or a seekable GSAP timeline only if needed. Confirm the selected engine can render the required format before committing to it. |
| Custom sound, images, or footage | Prefer user-supplied and permitted local assets, original SVGs for vector motion, and original procedural sound for synthetic cues. Use an audio or image plugin only for requested work that needs it. ElevenLabs can support authorized narration or designed audio when available. Keep optional services outside the core build. |
| Difficult rendering or format QA | Use systematic-debugging and verification-before-completion if installed and useful. Inspect the tool output and test the specific failure. A blocked browser, unavailable plugin, or unlicensed font needs a concrete fallback or an explicit limitation. |

Use the engine that can implement the hardest observed mechanic directly. Paint or composite only the effects that the reference needs. An existing project or user-mandated engine takes precedence when compatible. Use a connector if it can access the requested source reliably. A capture-only workflow, prompt generator, or fixed MP4 template cannot substitute for an editable motion starter.

## Build in this order

1. Define a plan with canvas size, fps, exact frame count, scene IDs, ordered intervals, the user's copy, layers, and markers. Use one absolute frame clock with start-inclusive/end-exclusive intervals. Test that scenes cover the film with no gaps or unintended overlap.
2. Implement reusable primitives for the reference's signature sequence. Use composition frame or exact seek time for every moving value and deterministic randomness when required. Confirm font and media readiness. Use intent-based layer names and editable assets. First render the hardest type move, the key object action, and one representative handoff.
3. Build the rest of the primary proof around that tested mechanic. Reflow for any additional format the user requested. Preserve locked script, cue and scene timing. Make transitions overlap inside the planned timeline. If new copy has a different word count, preserve locked scene and cue boundaries. Re-space unlocked word starts inside the reveal window while retaining readable settled time. If explicit word-level anchors cannot fit the new copy, ask which word groupings or anchors may change.
4. Attach sound to visible markers. Track frame/sample offsets, organized stems, and the final mix when the target uses sound. Set level targets from the brief or publishing format. If audio is omitted by agreement, verify the export as silent.
5. Render a review export and verify it. Then use the generated skill against a distinct second brief. Repeat its required-input policy, use the starter in a clean copy, and render a small sample that exercises the signature motion. Keep both proofs editable and identify any reference use in the handoff.

## Avoid

- Treating a moodboard, still image, shot description, or engine default as evidence for timing.
- Tracing the whole reference frame or playing it underneath a demo to make a result seem equivalent. Rebuild meaningful layers so they can be edited and applied to the next topic.
- Importing unapproved branding, source footage, soundtrack, or fonts. Use exact source assets only within the approved use. Record any replacement.
- Replacing subject-specific choreography with a generic transition pack, copying a prior style's token values blindly, or adding invented effects to match an impression.
- Using live wall clocks, late-loading remote assets, arbitrary sleep-based capture, or a different animation result when seeking the same frame. Avoid stretching an existing render to make portrait.
- Citing a successful render or subjective audio check unless it actually occurred.

## Output checks

| Check | Evidence |
| --- | --- |
| Proof structure | Decode the final export. Verify duration, dimensions, fps or timestamps, expected frame count, codec/pixel format and expected audio streams. Check first and last frame and container duration. |
| Visual match | Compare representative settled frames side by side and review actual footage at normal speed. Inspect a frame strip around each major cut and signature move. Look for premature exits, cropped text, misalignment, palette drift, broken easing or blank flashes. Use image differences only for authorized close reproduction at matching dimensions and timing. For an agreed stills-only reference, compare settled compositions with the available stills and verify the newly authored motion against its own timeline. |
| Audio | Check markers against the export, use signal tools for peak and loudness when relevant, and listen if playback is available. Record signal measurements and listening separately. |
| Editability | Change content, scene duration, or a visual token in a fresh project. Re-render and verify marker timing and text reflow. The transfer proof uses new copy and a genuinely different subject. |
| Operability | Validate the skill frontmatter and links, install pinned dependencies in a fresh copy, run documented commands and confirm the expected output paths. Run a complete-input and missing-input scenario using the generated skill. |

Fix discrepancies at the source and rerender the affected proof. Report benchmark, observed values, estimates, requested differences and tests performed. Keep failed drafts outside the primary delivery folder.

