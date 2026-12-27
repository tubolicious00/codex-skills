# Movement and transitions

## Match the motion in Would You Pay for the Same Wall Twice

Study the relationship between layers. In the 30 fps reference the wall grows about 11% from 4.5–6.5 s, shifting 56 px left and 65 px up while cash moves 21 px right and tips about 2°. The price holds still. Around 19–22 s the homeowner grows about 7% and crosses about 112 px. Near 29 s the engineer and instrument approach by different distances. The plan tilts about 10° near 32 s. Use those proportions where the new subject warrants them.

Direct the eye in three stages.

1. Enter along a motivated path, reveal the subject by the stressed noun, and let the entrance decelerate. The first frame must already show a readable silhouette. Keep the headline anchored once it lands.
2. Keep moving through the hold. Choose one dominant motion for each photo. Push toward a clue, truck with a vehicle, tilt a loose plan, or bring an engineer and prism together. Let distant fields move more slowly. Vary direction, travel and timing. Avoid a uniform breathing loop, turning buildings or making text float with photos. Use a registered camera for aerial, parcel, beam and pins so the evidence stays aligned.
3. Carry the movement through the cut. Let the next shot answer where the viewer was looking. Avoid a dead pause before the next entrance. Never use a transition to cover a motionless hold.

## Direct each shot

The renderer continuously moves every photo after the slide. Set travel and partnerTravel on the shot to override independently. x and y are total pixels over the shot at 1080 × 1920, positive toward right and down, with centers composed at mid-shot. zoom is percent change from opening scale. turn is clockwise degrees from the original. Supplying a move zeros omitted axes. Limits are ±160 px horizontally, ±120 vertically, ±14% and ±12°. Use restrained 4–11% growth, 25–110 px travel and occasional 1–4° tips. Fit shorter moves to quick shots. Keep buildings upright. Use stronger rotation only on a handled object. A pair can use these fields.

~~~json
{
  "travel": {"x": 51, "y": -24, "zoom": 7},
  "partnerTravel": {"x": -80, "y": -12, "zoom": 4, "turn": 2},
  "gl": "WallZoom",
  "pivot": [0.51, 0.58]
}
~~~

For an unpaired subject omit partnerTravel. focus, trace, warning and link endpoints follow the same transformed points as the image. Inspect their placement at rest and in motion. Enter the landscape as field, use fieldMode "aerial" when helpful, and animate annotations in the spoken order. Reduce opacity before sacrificing the photo. Use a type-only pause for the payoff.

## Choose an edit by what changes

In the reference near 3 s a strong push magnifies the outgoing word and mason, blur peaks around the swap and the new wall resolves within a few frames. Around 41.5 s the house recedes as the compass appears large and settles. The logo has its own wordmark animation. Use this visual timing independently of where each cut falls in the new story.

Use the included WebGL compositor. Review $gl-transitions for supporting choices. Set gl on the incoming shot after the opener, or inspect the automatic selection in motion.md. The three V7 shaders are original additions. The other five are bundled GL Transitions with their licenses.

| Edit | Use | Timing at 30 fps |
|---|---|---|
| WallZoom | Default for new evidence and a change of location. Accelerate toward a shared point with radial blur, exchange pictures near peak speed and settle. Set pivot to normalized screen [x,y] from top left. | ±7 frames |
| PullBack | Reveal the wider context or leave a detail. Automatic on the final compass. | ±7 |
| Glide | Follow lateral action, pair a counterexample or hand off a second view. enter 1 moves the picture left, −1 reverses it. | ±6 |
| Directional or DirectionalWipe | Use a cleaner push or a survey line revealing another comparison. | ±5 |
| CircleOpen | Use a dial or punch-word answer. | ±5 |
| Fade | Hold the field while a single fact changes. | ±4 |
| CrossZoom | Use a softer blended zoom only when it preserves more detail than WallZoom. | ±5 |

Avoid repeating the same transition without a reason. Match pivots, scale and eye line at both ends. Thin the default whooshes with motion.main.sfx "none" when they compete with speech.

## Check the actual movie

Run board --draft, inspect motion.md and out/qa/transitions.json, then rehearse after sourcing. Watch at speed and seek across each shot at 25%, 55% and 85%, also just after the entrance. Verify visible travel through the last third, pinned annotations, clear margins, stable type, correct ink and photographic depth. Review each move strip and the final second. The renderer flags frozen photo poses on longer holds, wrong transition timing, changed fixed paper and logo mismatch. It cannot judge whether a movement suits a sentence.
