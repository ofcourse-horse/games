---
name: new-game
description: Start a brand-new ofcourse.horse game from an idea — pick the id, scaffold games/<id>, fill in horse.json, drop in a working starter with pause, save, stamps and Back to arcade wired up, and get it running in the workshop. Use when someone says "make a new game", "start a game about X" or "scaffold a game".
---

# Start a new game

Work from the root of the games repo. Each game lives entirely in `games/<id>/`, with four
files: `horse.json`, `view.html`, `game.js` and `thumbnail.png`. No changes to www are needed.

## 1. Pin down the idea

Before writing code, get one sentence each for:

- the player's verb (what they do with their hands),
- the goal (what "a good run" or "finishing a day" means),
- the session length, ideally 1–5 minutes per run.

Make it an original game. Don't recreate an existing game's name, characters, art,
levels or look. If the player has a design or assets of their own, use them.

## 2. Choose the id

- The id must match `^[a-z][a-z0-9-]{0,63}$`. Use lowercase, hyphenated and short, such as
  `night-ferry`.
- Check that it isn't taken: `ls games`.
- It is permanent. Saves are keyed to it, and so are the shareable
  `https://ofcourse.horse/?game=<id>` links.

## 3. Scaffold

    pnpm install --frozen-lockfile   # first time only
    pnpm create-game <id>

`create.js` fails if `games/<id>` already exists, because it does not overwrite. It writes a
minimal stub. Replace the stub with this skill's starter, a small tap-the-target canvas
game that already handles everything the arcade expects:

    cp .claude/skills/new-game/starter/view.html .claude/skills/new-game/starter/game.js games/<id>/

The starter shows:

- Back to arcade and Stamp book buttons calling `horse.exit()` and `horse.exit("stamps")`.
- `pause`/`resume` stopping the simulation, and a synchronous `close` handler that saves.
- One JSON save value with a version field, written on events and never per frame.
- A canvas sized for device pixel ratio that redraws on resize.
- Reduced motion, light and dark colours, safe-area insets and 44 px touch targets.

## 4. Fill in horse.json

Replace every default:

- `title` (≤80), `description` (≤250, one sentence a player reads in the catalog), and
  `author` (≤64, a name or GitHub handle).
- `version`: `1.0.0`.
- `capabilities`: only the ones used. The scaffold's `["storage"]` is a default, not a
  requirement. Add `stamps` only together with real stamps (see `design-stamps`).
- `stamps`: `[]` until designed.

Rules and limits are in the `horse-sdk` skill.

## 5. Run it

Check that the workshop port is free first, since other sessions may share this machine:

    netstat -ano | grep ":4322 "      # Git Bash; empty means free
    pnpm dev <id>

Open the printed `http://127.0.0.1:4322/?game=<id>`. It rebuilds and reloads on save.
"Phone / desktop" toggles a 390 px frame, "Pause" sends `pause`, and "Inspect save" prints the
stored JSON. Stop the dev server when you are done. Only stop the one you started.

For a headless check and screenshots, use the `playtest-game` skill.

## 6. Build the actual game

Replace the starter's play code and keep its wiring. Read `sandbox-rules` before reaching
for any browser API. Nothing remote loads, so every image, sound and font must be inlined
(see `bundle-assets`). Then:

1. Run `playtest-game` at both sizes.
2. Make a thumbnail with `game-thumbnail`.
3. Design stamps with `design-stamps` if wanted.
4. Submit with `submit-game`.
