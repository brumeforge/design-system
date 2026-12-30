import { expect, test } from "@playwright/test";
import { chart, insert } from "./insert.mjs";

const CARD = "/_site/docs/components/number.html";
const plain = (text) => text.replace(/\s/g, " ");
const number = (value, attributes = "", text = value) => `<data class="number" value="${value}" ${attributes}>${text}</data>`;
const EUR = 'data-currency="EUR"';

// A page as an application would write it, with the language of the profile.
async function open(page, lang, path = CARD) {
  await page.route(`**${path}`, async (route) => {
    const response = await route.fetch();
    return route.fulfill({ response, body: (await response.text()).replace('<html lang="en"', `<html lang="${lang}"`) });
  });
  await page.goto(path);
}

async function written(page, value, attributes) {
  const block = await insert(page, number(value, attributes));
  const text = plain(await block.textContent());
  await block.evaluate((element) => element.remove());
  return text;
}

// The page, the browser, then an amount and a number. A browser in English reads all of them.
for (const [lang, locale, amount, count] of [
  ["en-US", "fr-FR", "€1,245.50", "1,245,853"],
  ["fr", "en-US", "1 245,50 €", "1 245 853"],
  ["fr", "fr-CH", /^1[ '’]245\.50 €$/, /^1[ '’]245[ '’]853$/],
  ["de-CH", "en-US", /^EUR 1['’]245\.50$/, /^1['’]245['’]853$/],
  ["de", "de-AT", /^€ 1\.245,50$/, "1 245 853"],
]) {
  test(`a page in ${lang} read in a browser in ${locale}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ locale, baseURL });
    const page = await context.newPage();
    await open(page, lang);
    for (const [expected, ...value] of [
      [amount, "1245.5", EUR],
      [count, "1245853"],
    ]) {
      const text = await written(page, ...value);
      if (expected instanceof RegExp) expect(text).toMatch(expected);
      else expect(text).toBe(expected);
    }
    await context.close();
  });
}

test("the currency is the one of the amount, and says which dollar", async ({ page }) => {
  await open(page, "en-GB");
  expect(await written(page, "1245.50", 'data-currency="USD"')).toBe("US$1,245.50");
  expect(await written(page, "1245.50", 'data-currency="GBP"')).toBe("£1,245.50");
});

// What the card promises, in English then in French.
for (const [value, attributes, english, french] of [
  ["1190", EUR, "€1,190", "1 190 €"],
  ["1190.00", EUR, "€1,190.00", "1 190,00 €"],
  ["0.0035", EUR, "€0.0035", "0,0035 €"],
  ["1245.00", 'data-currency="JPY"', "¥1,245", "1 245 JPY"],
  ["-128.75", EUR, "−€128.75", "−128,75 €"],
  ["2.50", "", "2.50", "2,50"],
  ["43.5", 'data-unit="percent"', "43.5%", "43,5 %"],
  ["1293", 'data-unit="gigabyte"', "1,293 GB", "1 293 Go"],
  ["750", 'data-unit="kilobyte"', "750 KB", "750 Ko"],
  ["90", 'data-unit="kilometer-per-hour"', "90 km/h", "90 km/h"],
  ["1840", 'data-unit="req/s"', "1,840 req/s", "1 840 req/s"],
  ["230", `${EUR} data-sign`, "+€230", "+230 €"],
  ["0", "data-sign", "0", "0"],
  ["1245853", "data-compact", "1.2M", "1,2 M"],
  ["1245853", 'data-compact="3"', "1.25M", "1,25 M"],
  ["10", `${EUR} data-to="20"`, "€10 – €20", "10–20 €"],
  ["-20", `${EUR} data-to="-10"`, "−€20 – −€10", "−20 € – −10 €"],
  ["10", `${EUR} data-to="10.00"`, "€10.00", "10,00 €"],
]) {
  test(`writes ${value} ${attributes}`, async ({ page }) => {
    await open(page, "en-US");
    expect(await written(page, value, attributes)).toBe(english);
    await page.evaluate(() => (document.documentElement.lang = "fr-FR"));
    expect(await written(page, value, attributes)).toBe(french);
  });
}

test("a passage in another language keeps its own way", async ({ page }) => {
  await open(page, "en-US");
  const block = await insert(page, `<p lang="fr">${number("1245.50", EUR)}</p>`);
  expect(plain(await block.textContent())).toBe("1 245,50 €");
});

test("leaves alone what is not a number", async ({ page }) => {
  await open(page, "fr-FR");
  const block = await insert(
    page,
    `${number("", "", "None")} ${number("1,245", "", "1,245 (sic)")} <data value="42">Reference 42</data> ${number("10", 'data-to="?"', "from 10")}`,
  );
  await expect(block).toHaveText("None 1,245 (sic) Reference 42 from 10");
});

test("an attribute that means nothing is reported, and the next numbers are written", async ({ page }) => {
  await open(page, "fr-FR");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.name));
  const block = await insert(page, `${number("5", 'data-currency="€"', "€5")} ${number("5", 'data-compact="true"', "5")} ${number("1.5")}`);
  await expect(block).toHaveText("€5 5 1,5");
  expect(errors).toEqual(["RangeError", "RangeError"]);
});

test("a number never breaks, and its spaces can be seen", async ({ page }) => {
  await open(page, "en-US");
  const values = [["1293", 'data-unit="gigabyte"'], ["10", `${EUR} data-to="20"`], ["-1245.50", EUR]];
  const block = await insert(page, values.map((value) => `<p>${number(...value)}</p>`).join(""));
  await block.evaluate((element) => (element.style.width = "1px"));
  for (const one of await block.locator("data").all()) expect(await one.evaluate((data) => data.getClientRects().length)).toBe(1);
  // The font draws the narrow space of the browser too thin to be seen.
  await block.evaluate((element) => element.remove());
  await page.evaluate(() => (document.documentElement.lang = "fr-FR"));
  expect(await (await insert(page, number("1245853"))).textContent()).not.toContain("\u202f");
});

test("what htmx brings is written the same way", async ({ page }) => {
  await open(page, "fr-FR");
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  await page.route("**/total", (route) => route.fulfill({ contentType: "text/html", body: number("1245.50", EUR, "€1,245.50") }));
  await page.evaluate(() => {
    document.querySelector("main").insertAdjacentHTML("afterbegin", '<p id="total">…</p>');
    return window.htmx.ajax("GET", "/total", { target: "#total" });
  });
  await expect(page.locator("#total")).toHaveText(/^1\s245,50\s€$/);
});

// Same text with and without the script: nothing moves when the page loads.
for (const card of ["number", "board", "chart", "figures", "quota", "ranking", "share", "table"]) {
  test(`the script finds the numbers already written: ${card}`, async ({ browser, baseURL }) => {
    const [served, shown] = await Promise.all(
      [false, true].map(async (javaScriptEnabled) => {
        const context = await browser.newContext({ locale: "en-US", baseURL, javaScriptEnabled });
        const page = await context.newPage();
        await page.goto(`/_site/docs/components/${card}.html`);
        const texts = await page.locator("data.number").allTextContents();
        await context.close();
        return texts.map(plain);
      }),
    );
    expect(shown.length).toBeGreaterThan(0);
    expect(shown).toEqual(served);
  });
}

test.describe("in a chart", () => {
  // The cells of a chart, each with its <data>.
  const amounts = (html, attributes = EUR) =>
    html.replace(/<td data-value="([\d.-]+)">[\d.-]+<\/td>/g, (_, value) => `<td>${number(value, attributes)}</td>`);
  const trial = () => amounts(chart("bars", ["A", "B"], { October: [1545, 515], November: [1390, 600] }));

  for (const [lang, ticks, total, cell] of [
    ["en-US", ["0", "€500", "€1,000", "€1,500", "€2,000", "€2,500"], "€2,060", "€1,545"],
    ["fr-FR", ["0", "500 €", "1 000 €", "1 500 €", "2 000 €", "2 500 €"], "2 060 €", "1 545 €"],
  ]) {
    test(`the axis, the total, the values read and the table agree: ${lang}`, async ({ page }) => {
      await open(page, lang);
      const block = await insert(page, trial());
      const labels = await block.locator('svg text[text-anchor="end"]').allTextContents();
      expect(labels.map(plain)).toEqual(ticks);
      expect(plain(await block.locator(".peak").textContent())).toBe(total);
      expect(plain(await block.locator("td").first().textContent())).toBe(cell);
      const plot = block.getByRole("slider");
      await plot.focus();
      await page.keyboard.press("Home");
      expect(plain(await block.locator(".plot-tip").textContent())).toContain(cell);
      expect(plain(await plot.getAttribute("aria-valuetext"))).toContain(`A ${cell}`);
    });
  }

  test("a round total keeps the decimals of its parts, and so do the steps", async ({ page }) => {
    await open(page, "en-US");
    const block = await insert(page, amounts(chart("bars", ["A", "B"], { October: ["1.25", "0.75"] })));
    await expect(block.locator(".peak")).toHaveText("€2.00");
    await expect(block.locator('svg text[text-anchor="end"]')).toHaveText(["0", "€0.50", "€1.00", "€1.50", "€2.00"]);
  });

  test("the total is shortened and signed like its parts", async ({ page }) => {
    await open(page, "en-US");
    const parts = chart("bars", ["A", "B"], { October: [1200000, 1300000] });
    const block = await insert(page, amounts(parts, `${EUR} data-compact data-sign`));
    await expect(block.locator(".peak")).toHaveText("+€2.5M");
  });

  test("a number in the header of a row says nothing of the axis", async ({ page }) => {
    await open(page, "en-US");
    const off = `<th scope="row">October<small>${number("12", 'data-unit="percent"')} off</small></th>`;
    const block = await insert(page, trial().replace('<th scope="row">October</th>', off));
    await expect(block.locator('svg text[text-anchor="end"]').last()).toHaveText("€2,500");
  });

  test("the total of the older HTML has its unit too", async ({ page }) => {
    await open(page, "en-US");
    const block = await insert(page, chart("bars", ["A", "B"], { October: [60, 50], November: [20, 30] }, 'data-unit="GB"'));
    await expect(block.locator(".peak")).toHaveText(/^110\sGB$/);
  });
});

test("the bars of a ranking and the strip of a share follow the value", async ({ page }) => {
  await open(page, "fr-FR");
  const row = (name, value, note = "") => `<tr><th scope="row">${name}</th><td>${number(value, EUR)}</td>${note}</tr>`;
  const note = `<td class="ranking-note">${number("900", 'data-unit="percent" data-sign')}</td>`;
  const table = (name, rows) => `<div><table class="${name}"><caption>${name}</caption><tbody>${rows}</tbody></table></div>`;
  const block = await insert(page, table("ranking", row("A", 200, note) + row("B", 100, note) + row("Refund", -40, note)) + table("share", row("A", 75) + row("B", 25)));
  const widths = (selector) => block.locator(selector).evaluateAll((all) => all.map((bar) => bar.getBoundingClientRect().width));
  const [first, second, ...below] = await widths(".ranking-bar > i");
  expect(below).toEqual([0]);
  expect(Math.abs(second / first - 0.5)).toBeLessThan(0.02);
  const [large, small] = await widths(".share-bar > i");
  expect(Math.abs(large / small - 3)).toBeLessThan(0.1);
});
