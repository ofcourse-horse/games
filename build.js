import {
  readFileSync as read,
  writeFileSync as write,
  readdirSync,
  mkdirSync,
  lstatSync,
} from "node:fs";
import { Script } from "node:vm";
import { validateGame } from "@ofcourse-horse/sdk";

export function build() {
  const games = [];
  for (const id of readdirSync("games")) {
    const root = "games/" + id;
    if (!lstatSync(root).isDirectory()) throw Error("Expected game folder");
    function file(name, max) {
      const path = root + "/" + name,
        stat = lstatSync(path);
      if (!stat.isFile() || stat.size > max)
        throw Error("Invalid file " + path);
      return read(path);
    }
    const game = validateGame(JSON.parse(file("horse.json", 32768)));
    if (game.id !== id) throw Error("Folder must match game ID");
    const html = file("view.html", 1000000).toString(),
      script = file("game.js", 2000000).toString();
    if (
      /<(script|base|iframe|object|embed|form|link)\b|http-equiv|\son\w+\s*=/i.test(
        html,
      ) ||
      /<\/script/i.test(script)
    )
      throw Error("Invalid markup for " + id);
    new Script("(async horse=>{\n" + script + "\n})", { filename: id });
    const dest = "dist/" + id + "/" + game.version;
    mkdirSync(dest, { recursive: true });
    write(
      dest + "/game.json",
      JSON.stringify({ id, version: game.version, html, script }),
    );
    const image = file("thumbnail.png", 1000000);
    if (image.readUInt32BE(0) !== 0x89504e47) throw Error("Expected PNG");
    write(dest + "/thumbnail.png", image);
    games.push(game);
  }
  write("dist/catalog.json", JSON.stringify({ version: 1, games }, null, 2));
  write(
    "dist/index.html",
    '<meta charset="utf-8"><title>ofcourse.horse games</title><a href="https://ofcourse.horse/#arcade">Play at ofcourse.horse</a>',
  );
  return games;
}
if (import.meta.main) build();
