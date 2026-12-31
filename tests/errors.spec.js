import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/errors.html";
const summary = (page) => page.locator(".demo").getByRole("group", { name: "The invitation was not sent" });

test("each link leads to its field, with the label in sight", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 300 });
  await page.goto(CARD);
  for (const [link, field] of [
    ["Complete the email address", "Email address"],
    ["Choose at least one group", "Volunteers"],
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

test("in the section of a long form, the summary is as wide as the fields", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(CARD);
  // The column of the site is too narrow to tell them apart.
  await page.locator("main").evaluate((main) => (main.style.maxWidth = "none"));
  // Settings: each section has a form of its own.
  await page.locator(".demo .form").first().evaluate((form) => {
    const settings = document.createElement("div");
    settings.className = "form";
    settings.innerHTML = '<section class="form-section"><header><h2>Invitations</h2></header></section>';
    form.replaceWith(settings);
    settings.firstChild.append(form);
  });
  const width = async (locator) => (await locator.boundingBox()).width;
  expect(await width(summary(page))).toBe(await width(page.locator(".demo .fields").first()));
});

test("is as wide as the fields of a form without sections", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 800 });
  await page.goto("/_site/docs/components/errors.html");
  const widths = await page.locator(".demo .form").first().evaluate((form) => {
    form.closest(".demo").replaceChildren(form);
    form.style.width = "1000px";
    return [".errors", ".fields"].map((part) => form.querySelector(part).offsetWidth);
  });
  expect(widths).toEqual([480, 480]);
});
