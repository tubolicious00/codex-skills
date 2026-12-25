# Codex skills

Each skill is stored in full under `.agents/skills/<skill-name>/`. A Codex session opened in this checkout can discover the skills directly.

To use skills across projects, copy or link the individual skill folders into `~/.agents/skills` on each machine. Pull updates with `git pull`. Links use the new files immediately. Copies need to be refreshed.

Some skills need tools, plugins, or files specific to your machine. Set up those dependencies where you plan to use the skill.


## Video editing skills

| Skill | Upstream source |
| --- | --- |
| [Add Zooms](.agents/skills/add-zooms/) | [add-zooms](https://github.com/louisedesadeleer/add-zooms/tree/34db91084a98b791f292bdb895f5f77e14f34243) |
| [B-Roll Finder](.agents/skills/find-broll/) | [b-roll-finder](https://github.com/louisedesadeleer/b-roll-finder/tree/36b8a56d2a96e9e603535272df16726e878d9606) |
| [Color Grade AI](.agents/skills/color-grade/) | [color-grade-ai](https://github.com/isaacrowntree/color-grade-ai/tree/b6dfdfe109e8790893329579ed11944056a310c5) |
| [GL Transitions](.agents/skills/gl-transitions/) | [gl-transitions](https://github.com/gl-transitions/gl-transitions/tree/938f483816ad85bfb93d5ea20201e9be211f3d07) and [shader catalog 3.9.0](https://www.npmjs.com/package/gl-transitions/v/3.9.0) |
| [Reverse Engineer](.agents/skills/reverse-engineer/) | [open-edits](https://github.com/kevinbadi/open-edits/tree/7fbd74651ea945711792b207e8a9f0a167f78132/skills/reverse-engineer) |
| [Suggest SFX](.agents/skills/suggest-sfx/) | [claude-youtube-editor](https://github.com/hassancs91/claude-youtube-editor/tree/d490d718a1204114d562919229c772cc787c2fca/.claude/skills/suggest-sfx) |

Install the official [Remotion skills](https://www.remotion.dev/docs/agents/skills)
from their upstream repository. The reviewed source is
[remotion-dev/skills at 2d81424](https://github.com/remotion-dev/skills/tree/2d814248b8204fd4ee081ec67a8d334f020a3b88).
From a Remotion project, run `npx remotion skills add`. Framework version
[4.0.551](https://www.npmjs.com/package/remotion/v/4.0.551) was used for the local
render test. See the [Remotion license](https://www.remotion.dev/docs/license)
for eligibility and project use.

Add Zooms uses Python and a recent FFmpeg build. Find B-Roll and Reverse Engineer
support local transcription with Whisper. Suggest SFX uses FFmpeg and a local
effects catalog. Install the [GL Transitions npm package](https://www.npmjs.com/package/gl-transitions/v/3.9.0)
in a project that needs the shaders. See the existing
[yt-dlp skill](.agents/skills/yt-dlp-downloader/) for downloader setup.
