import { expect, test } from "@playwright/test";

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
    expect(color).toBe("rgb(0, 92, 233)");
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
