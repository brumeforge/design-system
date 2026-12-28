import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/text.html");
});

test("small text is never under 13 px", async ({ page }) => {
  await expect(page.locator(".demo small")).toHaveCSS("font-size", "13px");
});

test("titles of every level come without a margin", async ({ page }) => {
  const margins = await page.locator(".demo").first().evaluate((demo) => {
    demo.innerHTML = "<h1>1</h1><h2>2</h2><h3>3</h3><h4>4</h4><h5>5</h5><h6>6</h6>";
    return [...demo.children].map((title) => getComputedStyle(title).margin);
  });
  expect(new Set(margins)).toEqual(new Set(["0px"]));
});

test("a long line of code scrolls inside its block, with the keyboard too", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const block = page.locator(".demo pre");
  if (await page.evaluate(() => CSS.supports("animation-timeline: scroll()"))) {
    await expect(block).toHaveCSS("mask-image", /gradient/);
  }
  await block.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => block.evaluate((pre) => pre.scrollLeft)).toBeGreaterThan(0);
});
