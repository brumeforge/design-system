import { expect, test } from "@playwright/test";

// The radio buttons are transparent: their label has to show both the choice and the focus.
const group = (page, name) => page.locator(".demo").getByRole("group", { name, exact: true });
const period = (page) => group(page, "Period");
const style = (locator, property) => locator.evaluate((element, name) => getComputedStyle(element)[name], property);

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/components/segmented.html");
  await period(page).getByRole("radio", { name: "24 hours" }).focus();
});

test("shows the choice while the arrow keys move", async ({ page }) => {
  const [first, second] = await period(page).locator("label").all();
  const pill = await first.evaluate((label) => getComputedStyle(label).backgroundColor);
  await expect(second).not.toHaveCSS("background-color", pill);

  await page.keyboard.press("ArrowRight");

  await expect(period(page).getByRole("radio", { name: "7 days" })).toBeChecked();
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
  const track = page.getByRole("group", { name: "Period" });
  await expect(track).toHaveCSS("border-style", "solid");
  await expect(track).not.toHaveCSS("border-color", await style(page.locator("body > header"), "backgroundColor"));
});

test("a disabled group is dashed and keeps its choice", async ({ page }) => {
  const track = group(page, "Frequency of the summary").locator(".segmented");
  const [chosen, other] = await track.locator("label").all();
  await expect(track).toHaveCSS("border-style", "dashed");
  await expect(chosen).toHaveCSS("color", await style(other, "color"));
  await expect(chosen).not.toHaveCSS("background-color", await style(other, "backgroundColor"));
  await expect(chosen.locator("input")).toHaveCSS("cursor", "not-allowed");
});

test("a single disabled option is dashed, and does not react to the pointer", async ({ page }) => {
  const track = group(page, "History").locator(".segmented");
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
  const track = group(page, "Requests");
  const { x, width } = await track.boundingBox();
  expect(x + width).toBeLessThanOrEqual(320);
  for (const label of await track.locator("label").all()) {
    const box = await label.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(x);
    expect(box.x + box.width).toBeLessThanOrEqual(x + width);
  }
});

test("a visible title sits above the track", async ({ page }) => {
  const field = group(page, "Result");
  const title = await field.getByText("Result").boundingBox();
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
  const [chosen, other, disabled] = await group(page, "History").locator("label").all();
  await expect(chosen).not.toHaveCSS("background-color", await style(other, "backgroundColor"));
  await expect(disabled).not.toHaveCSS("color", await style(other, "color"));

  const [kept, off] = await group(page, "Frequency of the summary").locator("label").all();
  await expect(kept).not.toHaveCSS("background-color", await style(off, "backgroundColor"));
  await expect(kept).not.toHaveCSS("background-color", await style(chosen, "backgroundColor"));
});

test.describe("views already in the page", () => {
  const view = (page, name) => page.locator(`#logo-tiles [data-view="${name}"]`);

  test("the choice shows its view and hides the others", async ({ page }) => {
    await expect(view(page, "logo").first()).toBeVisible();
    await expect(view(page, "sizes").first()).toBeHidden();
    await page.getByRole("radio", { name: "Sizes" }).check();
    for (const part of await view(page, "sizes").all()) await expect(part).toBeVisible();
    for (const part of await view(page, "logo").all()) await expect(part).toBeHidden();
  });

  test("follows a choice that the browser restores", async ({ page }) => {
    await page.evaluate(() => {
      document.querySelector('[name="logo-view"][value="sizes"]').checked = true;
      dispatchEvent(new PageTransitionEvent("pageshow"));
    });
    await expect(view(page, "sizes").first()).toBeVisible();
    await expect(view(page, "logo").first()).toBeHidden();
  });

  test("follows the reset of its form", async ({ page }) => {
    await page.locator("[data-views]").evaluate((choice) => {
      const form = document.createElement("form");
      choice.replaceWith(form);
      form.append(choice);
    });
    await page.getByRole("radio", { name: "Sizes" }).check();
    await page.locator("form:has([data-views])").evaluate((form) => form.reset());
    await expect(view(page, "logo").first()).toBeVisible();
    await expect(view(page, "sizes").first()).toBeHidden();
  });

  test("each view keeps the height of the tile and the place of the name", async ({ page }) => {
    const place = () =>
      page.locator("#logo-tiles > li").first().evaluate((tile) => {
        const [outer, inner] = [tile, tile.querySelector("strong")].map((element) => element.getBoundingClientRect());
        return [outer.height, inner.x - outer.x, inner.y - outer.y].map(Math.round);
      });
    const before = await place();
    await page.getByRole("radio", { name: "Sizes" }).check();
    expect(await place()).toEqual(before);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the first view shows, without a choice that would do nothing", async ({ page }) => {
    await expect(page.locator("#logo-tiles [data-view='logo']").first()).toBeVisible();
    await expect(page.locator("[data-views]")).toBeHidden();
  });
});
