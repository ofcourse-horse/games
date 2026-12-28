---
name: submit-game
description: Get an ofcourse.horse game ready for review and open the pull request — final checks, version bumps for changed packages, keeping the diff to one game folder, and writing the PR description reviewers need (how to play, asset rights, why each capability). Use when a game is "done", when releasing an update to an existing game, or when asked to open a game PR.
---

# Submit a game

Submissions are pull requests to `ofcourse-horse/games`, usually from a fork. A maintainer
reviews every one: source, assets, dependencies and privilege changes. Merging to `main`
deploys straight to `games.ofcourse.horse`. Make the review easy.

## 1. Versioning

- A new game starts at `1.0.0`.
- **Any change to a published game's package needs a version bump in `horse.json`.** That
  covers `view.html`, `game.js`, `thumbnail.png`, the title, description, capabilities and
  stamps. Packages are published at `/<id>/<version>/`, and only the current version is
  deployed. Without a bump, browsers and caches can keep serving the old files under the
  same URL.
  - Patch for fixes, such as `1.1.0` → `1.1.1`.
  - Minor for new content or stamps.
  - Major for save-format breaks, and then migrate old saves in code.
- Never change `id` (saves and links depend on it). Never remove or rename stamp ids.

## 2. Final checks

Run these from the repo root, on Node 24:

    pnpm install --frozen-lockfile
    node .claude/skills/playtest-game/playtest.mjs <id>
    pnpm test
    pnpm build
    git status

All must pass. Then confirm:

- [ ] The diff touches only `games/<id>/`, unless the change really is to the tooling.
      Don't commit `dist/`, `playtest/`, `node_modules/` or a changed lockfile.
- [ ] `horse.json` has a real title, description and author, and only the capabilities used.
- [ ] `thumbnail.png` is this game's own 16:9 image, not `template.png`.
- [ ] A visible Back to arcade button works on every screen.
- [ ] Pause and resume stop and restart the loop and audio. `close` saves synchronously.
- [ ] Storage is never written per frame, and the save survives a reload.
- [ ] Stamps and days aren't reported from tutorials or dev modes.
- [ ] Layout works at 390 px phone width and on desktop, with reduced motion and dark mode.
- [ ] It makes no network attempts and has no `eval`. See `sandbox-rules`.
- [ ] A bundled `game.js` matches a fresh bundle of `src/`, and isn't minified.

## 3. Branch, commit and PR

    git switch -c add-<id>          # or update-<id>-<version>
    git add games/<id>
    git commit -m "Add <Title>"     # or "Update <Title> to <version>: <what changed>"
    git push -u origin add-<id>
    gh pr create --repo ofcourse-horse/games --title "Add <Title>" --body-file pr.md

Open the PR only when the person asks you to. It is public. Use this template for `pr.md`:

```markdown
## <Title>

<One-paragraph pitch: what the player does and why it's fun.>

### How to play
- <Controls on desktop and touch>
- <Goal of a run or day, and how long a session takes>

### Capabilities
- storage: <what is saved, and roughly how big>
- stamps: <how many, and what kinds; when finishDay is reported>
- share: <what text is shared, and from which button>
- haptics: <when it vibrates>

### Assets and rights
| Asset | Source | Licence |
| --- | --- | --- |
| Sprites | Drawn by me | Own work |
| Font "X" (subset) | <url> | OFL-1.1 |

### Dependencies
<None, or each bundled library with version, licence and why it's needed>

### Checks
- [x] pnpm test and pnpm build pass on Node 24
- [x] Playtested at phone and desktop sizes (screenshots attached)
- [x] Version bumped (updates only): <old> → <new>
```

Attach the playtest screenshots. For updates, list what changed and whether the save
format changed.
