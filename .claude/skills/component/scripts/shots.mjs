// node shots.mjs <page> [output folder]
// Photographs a page of the repository, wide and at 320 px: light, dark and forced colours.
// On a card of the site, keeps only the live examples and their titles.
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { chromium } from "@playwright/test";

const ROOT = resolve(import.meta.dirname, "../../../..");
const [path, folder = join(ROOT, "_design", "shots")] = process.argv.slice(2);
const URL_BASE = `http://127.0.0.1:${process.env.PORT ?? 8930}/`;

if (path.startsWith("_site/")) spawnSync("node", ["tools/site.mjs"], { cwd: ROOT, stdio: "inherit" });
mkdirSync(folder, { recursive: true });
const server = spawn("node", ["tests/server.mjs"], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });
// Port taken: stop, rather than photograph the files of another worktree.
server.on("exit", (code) => code && process.exit(code));
const browser = await chromium.launch();

const SHEETS = {
  light: { colorScheme: "light" },
  dark: { colorScheme: "dark" },
  forced: { colorScheme: "light", forcedColors: "active" },
};

function keepExamples() {
  if (!document.querySelector(".demo")) return;
  const main = document.querySelector("main");
  const kept = [...main.querySelectorAll(".prose > :is(h2, h3), article > .demo, article > .snippets > .demo")];
  main.replaceChildren(...kept.filter((part, index) => part.matches(".demo") || kept[index + 1]?.matches(".demo")));
  for (const element of document.querySelectorAll("body > :not(main)")) element.remove();
}

async function shoot(media, width) {
  const page = await browser.newPage({ viewport: { width, height: 200 }, ...media });
  page.on("console", (message) => message.type() === "error" && console.error(`${width}px: ${message.text()}`));
  const response = await page.goto(URL_BASE + path);
  if (!response.ok()) throw new Error(`${path}: ${response.status()}`);
  await page.evaluate(keepExamples);
  await page.evaluate(() => document.fonts.ready);
  // What waits for a second before it shows.
  await page.evaluate(() => {
    for (const wait of document.getAnimations()) if (wait.animationName === "brume-wait") wait.finish();
  });
  // Not `fullPage`: in Chromium it silently turns forced colours off.
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width, height });
  await page.emulateMedia(media);
  return (await page.screenshot()).toString("base64");
}

try {
  while (!(await fetch(URL_BASE).catch(() => null))) await new Promise((done) => setTimeout(done, 50));
  for (const [name, media] of Object.entries(SHEETS)) {
    const images = await Promise.all([1200, 320].map((width) => shoot(media, width)));
    const sheet = await browser.newPage({ viewport: { width: 1600, height: 200 } });
    await sheet.setContent(
      `<body style="display:flex;gap:24px;align-items:start;margin:16px;background:#888">${images
        .map((data) => `<img src="data:image/png;base64,${data}">`)
        .join("")}`,
    );
    const file = join(folder, `${basename(path, ".html")}-${name}.png`);
    await sheet.screenshot({ path: file, fullPage: true });
    console.log(file);
  }
} finally {
  await browser.close();
  server.kill();
}
