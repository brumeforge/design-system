import { expect, test } from "@playwright/test";

const URL = "/_site/docs/components/compare.html";
const slider = (page) => page.getByRole("slider", { name: "Share of the light theme" });
const line = (page) => page.locator(".compare > span");
// Where the line stands, from 0 to 100.
const place = (page) =>
  page.locator(".compare").evaluate((compare) => {
    const [all, line] = [compare, compare.querySelector(":scope > span")].map((el) => el.getBoundingClientRect());
    return Math.round((100 * (line.left + line.width / 2 - all.left)) / all.width);
  });

test("the line follows the keyboard and the pointer", async ({ page }) => {
  await page.goto(URL);
  expect(await place(page)).toBe(55);
  await slider(page).press("ArrowRight");
  expect(await place(page)).toBe(56);
  await slider(page).press("Home");
  expect(await place(page)).toBe(0);
  const { x, y, width } = await page.locator(".compare").boundingBox();
  await page.mouse.click(x + width * 0.75, y + 80);
  expect(Math.abs((await place(page)) - 75)).toBeLessThanOrEqual(2);
});

test("its handle stays whole at both ends", async ({ page }) => {
  await page.goto(URL);
  for (const key of ["Home", "End"]) {
    await slider(page).press(key);
    const [all, ...icons] = await page.locator(".compare, .compare > span > .icon").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    for (const icon of icons) {
      expect(icon.left, key).toBeGreaterThanOrEqual(all.left);
      expect(icon.right, key).toBeLessThanOrEqual(all.right);
    }
  }
});

test("a scroll that starts on it leaves the line where it was", async ({ page }) => {
  await page.goto(URL);
  await slider(page).evaluate((input) => {
    input.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    input.value = 10;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new PointerEvent("pointercancel", { bubbles: true }));
  });
  await expect(slider(page)).toHaveValue("55");
  expect(await place(page)).toBe(55);
});

test("each view keeps its theme, whatever the page and the visitor choose", async ({ page }) => {
  await page.goto(URL);
  const themes = async () => {
    for (const [index, theme] of ["light", "dark"].entries()) {
      await expect(page.frameLocator(".compare > iframe").nth(index).locator("html")).toHaveAttribute("data-theme", theme);
    }
  };
  await themes();
  await page.evaluate(() => localStorage.setItem("brume-theme", "dark"));
  await page.reload();
  await themes();
  await page.locator(".page-header").getByRole("button", { name: "Theme" }).click();
  await page.locator(".page-header").getByRole("radio", { name: "Light" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.waitForTimeout(100);
  await themes();
});

test("a comparison brought by htmx slides too", async ({ page }) => {
  await page.goto(URL);
  await page.locator(".compare").evaluate((compare) => {
    const next = compare.cloneNode(true);
    next.removeAttribute("style");
    next.querySelector("input").hidden = true;
    compare.replaceWith(next);
    document.dispatchEvent(new Event("htmx:after:swap"));
  });
  await expect(slider(page)).toHaveCount(1);
  expect(await place(page)).toBe(55);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("one view, and nothing that would not slide", async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator(".compare > input")).toBeHidden();
    await expect(line(page)).toBeHidden();
    await expect(page.locator(".compare > iframe").first()).toBeVisible();
    await expect(page.locator(".compare > iframe").nth(1)).toBeHidden();
  });
});
