import { expect, test } from "@playwright/test";

const screen = (page) => page.frameLocator("#shop-screen");
const root = (page) => screen(page).locator("html");
const pick = (page, name) => page.getByRole("radio", { name, exact: true }).check();
const width = (page) => page.locator("#shop-screen").evaluate((frame) => frame.clientWidth);
const color = async (page, name) => {
  await page.locator(".preview").getByRole("button", { name: "Main color" }).click();
  await page.locator(".preview").getByRole("radio", { name }).check();
};

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/components/preview.html");
  await expect(screen(page).getByRole("heading", { level: 1 })).toBeVisible();
});

test("shows a screen at the width of a tablet and of a phone", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 800 });
  const whole = await width(page);
  await pick(page, "Phone");
  expect(await width(page)).toBe(390);
  await pick(page, "Tablet");
  expect(await width(page)).toBe(768);
  await pick(page, "Desktop");
  expect(await width(page)).toBe(whole);
});

test("a width larger than the room does not push the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await pick(page, "Tablet");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("the theme changes in the screen only", async ({ page }) => {
  await pick(page, "Dark");
  await expect(root(page)).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  await pick(page, "Auto");
  await expect(root(page)).not.toHaveAttribute("data-theme");
});

test("left alone, the screen takes the theme of the page around", async ({ page }) => {
  await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
  await expect(root(page)).toHaveAttribute("data-theme", "dark");
});

test("the main color comes with its logo, and the button says which one", async ({ page }) => {
  await color(page, "Pileus");
  await expect(root(page)).toHaveAttribute("data-accent", "pileus");
  await expect(screen(page).locator(".brand img")).toHaveAttribute("src", /pileus\.svg$/);
  await expect(page.locator("[data-preview-accent] > button")).toHaveAccessibleName("Main color: Pileus");
  await expect(page.locator("html")).toHaveAttribute("data-accent", "cumulus");
});

test("another page keeps the theme and the color", async ({ page }) => {
  await pick(page, "Dark");
  await color(page, "Cirrus");
  await page.keyboard.press("Escape");
  await page.getByRole("combobox", { name: "Page" }).selectOption("Menu on the left");
  await expect(screen(page).locator("body.page-side")).toBeVisible();
  await expect(root(page)).toHaveAttribute("data-theme", "dark");
  await expect(root(page)).toHaveAttribute("data-accent", "cirrus");
});

test("the choices of the page around do not reach the screen", async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem("brume-accent", `pileus ${new URL("../../logos/pileus.svg", location.href)}`);
    localStorage.setItem("brume-theme", "light");
  });
  await page.reload();
  await pick(page, "Dark");
  await page.getByRole("combobox", { name: "Page" }).selectOption("Menu on the left");
  await expect(screen(page).locator("body.page-side")).toBeVisible();
  await expect(root(page)).toHaveAttribute("data-theme", "dark");
  await expect(root(page)).toHaveAttribute("data-accent", "cumulus");
  // Another tab, or the bar of this page.
  await page.locator(".page-header").getByRole("button", { name: "Main color" }).click();
  await page.locator(".page-header").getByRole("radio", { name: "Cirrus" }).check();
  await page.keyboard.press("Escape");
  await page.locator(".page-header").getByRole("button", { name: "Theme" }).click();
  await page.locator(".page-header").getByRole("radio", { name: "Auto" }).check();
  await page.waitForTimeout(100);
  await expect(root(page)).toHaveAttribute("data-theme", "dark");
  await expect(root(page)).toHaveAttribute("data-accent", "cumulus");
});

test("the theme switch of the screen changes the screen only", async ({ page }) => {
  // Wide enough for the screen to have its bar, and not the menu of a phone.
  await page.setViewportSize({ width: 1600, height: 900 });
  await pick(page, "Dark");
  const inside = screen(page).locator("[data-theme-switch]");
  await expect(inside.locator("[value=dark]")).toBeChecked();
  await inside.getByRole("button").click();
  await inside.getByRole("radio", { name: "Light" }).check();
  await expect(root(page)).toHaveAttribute("data-theme", "light");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme");
  expect(await page.evaluate(() => localStorage.getItem("brume-theme"))).toBeNull();
});

test("the list of pages follows a link used in the screen", async ({ page }) => {
  await page.locator("#shop-screen").evaluate((frame) => frame.contentWindow.location.assign("page-side.html"));
  await expect(page.getByRole("combobox", { name: "Page" })).toHaveValue("page-side.html");
});

test("a preview brought by htmx takes its choices", async ({ page }) => {
  await page.locator(".preview").evaluate((preview) => {
    const html = preview.outerHTML.replace('value="dark"', 'value="dark" checked').replace('value="auto" checked=""', 'value="auto"');
    preview.outerHTML = html;
  });
  await expect(root(page)).toHaveAttribute("data-theme", "dark");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the screen shows without tools that would do nothing", async ({ page }) => {
    await expect(page.locator(".preview-tools")).toBeHidden();
    await expect(page.locator("#shop-screen")).toBeVisible();
  });
});
