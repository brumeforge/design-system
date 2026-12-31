import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/copy-value.html";
const LINK = "https://harbor.example.org/invitation/k7Qm2xVd9TfRzL4s";
const demo = (page) => page.locator(".demo").first();
const field = (page) => demo(page).getByRole("textbox", { name: "Link to send" });
const button = (page, name = "Copy") => demo(page).getByRole("button", { name, exact: true });

// The clipboard belongs to the machine: the page gets another one.
const setClipboard = (page, clipboard) =>
  page.addInitScript(`Object.defineProperty(navigator, "clipboard", { value: ${clipboard} })`);

test("copies the value of the field, says so, then is ready again", async ({ page }) => {
  await setClipboard(page, "{ writeText: async (text) => { window.copied = text } }");
  await page.clock.install();
  await page.goto(CARD);
  await expect(button(page)).toHaveAccessibleDescription("Link to send");
  await button(page).press("Enter");

  await expect(button(page, "Copied")).toBeFocused();
  await expect(demo(page).getByRole("status")).toHaveText("Copied");
  expect(await page.evaluate(() => window.copied)).toBe(LINK);

  await page.clock.runFor(2000);
  await expect(button(page)).toBeVisible();
  await expect(demo(page).getByRole("status")).toBeEmpty();
});

test.describe("on a page without a clipboard", () => {
  const useOldWay = (page, works) =>
    page.addInitScript((works) => {
      document.execCommand = (command) => {
        const { activeElement: { value, selectionStart, selectionEnd } } = document;
        if (command === "copy") window.copied = value?.slice(selectionStart, selectionEnd);
        return works;
      };
    }, works);

  test.beforeEach(({ page }) => setClipboard(page, "undefined"));

  test("copies the old way, and the focus comes back to the button", async ({ page }) => {
    await useOldWay(page, true);
    await page.goto(CARD);
    await button(page).click();
    await expect(button(page, "Copied")).toBeFocused();
    expect(await page.evaluate(() => window.copied)).toBe(LINK);
  });

  test("never claims a copy that failed, and leaves the value selected", async ({ page }) => {
    await useOldWay(page, false);
    await page.goto(CARD);
    await button(page).click();
    await expect(field(page)).toBeFocused();
    expect(await field(page).evaluate((input) => input.value.slice(input.selectionStart, input.selectionEnd))).toBe(LINK);
    await expect(button(page)).toBeVisible();
    await expect(demo(page).getByRole("status")).toBeEmpty();
  });
});

test("draws the focus around the box, and keeps a long value beside the button", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const box = demo(page).locator(".copy-value");
  await field(page).focus();
  await expect(box).toHaveCSS("outline-style", "solid");
  const [text, copy, frame] = await Promise.all([field(page), button(page), box].map((part) => part.boundingBox()));
  expect(text.x + text.width).toBeLessThanOrEqual(copy.x);
  expect(copy.x + copy.width).toBeLessThanOrEqual(frame.x + frame.width);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the value, and no button that would do nothing", async ({ page }) => {
    await page.goto(CARD);
    await expect(field(page)).toHaveValue(LINK);
    await expect(button(page)).toBeHidden();
  });
});
