import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/footer.html";
const SCREEN = "/_site/docs/composants/page-footer.html";
const PHONE = { width: 320, height: 900 };
const WIDE = { width: 1200, height: 700 };

const footer = (page) => page.getByRole("contentinfo");
const box = (locator) => locator.boundingBox();
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const lengthen = (page) =>
  page.evaluate(() => {
    for (let i = 0; i < 80; i++) document.querySelector("main").append(document.createElement("p"), "Ligne");
  });

for (const layout of ["page-top", "page-side"]) {
  for (const viewport of [WIDE, PHONE]) {
    test.describe(`${layout}, ${viewport.width} px`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize(viewport);
        await page.goto(SCREEN);
        await page.evaluate((name) => document.body.classList.replace("page-top", name), layout);
      });

      test("on a short page, it rests at the bottom of the screen", async ({ page }) => {
        const { y, height } = await box(footer(page));
        expect(y + height).toBeCloseTo(viewport.height, 0);
        expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(viewport.height);
      });

      test("on a long page, it comes after the content", async ({ page }) => {
        await lengthen(page);
        await expect(footer(page)).not.toBeInViewport();
        const main = await box(page.getByRole("main"));
        expect((await box(footer(page))).y).toBeGreaterThanOrEqual(main.y + main.height);
      });

      test("its text starts where the content starts", async ({ page }) => {
        const title = await box(page.getByRole("heading", { level: 1 }));
        for (const text of ["Aide", "© 2026 Association Exemple"]) {
          const line = footer(page).locator("p", { hasText: text });
          expect((await box(line)).x).toBeCloseTo(title.x, 0);
        }
      });
    });
  }
}

test("the menu opened on a phone hides it", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(SCREEN);
  await expect(footer(page)).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(footer(page)).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(footer(page)).toBeVisible();
});

for (const viewport of [WIDE, PHONE]) {
  test(`the choice of the theme is written, and opens inside the screen, ${viewport.width} px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(SCREEN);
    const button = footer(page).getByRole("button", { name: "Thème" });
    const word = await box(button.locator("span"));
    expect(word.width).toBeGreaterThan(30);
    await expect(button.locator("span")).toHaveCSS("clip-path", "none");

    await button.click();
    await expect(footer(page).getByRole("group", { name: "Thème" })).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  });
}

test("the button of the cookies looks like the links beside it, and opens its window", async ({ page }) => {
  await page.goto(SCREEN);
  const button = footer(page).getByRole("button", { name: "Gérer les cookies" });
  const link = footer(page).getByRole("link", { name: "Confidentialité" });
  const look = (locator) =>
    locator.evaluate((element) => {
      const { color, fontWeight, textDecorationLine, minHeight, paddingLeft } = getComputedStyle(element);
      return { color, fontWeight, textDecorationLine, minHeight, paddingLeft };
    });
  expect(await look(button)).toEqual(await look(link));

  await link.hover();
  const hovered = await look(link);
  expect(hovered.textDecorationLine).toBe("underline");
  await button.hover();
  expect(await look(button)).toEqual(hovered);

  await button.click();
  await expect(page.getByRole("dialog", { name: "Gérer les cookies" })).toBeVisible();
});

test("the current language stands out", async ({ page }) => {
  await page.goto(CARD);
  const colour = (name) =>
    page.getByRole("list", { name: "Langues" }).getByRole("link", { name }).evaluate((a) => getComputedStyle(a).color);
  expect(await colour("Français")).not.toBe(await colour("English"));
});

test("a link on two lines stays apart from the next one, and the logo beside the name", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(SCREEN);
  const links = footer(page).getByRole("list", { name: "Le projet" }).getByRole("link");
  await links.evaluateAll((all) => all.forEach((a) => a.append(" et ce que nous faisons")));
  const texts = await links.evaluateAll((all) =>
    all.map((a) => {
      const range = document.createRange();
      range.selectNodeContents(a);
      return range.getBoundingClientRect();
    }),
  );
  expect(texts[0].height).toBeGreaterThan(30);
  expect(texts[1].top - texts[0].bottom).toBeGreaterThanOrEqual(10);

  const owner = footer(page).locator("p", { hasText: "Association" });
  await owner.evaluate((p) => p.append(" des outils partagés de Saint-Barthélemy"));
  const logo = await box(owner.locator("img"));
  expect(logo.width).toBe(20);
  expect(logo.y + logo.height / 2).toBeCloseTo((await box(owner)).y + (await box(owner)).height / 2, 0);
});

test("twice longer words fit a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(SCREEN);
  await page.evaluate(() => {
    for (const text of document.querySelectorAll(".page-footer :is(a, nav p)")) {
      text.textContent = (text.textContent + text.textContent).replaceAll(" ", "");
    }
  });
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  const right = await footer(page).locator("nav a").evaluateAll((all) =>
    all.map((a) => a.getBoundingClientRect().right - a.closest("nav > div").getBoundingClientRect().right),
  );
  expect(Math.max(...right)).toBeLessThanOrEqual(0.5);
});

for (const colorScheme of ["light", "dark"]) {
  for (const viewport of [WIDE, PHONE]) {
    test(`has no defect that axe can find, ${colorScheme}, ${viewport.width} px`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(viewport);
      await page.goto(SCREEN);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page })
        .options({ rules: { "target-size": { enabled: true } } })
        .analyze();
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    });
  }
}
