# Game authoring skills

Agent skills for Claude Code that make it easier to build ofcourse.horse games. Open this
repo in Claude Code and they load automatically. Ask in plain words ("start a new game
about ferries", "playtest night-ferry", "get it ready to submit"), or type `/<name>`.

| Skill | Use it to |
| --- | --- |
| `new-game` | Scaffold `games/<id>` with a working starter and fill in `horse.json` |
| `port-html-game` | Bring an existing HTML/JS game into the arcade |
| `horse-sdk` | Use storage, lifecycle, exit, stamps, share and haptics correctly |
| `sandbox-rules` | Check what the sandbox and `build.js` allow |
| `bundle-assets` | Inline images, audio and fonts, and bundle libraries into `game.js` |
| `design-stamps` | Design stamps and report completed days |
| `playtest-game` | Run headless desktop and phone checks with screenshots, then `pnpm test` and `pnpm build` |
| `game-thumbnail` | Capture or check the 16:9 catalog image |
| `submit-game` | Bump versions, run final checks and write the PR description |
| `review-game` | Audit a submitted game PR as a maintainer |

`playtest-game/playtest.mjs` is a plain Node script that anyone can run:
`node .claude/skills/playtest-game/playtest.mjs <id>`.
