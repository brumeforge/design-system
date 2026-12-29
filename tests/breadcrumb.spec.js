import { expect, test } from "@playwright/test";

const PHONE = { width: 320, height: 640 };
const WIDE = { width: 1100, height: 700 };
const LONG = "Numérisation des diapositives de Marie-Thérèse, 2026-08-24_Bretagne_panorama_assemble_version_definitive.tiff";

const trail = (page) => page.locator(".demo .breadcrumb").first();

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/breadcrumb.html");
});

test("a wide screen shows every level on one line, with a chevron between two", async ({ page }) => {
  await page.setViewportSize(WIDE);
  await expect(trail(page).getByRole("link")).toHaveText(["Sauvegardes", "Photos de famille"]);
  const levels = await trail(page)
    .locator("li")
    .evaluateAll((all) =>
      all.map((level) => ({
        top: level.getBoundingClientRect().top,
        chevron: getComputedStyle(level, "::before").content !== "none",
      })),
    );
  expect(levels.map(({ chevron }) => chevron)).toEqual([false, true]);
  expect(levels[1].top).toBe(levels[0].top);
});

test("a long name wraps in full, and what follows stays on the page", async ({ page }) => {
  await page.setViewportSize(WIDE);
  const nav = trail(page);
  const sizes = await nav.evaluate((nav, name) => {
    nav.style.width = "300px";
    const link = nav.querySelector("li:last-child a");
    link.textContent = name;
    const style = getComputedStyle(link);
    return {
      overflow: nav.scrollWidth - nav.clientWidth,
      hidden: link.scrollHeight - link.clientHeight,
      lines: link.clientHeight / Number.parseFloat(style.lineHeight),
    };
  }, LONG);
  expect(sizes.overflow).toBeLessThanOrEqual(0);
  expect(sizes.hidden).toBeLessThanOrEqual(0);
  expect(sizes.lines).toBeGreaterThan(3);
});

test.describe("on a phone, without JavaScript", () => {
  test.use({ viewport: PHONE, javaScriptEnabled: false });

  test("only the parent is left, for the eye and for a screen reader", async ({ page }) => {
    await expect(trail(page).getByRole("link")).toHaveText(["Photos de famille"]);
  });

  test("the arrow is a part of the link, which a finger can reach", async ({ page }) => {
    const parent = trail(page).getByRole("link");
    const box = await parent.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    const text = await parent.evaluate((link) => {
      const range = document.createRange();
      range.selectNodeContents(link);
      return range.getBoundingClientRect().left;
    });
    expect(text - box.x).toBe(24);
    await parent.click({ position: { x: 9, y: box.height / 2 } });
    await expect(page).toHaveURL(/#exemple$/);
  });
});

test("a long parent stays inside a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  const parent = trail(page).getByRole("link");
  await parent.evaluate((link, name) => (link.textContent = name), LONG);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});
