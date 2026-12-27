# ofcourse.horse games

This repo publishes the catalog and reviewed games for https://ofcourse.horse.
Each game has its own directory. No changes to www are needed to add a game.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the local player, SDK and review process.
Run pnpm build on Node 24 to produce dist for GitHub Pages. The catalog and game
packages are public JSON, not standalone pages. Only the current release of each game
is included in a deployment. Bump the manifest version for changed packages.

The three initial games are ports of Everything is delayed, Nobody has exact change
and Bridge is up by bengreenier. Saves use the player origin, so older saves from
other sites are separate.