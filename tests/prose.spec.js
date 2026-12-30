import { expect, test } from "@playwright/test";

const demo = (page, index) => page.locator(".demo").nth(index);

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/components/prose.html");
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
  // The padding of the example.
  expect(gaps).toEqual([24, 24]);
});

test("a title stays close to its text, and an item to what it holds, with or without code", async ({ page }) => {
  const code = '<div class="snippet"><pre><code>rsync</code></pre></div>';
  const margins = await demo(page, 0).evaluate((element, code) => {
    element.innerHTML = `<div class="prose">
      <h2>Title</h2><p id="text">Text</p><h2>Title</h2>${code}
      <ul id="list"><li>One<ul id="nested"><li>Two</li><li id="next">Three</li></ul></li><li>Four${code}</li></ul>
    </div>`;
    // In parts of the size of their own text, as the rules are written.
    return Object.fromEntries(
      ["#text", "h2 + .snippet", "#list", "#nested", "#next", "li > .snippet"].map((selector) => {
        const { fontSize, marginTop } = getComputedStyle(element.querySelector(selector));
        return [selector, parseFloat(marginTop) / parseFloat(fontSize)];
      }),
    );
  }, code);
  expect(margins).toEqual({
    "#text": 0.5,
    "h2 + .snippet": 0.5,
    "#list": 1,
    "#nested": 0.375,
    "#next": 0.375,
    "li > .snippet": 0.375,
  });
});

test("a wide table scrolls by itself, even with a hidden text at its far end", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const table = demo(page, 2).locator("table");
  await table.locator("td").last().evaluate((cell) => {
    cell.innerHTML += '<span class="visually-hidden"> (new tab)</span>';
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
  await page.goto("/_site/docs/components/segmented.html");
  expect(await italics()).toBe(0);
});
