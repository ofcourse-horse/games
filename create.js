import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import { validateGame } from "@ofcourse-horse/sdk";
const id = process.argv[2];
const manifest = validateGame({
  id,
  title: id,
  author: "Your name",
  description: "A new browser game",
  sdk: 1,
  version: "1.0.0",
  capabilities: ["storage"],
  stamps: [],
});
const dir = "games/" + id + "/";
mkdirSync(dir);
writeFileSync(dir + "horse.json", JSON.stringify(manifest, null, 2));
writeFileSync(
  dir + "view.html",
  '<button id="exit">Back to arcade</button><button id="score">Play</button>',
);
writeFileSync(
  dir + "game.js",
  'document.querySelector("#exit").onclick=()=>horse.exit();\nconst button=document.querySelector("#score");\nbutton.onclick=()=>{button.textContent=horse.storage.score=Number(horse.storage.score||0)+1};\n',
);
copyFileSync("template.png", dir + "thumbnail.png");
