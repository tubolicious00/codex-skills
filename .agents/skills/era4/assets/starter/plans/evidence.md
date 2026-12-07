
# Portfolio source evidence

Source site: https://automationera.netlify.app/

Snapshot checked on 2026-12-07. Selected article `data-detail` values were parsed from the retained primary-source HTML and compared with the extracted project JSON. The quoted source text, claim IDs, and boundaries are preserved in `portfolio-evidence.json` and in each resolved plan.

All product interfaces are motion illustrations. Generic customer labels, contact fields, event labels, and calendar positions are illustrative. No invented revenue, conversion, speed, customer-result or testimonial metric is used. CTA wording is creative copy, not a measured outcome.

## 01. Solar Speed to Lead Response System

Source: https://automationera.netlify.app/#project-solar-speed-to-lead-response-system

**Verified project detail**

A GoHighLevel intake form triggers an SMS message, an email, and a call attempt, followed by escalation at 15 minutes, 60 minutes, and 24 hours if the lead has not booked. Unresponsive leads move into a nurture pipeline, while booking links automatically fill in the lead's details.

| Claim ID | Supported capability |
| --- | --- |
| S1 | A GoHighLevel intake form triggers an SMS message, an email, and a call attempt. |
| S2 | If the lead has not booked, follow-up escalates at 15 minutes, 60 minutes, and 24 hours. |
| S3 | Unresponsive leads move into a nurture pipeline. |
| S4 | Booking links automatically fill in the lead details. |

**Claim boundaries**

- Show a call attempt, not a successfully connected call.
- The 15-minute, 60-minute, and 24-hour labels are workflow intervals, not measured response or conversion results.
- Escalation is conditional on remaining unbooked; nurture applies to unresponsive leads.
- Do not imply guaranteed bookings, revenue gains, or a measured latency.

## 02. Car Rental Booking System

Source: https://automationera.netlify.app/#project-car-rental-booking

**Verified project detail**

A Make.com workflow checks the requested vehicle and dates, sends the customer a confirmation, creates a Google Calendar event, and logs the booking in Google Sheets. If the vehicle or dates are unavailable, it suggests alternatives and repeats the availability check.

| Claim ID | Supported capability |
| --- | --- |
| R1 | A Make.com workflow checks the requested vehicle and dates. |
| R2 | When a vehicle or dates are unavailable, it suggests alternatives and repeats the availability check. |
| R3 | The workflow sends the customer a confirmation. |
| R4 | It creates a Google Calendar event and logs the booking in Google Sheets. |

**Claim boundaries**

- Any vehicle card and date values are illustrative UI data.
- The successful branch is an example path; do not imply every request has availability.
- Do not claim payment processing, fleet telemetry, pricing optimization, or guaranteed elimination of double bookings.

## 03. Automated Multi-Touch Re-Engagement System

Source: https://automationera.netlify.app/#project-automated-multi-touch-re-engagement-system

**Verified project detail**

A Make.com workflow identifies inactive e-commerce customers and runs a five-stage re-engagement sequence. AI creates personalized emails for each touchpoint, while the workflow records outreach status automatically.

| Claim ID | Supported capability |
| --- | --- |
| E1 | A Make.com workflow identifies inactive e-commerce customers. |
| E2 | It runs a five-stage re-engagement sequence. |
| E3 | AI creates personalized emails for each touchpoint. |
| E4 | The workflow automatically records outreach status. |

**Claim boundaries**

- The numbers 01–05 represent five actual sequence stages, not sales results.
- Do not invent stage delays, discount offers, exact email copy, repeat-purchase outcomes, open rates, or recovered revenue.
- Personalized content is illustrated with abstract text and field tokens; no fabricated customer identity is needed.

## 04. Website AI Chatbot Agent

Source: https://automationera.netlify.app/#project-website-ai-chatbot-agent

**Verified project detail**

A website chatbot answers inquiries, explains services, and addresses objections while collecting lead details through conversation. The Make.com workflow saves those details in Google Sheets and emails the owner when a lead is captured.

| Claim ID | Supported capability |
| --- | --- |
| W1 | The website chatbot answers inquiries and explains services. |
| W2 | It addresses objections while collecting lead details through conversation. |
| W3 | The Make.com workflow saves the lead details in Google Sheets. |
| W4 | It emails the owner when a lead is captured. |

**Claim boundaries**

- Show answer and objection-handling capabilities, without promising perfect answers or universal conversion.
- Lead-detail UI fields are illustrative unless specifically grounded in the source.
- Do not imply automatic appointment booking or payment processing.

## 05. Automated Game Event Tracker

Source: https://automationera.netlify.app/#project-automated-game-event-tracker

**Verified project detail**

A Make.com workflow checks a game events page daily and uses AI to extract the start and end dates for each event. It creates color-coded Google Calendar entries with reminders for the different event types.

| Claim ID | Supported capability |
| --- | --- |
| G1 | A Make.com workflow checks a game events page daily. |
| G2 | AI extracts the start and end dates for each event. |
| G3 | It creates color-coded Google Calendar entries for the different event types. |
| G4 | The calendar entries include reminders. |

**Claim boundaries**

- Checks are daily, not real-time.
- Do not depict an automated live countdown as a product feature.
- Event names, dates, and event-type labels are illustrative if shown; the source gives no specific game or event names.
- Type colors can be crimson, near-black, and pale with high-contrast borders to preserve the Automation ERA palette.
- Do not promise that users can never miss an event.

## Brand, reference and sound provenance

- Official Automation ERA faceted A SVG, Space Grotesk and JetBrains Mono are bundled with font licenses under `public/brand`.
- Palette: crimson `#C91D2B`, near-black `#090B0E`, pale `#E7EBEF`, and supporting slate/neutral tones.
- Apollo reference: https://www.youtube.com/watch?v=13Bxi3lYCbk . The implementation uses an original interpretation of typography-led energy, popup cards and connected transitions. It is not a measured frame or audio transcription.
- The 128 BPM score, SFX, variants, and music are original procedural synthesis from oscillators and filtered noise. No reference audio was extracted.
- Audio checks are signal and metadata checks. No auditory inspection is claimed.


---

