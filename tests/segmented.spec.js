import { expect, test } from "@playwright/test";

// The radio buttons are transparent: their label has to show both the choice and the focus.
const group = (page, name) => page.locator(".demo").getByRole("group", { name, exact: true });
const period = (page) => group(page, "Période");
const style = (locator, property) => locator.evaluate((element, name) => getComputedStyle(element)[name], property);

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/segmented.html");
  await period(page).getByRole("radio", { name: "24 heures" }).focus();
});

test("shows the choice while the arrow keys move", async ({ page }) => {
  const [first, second] = await period(page).locator("label").all();
  const pill = await first.evaluate((label) => getComputedStyle(label).backgroundColor);
  await expect(second).not.toHaveCSS("background-color", pill);

  await page.keyboard.press("ArrowRight");

  await expect(period(page).getByRole("radio", { name: "7 jours" })).toBeChecked();
  await expect(second).toHaveCSS("background-color", pill);
  await expect(first).not.toHaveCSS("background-color", pill);
});

test("shows the focus while the arrow keys move", async ({ page }) => {
  const [first, second] = await period(page).locator("label").all();
  await expect(first).toHaveCSS("outline-style", "solid");

  await page.keyboard.press("ArrowRight");

  await expect(second).toHaveCSS("outline-style", "solid");
  await expect(first).toHaveCSS("outline-style", "none");
});

test("the track stands out from the side menu", async ({ page }) => {
  await period(page).evaluate((element) => document.querySelector("body > header").append(element));
  const track = page.getByRole("group", { name: "Période" });
  await expect(track).toHaveCSS("border-style", "solid");
  await expect(track).not.toHaveCSS("border-color", await style(page.locator("body > header"), "backgroundColor"));
});

test("a disabled group is dashed and keeps its choice", async ({ page }) => {
  const track = group(page, "Fréquence du résumé").locator(".segmented");
  const [chosen, other] = await track.locator("label").all();
  await expect(track).toHaveCSS("border-style", "dashed");
  await expect(chosen).toHaveCSS("color", await style(other, "color"));
  await expect(chosen).not.toHaveCSS("background-color", await style(other, "backgroundColor"));
  await expect(chosen.locator("input")).toHaveCSS("cursor", "not-allowed");
});

test("a single disabled option is dashed, and does not react to the pointer", async ({ page }) => {
  const track = group(page, "Historique").locator(".segmented");
  const [, available, disabled] = await track.locator("label").all();
  await expect(track).toHaveCSS("border-style", "solid");
  await expect(available).toHaveCSS("border-style", "solid");
  await expect(disabled).toHaveCSS("border-style", "dashed");

  const color = await style(disabled, "color");
  await disabled.hover();
  await expect(disabled).toHaveCSS("color", color);
});

test("long labels wrap inside the track on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const track = group(page, "Demandes");
  const { x, width } = await track.boundingBox();
  expect(x + width).toBeLessThanOrEqual(320);
  for (const label of await track.locator("label").all()) {
    const box = await label.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(x);
    expect(box.x + box.width).toBeLessThanOrEqual(x + width);
  }
});

test("a visible title sits above the track", async ({ page }) => {
  const field = group(page, "Résultat");
  const title = await field.getByText("Résultat").boundingBox();
  const track = await field.locator(".segmented").boundingBox();
  expect(title.y + title.height).toBeLessThanOrEqual(track.y);
});

test("a legend without its class does not stretch the track", async ({ page }) => {
  const { height } = await period(page).boundingBox();
  await period(page).locator("legend").evaluate((legend) => legend.removeAttribute("class"));
  expect((await period(page).boundingBox()).height).toBe(height);
});

test("the choice and the disabled options stand out in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  const [chosen, other, disabled] = await group(page, "Historique").locator("label").all();
  await expect(chosen).not.toHaveCSS("background-color", await style(other, "backgroundColor"));
  await expect(disabled).not.toHaveCSS("color", await style(other, "color"));

  const [kept, off] = await group(page, "Fréquence du résumé").locator("label").all();
  await expect(kept).not.toHaveCSS("background-color", await style(off, "backgroundColor"));
  await expect(kept).not.toHaveCSS("background-color", await style(chosen, "backgroundColor"));
});
