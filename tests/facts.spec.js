import { expect, test } from "@playwright/test";

const boxes = async (page) => {
  const fact = page.locator(".demo .facts > div").nth(2);
  return [await fact.locator("dt").boundingBox(), await fact.locator("dd").boundingBox()];
};

test("puts the value beside its name, then under it when narrow", async ({ page }) => {
  await page.goto("/_site/docs/composants/facts.html");
  const [name, value] = await boxes(page);
  expect(value.x).toBeGreaterThan(name.x + name.width);

  await page.setViewportSize({ width: 320, height: 640 });
  const [narrowName, narrowValue] = await boxes(page);
  expect(narrowValue.x).toBe(narrowName.x);
  expect(narrowValue.y).toBeGreaterThanOrEqual(narrowName.y + narrowName.height);
});
