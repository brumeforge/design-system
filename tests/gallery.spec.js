import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/gallery.html";
const links = (page) => page.locator(".gallery a");
const viewer = (page) => page.getByRole("dialog");
const step = (page, name) => viewer(page).getByRole("button", { name });
const LAST = "Cumulonimbus";

test.beforeEach(async ({ page }) => {
  await page.goto(CARD);
});

test("goes from one image to the next, and back to the last one seen", async ({ page }) => {
  await links(page).nth(2).click();
  await expect(viewer(page)).toHaveAccessibleName("Cirrus");
  await expect(viewer(page)).toContainText("Image 3 sur 5");

  await step(page, "Suivante").click();
  await expect(viewer(page)).toContainText("Image 4 sur 5");
  await page.keyboard.press("ArrowRight");
  await expect(viewer(page)).toHaveAccessibleName(LAST);
  await expect(viewer(page).locator("> img")).toHaveAttribute("src", /cumulonimbus\.svg$/);
  await expect(viewer(page).getByRole("link")).toHaveText("Télécharger (SVG, 3 Ko)");

  await page.keyboard.press("Escape");
  await expect(links(page).nth(4)).toBeFocused();
});

test("stops at both ends, with buttons that stay in place", async ({ page }) => {
  await links(page).nth(4).click();
  const place = await step(page, "Suivante").boundingBox();
  await expect(step(page, "Suivante")).toHaveAttribute("aria-disabled", "true");
  await step(page, "Suivante").press("Enter");
  await page.keyboard.press("ArrowRight");
  await expect(viewer(page)).toHaveAccessibleName(LAST);

  for (let i = 0; i < 6; i++) await page.keyboard.press("ArrowLeft");
  await expect(viewer(page)).toContainText("Image 1 sur 5");
  await expect(step(page, "Précédente")).toHaveAttribute("aria-disabled", "true");
  await expect(step(page, "Suivante")).toHaveAttribute("aria-disabled", "false");
  expect(await step(page, "Suivante").boundingBox()).toEqual(place);
});

test("leaves the arrows to the page and to the browser elsewhere", async ({ page }) => {
  await page.keyboard.press("ArrowRight");
  await expect(viewer(page)).toBeHidden();
  await links(page).nth(1).click();
  const prevented = await page.evaluate(() => {
    const event = new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true });
    return !document.activeElement.dispatchEvent(event);
  });
  expect(prevented).toBe(false);
  await expect(viewer(page)).toContainText("Image 2 sur 5");
});

test("counts what was added since", async ({ page }) => {
  await page.locator(".gallery").evaluate((list) => list.append(list.children[2].cloneNode(true)));
  await links(page).nth(5).click();
  await expect(viewer(page)).toContainText("Image 6 sur 6");
});

test("holds two tiles in a row on the narrowest phone, with whole names", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const tops = await links(page).evaluateAll((all) => all.map((link) => link.getBoundingClientRect().top));
  expect(tops[0]).toBe(tops[1]);
  expect(tops[2]).toBeGreaterThan(tops[1]);
  const cut = await links(page).evaluateAll(
    (all) => all.filter((link) => link.querySelector("span").getBoundingClientRect().right > link.getBoundingClientRect().right + 1).length,
  );
  expect(cut).toBe(0);
});

test("gives every tile one size, whatever the image", async ({ page }) => {
  const sizes = await links(page).locator("img").evaluateAll((all) => all.map((img) => img.getBoundingClientRect()).map(({ width, height }) => `${width.toFixed(1)}x${height.toFixed(1)}`));
  expect(new Set(sizes).size).toBe(1);
});

test("gives the focus back to the same image after the list was replaced", async ({ page }) => {
  await links(page).nth(2).click();
  await page.locator(".gallery").evaluate((list) => (list.innerHTML = list.innerHTML));
  await page.keyboard.press("Escape");
  await expect(links(page).nth(2)).toBeFocused();
});

test("titles each image with its own name, even under a common caption", async ({ page }) => {
  await page.locator(".gallery").evaluate((list) => {
    const figure = document.createElement("figure");
    list.replaceWith(figure);
    figure.append(list, Object.assign(document.createElement("figcaption"), { textContent: "Album" }));
  });
  await links(page).nth(2).click();
  await expect(viewer(page)).toHaveAccessibleName("Cirrus");
});
