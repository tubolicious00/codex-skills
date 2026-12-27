# Build an original scene sequence

Use [story-v8.json](story-v8.json) as a runnable syntax example. Replace all content. The top-level object has hooks, selected and scenes. Draft three distinct hooks with line, visual and reason. Put the winning number (1–3) in selected. Open scene one with that line in say and show its promised visual. The two rejected lines stay in the planning file. Older arrays in flexible.json and example.json are compatibility fixtures only.

## One scene per shot

- Set seconds for each shot, rounded to 30 fps. Budget 26.5–56.5 seconds plus the automatic 3.5-second close. Allow at least 0.8 seconds per shot and longer for a sequence of actions. Aim for 2.1–2.4 spoken words per second of the finished reel including the five closing words. A series of pictures can continue one spoken thought.
- Set section to a short chapter. Choose mood from hook, stakes, tension, warning, reveal, proof, explain, clarity, solution or relief. Include a genuine relief scene, e.g. the owner sees a safe next step. paper defaults to auto. Only Mix changes color. Use a coherent stretch of one paper until the argument turns.
- Put full speech in say, omitting the automatic brand. Spell out units. Set copy to an ordered list of short, unique, contiguous spoken excerpts. The first hook excerpt opens immediately. Keep it at the start of say. Use an empty list for a visual-only explanation under speech. Type shots always need words. Keep qualifiers that affect meaning. Arrange for the sentence to remain true when read muted.
- Review out/qa/story.json. Coverage counts normalized words in copy divided by spoken story words, excluding the logo. Aim for 65–70% for flexibility. Each phrase needs at least 0.68 s or 0.19 s per word, whichever is longer, after allowing for entry and transition handles. Keep each phrase to one or two clean lines. Fix issues before approval. Review notes by eye.
- shot contains a single kind, layout, camera and its data. edit belongs on the scene. See [motion](motion.md) for camera, travel and transitions. Choose compositions that do different jobs.

| Layout | Use |
|---|---|
| wide | Establish a location with an actual field photograph |
| editorial | Left-aligned text, subject offset to the right |
| portrait | Center the human consequence or one hero |
| detail | Inspect a physical clue with a tight crop |
| compare | Two cutouts with sight line or relative movement |
| plan | Readable top-down geometry |
| impact | Large type-only question or answer |
| quiet | A smaller subject and room to breathe |
| beforeAfter | Two registered originals separated by a moving reveal |
| sequence | One demonstration building through several actions |
| custom | Job-specific 2D drawing in custom.js |

## Actions and sound

marks maps each named event to a unique fragment of say, or to an object with phrase, optional offset in seconds (−2 to +2), sfx and detail. A mark is the time an action lands. Start movement before contact. Choose a word early enough to let the action finish before the cut. In the first frame keep the problem legible. Align with actual speech after recording. Preview with audio and verify against motion.md.

~~~json
{
  "seconds": 3.8, "section": "THE CHOICE", "mood": "relief", "edit": "compare",
  "say": "Move a stake before the concrete goes in.",
  "copy": ["Move a stake", "before the concrete"],
  "shot": {"kind": "proof", "demo": "stake", "layout": "plan", "camera": "settle"},
  "marks": {
    "move": {"phrase": "stake", "offset": 0.36, "sfx": "stake", "detail": "Peg seats on the new mark"},
    "fix": "goes in"
  }
}
~~~

For proof choose a demo below. Use its named events to control timing. Otherwise it animates proportionally. Use a new drawing for a different relationship. Never present a schematic as the measured location or rights of a real owner.

| Demo | Visible change | Available marks |
|---|---|---|
| bedroom | Roof clears, lot line crosses the bed, conflict is hatched | roof, line, conflict |
| frontage | Divide the same parcel, show one frontage, rotate the divisions, show three | divide, one, turn, all |
| corner | Expected corner gives way to the whole parcel and possible corners | point, share, option |
| stake | Reposition the peg while the masonry stays put | move, fix |
| deed | Open the record and check a detail | open, verify |

Use main, field, partner, focus, trace, link1, row1, ghost or label for corresponding layers. Set interaction on a photo to aim, separate, place, lift, tilt or unfold. Use the act mark to time it or the beforeAfter wipe. Both aim and separate require partner. For links, time the line with link1. Audio roles are click, hit, whoosh, paper, latch, trace, stake, fence, concrete, debris, confirm, field, rustle, rise or none. Only explicitly scored contacts and the automatic brand bell sound. Emphasize a few meaningful actions. See [audio](audio.md).

## Original code for the episode

Use kind custom, layout custom, draw set to a new registered name and params for data. Edit only the job's custom.js for the drawing. The built-in measure example shows a working routine. The stage handles camera, headline, branding, paper and field. Draw below the headline, typically x 90–990 and y 690–1600. Keep the interpretation honest, with a stable origin, units and stationary reference. Fit the artwork around people and labels at the camera extremes.

~~~js
registerScene('setback', ({ctx, cue, ink, word, params}) => {
    const f = cue('move', .70, .85)
    const x = 320 + f * 280
    ctx.fillStyle = ink
    ctx.fillRect(270, 770, 6, 660)
    ctx.strokeStyle = ink
    ctx.lineWidth = 8
    ctx.strokeRect(x, 900, 280, 400)
    word(params.edge || 'LOT LINE', 272, 1510, 40, ink, 'm', 'center', 330)
})
~~~

The draw callback also receives age and duration in seconds, normalized phase, paper, lite, images, sources, progress(startFraction,endFraction) and photo(isPartner,[cx,cy,w,h]). cue(name,defaultFraction,spanSeconds) returns 0–1, reaching 1 at contact. photo returns a local point mapper. Use the provided word helper for visible text. Balance save and restore. Avoid network access, timers, random values and state from earlier frames. Prove arbitrary seeks match. Editing custom.js invalidates the board and review.

## Photo and technical inputs

| kind | Required inputs | Additional cues |
|---|---|---|
| photo | subject, action and view for new cutouts. Optional partner, style, focus, trace, warning and links | partner, focus, trace and each link used |
| type | Use impact for type only. For a dial or window behind the subject area use portrait instead. | No cutout cue |
| rulers | rulers array of 2–4 objects with start, span, value. Both distances are fractions of the same width. start + span ≤ 1. Use words instead of unsupported numbers. | row1, row2 and so on |
| map | field, plot with at least three vertices, links. Use site to repeat an earlier cutout as station icons. | field, link1, link2 and so on |
| diagram | plot or links or both. Suitable for a path or plan without a map. | One cue per link |
| gap | offset [dx,dy] in radii from pin 1. A distance of 0.12–1 is inside. Above 1 through 1.85 highlights excess. | reading for pin 2 and limit for the tolerance sweep |

Use photo style dial, window, arch or lens with mask true for clipped photography. Other photo styles include split for a pair, sweep for a ruler, contour for a location or plain for the silhouette. Place the landscape behind related shots. For a view from overhead set fieldMode to aerial. Optional opacity controls the field from 0.08 to 0.60. A masked image needs a field. Use ghost for one short word behind a quiet composition and label for one technical note.

## Sources and tracking

Write an ordinary description as subject, partner, mid or field for a new original. Use an earlier original's ID prefixed with @ to repeat it. Scene 1 creates s01-photo1, s01-pair1, s01-mid1 or s01-field1. Write "@s01-photo1" to redisplay that exact cutout. A reference produces no new file. Link directly to the original. Use a new, distinct image when a changed viewpoint matters. Refit annotations after any change to the source.

For photos use enter 1 from the right or -1 from the left. scale and partnerScale range from 0.5 to 1.6. dx, dy, partnerDx and partnerDy shift the centers by up to 320 pixels. focus is one [x,y]. trace is a sequence of two or more points. warning brackets a real conflict at the focus or trace end.

Use links with from and to points. Coordinates are fractions from the top left. Photo links start on the primary image and end on the moving partner, tracking both. For map and diagram, the drawing area spans (108,722) to (972,1584) in 1080 × 1920 pixels. Share exact target points for converging rays. mode is beam, measure or dash. Add angle in radians from −0.85 to 0.85 for the direction sector. name labels a station or connection. Use compact IDs near edges. Avoid placing a label across a title.

## Common mistakes

| Symptom | Correction |
|---|---|
| A recurring object triggers a duplicate warning | Reference one earlier file with @ instead of copying it. |
| The answer contains an unrelated object | Replace the whole shot with kind type and its cues. |
| A sight line misses the prism | Set to relative to the cropped partner. Check entry and hold. |
| A diagram appears all at once | Assign each link or row to a different phrase or delay. |
| A descriptive field is present but no image appears | Supply the RGB PNG in shots.md. Draft mode tolerates missing files. |

