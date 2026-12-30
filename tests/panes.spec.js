import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const MAIL = "/_site/docs/components/panes-mail.html";
const list = (page) => page.locator(".pane-list");
const reading = (page) => page.locator(".pane-read");

for (const colorScheme of ["light", "dark"]) {
  test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(MAIL);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
  });
}

test("shows the list and what is open side by side", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(MAIL);
  await expect(list(page)).toBeVisible();
  await expect(reading(page)).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Inbox" })).toBeHidden();
});

test("shows the list or what is open when room is short", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(MAIL);
  await expect(reading(page)).toBeVisible();
  await expect(list(page)).toBeHidden();
  await page.locator(".panes").evaluate((panes) => panes.removeAttribute("data-reading"));
  await expect(reading(page)).toBeHidden();
  await expect(list(page)).toBeVisible();
});

test("draws one line only around a day between letters", async ({ page }) => {
  await page.goto("/_site/docs/components/thread.html");
  const width = await page.locator(".thread-ruled").evaluate((thread) => {
    const day = Object.assign(document.createElement("li"), { className: "separator", textContent: "Today" });
    thread.firstElementChild.after(day);
    return [getComputedStyle(day).borderTopWidth, getComputedStyle(day.nextElementSibling).borderTopWidth];
  });
  expect(width).toEqual(["0px", "0px"]);
});

for (const [name, frame] of [["on the left", "page-side"], ["at the top", "page-top"]]) {
  test(`scrolls the panes, never the page, with the menu ${name}`, async ({ page }) => {
    await page.goto(MAIL);
    await page.evaluate((frame) => {
      document.body.className = frame;
      for (const box of document.querySelectorAll(".convos ul, .thread")) for (let i = 0; i < 30; i++) box.append(box.firstElementChild.cloneNode(true));
    }, frame);
    for (const [width, height] of [[1280, 800], [768, 700], [390, 700]]) {
      await page.setViewportSize({ width, height });
      const size = await page.evaluate(() => [document.documentElement.scrollHeight, document.documentElement.scrollWidth]);
      expect(size, `${width} px`).toEqual([height, width]);
      expect(await page.locator(".pane-body").evaluateAll((all) => all.filter((el) => el.clientHeight).every((el) => el.scrollHeight > el.clientHeight)), `${width} px`).toBe(true);
    }
  });
}

test("says what is unread, and cuts the name before the hour", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/_site/docs/components/convos.html");
  await expect(page.getByRole("link", { name: /^Unread\. Priya Raman 10:42 AM/ })).toBeVisible();
  const convo = page.locator("[data-unread] a").first();
  await convo.locator(".convo-who > span").last().evaluate((el) => (el.textContent = "Oluwaseun Adebayo-Fitzgerald ".repeat(4)));
  const [link, name, time] = await convo.evaluate((el) => [el, el.querySelector(".convo-who"), el.querySelector("time")].map((el) => el.getBoundingClientRect().toJSON()));
  expect(time.right).toBeLessThan(link.right);
  expect(name.right).toBeLessThan(time.left);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("lets a long message scroll in its field", async ({ page }) => {
  await page.goto("/_site/docs/components/thread.html");
  const field = page.getByRole("textbox", { name: "Message to haul-out" });
  const { height: before } = await field.evaluate((el) => el.getBoundingClientRect().toJSON());
  await field.fill("One line\n".repeat(30));
  const [height, scroll] = await field.evaluate((el) => [el.offsetHeight, el.scrollHeight]);
  expect(height).toBeGreaterThan(before);
  expect(height).toBeLessThanOrEqual(160);
  expect(scroll).toBeGreaterThan(height);
});

test("shows the focus around the whole frame of the message", async ({ page }) => {
  await page.goto("/_site/docs/components/thread.html");
  const frame = page.locator(".composer");
  const outline = () => frame.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(await outline()).toBe("none");
  await page.getByRole("textbox", { name: "Message to haul-out" }).click();
  expect(await outline()).toBe("solid");
});
