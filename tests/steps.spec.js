import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PHONE = { width: 320, height: 640 };
const WIDE = { width: 1200, height: 700 };

const steps = (page) => page.getByRole("navigation", { name: "Étape 3 sur 4" });
const step = (page, number) => steps(page).getByRole("listitem").nth(number - 1);
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const menuOnTheLeft = (page) => page.evaluate(() => document.body.classList.replace("page-top", "page-side"));
const lines = (page) =>
  steps(page).getByRole("listitem").evaluateAll((all) => all.map((li) => getComputedStyle(li).borderTopColor));

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(WIDE);
  await page.goto("/_site/docs/composants/steps-page.html");
});

test("the steps stand beside the form under a top menu, above it next to a menu on the left", async ({ page }) => {
  const form = page.locator("form");
  const beside = await steps(page).boundingBox();
  expect((await form.boundingBox()).x).toBeGreaterThanOrEqual(beside.x + beside.width);
  expect((await step(page, 2).boundingBox()).y).toBeGreaterThan((await step(page, 1).boundingBox()).y);

  await menuOnTheLeft(page);
  const above = await steps(page).boundingBox();
  expect((await form.boundingBox()).y).toBeGreaterThanOrEqual(above.y + above.height);
  expect((await step(page, 2).boundingBox()).y).toBe((await step(page, 1).boundingBox()).y);
});

test("aria-current alone tells what is done, current and to come", async ({ page }) => {
  await menuOnTheLeft(page);
  const [done, alsoDone, current, next] = await lines(page);
  expect(alsoDone).toBe(done);
  expect(new Set([done, current, next]).size).toBe(3);

  await steps(page).evaluate((nav) => {
    nav.querySelector("[aria-current]").removeAttribute("aria-current");
    nav.querySelector("li").setAttribute("aria-current", "step");
  });
  expect(await lines(page)).toEqual([current, next, next, next]);
});

test("the current step stands out in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  // In a column: a frame around the current step only.
  const [first, , current, next] = await lines(page);
  expect(next).toBe(first);
  expect(current).not.toBe(first);

  // In a row: another colour, and a dotted line for what is to come.
  await menuOnTheLeft(page);
  const [done, , marked] = await lines(page);
  expect(marked).not.toBe(done);
  await expect(step(page, 1)).toHaveCSS("border-top-style", "solid");
  await expect(step(page, 4)).toHaveCSS("border-top-style", "dotted");
});

test.describe("on a phone, without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the names leave the screen, not the screen reader, and the keyboard brings a link back", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await expect(steps(page).getByText("Étape 3 sur 4")).toBeInViewport({ ratio: 1 });
    await expect(steps(page).getByRole("listitem")).toHaveText([/Application/, /Adresses de retour/, "Groupes", "Essai"]);

    const link = steps(page).getByRole("link", { name: "Terminée : Adresses de retour" });
    await expect(link).not.toHaveCSS("clip-path", "none");
    await link.focus();
    await expect(link).toHaveCSS("clip-path", "none");
    await expect(link).toBeInViewport({ ratio: 1 });
    const box = await link.boundingBox();
    expect(box.width).toBeGreaterThan(100);
  });
});

test("a focused step is not covered by the form, and long names stay on the screen", async ({ page }) => {
  await page.setViewportSize(PHONE);
  const link = steps(page).getByRole("link").nth(1);
  await link.evaluate((a) => a.lastElementChild.append(" et personnes responsables de l’accueil"));
  await link.focus();
  const onTop = await link.evaluate((a) => {
    const { x, y, width, height } = a.getBoundingClientRect();
    return a.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  });
  expect(onTop).toBe(true);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});

for (const layout of ["page-top", "page-side"]) {
  for (const colorScheme of ["light", "dark"]) {
    for (const width of [320, 761, 900, 1200]) {
      test(`has no defect that axe can find, ${layout}, ${colorScheme}, ${width} px`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 700 });
        if (layout === "page-side") await menuOnTheLeft(page);
        expect(await overflow(page)).toBeLessThanOrEqual(0);
        const { violations } = await new AxeBuilder({ page })
          .options({ rules: { "target-size": { enabled: true } } })
          .analyze();
        expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      });
    }
  }
}
