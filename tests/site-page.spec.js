import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const URL = "/_site/docs/components/site-home.html";
const box = (page, selector) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().toJSON());

for (const colorScheme of ["light", "dark"]) {
  test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(URL);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}

test("reaches both edges, its text in line with the header", async ({ page }) => {
  await page.goto(URL);
  for (const width of [320, 390, 768, 900, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width} px`).toBeLessThanOrEqual(width);
    const strip = await box(page, ".band-accent");
    expect([strip.left, strip.width], `${width} px`).toEqual([0, width]);
    // The logo has a room around it, which the text of the page does not have.
    const title = await box(page, "h1");
    expect(Math.abs(title.left - (await box(page, ".brand img")).left), `${width} px`).toBeLessThanOrEqual(1);
    for (const part of [".frame", "#how-title"]) expect((await box(page, part)).left, `${part} at ${width} px`).toBe(title.left);
  }
});

test("shows the product over the opening, on the first screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(URL);
  const [hero, frame] = [await box(page, ".hero"), await box(page, ".frame")];
  expect(frame.top).toBeLessThan(hero.bottom);
  expect(frame.top).toBeGreaterThan((await box(page, ".hero .actions")).bottom);
  await expect(page.getByRole("heading", { name: "Arriving tonight" })).toBeInViewport({ ratio: 1 });
});

test("shows the focus on the main color", async ({ page }) => {
  await page.goto(URL);
  await page.getByRole("link", { name: "See how it works" }).focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  const [ring, ground] = await page.getByRole("link", { name: "See how it works" }).evaluate((link) => [getComputedStyle(link).outlineColor, getComputedStyle(link.closest(".band")).backgroundColor]);
  expect(ring).not.toBe(ground);
});

test("keeps the own width of what a strip holds, in line with the title", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto(URL);
  const text = await page.locator("#how").evaluate((band) => {
    band.insertAdjacentHTML("beforeend", '<div class="prose"><p>Draw the pontoons.</p></div>');
    const { left, width } = band.lastElementChild.getBoundingClientRect();
    return { left, width };
  });
  expect(text.width).toBeLessThan(800);
  expect(text.left).toBe((await box(page, "#how-title")).left);
});
