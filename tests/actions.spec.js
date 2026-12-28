import { expect, test } from "@playwright/test";

const right = (locator) => locator.evaluate((element) => element.getBoundingClientRect().right);

test("the buttons fill the line on a phone only", async ({ page }) => {
  await page.goto("/_site/docs/composants/actions.html");
  const group = page.locator(".demo .actions").nth(1);
  const last = group.getByRole("button", { name: "Régler l’affichage" });
  const { width, height } = await last.boundingBox();
  expect(width).toBe(height);
  expect(await right(last)).toBeLessThan(await right(group));

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await right(last)).toBeCloseTo(await right(group), 0);
    const phone = await last.boundingBox();
    expect(phone.width).toBe(phone.height);
  }
});
