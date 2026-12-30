import { expect, test } from "@playwright/test";

const setting = (page, name) => page.locator(".demo").getByRole("switch", { name });
const thumb = (locator) => locator.evaluate((input) => getComputedStyle(input, "::before").transform);
const fill = (locator) => locator.evaluate((input) => getComputedStyle(input).backgroundColor);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/_site/docs/composants/switch.html");
});

test("the thumb follows the state", async ({ page }) => {
  const [on, off] = [setting(page, /^Sign-in/), setting(page, /^Weekly summary/)];
  await expect(on).toBeChecked();
  await expect(off).not.toBeChecked();
  const [right, left] = [await thumb(on), await thumb(off)];
  expect(right).not.toBe(left);

  await off.press("Space");

  await expect(off).toBeChecked();
  expect(await thumb(off)).toBe(right);
  expect(await fill(off)).toBe(await fill(on));
});

test("the state is printed even without backgrounds", async ({ page }) => {
  await expect(setting(page, /^Sign-in/)).toHaveCSS("print-color-adjust", "exact");
});

test("on and off differ in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  expect(await fill(setting(page, /^Sign-in/))).not.toBe(await fill(setting(page, /^Weekly summary/)));
});
