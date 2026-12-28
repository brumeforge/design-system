import { expect, test } from "@playwright/test";

test("takes a whole pasted code, spaces included, and shows all of it", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/_site/docs/composants/code.html");
  const code = page.locator(".demo").first().getByRole("textbox", { name: "Code à 6 chiffres" });
  await code.focus();
  await page.keyboard.insertText("204 815");

  await expect(code).toHaveValue("204 815");
  await expect(code).toHaveCSS("font-family", /JetBrains Mono/);
  expect(await code.evaluate((input) => input.scrollWidth - input.clientWidth)).toBeLessThanOrEqual(0);
});
