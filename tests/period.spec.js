import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/period.html";
const form = (page) => page.locator(".demo form").first();
const button = (page) => form(page).locator("[popovertarget]").first();
const panel = (page) => form(page).getByRole("dialog", { name: "Choisir une période" });
const value = (page) => form(page).locator(".period-value");
const day = (page, name) => panel(page).getByRole("button", { name, exact: true });
const typed = (page, name) => panel(page).getByRole("textbox", { name, exact: true });
const dates = (page) => form(page).evaluate((element) => Object.values(Object.fromEntries(new FormData(element))));

test.beforeEach(({ page }) => page.goto(CARD));

test("a shortcut sets both dates, names the period and closes", async ({ page }) => {
  await button(page).click();
  await panel(page).getByRole("button", { name: "Le mois dernier" }).click();
  await expect(panel(page)).toBeHidden();
  await expect(value(page)).toHaveText("Le mois dernier");
  expect(await dates(page)).toEqual(["2026-11-01", "2026-11-30"]);

  await button(page).click();
  await expect(panel(page).getByRole("button", { name: "Le mois dernier" })).toHaveAttribute("aria-pressed", "true");
  await panel(page).getByRole("button", { name: "Toute la période" }).click();
  await expect(value(page)).toHaveText("Toute la période");
  expect(await dates(page)).toEqual(["", ""]);
  await expect(form(page).getByRole("button", { name: "Période précédente" })).toHaveAttribute("aria-disabled", "true");
});

test("the arrows move by a whole year, a whole month, or as many days", async ({ page }) => {
  const previous = form(page).getByRole("button", { name: "Période précédente" });
  const next = form(page).getByRole("button", { name: "Période suivante" });
  await previous.click();
  await expect(value(page)).toHaveText("L’année dernière");
  await previous.click();
  await expect(value(page)).toHaveText("2024");
  expect(await dates(page)).toEqual(["2024-01-01", "2024-12-31"]);

  await button(page).click();
  await panel(page).getByRole("button", { name: "Ce mois-ci" }).click();
  await expect(next).toHaveAttribute("aria-disabled", "true");
  await next.click({ force: true });
  await expect(value(page)).toHaveText("Ce mois-ci");
  await previous.click();
  await previous.click();
  await expect(value(page)).toHaveText("Octobre 2026");

  await button(page).click();
  await panel(page).getByRole("button", { name: "7 derniers jours" }).click();
  await previous.click();
  expect(await dates(page)).toEqual(["2026-12-15", "2026-12-21"]);
});

test("two days chosen in any order make a period", async ({ page }) => {
  await button(page).click();
  await day(page, "mardi 15 décembre 2026").click();
  expect(await dates(page)).toEqual(["2026-12-15", ""]);
  await expect(panel(page).getByRole("button", { name: "Cette année" })).toHaveAttribute("aria-pressed", "false");
  await day(page, "vendredi 20 novembre 2026").click();
  expect(await dates(page)).toEqual(["2026-11-20", "2026-12-15"]);
  await expect(value(page)).toHaveText(/^20 nov\.\s–\s15 déc\. 2026$/);
  await expect(panel(page)).toBeVisible();
  await expect(day(page, "mardi 15 décembre 2026")).toHaveAttribute("aria-pressed", "true");
});

test("a period left half chosen comes back to the previous one", async ({ page }) => {
  await button(page).click();
  await day(page, "mardi 15 décembre 2026").click();
  await page.keyboard.press("Escape");
  await expect(value(page)).toHaveText("Cette année");
  expect(await dates(page)).toEqual(["2026-01-01", "2026-12-31"]);

  await button(page).click();
  await day(page, "mardi 15 décembre 2026").click();
  await typed(page, "Au").fill("20/12/2026");
  await page.keyboard.press("Escape");
  expect(await dates(page)).toEqual(["2026-12-15", "2026-12-20"]);
});

test("a day after the last one cannot be chosen", async ({ page }) => {
  await button(page).click();
  await day(page, "mardi 29 décembre 2026").click({ force: true });
  await day(page, "mardi 1 décembre 2026").click();
  await day(page, "mercredi 2 décembre 2026").click();
  expect(await dates(page)).toEqual(["2026-12-01", "2026-12-02"]);
  await expect(panel(page).getByRole("button", { name: "Mois suivant" })).toHaveAttribute("aria-disabled", "true");
});

test("the keyboard goes through the calendar, one stop for all the days", async ({ page }) => {
  await button(page).focus();
  await page.keyboard.press("Enter");
  await expect(panel(page).locator('[data-day][tabindex="0"]')).toHaveCount(1);
  await day(page, "lundi 28 décembre 2026").focus();
  for (const [key, name] of [
    ["ArrowRight", "lundi 28 décembre 2026"],
    ["ArrowUp", "lundi 21 décembre 2026"],
    ["End", "dimanche 27 décembre 2026"],
    ["Home", "lundi 21 décembre 2026"],
    ["PageUp", "samedi 21 novembre 2026"],
    ["PageUp", "mercredi 21 octobre 2026"],
    ["ArrowLeft", "mardi 20 octobre 2026"],
  ]) {
    await page.keyboard.press(key);
    await expect(day(page, name)).toBeFocused();
  }
  await page.keyboard.press("Enter");
  await expect(day(page, "mardi 20 octobre 2026")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Enter");
  expect(await dates(page)).toEqual(["2026-10-20", "2026-10-21"]);
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(button(page)).toBeFocused();
});

test("typed dates count, except an end before the start", async ({ page }) => {
  await form(page).evaluate((element) => {
    window.heard = 0;
    element.addEventListener("input", () => window.heard++);
  });
  await button(page).click();
  await typed(page, "Du").fill("02/03/2026");
  await typed(page, "Au").fill("08/03/2026");
  await expect(value(page)).toHaveText(/^2\s?–\s?8 mars 2026$/);
  const heard = await page.evaluate(() => window.heard);

  await typed(page, "Au").fill("01/02/2026");
  await expect(panel(page).getByRole("alert")).toHaveText("La date de fin précède la date de début");
  await expect(typed(page, "Au")).toHaveAttribute("aria-invalid", "true");
  await expect(value(page)).toHaveText(/mars 2026$/);
  expect(await page.evaluate(() => window.heard)).toBe(heard);

  await typed(page, "Au").fill("31/03/2026");
  await expect(panel(page).getByText("La date de fin précède")).toBeHidden();
  await expect(typed(page, "Au")).not.toHaveAttribute("aria-invalid", "true");
});

test("the form goes by itself, once the choice is over", async ({ page }) => {
  await form(page).evaluate((element) => element.setAttribute("data-submit", ""));
  await button(page).click();
  await day(page, "mardi 1 décembre 2026").click();
  await day(page, "mardi 8 décembre 2026").click();
  await expect(page).toHaveURL(/period\.html$/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\?from=2026-12-01&to=2026-12-08$/);
});

test("an end before the start is never sent, and the panel opens once to say why", async ({ page }) => {
  await form(page).evaluate((element) => element.setAttribute("data-submit", ""));
  await button(page).click();
  await day(page, "mardi 1 décembre 2026").click();
  await day(page, "mardi 8 décembre 2026").click();
  await typed(page, "Au").fill("01/01/2025");
  await typed(page, "Au").press("Enter");
  await expect(panel(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page).getByText("La date de fin précède")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
  await expect(page).toHaveURL(/period\.html$/);

  await button(page).click();
  await panel(page).getByRole("button", { name: "Le mois dernier" }).click();
  await expect(page).toHaveURL(/\?from=2026-11-01&to=2026-11-30$/);
});

test("a year half typed is not heard", async ({ page }) => {
  await form(page).evaluate((element) => {
    window.heard = [];
    element.addEventListener("input", ({ target }) => window.heard.push(target.value));
  });
  await button(page).click();
  for (const year of ["", "2", "20", "202", "0202", "2025"]) await typed(page, "Du").fill(`03/02/${year}`);
  expect(await page.evaluate(() => window.heard)).toEqual(["2025-02-03"]);
});

test.describe("in a browser in English", () => {
  test.use({ locale: "en-US" });

  test("the dates are written the French way, whatever sets them", async ({ page }) => {
    const shows = async (from, to) => {
      await expect(typed(page, "Du")).toHaveValue(from);
      await expect(typed(page, "Au")).toHaveValue(to);
    };
    await button(page).click();
    await shows("01/01/2026", "31/12/2026");
    await expect(typed(page, "Du")).toHaveAttribute("placeholder", "jj/mm/aaaa");
    await day(page, "mardi 15 décembre 2026").click();
    await shows("15/12/2026", "");
    await page.keyboard.press("Escape");
    await button(page).click();
    await shows("01/01/2026", "31/12/2026");
    await panel(page).getByRole("button", { name: "Le mois dernier" }).click();
    await form(page).getByRole("button", { name: "Période précédente" }).click();
    await button(page).click();
    await shows("01/10/2026", "31/10/2026");
    await typed(page, "Du").fill("5/10/26");
    await typed(page, "Du").press("Tab");
    await shows("05/10/2026", "31/10/2026");
    expect(await dates(page)).toEqual(["2026-10-05", "2026-10-31"]);
  });
});

test("what is not a date leaves the period as it was", async ({ page }) => {
  await page.getByRole("form", { name: "Période des mesures" }).locator("[popovertarget]").first().click();
  const metrics = page.getByRole("form", { name: "Période des mesures" });
  const from = metrics.getByRole("textbox", { name: "Du" });
  await metrics.evaluate((element) => {
    window.heard = [];
    for (const type of ["input", "change"]) element.addEventListener(type, () => window.heard.push(type));
  });
  await from.fill("31/02/2026");
  await from.press("Tab");
  await expect(from).toHaveValue("28/12/2026");
  await expect(metrics.locator(".period-value")).toHaveText("Dernière heure");
  expect(await page.evaluate(() => window.heard)).toEqual([]);

  await from.fill("20/12/2026");
  await from.fill("20/12/");
  await from.press("Tab");
  await expect(from).toHaveValue("20/12/2026");
  expect(await page.evaluate(() => window.heard)).toEqual(["input", "change"]);
});

test("on a phone, the dates stay those of the phone", async ({ page }) => {
  await page.addInitScript(() => {
    const { matchMedia } = window;
    window.matchMedia = (query) => (query === "(pointer: fine)" ? { matches: false } : matchMedia.call(window, query));
  });
  await page.reload();
  await button(page).click();
  await expect(form(page).locator('[type="text"]')).toHaveCount(0);
  await panel(page).getByLabel("Du").fill("2026-12-01");
  await expect(value(page)).toHaveText("Ce mois-ci");
});

test("a month away from the 31st is the neighbouring month", async ({ page }) => {
  await button(page).click();
  await typed(page, "Au").fill("31/10/2026");
  await page.keyboard.press("Escape");
  await button(page).click();
  await day(page, "samedi 31 octobre 2026").focus();
  await page.keyboard.press("PageUp");
  await expect(day(page, "mercredi 30 septembre 2026")).toBeFocused();
});

test("the next days stop at the last one", async ({ page }) => {
  await button(page).click();
  await day(page, "mercredi 16 décembre 2026").click();
  await day(page, "mardi 22 décembre 2026").click();
  await page.keyboard.press("Escape");
  await form(page).getByRole("button", { name: "Période suivante" }).click();
  expect(await dates(page)).toEqual(["2026-12-22", "2026-12-28"]);
  await expect(form(page).getByRole("button", { name: "Période suivante" })).toHaveAttribute("aria-disabled", "true");
});

test("another element named period does not stop the others", async ({ page }) => {
  await form(page).evaluate((element) => {
    element.insertAdjacentHTML("beforebegin", '<div class="period">T1</div>');
    element.querySelector('[name="from"]').value = "2026-12-01";
    dispatchEvent(new PageTransitionEvent("pageshow"));
  });
  await expect(value(page)).toHaveText("Ce mois-ci");
});

test("names the period again in what htmx inserts", async ({ page }) => {
  await form(page).evaluate((element) => {
    element.querySelector('[name="from"]').setAttribute("value", "2025-05-01");
    element.querySelector('[name="to"]').setAttribute("value", "2025-05-31");
    const parent = element.parentElement;
    element.outerHTML = element.outerHTML;
    parent.dispatchEvent(new CustomEvent("htmx:after:swap", { bubbles: true }));
  });
  await expect(value(page)).toHaveText("Mai 2025");
});

for (const width of [1000, 320]) {
  test(`the panel stays on a screen of ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await button(page).evaluate((element) => element.scrollIntoView());
    await button(page).click();
    const { x, y, width: across, height } = await panel(page).boundingBox();
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + across).toBeLessThanOrEqual(width);
    expect(y + height).toBeLessThanOrEqual(760);
    expect(await panel(page).evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
    await expect(panel(page).locator("table:visible")).toHaveCount(width === 320 ? 1 : 2);
    await expect(panel(page).getByRole("button", { name: "Voir les dépenses" })).toBeVisible({ visible: width === 320 });
  });
}

test("shows the chosen days in forced colours", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await button(page).click();
  await day(page, "mardi 1 décembre 2026").click();
  await day(page, "mardi 8 décembre 2026").click();
  await expect(day(page, "mardi 8 décembre 2026")).toHaveCSS("outline-style", "solid");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the two dates can still be sent", async ({ page }) => {
    await expect(form(page).getByRole("button", { name: "Période précédente" })).toBeHidden();
    await button(page).click();
    await expect(panel(page).getByRole("button", { name: "Ce mois-ci" })).toBeHidden();
    await panel(page).getByLabel("Du").fill("2026-02-01");
    await page.keyboard.press("Escape");
    await form(page).getByRole("button", { name: "Appliquer" }).click();
    await expect(page).toHaveURL(/\?from=2026-02-01&to=2026-12-31$/);
  });
});

test.describe("with the last hour", () => {
  test.use({ timezoneId: "Europe/Paris" });
  const metrics = (page) => page.getByRole("form", { name: "Période des mesures" });
  const shown = (page) => metrics(page).locator(".period-value");
  const step = (page, name) => metrics(page).getByRole("button", { name });
  const sent = (page) =>
    metrics(page).evaluate((element) => ["from", "to", "hours"].map((name) => new FormData(element).get(name)));
  const choose = async (page, name) => {
    await metrics(page).locator("[popovertarget]").first().click();
    await metrics(page).getByRole("button", { name, exact: true }).click();
  };

  test("the arrows move by one hour, across midnight, and stop at the last one", async ({ page }) => {
    await expect(shown(page)).toHaveText("Dernière heure");
    await expect(step(page, "Période suivante")).toHaveAttribute("aria-disabled", "true");
    await step(page, "Période précédente").click();
    expect(await sent(page)).toEqual(["2026-12-28", "2026-12-28", "12:00-13:00"]);
    await expect(shown(page)).toHaveText(/^28 déc\.\D+12:00\s–\s13:00$/);
    for (let i = 0; i < 13; i++) await step(page, "Période précédente").click();
    expect(await sent(page)).toEqual(["2026-12-27", "2026-12-28", "23:00-00:00"]);
    for (let i = 0; i < 14; i++) await step(page, "Période suivante").click();
    await expect(shown(page)).toHaveText("Dernière heure");
    await expect(step(page, "Période suivante")).toHaveAttribute("aria-disabled", "true");
  });

  test("any other choice brings whole days back", async ({ page }) => {
    await choose(page, "Aujourd’hui");
    expect(await sent(page)).toEqual(["2026-12-28", "2026-12-28", ""]);
    await expect(shown(page)).toHaveText("Aujourd’hui");
    await choose(page, "Dernière heure");
    expect(await sent(page)).toEqual(["2026-12-28", "2026-12-28", "13:00-14:00"]);

    await metrics(page).locator("[popovertarget]").first().click();
    await metrics(page).getByRole("textbox", { name: "Du" }).fill("20/12/2026");
    expect(await sent(page)).toEqual(["2026-12-20", "2026-12-28", ""]);
  });

  test("a period left half chosen gives the hour back", async ({ page }) => {
    await metrics(page).locator("[popovertarget]").first().click();
    await metrics(page).getByRole("button", { name: "mardi 15 décembre 2026", exact: true }).click();
    expect(await sent(page)).toEqual(["2026-12-15", "", ""]);
    await page.keyboard.press("Escape");
    expect(await sent(page)).toEqual(["2026-12-28", "2026-12-28", "13:00-14:00"]);
    await expect(shown(page)).toHaveText("Dernière heure");
  });

  test("the night when the clocks change is not an end", async ({ page }) => {
    await metrics(page).evaluate((element) => {
      for (const date of element.querySelectorAll('[type="date"]')) date.value = "2026-10-25";
      element.querySelector("[data-period-hours]").value = "00:00-01:00";
      document.dispatchEvent(new CustomEvent("htmx:after:swap"));
    });
    for (let i = 0; i < 4; i++) await step(page, "Période suivante").click();
    expect(await sent(page)).toEqual(["2026-10-25", "2026-10-25", "04:00-05:00"]);
  });
});

test("a hidden input of the app is left alone", async ({ page }) => {
  await page.route("**/period.html", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/(<div class="period"[^>]*>)/, '$1<input type="hidden" name="view" value="list">');
    return route.fulfill({ response, body });
  });
  await page.reload();
  await button(page).click();
  await panel(page).getByRole("button", { name: "Le mois dernier" }).click();
  await expect(value(page)).toHaveText("Le mois dernier");
  expect(await form(page).evaluate((element) => new FormData(element).get("view"))).toBe("list");
});
