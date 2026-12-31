import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const FOLDER = join(import.meta.dirname, "../docs/components");
const WORD = "Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunt";
// Numbers, dates and keys stay whole. The last ones are words of the interface, short in every language.
const WHOLE = "time, data, td.number, kbd, .nav-count, .player-time, .filter-name, .convo-draft, [popovertarget=menu]";

const cards = readdirSync(FOLDER)
  .filter((file) => file !== "README.md")
  .map((file) => {
    const screens = readFileSync(join(FOLDER, file), "utf8").matchAll(/^```html page (\S+)/gm);
    return [file.replace(".md", ""), [...screens].map(([, name]) => name)];
  });

for (const [card, screens] of cards) {
  test(`${card}: a name in one long word never widens the page of a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    const wide = {};
    for (const name of [card, ...screens]) {
      await page.goto(`/_site/docs/components/${name}.html`);
      const found = await page.evaluate(
        ([word, whole, examples]) => {
          const width = () => document.documentElement.scrollWidth;
          const found = new Set();
          for (const root of document.querySelectorAll(examples)) {
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
            const texts = [];
            while (walker.nextNode()) texts.push(walker.currentNode);
            for (const text of texts) {
              const element = text.parentElement;
              if (!text.data.trim() || !element.checkVisibility() || element.closest(`${whole}, svg, option, pre`)) continue;
              const { data } = text;
              text.data = word;
              if (width() > window.innerWidth) found.add(`${width()} px: ${element.outerHTML.slice(0, 120)}`);
              text.data = data;
            }
          }
          return [...found];
        },
        [WORD, WHOLE, name === card ? ".demo" : "body"],
      );
      if (found.length) wide[name] = found;
    }
    expect(wide).toEqual({});
  });
}

test("a long title leaves the words of the button beside it whole", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/_site/docs/components/page-top.html");
  const widths = await page.evaluate(() => {
    const row = document.createElement("div");
    row.innerHTML = '<p>Berths</p><button class="btn" type="button">Reservations</button>';
    row.style.display = "flex";
    document.querySelector("main").prepend(row);
    const button = row.lastChild;
    const before = button.offsetWidth;
    row.firstChild.textContent = "Quarterly review of the harbor ".repeat(8);
    return [before, button.offsetWidth];
  });
  expect(widths[1]).toBe(widths[0]);
});

test("a column keeps its short words whole beside a long text", async ({ page }) => {
  await page.goto("/_site/docs/components/page-top.html");
  const heights = await page.evaluate(() => {
    const table = document.createElement("table");
    table.innerHTML = "<tr><td>Reservations</td><td>Berths</td></tr>";
    document.querySelector("main").prepend(table);
    const word = document.createRange();
    word.selectNodeContents(table.querySelector("td"));
    const before = word.getBoundingClientRect().height;
    table.querySelector("td + td").textContent = "Quarterly review of the harbor ".repeat(40);
    return [before, word.getBoundingClientRect().height];
  });
  expect(heights[1]).toBe(heights[0]);
});

test("a wide logo keeps its shape in the bar and in the first steps", async ({ page }) => {
  for (const [name, logo] of [["page-top", ".brand > img"], ["setup-team", ".so-far > header > img"]]) {
    await page.goto(`/_site/docs/components/${name}.html`);
    await expect(page.locator(logo).first()).toHaveCSS("object-fit", "contain");
  }
});
