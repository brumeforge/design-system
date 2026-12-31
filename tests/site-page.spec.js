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

test.describe("a wide page", () => {
  const WIDE = "/_site/docs/components/site-wide.html";

  test("its header, its strips and its footer share one line", async ({ page }) => {
    await page.goto(WIDE);
    for (const width of [390, 1000, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width} px`).toBeLessThanOrEqual(width);
      const { left } = await box(page, ".page-wide #wide-screen");
      expect((await box(page, ".frame")).width, `${width} px`).toBe(Math.min(1240, width - 2 * left));
      for (const part of ["h1", ".brand img", ".page-footer p"]) expect(Math.abs((await box(page, part)).left - left), `${part} at ${width} px`).toBeLessThanOrEqual(1);
    }
  });

  test("the link of a strip stands at the end of the line, under the text on a phone", async ({ page }) => {
    await page.goto(WIDE);
    await page.setViewportSize({ width: 1440, height: 900 });
    expect((await box(page, ".band-intro .link")).right).toBeCloseTo((await box(page, ".frame")).right, 1);
    await page.setViewportSize({ width: 390, height: 900 });
    expect((await box(page, ".band-intro .link")).top).toBeGreaterThanOrEqual((await box(page, ".band-intro p")).bottom);
    expect((await box(page, ".band-intro .link")).left).toBe((await box(page, ".page-wide #wide-screen")).left);
  });
});

test("a wide page keeps the opening that overlaps the next strip", async ({ page }) => {
  await page.goto(URL);
  const measure = async () => [(await box(page, ".hero")).height, (await box(page, ".frame")).top - (await box(page, ".hero")).bottom];
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const plain = await measure();
    await page.locator(".site").evaluate((main) => main.classList.add("page-wide"));
    const wide = await measure();
    await page.locator(".site").evaluate((main) => main.classList.remove("page-wide"));
    expect(plain[1], `${width} px`).toBeLessThan(0);
    expect(wide[1], `${width} px`).toBe(plain[1]);
  }
});

test("a screen without a logo to copy still takes the color of the page around", async ({ page }) => {
  await page.goto("/_site/docs/components/site-wide.html");
  await page.evaluate(() => {
    document.querySelector(".brand img").remove();
    document.documentElement.dataset.accent = "cirrus";
  });
  await page.locator(".frame > iframe").scrollIntoViewIfNeeded();
  await expect(page.frameLocator(".frame > iframe").locator("html")).toHaveAttribute("data-accent", "cirrus");
});

test("a live screen follows the visitor, unless it asks for its own theme and color", async ({ page }) => {
  await page.goto("/_site/docs/components/site-wide.html");
  await page.evaluate(() => {
    localStorage.setItem("brume-theme", "light");
    localStorage.setItem("brume-accent", `pileus ${new URL("../../logos/pileus.svg", location.href)}`);
  });
  const screen = async (url) => {
    await page.goto(url);
    await page.locator(".frame > iframe").scrollIntoViewIfNeeded();
    return page.frameLocator(".frame > iframe");
  };
  const free = await screen("/_site/docs/components/site-wide.html");
  await expect(free.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(free.locator("html")).toHaveAttribute("data-accent", "pileus");
  await page.evaluate(() => {
    document.querySelector(".brand img").src = "../../logos/cirrus.svg";
    document.documentElement.dataset.accent = "cirrus";
    document.documentElement.dataset.theme = "dark";
  });
  await expect(free.locator("html")).toHaveAttribute("data-accent", "cirrus");
  await expect(free.locator("html")).toHaveAttribute("data-theme", "dark");
  const held = await screen("/_site/docs/components/site.html");
  await expect(held.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(held.locator("html")).toHaveAttribute("data-accent", "cirrus");
  await expect(held.locator(".brand img").first()).toHaveAttribute("src", /\/logos\/cirrus\.svg$/);
});
