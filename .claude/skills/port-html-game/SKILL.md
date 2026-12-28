---
name: port-html-game
description: Port an existing standalone HTML/JS browser game (the author's own, or one they have rights to) into an ofcourse.horse package — split out scripts, remove inline handlers and external loads, swap localStorage for horse.storage, and add the arcade lifecycle and Back to arcade button. Use when someone has a working web game, a single index.html or a CodePen-style project and wants it in the arcade.
---

# Port an HTML game

The three launch games were ported this way. The goal is the same game, behaving well as a
guest inside the arcade frame. Confirm the person owns the game or has the rights to
publish it and its assets.

## 1. Inventory the original

List everything that touches the outside world:

    grep -noE "<script[^>]*>|<link[^>]*>|\son[a-z]+=|localStorage|sessionStorage|indexedDB|fetch\(|XMLHttpRequest|WebSocket|eval\(|new Function|Worker\(|requestFullscreen|requestPointerLock|window\.open|https?://" index.html *.js

Every hit needs a decision from the `sandbox-rules` table.

## 2. Split into view.html and game.js

- **view.html** keeps the markup and `<style>`. Remove every `<script>`, `<link>`, `<form>`,
  `<base>`, `<iframe>`, `<object>`, `<embed>` and `<meta http-equiv>`. Keep
  `<meta name="viewport">` and `<title>`.
- Inline external CSS into `<style>`. Turn `<form>` into plain inputs and buttons handled in JS.
- Move every inline handler (`onclick="go()"`) to `game.js`:
  `document.getElementById("go").addEventListener("click", go)`. Watch for prose and CSS
  that trip the ` on…=` check.
- **game.js** gets the scripts in their original order. It is one async function body,
  not a module: remove `import`/`export`, or bundle the files (see `bundle-assets`).
  `document.readyState` is already `"complete"` when `game.js` runs. A new
  `DOMContentLoaded` or `load` listener will never fire, so run that code directly.
- Make sure no string contains `</script`. Write `<\/script`.

## 3. Replace storage

`localStorage` throws `SecurityError` in the frame. Swap it for `horse.storage` and add
`"storage"` to `capabilities`:

| Before | After |
| --- | --- |
| `localStorage.getItem("k")` | `horse.storage.k ?? null` |
| `localStorage.setItem("k", v)` | `horse.storage.k = String(v)` |
| `localStorage.removeItem("k")` | `horse.storage.removeItem("k")` |

Keys must match `^[a-zA-Z0-9_.:-]{1,96}$`. Prefix them per game to keep them readable,
as in `biuDay` or `necRun`. If the original saves every frame or tick, throttle it to
events and the `close` handler. More than 120 messages a second stops the game. Old
saves from the original site don't carry over, so say so in the PR.

## 4. Replace other blocked features

- Remote images, sounds and fonts: inline them (`bundle-assets`).
- Analytics, ads, leaderboards and any network calls: remove them.
- Fullscreen buttons: remove them, since the arcade already gives the game the frame.
- Pointer lock: switch to drag or relative touch controls.
- Service workers, manifest and install prompts: remove them.
- "Share" or "copy link": use `horse.share(text)` with the `share` capability.
- `navigator.vibrate`: use `horse.vibrate(ms)` with the `haptics` capability.
- Existing achievements: map them to stamps (`design-stamps`).

## 5. Add arcade wiring

See `horse-sdk`. At minimum:

- a visible **Back to arcade** button calling `horse.exit()` on every screen, including the
  title screen and pause menu;
- `horse.on("pause")` and `horse.on("resume")` around the main loop and audio;
- `horse.on("close", save)`, synchronous.

## 6. Package and check

Create the folder with `pnpm create-game <id>`, then overwrite its `view.html` and
`game.js` with the port. Fill in `horse.json` and add a thumbnail (`game-thumbnail`).
Run `playtest-game`, `pnpm test` and `pnpm build`. Then play through a full session by
hand in `pnpm dev <id>` and compare the behaviour against the original.
