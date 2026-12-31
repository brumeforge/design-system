import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SCREEN = "/_site/docs/components/dashboard.html";
const plot = (page, title) => page.getByRole("slider", { name: title, exact: true });
const tip = (page, title) => plot(page, title).locator(".plot-tip");

test("the charts of a part are read together, those of the others stay quiet", async ({ page }) => {
  await page.goto(SCREEN);
  await plot(page, "Requests per week").hover();
  const [week] = (await tip(page, "Requests per week").locator("b").first().textContent()).split(" (");
  await expect(tip(page, "People signed in")).toContainText(week);
  await expect(tip(page, "Daily traffic by service")).toContainText(week);
  await expect(tip(page, "Response time")).toBeHidden();
  await page.mouse.move(0, 0);
  await expect(tip(page, "People signed in")).toBeHidden();
});

for (const [width, side] of [
  [1400, true],
  [900, false],
  [320, false],
]) {
  test(`the main chart has the others ${side ? "beside" : "under"} it, ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto(SCREEN);
    const [main, next] = await Promise.all(
      ["Requests per week", "People signed in"].map((title) => plot(page, title).boundingBox()),
    );
    expect(next.x > main.x + main.width).toBe(side);
    expect(next.y > main.y + main.height).toBe(!side);
    // Side by side, both drawings start at the same height.
    if (side) expect(Math.abs(next.y - main.y)).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
}

test("the values of a service cover neither its line nor the edge of its part", async ({ page }) => {
  await page.goto(SCREEN);
  // What stands beside it would leave it room.
  await page.locator(".board-side", { has: page.locator(".ranking") }).evaluate((element) => element.remove());
  for (const service of ["Photos", "Documents", "Mail"]) {
    const line = plot(page, `${service}, Last 90 days`);
    await line.focus();
    await page.keyboard.press("Home");
    const [days, values] = [await line.boundingBox(), await line.locator(".plot-tip").boundingBox()];
    expect(values.y >= days.y + days.height || values.y + values.height <= days.y).toBe(true);
    const part = await page.locator(".board", { has: line }).boundingBox();
    expect(values.y + values.height).toBeLessThanOrEqual(part.y + part.height);
  }
});

for (const colorScheme of ["light", "dark"]) {
  test(`the whole screen has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(SCREEN);
    await expect(page.locator(".plot > svg").first()).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}

test("with htmx, a choice replaces the charts and keeps the focus", async ({ page }) => {
  await page.goto(SCREEN);
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  const asked = [];
  let release;
  await page.route("**/overview?*", async (route) => {
    const query = new URL(route.request().url()).searchParams;
    asked.push(`${query.get("group")} ${query.get("from")} ${query.get("to")} ${query.get("hours")}`);
    await new Promise((resolve) => (release = resolve));
    const levels = query.get("hours") ? ["minute", "five"] : ["day", "week", "month"];
    const checked = levels.includes(query.get("group")) ? query.get("group") : levels[0];
    const radios = levels.map(
      (level) => `<label><input type="radio" name="group" value="${level}"${level === checked ? " checked" : ""}>${level}</label>`,
    );
    const body = `${await page.evaluate(() => window.answer)}
      <div id="overview-levels" hx-swap-oob="innerMorph">${radios.join("")}</div>`;
    return route.fulfill({ contentType: "text/html", body: body.replaceAll("Requests per week", `Requests per ${checked}`) });
  });
  await page.evaluate(async (screen) => {
    const text = await (await fetch(screen)).text();
    window.answer = new DOMParser().parseFromString(text, "text/html").querySelector("#overview").innerHTML;
    const form = document.querySelector(".board-top");
    for (const [name, value] of Object.entries({
      "hx-get": "/overview",
      "hx-trigger": "submit, input delay:300ms",
      "hx-sync": "this:replace",
      "hx-target": "#overview",
      "hx-indicator": "#overview",
    }))
      form.setAttribute(name, value);
    window.htmx.process(form);
  }, SCREEN);

  await page.getByRole("radio", { name: "Month" }).check();
  // The answer is late: the old figures step back, and the wait is written.
  await expect(page.getByText("Calculating")).toBeVisible();
  await expect(page.locator(".plot > svg").first()).toHaveCSS("opacity", "0.45");
  release();
  await expect(plot(page, "Requests per month").locator(".bar").first()).toBeVisible();
  await expect(page.getByRole("radio", { name: "month" })).toBeFocused();
  await expect(page.getByText("Calculating")).toBeHidden();

  await page.locator(".period [popovertarget]").first().click();
  release = null;
  await page.getByRole("button", { name: "Last hour" }).click();
  await expect.poll(() => release).not.toBeNull();
  release();
  await expect(plot(page, "Requests per minute").locator(".bar").first()).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(2);
  expect(asked).toEqual(["month 2026-10-01 2026-12-31 ", "month 2026-12-28 2026-12-28 13:00-14:00"]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("everything can be read, and the form can be sent", async ({ page }) => {
    await page.goto(SCREEN);
    await expect(page.getByRole("table", { includeHidden: false })).toHaveCount(8);
    await expect(page.getByRole("button", { name: "Apply" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "View as table" })).toHaveCount(0);
  });
});

test("a cell takes the whole width when it is asked to", async ({ page }) => {
  await page.goto(SCREEN);
  const board = page.locator(".board").first();
  await board.locator("figure").first().evaluate((cell) => cell.classList.replace("board-main", "board-wide"));
  const [cell, whole] = [await board.locator("figure").first().boundingBox(), await board.boundingBox()];
  expect(Math.abs(cell.width - whole.width)).toBeLessThanOrEqual(2);
});

test("without a frame, the text of the cells lines up with the title above them", async ({ page }) => {
  await page.goto("/_site/docs/components/board.html");
  const board = page.locator(".board-plain");
  for (const width of [390, 750, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const lefts = await board.evaluate((board) => [board.previousElementSibling, board.querySelector("h3")].map((el) => el.getBoundingClientRect().left));
    expect(Math.abs(lefts[0] - lefts[1]), `${width} px`).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width} px`).toBeLessThanOrEqual(width);
  }
});
