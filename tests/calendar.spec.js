import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const WEEK = "/_site/templates/calendar/index.html";
const box = (locator) => locator.evaluate((el) => el.getBoundingClientRect().toJSON());

test("puts an event where its hours say", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(WEEK);
  const top = (await box(page.locator(".week-day[data-today] > ol"))).top + 1;
  const hour = await page.locator(".week").evaluate((week) => parseFloat(getComputedStyle(week).getPropertyValue("--hour")));
  const cases = await page.locator(".week-day .event[data-start]").evaluateAll((all) =>
    all.map((el) => [el.dataset.start, el.dataset.end, el.getBoundingClientRect().top, el.getBoundingClientRect().height]),
  );
  expect(cases.length).toBeGreaterThan(20);
  const hours = (time) => Number(time.slice(0, 2)) + Number(time.slice(3)) / 60;
  for (const [start, end, y, height] of cases) {
    expect(Math.abs(y - top - (hours(start) - 7) * hour), start).toBeLessThanOrEqual(1);
    expect(Math.abs(height - Math.max(22, (hours(end) - hours(start)) * hour)), `${start} – ${end}`).toBeLessThanOrEqual(1);
  }
});

test("reads as a list of days when room is short, today first on a phone", async ({ page }) => {
  await page.goto(WEEK);
  await page.setViewportSize({ width: 600, height: 900 });
  const days = await page.locator(".week-day").evaluateAll((all) => all.map((el) => el.getBoundingClientRect().top));
  expect(days).toEqual([...days].sort((a, b) => a - b));
  expect(new Set(days).size).toBe(7);
  await page.setViewportSize({ width: 390, height: 900 });
  await expect(page.locator(".week-day:visible")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: /Wednesday, March 17/ })).toBeVisible();
  await page.getByRole("link", { name: /Friday/ }).click();
  await expect(page.locator(".week-day:visible")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: /Friday, March 19/ })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: /Wednesday, March 17/ })).toBeVisible();
});

test("hides the events of a calendar that is not chosen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(WEEK);
  await page.getByRole("checkbox", { name: "Studio" }).uncheck();
  await expect(page.locator('.event[data-series="3"]:visible')).toHaveCount(0);
  await expect(page.locator('.event[data-series="1"]:visible')).not.toHaveCount(0);
});

test("runs a bar over its days in the month", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/_site/templates/calendar/month.html");
  const [start, middle, end] = await Promise.all(["start", "middle", "end"].map((span) => box(page.locator(`.month [data-series="1"][data-span="${span}"] > a`))));
  expect(middle.top).toBe(start.top);
  // One bar, without a hole nor a step from cell to cell.
  expect(Math.abs(middle.left - start.right)).toBeLessThanOrEqual(1.5);
  expect(Math.abs(end.left - middle.right)).toBeLessThanOrEqual(1.5);
  const cell = await box(page.locator('.month td:has([data-series="1"][data-span="middle"])'));
  expect(middle.left).toBeGreaterThanOrEqual(cell.left - 2);
  expect(middle.right).toBeLessThanOrEqual(cell.right + 2);
});

test("keeps the calendars of the menu readable on its color", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    await page.goto(WEEK);
    const { violations } = await new AxeBuilder({ page }).include(".cal-list").analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)]), colorScheme).toEqual([]);
  }
});

test("puts what takes the whole day over its days", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(WEEK);
  const column = (day) => box(page.locator(`.week-day[data-day="${day}"]`));
  const survey = await box(page.locator(".week-allday > li").filter({ hasText: "Soil survey" }));
  expect(survey.left).toBeCloseTo((await column(3)).left, -1);
  expect(survey.right).toBeCloseTo((await column(5)).right, -1);
  const leave = await box(page.locator(".week-allday > li").filter({ hasText: "Nadia on leave" }));
  expect(leave.top).toBeGreaterThanOrEqual(survey.bottom);
});

test("writes that an event is declined or not sure", async ({ page }) => {
  await page.goto(WEEK);
  for (const width of [1000, 1280, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    const cut = await page.locator(".week-day .event[data-state]").evaluateAll((all) =>
      all
        // Under three quarters of an hour, there is room for a name only.
        .filter((item) => item.offsetHeight > 38)
        .filter((item) => {
          const [state, link] = [item.querySelector(".event-state"), item.querySelector("a")].map((el) => el.getBoundingClientRect());
          return state.width < 20 || state.right > link.right || state.bottom > link.bottom;
        })
        .map((item) => item.textContent.trim().slice(0, 40)),
    );
    expect(cut, `${width} px`).toEqual([]);
  }
});

test("never hides behind the days the event that has the focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 500 });
  await page.goto(WEEK);
  await page.locator(".week-day .event[data-start] a").last().focus();
  const hidden = () =>
    page.evaluate(() => {
      const item = document.activeElement.closest(".week-day .event");
      // Firefox leaves in place what already shows in part.
      return !item || item.getBoundingClientRect().bottom > document.querySelector(".week-allday").getBoundingClientRect().bottom + 4 ? "" : item.textContent.trim();
    });
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press("Shift+Tab");
    // WebKit scrolls just after the focus has moved.
    await expect.poll(hidden).toBe("");
  }
});

test("always shows a day on a phone, in a week without today too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(WEEK);
  await page.evaluate(() => {
    document.querySelector(".week-day[data-today]").removeAttribute("data-today");
    document.querySelector(".week-days-nav [aria-current]").removeAttribute("aria-current");
  });
  await expect(page.locator(".week-day:visible")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: /Sunday, March 14/ })).toBeVisible();
  const chosen = () => page.locator(".week-days-nav a").evaluateAll((all) => all.filter((a) => getComputedStyle(a).borderTopWidth !== "0px").map((a) => a.hash));
  expect(await chosen()).toEqual(["#d1"]);
  await page.getByRole("link", { name: /Friday/ }).click();
  expect(await chosen()).toEqual(["#d6"]);
});

test("gives one form to today under a narrow month, at any width", async ({ page }) => {
  await page.goto("/_site/templates/calendar/month.html");
  await page.setViewportSize({ width: 1280, height: 800 });
  const frame = page.locator(".month-frame");
  for (const width of [699, 699.5, 700]) {
    await frame.evaluate((el, width) => el.style.setProperty("width", `${width}px`), width);
    const narrow = width < 700;
    await expect(page.locator(".month-today"), `${width} px`).toBeVisible({ visible: narrow });
    if (narrow) expect((await box(page.locator(".month-today .week-day"))).width).toBeGreaterThan(600);
  }
});

test("saves the event with the Enter key, and removes nobody", async ({ page }) => {
  await page.goto("/_site/templates/calendar/edit.html");
  await page.evaluate(() => {
    document.addEventListener("submit", (event) => {
      event.preventDefault();
      document.title = event.submitter?.name || "saved";
    });
  });
  await page.getByLabel("Place").press("Enter");
  await expect(page).toHaveTitle("saved");
});
