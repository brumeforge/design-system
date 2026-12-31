import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["error-missing", "error-locked", "error-account", "error-broken", "error-waiting"];
const url = (name) => `/_site/docs/components/${name}.html`;
const drawing = (page) => page.locator(".error-drawing");

// Whether the drawing shows anything: the same place, with it and without it.
async function isDrawn(page) {
  const { x, y, width, height } = await drawing(page).boundingBox();
  const clip = { x, y, width, height };
  const before = await page.screenshot({ clip, fullPage: true });
  await drawing(page).evaluate((svg) => svg.replaceChildren());
  return !before.equals(await page.screenshot({ clip, fullPage: true }));
}

for (const name of PAGES) {
  test.describe(name, () => {
    for (const colorScheme of ["light", "dark"]) {
      test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(url(name));
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      });
    }

    test("shows its drawing, under a strict security policy", async ({ page }) => {
      await page.addInitScript(() => {
        window.violations = [];
        document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
      });
      await page.goto(url(name));
      // Before the screenshots: in WebKit, Playwright adds a style of its own to take them.
      expect(await page.evaluate(() => window.violations)).toEqual([]);
      expect(await isDrawn(page)).toBe(true);
    });

    test("fits a 320 px wide screen, the drawing above the title", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 480 });
      await page.goto(url(name));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      const title = await page.getByRole("heading", { level: 1 }).boundingBox();
      const { y, height } = await drawing(page).boundingBox();
      expect(y + height).toBeLessThanOrEqual(title.y);
      await page.locator(".btn").last().scrollIntoViewIfNeeded();
      await expect(page.locator(".btn").last()).toBeInViewport({ ratio: 1 });
    });

    // The smallest phones, and what the bars of the browser leave of a common one.
    for (const [width, height] of [[844, 340], [667, 331], [568, 320]]) {
      test(`shows its buttons without scrolling on a phone held sideways, ${width} × ${height}`, async ({ page }) => {
        await page.setViewportSize({ width, height });
        await page.goto(url(name));
        for (const button of await page.locator(".btn").all()) await expect(button).toBeInViewport({ ratio: 1 });
        await expect(drawing(page)).toBeInViewport({ ratio: 1 });
        const text = await page.locator("main > div").boundingBox();
        expect(text.x + text.width).toBeLessThanOrEqual((await drawing(page).boundingBox()).x);
      });
    }
  });
}

test.describe("the page of an application that is down, without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("asks for the same address again", async ({ page }) => {
    await page.goto(`${url("error-broken")}?page=3`);
    const again = page.waitForRequest((request) => request.isNavigationRequest());
    await page.getByRole("link", { name: "Try again" }).click();
    expect(new URL((await again).url()).search).toBe("?page=3");
  });
});

test("without its stylesheet, the page keeps its text and its link, and the drawing leaves no black shape", async ({ page }) => {
  await page.route(/brume\.min\.css/, (route) => route.abort());
  await page.goto(url("error-broken"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Try again" })).toBeVisible();
  expect(await isDrawn(page)).toBe(false);
});
