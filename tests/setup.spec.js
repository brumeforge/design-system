import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const URL = "/_site/docs/components/setup-team.html";
const box = (page, selector) => page.locator(selector).evaluate((el) => el.getBoundingClientRect().toJSON());

for (const colorScheme of ["light", "dark"]) {
  test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(URL);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}

test("fits every screen, under a strict security policy", async ({ page }) => {
  await page.addInitScript(() => {
    window.violations = [];
    document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
  });
  await page.goto(URL);
  for (const width of [320, 390, 768, 899, 900, 1440, 2560]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width} px`).toBeLessThanOrEqual(width);
  }
  expect(await page.evaluate(() => window.violations)).toEqual([]);
});

test("puts the sheet beside the form, then last on a phone", async ({ page }) => {
  await page.goto(URL);
  await page.setViewportSize({ width: 1280, height: 900 });
  expect((await box(page, ".so-far")).left).toBeGreaterThan((await box(page, "main")).right);
  await page.setViewportSize({ width: 390, height: 844 });
  const footer = await box(page, "body > footer");
  expect(footer.top).toBeGreaterThanOrEqual((await box(page, "main")).bottom);
  expect((await box(page, ".so-far")).top).toBeGreaterThan(footer.bottom);
});

test("keeps the sheet in sight beside a long step", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(URL);
  await page.locator(".field").evaluate((field) => {
    for (let i = 0; i < 20; i++) field.after(document.createElement("textarea"));
  });
  await page.getByRole("button", { name: "Skip for now" }).scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await expect(page.locator(".so-far")).toBeInViewport({ ratio: 1 });
});

test("shows the whole sheet, however many people it lists", async ({ page }) => {
  for (const [width, height] of [[1280, 720], [1280, 600], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto(URL);
    await page.locator(".so-far li").evaluate((person) => {
      for (let i = 0; i < 12; i++) person.after(person.cloneNode(true));
    });
    for (const part of [page.locator(".so-far h2"), page.locator(".so-far dd").last()]) {
      await part.scrollIntoViewIfNeeded();
      await expect(part, `${width} × ${height}`).toBeInViewport({ ratio: 1 });
    }
  }
});

test("keeps the initials readable in forced colors", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto(URL);
  const [ink, ground] = await page.locator(".so-far .avatar").evaluate((el) => [getComputedStyle(el).color, getComputedStyle(el).backgroundColor]);
  expect(ink).not.toBe(ground);
});

test("takes the logo of the main color chosen", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("brume-accent", `pileus ${new window.URL("/logos/pileus.svg", location.href)}`));
  await page.goto(URL);
  await expect(page.locator(".so-far > header > img")).toHaveAttribute("src", /pileus\.svg$/);
});

test("sends what was entered when one leaves", async ({ page }) => {
  await page.goto(URL);
  await page.getByLabel("Email address").fill("theo");
  const sent = page.waitForRequest((request) => request.isNavigationRequest());
  await page.getByRole("button", { name: "Finish later" }).click();
  expect((await sent).postData() ?? (await sent).url()).toMatch(/email=theo&to=later/);
});
