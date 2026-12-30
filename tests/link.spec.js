import { expect, test } from "@playwright/test";

const demo = (page, index) => page.locator(".demo").nth(index);

test.use({ colorScheme: "light" });

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/link.html");
});

test("a link in a sentence keeps its colour under the pointer, with a thicker line", async ({ page }) => {
  const link = demo(page, 0).getByRole("link");
  await expect(link).toHaveCSS("text-decoration-line", "underline");
  const colour = await link.evaluate((a) => getComputedStyle(a).color);
  await link.hover();
  await expect(link).toHaveCSS("color", colour);
  await expect(link).toHaveCSS("text-decoration-thickness", "2px");
});

test("a link that stands alone is underlined under the pointer only", async ({ page }) => {
  const link = demo(page, 1).getByRole("link");
  await expect(link).toHaveCSS("text-decoration-line", "none");
  const colour = await link.evaluate((a) => getComputedStyle(a).color);
  await link.hover();
  await expect(link).toHaveCSS("color", colour);
  await expect(link).toHaveCSS("text-decoration-line", "underline");
});

test("an icon in a sentence has the size of the text and never wraps alone", async ({ page }) => {
  const sentence = demo(page, 4).locator("p");
  const icon = sentence.locator(".icon");
  await expect(icon).toHaveCSS("width", "14px");

  const alone = await sentence.evaluate((p) => {
    const word = p.querySelector("a").firstChild;
    const end = word.data.lastIndexOf("manual");
    const range = document.createRange();
    range.setStart(word, end);
    range.setEnd(word, end + 6);
    const widths = [];
    for (let width = 80; width < 400; width += 1) {
      // Laid out afresh: WebKit keeps the former place of the icon for one more step of a live resize.
      p.style.cssText = "display: none";
      p.getBoundingClientRect();
      p.style.cssText = `width: ${width}px`;
      const icon = p.querySelector(".icon").getBoundingClientRect();
      if (icon.top > range.getBoundingClientRect().bottom) widths.push(width);
    }
    return widths;
  });
  expect(alone).toEqual([]);
});
