# Visual and motion recipes from the delivered films

These values describe the shipped renderer. The V2 reference tokens in the starter also contain design intent. Use src/MotionFilm.tsx and src/Product.tsx when token values differ from rendered behavior.

## Stage

- Dark fill #090B0E with #E7EBEF type. Pale fill #E7EBEF with dark type. Crimson fill #C91D2B with #F9FAFB type. Use muted #AAB3C0 for secondary copy, #15181E and #22272F for layered cards, and neutral outlines with restrained depth.
- Keep a common left edge and approximately 6.5% side margins. In 1920 × 1080, the label rail starts at y95, product headline at y193, and the 1600 × 520 product stage centers at x960/y665. Keep the stage and headline clear of each other. The bottom progress rule sits at 91.8% of height. The top rail contains a rotated diamond, uppercase mono label and the scene counter.
- Use Space Grotesk 700 for large words and card headlines. Use JetBrains Mono 400 for rail labels and UI metadata. Load the actual bundled fonts before measuring and rendering. Use original line icons, crisp fills, two-pixel card borders, and restrained offset shadows. Preview at 480p. Keep illustrative forms and calendars abstract and legible.

## Kinetic type

| Treatment | Shipped behavior |
| --- | --- |
| Common headline | One line, width-fit using measured font metrics, −0.066em tracking, 1.09 line height, 0.20em gaps between words. Preserve punctuation. Reflow long portrait copy deliberately if the measured line would become too small. |
| Roll | Each word in its own overflow mask. Move from +105% height and +5° to rest over 10 reference frames, quartic ease-out, three frames between words. Hero request size 352 px before width-fit, left edge at y47% of canvas height. |
| Punch | Apply scale 0.80 → 1.045 at local frame 8 → 1.00 at frame 14. Anchor at left center. Keep words fully formed. A thematic line icon and four low-opacity contours support the headline. |
| Echo | Five 12%-height rows from y24%. Four copies at 20% opacity. Center row inverts foreground and background across a full-width flat band. Offset rows by multiples of 95 px, easing home over 10 frames. Fit centered text at 12.9% of stage height before width-fit. |
| Product and outro | Product uses the word roll at a nominal 156 px. Outro uses five thin nested frames. Logo scales .8 → 1 and fades during local frames 4–12. Center the 97 px wordmark roll starting at 15, animate a 4 px crimson underline during 26–42, begin CTA roll at 28 up to 115 px, and fade the mono URL during 34–42. Hold the assembled lockup. |

## SVG product motion

The outer product stage pushes in by 1.8% over the scene. Wrap independently arriving cards, icons, badges, or rows in the actual Pop transform. At local offset 0 begin at .78 scale, +80 px and +3° relative to authored tilt. At offset 8 hit 1.04 scale and −4 px. At offset 15 reach 1.00 scale and 0 px. Cubic ease-out controls both segments. Opacity reaches one at offset 3. Use the source offsets per benchmark and stagger new elements according to their narrative role. Verify each pop clears its adjacent panel's text before it settles.

Use pathLength 1 and an animated stroke dash to draw a route in roughly 15 frames. Pulse concentric rings with a three-frame offset across rings over a 24-frame ease. The product module contains reusable line icons, panels, pills, status rows, fields, calendar grids, split dates, speech bubbles, and sheets. Move a rail, card, marker, highlight or scan to show state changing within the hold. Design each scene so the story advances through the interface.

## Scene transitions

Sample scene state from one absolute frame clock. Shipped bridges occupy the interval from five frames before a beat boundary to six frames after it, using both compositions. Normalize the transition age and smoothstep it with t²(3−2t). A **push** brings the incoming plate from right to left while the outgoing plate shifts left up to 18%; a **rise** applies the same pattern bottom to top. An **expand** reveals the incoming plate through a circle that grows to 130% at x87%/y57%, while the old plate scales up to 1.035. Preserve explicit bridge ranges when supplied. These examples show crisp masks, cuts, contours and overlap, with no dependency on blur, film grain, or external transition effects.

At 30 fps the first two benchmark beats last 28 frames each. Most product reads get about 56 frames. The final narrative beats and outro get roughly 112 frames each. Use the user's durations and timed marks to place these treatments. Trim or adapt the recipe if a locked short beat would otherwise lose its readable hold. For 9:16, stack panels and redesign product geometry in the tall stage. Review the included portrait plan for a native layout.
