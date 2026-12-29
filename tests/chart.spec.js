import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { chart, insert } from "./insert.mjs";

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

  test("the name of the limit and the one of an event never meet", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/_site/docs/composants/dashboard.html");
    const texts = figure(page, "Temps de réponse").locator("svg text:is(.limit, .note)");
    await expect(texts).toHaveCount(2);
    const [limit, note] = await texts.evaluateAll((all) => all.map((text) => text.getBoundingClientRect().toJSON()));
    const [high, low] = limit.top < note.top ? [limit, note] : [note, limit];
    expect(high.bottom <= low.top + 2 || limit.right < note.left || note.right < limit.left).toBe(true);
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
    await expect(chart).toHaveAttribute("aria-valuetext", "lundi, 0 h à 3 h : 38 requêtes par heure");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(chart).toHaveAttribute("aria-valuetext", "mardi, 3 h à 6 h : 31 requêtes par heure");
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

  test("a chart that never comes says so under its own title", async ({ page }) => {
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    await page.route("**/traffic", (route) => route.fulfill({ status: 503, body: "Bad Gateway" }));
    await page.evaluate(() => {
      const chart = [...document.querySelectorAll("figure.chart")].find((one) => one.querySelector(".spinner"));
      chart.id = "traffic";
      return window.htmx.ajax("GET", "/traffic", { target: chart, swap: "outerHTML" });
    });
    await expect(page.locator("#traffic").getByRole("heading")).toHaveText("Trafic par service");
    await expect(page.locator("#traffic").getByText("Les mesures n’ont pas pu être lues.")).toBeVisible();
    await expect(page.locator("#traffic .spinner")).toHaveCount(0);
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

test.describe("with unusual data", () => {
  test.beforeEach(({ page }) => page.goto(CARD));
  const boxes = (locator) => locator.evaluateAll((all) => all.map((shape) => shape.getBBox()).map(({ y, height }) => ({ y, height })));

  test("negative parts are stacked below zero", async ({ page }) => {
    const block = await insert(page, chart("bars", ["A", "B"], { lundi: [-10, -20], mardi: [30, -30] }));
    const [first, second] = await boxes(block.locator(".bar"));
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
    // Two pixels of the first one are left to the ground.
    expect(Math.abs(second.height / (first.height + 2) - 2)).toBeLessThan(0.1);
  });

  test("a total too small for the scale still shows", async ({ page }) => {
    const block = await insert(page, chart("bars", ["A", "B"], { lundi: [200000, 10], mardi: [120, 60] }));
    await expect(block.locator(".bar")).toHaveCount(2);
  });

  test("the labels of the axis are exact", async ({ page }) => {
    const labels = (block) => block.locator('svg text[text-anchor="end"]').allTextContents();
    let block = await insert(page, chart("bars", ["A"], { lundi: [0.002], mardi: [0.004] }, 'data-unit="%"'));
    expect((await labels(block)).map((text) => text.replace(/\s/g, " "))).toEqual(["0", "0,001 %", "0,002 %", "0,003 %", "0,004 %"]);
    await block.evaluate((element) => element.remove());
    block = await insert(page, chart("bars", ["A"], { lundi: [1050000], mardi: [400000] }));
    expect(await labels(block)).toContain("1,25\u00a0M");
  });

  test("a line is dotted at both of its incomplete ends", async ({ page }) => {
    const block = await insert(page, chart("lines", ["A"], { "lundi*": [1], mardi: [2], mercredi: [3], "jeudi*": [2] }));
    await expect(block.locator(".line.partial")).toHaveCount(2);
    expect((await block.locator(".line:not(.partial)").getAttribute("d")).split("L")).toHaveLength(2);
  });

  test("a limit stays in the drawing, and is written in the table", async ({ page }) => {
    const caption = "<caption>Plancher : −50</caption>";
    const block = await insert(page, chart("lines", ["A"], { lundi: [-10], mardi: [-30] }, 'data-limit="-50"', caption));
    const { y, height } = await block.locator("line.limit").evaluate((line) => {
      const { height } = line.closest("svg").getBoundingClientRect();
      return { y: Number(line.getAttribute("y1")), height };
    });
    expect(y).toBeLessThan(height - 20);
    await expect(block.locator("text.limit")).toHaveText("Plancher : −50");
    await expect(block.getByRole("slider")).toHaveAccessibleDescription("Plancher : −50");
  });

  test("in a grid, a missing value is not a zero", async ({ page }) => {
    const data = { lundi: [0, null], mardi: [5, 10] };
    const block = await insert(page, chart("heat", ["0 h", "1 h"], data, 'data-unit="requêtes" data-missing="sans mesure" data-less="Moins" data-more="Plus"'));
    const colours = await block.locator(".plot .cell").evaluateAll((all) => all.map((cell) => getComputedStyle(cell).fill));
    expect(colours[0]).not.toBe(colours[1]);
    await block.getByRole("slider").focus();
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowRight");
    await expect(block.getByRole("slider")).toHaveAttribute("aria-valuetext", "lundi, 1 h : sans mesure");
  });

  test("the values that are read follow a change of width", async ({ page }) => {
    const requests = plot(page, "Requêtes par jour");
    await page.getByRole("button", { name: "Voir en tableau" }).first().focus();
    await page.keyboard.press("Tab");
    await page.setViewportSize({ width: 320, height: 640 });
    await expect.poll(async () => (await requests.boundingBox()).width).toBeLessThan(300);
    await expect(tip(page, "Requêtes par jour")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });

  test("leaves its shortcuts to the browser", async ({ page }) => {
    const requests = plot(page, "Requêtes par jour");
    await requests.focus();
    const before = await requests.getAttribute("aria-valuenow");
    await page.evaluate(() => addEventListener("keydown", (event) => (window.taken = event.defaultPrevented)));
    await requests.dispatchEvent("keydown", { key: "ArrowLeft", altKey: true });
    expect(await page.evaluate(() => window.taken)).toBe(false);
    await expect(requests).toHaveAttribute("aria-valuenow", before);
    // The link hears the click with its key, as if it were under the pointer.
    await page.evaluate(() =>
      document.querySelector("figure a").closest("figure").addEventListener("click", (event) => {
        if (!event.target.matches("a")) return;
        event.preventDefault();
        window.key = event.ctrlKey;
      }),
    );
    await requests.click({ modifiers: ["Control"] });
    expect(await page.evaluate(() => window.key)).toBe(true);
  });
});
