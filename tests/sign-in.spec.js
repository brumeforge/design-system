import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const url = (name) => `/_site/docs/components/${name}.html`;
const art = (page) => page.locator(".page-art");

for (const name of ["sign-in-form", "sign-in-code"]) {
  test.describe(name, () => {
    for (const colorScheme of ["light", "dark"]) {
      test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(url(name));
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      });
    }

    test("cuts the disc at the edge of the screen, under a strict security policy", async ({ page }) => {
      await page.addInitScript(() => {
        window.violations = [];
        document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
      });
      for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [899, 700], [900, 700], [1440, 900], [2560, 1300]]) {
        await page.setViewportSize({ width, height });
        await page.goto(url(name));
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width} px`).toBeLessThanOrEqual(width);
        await expect(art(page).locator("svg"), `${width} px`).toBeInViewport({ ratio: 1 });
      }
      expect(await page.evaluate(() => window.violations)).toEqual([]);
    });

    test("never covers the form with the drawing", async ({ page }) => {
      for (const [width, height] of [[320, 568], [390, 844], [620, 900], [768, 1024], [900, 700], [1440, 900]]) {
        await page.setViewportSize({ width, height });
        await page.goto(url(name));
        const drawing = await art(page).locator("svg").boundingBox();
        for (const part of [page.locator("h1"), page.locator("form").first(), page.locator(".brand")]) {
          const { x, y, width: w, height: h } = await part.boundingBox();
          const apart = x + w <= drawing.x || drawing.x + drawing.width <= x || y >= drawing.y + drawing.height || y + h <= drawing.y;
          expect(apart, `${await part.evaluate((el) => el.tagName)} at ${width} px`).toBe(true);
        }
      }
    });

    test("leaves the drawing out on a phone held sideways", async ({ page }) => {
      await page.setViewportSize({ width: 844, height: 390 });
      await page.goto(url(name));
      await expect(art(page)).toBeHidden();
      await expect(page.locator(".input").first()).toBeInViewport({ ratio: 1 });
    });
  });
}

test("goes from the email to the password, then to what helps", async ({ page }) => {
  await page.goto(url("sign-in-form"));
  await page.getByLabel("Email").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Show the password" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Forgot your password?" })).toBeFocused();
});

test("shows the first field without scrolling on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(url("sign-in-form"));
  await expect(page.getByLabel("Password", { exact: true })).toBeInViewport({ ratio: 1 });
});

test("keeps a long name beside the drawing", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(url("sign-in-form"));
  await page.locator(".brand").evaluate((brand) => brand.lastChild.replaceWith("Wohnungsbaugenossenschaftsverwaltung"));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("takes the logo of the main color chosen", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("brume-accent", `pileus ${new URL("/logos/pileus.svg", location.href)}`));
  await page.goto(url("sign-in-form"));
  await expect(page.locator(".page-art image")).toHaveAttribute("href", /pileus\.svg$/);
});
