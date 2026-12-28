---
name: horse-sdk
description: How an ofcourse.horse game talks to the arcade through the horse object — the horse.json manifest, capabilities, horse.storage saves, pause/resume/close lifecycle, horse.exit, horse.finishDay, stamps, share and haptics. Use when writing or changing game.js or horse.json, or when saves, stamps or the Back to arcade button misbehave.
---

# The horse SDK

`game.js` is the body of `async (horse) => { … }`. The arcade runs it after the frame
connects. The contract is `node_modules/@ofcourse-horse/sdk/index.d.ts`. Read it, and
`index.js` if behaviour is unclear, rather than guessing.

## horse.json

```json
{
  "id": "my-game",
  "title": "My game",
  "description": "One sentence a player reads in the catalog.",
  "author": "github-handle",
  "sdk": 1,
  "version": "1.0.0",
  "capabilities": ["storage", "stamps"],
  "stamps": [{ "id": "first-win", "title": "First win" }]
}
```

`validateGame` throws "Invalid game manifest" unless all of these hold:

- `id` matches `^[a-z][a-z0-9-]{0,63}$` and equals the folder name.
- `sdk` is the number `1`.
- `title` has 1–80 characters, `description` 1–250 and `author` 1–64.
- `version` is `MAJOR.MINOR.PATCH`.
- `capabilities` is a subset of `storage`, `stamps`, `share` and `haptics`.
- `stamps` has at most 128 entries. Each `id` matches `^[a-zA-Z0-9_.:-]{1,96}$` and each
  `title` has 1–80 characters.

Request only the capabilities the game uses. Reviewers ask about each one. Calls without
their capability are silently ignored by the host.

## Storage (capability `storage`)

```js
let best = Number(horse.storage.best || 0); // values are always strings
horse.storage.best = String(best);          // async write, one message
horse.storage.removeItem("best");           // or: delete horse.storage.best
```

- Reads are synchronous from a snapshot taken at startup. Writes are sent to the host
  asynchronously.
- Keys must match `^[a-zA-Z0-9_.:-]{1,96}$`. Avoid `removeItem`, `constructor`,
  `prototype` and `__proto__`. The host drops invalid keys.
- Store structured state as one JSON string, such as `horse.storage.run = JSON.stringify(state)`.
  Limits are 256 Ki characters per value, 512 Ki total and 256 keys. Going over stops the game.
- Every write is one message, and more than 120 messages per second stops the game.
  Never write inside a frame loop. Save when something meaningful happens and on `close`.
- Saves are scoped to the host origin and game id. Changing `id` loses every player's save.
  To change the save format, add a version field and migrate old saves.

## Lifecycle

```js
let running = true;
function save() { horse.storage.run = JSON.stringify(state); }
horse.on("pause", () => { running = false; audio?.suspend(); });
horse.on("resume", () => { running = true; audio?.resume(); });
horse.on("close", save); // must be synchronous; the frame is removed right after
```

- `pause` fires when the page is hidden or the host pauses. Stop the loop and audio, and
  resume on `resume`. The workshop's Pause button sends it.
- `close` fires before the frame is removed. The host waits for your synchronous listener
  only. Do not `await` in it.

## Navigation (required)

Show a visible **Back to arcade** button on every screen that calls `horse.exit()`.
`horse.exit("stamps")` opens the arcade's stamp book, so a "Stamp book" button is a nice
companion. The host closes the game (firing `close`) and then navigates.

## Stamps and days (capability `stamps`)

- `horse.unlock("first-win")` awards a stamp declared in `horse.json`. Undeclared ids and
  repeats are ignored.
- `horse.finishDay(n)` reports that the player completed day `n`, an integer from 1 to
  1,000,000. The host dates it and feeds arcade-wide challenges.
- Skip both in tutorials, demos, debug modes and developer runs.

See the `design-stamps` skill for choosing them.

## Share (capability `share`) and haptics (capability `haptics`)

- `horse.share("I ran the bridge for 10 days!")` sends 1–500 characters. The host asks the
  player before sharing and adds a link to the game. Call it only from a player action.
- `horse.vibrate(30)` sends a 1–100 ms pulse on supported devices. Use it sparingly.
  Respect a mute or "reduce effects" setting if your game has one.

## Good citizenship

- Honour `prefers-reduced-motion` and `prefers-color-scheme`.
- Use touch targets of at least 44 px, and lay out from 320 px wide up to desktop.
- Keep rendering and audio inside the frame. Start audio only after a player gesture.
- Never assume the parent page exists or can be reached. See `sandbox-rules`.
