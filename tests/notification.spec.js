import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const area = (page) => page.locator(".notifications");
const news = (page) => area(page).locator(".notification");
const titles = (page) => news(page).locator("strong");
const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
const said = (page) => page.locator("body > .visually-hidden[role=status]");
const away = (page) => page.mouse.move(0, 0);

const CROSS = '<button class="btn btn-quiet btn-icon" type="button" data-notification-close aria-label="Close"><svg class="icon"></svg></button>';
const html = (title, { state = "success", inside = "", action = "", attributes = "" } = {}) =>
  `<div class="notification notification-${state}" ${attributes}><svg class="icon" aria-hidden="true"></svg><div><p><strong>${title}</strong></p>${inside}</div>${action}${CROSS}</div>`;
const add = (page, ...all) => page.evaluate((all) => all.forEach((one) => document.querySelector(".notifications").insertAdjacentHTML("afterbegin", one)), all);
const UNDO = '<button class="btn" type="button">Undo</button>';
const TASK = (title, inside, attributes = "") => html(title, { state: "info", inside, attributes: `id="task" ${attributes}` });
const writeInPage = (page, news) =>
  page.route("**/notification.html", async (route) => {
    const response = await route.fetch();
    const empty = 'aria-label="Notifications"></section>';
    await route.fulfill({ response, body: (await response.text()).replace(empty, empty.replace("><", `>${news}<`)) });
  });
const useClock = async (page) => {
  await page.clock.install();
  await away(page);
};

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/components/notification.html");
});

test("NOT-07: a simple one leaves after 8 seconds, one with an action stays", async ({ page }) => {
  await useClock(page);
  await press(page, "Print the ticket");
  await press(page, "Archive the order");
  await away(page);
  await page.clock.runFor(7500);
  await expect(news(page)).toHaveCount(2);
  await page.clock.runFor(1000);
  await expect(titles(page)).toHaveText(["Order 2421 is archived"]);
  await page.clock.runFor(60_000);
  await expect(news(page)).toHaveCount(1);
});

test("NOT-07: a failure and a task under way stay, whatever they hold", async ({ page }) => {
  await useClock(page);
  await add(page, html("The export failed", { state: "danger" }), html("Preparing 214 orders", { state: "info", inside: "<progress></progress>" }));
  await page.clock.runFor(60_000);
  await expect(news(page)).toHaveCount(2);
});

test("the time waits under the pointer, then starts again", async ({ page }) => {
  await useClock(page);
  await press(page, "Print the ticket");
  await news(page).hover();
  await page.clock.runFor(60_000);
  await expect(news(page)).toHaveCount(1);
  await away(page);
  await page.clock.runFor(7000);
  await expect(news(page)).toHaveCount(1);
  await page.clock.runFor(2000);
  await expect(news(page)).toHaveCount(0);
  await expect(area(page)).toBeHidden();
});

test("the time waits under the keyboard", async ({ page }) => {
  await useClock(page);
  await page.getByRole("button", { name: "Print the ticket" }).press("Enter");
  await page.keyboard.press("Tab");
  await page.clock.runFor(60_000);
  await expect(news(page)).toHaveCount(1);
  await page.keyboard.press("Tab");
  await page.clock.runFor(9000);
  await expect(news(page)).toHaveCount(0);
});

test("NOT-08: it never takes the focus; Tab goes to it, then back to what follows the button", async ({ page }) => {
  const button = page.getByRole("button", { name: "Archive the order" });
  await button.press("Enter");
  await expect(news(page)).toBeVisible();
  await expect(button).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(area(page).getByRole("button", { name: "Undo" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(area(page).getByRole("button", { name: "Close" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Export the orders" })).toBeFocused();
});

test("Escape closes the one that has the focus, which goes to the next, then back to the page", async ({ page }) => {
  const button = page.getByRole("button", { name: "Export the orders" });
  await press(page, "Archive the order");
  await button.press("Enter");
  await page.keyboard.press("Tab");
  await expect(area(page).getByRole("link", { name: "Download" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(titles(page)).toHaveText(["Order 2421 is archived"]);
  await expect(area(page).getByRole("button", { name: "Close" })).toBeFocused();
  // The first press may go to the name of the cross.
  await page.keyboard.press("Escape");
  if (await news(page).count()) await page.keyboard.press("Escape");
  await expect(news(page)).toHaveCount(0);
  await expect(button).toBeFocused();
});

test("Escape elsewhere closes nothing", async ({ page }) => {
  await press(page, "Archive the order");
  await page.keyboard.press("Escape");
  await expect(news(page)).toHaveCount(1);
});

test("the cross closes", async ({ page }) => {
  await press(page, "Archive the order");
  await area(page).getByRole("button", { name: "Close" }).click();
  await expect(news(page)).toHaveCount(0);
  await expect(area(page)).toBeHidden();
});

test("the latest is on top; past three, those that would leave go first, then the oldest", async ({ page }) => {
  await add(page, html("A stays", { action: UNDO }), html("B is simple"), html("C stays", { action: UNDO }));
  await expect(titles(page)).toHaveText(["C stays", "B is simple", "A stays"]);
  await add(page, html("D is simple"));
  await expect(titles(page)).toHaveText(["D is simple", "C stays", "A stays"]);
  await add(page, html("E stays", { action: UNDO }));
  await add(page, html("F is simple"));
  await expect(titles(page)).toHaveText(["F is simple", "E stays", "C stays"]);
});

test("it is said once, without the progress of a task, but with its end", async ({ page }) => {
  await press(page, "Archive the order");
  await expect(said(page)).toHaveText("Order 2421 is archived Concert poster, black box frame");
  const task = (title, done) =>
    html(title, { state: "info", attributes: 'id="task"', inside: `<p>${done}</p>${done === "All done" ? "" : "<progress></progress>"}` });
  await add(page, task("Preparing 214 orders", "96 done"));
  await expect(said(page)).toHaveText("Preparing 214 orders 96 done");
  const replace = (one) => page.evaluate((one) => (document.getElementById("task").outerHTML = one), one);
  await replace(task("Preparing 214 orders", "180 done"));
  await expect(news(page).first()).toContainText("180 done");
  await page.waitForTimeout(300);
  await expect(said(page)).toHaveText("Preparing 214 orders 96 done");
  await replace(task("orders.csv is ready", "All done"));
  await expect(said(page)).toHaveText("orders.csv is ready All done");
});

for (const name of ["its content", "its texts"]) {
  test(`the end of a task is said when only ${name} change`, async ({ page }) => {
    const change = (title) =>
      page.evaluate(
        ({ name, one }) => {
          const next = Object.assign(document.createElement("div"), { innerHTML: one }).firstChild;
          const task = document.getElementById("task");
          if (name === "its content") task.innerHTML = next.innerHTML;
          else for (const part of ["strong", "p + p"]) task.querySelector(part).firstChild.data = next.querySelector(part).textContent;
        },
        { name, one: TASK(title, "<p>All 214 orders</p>") },
      );
    await add(page, TASK("Preparing 214 orders", "<p>96 done</p>"));
    await expect(said(page)).toHaveText("Preparing 214 orders 96 done");
    await change("orders.csv is ready");
    await expect(said(page)).toHaveText("orders.csv is ready All 214 orders");
  });
}

test("the news of a task leave the Tab order and the focus where they are", async ({ page }) => {
  const again = (done) => page.evaluate((one) => (document.getElementById("task").outerHTML = one), TASK("Preparing 214 orders", `<p>${done}</p><progress></progress>`));
  await add(page, TASK("Preparing 214 orders", "<p>1 done</p><progress></progress>"));
  await page.getByRole("button", { name: "Archive the order" }).focus();
  await again("2 done");
  await expect(news(page)).toContainText("2 done");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Export the orders" })).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(news(page)).toHaveCount(2);
  const cross = page.locator("#task [data-notification-close]");
  for (let step = 0; step < 3; step++) await page.keyboard.press("Tab");
  await expect(cross).toBeFocused();
  await again("3 done");
  await expect(news(page).last()).toContainText("3 done");
  await expect(cross).toBeFocused();
});

test("the quick search does not close it", async ({ page }) => {
  await press(page, "Archive the order");
  await page.keyboard.press("Control+k");
  await expect(page.locator(".dialog.search")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".dialog.search")).toBeHidden();
  await expect(news(page)).toBeVisible();
});

test("a press of the mouse on the cross leaves the page where it is", async ({ page }) => {
  const cross = area(page).getByRole("button", { name: "Close" });
  await press(page, "Archive the order");
  await cross.click();
  await add(page, html("The report is ready"));
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  const top = await page.evaluate(() => scrollY);
  await cross.click();
  await expect(news(page)).toHaveCount(0);
  expect(await page.evaluate(() => scrollY)).toBe(top);
});

test("a finger that touched it does not keep it", async ({ browser, browserName }) => {
  test.skip(browserName === "firefox", "no touch screen in Playwright's Firefox");
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 720 } });
  const page = await context.newPage();
  await page.goto("/_site/docs/components/notification.html");
  await page.clock.install();
  await add(page, html("The report is ready"));
  await news(page).locator("strong").tap();
  await page.clock.runFor(500);
  // Nothing there takes the focus, so no event says that the mark of the finger has gone.
  await page.touchscreen.tap(8, 500);
  await page.clock.runFor(9000);
  await expect(news(page)).toHaveCount(0);
  await context.close();
});

test("under an open window, it waits, then shows and is said", async ({ page }) => {
  await page.evaluate(() => {
    const dialog = document.createElement("dialog");
    dialog.id = "window";
    dialog.append(document.createElement("button"));
    document.body.append(dialog);
    dialog.showModal();
  });
  await add(page, html("The report is ready"));
  await page.waitForTimeout(200);
  await expect(area(page)).toBeHidden();
  await expect(said(page)).toBeEmpty();
  await page.evaluate(() => document.getElementById("window").close());
  await expect(news(page)).toBeVisible();
  await expect(said(page)).toHaveText("The report is ready");
});

test("under the open menu of a phone, it waits, then shows and is said", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await useClock(page);
  await press(page, "Menu");
  await add(page, html("The report is ready"));
  await page.clock.runFor(60_000);
  await expect(news(page)).toHaveCount(1);
  await expect(said(page)).toBeEmpty();
  await page.keyboard.press("Escape");
  await expect(news(page)).toBeVisible();
  await page.clock.runFor(1000);
  await expect(said(page)).toHaveText("The report is ready");
  await page.clock.runFor(8000);
  await expect(news(page)).toHaveCount(0);
});

test("an action that goes under the text starts where it does, and the sheet keeps clear of the edges", async ({ page }) => {
  await add(page, html("The report is ready", { action: '<button class="btn" type="button">Download the file of the 214 orders of December</button>' }));
  const [text, action] = await Promise.all(["div", ".btn"].map((part) => news(page).locator(part).first().boundingBox()));
  expect(action.y).toBeGreaterThanOrEqual(text.y + text.height);
  expect(Math.abs(action.x - text.x)).toBeLessThanOrEqual(1);
  for (const middle of ["0px", "9999px"]) {
    await area(page).evaluate((one, middle) => one.style.setProperty("--middle", middle), middle);
    const { x, width } = await area(page).boundingBox();
    expect(Math.min(x, 1280 - x - width)).toBeGreaterThanOrEqual(15);
  }
});

test("a window that opens over it stops the time", async ({ page }) => {
  await useClock(page);
  await add(page, html("The report is ready"));
  await page.evaluate(() => {
    document.body.insertAdjacentHTML("beforeend", '<dialog id="window"><button>Close it</button></dialog>');
    document.getElementById("window").showModal();
  });
  await page.clock.runFor(60_000);
  await expect(news(page)).toHaveCount(1);
  await page.evaluate(() => document.getElementById("window").close());
  await page.clock.runFor(1000);
  await expect(news(page)).toHaveCount(1);
  await page.clock.runFor(8000);
  await expect(news(page)).toHaveCount(0);
});

test("a video that fills the screen stops the time, and hides what comes", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Playwright does not fill the screen in WebKit");
  await useClock(page);
  await add(page, html("The report is ready"));
  await page.locator(".demo").first().evaluate((demo) => {
    demo.addEventListener("click", () => demo.requestFullscreen(), { once: true });
    // The event comes a little after the state.
    document.addEventListener("fullscreenchange", () => (document.body.dataset.full = !!document.fullscreenElement));
  });
  await page.locator(".demo").first().click({ position: { x: 4, y: 4 } });
  await expect(page.locator("body")).toHaveAttribute("data-full", "true");
  await page.clock.runFor(60_000);
  await expect(news(page)).toHaveCount(1);
  await add(page, html("Another report is ready"));
  await expect(said(page)).toHaveText("The report is ready");
  await page.evaluate(() => document.exitFullscreen());
  await expect(page.locator("body")).toHaveAttribute("data-full", "false");
  await page.clock.runFor(1000);
  await expect(said(page)).toHaveText("Another report is ready");
  await page.clock.runFor(8000);
  await expect(news(page)).toHaveCount(0);
});

for (const [name, width, height] of [["a phone", 320, 640], ["a computer", 1280, 800], ["a very wide screen", 3440, 1300]]) {
  test(`on ${name}, it is in the middle of the content, under the bar, then at the top of the screen`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await add(page, html("The report is ready"));
    await page.waitForTimeout(300);
    const measure = () =>
      page.evaluate(() => {
        const [bar, main, box] = [".page-header", "main", ".notification"].map((one) => document.querySelector(one).getBoundingClientRect());
        return { under: box.top - Math.max(0, bar.bottom), off: Math.abs(box.x + box.width / 2 - main.x - main.width / 2), left: box.left, right: innerWidth - box.right };
      });
    for (const top of [0, 600]) {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), top);
      await expect.poll(async () => Math.round((await measure()).under)).toBe(12);
      const { off, left, right } = await measure();
      expect(off).toBeLessThanOrEqual(1);
      expect(Math.min(left, right)).toBeGreaterThanOrEqual(8);
    }
  });
}

test("a long text and three at once stay on a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 400 });
  const long = html("“Set of 14 class photographs, 1952 to 1965, for the Alder Street School reunion” is archived", { action: UNDO });
  await add(page, long, long, long);
  await page.waitForTimeout(300);
  const box = await area(page).boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(400);
  expect(await area(page).evaluate((one) => one.scrollWidth - one.clientWidth)).toBeLessThanOrEqual(0);
  await news(page).last().getByRole("button", { name: "Undo" }).click();
});

test("what the server has written in the page shows, is said, and leaves", async ({ page }) => {
  await writeInPage(page, html("Order 7 is saved"));
  await page.clock.install();
  await page.reload();
  await away(page);
  await expect(news(page)).toBeVisible();
  await page.clock.runFor(500);
  await expect(said(page)).toHaveText("Order 7 is saved");
  await page.clock.runFor(9000);
  await expect(news(page)).toHaveCount(0);
});

test("htmx adds one on top of its answer, and replaces a task until it is over", async ({ page }) => {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  const answers = [
    html("Preparing 214 orders", { state: "info", inside: "<progress></progress>", attributes: 'id="task" hx-get="/task" hx-trigger="load delay:100ms" hx-swap="outerHTML"' }),
    html("orders.csv is ready", { attributes: 'id="task"' }),
  ];
  await page.route("**/task", (route) => route.fulfill({ contentType: "text/html", body: answers[1] }));
  await page.route("**/start", (route) =>
    route.fulfill({ contentType: "text/html", body: `Started<div hx-swap-oob="afterbegin:.notifications">${answers[0]}</div>` }),
  );
  await press(page, "Archive the order");
  await page.evaluate(() => {
    document.querySelector("main").insertAdjacentHTML("beforeend", '<p id="started"></p>');
    window.htmx.ajax("GET", "/start", { target: "#started" });
  });
  await expect(titles(page)).toHaveText(["orders.csv is ready", "Order 2421 is archived"]);
  await expect(page.locator("#started")).toHaveText("Started");
  await expect(said(page)).toHaveText("orders.csv is ready");
});

test("htmx morphs the whole page around it: each one shows and is said", async ({ page }) => {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  let count = 0;
  await page.route("**/again", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<main id="content"><section class="notifications" aria-label="Notifications">${html(`Order ${++count} is saved`)}</section></main>`,
    }),
  );
  for (const number of [1, 2, 3]) {
    await page.evaluate(() => window.htmx.ajax("GET", "/again", { target: "main", swap: "outerMorph" }));
    await expect(titles(page)).toHaveText([`Order ${number} is saved`]);
    await expect(news(page)).toBeVisible();
    await expect.poll(() => area(page).evaluate((one) => one.matches(":popover-open"))).toBe(true);
    await expect(said(page)).toHaveText(`Order ${number} is saved`);
  }
});

test("without a script, it stays in the page, and nothing useless shows", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await writeInPage(page, html("Order 7 is saved"));
  await page.goto("/_site/docs/components/notification.html");
  await expect(news(page)).toBeVisible();
  await expect(area(page)).toHaveCSS("position", "static");
  await expect(area(page).locator("[data-notification-close]")).toBeHidden();
  await expect(page.locator("[data-notify]").first()).toBeHidden();
  await context.close();
});

for (const colorScheme of ["light", "dark"]) {
  test(`shown, it passes axe in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await press(page, "Archive the order");
    await press(page, "Export the orders");
    await add(page, html("The export failed", { state: "danger" }));
    const { violations } = await new AxeBuilder({ page }).include(".notifications").analyze();
    expect(violations).toEqual([]);
  });
}
