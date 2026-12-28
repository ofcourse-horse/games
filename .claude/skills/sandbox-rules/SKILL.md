---
name: sandbox-rules
description: What an ofcourse.horse game can and cannot do inside the arcade sandbox, and the checks build.js runs on every package. Read before writing or reviewing game code, when a game works in a normal browser but fails in the player, or when pnpm build reports "Invalid markup", "Invalid file" or "Invalid game manifest".
---

# Sandbox rules

Every game runs in an `<iframe sandbox="allow-scripts">` with an opaque origin and this
Content Security Policy (from `@ofcourse-horse/sdk`, `mount()`):

    default-src 'none'; script-src 'nonce-…'; style-src 'unsafe-inline';
    img-src data: blob:; media-src data: blob:; font-src data:;
    base-uri 'none'; form-action 'none'; worker-src 'none'

Treat the game as a single offline page with no origin.

## Works

- DOM, inline `<style>` and `style=""`, canvas 2D, WebGL, Web Audio, `requestAnimationFrame`.
- Images from `data:` or `blob:` URLs, in `<img>`, `new Image()` and CSS `url(data:…)`.
- Audio from `data:` URLs (`new Audio("data:audio/…")`) or from base64 decoded into an
  `ArrayBuffer` for `AudioContext.decodeAudioData`.
- Fonts declared in `@font-face` with `src: url(data:font/woff2;base64,…)`.
- `matchMedia("(prefers-reduced-motion: reduce)")`, `prefers-color-scheme`, pointer and touch events.
- Top-level `await` in `game.js`, which runs as the body of an async function.

## Blocked (verified in Chrome)

| Feature | What happens |
| --- | --- |
| `fetch`, XHR, WebSocket, EventSource, even `fetch("data:…")` | CSP error (`default-src 'none'`) |
| Remote `<img>`, CSS, fonts or media | CSP error |
| `eval`, `new Function`, `setTimeout("string")` | `EvalError` |
| WebAssembly | `CompileError` (no `wasm-unsafe-eval`) |
| `new Worker` and `SharedWorker` | CSP `worker-src 'none'` |
| `localStorage`, `sessionStorage`, IndexedDB, cookies | `SecurityError`. Use `horse.storage` |
| `parent`, `top` and `window.opener` access | `SecurityError` |
| `window.open` and `target=_blank` links | blocked (no `allow-popups`) |
| `requestFullscreen` | permissions policy error |
| `requestPointerLock` | `SecurityError` (no `allow-pointer-lock`) |
| Camera, microphone, geolocation, clipboard, payment | permissions policy |
| Forms, `<base>` | CSP plus build rejection |

Design around these. Use pointer drag instead of pointer lock and the frame instead of
fullscreen, and bake everything into the package.

## Build checks (`build.js`)

`pnpm build` fails when any of these is broken:

- The folder name equals `horse.json` `id`, matching `^[a-z][a-z0-9-]{0,63}$`.
- `horse.json` passes `validateGame` (see the `horse-sdk` skill) and is at most 32 KB.
- `view.html` is a regular file of at most 1 MB. A case-insensitive regex rejects the whole
  file, including CSS, comments and visible text, if it contains any of:
  - `<script`, `<base`, `<iframe`, `<object`, `<embed`, `<form` or `<link` (as tag starts)
  - `http-equiv`
  - whitespace, then `on` plus at least one more letter, then `=`, for example ` onclick=`.
    This also catches prose like `the only = sign`. Reword the text or drop the space.
    Attach every handler in `game.js` instead.
- `game.js` is at most 2 MB, never contains `</script` (even in a string; write
  `"<\/script"`), and parses as `(async horse=>{ … })`. Using `import` or `export`
  statements fails here.
- `thumbnail.png` is a real PNG of at most 1 MB.
- No symlinks. Every file must be a regular file.

## Runtime limits enforced by the host

- The game must connect within 10 seconds or the player shows "Game did not connect". Do
  heavy setup after the first frame.
- More than 120 SDK messages in one second stops the game with "Game exceeded message
  limit". Every `horse.storage` assignment is one message. Never write storage every
  frame. Write on meaningful events and in the `close` handler.
- A value over 256 Ki characters stops the game with "Save too large". Totals over 512 Ki
  serialized characters or 256 keys stop it with "Save quota exceeded".

The sandbox does not limit CPU, so keep loops paused when the game is hidden (see `horse-sdk`).
