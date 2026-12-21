# Fresh asset protocol

## Transparent foregrounds

Start from shots.md. Request true transparent backgrounds explicitly. Keep an unmodified source outside img. Only aerials may be full-bleed. Ridges need open transparent sky. The eye is a torn strip with transparent surroundings. Never bake old reference photos, lettering or disclaimers into artwork.

If a permitted original has a real background, run the isolate action with the slot name, e.g. & $py $R isolate raw/eye.png img/s02-eye.png s02-eye. It writes only a new file. It uses rembg on CPU with a first-use model download. Select another installed model with P2P_MASK_MODEL if necessary. Inspect at 100% and 200% on navy and off-white. Never remove a watermark. If tripod legs disappear, a torn edge becomes a solid strip or a halo persists, obtain a fresh transparent original. Retain the real source ID and rights record of each derivative.

Run cutouts. This checks for clear regions, solid material, a padded rectangle and missing sky. The tests are heuristics. Inspect the white/navy pairs under out/qa after every edit. See [visual failure examples](quality.md).

## What counts as new

Assign one original to each narrative image role, even if a subject returns in another shot. A continuous shot may use its own source as a clipped inset or reflection. For a repeated subject, generate a fresh angle, pose, focal length and light direction. The introductory tape and return, full versus macro monument, two instrument icons and two surveyor profiles are separate slots. Each aerial, landscape, diagram underlay, paper strip, plan, hand and house must be new. The procedural paper grain and contours regenerate on init. The same official SVG mark and brand font files remain consistent.

For each new reel, obtain an entirely new voice recording, music track, mechanical click, short air movement, low impact and confirmation tone. The new effect family may recur inside that reel with controlled variations like V2. Never mine a past soundtrack or cut isolated sounds out of an old master. For a revision within one production, preserve approved media and job ID. For a new reel, use init. Never duplicate a project and keep its ID for a different topic.

## Source and inspection

1. Make a shot list from reel.json. Run sync after changing layouts or roles. Record subject, framing, focal point, negative space, edge cut, angle, intended pixel width and where the active line ends. Generate only what the scene needs. Remove unused slots from reel.json, then sync, and exclude abandoned files from the handoff.
2. Prefer new generation. If a tool or prompt needs a reference, use written visual direction and the brand palette. Do not feed old scene art into image editing as a way to recycle it. Generate each hero separately for quality. For new sheets, each cell must be a different object with transparent gutters. Use separate IDs for independent illustrations, never different crops of a single subject. Use the available image tool for edits. Keep raw sources and record the generator, prompt and output ID privately.
3. For public images find the original provider's item page, author, exact license and download link. Public visibility alone grants no commercial rights. Choose original full-resolution, unwatermarked files permitting branded social video, cropping, compositing and color changes. Confirm model and property permissions for commercial use. Use public domain, CC0, compatible CC BY, or a verified commercial stock license. Avoid editorial-only, NC, ND, uncertain, restricted previews, sample stamps, screenshots, social reposts and real seals. Follow credit requirements. Do not package a raw licensed file for redistribution unless its terms permit that.
4. Inspect each original at 100% and 200%, on black and white for transparent cutouts. Inspect all corners, center, shadows, edges, sky and transparent alpha. Reject visible or known embedded watermarks, logos, signatures, ghost stock grids, fictitious text, broken equipment, extra digits and halos. Inspect every generated output too. Never crop out, erase, cover or obscure a watermark. Replace the entire source. If all available results fail, generate a different subject or redraw the explanatory graphic with original vector primitives. Keep uncertain slots blocked.
5. Use 8-bit RGB/RGBA PNG. Target at least 1.25× final on-screen dimensions, preferably 1.5× for punch-ins. Grade photographic subjects monochrome with clean silvery highlights and true blacks. Add blue with the compositor. Keep cutouts free of baked shadows, captions, pointers and trim. Use natural 3:2 field layers with transparent sky, 9:16 top-down aerials and genuine isolated RGBA for subjects. Match light direction within a composition.
6. Compare contact sheets against the earlier reels accessible in the workspace and the current batch. Inspect mirrored, reframed, recolored, renamed, AI-restyled and similar compositions. If uncertain, replace. Only then record the attestations and seal the reviewed bytes.

## Prompt recipe

Replace every bracket with something specific to this new shot. Change it for every occurrence.

> A single [subject] in [specific action] seen from [view and camera height]. Authentic [visible surveying mechanism and attachment points]. The [contact point] faces [direction] at [fraction of image]. High-contrast black-and-white editorial studio photograph, silver-gelatin print, dark textured shadows, clean metal highlights, focused edges. [Framing and margin]. Isolated on true transparent alpha. Full silhouette inside the canvas, room for precise cropping. Unbranded. No backdrop, floor shadow, watermark, lettering, annotation, border, logo or signature.

For an aerial use a strictly vertical camera, a believable empty lot in the middle, roofs, palms, adjoining parcels and an access road near the edges. No drawn boundaries. For a field layer use distant foothills, palms and a level foreground extending to both sides. Keep the sky transparent and have the bottom run past the canvas. Never imply generated people are actual employees or that invented parcels are surveyed projects.

## Manifest and history

In assets.json retain generated file paths and kind. Give each entry these fields.

| Field | Required evidence |
|---|---|
| source | Stable original ID, e.g. gen:provider-output-id, the tts:fenrir: hash from voice, mixkit:track-number, or provider:stable-item-id. No query tokens, fabricated IDs or new IDs for old files. |
| license | Exact category generated for generated imagery or Gemini Fenrir for narration. Public material accepts CC0, Public Domain, CC BY, Pexels, Unsplash, Pixabay, Mixkit or Commercial permission. Use the last only with documented rights. |
| page and terms | Direct HTTPS source page and license URL for every public item. For custom permission keep supporting evidence privately. For CC BY record version, author, title, changes and attribution link in CREDITS.md. |
| verified | Set true after checking provenance, permission, visual or audio suitability and novelty. |
| watermark_free | For every image set true only after visual inspection. This is a manual attestation. |
| review_sha | Written by seal. Recheck any changed bytes and reseal. |

scripts/fresh.py checks byte hashes, canonical source IDs, mono decoded audio hashes, and 64-bit visual hashes in both orientations with a six-bit similarity threshold. It crops empty alpha padding for comparison. assets/blocked.json contains fingerprints of known V1/V2 sources, never their media. It also rejects the five specific prior Mixkit IDs. A match needs a different original. Do not loosen the threshold, edit the denylist or reset state to proceed.

Each render records the checked inputs before encoding. The locked history file defaults to ~/.local/share/p2p-v2/history.json, outside the skill so an update does not overwrite it. Use P2P_HISTORY to point to a retained local copy when migrating workspaces. On a new machine restore or merge prior history by job UUID before production. Include only a separate private history backup for the owner, never a public attachment. If earlier work lacks records, inspect available archives and explain the coverage. The checker cannot prove worldwide uniqueness, commercial rights, lack of watermarks or detect every crop or retimed sound. Use the review steps above.
