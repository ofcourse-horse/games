// Headless playtest for one game. Run from the games repo root:
//   node .claude/skills/playtest-game/playtest.mjs <game-id> [--out dir] [--thumbnail] [--wait ms]
// Builds every game, serves the workshop on a random loopback port, opens the game at
// desktop and phone sizes in Chrome, and reports errors, blocked requests, the exit
// button and the saved state. --thumbnail writes games/<id>/thumbnail.png at 1280x720.
import { chromium } from "playwright";
import { once } from "node:events";
import { mkdirSync, readFileSync, statSync } from "node:fs";
import { start } from "../../../dev.js";

const args = process.argv.slice(2);
const id = args[0]?.startsWith("--") ? undefined : args[0];
const flag = (name) => args.indexOf("--" + name);
const out = flag("out") >= 0 ? args[flag("out") + 1] : "playtest";
const wait = flag("wait") >= 0 ? Number(args[flag("wait") + 1]) : 1500;
if (!id) {
  console.error("Usage: playtest.mjs <game-id> [--out dir] [--thumbnail]");
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(`games/${id}/horse.json`, "utf8"));
mkdirSync(out, { recursive: true });

const server = start();
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ channel: "chrome" });
const problems = [];
const sizes = [
  { name: "desktop", viewport: { width: 1280, height: 900 } },
  {
    name: "phone",
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  },
];

async function open(options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on("pageerror", (e) => problems.push(`${options.label}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error")
      problems.push(`${options.label}: console ${m.text().slice(0, 300)}`);
  });
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(origin + "/")) return route.continue();
    problems.push(`${options.label}: blocked request ${url.slice(0, 120)}`);
    return route.abort();
  });
  await page.goto(origin + "/?game=" + id);
  // Show the game the way the arcade does: the frame fills the screen.
  const { width, height } = options.frame || options.viewport;
  await page.addStyleTag({
    content: `body>:not(iframe){visibility:hidden!important}iframe{position:fixed!important;inset:0!important;margin:0!important;max-width:none!important;width:${width}px!important;height:${height}px!important;z-index:1}`,
  });
  await page.waitForFunction(
    () => /ready|error/.test(document.querySelector("pre").textContent),
    null,
    { timeout: 12000 },
  );
  const log = await page.locator("pre").textContent();
  if (!log.includes("ready")) problems.push(`${options.label}: ${log.trim()}`);
  await page.waitForTimeout(wait);
  return { context, page, frame: page.frames()[1] };
}

try {
  for (const size of sizes) {
    const label = size.name;
    const { context, page, frame } = await open({ ...size, label });
    await page
      .locator("iframe")
      .screenshot({ path: `${out}/${id}-${label}.png` });
    console.log(`${label}: screenshot ${out}/${id}-${label}.png`);

    // Pause and resume should never throw.
    await page.locator("#pause").dispatchEvent("click");
    await page.waitForTimeout(200);

    const back = frame.getByRole("button", { name: /arcade/i }).first();
    if (!(await back.isVisible().catch(() => false))) {
      problems.push(`${label}: no visible "Back to arcade" button on start`);
    } else {
      await back.click();
      await page
        .waitForFunction(
          () => document.querySelector("pre").textContent.includes("exit"),
          null,
          { timeout: 3000 },
        )
        .catch(() => problems.push(`${label}: back button did not exit`));
    }
    const save = await page.evaluate(
      (key) => localStorage.getItem(key),
      `horse:v1:${id}:save`,
    );
    console.log(`${label}: saved state ${save ?? "(none)"}`.slice(0, 400));
    if (save && !manifest.capabilities.includes("storage"))
      problems.push(`${label}: saved without the storage capability`);
    console.log(
      `${label}: host log\n${await page.locator("pre").textContent()}`,
    );
    await context.close();
  }

  if (args.includes("--thumbnail")) {
    const { context, page } = await open({
      viewport: { width: 1280, height: 720 },
      label: "thumbnail",
    });
    const path = `games/${id}/thumbnail.png`;
    await page.locator("iframe").screenshot({ path });
    const bytes = statSync(path).size;
    console.log(`thumbnail: ${path} 1280x720 ${bytes} bytes`);
    if (bytes >= 1000000) problems.push("thumbnail is 1 MB or larger");
    await context.close();
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}

if (problems.length) {
  console.log("\nProblems:\n- " + problems.join("\n- "));
  process.exitCode = 1;
} else console.log("\nNo problems found.");
