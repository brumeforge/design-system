import { expect, test } from "@playwright/test";

const demo = (page) => page.locator(".demo");
const box = (page, name) => demo(page).getByRole("checkbox", { name });
const radio = (page, name) => demo(page).getByRole("radio", { name });
// The native control is hidden: what is drawn has to follow the state.
const fill = (locator) => locator.evaluate((input) => getComputedStyle(input).backgroundColor);
const mark = (locator) =>
  locator.evaluate((input) => {
    const { content, height, width } = getComputedStyle(input, "::before");
    return content === "none" ? null : `${width} ${height}`;
  });

test.beforeEach(({ page }) => page.goto("/_site/docs/components/check.html"));

test("a checkbox shows the three states", async ({ page }) => {
  const photos = box(page, "Photos");
  const documents = box(page, "Shared documents");
  await expect(photos).toBeChecked();
  const [on, off, tick] = [await fill(photos), await fill(documents), await mark(photos)];
  expect(on).not.toBe(off);

  await demo(page).getByText("Shared documents").click();
  await expect(documents).toBeChecked();
  expect(await fill(documents)).toBe(on);
  expect(await mark(documents)).toBe(tick);

  await documents.evaluate((input) => {
    input.indeterminate = true;
  });
  expect(await fill(documents)).toBe(on);
  expect(await mark(documents)).not.toBe(tick);

  await documents.evaluate((input) => {
    input.indeterminate = false;
  });
  await documents.press("Space");
  await expect(documents).not.toBeChecked();
  expect(await fill(documents)).toBe(off);
  expect(await mark(documents)).toBeNull();
});

test("a radio button moves with the arrow keys", async ({ page }) => {
  const [week, month] = [radio(page, /^7 days/), radio(page, /^30 days/)];
  const [on, dot] = [await fill(week), await mark(week)];
  expect(dot).not.toBeNull();
  await week.focus();
  await page.keyboard.press("ArrowDown");

  await expect(month).toBeChecked();
  await expect(month).toBeFocused();
  expect(await fill(month)).toBe(on);
  expect(await mark(month)).toBe(dot);
  expect(await fill(week)).not.toBe(on);
  expect(await mark(week)).toBeNull();
});

test("the focus stays visible while the arrow keys move", async ({ page }) => {
  const [week, month] = [radio(page, /^7 days/), radio(page, /^30 days/)];
  await week.focus();
  await expect(week).toHaveCSS("outline-style", "solid");

  await page.keyboard.press("ArrowDown");

  await expect(month).toHaveCSS("outline-style", "solid");
  await expect(week).toHaveCSS("outline-style", "none");
});

test("an error on a group leaves with the first choice", async ({ page }) => {
  const group = demo(page).getByRole("group", { name: "Groups" });
  await expect(group).toHaveAccessibleDescription("Choose at least one group");

  await group.getByRole("checkbox", { name: "Treasury" }).check();

  await expect(group.locator("[aria-invalid]")).toHaveCount(0);
  await expect(group.locator(".error")).toHaveCount(0);
});

test("a refused consent shows its error, on one line of text, until it is given", async ({ page }) => {
  const consent = box(page, /^I accept the charter/);
  const error = demo(page).getByText("Accept the charter to continue");
  await expect(consent).toHaveAccessibleDescription("Accept the charter to continue");
  await expect(error).not.toHaveCSS("color", await consent.evaluate((input) => getComputedStyle(input.parentElement).color));
  const link = demo(page).getByRole("link", { name: "charter" });
  const [text, whole] = await Promise.all([link, link.locator("..")].map((part) => part.boundingBox()));
  expect(text.y).toBeGreaterThanOrEqual(whole.y - 1);
  expect(whole.height).toBeLessThan(30);

  await consent.press("Space");

  await expect(consent).not.toHaveAttribute("aria-invalid");
  await expect(error).toHaveCount(0);
});

test("the state is printed even without backgrounds", async ({ page }) => {
  await expect(box(page, "Photos")).toHaveCSS("print-color-adjust", "exact");
});

test("the browser draws the controls in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  await expect(box(page, "Photos")).toHaveCSS("appearance", "auto");
  await expect(radio(page, /^7 days/)).toHaveCSS("appearance", "auto");
});
