import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.goto("/_site/docs/components/split.html"));

const parts = (page, name) => page.locator(".split").filter({ has: page.getByRole("heading", { name }) }).locator("> *");
const boxes = (locator) => locator.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()));

test("puts the side beside the main column, then under it on a narrow screen", async ({ page }) => {
  for (const name of ["Left to set up", "Details"]) {
    await page.setViewportSize({ width: 1280, height: 800 });
    let [main, side] = await boxes(parts(page, name));
    expect(side.left).toBeGreaterThan(main.right);
    expect(side.top).toBe(main.top);
    await page.setViewportSize({ width: 900, height: 800 });
    [main, side] = await boxes(parts(page, name));
    expect(side.left).toBe(main.left);
    expect(side.top).toBeGreaterThan(main.bottom);
  }
});

test("keeps the side beside both parts of the main column, then between them", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  let [first, side, last] = await boxes(parts(page, "To review"));
  expect(last.left).toBe(first.left);
  expect(side.left).toBeGreaterThan(last.right);
  expect(last.top - first.bottom).toBeLessThan(60);
  await page.setViewportSize({ width: 390, height: 800 });
  [first, side, last] = await boxes(parts(page, "To review"));
  expect(first.bottom).toBeLessThan(side.top);
  expect(side.bottom).toBeLessThan(last.top);
});

test("leaves no hole in the main column when the side is the tallest", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await parts(page, "To review").nth(1).evaluate((side) => {
    for (let i = 0; i < 12; i++) side.append(side.lastElementChild.cloneNode(true));
  });
  const [first, , last] = await boxes(parts(page, "To review"));
  expect(last.top - first.bottom).toBeLessThan(60);
});
