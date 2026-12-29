import { expect, test } from "@playwright/test";

const place = async (page) => {
  const section = page.locator(".demo .form-section").first();
  const [title, field] = await Promise.all([section.locator("h2"), section.locator(".field").first()].map((l) => l.boundingBox()));
  return { beside: field.x > title.x + title.width, below: field.y >= title.y + title.height };
};

test("titles stand beside the fields when there is room, above otherwise", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/_site/docs/composants/form.html");
  expect(await place(page)).toEqual({ beside: true, below: false });

  await page.setViewportSize({ width: 320, height: 640 });
  expect(await place(page)).toEqual({ beside: false, below: true });
});

test("the actions of a long form line up with its fields", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/_site/docs/composants/form.html");
  const form = page.locator(".demo .form:has(.form-section)");
  const left = async (locator) => (await locator.boundingBox()).x;
  const aligned = async () =>
    (await left(form.getByRole("button", { name: "Enregistrer les réglages" }))) - (await left(form.locator(".field").first()));
  expect(await aligned()).toBeCloseTo(0, 0);

  await page.setViewportSize({ width: 320, height: 640 });
  expect(await aligned()).toBeCloseTo(0, 0);
});

test("a window that fits its content gives the form a width", async ({ page }) => {
  await page.goto("/_site/docs/composants/form.html");
  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    dialog.append(document.querySelector(".demo .form:has(.form-section)"));
    document.body.append(dialog);
    dialog.showModal();
  });
  const form = page.locator("dialog .form");
  for (const [screen, least] of [
    [1280, 400],
    [320, 220],
  ]) {
    await page.setViewportSize({ width: screen, height: 800 });
    expect((await form.boundingBox()).width).toBeGreaterThan(least);
    expect(await page.locator("dialog[open]").evaluate((d) => d.scrollWidth - d.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test("two short fields share a line, then stack", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/_site/docs/composants/form.html");
  const fields = page.locator(".demo .fields-row").first().locator(".field");
  const tops = () => fields.evaluateAll((all) => new Set(all.map((field) => field.getBoundingClientRect().top)).size);
  expect(await tops()).toBe(1);

  await page.setViewportSize({ width: 320, height: 640 });
  expect(await tops()).toBe(2);
});
