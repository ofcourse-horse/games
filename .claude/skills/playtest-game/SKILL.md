---
name: playtest-game
description: Run and check an ofcourse.horse game the way the arcade does — headless Chrome at desktop and phone sizes with screenshots, console and CSP errors, blocked network requests, the Back to arcade button and saved state — plus the repo's own pnpm test and pnpm build. Use after any change to a game, before submitting, or when a game "doesn't load" in the player.
---

# Playtest a game

Run everything from the games repo root. It needs Node 24, pnpm 11 and Google Chrome.

## 1. Quick headless check (this skill's script)

    node .claude/skills/playtest-game/playtest.mjs <id>
    node .claude/skills/playtest-game/playtest.mjs <id> --out playtest --wait 3000

The script builds every game and serves the workshop on a random loopback port, so it
doesn't clash with `pnpm dev`. Then, at 1280×900 desktop and 390×844 touch phone, it:

- waits for the game to report `ready` (or the host error, such as "Game did not connect");
- saves a screenshot of just the game frame to `playtest/<id>-desktop.png` and
  `playtest/<id>-phone.png` (gitignored);
- sends `pause`;
- finds a visible button named like "Back to arcade", clicks it and expects an `exit`;
- prints the saved state and the host log (`ready`, `stamps`, `finishDay`, `exit`, `error`).

It reports every page error, console error and CSP violation, and every request that would
leave the loopback origin. It exits 1 if it finds any problem. `--wait` sets how long to
let the game run before each screenshot (default 1500 ms).

**Look at both screenshots.** Check that nothing is clipped or overlapping at 390 px, the
text is readable, the Back to arcade button is visible, and the first screen tells a new
player what to do.

The script only covers the start screen. For a deeper check, write a throwaway Playwright
script under `playtest/` that plays: tap or drag, advance a day, then read
`localStorage["horse:v1:<id>:save"]` and `…:stamps` on the workshop page (not inside the
frame, which has no storage). `playwright` is already a dev dependency. Import
`start` from `./dev.js` to get a server, as the script does.

## 2. Things to try by hand in `pnpm dev <id>`

- Reload mid-run. Does the game resume from the save, or start cleanly?
- Press Pause, then switch to another tab and back. Hiding the page sends `pause` and
  showing it sends `resume`, and the workshop has no Resume button. Do the loop, timers
  and audio stop and restart without a jump?
- Inspect save. Is it small, versioned JSON, and not rewritten every frame?
- Toggle phone width while playing, and rotate if testing on a device.
- Turn on reduced motion in the OS or DevTools rendering panel.
- Use keyboard only: Tab reaches the buttons and the focus ring is visible.

## 3. The repo's own checks (required before a PR)

    pnpm test    # smoke.js: every game in headless Chrome, sandbox and SDK checks
    pnpm build   # package validation into dist/

`pnpm test` rebuilds `dist/` before testing, through `dev.js` `start()`. CI runs both
commands, and both must pass. Fix failures rather than skipping them, and paste the real
error output when reporting.

## When something fails

- "Invalid markup for <id>", "Invalid file …" or "Invalid game manifest": see the build
  checks in `sandbox-rules`.
- "Game did not connect": `game.js` threw before the handshake, or setup took over 10 s.
  Look for the first page error.
- "Game exceeded message limit": storage or SDK calls are inside a frame loop.
- A CSP or "blocked request" line: something tries to load from the network. Inline it
  (see `bundle-assets`).
