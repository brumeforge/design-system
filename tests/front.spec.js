import { expect, test } from "@playwright/test";

const FRONT = "/_site/docs/components/front.html";
const box = (locator) => locator.evaluate((el) => el.getBoundingClientRect().toJSON());

test("puts the first story beside its photograph, then under it", async ({ page }) => {
  await page.goto(FRONT);
  const [words, photo] = [page.locator(".lead > div"), page.locator(".lead > img")];
  await page.setViewportSize({ width: 1280, height: 800 });
  expect((await box(photo)).left).toBeGreaterThan((await box(words)).right);
  await page.setViewportSize({ width: 390, height: 800 });
  expect((await box(photo)).bottom).toBeLessThan((await box(words)).top);
});

test("gives the room of a missing picture to the words", async ({ page }) => {
  await page.goto(FRONT);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    const list = await box(page.locator(".stories"));
    const [, , picture] = await page.locator(".stories > li").first().locator("> *").evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()));
    expect(picture.right).toBe(list.right);
    expect((await box(page.locator(".stories > li").last().locator("> div"))).right).toBe(list.right);
  }
});

test("a note leads back to its mark", async ({ page }) => {
  await page.goto("/_site/docs/components/story.html");
  await page.getByRole("link", { name: "Note 1", exact: true }).click();
  await expect(page).toHaveURL(/#note-1$/);
  await page.getByRole("link", { name: "Back to the text, note 1" }).click();
  await expect(page).toHaveURL(/#ref-1$/);
  await expect(page.locator("#ref-1")).toBeInViewport();
});

test("keeps the next story at the end, even alone", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/_site/docs/components/story.html");
  const pager = page.locator(".pager");
  await pager.locator('[rel="prev"]').evaluate((link) => link.remove());
  expect((await box(pager.locator('[rel="next"]'))).right).toBe((await box(pager)).right);
});

test("breaks a word longer than the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const [card, titles] of [
    [FRONT, [".lead h2 a", ".stories h3 a", ".section-head"]],
    ["/_site/docs/components/story.html", [".story-head h1", ".pager a"]],
    ["/_site/docs/components/site-home.html", [".hero h1", ".band h2", ".frame h2"]],
    ["/_site/docs/components/procedure.html", [".procedure h3"]],
  ]) {
    await page.goto(card);
    for (const title of titles) {
      const over = await page.locator(title).first().evaluate((el) => {
        el.textContent = "Rindfleischetikettierungsüberwachungsaufgabenübertragungsgesetz";
        return el.getBoundingClientRect().right > innerWidth || el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).display !== "inline";
      });
      expect(over, title).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), title).toBeLessThanOrEqual(320);
    }
  }
});

test("leaves the photograph of an author round", async ({ page }) => {
  await page.goto(FRONT);
  const photo = await page.locator(".stories > li > div").first().evaluate((words) => {
    const byline = document.querySelector(".lead .byline").cloneNode(true);
    byline.querySelector(".avatar").append(Object.assign(new Image(), { src: document.querySelector(".lead > img").src, alt: "" }));
    words.append(byline);
    const img = byline.querySelector("img");
    return [img.getBoundingClientRect().width, img.getBoundingClientRect().height, getComputedStyle(img).outlineStyle];
  });
  expect(photo).toEqual([32, 32, "none"]);
});
