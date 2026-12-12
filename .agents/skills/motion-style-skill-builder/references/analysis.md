# Reference analysis and motion recipes

## 1. Establish the evidence

Identify the actual reference and the permitted files that can be retained. Prefer a playable local reference or supported playback. Use ffprobe, or the chosen engine's media inspector, to obtain dimensions, time base, fps, decoded frame count and audio streams. Keep fractional frame rates rational. For variable frame rate, keep presentation timestamps and declare how the reconstruction maps them to its target timeline.

If the user supplies only a URL, use an authorized viewing route. Do not bypass display or download restrictions. When permitted, analyze a local file with FFmpeg. Log any removed audio, missing intervals or source uncertainty. Use the timestamp of the exact version you inspected.

If only stills are available and the user accepts reduced evidence, map visible composition, typography, palette, and layer hierarchy first. Treat all uncovered timing, easing, and sound as authored. Use approved timestamps only where present. Make the moving proof from those authored recipes and compare settled frames with the supplied stills. Review the new motion for readability and internal timing without assigning a motion-fidelity score against unseen footage.

## 2. Map the edit

Watch the reference at normal speed. Mark the opening, typical beat, densest motion, significant transitions and ending. Inspect a contact sheet across the full timeline. Then sample consecutive frames around every signature entrance, peak, settle and cut. Candidate cut detection helps locate changes, and visual inspection distinguishes a cut from a flash, an occlusion, or a live camera shift. Preserve authored dwell time separately from move duration.

For each relevant shot record this minimum material.

| Field | What to record |
| --- | --- |
| Location | Shot or effect ID, frame or timestamp range, reference canvas, and sample frames |
| Composition | Main focal point, grid and safe margins, foreground/background separation, shot scale, and negative space |
| Type and palette | Typeface evidence, weight, tracking, line breaks, alignment, text treatment, color role and contrast. Compression changes measured colors. Treat sampled RGB as approximate unless corroborated by source assets. |
| Movement | Objects involved, transform origin, normalized positions, start/peak/end values, timing, stagger, settle, ease shape, and occlusion or overlap |
| Effects and sound | Masks, blur only where visible, shadows, depth, line draws, and cue placement relative to the visual event. Document what cannot be verified through listening or source inspection. |

Label each parameter as **observed**, **estimated**, or **authored**. A known source transform can provide exact values. A compressed frame sequence can support approximate geometry and timing. Identify fonts only when there is evidence for the name. Record a substitute when necessary.

## 3. Write the style system

Select the few mechanisms that make the style recognizable. Convert them into named recipes with intent, layers, start and end states, timing at the reference fps, a reduced-motion or format variant when requested, and a failure example. Keep style rules separate from sample topic, copy, brand and content.

Use a frame-stepped ledger for each recipe. For example, a pop might document an element at 0.78 scale and +80 px at local frame 0, at 1.04 and −4 px at frame 8, and at 1.0 and zero offset at frame 15. Those numbers describe one authored Automation ERA recipe. Measure the new reference independently.

Use the same marker IDs in the scene plan and cue ledger. A marker denotes a visible event such as a card peak, a word arrival, or a transition midpoint. Store audio offsets relative to that marker. Keep original footage, soundtrack, or project files out of a distributed skill unless their distribution is permitted.

