import { expect, test } from "@playwright/test";
import { insert } from "./insert.mjs";

const CARD = "/_site/docs/components/ranking.html";
const ranking = (page) => page.getByRole("table", { name: "The slowest pages" });

test("each bar is as long as its figure says, in one colour", async ({ page }) => {
  await page.goto(CARD);
  const bars = ranking(page).locator(".ranking-bar > i");
  await expect(bars).toHaveCount(5);
  const drawn = await bars.evaluateAll((all) =>
    all.map((bar) => ({
      width: bar.getBoundingClientRect().width,
      value: Number(bar.closest("td").querySelector("data").value),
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

test("a tiny amount still shows, an amount below zero has no bar", async ({ page }) => {
  await page.goto(CARD);
  const row = (name, value) => `<tr><th scope="row">${name}</th><td data-value="${value}">€${value}</td></tr>`;
  const block = await insert(
    page,
    `<table class="ranking"><caption>Test</caption><tbody>${row("Groceries", 100)}${row("Stamps", 0.1)}${row("Refund", -40)}</tbody></table>`,
  );
  const [first, tiny, last] = await block.locator("i").evaluateAll((all) => all.map((bar) => bar.getBoundingClientRect().width));
  expect(first).toBeGreaterThan(100);
  expect(tiny).toBe(2);
  expect(last).toBe(0);
});

test("in a narrow column, the note keeps its title", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const title = page.getByRole("columnheader", { name: "Versus 2025" });
  const [head, note] = await Promise.all([title, page.getByRole("cell", { name: "+27" })].map((cell) => cell.boundingBox()));
  expect(Math.abs(head.x + head.width - note.x - note.width)).toBeLessThan(2);
});

test("in a narrow column, a name has the whole width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const name = page.getByRole("rowheader", { name: "Import of a shared folder" });
  const [cell, row] = await Promise.all([name, page.locator("tr", { has: name })].map((part) => part.boundingBox()));
  expect(Math.abs(cell.width - row.width)).toBeLessThan(1);
});

// Two names of code, one long, with or without a note, in a column of the given width.
async function routes(page, width, name, note = "") {
  await page.goto(CARD);
  const row = (name, value) => `<tr><th scope="row"><a href="?page">${name}</a></th><td data-value="${value}">${value} ms</td>${note}</tr>`;
  const block = await insert(page, `<table class="ranking"><caption>Test</caption><tbody>${row(name, 123456)}${row("GET /", 96)}</tbody></table>`);
  // The size of a screen: the text of a card is larger.
  await block.evaluate((element, width) => (element.style.cssText = `width: ${width}px; font-size: 14px`), width);
  return block;
}

for (const width of [410, 440, 480]) {
  test(`a long name of code is not cut, ${width} px wide`, async ({ page }) => {
    const block = await routes(page, width, "create_image_thumbnails");
    const lines = await block.locator("tbody a").first().evaluate((link) => link.getClientRects().length);
    expect(lines).toBe(1);
    expect((await block.locator(".ranking-bar > i").first().boundingBox()).width).toBeGreaterThan(90);
  });
}

for (const width of [288, 401, 440]) {
  test(`a name that never breaks stays in its column, ${width} px wide`, async ({ page }) => {
    const name = "com.example.billing.AutomaticRenewalOfTheAnnualCustomerSubscriptionsJob";
    const block = await routes(page, width, name, '<td class="ranking-note">+38 %</td>');
    expect(await block.evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)).toBeLessThanOrEqual(0);
  });
}
