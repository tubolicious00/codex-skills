# Directing the pictures

Start with new evidence for the topic. Plan the explanation with sound muted. For each important change identify what stays fixed and what moves. Reuse that subject deliberately within this episode. Check prior jobs for stale compositions. The QA frames are for visual comparison only.

## Data model

Run init to get the empty deck. Write story.json, keeping its 16 scene rows, 20 shots and line array lengths. The brand is automatic. Each row has scene, section (brief uppercase chapter), lines and shots. Use [setup, emphasis] and retain the third element in scenes 5 and 9. Leave setup empty on the first and last opening punches, the standalone answer and the last band in scene 4. Keep the largest words short. Aim for 95–108 spoken words including the brand.

Scene 1 changes at 1.30 and 2.80 seconds. Scenes 9 and 14 change at local 1.02 and 1.01. A new caption alone does not force a new picture. Replace whole shot objects when changing kind. Reserve at least one field and one type shot. Read [the complete validated example](example.json) alongside this table. Its dimensions belong only to that story.

| kind | Required inputs | Additional cues |
|---|---|---|
| photo | subject, action and view for new cutouts. Optional partner, style, focus, trace, warning and links | partner, focus, trace and each link used |
| type | No subject. Use dial, window or plain. A dial grows around the answer. | No cutout cue |
| rulers | rulers array of 2–4 objects with start, span, value. Both distances are fractions of the same width. start + span ≤ 1. Use words instead of unsupported numbers. | row1, row2 and so on |
| map | field, plot with at least three vertices, links. Use site to repeat an earlier cutout as station icons. | field, link1, link2 and so on |
| diagram | plot or links or both. Suitable for a path or plan without a map. | One cue per link |
| gap | offset [dx,dy] in radii from pin 1. A distance of 0.12–1 is inside. Above 1 through 1.85 highlights excess. | reading for pin 2 and limit for the tolerance sweep |

Use photo style dial, window, arch or lens with mask true for clipped photography. Other photo styles include split for a pair, sweep for a ruler, contour for a location or plain for the silhouette. Place the landscape behind related shots. For a view from overhead set fieldMode to aerial. Optional opacity controls the field from 0.08 to 0.60. A masked image needs a field. Use ghost for one short word behind a quiet composition and label for one technical note.

## Sources and tracking

Write an ordinary description as subject, partner or field for a new original. Use an earlier original's ID prefixed with @ to repeat it. Scene 1 shot 2 creates s01-photo2, s01-pair2 or s01-field2. Write "@s01-photo2" to redisplay that exact cutout. A reference produces no new file. Link directly to the original. Use a new, distinct image when a changed viewpoint matters. Refit annotations after any change to the source.

For photos use enter 1 from the right or -1 from the left. scale and partnerScale range from 0.5 to 1.6. dx, dy, partnerDx and partnerDy shift the centers by up to 320 pixels. focus is one [x,y]. trace is a sequence of two or more points. warning brackets a real conflict at the focus or trace end.

Use links with from and to points. Coordinates are fractions from the top left. Photo links start on the primary image and end on the moving partner, tracking both. For map and diagram, the drawing area spans (108,722) to (972,1584) in 1080 × 1920 pixels. Share exact target points for converging rays. mode is beam, measure or dash. Add angle in radians from −0.85 to 0.85 for the direction sector. name labels a station or connection. Use compact IDs near edges. Avoid placing a label across a title.

## Cue contract

Give motion.main and each active field, ghost, label and table entry a separate object with highlight and phrase. Name the visible change in highlight. Copy a complete caption element from this shot into phrase. The last picture of row 9 uses the third element. Optional nonnegative delay in seconds shifts a cue within that shot. Use sfx only at visible contacts. Setting it on main replaces automatic entrance audio. Set main.sfx to none for a silent entry. Check motion.md for the actual entrance, exit, phrase and time.

For an offset demonstration, establish the first row, shift the next start while keeping length constant and repeat that shift on the final word. For tolerance, keep the same origin and move only the tested point. Select comparisons that answer the specific question.

## Common mistakes

| Symptom | Correction |
|---|---|
| A recurring object triggers a duplicate warning | Reference one earlier file with @ instead of copying it. |
| The answer contains an unrelated object | Replace the whole shot with kind type and its cues. |
| A sight line misses the prism | Set to relative to the cropped partner. Check entry and hold. |
| A diagram appears all at once | Assign each link or row to a different phrase or delay. |
| A descriptive field is present but no image appears | Supply the RGB PNG in shots.md. Draft mode tolerates missing files. |

