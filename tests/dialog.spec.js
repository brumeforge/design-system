import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/dialog.html";
const opener = (page, id) => page.locator(`[command="show-modal"][commandfor="${id}"]`);
const dialog = (page, name) => page.getByRole("dialog", { name });
const nameField = (page) => page.locator("#delete").getByLabel("Saisissez « Médias » pour confirmer");
const DELETE = "Supprimer le groupe Médias ?";
const CODES = "Vos codes de secours";

// A browser that does not know `command`: hidden from the script, and kept from acting.
const useOldBrowser = (page) =>
  page.addInitScript(() => {
    delete HTMLButtonElement.prototype.commandForElement;
    addEventListener("command", (event) => event.preventDefault(), true);
  });

for (const [browser, prepare] of Object.entries({ "this browser": () => {}, "an older browser": useOldBrowser })) {
  test.describe(`in ${browser}`, () => {
    test.beforeEach(async ({ page }) => {
      await prepare(page);
      await page.goto(CARD);
    });

    test("opens on its first field; Escape closes it and gives the focus back", async ({ page }) => {
      await opener(page, "delete").press("Enter");
      await expect(dialog(page, DELETE)).toHaveAccessibleDescription(/Cette suppression est définitive/);
      await expect(nameField(page)).toBeFocused();

      await page.keyboard.press("Escape");
      await expect(dialog(page, DELETE)).toBeHidden();
      await expect(opener(page, "delete")).toBeFocused();
    });

    test("closes with the button that gives up, which has the focus when there is no field", async ({ page }) => {
      await opener(page, "remove").click();
      const keep = page.getByRole("button", { name: "Garder la clé" });
      await expect(keep).toBeFocused();
      await keep.press("Enter");
      await expect(keep).toBeHidden();
      await expect(opener(page, "remove")).toBeFocused();
    });

    test("stays open under Escape when it holds what is shown once", async ({ page }) => {
      await opener(page, "backup").click();
      await page.keyboard.press("Escape");
      await page.keyboard.press("Escape");
      await expect(dialog(page, CODES)).toBeVisible();

      await page.getByRole("button", { name: "J’ai rangé ces codes" }).click();
      await expect(dialog(page, CODES)).toBeHidden();
      await expect(opener(page, "backup")).toBeFocused();
    });

    test("works when inserted later", async ({ page }) => {
      const demo = page.locator(".demo").first();
      await demo.evaluate((element) => (element.innerHTML = element.innerHTML));
      await opener(page, "delete").click();
      await expect(dialog(page, DELETE)).toBeVisible();
    });

    test("an unavailable button opens nothing", async ({ page }) => {
      await opener(page, "delete").evaluate((button) => button.setAttribute("aria-disabled", "true"));
      await opener(page, "delete").click({ force: true });
      await expect(dialog(page, DELETE)).toBeHidden();
    });
  });
}

// `closedby` cannot be kept from acting: only the key that a browser without it would obey can be watched.
test("a browser that does not know `closedby` does not see Escape either", async ({ page }) => {
  await page.addInitScript(() => {
    delete HTMLDialogElement.prototype.closedBy;
    addEventListener("keydown", (event) => (window.refused = event.defaultPrevented));
  });
  await page.goto(CARD);
  for (const [id, refused] of [["backup", true], ["delete", false]]) {
    await opener(page, id).click();
    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => window.refused)).toBe(refused);
    await page.locator(`#${id}`).evaluate((element) => element.close());
  }
});

test("opens and closes outside a form without an error in the script", async ({ page }) => {
  const errors = [];
  page.on("pageerror", ({ message }) => errors.push(message));
  await page.goto(CARD);
  await opener(page, "delete").click();
  await page.keyboard.press("Escape");
  await expect(opener(page, "delete")).toBeFocused();
  expect(errors).toEqual([]);
});

test("a click beside it closes nothing", async ({ page }) => {
  await page.goto(CARD);
  await opener(page, "delete").click();
  await page.mouse.click(5, 5);
  await expect(dialog(page, DELETE)).toBeVisible();
});

test("a refused answer of htmx leaves it open, on the field to correct", async ({ page }) => {
  await page.goto(CARD);
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  await page.route("**/groups/delete", (route) =>
    route.fulfill({
      status: 422,
      contentType: "text/html",
      body: `<form><h2 id="delete-title">${DELETE}</h2><button type="button">Garder</button>
        <input aria-label="Nom" value="Medias" aria-invalid="true" autofocus></form>`,
    }),
  );
  await page.locator("#delete form").evaluate((form) => {
    form.setAttribute("hx-post", "/groups/delete");
    form.setAttribute("hx-swap", "outerHTML");
    window.htmx.process(form);
  });
  await opener(page, "delete").click();
  await nameField(page).press("Enter");
  await expect(dialog(page, DELETE).getByLabel("Nom")).toBeFocused();
});

for (const [id, name] of Object.entries({ delete: DELETE, invite: "Inviter une personne dans Médias", backup: CODES })) {
  test(`${id}: on a small phone lying down, everything can be reached`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 256 });
    await page.goto(CARD);
    await opener(page, id).click();
    const box = await dialog(page, name).boundingBox();
    expect(box).toMatchObject({ x: 16, width: 288 });
    expect(box.y).toBeGreaterThanOrEqual(16);
    expect(box.y + box.height).toBeLessThanOrEqual(240);
    expect(await dialog(page, name).evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);

    const last = dialog(page, name).getByRole("button").last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
  });
}

test("stands in the middle of a wide screen, over a veil of the page colour", async ({ page }) => {
  await page.goto(CARD);
  await opener(page, "delete").click();
  const { x, y, width, height } = await dialog(page, DELETE).boundingBox();
  const { width: wide, height: high } = page.viewportSize();
  expect(width).toBe(480);
  expect(Math.abs(x + width / 2 - wide / 2)).toBeLessThan(10);
  expect(Math.abs(y + height / 2 - high / 2)).toBeLessThan(2);

  for (const theme of ["light", "dark"]) {
    const veil = await dialog(page, DELETE).evaluate((element, theme) => {
      document.documentElement.dataset.theme = theme;
      const [r, g, b, alpha] = getComputedStyle(element, "::backdrop").backgroundColor.match(/[\d.]+/g).map(Number);
      return { light: r + g + b > 1.5, alpha };
    }, theme);
    expect(veil).toEqual({ light: theme === "light", alpha: 0.78 });
  }
});

for (const colorScheme of ["light", "dark"]) {
  test(`open, it has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(CARD);
    for (const id of ["delete", "remove", "invite", "backup", "refused"]) {
      await opener(page, id).click();
      const { violations } = await new AxeBuilder({ page }).include(`#${id}`).analyze();
      expect(violations.map((v) => [id, v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      await page.locator(`#${id}`).evaluate((element) => element.close());
    }
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("opens and closes", async ({ page }) => {
    await page.goto(CARD);
    await opener(page, "delete").click();
    await expect(dialog(page, DELETE)).toBeVisible();
    await page.getByRole("button", { name: "Garder le groupe" }).click();
    await expect(dialog(page, DELETE)).toBeHidden();
  });
});
