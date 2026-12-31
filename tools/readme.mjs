// Photographs the templates for README.md, in both themes: npm run site && node tools/readme.mjs
// Not part of the build: the pixels change from one machine to another, and the CI compares what the build writes.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "docs/images");
const URL_BASE = `http://127.0.0.1:${process.env.PORT ?? 8930}/_site/templates/`;
// The first one is shown in full width, the others two by two. `cloud` replaces the logo and the color of the template.
const SHOTS = {
  dashboard: { page: "dashboard/index", height: 687, scale: 2, cloud: "cirrus" },
  calendar: { page: "calendar/index", height: 800, scale: 1 },
  records: { page: "records/index", height: 800, scale: 1 },
  "first-steps": { page: "first-steps/import-check", height: 800, scale: 1 },
  settings: { page: "settings/security", height: 800, scale: 1 },
};

mkdirSync(OUT, { recursive: true });
const server = spawn("node", ["tests/server.mjs"], { cwd: ROOT, stdio: ["ignore", "ignore", "inherit"] });
// Port taken: stop, rather than photograph the files of another worktree.
server.on("exit", (code) => code && process.exit(code));
const browser = await chromium.launch();
try {
  while (!(await fetch(URL_BASE).catch(() => null))) await new Promise((done) => setTimeout(done, 50));
  for (const [name, { page: path, height, scale, cloud }] of Object.entries(SHOTS))
    for (const colorScheme of ["light", "dark"]) {
      const page = await browser.newPage({ viewport: { width: 1280, height }, deviceScaleFactor: scale, colorScheme });
      if (cloud)
        await page.route("**/*.html", async (route) => {
          const response = await route.fetch();
          const html = await response.text();
          const [, own] = html.match(/data-accent="(\w+)"/);
          await route.fulfill({ response, body: html.replaceAll(own, cloud) });
        });
      const response = await page.goto(`${URL_BASE}${path}.html`);
      if (!response.ok()) throw new Error(`${path}: ${response.status()}`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(OUT, `${name}-${colorScheme}.png`) });
      await page.close();
    }
} finally {
  await browser.close();
  server.kill();
}
