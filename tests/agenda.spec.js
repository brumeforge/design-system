import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/agenda.html";
const event = (page, name) => page.locator(".week-day .event[data-start]").filter({ hasText: name });
const box = (locator) => locator.evaluate((el) => el.getBoundingClientRect().toJSON());

test("places every quarter of the day", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(CARD);
  const wrong = await page.locator(".week").evaluate((week) => {
    week.style.setProperty("--first", 0);
    const list = week.querySelector(".week-day > ol");
    const model = list.querySelector(".event") ?? week.querySelector(".event[data-start]");
    const pad = (n) => String(n).padStart(2, "0");
    const wrong = [];
    for (let quarter = 0; quarter < 96; quarter++) {
      const item = list.appendChild(model.cloneNode(true));
      item.dataset.start = `${pad(Math.floor(quarter / 4))}:${pad((quarter % 4) * 15)}`;
      const end = quarter + 4;
      item.dataset.end = `${pad(Math.floor(end / 4))}:${pad((end % 4) * 15)}`;
      const { top, height } = getComputedStyle(item);
      if (Math.abs(parseFloat(top) - quarter * 12) > 0.5 || Math.abs(parseFloat(height) - 48) > 0.5) wrong.push([item.dataset.start, item.dataset.end, top, height]);
      item.remove();
    }
    return wrong;
  });
  // An hour that ends after midnight belongs to the next day.
  expect(wrong.filter(([, end]) => end <= "24:00")).toEqual([]);
});

test("shares the width between events at the same time, and gives it back to the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(CARD);
  const [pits, call] = [await box(event(page, "Soil pits")), await box(event(page, "Call with the engineer"))];
  const column = await box(page.locator('.week-day[data-day="3"] > ol'));
  expect(pits.left).toBeCloseTo(column.left, 0);
  expect(call.left).toBeCloseTo(pits.right, 0);
  expect(call.right).toBeCloseTo(column.right, 0);
  // The keyboard first: a focus given by a script then shows as one of the keyboard.
  await page.keyboard.press("Tab");
  await event(page, "Call with the engineer").getByRole("link").focus();
  const day = await box(page.locator('.week-day[data-day="3"] > ol'));
  const whole = await box(event(page, "Call with the engineer"));
  expect([whole.left, whole.width]).toEqual([day.left, day.width]);
});

test("shows the whole day when an event needs it", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(CARD);
  const top = await page.locator(".week").evaluate((week) => {
    week.dataset.hours = "all";
    const item = week.querySelector(".event[data-start]");
    item.dataset.start = "22:30";
    item.dataset.end = "24:00";
    const list = item.parentElement;
    return [item.offsetTop / list.clientHeight, (item.offsetTop + item.offsetHeight) / list.clientHeight];
  });
  expect(top[0]).toBeCloseTo(22.5 / 24, 2);
  expect(top[1]).toBeCloseTo(1, 2);
});

test("names a bar again, with its icon, in the next week", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(CARD);
  const icon = page.locator('.month [data-span="middle"] .icon').first();
  await expect(icon).toBeHidden();
  await icon.evaluate((el) => (el.closest(".event").dataset.days = "2"));
  await expect(icon).toBeVisible();
});
