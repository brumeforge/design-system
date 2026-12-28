import { expect, test } from "@playwright/test";

test("a long text wraps between two lines that stay visible", async ({ page }) => {
  await page.goto("/_site/docs/composants/separator.html");
  const separator = page.locator(".demo .separator").last();
  const measure = () =>
    separator.evaluate((element) => ({
      lines: ["::before", "::after"].map((side) => {
        const { borderTopStyle, width } = getComputedStyle(element, side);
        return borderTopStyle === "solid" ? Number.parseFloat(width) : 0;
      }),
      overflow: element.scrollWidth - element.clientWidth,
    }));
  const wide = await measure();
  expect(wide.lines[0]).toBeGreaterThan(24);
  expect(wide.lines[0]).toBeCloseTo(wide.lines[1], 0);

  await separator.evaluate((element) => {
    const box = document.createElement("div");
    box.style.width = "160px";
    element.replaceWith(box);
    box.append(element);
    element.textContent = "ou, si vous n’avez pas encore de compte";
  });

  const narrow = await measure();
  expect(narrow.lines).toEqual([24, 24]);
  expect(narrow.overflow).toBe(0);
});
