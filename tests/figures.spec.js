import { expect, test } from "@playwright/test";
import { insert } from "./insert.mjs";

const CARD = "/_site/docs/composants/figures.html";

test("a trend goes from the first number to the last", async ({ page }) => {
  await page.goto(CARD);
  const trend = page.locator('[data-trend^="295 "]');
  await expect(trend.locator("svg")).toBeVisible();
  const heights = await trend.locator(".line").evaluate((line) =>
    line.getAttribute("d").slice(1).split("L").map((point) => Number(point.split(" ")[1])),
  );
  // The lowest number is the seventh one, the highest the last one: up is less.
  expect(heights).toHaveLength(12);
  expect(heights.indexOf(Math.max(...heights))).toBe(6);
  expect(heights.indexOf(Math.min(...heights))).toBe(11);
  await expect(trend.locator(".dot")).toHaveAttribute("cy", String(heights[11]));
});

test("short of room, the trend goes and the figure stays", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  await expect(page.locator(".figures [data-trend] > svg").first()).toBeHidden();
  await expect(page.locator(".figures").getByText("1 190 €")).toBeVisible();
  await expect(page.locator(".table [data-trend]").first()).toBeVisible();
});

for (const figure of ["48,253,114", "1 245 853", "12 345 678,90 €"]) {
  test(`a trend never runs into its figure: ${figure}`, async ({ page }) => {
    await page.goto(CARD);
    const block = await insert(
      page,
      `<div class="figures"><div><span>Requêtes</span><strong>${figure}</strong><span data-trend="10 20 15"></span><small>cette semaine</small></div></div>`,
    );
    const seen = new Set();
    for (let width = 150; width <= 360; width += 10) {
      const { text, lines, trend, cell } = await block.evaluate((element, width) => {
        element.style.width = `${width}px`;
        const range = document.createRange();
        range.selectNodeContents(element.querySelector("strong"));
        const box = (part) => part.getBoundingClientRect().toJSON();
        const drawing = element.querySelector("svg");
        return {
          text: box(range),
          lines: range.getClientRects().length,
          trend: drawing.checkVisibility() && box(drawing),
          cell: box(element.querySelector(".figures")),
        };
      }, width);
      seen.add(Boolean(trend));
      expect(text.right).toBeLessThan(cell.right);
      if (!trend) continue;
      expect(lines).toBe(1);
      expect(text.right).toBeLessThan(trend.left);
      expect(trend.right).toBeLessThan(cell.right);
    }
    expect([...seen]).toEqual([false, true]);
  });
}

test("spaces around the numbers are not numbers", async ({ page }) => {
  await page.goto(CARD);
  const block = await insert(page, '<span data-trend=" 10  20\n30 "></span>');
  expect((await block.locator(".line").getAttribute("d")).split("L")).toHaveLength(3);
});
