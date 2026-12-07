# Automation ERA | Apollo V2

Five editable 30-second Remotion films reconstructed from the supplied scripts and storyboards. The original V2 source ZIP was not found in the workspace or Downloads. The project uses a frame-driven React composition, custom SVG product illustrations and original synthesized electronic scores. The local faceted A matches the SHA-256 in Appendix D. Both font families and their OFL licenses are in public/fonts.

## Run the project

Use Node.js with npm. From this directory run:

    npm ci
    npm run studio
    npm run build

The build synthesizes all audio and renders the five films in out/. To render one after editing its visuals:

    npm run render -- solar-speed-to-lead

For sound changes, run npm run audio -- solar-speed-to-lead first. The other composition IDs are car-rental-booking, customer-reengagement, website-ai-chatbot and game-event-tracker. Set ERA_CHROME to a local Chrome executable if required. ERA_CONCURRENCY controls the number of parallel rendering tabs.

## Edit a film

- src/films.json is the render input. Each scene has a start-inclusive, end-exclusive frame range, approved words, stage theme, composition family and outgoing transition. The plans directory includes review copies, the supplied storyboard and claim boundaries.
- src/MotionFilm.tsx implements kinetic type, theme changes, page movement, portrait layout and brand lockup. src/Product.tsx contains the five families of editable product illustrations. src/product-cues.json sets product entrance offsets on the same frame clock as the soundtrack.
- For a different topic use the repository skill. Scene cards provided as a string array are arranged horizontally in landscape and vertically in portrait. Supply a full plan through Remotion input props to preview it using the registered composition. Scene-local motion is authored at 30 fps and sampled from the absolute composition clock.
- public/audio/1 through public/audio/5 follow the composition order above. Each includes aligned music, SFX and master WAVs plus the frame-indexed cue manifest. An audioPath plan override selects another local mix under public/. An empty string gives a silent proof.
- To change a duration, use scripts/plan.mjs retime as documented in the skill, validate the new scene partition, update the render input and regenerate the mix. The renderer reads explicit bridge frame ranges. User-supplied copy and locked timing take precedence.
- Run npm run check and node --test scripts/*.test.mjs for source checks. Run python scripts/qa.py after rendering (Python with Pillow; FFMPEG and FFPROBE executable overrides supported). The review sheets and decoded-stream measurements are written to qa/.

The five new examples use the specifications in plans/scripts.md and plans/storyboards.md. The creative reference and the portfolio URL are recorded in plans/evidence.md. Typeface and logo provenance are separate from the original illustrations and procedural soundtrack.
Optional voiceover is a local asset described by voice.path, voice.from (absolute start frame) and voice.gain. Captions are an array of {from,to,text} with start-inclusive and end-exclusive frames. Use a pre-balanced audioPath when voice and music need independent mastering. Future scenes can use per-plan stage colors through colors.dark, colors.light, colors.red and colors.white. Product artwork has its own semantic tone map in src/Product.tsx.

The source archive contains the repository skill under .agents/skills/automationera-motion-v2 and the editable project under apollo-v2. From the extracted apollo-v2 directory, run npm ci, then npm run build. The five numbered audio folders correspond to Solar (1), Rental (2), Re-engagement (3), Chatbot (4), and Events (5). Final film filenames have the apollo-v2- prefix.
