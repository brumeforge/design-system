import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/password.html";
const demo = (page) => page.locator(".demo").first();
const input = (page) => demo(page).getByLabel("Mot de passe", { exact: true });
const show = (page) => demo(page).getByRole("button", { name: "Afficher le mot de passe" });
const hide = (page) => demo(page).getByRole("button", { name: "Masquer le mot de passe" });

test("shows then hides the password, and the button says what it will do", async ({ page }) => {
  await page.goto(CARD);
  await input(page).fill("trois nuages");

  await show(page).press("Enter");
  await expect(input(page)).toHaveAttribute("type", "text");
  await expect(input(page)).toHaveValue("trois nuages");
  await expect(hide(page)).toBeFocused();

  await hide(page).press("Space");
  await expect(input(page)).toHaveAttribute("type", "password");
  await expect(show(page)).toBeFocused();
});

test("works when inserted later, and hides the password before sending it", async ({ page }) => {
  await page.goto(CARD);
  await demo(page).evaluate((element) => {
    element.innerHTML = `<form>${element.innerHTML}</form>`;
    element.addEventListener("submit", (event) => event.preventDefault());
  });
  await input(page).fill("trois nuages");
  await show(page).click();
  await expect(input(page)).toHaveAttribute("type", "text");

  await input(page).press("Enter");

  await expect(input(page)).toHaveAttribute("type", "password");
  await expect(show(page)).toBeVisible();
});

test("draws the focus around the box, and leaves room for a long label", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const box = demo(page).locator(".password");
  await input(page).focus();
  await expect(box).toHaveCSS("outline-style", "solid");
  await show(page).evaluate((button) => {
    button.firstChild.data = "Afficher en toutes lettres";
  });

  const [text, button, frame] = await Promise.all([input(page), box.getByRole("button"), box].map((l) => l.boundingBox()));
  expect(text.x + text.width).toBeLessThanOrEqual(button.x);
  expect(button.x + button.width).toBeLessThanOrEqual(frame.x + frame.width);
});

test("disabled, it looks it and has nothing to show", async ({ page }) => {
  await page.goto(CARD);
  await input(page).evaluate((element) => {
    element.disabled = true;
  });
  await expect(demo(page).locator(".password")).toHaveCSS("border-style", "dashed");
  await expect(show(page)).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("offers no button that would do nothing", async ({ page }) => {
    await page.goto(CARD);
    await expect(input(page)).toBeVisible();
    await expect(demo(page).locator("button")).toBeHidden();
  });
});
