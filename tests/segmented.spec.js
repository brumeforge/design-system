import { expect, test } from "@playwright/test";

// The radio buttons are transparent: their label has to show both the choice and the focus.
const period = (page) => page.locator(".demo").getByRole("group", { name: "Période" });

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/segmented.html");
  await period(page).getByRole("radio", { name: "24 heures" }).focus();
});

test("shows the choice while the arrow keys move", async ({ page }) => {
  const [first, second] = await period(page).locator("label").all();
  const pill = await first.evaluate((label) => getComputedStyle(label).backgroundColor);
  await expect(second).not.toHaveCSS("background-color", pill);

  await page.keyboard.press("ArrowRight");

  await expect(period(page).getByRole("radio", { name: "7 jours" })).toBeChecked();
  await expect(second).toHaveCSS("background-color", pill);
  await expect(first).not.toHaveCSS("background-color", pill);
});

test("shows the focus while the arrow keys move", async ({ page, browserName }) => {
  test.fail(browserName === "webkit", "WebKit drops :focus-visible after an arrow key, see the inventory");
  const [first, second] = await period(page).locator("label").all();
  await expect(first).toHaveCSS("outline-style", "solid");

  await page.keyboard.press("ArrowRight");

  await expect(second).toHaveCSS("outline-style", "solid", { timeout: 1000 });
  await expect(first).toHaveCSS("outline-style", "none");
});
