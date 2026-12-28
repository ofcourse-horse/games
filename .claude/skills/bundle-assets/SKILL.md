---
name: bundle-assets
description: Get images, sprites, sounds, music, fonts and npm libraries into an ofcourse.horse game, which can't load anything over the network — inline them as data URLs or base64, and bundle JavaScript dependencies or multi-file source into a single game.js with esbuild. Use when a game needs assets or a library, or when playtest reports CSP errors or blocked requests.
---

# Bundle assets and code

The sandbox loads nothing from the network (see `sandbox-rules`). Everything ships inside
two files: `view.html` (≤1 MB) and `game.js` (≤2 MB). Only use assets the author made or
has the rights to, and list them with their licences in the PR (see `submit-game`).

## Choose where an asset goes

- **Small SVG icons and decorations**: inline `<svg>` in `view.html`, or draw them on canvas.
- **CSS backgrounds and fonts**: `url(data:…)` inside `<style>` in `view.html`.
- **Sprites, sounds and music**: base64 strings in `game.js`, decoded at startup.

Base64 adds about 33 %. Budget for it: a 1.4 MB set of sounds becomes about 1.9 MB of
`game.js`. Shrink assets first. Use WebP or small PNG sprite sheets, short mono Opus or
MP3 sound effects, a WOFF2 font subset to the characters you use, and synthesised Web
Audio instead of samples where you can.

## Encode

    node -e "const f=process.argv[1],m={png:'image/png',webp:'image/webp',svg:'image/svg+xml',mp3:'audio/mpeg',ogg:'audio/ogg',opus:'audio/ogg',wav:'audio/wav',woff2:'font/woff2'}[f.split('.').pop()];process.stdout.write('data:'+m+';base64,'+require('fs').readFileSync(f).toString('base64'))" path/to/file.png > tmp.txt

Keep source assets outside the four package files, for example in `games/<id>/assets/`.
The build only reads `horse.json`, `view.html`, `game.js` and `thumbnail.png`, so extra
files in the folder are ignored by the build but visible to reviewers. Large binaries
bloat the repo, so commit only what is needed to regenerate the package.

## Use in game.js

```js
const SPRITES = "data:image/webp;base64,UklGR…";
const sheet = new Image();
sheet.src = SPRITES;
await sheet.decode(); // top-level await is fine: game.js is an async function body

const BEEP = "UklGRi…"; // base64 only, no prefix
const audio = new AudioContext();
const beep = await audio.decodeAudioData(
  Uint8Array.from(atob(BEEP), (c) => c.charCodeAt(0)).buffer,
);
function play(buffer) {
  if (audio.state !== "running") audio.resume(); // only after a player gesture
  const s = audio.createBufferSource();
  s.buffer = buffer;
  s.connect(audio.destination);
  s.start();
}
```

`fetch("data:…")` is blocked by the CSP. Decode base64 with `atob` as above, or use the
data URL directly as an `Image`/`Audio` `src`. Decode big assets after the first frame
if setup might approach the 10-second connect limit.

Fonts go in `view.html`:

```html
<style>
  @font-face { font-family: Game; src: url(data:font/woff2;base64,d09GMgAB…) format("woff2"); }
  body { font-family: Game, system-ui, sans-serif; }
</style>
```

## Bundle libraries or multi-file source

`game.js` can't use `import`/`export`. Write modular source in `games/<id>/src/`, then
bundle it to ESM. ESM output keeps top-level `await`, and esbuild escapes `</script` in
strings, which `build.js` would otherwise reject. Run:

    pnpm dlx esbuild@0.25.12 games/<id>/src/main.js --bundle --format=esm --target=es2022 --outfile=games/<id>/game.js

- Inside `src/`, `horse` is a global supplied by the arcade. Pass it to your modules or
  read it from the entry file. Don't `import` the SDK.
- The entry file must not `export` anything. If the output ends in an `export {…}`
  statement, `build.js` fails to parse it.
- Don't minify, so reviewers can read the output. Commit both `src/` and the generated
  `game.js`. There are no build hooks; CI only checks the committed `game.js`.
- Vendored libraries must not use `eval`, `new Function`, WebAssembly, workers or network
  calls, all of which the sandbox blocks. Check the licence permits redistribution.
- Rerun the bundle after every source change, then run `playtest-game`.
