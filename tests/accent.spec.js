import { readdirSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CLOUDS = readdirSync("logos")
  .filter((file) => /^[a-z]+\.svg$/.test(file))
  .map((file) => file.slice(0, -4))
  .sort();
const ACCENTS = [...readFileSync("brume/brume.css", "utf8").matchAll(/^ {2}\[data-accent="(\w+)"\] \{/gm)].map((m) => m[1]);

// Minimum contrast of WCAG 2.2 AA: 4.5 for text, 3 for charts.
const PAIRS = [
  ["on-accent", "accent", 4.5],
  ["accent", "ground", 3],
  ...["canvas", "ground", "ground-muted", "pill", "selection"].map((ground) => ["link", ground, 4.5]),
  ...["ink", "ink-muted"].map((text) => [text, "selection", 4.5]),
];
const CARD = "/_site/docs/composants/table.html";

const dress = (page, accent) => page.evaluate((name) => (document.documentElement.dataset.accent = name), accent);

test("each logo has its accent", () => {
  expect(ACCENTS).toEqual(CLOUDS);
});

for (const colorScheme of ["light", "dark"]) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("every accent keeps readable pairs", async ({ page }) => {
      await page.goto("/_site/docs/composants/btn.html");
      const tooWeak = await page.evaluate(
        ([accents, pairs]) => {
          const probe = document.body.appendChild(document.createElement("i"));
          const luminance = (token) => {
            probe.style.color = `var(--${token})`;
            const [r, g, b] = getComputedStyle(probe)
              .color.match(/\d+/g)
              .map((v) => v / 255)
              .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          return accents.flatMap((accent) => {
            document.documentElement.dataset.accent = accent;
            return pairs
              .map(([a, b, minimum]) => {
                const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
                return { accent, a, b, minimum, ratio: (high + 0.05) / (low + 0.05) };
              })
              .filter(({ ratio, minimum }) => ratio < minimum);
          });
        },
        [CLOUDS, PAIRS],
      );
      expect(tooWeak).toEqual([]);
    });

    // Its ground mixes two colours of the accent: the pairs above do not cover it.
    test("the information badge of a chosen row stays readable", async ({ page }) => {
      await page.goto(CARD);
      await page.getByRole("checkbox", { name: "Choisir Jeanne Petit" }).check();
      for (const accent of CLOUDS) {
        await dress(page, accent);
        const { violations } = await new AxeBuilder({ page }).include("form.table tbody").withRules("color-contrast").analyze();
        expect(violations, accent).toEqual([]);
      }
    });
  });
}

test("a chart of one series takes the accent, the others keep their palette", async ({ page }) => {
  // The colour of the first series of each chart, in the order of the card.
  const colors = () =>
    page.locator(".demo .chart").evaluateAll((charts) =>
      charts.map((chart) => {
        const several = chart.querySelectorAll("thead th").length > 2;
        const one = chart.dataset.chart === "heat" || !several;
        return { one, color: getComputedStyle(chart).getPropertyValue("--chart") };
      }),
    );
  const resolve = (token) =>
    page.evaluate((name) => getComputedStyle(document.documentElement).getPropertyValue(`--${name}`), token);

  await page.goto("/_site/docs/composants/chart.html");
  await dress(page, "pileus");
  const [accent, palette] = [await resolve("accent"), await resolve("chart")];
  expect(accent).not.toBe(palette);

  const drawn = await colors();
  expect(new Set(drawn.map(({ one }) => one)).size).toBe(2);
  for (const { one, color } of drawn) expect(color).toBe(one ? accent : palette);
});

for (const [card, selector, token] of [
  ["ranking", ".ranking-bar > i", "accent"],
  ["share", ".share-bar > i:first-child", "chart"],
]) {
  test(`${card}: the bars take the ${token} colour`, async ({ page }) => {
    await page.goto(`/_site/docs/composants/${card}.html`);
    await dress(page, "pileus");
    const colors = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("i"));
      return Object.fromEntries(
        ["accent", "chart"].map((name) => {
          probe.style.color = `var(--${name})`;
          return [name, getComputedStyle(probe).color];
        }),
      );
    });
    expect(colors.accent).not.toBe(colors.chart);
    await expect(page.locator(selector).first()).toHaveCSS("background-color", colors[token]);
  });
}

test("information stays blue, whatever the accent", async ({ page }) => {
  await page.goto("/_site/docs/composants/message.html");
  const message = page.locator(".message-info").first();
  const colors = () => message.evaluate((element) => [getComputedStyle(element).color, getComputedStyle(element).backgroundColor]);
  for (const accent of CLOUDS) {
    await dress(page, accent);
    expect(await colors(), accent).toEqual(["rgb(0, 81, 204)", "rgb(220, 233, 255)"]);
  }
});
