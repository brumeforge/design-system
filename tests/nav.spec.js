import { expect, test } from "@playwright/test";

const WIDE = { width: 1100, height: 700 };
const look = (locator) =>
  locator.evaluate((element) => {
    const { color, fontWeight } = getComputedStyle(element);
    return { color, weight: Number(fontWeight) };
  });

for (const colorScheme of ["light", "dark"]) {
  test(`a title of the menu does not look like an entry in the ${colorScheme} theme`, async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.emulateMedia({ colorScheme });
    await page.goto("/_site/docs/composants/page-side.html");

    const title = await look(page.getByText("Système", { exact: true }));
    const entry = await look(page.getByRole("link", { name: "Réglages" }));
    expect(title.color).not.toBe(entry.color);
    expect(title.weight).toBeGreaterThan(entry.weight);
  });
}
