import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const SCREEN = "/_site/docs/composants/dashboard.html";
const plot = (page, title) => page.getByRole("slider", { name: title, exact: true });
const tip = (page, title) => plot(page, title).locator(".plot-tip");

test("the charts of a part are read together, those of the others stay quiet", async ({ page }) => {
  await page.goto(SCREEN);
  await plot(page, "Requêtes par semaine").hover();
  const [week] = (await tip(page, "Requêtes par semaine").locator("b").first().textContent()).split(" (");
  await expect(tip(page, "Personnes connectées")).toContainText(week);
  await expect(tip(page, "Trafic quotidien par service")).toContainText(week);
  await expect(tip(page, "Temps de réponse")).toBeHidden();
  await page.mouse.move(0, 0);
  await expect(tip(page, "Personnes connectées")).toBeHidden();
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
      ["Requêtes par semaine", "Personnes connectées"].map((title) => plot(page, title).boundingBox()),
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
  for (const service of ["Photos", "Documents", "Messagerie"]) {
    const line = plot(page, `${service}, 90 derniers jours`);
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
    return route.fulfill({ contentType: "text/html", body: body.replaceAll("Requêtes par semaine", `Requêtes par ${checked}`) });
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

  await page.getByRole("radio", { name: "Mois" }).check();
  // The answer is late: the old figures step back, and the wait is written.
  await expect(page.getByText("Calcul en cours")).toBeVisible();
  await expect(page.locator(".plot > svg").first()).toHaveCSS("opacity", "0.45");
  release();
  await expect(plot(page, "Requêtes par month").locator(".bar").first()).toBeVisible();
  await expect(page.getByRole("radio", { name: "month" })).toBeFocused();
  await expect(page.getByText("Calcul en cours")).toBeHidden();

  await page.locator(".period [popovertarget]").first().click();
  release = null;
  await page.getByRole("button", { name: "Dernière heure" }).click();
  await expect.poll(() => release).not.toBeNull();
  release();
  await expect(plot(page, "Requêtes par minute").locator(".bar").first()).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(2);
  expect(asked).toEqual(["month 2026-10-01 2026-12-31 ", "month 2026-12-28 2026-12-28 13:00-14:00"]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("everything can be read, and the form can be sent", async ({ page }) => {
    await page.goto(SCREEN);
    await expect(page.getByRole("table", { includeHidden: false })).toHaveCount(8);
    await expect(page.getByRole("button", { name: "Appliquer" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Voir en tableau" })).toHaveCount(0);
  });
});

test("a cell takes the whole width when it is asked to", async ({ page }) => {
  await page.goto(SCREEN);
  const board = page.locator(".board").first();
  await board.locator("figure").first().evaluate((cell) => cell.classList.replace("board-main", "board-wide"));
  const [cell, whole] = [await board.locator("figure").first().boundingBox(), await board.boundingBox()];
  expect(Math.abs(cell.width - whole.width)).toBeLessThanOrEqual(2);
});
