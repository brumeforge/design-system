import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/errors.html";
const summary = (page) => page.locator(".demo").getByRole("group", { name: "L’invitation n’est pas partie" });

test("each link leads to its field, with the label in sight", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 300 });
  await page.goto(CARD);
  for (const [link, field] of [
    ["Complétez l’adresse e-mail", "E-mail"],
    ["Choisissez au moins un groupe", "Bénévoles"],
  ]) {
    await summary(page).getByRole("link", { name: link }).press("Enter");

    await expect(page.locator(".demo").getByLabel(field)).toBeFocused();
    await expect(page.locator(".demo").getByText(field, { exact: true })).toBeInViewport({ ratio: 1 });
  }
});

test("the title looks the same at every level", async ({ page }) => {
  await page.goto(CARD);
  const heights = await summary(page)
    .getByRole("heading")
    .evaluate((title) =>
      ["h1", "h2", "h3", "h4"].map((level) => {
        const other = document.createElement(level);
        other.textContent = title.textContent;
        title.replaceWith(other);
        title = other;
        const { fontSize, fontWeight, marginTop } = getComputedStyle(other);
        return [fontSize, fontWeight, marginTop].join(" ");
      }),
    );
  expect(new Set(heights)).toEqual(new Set(["14px 600 0px"]));
});

test("takes the focus when the server sends the page back", async ({ page }) => {
  await page.route(`**${CARD}`, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace('tabindex="-1" aria-labelledby', 'tabindex="-1" autofocus aria-labelledby');
    await route.fulfill({ response, body });
  });
  await page.goto(CARD);
  await expect(summary(page)).toBeFocused();
});
