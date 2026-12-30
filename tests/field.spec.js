import { expect, test } from "@playwright/test";

const demo = (page) => page.locator(".demo");

test.beforeEach(({ page }) => page.goto("/_site/docs/components/field.html"));

test("an error leaves once the entry is right, not before", async ({ page }) => {
  const email = demo(page).getByRole("textbox", { name: "Email address" });
  const error = demo(page).getByText("Complete the email address");
  await expect(email).toHaveAccessibleDescription(/^Complete the email address/);

  await email.fill("camille@");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(error).toBeVisible();

  await email.fill("camille@example.org");
  await expect(email).not.toHaveAttribute("aria-invalid");
  await expect(email).toHaveAccessibleDescription("");
  await expect(error).toHaveCount(0);
});

test("an error inserted later leaves too", async ({ page }) => {
  await demo(page)
    .first()
    .evaluate((element) => {
      element.innerHTML = `<div class="field"><label for="late">City</label>
        <input class="input" id="late" required aria-invalid="true" aria-describedby="late-error">
        <p class="error" id="late-error">Enter the city</p></div>`;
    });

  await page.getByLabel("City").fill("Brest");

  await expect(page.getByText("Enter the city")).toHaveCount(0);
});

test("an optional group says it like an optional field", async ({ page }) => {
  const optional = demo(page).getByText("(optional)");
  const color = await optional.evaluate((element) => getComputedStyle(element).color);
  await optional.evaluate((element) => {
    const group = document.createElement("fieldset");
    group.className = "field";
    group.innerHTML = `<legend>Groups ${element.outerHTML}</legend>`;
    element.closest(".field").replaceWith(group);
  });
  await expect(optional).toHaveCSS("color", color);
  await expect(optional).toHaveCSS("font-weight", "400");
});

test("a wrong field stands out in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  await expect(demo(page).getByRole("textbox", { name: "Email address" })).toHaveCSS("outline-width", "2px");
  await expect(demo(page).getByRole("textbox", { name: "Display name" })).toHaveCSS("outline-style", "none");
});
