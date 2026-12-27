import { chromium } from "playwright";
import { start } from "./dev.js";
import { once } from "node:events";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const server = start();
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const g of JSON.parse(readFileSync("dist/catalog.json")).games) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => {
      console.log(e.message);
      errors.push(e);
    });
    page.on("console", (m) => {
      if (m.type() === "error") {
        console.log(m.text().slice(0, 220));
        errors.push(m.text());
      }
    });
    await page.route("**/*", (route) =>
      route
        .request()
        .url()
        .startsWith(origin + "/")
        ? route.continue()
        : route.abort(),
    );
    await page.goto(origin + "/?game=" + g.id);
    await page.waitForFunction(
      () => document.querySelector("pre").textContent.includes("ready"),
      null,
      { timeout: 5000 },
    );
    const frame = page.frames()[1];
    await page.waitForTimeout(600);
    console.log(
      g.id,
      await frame
        .locator("body")
        .innerText()
        .then((x) => x.slice(0, 130)),
    );
    assert.equal(
      await frame.evaluate(() => {
        try {
          return parent.document.title;
        } catch (e) {
          return e.name;
        }
      }),
      "SecurityError",
    );
    assert.equal(
      await frame.evaluate(() => {
        try {
          return localStorage.length;
        } catch (e) {
          return e.name;
        }
      }),
      "SecurityError",
    );
    await frame.evaluate(async () => {
      const h = await horse.ready();
      h.storage.smoke = "ok";
      h.unlock("unknown");
    });
    await page.waitForFunction(
      (id) =>
        JSON.parse(localStorage.getItem("horse:v1:" + id + ":save"))?.smoke ===
        "ok",
      g.id,
      { timeout: 3000 },
    );
    assert.equal(
      await page.evaluate(
        (id) => localStorage.getItem("horse:v1:" + id + ":stamps"),
        g.id,
      ),
      null,
    );
    assert.equal(errors.length, 0);
    await page.close();
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
