import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/snippet.html";
const CODE = '<button class="btn btn-primary" type="button">Enregistrer le profil</button>';
const example = (page, index = 0) => page.locator(".demo").nth(index).locator(":scope > *").last();
const copy = (snippet) => snippet.getByRole("button", { name: "Copier", exact: true });
const copied = (snippet) => snippet.getByRole("button", { name: "Copié", exact: true });

// The clipboard belongs to the machine: the page gets another one.
const setClipboard = (page, clipboard) =>
  page.addInitScript(`Object.defineProperty(navigator, "clipboard", { value: ${clipboard} })`);
const WORKING = "{ writeText: async (text) => { window.copied = text } }";

test("copies a folded code without unfolding it, says so, then is ready again", async ({ page }) => {
  await setClipboard(page, WORKING);
  await page.goto(CARD);
  const snippet = example(page);
  await copy(snippet).press("Enter");

  await expect(copied(snippet)).toBeFocused();
  await expect(copied(snippet).locator("use")).toHaveAttribute("href", /#check$/);
  await expect(snippet.getByRole("status")).toHaveText("Copié");
  expect(await page.evaluate(() => window.copied)).toBe(CODE);
  await expect(snippet.locator("pre")).toBeHidden();

  await expect(copy(snippet)).toBeVisible();
  await expect(copy(snippet).locator("use")).toHaveAttribute("href", /#copy$/);
  await expect(snippet.getByRole("status")).toBeEmpty();
});

test("unfolds with the keyboard, then leads to the code and its copy", async ({ page, browserName }) => {
  await page.goto(CARD);
  const snippet = example(page);
  await snippet.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(snippet.locator("pre")).toBeVisible();
  // Safari skips buttons with Tab unless its user asks for them.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  await page.keyboard.press(tab);
  await expect(snippet.locator("pre")).toBeFocused();
  await page.keyboard.press(tab);
  await expect(copy(snippet)).toBeFocused();
});

test.describe("with several files", () => {
  const files = (page) => example(page, 1).locator(".snippet").all();
  const top = async (snippet) => (await snippet.locator("summary").boundingBox()).y;

  test("opens one at a time from a single bar, with its copy", async ({ page }) => {
    await setClipboard(page, WORKING);
    await page.goto(CARD);
    const [template, view] = await files(page);
    expect(await top(view)).toBe(await top(template));
    await expect(template.locator("pre")).toBeHidden();
    await expect(copy(template)).toBeHidden();

    await template.locator("summary").click();
    await expect(copy(template)).toBeVisible();
    await view.locator("summary").press("Enter");
    await expect(view.locator("pre")).toBeVisible();
    await expect(template.locator("pre")).toBeHidden();
    await expect(copy(template)).toBeHidden();
    const [code, bar] = [await view.locator("pre").boundingBox(), await example(page, 1).boundingBox()];
    expect(code.width).toBeGreaterThan(bar.width - 4);

    await expect(copy(view)).toHaveAccessibleDescription("views.py");
    await copy(view).click();
    await expect(copied(view)).toBeVisible();
    expect(await page.evaluate(() => window.copied)).toMatch(/^def profile\(request\):\n {4}return/);

    await view.locator("summary").click();
    await expect(view.locator("pre")).toBeHidden();
  });

  test("gives each file a row on a phone, with its copy in reach", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(CARD);
    const [template, view] = await files(page);
    expect(await top(view)).toBeGreaterThan(await top(template));
    await expect(copy(template)).toBeVisible();
    await expect(copy(view)).toBeVisible();
  });

  test("shows the first one when there is no result", async ({ page }) => {
    await page.goto(CARD);
    const [first, second] = await example(page, 2).locator(".snippet").all();
    await expect(first.locator("pre")).toBeVisible();
    await expect(second.locator("pre")).toBeHidden();
  });
});

test("keeps the name of a copy reduced to its icon", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const button = copy(example(page, 3));
  await expect(button).toBeVisible();
  expect((await button.boundingBox()).width).toBeLessThan(60);
});

test("a second copy shows for as long as the first", async ({ page }) => {
  await setClipboard(page, WORKING);
  await page.clock.install();
  await page.goto(CARD);
  const snippet = example(page);
  await copy(snippet).click();
  await expect(copied(snippet)).toBeVisible();
  await page.clock.runFor(1500);
  await copied(snippet).click();
  await page.clock.runFor(1500);
  await expect(copied(snippet)).toBeVisible();
  await page.clock.runFor(600);
  await expect(copy(snippet)).toBeVisible();
});

for (const [index, title] of [
  [1, "summary"],
  [4, "figcaption"],
]) {
  test(`a long name in a ${title} wraps beside the copy`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(CARD);
    const snippet = page.locator(".demo").nth(index).locator(".snippet").first();
    const name = snippet.locator(`${title} code`);
    await name.evaluate((code) => (code.textContent = "templates/accounts/partials/notification_settings_form.html"));
    const [text, button] = [await name.boundingBox(), await copy(snippet).boundingBox()];
    expect(text.x + text.width).toBeLessThanOrEqual(button.x);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test("looks the same in a long text", async ({ page }) => {
  await page.goto(CARD);
  const looks = () =>
    page.locator(".demo :is(summary, figcaption, pre, pre code, summary code, figcaption code)").evaluateAll((parts) =>
      parts.map((part) => {
        const { margin, padding, color, backgroundColor, font } = getComputedStyle(part);
        return [part.tagName, margin, padding, color, backgroundColor, font];
      }),
    );
  const alone = await looks();
  await page.locator(".demo").evaluateAll((demos) => demos.forEach((demo) => demo.classList.add("prose")));
  expect(await looks()).toEqual(alone);
});

test.describe("on a page without a clipboard", () => {
  for (const works of [true, false]) {
    test(`${works ? "copies the old way" : "never claims a copy that failed"}, with the code in sight`, async ({ page }) => {
      await setClipboard(page, "undefined");
      await page.addInitScript((works) => {
        document.execCommand = () => {
          window.copied = getSelection().toString();
          return works;
        };
      }, works);
      await page.goto(CARD);
      const snippet = example(page);
      await copy(snippet).click();
      await expect.poll(() => page.evaluate(() => window.copied?.trim())).toBe(CODE);
      await expect(snippet.locator("pre")).toBeVisible();
      await expect(works ? copied(snippet) : copy(snippet)).toBeVisible();
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("unfolds, and shows no button that would do nothing", async ({ page }) => {
    await page.goto(CARD);
    const snippet = example(page);
    await snippet.locator("summary").click();
    await expect(snippet.locator("pre")).toBeVisible();
    await expect(copy(snippet)).toBeHidden();
  });
});

test("the site folds the code of each example, exactly as the card writes it", async ({ page }) => {
  await setClipboard(page, WORKING);
  await page.goto("/_site/docs/composants/switch.html");
  const block = page.locator("main .snippets").first();
  await expect(block.getByRole("switch").first()).toBeVisible();
  await expect(block.locator("pre")).toBeHidden();
  await block.getByRole("button", { name: "Copy" }).click();
  await expect(block.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => window.copied)).toMatch(
    /^<label class="switch"><input type="checkbox" role="switch" name="new-device" checked><span>[^]*<\/label>$/,
  );
});
