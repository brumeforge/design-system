import { expect, test } from "@playwright/test";
import { insert } from "./insert.mjs";

const CARD = "/_site/docs/composants/ranking.html";
const ranking = (page) => page.getByRole("table", { name: "Les pages les plus lentes" });

test("each bar is as long as its figure says, in one colour", async ({ page }) => {
  await page.goto(CARD);
  const bars = ranking(page).locator(".ranking-bar > i");
  await expect(bars).toHaveCount(5);
  const drawn = await bars.evaluateAll((all) =>
    all.map((bar) => ({
      width: bar.getBoundingClientRect().width,
      value: Number(bar.closest("td").dataset.value),
      color: getComputedStyle(bar).backgroundColor,
    })),
  );
  for (const { width, value, color } of drawn) {
    expect(Math.abs(width / drawn[0].width - value / 1840)).toBeLessThan(0.01);
    expect(color).toBe("rgb(22, 104, 245)");
  }
});

for (const width of [1200, 320]) {
  test(`a bar never runs into its figure, ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto(CARD);
    const [bar, figure] = await ranking(page)
      .locator("td")
      .first()
      .evaluate((cell) => {
        const text = document.createRange();
        text.selectNodeContents(cell.lastChild);
        return [cell.querySelector("i"), text].map((part) => part.getBoundingClientRect().toJSON());
      });
    expect(bar.width).toBeGreaterThan(100);
    expect(bar.right).toBeLessThan(figure.left);
    expect(Math.abs((bar.top + bar.bottom) / 2 - (figure.top + figure.bottom) / 2)).toBeLessThan(3);
  });
}

test("an amount below zero has no bar", async ({ page }) => {
  await page.goto(CARD);
  const row = (name, value) => `<tr><th scope="row">${name}</th><td data-value="${value}">${value} €</td></tr>`;
  const block = await insert(
    page,
    `<table class="ranking"><caption>Essai</caption><tbody>${row("Courses", 100)}${row("Avoir", -40)}</tbody></table>`,
  );
  const [first, last] = await block.locator("i").evaluateAll((all) => all.map((bar) => bar.getBoundingClientRect().width));
  expect(first).toBeGreaterThan(100);
  expect(last).toBeLessThanOrEqual(2);
});

test("in a narrow column, the note keeps its title", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const title = page.getByRole("columnheader", { name: "Contre 2025" });
  const [head, note] = await Promise.all([title, page.getByRole("cell", { name: "+27" })].map((cell) => cell.boundingBox()));
  expect(Math.abs(head.x + head.width - note.x - note.width)).toBeLessThan(2);
});

test("in a narrow column, a name has the whole width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const name = page.getByRole("rowheader", { name: "Import d’un dossier partagé" });
  const [cell, row] = await Promise.all([name, page.locator("tr", { has: name })].map((part) => part.boundingBox()));
  expect(Math.abs(cell.width - row.width)).toBeLessThan(1);
});
