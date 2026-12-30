import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/image.html";
const figure = (page, index = 0) => page.locator(".demo .image").nth(index);
const viewer = (page) => page.getByRole("dialog");

test("opens in large with its caption, then gives the focus back", async ({ page }) => {
  await page.goto(CARD);
  const link = figure(page).getByRole("link");
  await expect(link).toHaveAccessibleName(/^A raised fingertip hides the sun.*Enlarge$/);
  await link.press("Enter");

  await expect(viewer(page)).toHaveAccessibleName("A solar halo in Colorado");
  await expect(viewer(page).getByRole("img")).toHaveAttribute("alt", /^A raised fingertip hides the sun/);
  await expect(viewer(page).getByRole("link")).toHaveText("Download (WebP, 27 KB)");
  await expect(viewer(page).getByRole("link")).toHaveAttribute("href", /halo-colorado\.webp$/);
  await expect(viewer(page).getByRole("button", { name: "Close" })).toBeFocused();
  // Alone, it has no position and no neighbours.
  await expect(viewer(page).getByText(/^Image/)).toHaveCount(0);
  await expect(viewer(page).getByRole("button", { name: "Next" })).toBeHidden();

  await page.keyboard.press("Escape");
  await expect(viewer(page)).toBeHidden();
  await expect(link).toBeFocused();
});

test("the large image fits the window", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 500 });
  await page.goto(CARD);
  await figure(page, 1).getByRole("link").click();
  const box = await viewer(page).getByRole("img").boundingBox();
  const close = await viewer(page).getByRole("button", { name: "Close" }).boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(close.y + close.height);
  expect(box.y + box.height).toBeLessThanOrEqual(500);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  // The download keeps one line beside "Close".
  const file = await viewer(page).getByRole("link").boundingBox();
  expect(file.y).toBe(close.y);
  expect(file.height).toBe(close.height);
  const [icon, title] = [viewer(page).getByRole("link").locator("svg"), viewer(page).getByRole("heading")];
  expect(Math.abs((await icon.boundingBox()).x - (await title.boundingBox()).x)).toBeLessThan(2);
});

test("shows the window of the image asked for, never the one before", async ({ page }) => {
  await page.goto(CARD);
  await figure(page).getByRole("link").click();
  await page.keyboard.press("Escape");
  await figure(page, 1).getByRole("link").click();
  await expect(viewer(page)).toHaveAccessibleName("Study of a Young Woman, Johannes Vermeer");
  await expect(viewer(page).getByRole("img")).toHaveCount(1);
  await expect(viewer(page).getByRole("img")).toHaveAttribute("src", /young-woman/);
});

test("takes its description as a title when it has no caption", async ({ page }) => {
  await page.goto(CARD);
  await figure(page).locator("figcaption").evaluate((caption) => caption.remove());
  await figure(page).getByRole("link").click();
  await expect(viewer(page)).toHaveAccessibleName(/^A raised fingertip hides the sun/);
});

test("leaves the links of a caption alone", async ({ page }) => {
  await page.goto(CARD);
  await figure(page).locator("figcaption").evaluate((caption) => (caption.innerHTML = 'Photo, <a href="#contract">source</a>'));
  await figure(page).getByRole("link", { name: "source" }).click();
  await expect(page).toHaveURL(/#contract$/);
  await expect(viewer(page)).toBeHidden();
  await figure(page).getByRole("link", { name: /Enlarge/ }).click();
  await expect(viewer(page).getByRole("button", { name: "Next" })).toBeHidden();
});

test("shows a small image at its size", async ({ page }) => {
  await page.goto(CARD);
  const link = figure(page).getByRole("link");
  await link.evaluate(async (link) => {
    const canvas = Object.assign(document.createElement("canvas"), { width: 60, height: 40 });
    link.href = canvas.toDataURL();
  });
  await link.click();
  await expect(viewer(page).getByRole("img")).toHaveCSS("object-fit", "scale-down");
});

test("opens in a page whose links are boosted by htmx", async ({ page }) => {
  await page.goto(CARD);
  await page.evaluate(() => document.body.setAttribute("hx-boost:inherited", "true"));
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  // Another link is boosted: the attribute and the script do work together.
  await expect.poll(() => page.locator("header nav a").first().evaluate((link) => Boolean(link._htmx?.boosted))).toBe(true);
  await figure(page).getByRole("link").click();
  await expect(viewer(page)).toBeVisible();
  await expect(page).toHaveURL(/image\.html$/);
});

test("leaves a click with Ctrl to the browser", async ({ page }) => {
  await page.goto(CARD);
  const prevented = await figure(page)
    .getByRole("link")
    .evaluate((link) => {
      const event = new MouseEvent("click", { bubbles: true, cancelable: true, ctrlKey: true });
      let prevented;
      // The last to listen: it reads the answer, then keeps the page from leaving.
      addEventListener("click", (event) => { prevented = event.defaultPrevented; event.preventDefault(); }, { once: true });
      link.dispatchEvent(event);
      return prevented;
    });
  expect(prevented).toBe(false);
  await expect(viewer(page)).toBeHidden();
});

test("works when inserted later", async ({ page }) => {
  await page.goto(CARD);
  await page.locator(".demo").nth(1).evaluate((demo) => (demo.innerHTML = demo.innerHTML));
  await figure(page, 1).getByRole("link").click();
  await expect(viewer(page)).toBeVisible();
});

test("keeps its place until it loads", async ({ page }) => {
  await page.goto(CARD);
  const images = page.locator(".demo .image img:not([src$='.vtt'])"); // Not the one that shows a missing file.
  const sizes = () => images.evaluateAll((all) => all.map((img) => [img.offsetWidth, img.offsetHeight]));
  await expect.poll(() => images.evaluateAll((all) => all.every((img) => img.naturalWidth))).toBe(true);
  const loaded = await sizes();
  // Never answered: the images stay on their way.
  await page.route(/\.(webp|svg)$/, () => {});
  await page.reload({ waitUntil: "domcontentloaded" });
  expect(await images.evaluateAll((all) => all.some((img) => img.naturalWidth))).toBe(false);
  expect(await sizes()).toEqual(loaded);
});

test("has the exact proportions of its file, without a border that changes them", async ({ page }) => {
  await page.goto(CARD);
  const [height, expected] = await figure(page).locator("img").evaluate((img) => {
    const box = img.getBoundingClientRect();
    return [box.height, (box.width * img.getAttribute("height")) / img.getAttribute("width")];
  });
  expect(height).toBeCloseTo(expected, 1);
});

test("is never stretched nor wider than its text", async ({ page }) => {
  await page.goto(CARD);
  const [first, tall, small] = await page.locator(".demo .image img").evaluateAll((all) => all.map((img) => [img.offsetWidth, img.offsetHeight]));
  expect(first[0]).toBeLessThanOrEqual(640);
  expect(tall[0]).toBe(360);
  expect(small).toEqual([96, 96]);
});

test("says what a click does, to the pointer and to the keyboard", async ({ page }) => {
  await page.goto(CARD);
  const link = figure(page).getByRole("link");
  const label = link.getByText("Enlarge");
  await expect(label).toHaveCSS("opacity", "0");
  await link.hover();
  await expect(label).toHaveCSS("opacity", "1");
  await page.mouse.move(0, 0);
  await expect(label).toHaveCSS("opacity", "0");
  await page.keyboard.press("Shift");
  await link.focus();
  await expect(label).toHaveCSS("opacity", "1");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("leads to the file", async ({ page }) => {
    await page.goto(CARD);
    await figure(page).getByRole("link").click();
    await expect(page).toHaveURL(/templates\/blog\/halo-colorado\.webp$/);
  });
});
