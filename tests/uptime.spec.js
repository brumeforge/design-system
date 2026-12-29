import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/uptime.html";
const plot = (page, service) => page.getByRole("slider", { name: `${service}, 90 derniers jours` });

test("a quiet line for each good day, a taller one for a slow day, the tallest for a failure", async ({ page }) => {
  await page.goto(CARD);
  await expect(plot(page, "Documents").locator(".day")).toHaveCount(90);
  await expect(plot(page, "Documents").locator('[data-state="fail"]')).toHaveCount(2);
  await expect(plot(page, "Messagerie").locator("[data-state]")).toHaveCount(0);
  const heights = await plot(page, "Documents").evaluate((element) =>
    [':not([data-state])', '[data-state="warning"]', '[data-state="fail"]'].map((state) =>
      Number(element.querySelector(`.day${state}`).getAttribute("height")),
    ),
  );
  expect(heights).toEqual([...heights].sort((a, b) => a - b));
  expect(new Set(heights).size).toBe(3);
});

test("the arrows read one day after the other", async ({ page }) => {
  await page.goto(CARD);
  await plot(page, "Photos").focus();
  await page.keyboard.press("End");
  await expect(plot(page, "Photos")).toHaveAttribute("aria-valuetext", "28 décembre : Aucun incident");
  for (let i = 0; i < 10; i++) await page.keyboard.press("ArrowLeft");
  await expect(plot(page, "Photos")).toHaveAttribute("aria-valuetext", "vendredi 18 décembre : Panne de 42 minutes");
  await expect(plot(page, "Photos").locator(".plot-tip")).toContainText("Panne de 42 minutes");
});

test("short of room, a line stands for several days and shows the worst", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  const lines = plot(page, "Photos").locator(".day");
  await expect(lines).toHaveCount(45);
  // The 17th and the 18th share a line on a narrow screen: a slow day and a failure.
  await expect(plot(page, "Photos").locator("[data-state]")).toHaveCount(1);
  await expect(plot(page, "Photos").locator('[data-state="fail"]')).toHaveCount(1);
  await plot(page, "Photos").focus();
  await page.keyboard.press("Home");
  await expect(plot(page, "Photos")).toHaveAttribute("aria-valuetext", /^30 septembre\s–\s1 octobre : Aucun incident$/);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the incidents are read as a list", async ({ page }) => {
    await page.goto(CARD);
    await expect(page.locator(".uptime").getByText("Panne de 1 h 50")).toBeVisible();
  });
});

test("each incident of a line that stands for several days keeps its day", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  await plot(page, "Photos").focus();
  await page.keyboard.press("Home");
  for (let i = 0; i < 39; i++) await page.keyboard.press("ArrowRight");
  await expect(plot(page, "Photos")).toHaveAttribute(
    "aria-valuetext",
    "17–18 décembre : jeudi 17 décembre, Ralenti pendant 35 minutes ; vendredi 18 décembre, Panne de 42 minutes",
  );
});
