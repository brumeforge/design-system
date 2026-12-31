import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { insert } from "./insert.mjs";

const CARD = "/_site/docs/components/table.html";
const table = (page) => page.locator(".demo form.table:not(:has(.table-detail))");
const box = (page, name) => table(page).getByRole("checkbox", { name });
const all = (page) => box(page, "Select all on this page");
const status = (page) => table(page).getByRole("status");
const suspend = (page) => table(page).getByRole("button", { name: "Suspend" });

test("counts the chosen rows, then shows their actions", async ({ page }) => {
  await page.goto(CARD);
  await expect(status(page)).toHaveText("93 people");
  await expect(suspend(page)).toBeHidden();

  await box(page, "Select Sacha Morel").check();
  await expect(status(page)).toHaveText("1 person selected");
  await expect(suspend(page)).toBeVisible();
  await expect(all(page)).toBeChecked({ indeterminate: true });

  await box(page, "Select Jeanne Petit").check();
  await expect(status(page)).toHaveText("2 people selected");

  await box(page, "Select Sacha Morel").uncheck();
  await box(page, "Select Jeanne Petit").uncheck();
  await expect(status(page)).toHaveText("93 people");
  await expect(suspend(page)).toBeHidden();
  await expect(all(page)).toBeChecked({ indeterminate: false, checked: false });
});

test("selects the whole page, except the rows that cannot be chosen", async ({ page }) => {
  await page.goto(CARD);
  await box(page, "Select Sacha Morel").evaluate((input) => (input.disabled = true));

  await all(page).check();
  await expect(status(page)).toHaveText("3 people selected");
  await expect(box(page, "Select Sacha Morel")).not.toBeChecked();

  await all(page).uncheck();
  await expect(status(page)).toHaveText("93 people");
});

test("works in a table inserted later", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => (form.outerHTML = form.outerHTML));

  await all(page).check();
  await expect(status(page)).toHaveText("4 people selected");
});

test("counts the rows that a response of htmx brings already chosen", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => {
    form.querySelector("tbody input").setAttribute("checked", "");
    const parent = form.parentElement;
    form.outerHTML = form.outerHTML;
    parent.dispatchEvent(new CustomEvent("htmx:after:swap", { bubbles: true }));
  });
  await expect(status(page)).toHaveText("1 person selected");
});

test("Enter on a box does not run an action", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) =>
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      window.sent = true;
    }),
  );
  await box(page, "Select Sacha Morel").press("Enter");
  expect(await page.evaluate(() => window.sent)).toBeUndefined();
});

test("a long word stays inside the table", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => {
    form.querySelector("tbody td:last-child").textContent = "nightly_backup_of_the_house_in_the_country_".repeat(2);
  });
  for (const width of [1000, 740, 320]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await table(page).evaluate((form) => form.scrollWidth - form.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test("counts the rows that the browser restores", async ({ page }) => {
  await page.goto(CARD);
  await box(page, "Select Sacha Morel").evaluate((input) => {
    input.checked = true;
    dispatchEvent(new PageTransitionEvent("pageshow"));
  });
  await expect(status(page)).toHaveText("1 person selected");
});

test("shows a chosen row, in forced colours too", async ({ page }) => {
  await page.goto(CARD);
  const row = table(page).getByRole("row", { name: "Sacha Morel" });
  const background = await row.evaluate((element) => getComputedStyle(element).backgroundColor);
  await box(page, "Select Sacha Morel").check();
  await page.mouse.move(0, 0);
  await expect(row).not.toHaveCSS("background-color", background);

  await page.emulateMedia({ forcedColors: "active" });
  await expect(row).toHaveCSS("outline-style", "solid");
});

for (const colorScheme of ["light", "dark"]) {
  test(`the information badge stands out on a chosen row, in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(CARD);
    await box(page, "Select Jeanne Petit").check();
    const row = table(page).getByRole("row", { name: "Jeanne Petit" });
    const background = await row.evaluate((element) => getComputedStyle(element).backgroundColor);
    await expect(row.locator(".badge-info")).not.toHaveCSS("background-color", background);
    const { violations } = await new AxeBuilder({ page }).include("form.table tbody").analyze();
    expect(violations).toEqual([]);
  });
}

for (const width of [320, 640]) {
  test(`what follows the rows never covers the focus at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 400 });
    await page.goto(CARD);
    await box(page, "Select Jeanne Petit").check();
    const uncovered = async (target) => {
      await target.focus();
      // WebKit scrolls to the focus just before it paints again.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const { y, height } = await target.boundingBox();
      const above = await status(page).boundingBox();
      const below = await suspend(page).locator("..").boundingBox();
      expect(y).toBeGreaterThanOrEqual(above.y + above.height);
      expect(y + height).toBeLessThanOrEqual(below.y);
    };
    const names = ["Select all", "Select Camille", "Select Sacha", "Select Anne-Sophie", "Select Jeanne"];
    for (const name of [...names, ...names.toReversed()]) await uncovered(box(page, name));
    await uncovered(table(page).getByRole("link", { name: "Next page" }));

    const size = table(page).getByRole("combobox", { name: "Rows per page" });
    await expect(size).toBeVisible({ visible: width === 640 });
    if (width === 640) {
      // At the very bottom of the screen, where the actions are.
      await size.evaluate((select) => scrollBy(0, select.getBoundingClientRect().bottom - innerHeight));
      await uncovered(size);
    }
  });
}

test("the number of rows goes to the address, with the filters", async ({ page }) => {
  await page.goto(CARD);
  await page.locator("#people-filters").evaluate((form) => (form.innerHTML = '<input type="hidden" name="q" value="friend">'));
  await table(page).getByRole("combobox", { name: "Rows per page" }).selectOption("50 per page");
  await expect(page).toHaveURL(/\?q=friend&size=50$/);
});

test("the current page is the only one with a frame, in forced colours too", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto(CARD);
  const frame = (name) =>
    table(page)
      .getByRole("link", { name, exact: true })
      .evaluate((link) => getComputedStyle(link).borderColor);
  // Not the background of the page: WebKit under test does not force it.
  const ground = await page.evaluate(() => {
    document.body.style.backgroundColor = "Canvas";
    return getComputedStyle(document.body).backgroundColor;
  });
  expect(await frame("Page 1")).not.toBe(ground);
  expect(await frame("Page 2")).toBe(ground);
});

test("without a frame, the text lines up with the page around it", async ({ page }) => {
  await page.goto(CARD);
  const plain = page.locator(".demo .table-plain:not(.table-levels, :has(.table-detail, tfoot))");
  for (const width of [1000, 320]) {
    await page.setViewportSize({ width, height: 640 });
    const { x } = await plain.boundingBox();
    expect((await plain.getByRole("link", { name: "Photos" }).boundingBox()).x).toBeCloseTo(x, 0);
  }
});

// Services with their state and three figures, in a table of the given width.
// The figures are written the French way: their spaces are where a line could break.
async function services(page, width, { state = "Active", time = "3 min 12 s" } = {}) {
  await page.goto(CARD);
  const block = await insert(
    page,
    `<div class="table"><table>
      <thead><tr><th scope="col">Service</th><th scope="col">Status</th><th scope="col" class="number">Requests</th><th scope="col" class="number">Left</th><th scope="col" class="number">Duration</th></tr></thead>
      <tbody><tr>
        <th scope="row">Synchronization of the shared calendars</th>
        <td>${state}</td>
        <td class="number" data-label="Requests:">18 852 028</td>
        <td class="number" data-label="Left:">1 164,50 €<small>764,50 € to pay before the end of the month</small></td>
        <td class="number" data-label="Duration:">${time}</td>
      </tr></tbody>
    </table></div>`,
  );
  await block.evaluate((element, width) => (element.style.width = `${width}px`), width);
  return block.locator(".table");
}

// How many lines the first text of an element takes.
const lines = (element) =>
  element.evaluate(({ firstChild }) => {
    const text = document.createRange();
    text.selectNodeContents(firstChild);
    return new Set([...text.getClientRects()].map(({ top }) => Math.round(top))).size;
  });
const overflow = (element) => element.evaluate(({ scrollWidth, clientWidth }) => scrollWidth - clientWidth);

test("a figure never breaks in its column", async ({ page }) => {
  const block = await services(page, 680);
  for (const cell of await block.locator("td.number").all()) expect(await lines(cell)).toBe(1);
  expect(await overflow(block)).toBeLessThanOrEqual(0);
});

test("in a block, a figure ends the line it shares and starts its own", async ({ page }) => {
  const block = await services(page, 440);
  const edges = async (name) => {
    const [row, cell] = [block.locator("tbody tr"), block.getByRole("cell", { name })];
    const [outer, inner] = [await row.boundingBox(), await cell.boundingBox()];
    return { start: inner.x - outer.x, end: outer.x + outer.width - inner.x - inner.width };
  };
  expect((await edges("3 min 12 s")).end).toBeCloseTo(12, 0);
  await block.locator("td.number").last().evaluate((cell) => (cell.textContent = "3 days 14 hours 12 minutes"));
  expect((await edges("3 days")).start).toBeCloseTo(12, 0);
});

test("a long text in the place of a figure stays on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const block = await services(page, 288, { time: "Suspended until the next update of the server" });
  expect(await overflow(block)).toBeLessThanOrEqual(0);
  expect(await overflow(page.locator("html"))).toBeLessThanOrEqual(0);
});

test("a badge stays on one line in its column", async ({ page }) => {
  const block = await services(page, 680, { state: '<span class="badge badge-warning">Second factor missing</span>' });
  expect(await lines(block.locator(".badge"))).toBe(1);
  expect(await overflow(block)).toBeLessThanOrEqual(0);
});

for (const width of [680, 288]) {
  test(`a badge too long for its column wraps, in a table of ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width: width + 32, height: 640 });
    const long = "Waiting for the invited person to confirm their email address";
    const block = await services(page, width, { state: `<span class="badge">${long}</span>` });
    expect(await lines(block.locator(".badge"))).toBeGreaterThan(1);
    expect(await overflow(block)).toBeLessThanOrEqual(0);
    expect(await overflow(page.locator("html"))).toBeLessThanOrEqual(0);
  });
}

const grouped = (page) => page.locator(".demo .table:has(.table-group):not(:has(.table-detail))");

test("a group keeps its name in sight while its rows go by", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 500 });
  await page.goto(CARD);
  await grouped(page).evaluate((element) => {
    const row = element.querySelector("tbody:last-child tr:last-child");
    for (let i = 0; i < 30; i++) row.after(row.cloneNode(true));
  });
  const header = grouped(page).getByRole("rowheader", { name: /November 2026/ });
  await header.evaluate((element) => scrollTo(0, element.getBoundingClientRect().top + scrollY + 600));
  const bar = await page.locator(".page-header").boundingBox();
  expect((await header.boundingBox()).y).toBeCloseTo(bar.y + bar.height, 0);
});

test("a group steps aside for the bar of the chosen rows", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => {
    const row = form.querySelector("tbody tr");
    row.insertAdjacentHTML("beforebegin", '<tr class="table-group"><th scope="rowgroup" colspan="5">December</th></tr>');
  });
  const group = table(page).locator(".table-group > th");
  await expect(group).toHaveCSS("position", "sticky");
  await box(page, "Select Sacha Morel").check();
  await expect(group).toHaveCSS("position", "static");
});

test("the grouping goes to the address", async ({ page }) => {
  await page.goto(CARD);
  await page.getByRole("combobox", { name: "Group by" }).selectOption("Quarter");
  await expect(page).toHaveURL(/\?group=quarter$/);
});

test("a group fits a narrow screen, its subtotal at the end", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  for (const row of await grouped(page).locator(".table-group").all()) {
    const outer = await row.boundingBox();
    const name = await row.locator("th").boundingBox();
    const total = await row.locator("td").boundingBox();
    expect(total.x).toBeGreaterThanOrEqual(name.x + name.width);
    expect(outer.x + outer.width - total.x - total.width).toBeLessThanOrEqual(13);
    expect(name.y + name.height).toBeLessThanOrEqual(outer.y + outer.height);
  }
});

test.describe("on a narrow screen", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("keeps every cell inside its row, and every row on the screen", async ({ page }) => {
    await page.goto(CARD);
    for (const row of await table(page).locator("tbody tr").all()) {
      const outer = await row.boundingBox();
      expect(outer.x).toBeGreaterThanOrEqual(0);
      expect(outer.x + outer.width).toBeLessThanOrEqual(320);
      for (const cell of await row.locator("th, td").all()) {
        await expect(cell).toBeVisible();
        const inner = await cell.boundingBox();
        expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width);
        expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height);
      }
    }
    const label = (cell) => getComputedStyle(cell, "::before").content;
    expect(await table(page).locator("[data-label]").first().evaluate(label)).toContain("Seen:");
  });

  for (const label of ["Suspend", "Suspend access until further notice"]) {
    test(`choosing a row moves nothing, its actions at the bottom of the screen: ${label}`, async ({ page }) => {
      await page.goto(CARD);
      await table(page).evaluate((form, text) => (form.querySelector("[value=suspend]").textContent = text), label);
      const first = box(page, "Select Camille Roussel");
      await table(page).evaluate((form) => form.scrollIntoView());
      const before = await first.boundingBox();
      // Not `check()`, which scrolls the page by itself.
      await page.mouse.click(before.x + 9, before.y + 9);
      await expect(first).toBeChecked();
      expect(await first.boundingBox()).toEqual(before);

      const actions = await table(page).getByRole("button", { name: label }).locator("..").boundingBox();
      expect(actions.y + actions.height).toBeCloseTo(640, 0);
      await page.evaluate(() => scrollBy(0, 200));
      expect((await status(page).boundingBox()).y).toBeCloseTo(0, 0);
    });
  }

  test("still sorts, and names the columns for a screen reader", async ({ page }) => {
    await page.goto(CARD);
    const sort = table(page).getByRole("link", { name: "Last sign-in" });
    await sort.click({ trial: true });
    expect((await sort.boundingBox()).height).toBeGreaterThanOrEqual(44);
    const groups = table(page).getByRole("columnheader", { name: "Groups" });
    await expect(groups).toHaveCount(1);
    expect((await groups.boundingBox()).width).toBeLessThanOrEqual(1);
  });

  test("keeps the arrows and the current page, large enough for a finger", async ({ page }) => {
    await page.goto(CARD);
    const pages = table(page).getByRole("navigation", { name: "Pages" });
    await expect(pages.getByRole("link", { name: "Page 1", exact: true })).toBeVisible();
    await expect(pages.getByRole("link", { name: "Page 2", exact: true })).toBeHidden();
    await expect(pages.getByRole("combobox")).toBeHidden();
    for (const arrow of [
      pages.getByRole("button", { name: "Previous page" }),
      pages.getByRole("link", { name: "Next page" }),
    ]) {
      const { width, height } = await arrow.boundingBox();
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
    }
  });

  test("keeps room for the box of the header when no column sorts", async ({ page }) => {
    await page.goto(CARD);
    await table(page).evaluate((form) => form.querySelectorAll("thead a").forEach((link) => link.replaceWith("Name")));
    expect((await table(page).locator("thead tr").boundingBox()).height).toBeGreaterThanOrEqual(44);
  });

  test("gives a finger the whole start of the row", async ({ page }) => {
    await page.goto(CARD);
    const row = table(page).getByRole("row", { name: "Sacha Morel" });
    await row.scrollIntoViewIfNeeded();
    const { x, y, height } = await row.boundingBox();
    await page.mouse.click(x + 42, y + height - 4);
    await expect(box(page, "Select Sacha Morel")).toBeChecked();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the rows and their actions work, the useless box is hidden", async ({ page }) => {
    await page.goto(CARD);
    await expect(all(page)).toBeHidden();
    await expect(table(page).getByRole("combobox")).toBeHidden();
    await box(page, "Select Sacha Morel").check();
    await expect(suspend(page)).toBeVisible();
  });
});

test("the rows step back while others are on their way, in forced colours too", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto(CARD);
  await page.locator(".demo .table:has(.table-detail)").first().evaluate((table) => (table.ariaBusy = "true"));
  const grey = await page.evaluate(() => {
    document.body.style.color = "GrayText";
    return getComputedStyle(document.body).color;
  });
  for (const text of ["Vacation", "Off-site copy"]) {
    const row = page.locator('.demo [aria-busy="true"] th[scope="row"]', { hasText: text });
    await expect(row).toHaveCSS("color", grey);
    await expect(row.locator("a, summary > .icon")).toHaveCSS("color", grey);
  }
});

const opening = (page, example) => page.locator(".demo .table:has(.table-detail)").nth(example);
const name = (page, text) => page.locator(".demo summary", { hasText: text });
const detail = (page, text) => page.locator(".demo tr", { has: page.locator("summary", { hasText: text }) }).locator("+ .table-detail");
const left = (locator) =>
  locator.evaluate((element) => {
    const text = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, (node) =>
      node.data.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP,
    );
    const range = document.createRange();
    range.selectNodeContents(text.nextNode());
    return Math.round(range.getBoundingClientRect().left);
  });

test.describe("a row that opens, without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the keyboard opens and closes it, and the others stay as they were", async ({ page }) => {
    await page.goto(CARD);
    const title = name(page, "Photo backup");
    const arrow = title.locator(".icon");
    await expect(detail(page, "Off-site copy")).toBeVisible();
    await expect(detail(page, "Photo backup")).toBeHidden();
    await expect(arrow).toHaveCSS("rotate", "none");

    await title.press("Enter");
    await expect(detail(page, "Photo backup")).toBeVisible();
    await expect(detail(page, "Off-site copy")).toBeVisible();
    await expect(arrow).toHaveCSS("rotate", "90deg");

    await title.press("Space");
    await expect(detail(page, "Photo backup")).toBeHidden();
  });
});

for (const width of [1440, 320]) {
  test(`the names, with or without an arrow, and the details share one edge at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto(CARD);
    const edges = [name(page, "Off-site copy"), detail(page, "Off-site copy")];
    edges.push(opening(page, 0).getByRole("rowheader", { name: /Cleanup/ }));
    const [first, ...others] = await Promise.all(edges.map(left));
    expect(others).toEqual([first, first]);

    for (const text of ["Document copy", "To the office"]) {
      expect(await left(detail(page, text))).toBe(await left(name(page, text)));
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });

  test(`a finger has room to open a row at ${width} px, which keeps its height`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto(CARD);
    const title = name(page, "Photo backup");
    expect((await title.boundingBox()).height).toBeGreaterThanOrEqual(44);
    if (width === 320) return;
    const height = (row) => row.evaluate((element) => element.getBoundingClientRect().height);
    const row = title.locator("xpath=ancestor::tr");
    expect(Math.abs((await height(row)) - 56)).toBeLessThanOrEqual(1);
  });
}

test("choosing a row tints its detail too, and opens nothing", async ({ page }) => {
  await page.goto(CARD);
  const color = (locator) => locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  const chosen = opening(page, 1).getByRole("row", { name: "Select Document copy" });
  await page.mouse.move(0, 0);
  expect(await color(detail(page, "Document copy"))).toBe(await color(chosen));

  await opening(page, 1).getByRole("checkbox", { name: "Select Document copy" }).uncheck();
  await page.mouse.move(0, 0);
  await expect(detail(page, "Document copy")).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

  await opening(page, 1).getByRole("checkbox", { name: "Select Music backup" }).check();
  await expect(detail(page, "Music backup")).toBeHidden();
  await expect(opening(page, 1).getByRole("status")).toHaveText("1 run selected");
});

// Firefox gives no name to a header whose text is inside `<details>`.
test("every row that opens has the name that is seen", async ({ page }) => {
  await page.goto(CARD);
  const names = await page.locator(".demo th:has(> details)").evaluateAll((headers) =>
    headers.map((header) => [header.ariaLabel, header.querySelector("summary > span").firstChild.data]),
  );
  expect(names.length).toBeGreaterThan(0);
  for (const [label, seen] of names) expect(label).toBe(seen);
});

test.describe("a detail that htmx brings", () => {
  // The HTML of the card, which is shown there as code only.
  async function load(page) {
    await page.goto(CARD);
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    const requests = [];
    await page.route("**/runs/42/detail", (route) => void requests.push(route));
    await page.evaluate(() => {
      const code = [...document.querySelectorAll("main pre")].find((pre) => pre.textContent.includes('hx-trigger="toggle once"'));
      const block = document.createElement("div");
      block.id = "loaded";
      block.innerHTML = `<div class="table"><table><tbody>${code.textContent.replaceAll("…", "Copy")}</tbody></table></div>`;
      document.querySelector("main").prepend(block);
      window.htmx.process(block);
    });
    const row = page.locator("#loaded");
    await row.locator("summary").click();
    await expect.poll(() => requests.length).toBe(1);
    return { requests, row, title: row.locator("summary"), cell: row.locator(".table-detail > td") };
  }

  test("is asked for once, at the first opening", async ({ page }) => {
    const { requests, cell, title } = await load(page);
    await expect(cell.getByText("Loading the details")).toBeVisible();
    await expect(cell.getByRole("alert")).toBeHidden();
    await requests[0].fulfill({ contentType: "text/html", body: "<p>214 changed files</p>" });
    await expect(cell).toHaveText("214 changed files");

    await title.click();
    await expect(cell).toBeHidden();
    await title.click();
    await expect(cell).toHaveText("214 changed files");
    expect(requests).toHaveLength(1);
  });

  test("says that it failed, with a way to try again", async ({ page }) => {
    const { requests, cell, title } = await load(page);
    await requests[0].fulfill({ status: 500, contentType: "text/html", body: "<h1>Error</h1>" });
    await expect(cell.getByRole("alert")).toBeVisible();
    await expect(cell.getByRole("link", { name: "Try again" })).toHaveAttribute("href", /open=42$/);
    await expect(cell.getByText("Loading the details")).toHaveCount(0);
    await expect(title).toBeFocused();
  });
});

test("sets the sums against the amounts, in columns and in blocks", async ({ page }) => {
  await page.goto(CARD);
  const sums = page.locator("table", { has: page.locator("tfoot") });
  const right = (locator) => locator.evaluate((el) => el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).paddingRight));
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const amounts = await sums.locator("tr > td:last-child").all();
    expect(amounts).toHaveLength(7);
    const edge = await right(amounts.at(-1));
    for (const amount of amounts.slice(width === 320 ? 2 : 0)) expect(await right(amount), `${width} px`).toBeCloseTo(edge, 0);
    const [name, amount] = await sums.locator(".table-sum").last().locator("> *").evaluateAll((all) => all.map((el) => el.getBoundingClientRect().toJSON()));
    expect(name.right).toBeLessThanOrEqual(amount.left + 1);
    if (width === 1280) await expect(sums.locator(".table-sum > th").last()).toHaveCSS("text-align", "end");
    expect(name.top).toBe(amount.top);
  }
});

test("leaves alone a last row that sums each column", async ({ page }) => {
  await page.goto(CARD);
  const plain = page.locator(".table-plain:has(tfoot)");
  await plain.locator("tfoot").evaluate((foot) => {
    foot.innerHTML = '<tr><th scope="row">Total</th><td>1 done</td><td class="number">128.5</td><td class="number">$12,480.00</td></tr>';
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(plain.locator("tfoot td").first()).toHaveCSS("text-align", "start");
  await page.setViewportSize({ width: 320, height: 800 });
  await plain.locator("tfoot tr").evaluate((row) => row.insertAdjacentHTML("beforeend", "<td>Six workshops</td><td>Two in progress</td>"));
  const cells = await plain.locator("tfoot td").evaluateAll((all) => all.map((el) => el.getBoundingClientRect().right));
  expect(Math.max(...cells)).toBeLessThanOrEqual(320);
});

test("keeps a file name whole in a column, and folds a long code on a phone", async ({ page }) => {
  await page.goto(CARD);
  const rows = page.locator(".table-plain tbody").first();
  const code = rows.locator("th > code").first();
  const write = (name) => rows.evaluate((body, text) => body.querySelectorAll("th").forEach((th) => (th.innerHTML = `<code>${text}</code>`)), name);
  await write("charts.min.js");
  await rows.locator("td").first().evaluate((cell) => (cell.textContent = "Draws the charts, and only the pages that have some load it. ".repeat(6)));
  await page.setViewportSize({ width: 1000, height: 800 });
  expect(await code.evaluate((el) => el.getClientRects().length)).toBe(1);
  await page.setViewportSize({ width: 390, height: 800 });
  await write("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08");
  expect((await code.boundingBox()).width).toBeLessThan(390);
});

test.describe("one level per row", () => {
  const levels = (page) => page.locator(".demo .table-levels");
  const level = (page, name) => levels(page).getByRole("radio", { name, exact: true });

  test("the level is read with its row, and the keyboard goes from row to row", async ({ page }) => {
    await page.goto(CARD);
    await level(page, "Read for Volunteers").focus();
    await page.keyboard.press("ArrowRight");
    await expect(level(page, "Write for Volunteers")).toBeChecked();
    await expect(level(page, "Manage for Board of directors")).toBeChecked();
    await page.keyboard.press("Tab");
    await expect(level(page, "Write for Treasury")).toBeFocused();
  });

  test("the whole cell is the target of its radio button, under the name of its column", async ({ page }) => {
    await page.goto(CARD);
    await levels(page).scrollIntoViewIfNeeded();
    const [box, cell, header] = await Promise.all(
      [level(page, "Read for Treasury"), levels(page).locator("tbody tr:nth-child(3) td").nth(1), levels(page).getByRole("columnheader", { name: "Read" })].map((part) => part.boundingBox()),
    );
    const middle = ({ x, width }) => x + width / 2;
    expect(Math.abs(middle(box) - middle(header))).toBeLessThan(1);
    await page.mouse.click(cell.x + 4, cell.y + cell.height / 2);
    await expect(level(page, "Read for Treasury")).toBeChecked();
  });

  test("on a phone, the levels are written under the name", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(CARD);
    const row = levels(page).getByRole("row", { name: /^Volunteers/ });
    const name = await row.getByRole("rowheader").boundingBox();
    const words = await row.locator(".check > span").evaluateAll((all) => all.map((word) => word.getBoundingClientRect().toJSON()));
    expect(words).toHaveLength(4);
    for (const { top, width } of words) {
      expect(top).toBeGreaterThanOrEqual(name.y + name.height);
      expect(width).toBeGreaterThan(20);
    }
    expect(words[1].top).toBe(words[0].top);
    expect(words[2].top).toBeGreaterThan(words[0].bottom);
  });

  test("a row inserted later, with one long word, never widens the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(CARD);
    const html = await levels(page).evaluate((table) => table.outerHTML);
    const block = await insert(page, html.replaceAll(/Volunteers|Manage/g, "Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunt"));
    await expect(block.getByRole("radio").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  });
});
