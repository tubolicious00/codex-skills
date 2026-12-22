# One topic, one visual world

Start with a new visual question. Draw the viewer's attention to a feature, change it and show the result. Think through the entire sequence with sound muted. Replace whole compositions across reels. Use ordinary concrete nouns in the subject field. For a necessary returning object, show a distinct part, consequence or relationship in another frame. Avoid the reference's tape, torn eye, tripod portraits, concrete marks, bubble level, prism, house and pencil-on-plan montage.

Before writing copy, name the specific cause, the visible clue and the owner's next action. Use those to choose the opening, explanation and closing visual. For every cut describe what a viewer will learn from the picture alone. Try a different location, subject distance and direction of movement on the next beat. Avoid a fixed cycle of the seven treatments. Use paired objects when the relationship matters, an isolated landmark when the location matters and a tight detail when the physical evidence is small. Review secondary objects for reuse too.

## Fill the empty story.json

Keep the row order and array lengths. Write a brief uppercase section name, caption lines and shots. Use [setup, emphasis] and for rows 5 and 9 [setup, emphasis, third line]. The first and third phrases of row 1, row 3 and the last phrase of row 4 require empty setup. Use very short punch words there. Keep each setup and emphasis concise. The brand is automatically spoken last. After apply and text, count words in script.txt. Adjust story.json and reapply if needed.

Each shot uses subject, action, view and style. Write concrete action and framing in plain language. These feed the generation briefs. Use style plus optional controls below to animate the relationship. Every picture can take any style. Mix at least four, maximum two identical in succession. Change the order from recent episodes. Use 20 distinct main subjects. The three pictures of row 1 switch at 1.30 and 2.80 seconds. Rows 9 and 14 each switch once, at local 1.02 and 1.01. Every other row needs one image. The closing 3.5 seconds retain the original logo. A unique contour texture is generated per reel.

| Style | Treatment |
|---|---|
| dial | Engraved translucent disc behind the object |
| window | Framed square, survey corners, printed hatch |
| sweep | Moving ruled strip with angled end |
| arch | Tall arched backing and fine vertical divisions |
| split | Staggered offset panels, useful for contrasting objects |
| lens | Machined bezel, concentric calibration rings |
| contour | Quiet topographical field and offset sight lines |

Optional shot keys are partner (second distinct cutout), enter (−1 or 1), scale (0.5–1.6), dx and dy in pixels, label (up to 24 characters), focus [x,y], trace [[x,y],[x,y],…] and warning (true only for a real conflict). Coordinates are fractions of the full primary image measured from top left. The line follows the cutout as it moves. For rows 4, 10–13 and 16 use focus, a precise trace or an object pair to explain the topic. Fit marks after looking at the actual art. Keep text out of photographs.

## Required motion plan

For each graphic specify the highlight, entrance, exit and exact spoken phrase. Choose the movement with the shot controls below. The compiler writes the matching entry and exit descriptions to motion.md. Read the completed plan before generating images. Each row must describe a visible event the viewer can follow with sound muted.

| Graphic | Entrance and highlight | Exit |
|---|---|---|
| main | Set enter to 1 for a slide from right or -1 from left. Name the physical detail framed by the selected style. The subject accents the phrase. | Follow the scheduled zoom, swipe or cut |
| partner | Slide from the opposite side. Explain the comparison. | Leave with the main subject |
| focus | Tighten the reticle around one feature | Leave with its subject |
| trace | Draw from first pin to last along a real edge or path | Leave with its subject |
| label | Fade up the name of the feature | Leave with its subject |
| Type and brand | The engine records rising words and the compass reveal | Replace at the next beat or hold the logo to the end |

Each shot requires motion.main. Add one matching motion entry per active partner, focus, trace and label. A warning uses the marked feature's cue. The highlight names the concrete feature and why it matters. Copy phrase from one complete nonempty caption part that begins during this shot. In row 9 the second picture uses the third line. The cue time is relative to the scene in the renderer and absolute in motion.md.

For a line [“Water catches”, “at the lip.”], the subject slides in from the right and the trace draws along the raised lip on “at the lip.” Both push in and cut if the next transition is a zoom.

```json
{
  "subject": "stone drain channel",
  "action": "a shallow pool collects behind the raised outlet",
  "view": "low side profile",
  "style": "window",
  "enter": 1,
  "trace": [[0.24,0.58],[0.63,0.58],[0.67,0.46]],
  "motion": {
    "main": {"highlight":"water held upstream of the outlet","phrase":"Water catches"},
    "trace": {"highlight":"raised edge blocking the shallow flow","phrase":"at the lip."}
  }
}
```

## Common mistakes

| Red flag | Correction |
|---|---|
| A preset name substitutes for the motion plan | Describe what changes and tie every active graphic to a phrase. |
| A copied master frame suggests a background switch | Keep the fixed edition through zooms, swipes and the end card. |
| A draft passes so speech is assumed synced | Play the recording and inspect the entry, readable moment and exit for each cue. |
| A location needs context | Use an isolated secondary subject with its own cue. |

A draft shows missing subjects by name. Replace every marker with actual artwork before delivery. Compare the reference for visual hierarchy and motion after conceiving the new story.
