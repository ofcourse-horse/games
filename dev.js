import { createServer } from "node:http";
import { readFileSync, watch } from "node:fs";
import { build } from "./build.js";
import { fileURLToPath } from "node:url";
export function start(port = 0) {
  let games = build();
  const server = createServer((req, res) => {
    const path = req.url.split("?")[0];
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (path === "/sdk.js") {
      res.setHeader("Content-Type", "text/javascript");
      return res.end(
        readFileSync(fileURLToPath(import.meta.resolve("@ofcourse-horse/sdk"))),
      );
    }
    if (path === "/") {
      res.setHeader("Content-Type", "text/html");
      return res.end(readFileSync("preview.html"));
    }
    if (path === "/events") {
      res.writeHead(200, { "Content-Type": "text/event-stream" });
      res.write(": ready\n\n");
      const reload = () => res.write("data: reload\n\n");
      server.on("reload", reload);
      res.on("close", () => server.off("reload", reload));
      return;
    }
    if (
      path === "/catalog.json" ||
      games.some((g) =>
        ["game.json", "thumbnail.png"].some(
          (f) => path === "/" + g.id + "/" + g.version + "/" + f,
        ),
      )
    ) {
      res.setHeader(
        "Content-Type",
        path.endsWith(".png") ? "image/png" : "application/json",
      );
      return res.end(readFileSync("dist" + path));
    }
    res.writeHead(404).end();
  });
  server.listen(port, "127.0.0.1");
  if (port) {
    let delay;
    watch("games", { recursive: true }, () => {
      clearTimeout(delay);
      delay = setTimeout(() => {
        try {
          games = build();
          server.emit("reload");
        } catch (e) {
          console.error(e);
        }
      }, 150);
    });
  }
  return server;
}
if (import.meta.main) {
  start(4322);
  console.log("http://127.0.0.1:4322/?game=" + (process.argv[2] || ""));
}
