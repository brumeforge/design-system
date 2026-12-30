import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => page.goto("/_site/docs/components/split.html"));

const parts = (page, name) => page.locator(".split").filter({ has: page.getByRole("heading", { name }) }).locator("> *");
const boxes = (locator) => locator.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()));

test("puts the side beside the main column, then under it on a narrow screen", async ({ page }) => {
  for (const name of ["Left to set up", "Details"]) {
    await page.setViewportSize({ width: 1280, height: 800 });
    let [main, side] = await boxes(parts(page, name));
    expect(side.left).toBeGreaterThan(main.right);
    expect(side.top).toBe(main.top);
    await page.setViewportSize({ width: 900, height: 800 });
    [main, side] = await boxes(parts(page, name));
    expect(side.left).toBe(main.left);
    expect(side.top).toBeGreaterThan(main.bottom);
  }
});

test("keeps the side beside both parts of the main column, then between them", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  let [first, side, last] = await boxes(parts(page, "To review"));
  expect(last.left).toBe(first.left);
  expect(side.left).toBeGreaterThan(last.right);
  expect(last.top - first.bottom).toBeLessThan(60);
  await page.setViewportSize({ width: 390, height: 800 });
  [first, side, last] = await boxes(parts(page, "To review"));
  expect(first.bottom).toBeLessThan(side.top);
  expect(side.bottom).toBeLessThan(last.top);
});

test("leaves no hole in the main column when the side is the tallest", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await parts(page, "To review").nth(1).evaluate((side) => {
    for (let i = 0; i < 12; i++) side.append(side.lastElementChild.cloneNode(true));
  });
  const [first, , last] = await boxes(parts(page, "To review"));
  expect(last.top - first.bottom).toBeLessThan(60);
});

test("keeps a title close to its text, and two sections apart", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const gap = async (name, selector) => {
    const [first, second] = await boxes(parts(page, name).first().locator(selector));
    return second.top - first.bottom;
  };
  expect(await gap("Questions", "> *")).toBe(12);
  expect(await gap("Details", "> section")).toBe(40);
});

test("leaves the list of the parts out once the side is under the text", async ({ page }) => {
  const list = page.locator(".split-follow nav");
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(list).toBeVisible();
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(list).toBeHidden();
  await expect(page.getByRole("heading", { name: "In short" })).toBeVisible();
});

test("follows the reading, unless the screen is too low", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const follow = page.locator(".split-follow");
  await follow.locator("> div").evaluate((main) => {
    for (let i = 0; i < 60; i++) main.append(main.firstElementChild.cloneNode(true));
  });
  const last = follow.locator("> div > p").last();
  await last.scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "In short" })).toBeInViewport({ ratio: 1 });
  // Under the header of the page, which stays too.
  const top = await follow.locator("> aside").evaluate((side) => side.getBoundingClientRect().top - document.querySelector(".page-header").getBoundingClientRect().bottom);
  expect(top).toBe(24);
  await page.setViewportSize({ width: 1280, height: 600 });
  await last.scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "In short" })).not.toBeInViewport();
});
