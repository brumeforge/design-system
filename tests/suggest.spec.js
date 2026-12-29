import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/suggest.html";
const demo = (page) => page.locator(".demo");
const field = (page, name = /^Pays$/) => page.getByRole("combobox", { name });
const sent = (page, name = "country") => page.locator(`select[name="${name}"]`);
const options = (page) => demo(page).getByRole("option");
const current = (page) => demo(page).getByRole("option", { selected: true });

test.describe("with JavaScript", () => {
  test.beforeEach(({ page }) => page.goto(CARD));

  test("typing finds a name or another word for it, whatever the accents, best first", async ({ page }) => {
    for (const [typed, found] of Object.entries({
      gui: ["Guinée", "Guinée équatoriale", "Guinée-Bissau", "Papouasie-Nouvelle-Guinée"],
      ETATS: ["États-Unis"],
      "cote d'iv": ["Côte d’Ivoire"],
      angl: ["Royaume-Uni"],
      unee: [],
    })) {
      await field(page).fill(typed);
      await expect(options(page), typed).toHaveText(found);
    }
  });

  test("Enter chooses the first line, which the list of the page sends", async ({ page }) => {
    await field(page).focus();
    await expect(field(page)).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.type("etats");
    await expect(field(page)).toHaveAttribute("aria-expanded", "true");
    await expect(field(page)).toHaveAttribute("aria-activedescendant", await current(page).getAttribute("id"));
    await page.keyboard.press("Enter");
    await expect(field(page)).toHaveValue("États-Unis");
    await expect(field(page)).toHaveAttribute("aria-expanded", "false");
    await expect(field(page)).not.toHaveAttribute("aria-activedescendant");
    await expect(field(page)).toBeFocused();
    await expect(sent(page)).toHaveValue("US");
  });

  test("typing again replaces the choice, and Tab keeps the line in focus", async ({ page }) => {
    await field(page).focus();
    await page.keyboard.type("etats");
    await page.keyboard.press("Enter");
    await page.keyboard.type("angl");
    await page.keyboard.press("Tab");
    await expect(field(page)).toHaveValue("Royaume-Uni");
    await expect(sent(page)).toHaveValue("GB");
    await expect(field(page)).not.toBeFocused();
    await expect(options(page)).toHaveCount(0);
  });

  test("Escape, or a text that matches nothing, brings the choice back", async ({ page }) => {
    const zone = field(page, "Fuseau horaire");
    await zone.focus();
    await page.keyboard.type("paris");
    await page.keyboard.press("Escape");
    await expect(zone).toHaveValue("La Réunion (UTC+4)");
    await page.keyboard.type("lune");
    await expect(page.locator(".suggest-list > p:visible")).toHaveText("Aucun fuseau pour « lune »");
    await expect(demo(page).getByRole("status").filter({ hasText: "Aucun fuseau pour « lune »" })).toHaveCount(1);
    await expect(zone).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Tab");
    await expect(zone).toHaveValue("La Réunion (UTC+4)");
    await expect(sent(page, "timezone")).toHaveValue("Indian/Reunion");
  });

  test("the arrows open the list on the choice, go round it, and keep the focus in the field", async ({ page }) => {
    const zone = field(page, "Fuseau horaire");
    await zone.focus();
    await page.keyboard.press("ArrowDown");
    await expect(options(page)).toHaveCount(10);
    await expect(current(page)).toHaveText("La Réunion (UTC+4)");
    await expect(current(page)).toBeInViewport();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect(current(page)).toHaveText("Athènes (UTC+2)");
    await page.keyboard.press("ArrowUp");
    await expect(current(page)).toHaveText("Mayotte (UTC+3)");
    await expect(zone).toBeFocused();
    await expect(zone).toHaveAttribute("aria-activedescendant", await current(page).getAttribute("id"));
  });

  test("ArrowUp opens on nothing, then starts from the end", async ({ page }) => {
    await field(page).focus();
    await page.keyboard.press("ArrowUp");
    await expect(options(page)).toHaveCount(24);
    await expect(current(page)).toHaveCount(0);
    await page.keyboard.press("ArrowUp");
    await expect(current(page)).toHaveText("Suisse");
  });

  test("titles stay with what they hold, the best one first", async ({ page }) => {
    const groups = demo(page).getByRole("group");
    await field(page, "Fuseau horaire").fill("ma");
    await expect(groups).toHaveCount(1);
    await expect(groups).toHaveAccessibleName("Océan Indien");
    await field(page, "Fuseau horaire").fill("mo");
    await expect(groups).toHaveAccessibleName("Amérique");
  });

  test("a click opens and chooses; what the pointer crosses is not chosen", async ({ page }) => {
    await field(page).click();
    await page.getByRole("option", { name: "Belgique" }).hover();
    await expect(current(page)).toHaveCount(0);
    await page.getByRole("heading", { level: 1 }).click();
    await expect(options(page)).toHaveCount(0);
    await expect(sent(page)).toHaveValue("");

    await field(page).click();
    await page.getByRole("option", { name: "Belgique" }).click();
    await expect(field(page)).toHaveValue("Belgique");
    await expect(field(page)).toBeFocused();
    await expect(sent(page)).toHaveValue("BE");
  });

  test("emptied, an optional field has no value; a list that always has one keeps it", async ({ page }) => {
    const referent = field(page, "Personne référente");
    await expect(referent).toHaveAccessibleDescription("Elle reçoit les demandes d’accès.");
    await referent.fill("");
    await expect(options(page).first()).toHaveText("Aucune");
    await page.keyboard.press("Tab");
    await expect(sent(page, "referent")).toHaveValue("");
    await expect(referent).toHaveValue("");
    await expect(referent).toHaveAttribute("placeholder", "Aucune");

    await field(page, "Fuseau horaire").fill("");
    await page.keyboard.press("Tab");
    await expect(field(page, "Fuseau horaire")).toHaveValue("La Réunion (UTC+4)");
  });

  test("the error leaves with the choice, not with the typing", async ({ page }) => {
    const service = field(page, "Service");
    await expect(service).toHaveAttribute("aria-invalid", "true");
    await expect(service).toHaveAccessibleDescription("Choisissez un service dans la liste");
    await service.fill("comp");
    await expect(demo(page).getByText("Choisissez un service dans la liste")).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(demo(page).getByText("Choisissez un service dans la liste")).toHaveCount(0);
    await expect(service).not.toHaveAttribute("aria-invalid");
  });

  test("a required field that is emptied keeps its value, and its error", async ({ page }) => {
    await sent(page, "service").evaluate((select) => {
      select.value = "3";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await field(page, "Service").fill("");
    await expect(options(page)).toHaveCount(4);
    await page.keyboard.press("Tab");
    await expect(field(page, "Service")).toHaveValue("Entretien des bâtiments");
    await expect(field(page, "Service")).toHaveAttribute("aria-invalid", "true");
  });

  test("offers nothing that the browser would not send", async ({ page }) => {
    await sent(page).evaluate((select) => {
      select.innerHTML = `<option>Brest</option><option disabled>Caen</option><option hidden>Dax</option>
        <optgroup label="Fermées" disabled><option>Évian</option></optgroup>`;
    });
    await field(page).click();
    await expect(options(page)).toHaveText(["Brest"]);
  });

  test("the page hears of a choice once, and never of the typing", async ({ page }) => {
    await page.evaluate(() => {
      window.heard = [];
      for (const type of ["input", "change"]) {
        document.addEventListener(type, ({ target }) => window.heard.push(`${type} ${target.name}`));
      }
    });
    await field(page).focus();
    await page.keyboard.type("jap");
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => window.heard)).toEqual(["input country", "change country"]);
    await field(page).focus();
    await page.keyboard.type("jap");
    await page.keyboard.press("Enter");
    expect(await page.evaluate(() => window.heard)).toHaveLength(2);
  });

  test("a disabled field stays so, and a required one is refused by the browser when empty", async ({ page }) => {
    await expect(field(page, "Pays de livraison")).toBeDisabled();
    await expect(field(page, "Pays de livraison")).toHaveValue("France");
    await expect(field(page)).toHaveJSProperty("required", true);
    expect(await field(page).evaluate((input) => input.validity.valueMissing)).toBe(true);
    expect(await sent(page).evaluate((select) => select.checkValidity())).toBe(true);
  });

  test("follows the list of the page: a form put back, another script, new options", async ({ page }) => {
    await demo(page).first().evaluate((demo) => {
      const form = document.createElement("form");
      demo.before(form);
      form.append(demo);
    });
    await field(page).fill("jap");
    await page.keyboard.press("Enter");
    await page.locator("form", { has: field(page) }).evaluate((form) => form.reset());
    await expect(field(page)).toHaveValue("");
    await sent(page).evaluate((select) => {
      select.value = "IT";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await expect(field(page)).toHaveValue("Italie");
    await sent(page).evaluate((select) => select.replaceChildren(new Option("Norvège", "NO", true, true)));
    await field(page).click();
    await expect(options(page)).toHaveText(["Norvège"]);
  });

  test("follows what changes while the list is open, and what the page allows later", async ({ page }) => {
    await field(page).fill("ca");
    await expect(options(page)).toHaveText(["Canada"]);
    await sent(page).evaluate((select) => (select.innerHTML = "<option>Brest</option><option>Cassis</option>"));
    await expect(options(page)).toHaveText(["Cassis"]);
    await expect(field(page)).toHaveValue("ca");
    await page.keyboard.press("Enter");
    await expect(sent(page)).toHaveValue("Cassis");

    await sent(page, "delivery").evaluate((select) => (select.disabled = false));
    await expect(field(page, "Pays de livraison")).toBeEnabled();
  });

  test("a field taken away while it is typed in chooses nothing", async ({ page }) => {
    await page.evaluate(() => {
      window.heard = [];
      addEventListener("change", ({ target }) => target.name && window.heard.push(target.name), true);
      addEventListener("error", ({ message }) => window.heard.push(message));
    });
    await field(page).focus();
    await page.keyboard.type("gui");
    await demo(page).first().evaluate((demo) => demo.replaceChildren());
    expect(await page.evaluate(() => window.heard)).toEqual([]);
  });

  test("a list that takes the place of another leaves one field", async ({ page }) => {
    await sent(page).evaluate((select) => {
      select.outerHTML = '<select class="input" id="country" name="country" data-suggest="Rien"><option>Brest</option></select>';
      document.dispatchEvent(new CustomEvent("htmx:after:swap"));
    });
    await expect(demo(page).first().locator(".input:visible")).toHaveCount(1);
    await expect(field(page)).toHaveValue("Brest");
  });

  test("a field that htmx brings serves at once", async ({ page }) => {
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    await page.route("**/city", (route) =>
      route.fulfill({
        contentType: "text/html",
        body: `<div class="field"><label for="city">Ville</label>
          <select class="input" id="city" name="city" data-suggest="Rien"><option value="">Choisir</option><option>Brest</option></select></div>`,
      }),
    );
    await demo(page).first().evaluate((demo) => {
      demo.innerHTML = '<button hx-get="/city" hx-target="closest div">Ville</button>';
      window.htmx.process(demo);
    });
    await demo(page).first().getByRole("button").click();
    await field(page, "Ville").fill("br");
    await page.keyboard.press("Enter");
    await expect(sent(page, "city")).toHaveValue("Brest");
  });

  test("in a window, the list goes over its edge and Escape closes the list first", async ({ page }) => {
    await demo(page).first().evaluate((demo) => {
      const dialog = document.createElement("dialog");
      dialog.className = "dialog";
      dialog.ariaLabel = "Adresse";
      demo.before(dialog);
      dialog.append(demo.querySelector(".field"));
      dialog.showModal();
    });
    const dialog = page.getByRole("dialog", { name: "Adresse" });
    await field(page).click();
    const box = await dialog.boundingBox();
    const list = await dialog.getByRole("listbox").boundingBox();
    expect(list.height).toBeGreaterThan(200);
    expect(list.y + list.height).toBeGreaterThan(box.y + box.height);
    await dialog.getByRole("option", { name: "Canada" }).click();
    await expect(field(page)).toHaveValue("Canada");
    await field(page).press("ArrowDown");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  for (const width of [1200, 320]) {
    test(`the list is as wide as its field and next to it at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 640 });
      await field(page).fill("sud");
      const input = await field(page).boundingBox();
      const list = await page.locator(".suggest-list:visible").boundingBox();
      expect(Math.abs(list.x - input.x)).toBeLessThan(1);
      expect(Math.abs(list.width - input.width)).toBeLessThan(1);
      const under = list.y - input.y - input.height;
      const above = input.y - list.y - list.height;
      expect(Math.round(Math.max(under, above))).toBe(6);
      await expect(page.locator("html")).toHaveJSProperty("scrollWidth", width);
    });
  }

  for (const colorScheme of ["light", "dark"]) {
    test(`has no defect that axe can find once open, in the ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      for (const typed of ["sud", "lune"]) {
        await field(page).fill(typed);
        expect((await new AxeBuilder({ page }).include(".demo").analyze()).violations).toEqual([]);
      }
      await page.keyboard.press("Escape");
      await field(page, "Fuseau horaire").click();
      expect((await new AxeBuilder({ page }).include(".demo").analyze()).violations).toEqual([]);
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("it is a native list", async ({ page }) => {
    await page.goto(CARD);
    await field(page).selectOption("Japon");
    await expect(sent(page)).toHaveValue("JP");
  });
});
