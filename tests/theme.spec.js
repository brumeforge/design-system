import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PHONE = { width: 320, height: 640 };
const TOP = "/_site/docs/components/page-top.html";
const SIDE = "/_site/docs/components/page-side.html";

const button = (page) => page.getByRole("button", { name: "Theme" });
const option = (page, name) => page.getByRole("radio", { name });
const account = (page) => page.getByRole("link", { name: "Camille Roussel" });
const theme = (page) => page.evaluate(() => document.documentElement.dataset.theme);
const icon = (page) => button(page).locator(".icon:visible use").getAttribute("href");

test("the keyboard opens the panel, changes the theme at once, and Escape gives the focus back", async ({ page }) => {
  await page.goto(TOP);
  expect(await icon(page)).toContain("#device-desktop");

  await button(page).press("Enter");
  await page.keyboard.press("Tab");
  await expect(option(page, "Auto")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");

  await expect(option(page, "Dark")).toBeFocused();
  expect(await theme(page)).toBe("dark");
  expect(await icon(page)).toContain("#moon");

  await page.keyboard.press("Escape");
  await expect(option(page, "Dark")).toBeHidden();
  await expect(button(page)).toBeFocused();
});

// Safari can darken the light pages by itself: "light" alone does not prevent it, "only" does.
test("the light theme that a person chose is not left to the browser", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto(TOP);
  await button(page).click();
  await option(page, "Light").click();
  const scheme = await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  expect(scheme.split(" ").sort()).toEqual(["light", "only"]);
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(250, 251, 252)");
});

test("a press changes the theme and leaves the panel open", async ({ page }) => {
  await page.goto(TOP);
  await button(page).click();
  await option(page, "Dark").click();
  expect(await theme(page)).toBe("dark");
  await option(page, "Light").click();
  expect(await theme(page)).toBe("light");
});

test("the arrow keys keep the focus in sight", async ({ page }) => {
  await page.goto(TOP);
  await button(page).press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".theme label").nth(1)).toHaveCSS("outline-style", "solid");
});

test("on a phone, Escape closes the panel, leaves the menu open and gives the focus back", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(TOP);
  await page.getByRole("button", { name: "Menu" }).press("Enter");
  await button(page).press("Enter");
  await page.keyboard.press("Tab");
  await expect(option(page, "Auto")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(option(page, "Auto")).toBeHidden();
  await expect(account(page)).toBeVisible();
  await expect(button(page)).toBeFocused();
});

test("the focus never goes behind the panel", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(TOP);
  await page.getByRole("button", { name: "Menu" }).press("Enter");
  await button(page).press("Enter");
  await account(page).focus();
  await expect(option(page, "Auto")).toBeHidden();
  await expect(account(page)).toBeFocused();
});

for (const [name, path, viewport] of [
  ["in the top bar", TOP, { width: 1100, height: 700 }],
  ["in the left menu", SIDE, { width: 1100, height: 700 }],
  ["in the menu of a phone", SIDE, PHONE],
]) {
  test(`the panel opens next to its button ${name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(path);
    if (viewport === PHONE) await page.getByRole("button", { name: "Menu" }).click();
    await button(page).click();
    const panel = page.locator(".theme > [popover]");
    await expect(panel).toBeInViewport({ ratio: 1 });
    const [a, b] = [await button(page).boundingBox(), await panel.boundingBox()];
    const gap = Math.max(b.y - (a.y + a.height), a.y - (b.y + b.height));
    expect(gap).toBeCloseTo(6, 0);
  });
}

test("a menu left open while the screen widens keeps the button clear of the account", async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 600 });
  await page.goto(TOP);
  await page.getByRole("button", { name: "Menu" }).click();
  for (const width of [800, 1100]) {
    await page.setViewportSize({ width, height: 600 });
    const [a, b] = [await button(page).boundingBox(), await account(page).boundingBox()];
    expect(b.x).toBeGreaterThanOrEqual(a.x + a.width);
  }
});

test("the opened panel has no defect that axe can find", async ({ page }) => {
  await page.goto(TOP);
  await button(page).click();
  for (const name of ["Light", "Dark"]) {
    await option(page, name).click();
    const { violations } = await new AxeBuilder({ page })
      .options({
        runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
        rules: { "target-size": { enabled: true } },
      })
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the switch is hidden and the account stays at the end of the bar", async ({ page }) => {
    await page.setViewportSize({ width: 1016, height: 700 });
    await page.goto(TOP);
    await expect(button(page)).toBeHidden();
    const box = await account(page).boundingBox();
    expect(box.x + box.width).toBeGreaterThan(960);
  });
});

test.describe("the main color", () => {
  const root = (page) => page.locator("html");
  const logo = (page) => page.locator(".page-header .brand img");
  const pick = async (page, name) => {
    await page.locator(".page-header").getByRole("button", { name: "Main color" }).click();
    await page.locator(".page-header").getByRole("radio", { name }).check();
  };

  test.beforeEach(({ page }) => page.goto("/_site/docs/components/theme.html"));

  test("changes with its logo, and every switch agrees", async ({ page }) => {
    await pick(page, "Pileus");
    await expect(root(page)).toHaveAttribute("data-accent", "pileus");
    await expect(logo(page)).toHaveAttribute("src", /pileus\.svg$/);
    await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveAttribute("href", /pileus\.svg$/);
    await expect(page.locator('.demo [data-accent-switch] [value="pileus"]')).toBeChecked();
  });

  test("stays on the next page, before anything shows", async ({ page }) => {
    await pick(page, "Cirrus");
    // What the first paint could show: the state of the page as soon as its logo is read.
    await page.addInitScript(() => {
      new MutationObserver((_, observer) => {
        if (!document.querySelector("main")) return;
        observer.disconnect();
        // After the other observers, and still before a paint.
        queueMicrotask(() => {
          window.first = [document.documentElement.dataset.accent, document.querySelector(".brand img").getAttribute("src")];
        });
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto("/_site/docs/colors.html");
    const [accent, src] = await page.evaluate(() => window.first);
    expect(accent).toBe("cirrus");
    expect(src).toMatch(/cirrus\.svg$/);
  });

  test("its button stands next to the one of the theme, at every width", async ({ page }) => {
    for (const width of [800, 960, 1280]) {
      await page.setViewportSize({ width, height: 700 });
      const [color, theme] = await Promise.all(
        ["Main color", "Theme"].map((name) => page.locator(".page-header").getByRole("button", { name }).boundingBox()),
      );
      expect(theme.x - color.x - color.width, `${width} px`).toBeLessThan(20);
    }
  });

  test("leaves the logo of what has a color of its own", async ({ page }) => {
    await pick(page, "Pileus");
    await page.goto("/_site/docs/logos.html");
    const logos = await page.locator("main .brand img").evaluateAll((all) => all.map(({ src }) => src));
    expect(new Set(logos).size).toBe(12);
  });

  test("another tab follows", async ({ page, context }) => {
    const other = await context.newPage();
    await other.goto("/_site/index.html");
    await pick(page, "Pileus");
    await expect(root(other)).toHaveAttribute("data-accent", "pileus");
  });

  test("a value that is not a name is left aside", async ({ page }) => {
    await page.evaluate(() => localStorage.setItem("brume-accent", "{}<b>"));
    await page.reload();
    await expect(root(page)).toHaveAttribute("data-accent", "cumulus");
  });
});
