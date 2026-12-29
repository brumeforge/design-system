import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/chart.html";
const figure = (page, title) => page.locator("figure.chart", { has: page.getByRole("heading", { name: title, exact: true }) });
const plot = (page, title) => page.getByRole("slider", { name: title, exact: true });
const tip = (page, title) => plot(page, title).locator(".plot-tip");
const switchOf = (page, title) => figure(page, title).locator("[data-chart-switch]");

test.describe("on the card", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(CARD);
    await expect(page.locator(".plot > svg").first()).toBeVisible();
  });

  for (const title of ["Dépenses par mois", "Ce qu’il reste par mois"]) {
    test(`draws what the table says, on a scale that starts from zero: ${title}`, async ({ page }) => {
      const { bars, rows, zero } = await figure(page, title).evaluate((element) => ({
        rows: [...element.querySelectorAll("td:nth-child(2)")].map((cell) => Number(cell.dataset.value)),
        bars: [...element.querySelectorAll(".bar")].map((bar) => bar.getBBox()).map(({ y, height }) => ({ y, height })),
        zero: Number(element.querySelector(".axis").getAttribute("y1")),
      }));
      expect(bars).toHaveLength(rows.length);
      const scale = bars[0].height / rows[0];
      bars.forEach(({ y, height }, i) => {
        expect(Math.abs(height - Math.abs(rows[i]) * scale)).toBeLessThan(1);
        // Above zero or below it, never across.
        expect(Math.abs((rows[i] > 0 ? y + height : y) - zero)).toBeLessThan(1);
      });
    });
  }

  test("the legend takes the names and the colours of the table", async ({ page }) => {
    const legend = figure(page, "Requêtes par jour").locator(".legend");
    await expect(legend.locator("li")).toHaveText(["Réussies", "En échec"]);
    await expect(legend.locator("li").last()).toHaveAttribute("data-series", "fail");
    await expect(figure(page, "Ce qu’il reste par mois").locator(".legend")).toHaveCount(0);
  });

  test("a missing measure breaks the line, and is said", async ({ page }) => {
    const lines = figure(page, "Temps de réponse").locator('.line:not(.partial)[data-series="1"]');
    // Eight days, then four: none of the points between them is drawn at zero.
    const points = await lines.evaluateAll((all) => all.map((line) => line.getAttribute("d").split("L").length));
    expect(points.sort()).toEqual([4, 8]);
    await plot(page, "Temps de réponse").focus();
    await page.keyboard.press("Home");
    for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
    await expect(plot(page, "Temps de réponse")).toHaveAttribute(
      "aria-valuetext",
      /^mardi 22 décembre, 95\s% des requêtes sans mesure, Médiane sans mesure$/,
    );
  });

  test("a period that is not over looks different", async ({ page }) => {
    await expect(figure(page, "Requêtes par jour").locator(".bar.partial")).toHaveCount(1);
    await expect(figure(page, "Temps de réponse").locator(".line.partial")).toHaveCount(2);
  });

  test("the arrows read one period after the other, Escape closes the values", async ({ page }) => {
    const chart = plot(page, "Requêtes par jour");
    await page.getByRole("button", { name: "Voir en tableau" }).first().focus();
    await page.keyboard.press("Tab");
    await expect(chart).toBeFocused();
    await expect(tip(page, "Requêtes par jour")).toContainText("lundi 28 décembre (en cours)");
    await page.keyboard.press("ArrowRight");
    await expect(chart).toHaveAttribute("aria-valuenow", "14");
    await page.keyboard.press("Home");
    await expect(tip(page, "Requêtes par jour")).toHaveText(/lundi 14 décembre15\s859Réussies31En échec/);
    await expect(chart).toHaveAttribute("aria-valuetext", /^lundi 14 décembre, Réussies 15\s859, En échec 31$/);
    await page.keyboard.press("Escape");
    await expect(tip(page, "Requêtes par jour")).toBeHidden();
  });

  test("the values stay inside the drawing, whatever the place", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const chart = plot(page, "Requêtes par jour");
    await chart.focus();
    await page.keyboard.press("Home");
    for (let i = 0; i < 15; i++) {
      const [outer, inner] = [await chart.boundingBox(), await tip(page, "Requêtes par jour").boundingBox()];
      expect(inner.x).toBeGreaterThanOrEqual(outer.x - 1);
      expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width + 1);
      await page.keyboard.press("ArrowRight");
    }
  });

  test("a click or Enter follows the link of the period", async ({ page }) => {
    const chart = plot(page, "Requêtes par jour");
    const { width, height } = await chart.boundingBox();
    await chart.click({ position: { x: width - 10, y: height / 2 } });
    await expect(page).toHaveURL(/\?day=2026-12-28$/);
    await chart.focus();
    await page.keyboard.press("Home");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\?day=2026-12-14$/);
  });

  test("the pointer shows the values and takes them away", async ({ page }) => {
    await plot(page, "Temps de réponse").hover();
    await expect(tip(page, "Temps de réponse")).toContainText("lundi 21 décembre");
    await page.mouse.move(0, 0);
    await expect(tip(page, "Temps de réponse")).toBeHidden();
  });

  test("the table takes the place of the drawing, and nothing moves", async ({ page }) => {
    const chart = figure(page, "Quand le service est utilisé");
    const button = switchOf(page, "Quand le service est utilisé");
    const { height } = await chart.boundingBox();
    await button.click();
    await expect(chart.getByRole("table")).toBeVisible();
    await expect(chart.getByRole("slider")).toBeHidden();
    expect((await chart.boundingBox()).height).toBe(height);
    await expect(button).toHaveText("Voir le graphique");
    await button.click();
    await expect(chart.getByRole("table")).toBeHidden();
    await expect(button).toHaveText("Voir en tableau");
  });

  test("in a grid, the arrows change the hour and the day", async ({ page }) => {
    const chart = plot(page, "Quand le service est utilisé");
    await chart.focus();
    await page.keyboard.press("Home");
    await expect(chart).toHaveAttribute("aria-valuetext", "lundi, 0 h à 3 h : 38 requêtes");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(chart).toHaveAttribute("aria-valuetext", "mardi, 3 h à 6 h : 31 requêtes");
    await expect(chart.locator(".lit")).toHaveCount(1);
  });

  test("has no defect that axe can find once the tables show", async ({ page }) => {
    for (const button of await page.locator("[data-chart-switch]").all()) await button.click();
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });

  test("draws what htmx brings, once", async ({ page }) => {
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    const answer = await page.evaluate(async (card) => {
      const text = await (await fetch(card)).text();
      const found = new DOMParser().parseFromString(text, "text/html").querySelector("figure[data-chart]");
      found.querySelector("h3").textContent = "Requêtes par semaine";
      return found.outerHTML;
    }, CARD);
    await page.route("**/week", (route) => route.fulfill({ contentType: "text/html", body: answer }));
    const before = await page.locator(".plot").count();
    await page.evaluate(() => {
      document.querySelector("figure[data-chart]").id = "old";
      return window.htmx.ajax("GET", "/week", { target: "#old", swap: "outerHTML" });
    });
    await expect(plot(page, "Requêtes par semaine").locator(".bar").first()).toBeVisible();
    await expect(page.locator(".plot")).toHaveCount(before);
  });

  test("a chart without rows leaves its table, and the others are drawn", async ({ page }) => {
    const drawn = await page.locator(".plot").count();
    await page.route("**/chart.html", async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(/(<div class="snippets-result demo">[\s\S]*?<tbody>)[\s\S]*?(<\/tbody>)/, "$1$2");
      return route.fulfill({ response, body });
    });
    await page.reload();
    await expect(page.locator(".plot")).toHaveCount(drawn - 1);
    await expect(figure(page, "Requêtes par jour").getByRole("table")).toBeVisible();
  });
});

test.describe("with a finger", () => {
  test.use({ hasTouch: true });

  test("a touch reads the values without leaving, another one closes them", async ({ page }) => {
    await page.goto(CARD);
    const chart = plot(page, "Requêtes par jour");
    await chart.tap();
    await expect(tip(page, "Requêtes par jour")).toContainText("lundi 21 décembre");
    expect(new URL(page.url()).search).toBe("");
    await page.getByRole("heading", { level: 1 }).tap();
    await expect(tip(page, "Requêtes par jour")).toBeHidden();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the tables are read, and no button does nothing", async ({ page }) => {
    await page.goto(CARD);
    await expect(figure(page, "Requêtes par jour").getByRole("table")).toBeVisible();
    await expect(switchOf(page, "Requêtes par jour")).toBeHidden();
  });
});
