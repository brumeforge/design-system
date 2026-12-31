import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const HOME = "/_site/index.html";
const root = (page) => page.locator("html");

test("says in one screen what Brume is, and leads to the installation and to the components", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(HOME);
  const opening = page.locator(".sky").first();
  await expect(opening.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
  await expect(opening).toContainText("Brume is a design system");
  await expect(opening.getByRole("link", { name: "Get started" })).toHaveAttribute("href", "docs/installation.html");
  await expect(opening.getByRole("link", { name: "See the components" })).toHaveAttribute("href", "docs/components/index.html");
});

test("a cloud and the menu of the bar are the same choice, which the next page keeps", async ({ page }) => {
  await page.goto(HOME);
  await page.locator(".sky-clouds").getByRole("radio", { name: "Pileus" }).check();
  await expect(page.locator("#site-accent [value=pileus]")).toBeChecked();
  await expect(page.frameLocator(".sky iframe").locator("html")).toHaveAttribute("data-accent", "pileus");
  await page.locator(".page-header").getByRole("button", { name: "Main color" }).click();
  await page.locator("#site-accent").getByRole("radio", { name: "Cirrus" }).check();
  await expect(page.locator(".sky-clouds [value=cirrus]")).toBeChecked();
  await page.getByRole("link", { name: "Write your first page" }).click();
  await expect(root(page)).toHaveAttribute("data-accent", "cirrus");
});

test("shows every template, live and in its own color", async ({ page }) => {
  await page.goto(HOME);
  const screens = page.locator(".reel > li");
  expect((await screens.locator("a").evaluateAll((all) => all.map((link) => link.getAttribute("href").match(/(\w[\w-]*)\.html$/)[1]))).sort()).toEqual(readdirSync(join(ROOT, "templates")).sort());
  await page.evaluate(() => (document.documentElement.dataset.accent = "stratus"));
  const colors = new Set();
  for (const screen of await screens.all()) {
    await screen.scrollIntoViewIfNeeded();
    const color = await screen.getAttribute("data-accent");
    await expect(screen.frameLocator("iframe").locator("html")).toHaveAttribute("data-accent", color);
    colors.add(color);
  }
  expect(colors.size).toBe(await screens.count());
});

test("raises no error, and asks nothing of another server", async ({ page }) => {
  const wrong = [];
  page.on("pageerror", (error) => wrong.push(error.message));
  page.on("response", (response) => response.status() >= 400 && wrong.push(response.url()));
  // WebKit also names what the page makes itself, as blob: addresses of the same origin.
  page.on("request", (request) => !/^http:\/\/(127\.0\.0\.1|localhost):/.test(new URL(request.url()).origin + "/") && wrong.push(request.url()));
  await page.goto(HOME, { waitUntil: "networkidle" });
  expect(wrong).toEqual([]);
});

test("respects the rules that Brume checks in an application", ({ browserName }) => {
  test.skip(browserName !== "chromium", "The command opens no browser: once is enough.");
  const { status, stdout } = spawnSync("python3", [join(ROOT, "brume/check.py"), join(ROOT, "_site/index.html")], { encoding: "utf8" });
  expect(stdout).toBe("");
  expect(status).toBe(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("everything reads, and nothing offers what it cannot do", async ({ page }) => {
    await page.goto(HOME);
    await expect(page.locator(".sky-clouds")).toBeHidden();
    await expect(page.getByText("Try one here")).toBeHidden();
    await expect(page.getByRole("slider", { name: "Share of the light theme" })).toBeHidden();
    await expect(page.getByRole("table", { name: "Boats", exact: true })).toBeVisible();
    await expect(page.getByRole("cell", { name: "131" })).toBeVisible();
  });
});

test("on a phone, each size says what it is", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(HOME);
  const sizes = page.getByRole("table", { name: "What an application loads" }).locator("td.number");
  // Firefox gives the formula of the text, not the text.
  const shown = await sizes.evaluateAll((cells) => cells.map((cell) => [cell.dataset.label, getComputedStyle(cell, "::before").content !== "none"]));
  expect(new Set(shown.map(String))).toEqual(new Set(["Sent:,true"]));
});
