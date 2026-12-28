---
name: game-thumbnail
description: Make or refresh an ofcourse.horse game's thumbnail.png, the 16:9 catalog card image under 1 MB. Captures the game itself at 1280x720 from the workshop, or checks a supplied image. Use when a game still has the template thumbnail, after a visual change, or when the build says "Expected PNG".
---

# Game thumbnail

The arcade catalog shows `games/<id>/thumbnail.png` on the game's card. Requirements:

- a real PNG (`build.js` checks the signature) of at most 1 MB;
- 16:9. Cards show it at 640×360 CSS pixels. The shipped games use 640×360, and
  1280×720 looks sharper on high-DPI screens;
- an image of this game. The art must be the author's own or properly licensed.

`pnpm create-game` copies `template.png`, which is a 512×512 placeholder, not 16:9.
Always replace it.

## Capture it from the game

    node .claude/skills/playtest-game/playtest.mjs <id> --thumbnail --wait 3000

This runs the normal playtest, then renders the game frame at exactly 1280×720 and writes
`games/<id>/thumbnail.png`, **overwriting it**. It reports the file size and fails at 1 MB
or more. Check `git status` before running it for a game whose thumbnail you didn't mean
to replace. To restore one, run `git checkout -- games/<id>/thumbnail.png`.

The capture shows the first screen after `--wait` ms. If that is a menu, the card will
show a menu. For a more interesting card, either:

- write a throwaway Playwright script under `playtest/` that plays for a few seconds, then
  takes `page.locator("iframe").screenshot({ path })` with the frame styled to 1280×720.
  Copy the `addStyleTag` line from `playtest.mjs`; or
- add a dedicated attract or title screen to the game and capture that.

Hide or avoid debug overlays, cursors and personal data in the shot.

## Check a supplied image

    node -e "const b=require('fs').readFileSync('games/<id>/thumbnail.png');console.log(b.readUInt32BE(0)===0x89504e47?'PNG':'not PNG',b.readUInt32BE(16)+'x'+b.readUInt32BE(20),b.length+' bytes')"

If it is too big, re-export at 1280×720 with fewer colours. Crop non-16:9 images rather
than stretching them. View the image before committing.
