---
name: design-stamps
description: Design and wire up stamps (achievements) and completed-day reporting for an ofcourse.horse game — choosing a good set, declaring them in horse.json, calling horse.unlock and horse.finishDay at the right moments, and what the arcade-wide stamp book does and doesn't count. Use when adding achievements, stamps, "days" or progress to a game.
---

# Stamps and days

Stamps are small achievements shown in the arcade's stamp book. They need the `stamps`
capability. They are self-reported by the game, so they are for fun, not trusted rankings.

## How it works

- Declare every stamp in `horse.json`:
  `"stamps": [{ "id": "day5", "title": "Regular" }]`. You can declare up to 128. Each
  `id` matches `^[a-zA-Z0-9_.:-]{1,96}$` and each `title` has 1–80 characters.
- Call `horse.unlock("day5")` when it is earned. Repeats and undeclared ids are ignored.
  The host stores earned stamps per game and lists them in the stamp book. It does not
  announce them, so show your own in-game moment.
- Call `horse.finishDay(n)` when the player completes day or level `n` (an integer ≥ 1).
  The host records the date for arcade challenges. Currently only the founding three games'
  days count (see below), but report days anyway so a new game is ready if that changes.
- Never award stamps or report days from tutorials, demos, dev or debug modes, or replays.
- Renaming or removing a stamp id orphans it for players who already earned it. Keep ids
  stable and change only titles.

## Arcade-wide challenges

`www/stamps.js` defines arcade challenges ("Day tripper", "Collector",
"Stamp album" and so on). The day-based and per-game ones are fixed to the founding three
games (`trio`): everything-is-delayed, nobody-has-exact-change and bridge-is-up. A new
game's stamps appear in its own section of the stamp book and count towards the
total-stamp challenges ("Stamp album" at 25, "Philatelist" at 50). Its days and stamps
don't count towards the trio challenges ("Day tripper", "Rush hour", "Collector",
"Seasoned" and so on). Don't promise players otherwise. Changing that is a www change for
a maintainer.

## Choosing a good set

Aim for about 8–20 stamps across these kinds:

- **Milestones**: reach day 5, 10 and 15, or finish the campaign. Every engaged player
  gets these eventually.
- **Volume**: serve 100 customers, or launch 30 boats. Make them reachable over several
  sessions.
- **Skill**: a perfect day, or no mistakes in a rush. One or two should be genuinely hard.
- **Discovery**: find the hidden ferry, or try every tool. They reward curiosity and teach
  the systems.
- **Style or kindness**: let the ducks cross, or take a day off. These are playful, not grindy.
- **Return play**: play on 3 different days. Use the game's own saved dates.
- **Completion**: earn every other stamp. Award it last.

Titles are short and warm (1–3 words, like "Old salt" or "Make way"). Players see only the
title, so the in-game moment should explain what it was for, for example "Stamp: Make way.
You let the ducks cross."

## Wiring

```js
const earned = new Set(JSON.parse(horse.storage.earned || "[]"));
function award(id) {
  if (demo || earned.has(id)) return; // skip practice runs and repeats
  earned.add(id);
  horse.storage.earned = JSON.stringify([...earned]);
  horse.unlock(id);
  showToast(stampTitles[id]);
}
function endDay(day, perfect) {
  if (demo) return;
  horse.finishDay(day);
  if (day === 5) award("day5");
  if (perfect) award("perfect");
}
```

This snippet saves `earned` with `horse.storage`, so it needs the `storage` capability
as well as `stamps`. Keep the game's own copy of earned stamps if it shows them in-game. The host's list
isn't readable from inside the frame. Add `"stamps"` to `capabilities` and check with the
`playtest-game` skill. The host log shows `stamps […]` and `finishDay n`. `pnpm test`
also unlocks the first declared stamp to check it is accepted.
