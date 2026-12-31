import { expect, test } from "@playwright/test";

const LINE = `<li class="outcome" id="line" tabindex="-1" autofocus><svg class="icon" aria-hidden="true"></svg><div><strong>Order 7 is archived</strong></div><button class="btn" type="button">Undo</button></li>`;

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/components/outcome.html");
});

test("brought by htmx in the place of its line, it takes the focus, and Tab goes to its action", async ({ page }) => {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  await page.route("**/archive", (route) => route.fulfill({ contentType: "text/html", body: LINE }));
  await page.evaluate(() => {
    const line = document.querySelector(".rows > li");
    line.id = "line";
    line.innerHTML = '<button hx-post="/archive" hx-target="#line" hx-swap="outerHTML">Archive</button>';
    window.htmx.process(line);
  });
  await page.getByRole("button", { name: "Archive", exact: true }).press("Enter");
  await expect(page.locator("#line.outcome")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#line .btn")).toBeFocused();
});

test("dashed when the thing is gone, not when it is still there", async ({ page }) => {
  const line = (selector) => page.locator(selector).first().evaluate((one) => getComputedStyle(one, "::before").borderTopStyle);
  expect(await line(".rows > .outcome:not(.outcome-danger)")).toBe("dashed");
  expect(await line(".table .outcome")).toBe("dashed");
  expect(await line(".outcome-danger")).toBe("none");
});

test("in a list, it is as tall as the line it takes the place of", async ({ page }) => {
  const [line, outcome] = await page.locator(".rows").first().locator("> li").evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
  expect(Math.abs(line - outcome)).toBeLessThanOrEqual(1);
});

test("on a phone, the text stays beside its icon and the action stands under the text, in a list as in a table", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const all = page.locator(".outcome:has(.btn)");
  await expect(all).toHaveCount(3);
  for (const outcome of await all.all()) {
    const [icon, text, button, line] = await Promise.all([".icon", "div", ".btn", ":scope"].map((part) => outcome.locator(part).first().boundingBox()));
    expect(text.x).toBeGreaterThan(icon.x + icon.width);
    expect(Math.abs(button.x - text.x)).toBeLessThanOrEqual(1);
    expect(button.y).toBeGreaterThanOrEqual(text.y + text.height);
    const list = await outcome.locator("xpath=ancestor::*[contains(@class, 'rows') or @class='table'][1]").boundingBox();
    expect(list.width - line.width).toBeLessThanOrEqual(2);
  }
});
