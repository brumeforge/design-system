import { expect, test } from "@playwright/test";

const plans = (page) => page.locator("table.plans");
const boxes = (locator) => locator.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()));

test.beforeEach(({ page }) => page.goto("/_site/docs/components/plans.html"));

test("keeps the plans side by side at any width", async ({ page }) => {
  for (const width of [320, 390, 760, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const heads = await boxes(plans(page).locator("thead th"));
    expect(new Set(heads.map(({ top }) => top)).size, `${width} px`).toBe(1);
    for (const row of await plans(page).locator("tbody tr").all()) {
      const cells = await boxes(row.locator("td"));
      expect(cells.map(({ left }) => Math.round(left)), `${width} px`).toEqual(heads.map(({ left }) => Math.round(left)));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test("compares two plans or four on a phone too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const change of ["remove", "add"]) {
    await page.reload();
    await plans(page).evaluate((table, change) => {
      for (const { lastElementChild } of table.rows) change === "add" ? lastElementChild.after(lastElementChild.cloneNode(true)) : lastElementChild.remove();
    }, change);
    const heads = await boxes(plans(page).locator("thead th"));
    expect(heads).toHaveLength(change === "add" ? 4 : 2);
    expect(new Set(heads.map(({ top }) => top)).size).toBe(1);
    const { right } = (await boxes(plans(page)))[0];
    expect(Math.abs(heads.at(-1).right - right)).toBeLessThanOrEqual(1);
  }
});

test("is still a table for a screen reader on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.getByRole("table", { name: "The three plans compared" }).getByRole("columnheader", { name: /Team/ })).toBeVisible();
  await expect(plans(page).getByRole("rowheader", { name: "Storage" })).toBeVisible();
});

test("keeps the prices in sight under a header that stays", async ({ page }) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 700 });
    await page.reload();
    await plans(page).locator("tbody").evaluate((body) => {
      for (let i = 0; i < 30; i++) body.append(body.rows[0].cloneNode(true));
    });
    await plans(page).locator("tbody tr").nth(25).scrollIntoViewIfNeeded();
    const price = plans(page).getByText("$29");
    await expect(price).toBeInViewport({ ratio: 1 });
    const shown = await price.evaluate((el) => {
      const { left, top } = el.getBoundingClientRect();
      const bar = document.querySelector(".page-header").getBoundingClientRect();
      return [el.contains(document.elementFromPoint(left + 5, top + 5)), document.querySelector(".page-header").contains(document.elementFromPoint(left + 5, Math.max(bar.bottom - 5, 0))) || bar.bottom <= 0];
    });
    expect(shown, `${width} px`).toEqual([true, true]);
  }
});
