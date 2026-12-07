# Five-film study

The benchmark MP4s and board sheets are in [assets/benchmarks](../assets/benchmarks). The original plans, on-screen copy, feature evidence, and complete 14-beat boards are under [assets/starter/plans](../assets/starter/plans). Render inputs and exact auxiliary arrival frames live in src/films.json and src/product-cues.json. The review sampled the actual delivered MP4s and cross-checked the relevant transforms and color rules in the renderer. Use the live reference for timing and the sheet for composition.

## Shared edit

All five run 30 seconds, 1920 × 1080 at 30 fps. Their scene boundaries are 0, 28, 56, 113, 169, 225, 281, 338, 394, 450, 506, 563, 675, 788 and 900. Two rapid contrasts establish the premise. Longer product holds demonstrate operations. A late echo or hero beat reduces visual complexity before the payoff. The closing mark and wordmark have equal staging across the set. Fast passages still hold on readable states, and a transition's mixed-outgoing/incoming text is momentary.

## Reference mechanics

| Benchmark | Visual sequence worth studying | Timing and artwork references |
| --- | --- | --- |
| Solar Speed to Lead | Dark lead roll into a red punch. The form's submit pill and rings connect to a pale three-channel card scene. The elapsed-time dial and stacked conditional rows make the 15, 60 and 24-hour escalation readable. Close the idea with prefilled fields in a pale booking card. | Frames 56–169 for signal and three-channel arrivals, 394–563 for the dial and row progression, 675–788 for the booking payoff. See Solar in Product.tsx. |
| Car Rental Booking | Pale hook into a dark question. A paired split-flap range makes dates physical. Two tilted alternative cards show the fork, then a rail rechecks availability. Confirmation, calendar, and sheet show distinct outcomes before the request-to-record rail. | Frames 113–169 for mechanical dates, 225–338 for the branch and recheck, 394–563 for three outcome surfaces. See Rental and SplitDate. |
| Customer Re-engagement | Dark five-line echo into a red word roll. Inactive customers enter as separate profile cards. Five numbered tokens sit around an orbit and advance focus on a visible email stage. The sheet and converging rails resolve the recordkeeping. | Frames 113–169 for the orbit setup and 281–450 for active stage changes. Frames 506–563 and 675–788 show rows and convergence. See Reengage. |
| Website AI Chatbot | Red question into a dark punch reply. Opposed visitor and AI bubbles stack in staggered pairs. Cards explain services, a conversational handoff feeds structured lead details, and the sheet and email notification show the destination. The last red roll summarizes the outcome. | Frames 56–169 and 281–394 for conversation and capture, 450–675 for routing, saved record, and owner alert. See Chatbot and Bubble in Product.tsx. |
| Automated Game Event Tracker | Dark punch and red roll introduce the subject. A sweep runs across an event list. Extracted start/end tags feed newly populated calendar entries, separated event-type tiles, and an independently arriving reminder. The closing payoff links source, extraction, and calendar. | Frames 56–113 for the scan, 169–225 for date extraction, 338–563 for calendar and reminders. See EventsPage and Tracker. |

## Fit a new topic

Choose one visible behavior tied to what the scene actually does. A routing story can use branches and directional rails. A time story can use a flip, countdown display, or indexed calendar. A conversation can use opposed entrances and a structured result card. Illustrate actual workflow claims only. Borrow the behavior and hierarchy while writing the user's scene-specific icons, cards, data, and compositions around their brief.

Check the first, most distinctive product, major contrast, transition, and settled outro frames against one comparable benchmark. Review relative scale, clear spacing between text and product, palette sequence, degree of overshoot, and whether the interface actually changes state. Record any creative departures requested by the user.
