import { expect, test } from "@playwright/test";

const tile = (page, name) => page.locator(".tiles > li").filter({ has: page.getByRole("link", { name, exact: true }) });

test.beforeEach(({ page }) => page.goto("/_site/docs/components/tiles.html"));

test("a press on the preview follows the link of the name", async ({ page }) => {
  await tile(page, "Button").click({ position: { x: 12, y: 12 } });
  await expect(page).toHaveURL(/#a-component/);
});

test("the keyboard goes from name to name, never inside a preview", async ({ page }) => {
  await tile(page, "Button").getByRole("link").focus();
  await page.keyboard.press("Tab");
  await expect(tile(page, "Badge").getByRole("link")).toBeFocused();
});

test("the ring of the focus goes around the whole tile", async ({ page }) => {
  await tile(page, "Cirrus").getByRole("link").focus();
  await page.keyboard.press("Tab");
  const link = tile(page, "Stratus").getByRole("link");
  await expect(link).toBeFocused();
  const ring = await link.evaluate((element) => getComputedStyle(element, "::after").outlineStyle);
  expect(ring).toBe("solid");
});

test("a preview larger than its frame is cut, and never widens the page", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.locator(".tiles-view img").first().evaluate((image) => image.setAttribute("width", "900"));
  const [view, frame] = await Promise.all([page.locator(".tiles-view").first(), page.locator(".tiles > li").first()].map((part) => part.boundingBox()));
  expect(view.width).toBeLessThanOrEqual(frame.width);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("a tile that opens an application holds in the height of its text, and in the width of a phone", async ({ page }) => {
  const launch = page.locator(".tiles-launch > li");
  const [icon, text, frame] = await Promise.all([launch.locator(".avatar"), launch.locator("div"), launch].map((part) => part.first().boundingBox()));
  expect(icon.width).toBe(44);
  expect(text.x).toBeGreaterThan(icon.x + icon.width);
  expect(frame.height).toBeLessThan(90);

  await page.setViewportSize({ width: 320, height: 640 });
  await launch.first().getByRole("link").evaluate((link) => (link.textContent = "Wohnungsbaugenossenschaftsverwaltung"));
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("a press beside the name of an application opens it", async ({ page }) => {
  await tile(page, "Shared documents").click({ position: { x: 6, y: 6 } });
  await expect(page).toHaveURL(/#to-open-an-application/);
});
