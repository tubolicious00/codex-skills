# One topic, one visual world

Start with a new visual question. Draw the viewer's attention to a feature, change it and show the result. Think through the entire sequence with sound muted. Replace whole compositions across reels. Use ordinary concrete nouns in the subject field. For a necessary returning object, show a distinct part, consequence or relationship in another frame. Avoid the reference's tape, torn eye, tripod portraits, concrete marks, bubble level, prism, house and pencil-on-plan montage.

Before writing copy, name the specific cause, the visible clue and the owner's next action. Use those to choose the opening, explanation and closing visual. For every cut describe what a viewer will learn from the picture alone. Try a different location, subject distance and direction of movement on the next beat. Avoid a fixed cycle of the seven treatments. Use paired objects when the relationship matters, a contextual field when the location matters and a tight detail when the physical evidence is small. Review secondary objects and fields for reuse too.

## Fill the empty story.json

Keep the row order and array lengths. Write a brief uppercase section name, caption lines and shots. Use [setup, emphasis] and for rows 5 and 9 [setup, emphasis, third line]. The first and third phrases of row 1, row 3 and the last phrase of row 4 require empty setup. Use very short punch words there. Keep each setup and emphasis concise. The brand is automatically spoken last. After apply and text, count words in script.txt. Adjust story.json and reapply if needed.

Each shot uses subject, action, view and style. Write concrete action and framing in plain language. These feed the generation briefs. Use style plus optional controls below to animate the relationship. Every picture can take any style. Mix at least four, maximum two identical in succession. Change the order from recent episodes. Use 20 distinct main subjects. The three pictures of row 1 switch at 1.30 and 2.80 seconds. Rows 9 and 14 each switch once, at local 1.02 and 1.01. Every other row needs one image. The closing 3.5 seconds retain the original logo. A unique contour texture is generated per reel.

| Style | Treatment |
|---|---|
| dial | Engraved blue disc behind the object |
| window | Framed square, survey corners, printed hatch |
| sweep | Moving ruled strip with angled end |
| arch | Tall arched backing and fine vertical divisions |
| split | Staggered offset panels, useful for contrasting objects |
| lens | Machined bezel, concentric calibration rings |
| contour | Quiet topographical field and offset sight lines |

Optional shot keys are field (new low-contrast location photo), partner (second distinct cutout), enter (−1 or 1), scale (0.5–1.6), dx and dy in pixels, label (up to 24 characters), focus [x,y], trace [[x,y],[x,y],…] and warning (true only for a real conflict). Coordinates are fractions of the full primary image measured from top left. The line follows the cutout as it moves. For rows 4, 10–13 and 16 use focus, a precise trace or an object pair to explain the topic. Fit marks after looking at the actual art. Keep text out of photographs.

A single syntax example, never a default subject:

```json
{"subject":"hinged sluice gate","action":"water slips under the raised lip","view":"low side elevation","style":"window","trace":[[0.16,0.69],[0.48,0.72],[0.86,0.73]],"label":"FLOW"}
```

A draft shows each missing subject by name. Replace every draft marker with actual artwork before delivery. Inspect all shots against the new brief first. Compare with the reference only to check visual hierarchy and timing after the pictures have been conceived.
