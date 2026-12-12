# Contract for each generated style skill

Use the available skill-creator skill for Codex packaging. Choose a specific lowercase identifier tied to the style. Install user-wide or project-local as agreed. Use relative resource paths and a self-contained starter. The generated skill should work for a fresh user brief on a machine with the documented prerequisites.

| Resource | Required material |
| --- | --- |
| SKILL.md | Name, description, trigger, style promise, input policy, ordered workflow, and links to the supporting files. Keep it short enough to apply without reading every reference. |
| Style reference and evidence | Named mechanics, frame ranges and asset provenance, each recipe's measures or clearly stated estimates, constraints that preserve readability, and what to avoid. Include permitted comparison thumbnails or descriptions. |
| Editable starter | Core source, dependency pins, editable plan format, reusable layers, sample assets with attribution or licenses, and a one-command render where practical. Keep content and style settings replaceable. Document allowed overrides. |
| Runbook | How to initialize, install, preview, render, inspect, and locate the final file. List required technology, optional skills/plugins and conditional fallbacks. Name the artifact for each check. |
| Proofs and QA | A rendered proof exercising the signature movement, a second proof from a distinct brief, each resolved plan, contact sheets or keyframe strips, and verified export facts. Include stems and a cue ledger if audio is a style requirement. Identify any incomplete tests. |

## Required behavior to write into the generated skill

- A self-contained prompt can provide topic, script, ordered scenes, durations, and timing in one beat table. Count explicit start/end ranges toward both duration and placement. Honor exact user copy, assets and locked timings.
- Check required brief fields up front. Ask one focused follow-up about missing or contradictory required fields and wait. Use delegated defaults only when the chosen policy permits them. Reference footage supplies style and evidence. It supplies the production brief when the user expressly adopts it.
- Define the minimum output for storyboard-only, render-only and full production when those modes are supported. Carry user-provided restrictions into examples and default behavior.
- Make the selected toolchain reproducible. Explicitly identify local media and authorized optional services. Rendered outputs and verification steps belong with the skill or linked project evidence. Omit machine-specific cache paths or access credentials.
- Give the reader the exact invocation and installation path and explain how to change a topic, scene timing, output aspect ratio or brand without breaking signature moves.

Test two prompts before delivering. One deliberately omits a required field. It should receive a focused follow-up before production. One supplies a complete brief on different content. It should exercise the starter and produce the transfer proof. If the generated policy lets a field be delegated, test that it chooses a disclosed default instead of asking an unnecessary question.

Use a ZIP when the user requests portability or the destination needs an archive. Check extracted source and asset paths, then invoke the starter from outside the creation workspace to catch hidden path dependencies. Avoid bundling dependency directories and unauthorized reference media.
