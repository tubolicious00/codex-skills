# Spot the Buyer

## Reference study

The observations below come from the supplied YouTube videos, their channel descriptions, full timeline thumbnails, motion samples and decoded audio signals. Both video streams sampled at 30 fps. Source frame numbers start at zero. Timing ranges are estimates from the visible states. Source fonts, exact keyframes and original mix settings are unknown.

### [Primer](https://www.youtube.com/watch?v=OqCt5XbN36Y)

- **Pace.** The 1,351 decoded frames span approximately 45 seconds. The payment card travels into a summary around frames 78–93. Around 10–14 seconds a single dashboard stays onscreen while the data changes.
- **Transition.** A fine line carries small pulses. It passes through the dark-to-light boundary around frames 260–275, turns around 434–459, then pulls into the next feature. The sideways handoff at 861–876 is much quicker than the reading time.
- **Type.** Short centered, tight sans headlines sit above expanding panels. At frames 1155–1185 three broad labels contract into symbols that sit inside the closing copy.
- **Colour and light.** Deep brown transitions into warm cream. White cards and restrained coral, mint and amber highlights distinguish fields.
- **Idea.** The viewer follows a payment through several products without losing track of it. [The studio’s case study](https://www.motiontheagency.com/customer-stories/primer) describes the product suite and change of brand direction.

### [Apollo](https://www.youtube.com/watch?v=13Bxi3lYCbk)

- **Pace.** The 2,251 decoded frames span approximately 75 seconds. Opening phrases change about once a second. The middle gives the contact sequence several seconds to unfold.
- **Transition.** A card row rolls away around frames 380–390. Concentric tilted squares expand around 616–631. Contacts move from a dim wall to a receding deck around 1035–1055, then into a common route at 1098–1128.
- **Type.** The opening phrase fills in by roughly frame 15. At 390–400 repeated type sits beside the UI. At 1180–1205 the generation control gains concentric frames. The message fills over 1236–1296 and retreats around 1301–1316.
- **Colour and light.** Pale type over charcoal, white rectangles, and defocused violet, blue and orange light identify the focal point. Selection dims the surrounding UI.
- **Idea.** Several sales tasks converge into a single operation. The [studio’s breakdown](https://www.motiontheagency.com/blog/creative-video-marketing-examples-to-shape-your-strategy) explains its use of stylized interfaces.

Both channel descriptions describe music-led edits without narration. Spectral flux autocorrelation in 10 ms windows has a shared strong peak at 0.50 seconds. The 120 BPM score, English voiceover and individual cue placements are new production decisions. No source clips, soundtrack or UI artwork enter this reel.

## The Automation ERA treatment

[The portfolio](https://automationera.netlify.app/#project-real-time-outlook-email-triage-draft-replies) describes an n8n workflow that detects incoming Outlook mail across multiple mailboxes, triages it with AI and drafts replies. The chair, customer, category labels, sample reply and owner click illustrate the use case. No conversion, response-time or order-fulfilment claim is made.

Use Space Grotesk 700 for the hook and product text, 500 for details and JetBrains Mono for metadata. The site's matte crimson #C91D2B, ink #0E1115 and frost #E7EBEF define the palette. White, pale #F1F3F6 and darker shadow shades support the diagrams. The [faceted A](https://automationera.netlify.app/assets/automation-era-brand.svg) is available for purposeful identification within the story. Both font licenses accompany the local files.

### Motion recipes at 60 fps

| Event | Authored move | Check |
| --- | --- | --- |
| Search | Start with a visible question. Sweep the lens across a rocking envelope. From 1.90 to 2.46 seconds scale the paper field from 12% to full bleed. | The first still works as a cover. |
| Request | Type over frames 162–269. Grow the camera scale from 0.82 to 1.02. Pop the count starting near 193 and draw the deadline underline at 266–288. | Keep the complete last word visible. Key sounds follow nonspace glyphs. |
| Stack | Compress the first letter into the sender row. Introduce nine cards at 0.285-second intervals from frame 330. Offset each older row by 72 px and shrink it 3.6 percentage points per level. | Occlude old messages. Keep front text sharp. |
| Buried | Expand to an angled inbox wall, dim it, then repeat the word vertically at 204 px spacing. Offset rows by about four frames. | Only one row uses solid white. |
| Reveal | From 10.88–11.67 seconds let a 45-degree crimson square overtake the frame. Start the white AI tile at 11.22 seconds with a single overshoot. | The tile settles before the next diagram. |
| Routing | Pop three cards 0.21 seconds apart. Route pulses into a common tile. Open the same tile into the mail wall at 15.39–16.10. | All paths meet the same point. |
| Selection | Fade the wall while the selected row grows from 0.77 to 1.09. Attach the label to the row with a single line. | A unique customer and subject return. |
| Draft | Reveal five nested warm fields 55 ms apart. Type at 19.05–20.77 seconds. Move from 0.81 to 1.10 scale and back to 0.92 for review. | Preserve the question mark. Send only after cursor contact. |
| Return | Pull the message field up at 28.09–28.89 seconds. Re-enter the opening at negative local time. Follow frame 1799 directly with frame 0. | Avoid an extra duplicate frame or trailing audio pad. |

Use 3–6% overshoot for panels, cubic ease-out for short arrivals and fourth-power ease-in-out for the fastest camera moves. Give the surrounding shapes less contrast than the main action. For new work replace the subject, rails and object illustrations where the workflow demands it.

## Reusable direction

```text
Make me a motion graphic. Vertical 1080 by 1920, exactly 30 seconds.
Use ink, white panels, crimson, Space Grotesk and JetBrains Mono. Stage one action per beat. Track the active text with a camera push. Land on the 120 BPM pulse.

0–2.3 SEARCH. A silver lens crosses a red envelope under “Spot the buyer?”
2.3–5.5 REQUEST. Pop a crimson chair and “×50”. Zoom while typing “Can I get 50 chairs by Friday?”
5.5–8.5 PILE. Hide that message under “Receipts” and “Newsletters”.
8.5–11.25 LOST. Pull wide to a sloping mail wall. Echo “Buried.”
11.25–13.25 REVEAL. Expand a red diamond around “AI for Outlook.”
13.25–16 ROUTE. Connect “Sales”, “Support” and “Orders” with red pulses.
16–18.75 FIND. Illuminate the original request. Attach “Sales inquiry”.
18.75–21.32 DRAFT. Zoom into “Hi Maya, Where should we deliver the chairs?”
21.32–23.75 REVIEW. Show “You check it.” Click “Send”. Launch a paper plane.
23.75–25.75 PAYOFF. Show the original inquiry marked “Sent.”
25.75–28.5 RESET. Track the next incoming message into the same envelope position as the hook.
28.5–30 RETURN. Let the envelope swing back under the moving lens.

Before you finish, render a still every 2 seconds, check each one for cut-off or unreadable text, and fix it.
```
