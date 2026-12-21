# Rebuilding the approved V2 motion

## Visual hierarchy

Use the bundled code as the working composition. The stage measures 1080 × 1920, portrait, at 30 frames per second. Frame zero must already have a recognizable subject and legible hook. One dominant idea per view. A person or instrument can crop into the lower edge, but a measurement must stay visible. Review at 360 × 640. Keep meaningful type between x 90–955, y 300–1500 where possible. Keep crucial labels clear of the lower caption and right platform controls. Tiny decorative marks may extend to the trim.

| Layer, back to front | V2 treatment |
|---|---|
| Field | Off white #F7F8FA with a cool vignette, or midnight #080F3D falling toward near black. Use survey navy #111A52 as the shadow. The initializer makes a new seeded paper grain and contour map for each reel. |
| Place | Low-contrast new monochrome aerial in screen mode over navy, 23–55%, or multiply on paper, 13–21%. Ridge behind a portrait uses multiply at 58%, or screen on navy at 35%. Drift the landscape by tens of pixels behind the subject. Never draw a made-up property over a real address as if verified. |
| Drafting | Topographic isolines, field crosses, very light registration marks, corner brackets and a progress hairline. Keep these subordinate. On dark shots reserve clear space in the top third for the headline. |
| Instrument or diagram | Topo blue #2B63B8 to navy gradient, contour engraving, inner glints and a moving partial index on a dial. Use 1–2 px minor divisions, 3–5 px boundaries, 6–14 px illuminated accents. Sky #8DBAE8 marks a reading. Use #D71920 only when something is wrong, on a short bracket, cross or tiny warning. V2's peak red area was about 0.2% of one frame. Aim below 0.5%, never a red background or large disc. |
| Subject | High-contrast silver photographic cutout with clean alpha. Use a 14–32 px soft blue-black contact shadow. Crop at a deliberate edge. One cutout can overlap the blue instrument. Use a second object only to explain a relationship. |
| Evidence | A reticle must land on the engraved center, a beam must leave the aperture, a prism must sit on its pole, and a leader must end exactly at its subject. Register with visible edges after every asset change. No decorative false measurements. |
| Type | Source Sans 3 weight 430 with −0.049 em tracking on the light setup line. Manrope 800 with −0.066 em tracking on the answer. Typical 65–86 px setup, 95–165 px emphasis, up to 284 px for a one-word punch. Body centered around x 515, first baseline y 357–462. Monospace 16–31 px with +0.095 em for technical notes. White lettering on navy. Use exact logo lettering from SVG. |
| Branding | At x 69, y 95 draw the compass and compact company name with a single chapter label below. The upper right carries a small tick dial on paper or restrained overlapping circles on navy. The last 3.5 seconds belong to the unaltered official lockup. |

## Scene score

Times are seconds from the master start. Preserve the incoming motion and relative pace. Choose a concept that fits each beat. These are reference functions, not mandatory facts. The two diagrams around 8 s and 26 s give the audience more time to follow a process. The bundled assets/structure.json contains the exact composition parameters, with empty media slots.

| Start | Layout and incoming cut | Principle and adaptation |
|---:|---|---|
| 0.00 | reading, paper, direct | Float a photoreal object over the engraved disc, hook left aligned in white. At 1.30 whip to a small human on an extruded pedestal. At 2.80 (new art F85) cut to a different shot of the opening subject. Change both index tags and the ruler if units differ. Slots tape, full, return, ridge. |
| 4.23 | question, navy, zoom | Torn paper strip enters from the right, crosshair narrows. Emphasize the misconception after one second. Fit eye to the fixed target at 533,1039. |
| 6.83 | yes, paper, slam | One short answer on the dial and a tiny qualifier. Change tags and rim text. Do not force a yes/no answer for a conditional point. |
| 8.04 | offset, navy, zoom | Animate a known reference then two equal-length graduated tapes with shifted origins. The red bracket denotes the offset. Use this only for an offset. Otherwise use diagram or a bespoke equivalent. |
| 12.30 | engineers, paper, zoom | Profile enters from left. Build light line, bold line, last noun. A human connects the problem to the solution. |
| 14.16 | accuracy, navy, slam | Push into the instrument. The lens shows a field reflection and locking reticle, with a tiny status on the LCD. Fit the aperture to the optic with an anchor. |
| 15.98 | control, paper, zoom | Introduce evidence in a framed aerial square. The object settles from the lower left with slight rotation. |
| 18.08 | coordinates, navy, slam | New macro shot of the same subject, crosshairs converge and the leader resolves. Set rightLabel and leftLabel in reel.json. |
| 20.37 | leveling, paper, zoom | Instrument centers over a point. At local 1.02 cut to a distinct circular detail on axis. Update the graphic to illustrate the action spoken. |
| 22.72 | aim, navy, zoom | Show an operator and a prism, then move a light pulse along the sight and grow an angle sector. Align all endpoints to the photos. |
| 26.04 | baseline, navy, zoom | Establish road, adjoining lots, hatch, north arrow and outlined parcel. First sight arrives from A, then B. Each has a different instrument cutout. Both converge on a fixed corner. |
| 30.10 | compare, paper, zoom | A machined silver bezel surrounds a graticule. Illustrate a range with a hatched edge. Keep a pause for reading. Use only if a range makes sense. |
| 33.82 | gap, navy, slam | Animate the second observation beyond the range. Red arrives when it exits, and hatching isolates the excess. No invented legal threshold. |
| 35.40 | check, paper, zoom | Reveal the person reviewing the result. At local 1.01 swipe to a different photograph showing the follow-up action. |
| 38.00 | catchIt, navy, slam | Show the consequence on a property cutout. Trace an actual edge, attach pins, dimension and one leader. Fit the photo to the three corners or use a poster. |
| 39.51 | plan, paper, zoom | Slide in the plan. Animate an independent hand and pencil along the final line. Bind the tip to the end of the stroke. Finish the practical takeaway. |
| 41.50 | end, navy, zoom | Clear the header. Settle the compass from −0.74 radians and 1.6× over 0.63 s. At local 0.62 reveal the lettering through a 0.47 s mask. Hold to 45.00. Keep the original SVG composition and proportions. |

## Camera and drawing rules

The camera in edit.js is deterministic. Preserve seek(t), including reverse seeks. Use one timeline for frames, words and sounds. Variables t, u, d, p are absolute seconds, local seconds, shot duration and local fraction. up(a,b) is 1 − (1 − clamp((u−a)/b))⁴. Prefer this easing to spring overshoot on measurements.

- A zoom accelerates during the last 0.24 seconds with the cube of normalized time. The scale reaches 1 + 0.59 × progress. The next shot begins at 1.27× and resolves over 0.26 seconds. Keep the pivot at 540,960 or move it deliberately to an object shared by both frames.
- A slam begins at 1.13× and settles in 0.19 s. No crossfade. A lateral whip uses ±403 px with cubic falloff for 0.19 s on each side of its contact. Motion blur uses nine decreasing-alpha copies of the frame, scale delta 0.021 per pass and 28 px lateral separation. No blur on the hold.
- Light type rises 42 px over 0.26 s. The keyword rises 58 px over 0.32 s on the stressed word. Shorten or split text before visibly squeezing it. Keep the exact spoken meaning. No second bottom subtitle strip over the kinetic captions.
- Let a focus detail move once and settle. Use parallax on depth layers. Preserve rigid instrument geometry. Never warp people or spin a technical drawing just to fill time. Keep map north and screen coordinates stable during a comparison.
- Draw the evidence in order. Establish a reference, reveal the alternative, then measure the difference. Use only defensible dimensions. If the scale is unknown, omit numerical values and all disclaimer text. Never let an animated pointer touch a value while the VO says another.
