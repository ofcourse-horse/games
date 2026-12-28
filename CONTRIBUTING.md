# Make a game

Using Claude Code? This repo ships authoring skills in [.claude/skills](.claude/skills/README.md)
for scaffolding, porting, playtesting, thumbnails, stamps and submission.

Install Node 24, pnpm 11 and Google Chrome. Fork and clone this repository, then run

    pnpm install --frozen-lockfile
    pnpm create-game my-game
    pnpm dev my-game

Open the printed loopback URL. The preview uses the production SDK with reload on
file changes, phone width, pause and local save inspection. Dev saves stay on localhost.
Run pnpm test and pnpm build before submitting a PR. The tests launch headless Chrome
and exercise the sandbox for every game. Only run reviewed code locally.

## Package

Keep your changes in games/my-game. Edit horse.json with a unique ID matching your
folder, a title, description, author, version, SDK 1, capabilities and stamps.
Replace thumbnail.png with a 16:9 PNG under 1 MB. view.html contains markup and
inline CSS under 1 MB. game.js is the body of an async function under 2 MB,
called with horse after the frame connects. Bundle dependencies and assets locally.
No network dependencies, external scripts, inline event handlers or build hooks.

The [SDK](https://github.com/ofcourse-horse/sdk) provides these optional capabilities.

- storage — horse.storage.best = String(score), horse.storage.removeItem("best")
- stamps — horse.unlock("first") for an id declared in stamps as { "id": "first", "title": "First" }
- share — horse.share("Day 10!") requests a player-confirmed share
- haptics — horse.vibrate(30) for a short pulse on supported devices

Use horse.on("pause", pause) and horse.on("close", save). Write saves regularly and
synchronously at close. Keep audio and rendering inside your frame. Do not assume
browser storage or access to the parent. State how to play, list asset rights and
explain requested capabilities in the PR. A maintainer reviews every submission,
including source, assets, dependencies and privilege changes, before merging.
The sandbox does not enforce CPU limits or prevent all outbound navigation.
## Navigation and arcade stamps

Give players a visible Back to arcade button that calls horse.exit(). Use horse.exit("stamps") to open the stamp book. The player waits for your synchronous close listener before removing the frame. With stamps permission, horse.finishDay(1) reports completion of day one. The host dates progress, scopes it to the running game, and evaluates shared challenges. Skip progress in tutorials, demos and developer runs.
