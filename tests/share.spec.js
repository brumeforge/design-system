import { expect, test } from "@playwright/test";

test("the strip has the order, the colours and the proportions of the table", async ({ page }) => {
  await page.goto("/_site/docs/composants/share.html");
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
