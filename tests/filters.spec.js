import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/filters.html";
const few = (page) => page.getByRole("search", { name: "People" });
const many = (page) => page.getByRole("search", { name: "Expenses", exact: true });
const expert = (page) => page.getByRole("search", { name: "Expense log" });
const filter = (form, name) =>
  form.locator(".filter").filter({ has: form.page().locator(".filter-name", { hasText: new RegExp(`^${name}$`) }) });
const button = (form, name) => filter(form, name).locator("> [popovertarget]");
const value = (form, name) => filter(form, name).locator(".filter-value");
const remove = (form, name) => form.getByRole("button", { name: `Remove the ${name} filter` });
const everything = (page) => many(page).locator("[data-filters-all]");
const drawer = (page) => page.getByRole("dialog", { name: "Filter expenses" });
// A choice whose name has an accent: the card has none.
const rename = (form, choice, name) =>
  form.locator(`[value="${choice}"]`).evaluate((input, name) => (input.nextSibling.data = name), name);
const sent = (form) => form.evaluate((element) => new URLSearchParams(new FormData(element)).toString());
const axe = async (page) => {
  const { violations } = await new AxeBuilder({ page })
    .options({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] })
    .analyze();
  return violations.map((v) => [v.id, v.nodes.map((n) => n.target)]);
};

test.beforeEach(({ page }) => page.goto(CARD));

test("the button of a filter says what is chosen", async ({ page }) => {
  const form = few(page);
  await button(form, "Group").click();
  await form.getByRole("checkbox", { name: "Neighbors" }).check();
  await expect(value(form, "Group")).toHaveText("Friends +2");
  await form.getByRole("checkbox", { name: "Friends" }).uncheck();
  await expect(value(form, "Group")).toHaveText("Family, Neighbors");

  await page.keyboard.press("Escape");
  await expect(button(form, "Group")).toBeFocused();
  expect(await sent(form)).toBe("q=&group=family&group=neighbours");
});

for (const [lang, colon, amounts] of [
  ["fr", "\u00a0:", /^12,50\s€ to 1\s050\s€$/],
  ["en", ":", "€12.50 to €1,050"],
]) {
  test(`writes the colon and the numbers the way of a page in ${lang}`, async ({ page }) => {
    await page.route("**/filters.html", async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace('<html lang="en"', `<html lang="${lang}"`) });
    });
    await page.goto(CARD);
    const after = (locator) => locator.evaluate((element) => getComputedStyle(element, "::after").content);
    expect(await after(button(few(page), "Group").locator(".filter-name"))).toBe(`"${colon}"`);

    const bar = expert(page).getByRole("combobox");
    await bar.pressSequentially("mir");
    const name = expert(page).getByRole("option").first().locator(".muted");
    expect(await name.evaluate((element) => element.textContent)).toBe(`Paid by${colon}`);
    await bar.fill("paid");
    await bar.press("Enter");
    expect(await after(button(expert(page), "Paid by").locator(".filter-name"))).toBe(`"${colon} …"`);

    await bar.press("Escape");
    await bar.fill("12.5-1050");
    await bar.press("Enter");
    await expect(value(expert(page), "Amount")).toHaveText(amounts);
  });
}

test("removing a filter empties it and keeps the focus at hand", async ({ page }) => {
  const form = few(page);
  await expect(remove(form, "Status")).toBeHidden();
  await remove(form, "Group").click();
  await expect(value(form, "Group")).toHaveText("");
  await expect(remove(form, "Group")).toBeHidden();
  await expect(button(form, "Group")).toBeFocused();
  expect(await sent(form)).toBe("q=");
});

test("the drawer holds every filter once, and gives the fields back", async ({ page }) => {
  const form = many(page);
  await expect(button(form, "Amount")).toBeHidden();
  await everything(page).click();
  await expect(drawer(page).locator("summary")).toHaveCount(6);
  await expect(drawer(page).getByRole("checkbox", { name: "Groceries" })).toBeChecked();

  await drawer(page).locator("summary", { hasText: "Amount" }).click();
  await drawer(page).getByLabel("From (€)").fill("20");
  await expect(drawer(page).locator("summary", { hasText: "Amount" })).toContainText("from €20");
  await drawer(page).getByLabel("To (€)").fill("50");
  await drawer(page).locator("summary", { hasText: "Receipt" }).click();
  await drawer(page).getByRole("radio", { name: "Without a receipt" }).check();
  await drawer(page).getByRole("button", { name: "See 116 expenses" }).click();

  await expect(drawer(page)).toBeHidden();
  await expect(everything(page)).toBeFocused();
  await expect(value(form, "Amount")).toHaveText("€20 to €50");
  await expect(value(form, "Receipt")).toHaveText("Without a receipt");
  expect(await sent(form)).toBe("q=&category=groceries&min=20&max=50&receipt=without");
  await button(form, "Amount").click();
  await expect(form.getByLabel("From (€)")).toHaveValue("20");
  await page.keyboard.press("Escape");

  await remove(form, "Amount").click();
  await expect(button(form, "Amount")).toBeHidden();
  await expect(everything(page)).toBeFocused();
});

test("the drawer empties all the filters, and a click beside closes it", async ({ page }) => {
  await everything(page).click();
  await drawer(page).getByRole("button", { name: "Remove all" }).click();
  await expect(drawer(page).getByRole("checkbox", { name: "Groceries" })).not.toBeChecked();
  await page.mouse.click(20, 200);
  await expect(drawer(page)).toBeHidden();
  await expect(value(many(page), "Category")).toHaveText("");
});

test("a less common filter stays open when its last value goes", async ({ page }) => {
  const form = many(page);
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Merchant" }).click();
  await drawer(page).getByRole("checkbox", { name: "Morin Garage" }).check();
  await page.keyboard.press("Escape");
  await button(form, "Merchant").click();
  await form.getByRole("checkbox", { name: "Morin Garage" }).uncheck();
  await expect(form.getByRole("checkbox", { name: "Morin Garage" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button(form, "Merchant")).toBeHidden();
});

test("a long list is searched without accents, and the form hears nothing of it", async ({ page }) => {
  await rename(many(page), "lenoir", "Épicerie Lenoir");
  await many(page).evaluate((form) => {
    window.heard = [];
    for (const type of ["input", "submit"]) form.addEventListener(type, (event) => window.heard.push(event.type));
  });
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Merchant" }).click();
  const find = drawer(page).getByRole("searchbox", { name: "Search for a merchant" });
  const shops = drawer(page).locator('[name="shop"]:visible');
  await find.fill("epic");
  await expect(shops).toHaveCount(1);
  await expect(drawer(page).getByRole("checkbox", { name: "Épicerie Lenoir" })).toBeVisible();
  await find.fill("zzz");
  await expect(drawer(page).getByText("No merchant with this name")).toBeVisible();
  await find.press("Enter");
  expect(await page.evaluate(() => window.heard)).toEqual([]);
  await find.fill("");
  await expect(shops).toHaveCount(9);
});

test("the form goes by itself once a panel closes, and only after a change", async ({ page }) => {
  const form = few(page);
  await form.evaluate((element) => element.setAttribute("data-submit", ""));
  await button(form, "Status").click();
  await page.keyboard.press("Escape");
  await expect(button(form, "Status")).toHaveAttribute("popovertarget", "people-state");
  await expect(page).toHaveURL(/filters\.html$/);

  await button(form, "Status").click();
  await form.getByRole("checkbox", { name: "Invited" }).check();
  await expect(page).toHaveURL(/filters\.html$/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\?q=&group=friends&group=family&state=invited$/);
});

test("a refused value opens its panel again, once", async ({ page }) => {
  const form = many(page);
  await form.evaluate((element) => element.setAttribute("data-submit", ""));
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Amount" }).click();
  await drawer(page).getByLabel("From (€)").fill("-5");
  await drawer(page).getByRole("button", { name: "See 116 expenses" }).click();
  await expect(drawer(page)).toBeHidden();
  await expect(form.getByLabel("From (€)")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(form.getByLabel("From (€)")).toBeHidden();

  await button(form, "Amount").click();
  await form.getByLabel("From (€)").fill("5");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/min=5&max=/);
});

test("two amounts in the wrong order are refused, with the reason", async ({ page }) => {
  const form = many(page);
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Amount" }).click();
  await drawer(page).getByLabel("From (€)").fill("1250.5");
  await expect(drawer(page).locator("summary", { hasText: "Amount" })).toContainText("from €1,250.50");
  await drawer(page).getByLabel("To (€)").fill("20");
  await drawer(page).getByLabel("To (€)").blur();
  const reason = drawer(page).getByText("The first amount is greater than the second");
  await expect(reason).toBeVisible();
  expect(await form.evaluate((element) => element.checkValidity())).toBe(false);
  await drawer(page).getByRole("button", { name: "Remove all" }).click();
  await expect(reason).toBeHidden();
  expect(await form.evaluate((element) => element.checkValidity())).toBe(true);
});

test("a filter emptied in its own panel hands the focus over", async ({ page }) => {
  const form = many(page);
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Amount" }).click();
  await drawer(page).getByLabel("From (€)").fill("20");
  await page.keyboard.press("Escape");
  await button(form, "Amount").click();
  await form.getByLabel("From (€)").fill("");
  await page.keyboard.press("Escape");
  await expect(button(form, "Amount")).toBeHidden();
  await expect(everything(page)).toBeFocused();
});

test("a filter without any value leaves the others alone", async ({ page }) => {
  await many(page).evaluate((form) => form.querySelectorAll('[name="payer"]').forEach((input) => input.parentElement.remove()));
  await everything(page).click();
  await expect(drawer(page).locator("summary")).toHaveCount(6);
  await page.keyboard.press("Escape");
  await button(many(page), "Category").click();
  await expect(many(page).getByRole("checkbox", { name: "Groceries" })).toBeVisible();
});

test("Enter in a field sends the form", async ({ page }) => {
  await few(page).getByRole("searchbox").fill("elie");
  await few(page).getByRole("searchbox").press("Enter");
  await expect(page).toHaveURL(/\?q=elie&group=friends&group=family$/);
});

test("reads again what the browser restores or htmx inserts", async ({ page }) => {
  const form = few(page);
  await form.evaluate((element) => {
    element.querySelector('[value="invited"]').checked = true;
    dispatchEvent(new PageTransitionEvent("pageshow"));
  });
  await expect(value(form, "Status")).toHaveText("Invited");
});

test.describe("the bar for experts", () => {
  const input = (page) => expert(page).getByRole("combobox");
  const options = (page) => expert(page).getByRole("option");
  const list = (page) => expert(page).getByRole("listbox");

  test("suggests filters, then their values", async ({ page }) => {
    await input(page).click();
    await expect(options(page)).toHaveText([/Category/, /Paid by/, /Amount/, /Contains/]);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(options(page).nth(1)).toHaveAttribute("id", await input(page).getAttribute("aria-activedescendant"));
    await page.keyboard.press("Enter");
    await expect(options(page)).toHaveText([/Camille/, /Louis/, /Mireille/]);
    await page.keyboard.type("lou");
    await page.keyboard.press("Enter");
    await expect(value(expert(page), "Paid by")).toHaveText("Louis");
    await expect(options(page).nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(input(page)).toBeFocused();
    expect(await sent(expert(page))).toBe("category=groceries&category=health&payer=louis&min=&max=&q=");
  });

  test("finds a value directly, without its accents", async ({ page }) => {
    await rename(expert(page), "health", "Santé");
    await input(page).pressSequentially("mir");
    await expect(options(page).first()).toHaveText(/Paid by.*Mireille/);
    await input(page).press("Enter");
    await expect(value(expert(page), "Paid by")).toHaveText("Mireille");
    await input(page).pressSequentially("sante");
    await input(page).press("Enter");
    await expect(value(expert(page), "Category")).toHaveText("Groceries");
  });

  for (const [typed, text] of [
    [">50", "from €50"],
    ["<12,5", "up to €12.50"],
    ["<1,250", "up to €1,250"],
    ["<0,125", "up to €0.125"],
    ["1,250.5-1,300,000", "€1,250.50 to €1,300,000"],
    ["€50", "from €50"],
    [">€50", "from €50"],
    ["<50 EUR", "up to €50"],
    ["€200-€1050", "€200 to €1,050"],
    ["200-1050", "€200 to €1,050"],
    ["50-20", "€20 to €50"],
    ["80", "from €80"],
  ]) {
    test(`understands the amount ${typed}`, async ({ page }) => {
      await input(page).pressSequentially(typed);
      await input(page).press("Enter");
      await expect(value(expert(page), "Amount")).toHaveText(text);
    });
  }

  test("reads an amount the way of the page", async ({ page }) => {
    for (const [lang, typed, text] of [
      ["fr-FR", "<1,250", /^up to 1,25\s€$/],
      ["fr-FR", "<1 250 €", /^up to 1\s250\s€$/],
      ["de-DE", "<1.250,5", /^up to 1\.250,50\s€$/],
      ["de-DE", "<12.5", /^up to 12,50\s€$/],
      // Austria separates the thousands of an amount in its own way.
      ["de-AT", "<1.250", /^up to €\s1\.250$/],
      ["fr-CH", "<1'250.5", /^up to 1[\s'’]250\.50\s€$/],
    ]) {
      await page.evaluate((lang) => (document.documentElement.lang = lang), lang);
      await input(page).fill(typed);
      await input(page).press("Enter");
      await expect(value(expert(page), "Amount")).toHaveText(text);
    }
  });

  test("letters beside a number are not an amount", async ({ page }) => {
    await input(page).fill("Q4");
    await expect(options(page)).toHaveText([/Q4$/]);
  });

  test("the older sentences, with their currency, still work", async ({ page }) => {
    await expert(page).locator("[data-currency]").evaluate((filter) => {
      delete filter.dataset.currency;
      filter.dataset.upTo = "up to €{max}";
    });
    await input(page).fill("<€1,250.5");
    await input(page).press("Enter");
    await expect(value(expert(page), "Amount")).toHaveText("up to €1,250.5");
  });

  test("keeps any other text as text", async ({ page }) => {
    await input(page).fill("<b>judo</b>");
    await expect(options(page)).toHaveText([/<b>judo<\/b>/]);
    await input(page).press("Enter");
    await expect(value(expert(page), "Contains")).toHaveText("<b>judo</b>");
  });

  test("Backspace removes the last filter, a click edits one", async ({ page }) => {
    await input(page).pressSequentially(">50");
    await input(page).press("Enter");
    await input(page).press("Backspace");
    await expect(value(expert(page), "Amount")).toHaveText("");
    await button(expert(page), "Category").click();
    await expect(input(page)).toBeFocused();
    await options(page).filter({ hasText: "Transportation" }).click();
    await expect(value(expert(page), "Category")).toHaveText("Groceries +2");
    await remove(expert(page), "Category").click();
    await expect(filter(expert(page), "Category")).toBeHidden();
    await expect(input(page)).toBeFocused();
  });

  test("says how to type an amount, and shows no empty list", async ({ page }) => {
    await input(page).pressSequentially("amou");
    await input(page).press("Enter");
    await expect(input(page)).toHaveAttribute("placeholder", "50, >50, <50 or 50-200");
    await expect(list(page)).toBeHidden();
    await expect(input(page)).toHaveAttribute("aria-expanded", "false");
    await input(page).pressSequentially("50");
    await expect(options(page)).toHaveCount(2);
    await input(page).press("Enter");
    await expect(input(page)).toHaveAttribute("placeholder", "Add a filter");
  });

  test("a click in the bar, or another window, keeps what is being typed", async ({ page }) => {
    await expert(page).evaluate((element) => element.setAttribute("data-submit", ""));
    await input(page).pressSequentially("louis");
    await input(page).press("Enter");
    await input(page).pressSequentially("cam");
    await expert(page).locator(".query > .icon").click();
    await expect(input(page)).toHaveValue("cam");
    await expect(input(page)).toBeFocused();
    // What the browser sends when the whole window loses the focus: the field stays the active element.
    await input(page).evaluate((element) => element.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
    await expect(input(page)).toHaveValue("cam");
    await expect(options(page)).toHaveText([/Camille/, /cam/]);
    await expect(page).toHaveURL(/filters\.html$/);
  });

  test("Enter sends the form once there is nothing left to choose", async ({ page }) => {
    await input(page).pressSequentially("louis");
    await input(page).press("Enter");
    await expect(value(expert(page), "Paid by")).toHaveText("Louis");
    await input(page).press("Enter");
    await expect(page).toHaveURL(/payer=louis/);
  });

  test("closes when the focus leaves, then sends the form if it goes by itself", async ({ page }) => {
    await expert(page).evaluate((element) => element.setAttribute("data-submit", ""));
    await input(page).pressSequentially("louis");
    await input(page).press("Enter");
    await expect(page).toHaveURL(/filters\.html$/);
    await input(page).press("Escape");
    await expect(page).toHaveURL(/payer=louis/);
  });
});

test.describe("with htmx", () => {
  test("asks for the list at each choice", async ({ page }) => {
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    const asked = [];
    await page.route("**/people?*", (route) => {
      asked.push(new URL(route.request().url()).search);
      return route.fulfill({ contentType: "text/html", body: "<p>10 people</p>" });
    });
    await few(page).evaluate((form) => {
      form.insertAdjacentHTML("afterend", '<div id="people"></div>');
      const attributes = { "hx-get": "/people", "hx-trigger": "submit, input delay:50ms", "hx-target": "#people" };
      for (const [name, value] of Object.entries(attributes)) form.setAttribute(name, value);
      window.htmx.process(form);
    });
    await button(few(page), "Status").click();
    await few(page).getByRole("checkbox", { name: "Active" }).check();
    await expect(page.locator("#people")).toHaveText("10 people");
    await expect(few(page).getByRole("checkbox", { name: "Active" })).toBeVisible();
    await page.keyboard.press("Escape");
    await remove(few(page), "Group").click();
    await expect.poll(() => asked).toEqual(["?q=&group=friends&group=family&state=active", "?q=&state=active"]);
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("only the filters in use stay, the drawer comes from the bottom", async ({ page }) => {
    const form = many(page);
    await expect(button(form, "Category")).toBeVisible();
    await expect(button(form, "Status")).toBeHidden();
    await expect(everything(page)).toHaveAccessibleName("Filters 1");
    await everything(page).click();
    const { x, y, width, height } = await drawer(page).boundingBox();
    expect([x, width, Math.round(y + height)]).toEqual([0, 320, 640]);
    await drawer(page).locator("summary", { hasText: "Status" }).click();
    await drawer(page).getByRole("checkbox", { name: "Refunded" }).check();
    await drawer(page).getByRole("button", { name: "Close" }).click();
    await expect(everything(page)).toHaveAccessibleName("Filters 2");
    await expect(button(form, "Status")).toBeVisible();
  });

  for (const width of [320, 390, 430, 600]) {
    test(`the search keeps the first line with the button at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      const search = await many(page).getByRole("searchbox").boundingBox();
      const all = await everything(page).boundingBox();
      const chip = await filter(many(page), "Category").boundingBox();
      expect(search.width).toBeGreaterThan(100);
      expect(Math.round(all.y)).toBe(Math.round(search.y));
      expect(chip.y).toBeGreaterThanOrEqual(search.y + search.height);
    });
  }

  test("the sheet of a filter has a name and a way out", async ({ page }) => {
    await button(many(page), "Category").click();
    const sheet = page.getByRole("dialog", { name: "Category" });
    await expect(sheet).toHaveCSS("position", "fixed");
    expect(await sheet.evaluate((element) => getComputedStyle(element, "::before").content)).toContain("Category");
    await sheet.getByRole("button", { name: "See expenses" }).click();
    await expect(sheet).toBeHidden();
    await everything(page).click();
    await expect(drawer(page).getByRole("button", { name: "See expenses" })).toHaveCount(0);
  });

  test("a form without a drawer keeps its buttons", async ({ page }) => {
    await expect(button(few(page), "Status")).toBeVisible();
  });
});

for (const colorScheme of ["light", "dark"]) {
  test(`has no defect that axe can find once open, in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await button(few(page), "Group").click();
    expect(await axe(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await everything(page).click();
    expect(await axe(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await button(expert(page), "Category").click();
    await expect(expert(page).getByRole("option")).toHaveCount(4);
    expect(await axe(page)).toEqual([]);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every filter is a button, and the form can be sent", async ({ page }) => {
    await expect(everything(page)).toBeHidden();
    await expect(button(many(page), "Amount")).toBeVisible();
    await expect(remove(many(page), "Category")).toBeHidden();
    await expect(expert(page).getByRole("combobox")).toBeHidden();
    await button(expert(page), "Paid by").click();
    await expert(page).getByRole("checkbox", { name: "Louis" }).check();
    await page.keyboard.press("Escape");
    await expert(page).getByRole("button", { name: "Filter", exact: true }).click();
    await expect(page).toHaveURL(/category=groceries&category=health&payer=louis/);
  });
});

test.describe("a list already in the page", () => {
  const clouds = (page) => page.getByRole("search", { name: "Clouds" });
  const tiles = (page) => page.locator("#clouds .tiles > li:visible strong");
  const count = (page) => page.locator("#clouds [data-filters-shown]");
  const type = (page, text) => clouds(page).getByRole("searchbox").fill(text);
  const level = async (page, name) => {
    await button(clouds(page), "Level").click();
    await clouds(page).getByRole("checkbox", { name }).check();
    await page.keyboard.press("Escape");
  };

  test("the search covers the text and the other words, without accents nor order", async ({ page }) => {
    await type(page, "VÉIL cirro");
    await expect(tiles(page)).toHaveText(["Cirrostratus"]);
    await type(page, "drizzle");
    await expect(tiles(page)).toHaveText(["Stratus"]);
    await type(page, "");
    await expect(tiles(page)).toHaveCount(4);
  });

  test("filters and search narrow each other, and the count says what is kept", async ({ page }) => {
    await expect(count(page)).toHaveText("4 clouds");
    await level(page, "High");
    await expect(tiles(page)).toHaveText(["Cirrus", "Cirrostratus"]);
    await expect(count(page)).toHaveText("2 of 4 clouds");
    await expect(value(clouds(page), "Level")).toHaveText("High");
    await type(page, "halo");
    await expect(tiles(page)).toHaveText(["Cirrostratus"]);
    await expect(count(page)).toHaveText("1 of 4 clouds");
    await type(page, "");
    await remove(clouds(page), "Level").click();
    await expect(count(page)).toHaveText("4 clouds");
  });

  test("several values of a filter add up", async ({ page }) => {
    await level(page, "High");
    await expect(tiles(page)).toHaveCount(2);
    await level(page, "Low");
    await expect(tiles(page)).toHaveCount(4);
  });

  test("nothing matches: a sentence, and a button that brings everything back", async ({ page }) => {
    const none = page.locator("#clouds [data-filters-none]");
    await expect(none).toBeHidden();
    await level(page, "High");
    await type(page, "zzz");
    await expect(none).toBeVisible();
    await expect(count(page)).toHaveText("0 of 4 clouds");
    // The keys of a person: Firefox tells them from a focus given by a script. The filter and its cross come first.
    for (let key = 0; key < 3; key += 1) await page.keyboard.press("Tab");
    await expect(none.getByRole("button")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(tiles(page)).toHaveCount(4);
    await expect(none).toBeHidden();
    await expect(value(clouds(page), "Level")).toHaveText("");
    await expect(clouds(page).getByRole("searchbox")).toBeFocused();
  });

  test("a part of the list goes with its last item", async ({ page }) => {
    await page.locator("#clouds .tiles").evaluate((list) => {
      const parts = ["high", "low"].map((level) => {
        const part = Object.assign(document.createElement("section"), { id: level });
        part.dataset.filtersGroup = "";
        part.append(...list.querySelectorAll(`[data-level="${level}"]`));
        return part;
      });
      list.replaceWith(...parts);
    });
    await type(page, "fair weather");
    await expect(page.locator("#high")).toBeHidden();
    await expect(page.locator("#low")).toBeVisible();
  });

  test("the number beside a value follows the other filters", async ({ page }) => {
    const number = (name) => clouds(page).locator(".check", { hasText: name }).locator(".check-count");
    await type(page, "halo");
    await expect(number("High")).toHaveText("1");
    await expect(number("Low")).toHaveText("0");
    // Its own filter does not count: values of a filter add up.
    await type(page, "");
    await level(page, "High");
    await expect(number("Low")).toHaveText("2");
  });

  test("the search leaves out what a preview holds", async ({ page }) => {
    await page.locator("#clouds .tiles-view").first().evaluate((view) => view.append("sample"));
    await type(page, "sample");
    await expect(tiles(page)).toHaveCount(0);
  });

  test("a new total from the server is kept", async ({ page }) => {
    await page.locator("#clouds .tiles").evaluate((list) => {
      list.append(list.lastElementChild.cloneNode(true));
      document.querySelector("#clouds [data-filters-shown]").textContent = "5 clouds";
      document.dispatchEvent(new CustomEvent("htmx:after:swap"));
    });
    await expect(count(page)).toHaveText("5 clouds");
    await type(page, "stratus");
    await expect(count(page)).toHaveText("2 of 5 clouds");
    await type(page, "");
    await expect(count(page)).toHaveText("5 clouds");
  });

  test("removing the filters also empties the search among the values", async ({ page }) => {
    const panel = clouds(page).locator(".panel");
    await panel.evaluate((element) => {
      const none = Object.assign(document.createElement("p"), { className: "filter-none", hidden: true });
      element.prepend(Object.assign(document.createElement("input"), { type: "search" }), none);
      element.querySelector("input").dataset.filterFind = "";
    });
    await button(clouds(page), "Level").click();
    await panel.locator("[data-filter-find]").fill("low");
    await expect(panel.locator(".check:visible")).toHaveCount(1);
    await clouds(page).evaluate((form) => form.reset());
    await expect(panel.locator(".check:visible")).toHaveCount(2);
  });

  test("a form that the server filters keeps the focus on its own reset button", async ({ page }) => {
    await few(page).evaluate((form) => {
      form.append(Object.assign(document.createElement("button"), { type: "reset", textContent: "Reset" }));
    });
    const reset = few(page).getByRole("button", { name: "Reset" });
    await reset.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(50);
    await expect(reset).toBeFocused();
  });

  test("Enter does not leave the page", async ({ page }) => {
    const url = page.url();
    await type(page, "cirrus");
    await page.keyboard.press("Enter");
    await expect(tiles(page)).toHaveText(["Cirrus"]);
    expect(page.url()).toBe(url);
  });

  test("filters again what the browser restores", async ({ page }) => {
    await page.evaluate(() => {
      document.querySelector("#cloud-filters [name=q]").value = "stratus";
      dispatchEvent(new PageTransitionEvent("pageshow"));
    });
    await expect(tiles(page)).toHaveText(["Cirrostratus", "Stratus"]);
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the whole list shows, without filters that would do nothing", async ({ page }) => {
      await expect(tiles(page)).toHaveCount(4);
      await expect(page.locator("#cloud-filters")).toBeHidden();
    });
  });
});
