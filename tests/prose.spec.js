import { expect, test } from "@playwright/test";

const demo = (page, index) => page.locator(".demo").nth(index);

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/prose.html");
});

test("gives lists back the marks that the base removes", async ({ page }) => {
  await expect(demo(page, 0).locator("ul").first()).toHaveCSS("list-style-type", "disc");
  await expect(demo(page, 0).locator("ol")).toHaveCSS("list-style-type", "decimal");
  await expect(demo(page, 1).getByRole("listitem").first()).toHaveCSS("list-style-type", "none");
});

test("starts and ends flush with its container", async ({ page }) => {
  // Measured from the padding of the example: a margin would pass through the block itself.
  const gaps = await demo(page, 0).evaluate((container) => {
    const { top, bottom } = container.getBoundingClientRect();
    const prose = container.querySelector(".prose");
    return [
      prose.firstElementChild.getBoundingClientRect().top - top,
      bottom - prose.lastElementChild.getBoundingClientRect().bottom,
    ].map(Math.round);
  });
  // 20 px of padding and the outline.
  expect(gaps).toEqual([21, 21]);
});

test("a wide table scrolls by itself, even with a hidden text at its far end", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const table = demo(page, 2).locator("table");
  await table.locator("td").last().evaluate((cell) => {
    cell.innerHTML += '<span class="visually-hidden"> (nouvel onglet)</span>';
  });
  expect(await table.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("keeps the alignment that Markdown asks for", async ({ page }) => {
  const heads = demo(page, 2).locator("th");
  await expect(heads.first()).toHaveCSS("text-align", "start");
  await expect(heads.last()).toHaveCSS("text-align", /right$/);
});

test("fades the side that continues, until its end", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  test.skip(!(await page.evaluate(() => CSS.supports("animation-timeline: scroll()"))), "no scroll timeline");
  const table = demo(page, 2).locator("table");
  await expect(table).toHaveCSS("mask-image", /gradient/);
  await table.evaluate((element) => element.scrollTo(element.scrollWidth, 0));
  await expect(table).toHaveCSS("mask-image", "none");
  await table.evaluate((element) => element.scrollTo(0, 0));
  await expect(table).toHaveCSS("mask-image", /gradient/);
  // The mask would also hide the outline of the focus.
  await page.keyboard.press("Tab");
  await table.focus();
  await expect(table).toHaveCSS("mask-image", "none");
});

test("draws italics with the font, not with a slant", async ({ page }) => {
  const italics = () =>
    page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].filter((f) => f.style === "italic" && f.status === "loaded").length;
    });
  expect(await italics()).toBe(1);
  await page.goto("/_site/docs/composants/segmented.html");
  expect(await italics()).toBe(0);
});
