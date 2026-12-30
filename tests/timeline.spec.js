import { expect, test } from "@playwright/test";

const timeline = (page, index) => page.locator(".demo .timeline").nth(index);
const dot = (event) =>
  event.evaluate((element) => {
    const { borderTopColor, borderTopWidth, width } = getComputedStyle(element, "::before");
    return { color: borderTopColor, size: `${borderTopWidth} ${width}` };
  });
const token = (page, name) =>
  page.evaluate((name) => {
    const probe = document.body.appendChild(document.createElement("i"));
    probe.style.color = `var(${name})`;
    const { color } = getComputedStyle(probe);
    probe.remove();
    return color;
  }, name);

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/components/timeline.html");
});

test("the dot takes the colour of the badge, never another size", async ({ page }) => {
  const events = await timeline(page, 2).locator("li").all();
  const dots = await Promise.all(events.map(dot));
  const names = ["--info", "--success", "--chart-fail", "--warning", "--control"];
  expect(dots.map(({ color }) => color)).toEqual(await Promise.all(names.map((name) => token(page, name))));
  expect(new Set(dots.map(({ size }) => size)).size).toBe(1);

  await events[2].locator(".badge").evaluate((badge) => badge.remove());
  expect((await dot(events[2])).color).toBe(await token(page, "--control"));
});

for (const [index, what] of ["hours", "dates"].entries()) {
  test(`aligns the ${what}, then the events`, async ({ page }) => {
    const edges = await timeline(page, index)
      .locator("li")
      .evaluateAll((all) =>
        all.map((event) => {
          const [time, text] = [...event.children].map((child) => child.getBoundingClientRect());
          return { time: Math.round(time.right), text: Math.round(text.left), sameLine: Math.abs(time.top - text.top) < 1 };
        }),
      );
    expect(edges[0].text).toBeGreaterThan(edges[0].time);
    expect(edges[0].sameLine).toBe(true);
    for (const edge of edges) expect(edge).toEqual(edges[0]);
  });
}

test("the thread links the events of a list and stops at the last", async ({ page }) => {
  const threads = await timeline(page, 0)
    .locator("li")
    .evaluateAll((all) => all.map((event) => getComputedStyle(event, "::after").content !== "none"));
  expect(threads).toEqual([true, false, true, false]);
});

test("the link to the earlier events is as far as a new day", async ({ page }) => {
  const link = page.getByRole("link", { name: "Show earlier events" });
  const day = timeline(page, 0).getByRole("heading", { name: "Yesterday" });
  for (const next of [link, day]) {
    const gap = await next.evaluate((a) => a.getBoundingClientRect().top - a.previousElementSibling.getBoundingClientRect().bottom);
    expect(gap).toBeCloseTo(22, 0);
  }
});

test("a long name stays inside a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const list = timeline(page, 1);
  await list.locator("strong").first().evaluate((title) => {
    title.textContent = "2026-08-24_Brittany_panorama_assembled_final_version.tiff";
  });
  expect(await list.evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
});
