import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/disclosure.html";
const blocks = (page, example) => page.locator(".demo").nth(example).locator(".disclosure");

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the keyboard opens and closes it, and the arrow follows", async ({ page }) => {
    await page.goto(CARD);
    const block = blocks(page, 0);
    const [title, arrow, field] = [block.locator("summary"), block.locator("summary > .icon"), block.getByRole("textbox")];
    await expect(field).toBeHidden();
    await expect(arrow).toHaveCSS("rotate", "none");

    await title.press("Enter");
    await expect(field).toBeVisible();
    await expect(arrow).toHaveCSS("rotate", "90deg");

    await title.press("Space");
    await expect(field).toBeHidden();
    await expect(arrow).toHaveCSS("rotate", "none");
  });
});

test("opening a block leaves the others open", async ({ page }) => {
  await page.goto(CARD);
  const [first, second] = await blocks(page, 1).all();
  await first.locator("summary").click();
  await second.locator("summary").click();
  await expect(first.locator(":scope > :not(summary)")).toBeVisible();
  await expect(second.locator(":scope > :not(summary)")).toBeVisible();
});

test("a long title wraps beside the arrow, level with the content", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const block = blocks(page, 1).first();
  await block.locator("summary").evaluate((title) => title.lastChild.replaceWith("sauvegarde-".repeat(12)));
  await block.locator("summary").click();
  const edges = await block.evaluate((details) => {
    const [title, content] = [document.createRange(), document.createRange()];
    title.selectNode(details.querySelector("summary").lastChild);
    content.selectNodeContents(details.lastElementChild);
    return {
      arrow: details.querySelector(".icon").getBoundingClientRect().right,
      lines: new Set([...title.getClientRects()].map((line) => Math.round(line.top))).size,
      title: title.getBoundingClientRect().left,
      content: content.getBoundingClientRect().left,
    };
  });
  expect(edges.lines).toBeGreaterThan(1);
  expect(edges.title).toBeGreaterThanOrEqual(edges.arrow);
  expect(Math.abs(edges.content - edges.title)).toBeLessThan(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
