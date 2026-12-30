import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/badge.html");
});

for (const name of ["badge", "tag"]) {
  test(`a long ${name} wraps instead of leaving its container`, async ({ page }) => {
    const label = page.locator(`.demo .${name}`).first();
    const oneLine = (await label.boundingBox()).height;
    await label.evaluate((element) => {
      element.textContent = "Waiting for the confirmation of the email address";
      element.parentElement.style.cssText = "display: flex; width: 160px";
    });
    const { width, height } = await label.boundingBox();
    expect(width).toBeLessThanOrEqual(160);
    expect(height).toBeGreaterThan(oneLine);
  });
}

test("rows of badges never touch", async ({ page }) => {
  const badges = page.locator(".demo").nth(1).locator(".badge");
  await page.locator(".demo").nth(1).evaluate((demo) => {
    demo.style.width = "160px";
  });
  const [first, second] = [await badges.first().boundingBox(), await badges.nth(1).boundingBox()];
  expect(second.y).toBeGreaterThan(first.y);
  expect(second.y - first.y - first.height).toBeGreaterThanOrEqual(2);
});
