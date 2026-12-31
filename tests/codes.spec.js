import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/codes.html";
const LINES = "7KQF-4MRN\nX2PD-9HTW\nB6VC-3JLG\nN8RY-5SKE";
const demo = (page) => page.locator(".demo").first();
const copy = (page) => demo(page).getByRole("button", { name: "Copy the codes" });
const copied = (page) => demo(page).getByRole("button", { name: "Codes copied" });

// The clipboard belongs to the machine: the page gets another one.
const setClipboard = (page, clipboard) =>
  page.addInitScript(`Object.defineProperty(navigator, "clipboard", { value: ${clipboard} })`);
const WORKING = "{ writeText: async (text) => { window.copied = text } }";

test("copies one code per line, and says so", async ({ page }) => {
  await setClipboard(page, WORKING);
  await page.goto(CARD);
  await copy(page).press("Enter");

  await expect(copied(page)).toBeFocused();
  await expect(demo(page).getByRole("status")).toHaveText("Codes copied");
  expect(await page.evaluate(() => window.copied)).toBe(LINES);
});

test("downloads one code per line, under the name that the page gives", async ({ page }) => {
  await page.addInitScript(() => {
    window.violations = [];
    document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
  });
  await page.goto(CARD);
  // Inserted later too.
  await demo(page).evaluate((element) => (element.innerHTML = element.innerHTML));
  const button = demo(page).getByRole("button", { name: "Download the codes" });
  const [file] = await Promise.all([page.waitForEvent("download"), button.press("Enter")]);

  expect(file.suggestedFilename()).toBe("harbor-backup-codes.txt");
  expect(readFileSync(await file.path(), "utf8")).toBe(`${LINES}\n`);
  await expect(button).toBeFocused();
  expect(await page.evaluate(() => window.violations)).toEqual([]);
});

test("works when inserted later", async ({ page }) => {
  await setClipboard(page, WORKING);
  await page.goto(CARD);
  await demo(page).evaluate((element) => (element.innerHTML = element.innerHTML));
  await copy(page).click();
  await expect(copied(page)).toBeVisible();
});

test.describe("on a page without a clipboard", () => {
  const useOldWay = (page, works) =>
    page.addInitScript((works) => {
      document.execCommand = (command) => {
        if (command === "copy") window.copied = getSelection().toString();
        return works;
      };
    }, works);

  test.beforeEach(({ page }) => setClipboard(page, "undefined"));

  test("copies the old way", async ({ page }) => {
    await useOldWay(page, true);
    await page.goto(CARD);
    await copy(page).click();
    await expect(copied(page)).toBeVisible();
    // Browsers do not agree on the blank lines of a selection.
    const text = await page.evaluate(() => window.copied);
    expect(text.trim().split(/\s+/)).toEqual(LINES.split("\n"));
  });

  test("never claims a copy that failed, and leaves the codes selected", async ({ page }) => {
    await useOldWay(page, false);
    await page.goto(CARD);
    await copy(page).click();
    await expect.poll(() => page.evaluate(() => getSelection().toString())).toContain("N8RY-5SKE");
    await expect(copy(page)).toBeVisible();
    await expect(demo(page).getByRole("status")).toBeEmpty();
  });
});

test("the button keeps clear of the codes", async ({ page }) => {
  await page.goto(CARD);
  const gap = (codes) =>
    codes.evaluate((list) => list.nextElementSibling.getBoundingClientRect().top - list.getBoundingClientRect().bottom);
  expect(await gap(page.locator("#spare-codes"))).toBe(12);

  // A form and a window have their own spaces.
  await demo(page).evaluate((element) => (element.innerHTML = `<form class="form">${element.innerHTML}</form>`));
  expect(await gap(page.locator("#spare-codes"))).toBe(20);
  await page.goto("/_site/docs/components/dialog.html");
  await page.getByRole("button", { name: "Show the new codes" }).click();
  expect(await gap(page.locator("#backup-codes"))).toBe(24);
});

test("keeps two columns on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const [first, second, third] = await demo(page)
    .locator("code")
    .evaluateAll((codes) => codes.map((code) => code.getBoundingClientRect()));
  expect(second.top).toBe(first.top);
  expect(second.left).toBeGreaterThan(first.right);
  expect(third.top).toBeGreaterThan(first.top);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows no button that would do nothing", async ({ page }) => {
    await page.goto(CARD);
    await expect(demo(page).getByText("7KQF-4MRN")).toBeVisible();
    await expect(copy(page)).toBeHidden();
    await expect(demo(page).getByText("Download the codes")).toBeHidden();
  });
});
