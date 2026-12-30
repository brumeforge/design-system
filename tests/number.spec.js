import { expect, test } from "@playwright/test";
import { insert } from "./insert.mjs";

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
for (const card of ["number"]) {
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
