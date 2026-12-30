import { expect, test } from "@playwright/test";

const WIDE = { width: 1100, height: 700 };
const PHONE = { width: 320, height: 700 };
const look = (locator) =>
  locator.evaluate((element) => {
    const { color, fontWeight } = getComputedStyle(element);
    return { color, weight: Number(fontWeight) };
  });

// White is the only readable colour on the main colour of an app: there, the weight and the missing icon tell them apart.
for (const [colorScheme, viewport, colored] of [
  ["light", WIDE, false],
  ["dark", WIDE, true],
  ["light", PHONE, true],
  ["dark", PHONE, true],
]) {
  test(`a title of the menu does not look like an entry in the ${colorScheme} theme, ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ colorScheme });
    await page.goto("/_site/docs/components/page-side.html");
    if (viewport === PHONE) await page.getByRole("button", { name: "Menu" }).click();

    const [title, entry] = [page.getByText("System", { exact: true }), page.getByRole("link", { name: "Settings" })];
    expect((await look(title)).weight).toBeGreaterThan((await look(entry)).weight);
    await expect(title.locator(".icon")).toHaveCount(0);
    await expect(entry.locator(".icon")).toBeVisible();
    if (colored) expect((await look(title)).color).not.toBe((await look(entry)).color);
  });
}
