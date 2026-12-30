import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/date.html";
const field = (page) => page.getByRole("textbox", { name: "Registration deadline", exact: true });
const source = (page) => page.locator("#closing");
const root = (page) => page.locator(".date").first();
const words = (page) => root(page).locator(".date-words");
const button = (page) => root(page).getByRole("button", { name: "Open the calendar" });
const panel = (page) => page.getByRole("dialog", { name: "Registration deadline" });
const day = (page, name) => panel(page).getByRole("button", { name, exact: true });
const hour = (page) => page.getByRole("textbox", { name: "Reminder time" });

const swapped = (element) => element.dispatchEvent(new CustomEvent("htmx:after:swap", { bubbles: true }));

// What the server would receive from the example that holds this field.
const sent = (locator) =>
  locator.evaluate((input) => {
    const form = document.createElement("form");
    const demo = input.closest(".demo");
    form.append(...demo.childNodes);
    demo.append(form);
    return Object.fromEntries(new FormData(form));
  });

const wrap = (page, attributes) =>
  page
    .locator(".demo")
    .first()
    .evaluate((demo, attributes) => {
      demo.innerHTML = `<form ${attributes}>${demo.querySelector(".field").outerHTML}</form>`;
      demo.dispatchEvent(new CustomEvent("htmx:after:swap", { bubbles: true }));
      window.htmx?.process(demo);
    }, attributes);

const speak = (page, lang) =>
  page.route("**/date.html", async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace('<html lang="en"', `<html lang="${lang}"`) });
  });

async function open(page) {
  await page.clock.setFixedTime(new Date("2026-12-29T10:00:00"));
  await page.goto(CARD);
}

// Home, End, and each day under its name.
async function expectWeek(page, first, last) {
  const focused = panel(page).locator("[data-day]:focus");
  await expect(focused).toHaveAttribute("data-day", "2027-01-15");
  await page.keyboard.press("Home");
  await expect(focused).toHaveAttribute("data-day", first);
  await page.keyboard.press("End");
  await expect(focused).toHaveAttribute("data-day", last);
  const columns = await panel(page).locator("[data-day]").evaluateAll((days) =>
    days.map((day) => {
      const cell = day.closest("td");
      const names = [...cell.closest("table").querySelectorAll("th")].map((name) => name.abbr);
      return { day: day.dataset.day, column: cell.cellIndex, spoken: day.ariaLabel, name: names[cell.cellIndex] };
    }),
  );
  expect(columns).toHaveLength(31);
  for (const { spoken, name } of columns) expect(spoken).toContain(name);
  expect(columns.find(({ day }) => day === first).column).toBe(0);
  expect(columns.find(({ day }) => day === last).column).toBe(6);
}

test.describe("on a page in French, in a browser in English", () => {
  test.use({ locale: "en-US" });
  test.beforeEach(async ({ page }) => {
    await speak(page, "fr");
    await open(page);
  });

  test("writes the date and the hour the French way, and sends the form of the server", async ({ page }) => {
    await expect(field(page)).toHaveValue("15/01/2027");
    await expect(hour(page)).toHaveValue("18:45");
    await expect(words(page)).toHaveText("vendredi 15 janvier, dans 17 jours");
    expect(await sent(field(page))).toEqual({ closing: "2027-01-15" });
    expect(await sent(hour(page))).toEqual({ reminder: "18:45" });
  });

  for (const [typed, shown, value] of [
    ["3/4/2027", "03/04/2027", "2027-04-03"],
    ["3 4 27", "03/04/2027", "2027-04-03"],
    ["03042027", "03/04/2027", "2027-04-03"],
    ["2027-04-03", "03/04/2027", "2027-04-03"],
    ["31/02/2027", "31/02/2027", "31/02/2027"],
    ["15/01", "15/01", "15/01"],
    ["", "", ""],
  ]) {
    test(`reads the date typed as « ${typed} »`, async ({ page }) => {
      await field(page).fill(typed);
      await field(page).blur();
      await expect(field(page)).toHaveValue(shown);
      expect(await sent(field(page))).toEqual({ closing: value });
    });
  }

  for (const [typed, shown] of [
    ["9h5", "9h5"],
    ["9h05", "09:05"],
    ["14 h 30", "14:30"],
    ["1430", "14:30"],
    ["930", "09:30"],
    ["14h", "14:00"],
    ["25:10", "25:10"],
  ]) {
    test(`reads the hour typed as « ${typed} »`, async ({ page }) => {
      await hour(page).fill(typed);
      await hour(page).blur();
      await expect(hour(page)).toHaveValue(shown);
      expect(await sent(hour(page))).toEqual({ reminder: shown });
    });
  }

  test("says what to type in an empty field", async ({ page }) => {
    await expect(field(page)).toHaveAttribute("placeholder", "jj/mm/aaaa");
    await expect(hour(page)).toHaveAttribute("placeholder", "hh:mm");
  });

  test("the words follow what is typed, and leave with it", async ({ page }) => {
    await field(page).fill("30/12/2026");
    await expect(words(page)).toHaveText("mercredi 30 décembre, demain");
    await field(page).fill("30/12/202");
    await expect(words(page)).toBeEmpty();
    await field(page).fill("29/12/2027");
    await expect(words(page)).toHaveText("mercredi 29 décembre");
  });

  test("a form that starts again shows its first date", async ({ page }) => {
    await field(page).evaluate((input) => {
      const form = document.createElement("form");
      input.closest(".demo").append(form);
      form.append(input.closest(".field"));
    });
    await field(page).fill("30/12/2026");
    await field(page).fill("31/02/2027");
    await field(page).evaluate((input) => input.form.reset());
    await expect.poll(() => field(page).evaluate((input) => input.checkValidity())).toBe(true);
    await expect(field(page)).toHaveValue("15/01/2027");
    await expect(words(page)).toHaveText(/^vendredi 15 janvier/);

    await source(page).evaluate((input) => (input.defaultValue = ""));
    await field(page).fill("31/02");
    await field(page).evaluate((input) => input.form.reset());
    await expect(field(page)).toHaveValue("");
  });

  test("an error leaves once the date is complete and within its bounds", async ({ page }) => {
    const late = page.getByRole("textbox", { name: "End of the membership" });
    const error = page.locator("#renewal-error");
    await expect(late).toHaveValue("15/01/2028");
    for (const wrong of ["01/01/2028", "28/12/2026", "31/12", ""]) {
      await late.fill(wrong);
      await expect(error).toBeVisible();
    }
    await late.fill("31/12/2027");
    await expect(error).toBeHidden();
    await expect(late).not.toHaveAttribute("aria-invalid", "true");
  });

  test("the browser refuses a date that does not exist, when the form lets it", async ({ page }) => {
    await source(page).evaluate((input) => (input.required = false));
    const valid = () => field(page).evaluate((input) => input.checkValidity());
    expect(await valid()).toBe(true);
    for (const wrong of ["31/02/2027", "30/12/2027"]) {
      await field(page).fill(wrong);
      expect(await valid()).toBe(false);
    }
  });

  test("shows again what the server refused", async ({ page }) => {
    const demo = page.locator(".demo").first();
    await demo.evaluate((element) => {
      element.innerHTML = `<label for="closing">Registration deadline</label><div class="date">
        <input class="input" type="date" id="closing" name="closing" value="31/02/2027"><span class="date-words"></span></div>`;
    });
    await demo.evaluate(swapped);
    await expect(field(page)).toHaveValue("31/02/2027");
  });

  test("htmx sends the form of the server, and what it brings works", async ({ page }) => {
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    let body;
    await page.route("**/closing", (route) => {
      body = new URLSearchParams(route.request().postData()).get("closing");
      return route.fulfill({
        contentType: "text/html",
        body: '<div class="field"><label for="new">New date</label><div class="date"><input class="input" type="date" id="new" name="new" value="2027-02-01"><span class="date-words"></span></div></div>',
      });
    });
    await wrap(page, 'hx-post="/closing" hx-target="this" hx-swap="innerHTML"');
    await field(page).fill("2/2/27");
    await field(page).press("Enter");
    await expect(page.getByRole("textbox", { name: "New date" })).toHaveValue("01/02/2027");
    expect(body).toBe("2027-02-02");
  });

  test("an answer of htmx that morphs the form keeps the date, and the focus", async ({ page }) => {
    const html = await page.locator(".demo > .field").first().evaluate((element) => {
      const copy = element.cloneNode(true);
      copy.querySelector('[type="text"]').remove();
      copy.querySelector('[type="date"]').outerHTML =
        '<input class="input" type="date" id="closing" name="closing" value="2027-01-15" min="2026-12-29" max="2027-12-29" aria-describedby="closing-hint closing-words" required>';
      return copy.outerHTML;
    });
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    await wrap(page, 'hx-post="/closing" hx-target="this" hx-swap="innerMorph"');
    await page.route("**/closing", (route) => route.fulfill({ contentType: "text/html", body: html }));
    await field(page).fill("20/01/2027");
    await Promise.all([page.waitForResponse("**/closing"), field(page).press("Enter")]);
    await page.evaluate(() => new Promise((done) => setTimeout(done, 100)));
    await expect(field(page)).toHaveCount(1);
    await expect(field(page)).toHaveValue("20/01/2027");
    await expect(field(page)).toBeFocused();
    await expect(source(page)).toHaveValue("2027-01-20");
    await expect(source(page)).toHaveAttribute("aria-hidden", "true");
  });

  test("htmx sends the same form from the field alone", async ({ page }) => {
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    await source(page).evaluate((input) => {
      input.setAttribute("hx-get", "/slots");
      input.setAttribute("hx-swap", "none");
      window.htmx.process(input);
    });
    const request = page.waitForRequest("**/slots?**");
    await page.route("**/slots?**", (route) => route.fulfill({ body: "" }));
    await field(page).fill("20/1/27");
    await field(page).blur();
    expect(new URL((await request).url()).search).toBe("?closing=2027-01-20");
  });

  test("the page hears of a date once it is whole, never of its beginning", async ({ page }) => {
    await page.evaluate(() => {
      window.heard = [];
      for (const type of ["input", "change"]) document.addEventListener(type, (e) => window.heard.push([type, e.target.value]));
    });
    await field(page).fill("");
    await field(page).pressSequentially("20/01/2027");
    await field(page).blur();
    expect(await page.evaluate(() => window.heard)).toEqual([
      ["input", ""],
      ["input", "2027-01-20"],
      ["change", "2027-01-20"],
    ]);
  });

  test("follows a value that a script of the page sets", async ({ page }) => {
    await source(page).evaluate((input) => {
      input.value = "2027-02-01";
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await expect(field(page)).toHaveValue("01/02/2027");
    await expect(words(page)).toHaveText("lundi 1 février, dans 34 jours");
  });

  test("other fields may have the same name", async ({ page }) => {
    await field(page).evaluate((input) => {
      input.closest(".field").insertAdjacentHTML(
        "beforeend",
        '<input type="hidden" name="closing" value="first"><input name="closing" value="" aria-label="Other">',
      );
    });
    await field(page).fill("31/02/2027");
    const all = await field(page).evaluate((input) => {
      const form = document.createElement("form");
      input.closest(".demo").append(form);
      form.append(input.closest(".field"));
      return new FormData(form).getAll("closing");
    });
    expect(all).toEqual(["31/02/2027", "first", ""]);
  });

  test("an hour with its seconds stays valid", async ({ page }) => {
    const demo = page.locator(".demo").nth(2);
    await demo.evaluate((element) => {
      element.innerHTML =
        '<label for="reminder">Reminder time</label><input class="input input-time" type="time" id="reminder" name="reminder" value="14:30:00" required>';
    });
    await demo.evaluate(swapped);
    await expect(hour(page)).toHaveValue("14:30");
    expect(await hour(page).evaluate((input) => input.checkValidity())).toBe(true);
    await hour(page).fill("14:30:20");
    await hour(page).blur();
    await expect(hour(page)).toHaveValue("14:30:20");
  });

  test("a date typed is still there after the Back button", async ({ page }) => {
    await field(page).fill("20/02/2027");
    await field(page).blur();
    await page.goto("/_site/index.html");
    await page.goBack();
    await expect(field(page)).toHaveValue("20/02/2027");
    await expect(words(page)).toHaveText("samedi 20 février, dans 53 jours");
  });

  test("the label and a link of the error summary lead to the field", async ({ page }) => {
    await page.getByText("Registration deadline", { exact: true }).first().click();
    await expect(field(page)).toBeFocused();
    await field(page).evaluate((input) => {
      input.blur();
      input.closest(".demo").insertAdjacentHTML("beforeend", '<a href="#closing">Correct the date</a>');
    });
    await page.getByRole("link", { name: "Correct the date" }).click();
    await expect(field(page)).toBeFocused();
  });

  test("a sent form that is refused points at the field", async ({ page }) => {
    await wrap(page, "");
    await field(page).fill("");
    await field(page).evaluate((input) => {
      input.blur();
      window.focused = [];
      document.addEventListener("focus", ({ target }) => window.focused.push(target.type), true);
      input.form.requestSubmit();
    });
    await expect(field(page)).toBeFocused();
    expect(await page.evaluate(() => window.focused)).toEqual(["text"]);
    await expect(page).toHaveURL(/date\.html$/);
  });

  test("keeps its size next to a button", async ({ page }) => {
    const demo = page.locator(".demo").first();
    await demo.evaluate((element) => {
      element.style.display = "flex";
      element.querySelector(".hint").remove();
    });
    const [frame, text, opener] = await Promise.all([root(page), field(page), button(page)].map((l) => l.boundingBox()));
    expect(text.x + text.width).toBeLessThanOrEqual(opener.x);
    expect(opener.x + opener.width).toBeLessThanOrEqual(frame.x + frame.width);
  });

  test("the calendar opens on the chosen day, and a choice closes it", async ({ page }) => {
    await source(page).evaluate((input) => {
      window.heard = [];
      for (const type of ["input", "change"]) input.addEventListener(type, () => window.heard.push([type, input.value]));
    });
    await button(page).click();
    await expect(day(page, "vendredi 15 janvier 2027")).toBeFocused();
    await expect(day(page, "vendredi 15 janvier 2027")).toHaveAttribute("aria-pressed", "true");
    await expect(panel(page).locator("table")).toHaveCount(1);
    await day(page, "mercredi 20 janvier 2027").click();
    await expect(panel(page)).toBeHidden();
    await expect(button(page)).toBeFocused();
    await expect(field(page)).toHaveValue("20/01/2027");
    await expect(words(page)).toHaveText("mercredi 20 janvier, dans 22 jours");
    expect(await page.evaluate(() => window.heard)).toEqual([
      ["input", "2027-01-20"],
      ["change", "2027-01-20"],
    ]);
  });

  test("the keyboard goes through the calendar and stops at the bounds", async ({ page }) => {
    await button(page).press("Enter");
    await expect(day(page, "vendredi 15 janvier 2027")).toBeFocused();
    for (const [key, name] of [
      ["End", "dimanche 17 janvier 2027"],
      ["ArrowDown", "dimanche 24 janvier 2027"],
      ["PageDown", "mercredi 24 février 2027"],
      ["PageUp", "dimanche 24 janvier 2027"],
      ["PageUp", "mardi 29 décembre 2026"],
      ["ArrowLeft", "mardi 29 décembre 2026"],
      ["ArrowRight", "mercredi 30 décembre 2026"],
    ]) {
      await page.keyboard.press(key);
      await expect(day(page, name)).toBeFocused();
    }
    await page.keyboard.press("Escape");
    await expect(field(page)).toHaveValue("15/01/2027");
    await expect(button(page)).toBeFocused();
  });

  test("a day out of bounds cannot be chosen, nor a month without any", async ({ page }) => {
    await button(page).click();
    const previous = panel(page).getByRole("button", { name: "Previous month" });
    await previous.click();
    await expect(previous).toHaveAttribute("aria-disabled", "true");
    await previous.click({ force: true });
    await day(page, "lundi 28 décembre 2026").click({ force: true });
    await expect(panel(page)).toBeVisible();
    await expect(field(page)).toHaveValue("15/01/2027");
    await expect(day(page, "mardi 29 décembre 2026")).toHaveAttribute("aria-current", "date");
  });

  test("an empty field opens on today", async ({ page }) => {
    await field(page).fill("");
    await button(page).click();
    await expect(day(page, "mardi 29 décembre 2026")).toBeFocused();
  });

  test("disabled or read only, it has no calendar", async ({ page }) => {
    await source(page).evaluate((input) => (input.disabled = true));
    await expect(field(page)).toBeDisabled();
    await expect(button(page)).toBeHidden();
    await expect(root(page)).toHaveCSS("border-style", "dashed");
    await source(page).evaluate((input) => ([input.disabled, input.readOnly] = [false, true]));
    await expect(field(page)).not.toBeEditable();
    await expect(button(page)).toBeHidden();
  });

  test("the focus is drawn around the frame, and a press on the words gives it", async ({ page }) => {
    await words(page).click();
    await expect(field(page)).toBeFocused();
    await expect(root(page)).toHaveCSS("outline-style", "solid");
  });

  test("the day and the hour stack when the room is short", async ({ page }) => {
    const start = page.getByRole("group", { name: "Start of the workshop" });
    const boxes = () =>
      Promise.all(["Day", "Time"].map((name) => start.getByRole("textbox", { name }).boundingBox()));
    let [date, time] = await boxes();
    expect(time.x).toBeGreaterThan(date.x + date.width);
    await page.setViewportSize({ width: 320, height: 640 });
    [date, time] = await boxes();
    expect(time.y).toBeGreaterThan(date.y + date.height);
  });
});

test.describe("on a page in English, in an American browser", () => {
  test.use({ locale: "en-US" });
  test.beforeEach(({ page }) => open(page));

  test("the month comes first, in the field, the words and what is typed", async ({ page }) => {
    await expect(field(page)).toHaveValue("01/15/2027");
    await expect(field(page)).toHaveAttribute("placeholder", "mm/dd/yyyy");
    await expect(words(page)).toHaveText("Friday, January 15, in 17 days");
    await field(page).fill("3/4/27");
    await field(page).blur();
    await expect(field(page)).toHaveValue("03/04/2027");
    expect(await sent(field(page))).toEqual({ closing: "2027-03-04" });
  });

  test("the calendar names its days in English", async ({ page }) => {
    await button(page).click();
    await expect(day(page, "Friday, January 15, 2027")).toBeFocused();
    await expect(panel(page).locator("caption")).toHaveText("January 2027");
  });
});

for (const [lang, locale, date, time, words] of [
  ["en", "en-GB", "15/01/2027", 1, "Friday 15 January"],
  ["en", "en-US", "01/15/2027", 0, "Friday, January 15"],
  ["en-GB", "en-US", "15/01/2027", 1, "Friday 15 January"],
  ["de", "en-US", "15.01.2027", 1, "Freitag, 15. Januar"],
]) {
  test(`a page in ${lang} follows a browser in ${locale}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ locale, baseURL });
    const page = await context.newPage();
    await speak(page, lang);
    await page.goto(CARD);
    await expect(field(page)).toHaveValue(date);
    await expect(page.locator(".date-words").first()).toContainText(words);
    // The browser already writes 12 hours the American way.
    await expect(page.locator("#reminder + .input")).toHaveCount(time);
    await field(page).fill(date);
    expect(await sent(page.locator("#closing"))).toEqual({ closing: "2027-01-15" });
    await context.close();
  });
}

// The ends of the week of January 15, 2027, a Friday.
for (const [lang, locale, first, last] of [
  ["en", "en-US", "2027-01-10", "2027-01-16"],
  ["en-US", "fr-FR", "2027-01-10", "2027-01-16"],
  ["", "en-US", "2027-01-10", "2027-01-16"],
  ["fr", "en-US", "2027-01-11", "2027-01-17"],
  ["en", "en-GB", "2027-01-11", "2027-01-17"],
  ["en-GB", "en-US", "2027-01-11", "2027-01-17"],
  ["en", "en-EG", "2027-01-09", "2027-01-15"],
]) {
  test.describe(`on a page in « ${lang} », in a browser in ${locale}`, () => {
    test.use({ locale });

    test(`the week starts on ${first}`, async ({ page }) => {
      await speak(page, lang);
      await open(page);
      await button(page).click();
      await expectWeek(page, first, last);
    });
  });
}

for (const [weekInfo, first, last] of [
  [{ firstDay: 7 }, "2027-01-10", "2027-01-16"],
  [undefined, "2027-01-11", "2027-01-17"],
]) {
  test(`the week starts on ${first} in an older browser ${weekInfo ? "with" : "without"} weekInfo`, async ({ page }) => {
    await page.addInitScript((weekInfo) => {
      delete Intl.Locale.prototype.getWeekInfo;
      Object.defineProperty(Intl.Locale.prototype, "weekInfo", { get: () => weekInfo });
    }, weekInfo);
    await open(page);
    await button(page).click();
    await expectWeek(page, first, last);
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the hour of the browser is whole, ${javaScriptEnabled ? "with" : "without"} JavaScript`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ locale: "en-US", baseURL, javaScriptEnabled });
    const page = await context.newPage();
    await page.goto(CARD);
    const [width, needed] = await page.locator("#reminder").evaluate((input) => {
      const { offsetWidth } = input;
      input.style.width = "max-content";
      return [offsetWidth, input.offsetWidth];
    });
    expect(width).toBeGreaterThanOrEqual(needed);
    await context.close();
  });
}

test.describe("on a phone", () => {
  test("the button opens the calendar of the phone", async ({ page }) => {
    await page.addInitScript(() => {
      const { matchMedia } = window;
      window.matchMedia = (query) => (query === "(pointer: fine)" ? { matches: false } : matchMedia.call(window, query));
      HTMLInputElement.prototype.showPicker = function () {
        window.opened = this.id;
      };
    });
    await open(page);
    await expect(page.locator(".date > input").first()).toBeVisible();
    await expect(page.locator(".date > input")).toHaveCount(5);
    await expect(words(page)).toHaveText("Friday, January 15, in 17 days");
    await button(page).click();
    expect(await page.evaluate(() => window.opened)).toBe("closing");
    await expect(panel(page)).toBeHidden();
    await source(page).fill("2026-12-30");
    await expect(words(page)).toHaveText("Wednesday, December 30, tomorrow");
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the field is the one of the browser", async ({ page }) => {
    await page.goto(CARD);
    await expect(source(page)).toBeVisible();
    await expect(source(page)).toHaveValue("2027-01-15");
    await expect(button(page)).toBeHidden();
    await expect(words(page)).toBeHidden();
  });
});
