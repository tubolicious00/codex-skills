# Author one story without rebuilding the animation

**Make a visible claim, test it, show what to do.** Use the [motion recipes](motion.md) and brand colors. Keep the compact compass header, engraved dials, monochrome cutouts, topographical grain and the navy close. The reference frames are read-only comparison evidence. An old label in the master is never an instruction to add it.

## Copy deck

Edit the generated story.json. Each scene has a chapter, one or more lines, and optional small labels. A line is [setup, emphasis] or [setup, emphasis, last line]. Keep the array lengths, slots and required empty strings. Write complete thoughts across cuts. Use about 95–108 spoken words including the brand. Run apply. Only the resulting reel.json feeds the player. If modifying it directly afterwards run sync. Applying a stale story again will overwrite copy.

For a new hook use two short words or fewer per disc where possible. Example for a **new** owner who found a piece of metal in the ground, beginning with the --fence scene order:

```json
[
 {"scene":1,"section":"CHECK THE MARK","lines":[["","a pin."],["you find","another."],["","which one?"]],"tags":["FIRST FIND","SECOND FIND"],"pedestal":["FIELD","MARK","TOP","POST"],"ruler":false},
 {"scene":2,"section":"CHECK THE MARK","lines":[["can you tell","by looking?"]],"echo":"looking?"},
 {"scene":3,"section":"CHECK THE MARK","lines":[["","no."]],"tags":["CHECK THE RECORDS","F I E L D   C H E C K"]}
]
```

Continue through 16. For shot 4 draw two candidate pins, a known line and only then the measured relation. In shots 12 and 13 compare record evidence with the second location. In shot 16 finish with a concrete action. Do not invent a binding boundary, tolerance, official coordinate or local rule. Verify technical and jurisdictional claims against credible sources. If the facts are unknown, use a conditional explanation and ordinary labels like “fence” or “lot edge”. Never use a disclaimer to rescue a misleading picture.

## Frame map

Each row gives observed frame bounds (inclusive, 30 fps), an approved still and the incoming transition strip. Read it left to right at −8, −4, −2, −1, 0, +1, +3, +8 frames relative to the contact. Compare the paired boards. The old master can contain legacy notes, which V3 removes.

| Shot | Focus | Contact or move | What should physically happen |
|---|---|---|---|
| 1 · 0–126 | [Hook](frames/0024.jpg) | [Swipe 39](transitions/0039-swipe.jpg) | Large real object against blue, vertical pedestal at F40, second angle at F85. |
| 2 · 127–204 | [Question](frames/0184.jpg) | [Zoom](transitions/0127-zoom.jpg) | Torn eye enters. The sight closes on the pupil. |
| 3 · 205–241 | [Answer](frames/0222.jpg) | [Slam](transitions/0205-slam.jpg) | Give one honest answer in the center of the dial. |
| 4 · 242–368 | [First proof](frames/0352.jpg) | [Zoom](transitions/0242-zoom.jpg) | Establish a reference, change one thing, reveal what changes. |
| 5 · 369–424 | [Surveyor](frames/0414.jpg) | [Zoom](transitions/0369-zoom.jpg) | A profile and third word rise together. |
| 6 · 425–479 | [Aperture](frames/0466.jpg) | [Slam](transitions/0425-slam.jpg) | The scan belongs inside the lens. |
| 7 · 480–542 | [Evidence](frames/0530.jpg) | [Zoom](transitions/0480-zoom.jpg) | Real object cropped against the aerial frame. |
| 8 · 543–611 | [Detail](frames/0587.jpg) | [Slam](transitions/0543-slam.jpg) | Leader lands exactly on a feature of the object. |
| 9 · 612–681 | [Level](frames/0663.jpg) | [Zoom](transitions/0612-zoom.jpg) · [Swipe 642](transitions/0642-swipe.jpg) | Full instrument becomes a concentric detail. |
| 10 · 682–781 | [Sight](frames/0759.jpg) | [Zoom](transitions/0682-zoom.jpg) | Light leaves instrument and reaches prism, angle follows. |
| 11 · 782–902 | [Check](frames/0879.jpg) | [Zoom](transitions/0782-zoom.jpg) | Two beams converge on one fixed vertex. |
| 12 · 903–1014 | [Comparison](frames/0943.jpg) | [Zoom](transitions/0903-zoom.jpg) | Give the viewer time to follow both observations. |
| 13 · 1015–1061 | [Result](frames/1052.jpg) | [Slam](transitions/1015-slam.jpg) | Red marks only the excess or conflict. |
| 14 · 1062–1139 | [Follow-up](frames/1128.jpg) | [Zoom](transitions/1062-zoom.jpg) · [Swipe 1093](transitions/1093-swipe.jpg) | Reviewing and acting require distinct pictures. |
| 15 · 1140–1185 | [Consequence](frames/1169.jpg) | [Slam](transitions/1140-slam.jpg) | Trace the actual property edge. |
| 16 · 1186–1244 | [Action](frames/1227.jpg) | [Zoom](transitions/1186-zoom.jpg) | Pencil tip stays on the animated line. |
| 17 · 1245–1349 | [Logo](frames/1320.jpg) | [Zoom](transitions/1245-zoom.jpg) | Compass settles, wordmark reveals, hold. |

## Fitting without programming

Keep the reference starts, field colors, swipes and incoming transitions. Slots 1, 2, 3, 9, 14, 17 retain their native layout. The other slots can retain their native drawing or use poster or diagram. Read [the full alternate scene data](fence.json) for tested fields. Small values live in reel.json. Optional overrides include leftLabel, rightLabel, displayTop, displayBottom, beamLabel, prismLabel, cornerLabel, origin, distanceLabel, rim, result, excess and edgeLabel. Use short functional terms. Set ruler false when it has no meaning. Local caption rows are [start, setup, bold, delay, size, baseline, optional mode, last line, final delay]. Use third, tail, hook, answer or band only where staged. Keep each emphasis visible for at least 0.32 seconds. Shorten copy instead of condensing type.

- **Fit** with art.role fields dx, dy in local pixels, scale as a multiplier, tilt in radians. For fixed attachments use anchor [sourceXFraction,sourceYFraction,targetX,targetY]. An anchor takes precedence over dx and dy. The eye, poster, prism, sighting surveyor, control mark, macro, leveling instrument and house retain their entrance offsets. For other sliding shots prefer ordinary offsets. A poster focus at 531,1000 with a feature at 48% across and 37% down uses [0.48,0.37,531,1000].
- **Lens and pencil** use an automatic moving target when anchored. Enter the lens center or pencil tip fraction and put zeros for both target coordinates. Verify the screen aligns too. Select a different photo if the display or hand pose cannot fit. The prism is local to its own group, centered on 0,0. The sight at the left of the aim shot is 320,1046. Fit a house to screen corners 112,1305 → 728,1400 → 932,1243. Use a poster with one feature if the house outline cannot match.
- **Poster** uses art.hero and art.ridge on paper, or art.hero and art.aerial on navy. Set enter to −1 or 1. Set focus to [x,y,radius,leaderX,leaderY,label]. Avoid consecutive posters. Use each to prove something visible.
- **Diagram** uses only art.aerial. Set plot to vertex pairs, notes to [x,y,label,delay] rows and links to [[x1,y1],[x2,y2],delay,kind] rows. Kind is beam, measure or dashed. Optional bands use [x,y,width,height,delay,warning]. Show a hatched gap only when the story calls for one. Never flatten the work into a series of shape cards.

For two successive comparison diagrams, keep the reference point fixed in scene 12 and move another point, change the measured link or hatch a real difference in scene 13. Repeating the same geometry with a different heading fails validation.

Check [failure examples](quality.md) if any frame looks generic. [Measurement data](measurements.json) contains reference observations. Camera curves come from the original supplied source. Alpha, color-area and timing tolerances are V3 production choices.
