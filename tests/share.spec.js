import { expect, test } from "@playwright/test";
import { insert } from "./insert.mjs";

test("the strip has the order, the colours and the proportions of the table", async ({ page }) => {
  await page.goto("/_site/docs/components/share.html");
  await expect(page.locator(".share-bar")).toHaveCount(1);
  const { parts, rows } = await page.locator(".demo").evaluate((demo) => ({
    parts: [...demo.querySelectorAll(".share-bar > i")].map((part) => ({
      width: part.getBoundingClientRect().width,
      color: getComputedStyle(part).backgroundColor,
    })),
    rows: [...demo.querySelectorAll("tr")].map((row) => ({
      value: Number(row.querySelector("[data-value]").dataset.value),
      color: getComputedStyle(row.querySelector("th"), "::before").backgroundColor,
    })),
  }));
  expect(parts.map(({ color }) => color)).toEqual(rows.map(({ color }) => color));
  expect(new Set(parts.map(({ color }) => color)).size).toBe(5);
  const width = parts.reduce((sum, part) => sum + part.width, 0);
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  parts.forEach((part, i) => expect(Math.abs(part.width / width - rows[i].value / total)).toBeLessThan(0.01));
});

test("a name stays beside its colour in a narrow column", async ({ page }) => {
  await page.goto("/_site/docs/components/share.html");
  await page.locator(".demo").evaluate((demo) => (demo.style.width = "240px"));
  const heights = await page.locator(".share tr").evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().height));
  expect(new Set(heights).size).toBe(1);
});

test("a share without rows does not stop the others", async ({ page }) => {
  await page.goto("/_site/docs/components/figures.html");
  const block = await insert(page, '<table class="share"><caption>Nothing</caption></table><span data-trend="1 2"></span>');
  await expect(block.locator("[data-trend] svg")).toHaveCount(1);
});
