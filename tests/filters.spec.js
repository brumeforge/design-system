import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/filters.html";
const few = (page) => page.getByRole("search", { name: "Personnes" });
const many = (page) => page.getByRole("search", { name: "Dépenses", exact: true });
const expert = (page) => page.getByRole("search", { name: "Journal des dépenses" });
const filter = (form, name) =>
  form.locator(".filter").filter({ has: form.page().locator(".filter-name", { hasText: new RegExp(`^${name}$`) }) });
const button = (form, name) => filter(form, name).locator("> [popovertarget]");
const value = (form, name) => filter(form, name).locator(".filter-value");
const remove = (form, name) => form.getByRole("button", { name: `Retirer le filtre ${name}` });
const everything = (page) => many(page).locator("[data-filters-all]");
const drawer = (page) => page.getByRole("dialog", { name: "Filtrer les dépenses" });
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
  await button(form, "Groupe").click();
  await form.getByRole("checkbox", { name: "Voisins" }).check();
  await expect(value(form, "Groupe")).toHaveText("Amis +2");
  await form.getByRole("checkbox", { name: "Amis" }).uncheck();
  await expect(value(form, "Groupe")).toHaveText("Famille, Voisins");

  await page.keyboard.press("Escape");
  await expect(button(form, "Groupe")).toBeFocused();
  expect(await sent(form)).toBe("q=&group=family&group=neighbours");
});

for (const [lang, colon] of [
  ["fr", "\u00a0:"],
  ["en", ":"],
]) {
  test(`writes the colon the way of a page in ${lang}`, async ({ page }) => {
    await page.route("**/filters.html", async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace('<html lang="fr"', `<html lang="${lang}"`) });
    });
    await page.goto(CARD);
    const after = (locator) => locator.evaluate((element) => getComputedStyle(element, "::after").content);
    expect(await after(button(few(page), "Groupe").locator(".filter-name"))).toBe(`"${colon}"`);

    const bar = expert(page).getByRole("combobox");
    await bar.pressSequentially("mir");
    const name = expert(page).getByRole("option").first().locator(".muted");
    expect(await name.evaluate((element) => element.textContent)).toBe(`Payé par${colon}`);
    await bar.fill("payé");
    await bar.press("Enter");
    expect(await after(button(expert(page), "Payé par").locator(".filter-name"))).toBe(`"${colon} …"`);
  });
}

test("removing a filter empties it and keeps the focus at hand", async ({ page }) => {
  const form = few(page);
  await expect(remove(form, "État")).toBeHidden();
  await remove(form, "Groupe").click();
  await expect(value(form, "Groupe")).toHaveText("");
  await expect(remove(form, "Groupe")).toBeHidden();
  await expect(button(form, "Groupe")).toBeFocused();
  expect(await sent(form)).toBe("q=");
});

test("the drawer holds every filter once, and gives the fields back", async ({ page }) => {
  const form = many(page);
  await expect(button(form, "Montant")).toBeHidden();
  await everything(page).click();
  await expect(drawer(page).locator("summary")).toHaveCount(6);
  await expect(drawer(page).getByRole("checkbox", { name: "Courses" })).toBeChecked();

  await drawer(page).locator("summary", { hasText: "Montant" }).click();
  await drawer(page).getByLabel("De (€)").fill("20");
  await expect(drawer(page).locator("summary", { hasText: "Montant" })).toContainText("à partir de 20 €");
  await drawer(page).getByLabel("À (€)").fill("50");
  await drawer(page).locator("summary", { hasText: "Justificatif" }).click();
  await drawer(page).getByRole("radio", { name: "Sans justificatif" }).check();
  await drawer(page).getByRole("button", { name: "Voir 116 dépenses" }).click();

  await expect(drawer(page)).toBeHidden();
  await expect(everything(page)).toBeFocused();
  await expect(value(form, "Montant")).toHaveText("20 à 50 €");
  await expect(value(form, "Justificatif")).toHaveText("Sans justificatif");
  expect(await sent(form)).toBe("q=&category=groceries&min=20&max=50&receipt=without");
  await button(form, "Montant").click();
  await expect(form.getByLabel("De (€)")).toHaveValue("20");
  await page.keyboard.press("Escape");

  await remove(form, "Montant").click();
  await expect(button(form, "Montant")).toBeHidden();
  await expect(everything(page)).toBeFocused();
});

test("the drawer empties all the filters, and a click beside closes it", async ({ page }) => {
  await everything(page).click();
  await drawer(page).getByRole("button", { name: "Tout retirer" }).click();
  await expect(drawer(page).getByRole("checkbox", { name: "Courses" })).not.toBeChecked();
  await page.mouse.click(20, 200);
  await expect(drawer(page)).toBeHidden();
  await expect(value(many(page), "Catégorie")).toHaveText("");
});

test("a less common filter stays open when its last value goes", async ({ page }) => {
  const form = many(page);
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Commerçant" }).click();
  await drawer(page).getByRole("checkbox", { name: "Garage Morin" }).check();
  await page.keyboard.press("Escape");
  await button(form, "Commerçant").click();
  await form.getByRole("checkbox", { name: "Garage Morin" }).uncheck();
  await expect(form.getByRole("checkbox", { name: "Garage Morin" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(button(form, "Commerçant")).toBeHidden();
});

test("a long list is searched without accents, and the form hears nothing of it", async ({ page }) => {
  await many(page).evaluate((form) => {
    window.heard = [];
    for (const type of ["input", "submit"]) form.addEventListener(type, (event) => window.heard.push(event.type));
  });
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Commerçant" }).click();
  const find = drawer(page).getByRole("searchbox", { name: "Chercher un commerçant" });
  const shops = drawer(page).locator('[name="shop"]:visible');
  await find.fill("epic");
  await expect(shops).toHaveCount(1);
  await expect(drawer(page).getByRole("checkbox", { name: "Épicerie Lenoir" })).toBeVisible();
  await find.fill("zzz");
  await expect(drawer(page).getByText("Aucun commerçant à ce nom")).toBeVisible();
  await find.press("Enter");
  expect(await page.evaluate(() => window.heard)).toEqual([]);
  await find.fill("");
  await expect(shops).toHaveCount(9);
});

test("the form goes by itself once a panel closes, and only after a change", async ({ page }) => {
  const form = few(page);
  await form.evaluate((element) => element.setAttribute("data-submit", ""));
  await button(form, "État").click();
  await page.keyboard.press("Escape");
  await expect(button(form, "État")).toHaveAttribute("popovertarget", "people-state");
  await expect(page).toHaveURL(/filters\.html$/);

  await button(form, "État").click();
  await form.getByRole("checkbox", { name: "Invitée" }).check();
  await expect(page).toHaveURL(/filters\.html$/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\?q=&group=friends&group=family&state=invited$/);
});

test("a refused value opens its panel again, once", async ({ page }) => {
  const form = many(page);
  await form.evaluate((element) => element.setAttribute("data-submit", ""));
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Montant" }).click();
  await drawer(page).getByLabel("De (€)").fill("-5");
  await drawer(page).getByRole("button", { name: "Voir 116 dépenses" }).click();
  await expect(drawer(page)).toBeHidden();
  await expect(form.getByLabel("De (€)")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(form.getByLabel("De (€)")).toBeHidden();

  await button(form, "Montant").click();
  await form.getByLabel("De (€)").fill("5");
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/min=5&max=/);
});

test("two amounts in the wrong order are refused, with the reason", async ({ page }) => {
  const form = many(page);
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Montant" }).click();
  await drawer(page).getByLabel("De (€)").fill("1250.5");
  await expect(drawer(page).locator("summary", { hasText: "Montant" })).toContainText(/à partir de 1\s250,5 €/);
  await drawer(page).getByLabel("À (€)").fill("20");
  await drawer(page).getByLabel("À (€)").blur();
  const reason = drawer(page).getByText("Le premier montant dépasse le second");
  await expect(reason).toBeVisible();
  expect(await form.evaluate((element) => element.checkValidity())).toBe(false);
  await drawer(page).getByRole("button", { name: "Tout retirer" }).click();
  await expect(reason).toBeHidden();
  expect(await form.evaluate((element) => element.checkValidity())).toBe(true);
});

test("a filter emptied in its own panel hands the focus over", async ({ page }) => {
  const form = many(page);
  await everything(page).click();
  await drawer(page).locator("summary", { hasText: "Montant" }).click();
  await drawer(page).getByLabel("De (€)").fill("20");
  await page.keyboard.press("Escape");
  await button(form, "Montant").click();
  await form.getByLabel("De (€)").fill("");
  await page.keyboard.press("Escape");
  await expect(button(form, "Montant")).toBeHidden();
  await expect(everything(page)).toBeFocused();
});

test("a filter without any value leaves the others alone", async ({ page }) => {
  await many(page).evaluate((form) => form.querySelectorAll('[name="payer"]').forEach((input) => input.parentElement.remove()));
  await everything(page).click();
  await expect(drawer(page).locator("summary")).toHaveCount(6);
  await page.keyboard.press("Escape");
  await button(many(page), "Catégorie").click();
  await expect(many(page).getByRole("checkbox", { name: "Courses" })).toBeVisible();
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
  await expect(value(form, "État")).toHaveText("Invitée");
});

test.describe("the bar for experts", () => {
  const input = (page) => expert(page).getByRole("combobox");
  const options = (page) => expert(page).getByRole("option");
  const list = (page) => expert(page).getByRole("listbox");

  test("suggests filters, then their values", async ({ page }) => {
    await input(page).click();
    await expect(options(page)).toHaveText([/Catégorie/, /Payé par/, /Montant/, /Contient/]);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(options(page).nth(1)).toHaveAttribute("id", await input(page).getAttribute("aria-activedescendant"));
    await page.keyboard.press("Enter");
    await expect(options(page)).toHaveText([/Camille/, /Louis/, /Mireille/]);
    await page.keyboard.type("lou");
    await page.keyboard.press("Enter");
    await expect(value(expert(page), "Payé par")).toHaveText("Louis");
    await expect(options(page).nth(1)).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(input(page)).toBeFocused();
    expect(await sent(expert(page))).toBe("category=groceries&category=health&payer=louis&min=&max=&q=");
  });

  test("finds a value directly, without its accents", async ({ page }) => {
    await input(page).pressSequentially("mir");
    await expect(options(page).first()).toHaveText(/Payé par.*Mireille/);
    await input(page).press("Enter");
    await expect(value(expert(page), "Payé par")).toHaveText("Mireille");
    await input(page).pressSequentially("sante");
    await input(page).press("Enter");
    await expect(value(expert(page), "Catégorie")).toHaveText("Courses");
  });

  for (const [typed, text] of [
    [">50", "à partir de 50 €"],
    ["<12,5", "jusqu’à 12,5 €"],
    ["200-1050", /^200 à 1\s050 €$/],
    ["50-20", "20 à 50 €"],
    ["80", "à partir de 80 €"],
  ]) {
    test(`understands the amount ${typed}`, async ({ page }) => {
      await input(page).pressSequentially(typed);
      await input(page).press("Enter");
      await expect(value(expert(page), "Montant")).toHaveText(text);
    });
  }

  test("keeps any other text as text", async ({ page }) => {
    await input(page).fill("<b>judo</b>");
    await expect(options(page)).toHaveText([/<b>judo<\/b>/]);
    await input(page).press("Enter");
    await expect(value(expert(page), "Contient")).toHaveText("<b>judo</b>");
  });

  test("Backspace removes the last filter, a click edits one", async ({ page }) => {
    await input(page).pressSequentially(">50");
    await input(page).press("Enter");
    await input(page).press("Backspace");
    await expect(value(expert(page), "Montant")).toHaveText("");
    await button(expert(page), "Catégorie").click();
    await expect(input(page)).toBeFocused();
    await options(page).filter({ hasText: "Transports" }).click();
    await expect(value(expert(page), "Catégorie")).toHaveText("Courses +2");
    await remove(expert(page), "Catégorie").click();
    await expect(filter(expert(page), "Catégorie")).toBeHidden();
    await expect(input(page)).toBeFocused();
  });

  test("says how to type an amount, and shows no empty list", async ({ page }) => {
    await input(page).pressSequentially("mont");
    await input(page).press("Enter");
    await expect(input(page)).toHaveAttribute("placeholder", "50, >50, <50 ou 50-200");
    await expect(list(page)).toBeHidden();
    await expect(input(page)).toHaveAttribute("aria-expanded", "false");
    await input(page).pressSequentially("50");
    await expect(options(page)).toHaveCount(2);
    await input(page).press("Enter");
    await expect(input(page)).toHaveAttribute("placeholder", "Ajouter un filtre");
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
    await expect(value(expert(page), "Payé par")).toHaveText("Louis");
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
      return route.fulfill({ contentType: "text/html", body: "<p>10 personnes</p>" });
    });
    await few(page).evaluate((form) => {
      form.insertAdjacentHTML("afterend", '<div id="people"></div>');
      const attributes = { "hx-get": "/people", "hx-trigger": "submit, input delay:50ms", "hx-target": "#people" };
      for (const [name, value] of Object.entries(attributes)) form.setAttribute(name, value);
      window.htmx.process(form);
    });
    await button(few(page), "État").click();
    await few(page).getByRole("checkbox", { name: "Active" }).check();
    await expect(page.locator("#people")).toHaveText("10 personnes");
    await expect(few(page).getByRole("checkbox", { name: "Active" })).toBeVisible();
    await page.keyboard.press("Escape");
    await remove(few(page), "Groupe").click();
    await expect.poll(() => asked).toEqual(["?q=&group=friends&group=family&state=active", "?q=&state=active"]);
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("only the filters in use stay, the drawer comes from the bottom", async ({ page }) => {
    const form = many(page);
    await expect(button(form, "Catégorie")).toBeVisible();
    await expect(button(form, "État")).toBeHidden();
    await expect(everything(page)).toHaveAccessibleName("Filtres 1");
    await everything(page).click();
    const { x, y, width, height } = await drawer(page).boundingBox();
    expect([x, width, Math.round(y + height)]).toEqual([0, 320, 640]);
    await drawer(page).locator("summary", { hasText: "État" }).click();
    await drawer(page).getByRole("checkbox", { name: "Remboursée" }).check();
    await drawer(page).getByRole("button", { name: "Fermer" }).click();
    await expect(everything(page)).toHaveAccessibleName("Filtres 2");
    await expect(button(form, "État")).toBeVisible();
  });

  for (const width of [320, 390, 430, 600]) {
    test(`the search keeps the first line with the button at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      const search = await many(page).getByRole("searchbox").boundingBox();
      const all = await everything(page).boundingBox();
      const chip = await filter(many(page), "Catégorie").boundingBox();
      expect(search.width).toBeGreaterThan(100);
      expect(Math.round(all.y)).toBe(Math.round(search.y));
      expect(chip.y).toBeGreaterThanOrEqual(search.y + search.height);
    });
  }

  test("the sheet of a filter has a name and a way out", async ({ page }) => {
    await button(many(page), "Catégorie").click();
    const sheet = page.getByRole("dialog", { name: "Catégorie" });
    await expect(sheet).toHaveCSS("position", "fixed");
    expect(await sheet.evaluate((element) => getComputedStyle(element, "::before").content)).toContain("Catégorie");
    await sheet.getByRole("button", { name: "Voir les dépenses" }).click();
    await expect(sheet).toBeHidden();
    await everything(page).click();
    await expect(drawer(page).getByRole("button", { name: "Voir les dépenses" })).toHaveCount(0);
  });

  test("a form without a drawer keeps its buttons", async ({ page }) => {
    await expect(button(few(page), "État")).toBeVisible();
  });
});

for (const colorScheme of ["light", "dark"]) {
  test(`has no defect that axe can find once open, in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await button(few(page), "Groupe").click();
    expect(await axe(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await everything(page).click();
    expect(await axe(page)).toEqual([]);
    await page.keyboard.press("Escape");
    await button(expert(page), "Catégorie").click();
    await expect(expert(page).getByRole("option")).toHaveCount(4);
    expect(await axe(page)).toEqual([]);
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("every filter is a button, and the form can be sent", async ({ page }) => {
    await expect(everything(page)).toBeHidden();
    await expect(button(many(page), "Montant")).toBeVisible();
    await expect(remove(many(page), "Catégorie")).toBeHidden();
    await expect(expert(page).getByRole("combobox")).toBeHidden();
    await button(expert(page), "Payé par").click();
    await expert(page).getByRole("checkbox", { name: "Louis" }).check();
    await page.keyboard.press("Escape");
    await expert(page).getByRole("button", { name: "Filtrer", exact: true }).click();
    await expect(page).toHaveURL(/category=groceries&category=health&payer=louis/);
  });
});
