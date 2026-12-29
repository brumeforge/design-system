import { expect, test } from "@playwright/test";

const box = (locator) => locator.boundingBox();

test.describe("a page to read", () => {
  test.use({ viewport: { width: 1400, height: 700 } });
  test.beforeEach(({ page }) => page.goto("/_site/docs/composants/page-reading.html"));

  test("the titles stay in sight beside the text, whose lines keep a readable width", async ({ page }) => {
    const contents = page.getByRole("navigation", { name: "Sur cette page" });
    const text = page.locator(".prose").first();
    const [list, prose] = await Promise.all([box(contents), box(text)]);
    expect(prose.width).toBeLessThanOrEqual(720);
    expect(list.x).toBeGreaterThan(prose.x + prose.width);

    await page.evaluate(() => {
      for (const block of document.querySelectorAll(".prose")) block.style.minHeight = "1500px";
      scrollTo(0, 1200);
    });
    await expect(contents.getByRole("link", { name: "Rendre" })).toBeInViewport({ ratio: 1 });
  });

  test("on a narrow screen, the text is alone", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 700 });
    await expect(page.getByRole("navigation", { name: "Sur cette page" })).toBeHidden();
    await expect(page.getByRole("heading", { name: "Rendre" })).toBeVisible();
  });

  test("the direction is written above the title of the page it leads to", async ({ page }) => {
    const link = page.getByRole("link", { name: "Ouvrir un compte" });
    const small = await box(link.locator("small"));
    const title = await link.evaluate((element) => {
      const range = document.createRange();
      range.selectNode(element.lastChild);
      return range.getBoundingClientRect().toJSON();
    });
    expect(title.y).toBeGreaterThanOrEqual(small.y + small.height - 2);
    expect(Math.abs(title.x - small.x)).toBeLessThan(1);
  });

  test("the next page is on the right, even alone", async ({ page }) => {
    const next = page.getByRole("link", { name: "Partager un prêt" });
    const edge = async () => {
      const [link, article] = await Promise.all([box(next), box(page.getByRole("article"))]);
      return article.x + article.width - link.x - link.width;
    };
    expect(await edge()).toBeLessThan(1);
    await page.getByRole("link", { name: "Ouvrir un compte" }).evaluate((link) => link.remove());
    expect(await edge()).toBeLessThan(1);
  });

  test("a component between two texts keeps its distance", async ({ page }) => {
    const [before, message, after] = await Promise.all(
      [page.locator(".prose").first(), page.locator(".message"), page.locator(".prose").last()].map(box),
    );
    expect(message.y - before.y - before.height).toBe(16);
    expect(after.y - message.y - message.height).toBe(32);
  });
});
