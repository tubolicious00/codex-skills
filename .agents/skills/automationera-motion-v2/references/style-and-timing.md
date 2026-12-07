# Apollo V2 style and timing

The [starter](../assets/starter) includes versioned brand, motion and animation tokens under `public/brand`. Use the bundled faceted A unchanged in shape and internal colors. Space Grotesk carries the story and JetBrains Mono supplies sparse technical labels. For a local brand override, change just that plan's colors. Preserve strong crimson, dark, and pale contrast in the default.

## Composition

- **Roll** reveals words through individual masks with a slight starting rotation and three-frame stagger at 30 fps. Fit the text to the safe width and use line breaks when a phrase would otherwise shrink below a readable size.
- **Punch** uses a short phrase, one decisive overshoot, and illustrative contours, strokes or a thematic icon. Use the first second for the hook.
- **Echo** repeats a statement with four faint copies and a prominent central band. Keep the meaningful middle line clear.
- **Product** shows the actual workflow action at a useful scale with original vector cards, rows, icons and connectors. Let a card, line, pill or shape motivate the handoff. A slow 1.8% push-in can support a legible hold while components enter separately. In 9:16, reflow cards and panels with native vertical positions. Adjust illustrative geometry and keep meaningful type within roughly 80% of the portrait width.
- **Outro** stages the faceted A, animated Automation ERA wordmark, CTA and URL beneath nested dark contours. Plan enough readable hold after the CTA has fully settled.

Alternate the treatments and use at least one pale reversal and a deliberate crimson stretch per 30-second film. Aim for three distinct typography treatments and at least two large product close-ups. Assign each subject a visual mechanism viewers can follow, such as a lead branching into several contact channels or input data becoming two linked records.

## Frame timing

Use one zero-based global clock. Intervals are start-inclusive and end-exclusive. Round nonnegative time in seconds via `floor(seconds * fps + 0.5)`. Explicit user timing takes precedence. The five recreations use boundaries `[0,28,56,113,169,225,281,338,394,450,506,563,675,788,900]` at 30 fps. For new work, write the edit around the actual story and product reading time.

Use push for horizontal handoffs, rise for vertical handoffs and expand for an incoming composition revealed through a growing shape. At 30 fps an 11-frame bridge usually starts five frames before its boundary and ends six frames after. Both plates are present through the handoff. The bridge occupies existing frames and preserves film duration. Review the moving edge throughout its travel.

Start popups at .78 scale and 80 px below the target. Peak at 1.04 scale around frame eight and settle around frame 15. Stagger nearby cards two to four frames. Keep blur brief and motion deterministic. Preview a settled frame to check legibility as well as the entrance and bridge. Timing, motion and synthesis values are authored V2 recipes inspired by the Apollo promo's pacing and Primer's connected motion.
