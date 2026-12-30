import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const tip = (page) => page.locator(".tooltip");
const icon = (page, name) => page.locator(".demo").getByRole("button", { name, exact: true });
const away = (page) => page.mouse.move(0, 0);

async function open(page, card = "tooltip") {
  await page.goto(`/_site/docs/composants/${card}.html`);
}

async function boxes(control) {
  await control.scrollIntoViewIfNeeded();
  await control.hover();
  const name = control.locator(".tooltip");
  await expect(name).toBeVisible();
  return [await control.boundingBox(), await name.boundingBox()];
}

// A button of our own, against a side of the window.
async function pin(page, style, parent = "body") {
  await page.evaluate(
    ({ style, parent }) => {
      const button = document.querySelector(".demo .btn-icon").cloneNode(true);
      button.id = "pinned";
      button.ariaLabel = "Choisir les colonnes du tableau";
      button.style.cssText = `position: fixed; z-index: 2; ${style}`;
      document.querySelector(parent).append(button);
    },
    { style, parent },
  );
  return page.locator("#pinned");
}

test("an icon says its name to the pointer, after a moment", async ({ page }) => {
  await open(page);
  const button = icon(page, "Régler l’affichage");
  await page.clock.install();
  await button.hover();
  await page.clock.runFor(200);
  await expect(tip(page)).toHaveCount(0);
  await page.clock.runFor(200);
  await expect(tip(page)).toHaveText("Régler l’affichage");
  await expect(tip(page)).toBeVisible();
  await away(page);
  await expect(tip(page)).toHaveCount(0);
});

test("the keyboard gets the name at once, a press of the mouse does not", async ({ page }) => {
  await open(page);
  const button = icon(page, "Régler l’affichage");
  await page.clock.install();
  await button.hover();
  await page.mouse.down();
  await expect(tip(page)).toHaveCount(0);
  await page.mouse.up();
  await away(page);
  await expect(tip(page)).toHaveCount(0);

  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  await expect(tip(page)).toHaveText("Régler l’affichage");
  await page.keyboard.press("Shift+Tab");
  await expect(tip(page)).toHaveCount(0);
});

test("the keyboard has the last word over a pointer left on another icon", async ({ page }) => {
  await open(page, "menu");
  await icon(page, "Actions sur Administration").hover();
  await expect(tip(page)).toHaveText("Actions sur Administration");
  await page.keyboard.press("Shift");
  await icon(page, "Actions sur Médias").focus();
  await expect(tip(page)).toHaveText("Actions sur Médias");
  // Entered just before the keyboard moved: it does not count either.
  await away(page);
  await page.clock.install();
  await icon(page, "Actions sur Administration").hover();
  await page.getByRole("button", { name: "Autres actions" }).first().focus();
  await icon(page, "Actions sur Médias").focus();
  await page.clock.runFor(400);
  await expect(tip(page)).toHaveText("Actions sur Médias");
});

test("the pointer can go over the name, and a press there does nothing", async ({ page }) => {
  await open(page);
  const button = icon(page, "Régler l’affichage");
  const [from, to] = await boxes(button);
  await page.evaluate(() => {
    window.presses = 0;
    document.addEventListener("click", () => window.presses++);
  });
  const x = from.x + from.width / 2;
  for (let y = from.y + 4; y > to.y + 8; y -= 1) await page.mouse.move(x, y);
  await expect(tip(page)).toBeVisible();
  await page.mouse.down();
  await page.mouse.up();
  await expect(tip(page)).toBeVisible();
  expect(await page.evaluate(() => window.presses)).toBe(0);
});

test("Escape puts the name away until one comes back", async ({ page }) => {
  await open(page);
  const button = icon(page, "Régler l’affichage");
  await boxes(button);
  await page.keyboard.press("Escape");
  await expect(tip(page)).toHaveCount(0);
  await button.hover({ position: { x: 5, y: 5 } });
  await page.waitForTimeout(400);
  await expect(tip(page)).toHaveCount(0);
  await away(page);
  await button.hover();
  await expect(tip(page)).toBeVisible();
});

test("in a window, Escape puts the name away first, then closes the window", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    document.body.insertAdjacentHTML("beforeend", '<dialog class="dialog" id="window"><p>Fenêtre</p></dialog>');
    document.getElementById("window").showModal();
  });
  await boxes(await pin(page, "top: 100px; left: 200px", "#window"));
  await page.keyboard.press("Escape");
  await expect(tip(page)).toHaveCount(0);
  await expect(page.locator("#window")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#window")).toBeHidden();
});

test("a window that opens on an icon does not show its name, and closes at the first Escape", async ({ page }) => {
  await open(page, "filters");
  const all = page.locator(".demo").getByRole("button", { name: /^Tous les filtres/ }).first();
  const close = page.locator(".drawer[open]").getByRole("button", { name: "Fermer", exact: true });
  await all.press("Enter");
  await expect(close).toBeFocused();
  await expect(tip(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(close).toBeHidden();

  await all.press("Enter");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(close).toBeFocused();
  await expect(tip(page)).toHaveText("Fermer");
});

test("the name stays whole at every side of the window", async ({ page }) => {
  await open(page);
  for (const width of [1200, 320]) {
    await page.setViewportSize({ width, height: 600 });
    for (const style of ["top: 0; left: 0", "top: 0; right: 0", "bottom: 0; left: 0", "bottom: 0; right: 0"]) {
      const [control, name] = await boxes(await pin(page, style));
      expect(name.x, style).toBeGreaterThanOrEqual(0);
      expect(name.x + name.width, style).toBeLessThanOrEqual(width);
      expect(name.y, style).toBeGreaterThanOrEqual(0);
      expect(name.y + name.height, style).toBeLessThanOrEqual(600);
      // Above, or under the button when there is no room.
      if (style.startsWith("top")) expect(name.y, style).toBeGreaterThanOrEqual(control.y + control.height);
      else expect(name.y + name.height, style).toBeLessThanOrEqual(control.y);
      await page.locator("#pinned").evaluate((button) => button.remove());
      await away(page);
    }
  }
});

test("a long name wraps", async ({ page }) => {
  await open(page);
  const button = await pin(page, "top: 200px; left: 400px");
  await button.evaluate((button) => (button.ariaLabel = "Supprimer le groupe Association des voisins de la rue des Tilleuls"));
  const [, name] = await boxes(button);
  expect(name.width).toBeLessThanOrEqual(280);
  expect(name.height).toBeGreaterThan(40);
});

test("in a table, the name leaves the buttons of the other rows alone, and the pointer can reach it", async ({ page }) => {
  await open(page);
  const [button, name] = await boxes(icon(page, "Actions sur Médias"));
  expect(name.x + name.width).toBeLessThanOrEqual(button.x);
  expect(name.y).toBeGreaterThanOrEqual(button.y);
  for (let x = button.x + 4; x > name.x + name.width - 8; x -= 0.5) await page.mouse.move(x, button.y + button.height / 2);
  await expect(tip(page)).toBeVisible();
});

test("the whole button still answers under its name", async ({ page }) => {
  await open(page);
  const button = icon(page, "Régler l’affichage");
  const [box] = await boxes(button);
  const hit = await page.evaluate(([x, y]) => document.elementFromPoint(x, y).className, [box.x + box.width / 2, box.y + 1]);
  expect(hit).toContain("btn-icon");
});

test("a name on show does not hold back a form that goes by itself", async ({ page }) => {
  await open(page, "filters");
  const sent = await page.evaluate(async () => {
    const button = document.querySelector(".demo .btn-icon, .demo [data-filter-clear]").cloneNode(true);
    const form = document.createElement("form");
    form.dataset.submit = "";
    form.innerHTML = '<div class="filter"><input type="checkbox" name="group"></div>';
    button.hidden = false;
    button.id = "beside";
    button.style.cssText = "display: block; position: fixed; top: 200px; left: 400px; width: 40px; height: 40px; z-index: 9";
    form.append(button);
    document.body.append(form);
    window.sent = 0;
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      window.sent++;
    });
    return window.sent;
  });
  expect(sent).toBe(0);
  await page.locator("#beside").hover();
  await expect(tip(page)).toBeVisible();
  await page.locator('form:has(#beside) input').press("Space");
  expect(await page.evaluate(() => window.sent)).toBe(1);
});

test("a press before the moment is over still gets the new name", async ({ page }) => {
  await open(page);
  const button = icon(page, "Régler l’affichage");
  await button.evaluate((button) => button.addEventListener("click", () => (button.ariaLabel = "Affichage réglé")));
  await button.click();
  await expect(tip(page)).toHaveText("Affichage réglé");
});

test("a menu that opens takes the place of the name", async ({ page }) => {
  await open(page, "menu");
  await boxes(icon(page, "Actions sur Médias"));
  await icon(page, "Actions sur Médias").click();
  await expect(page.locator(".menu:popover-open")).toBeVisible();
  await page.waitForTimeout(400);
  await expect(tip(page)).toHaveCount(0);
});

// The browser moves the focus in the middle of the closing, when it refuses to show anything else.
test("a menu that closes gives its button back with the name, without an error", async ({ page }) => {
  const errors = [];
  page.on("pageerror", ({ message }) => errors.push(message));
  await open(page, "menu");
  const button = icon(page, "Actions sur Médias");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".menu:popover-open")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.locator(".menu:popover-open")).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(tip(page)).toBeVisible();
  await expect(tip(page)).toHaveText("Actions sur Médias");
  expect(errors).toEqual([]);
});

test("every icon alone has a name, whatever its component, and a word that shows has none", async ({ page }) => {
  await open(page, "table");
  const pages = page.locator(".demo .pages").first();
  await pages.getByRole("link", { name: "Page suivante" }).hover();
  await expect(tip(page)).toHaveText("Page suivante");
  await pages.getByRole("link", { name: "Page 2" }).hover();
  await page.waitForTimeout(400);
  await expect(tip(page)).toHaveCount(0);

  // Part of its words is for screen readers only.
  await open(page, "link");
  await page.getByRole("link", { name: "(nouvel onglet)" }).first().hover();
  await page.waitForTimeout(400);
  await expect(tip(page)).toHaveCount(0);

  // The word of the theme button is hidden in the top bar, and shows on a phone.
  await page.goto("/_site/docs/composants/page-top.html");
  await page.locator(".theme > .btn").hover();
  await expect(tip(page)).toHaveText("Thème");
  await page.setViewportSize({ width: 700, height: 700 });
  await away(page);
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator(".theme > .btn").hover();
  await page.waitForTimeout(400);
  await expect(tip(page)).toHaveCount(0);
});

test("a button inserted later says its name, and one removed under the pointer breaks nothing", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await open(page);
  await (await pin(page, "top: 200px; left: 400px")).hover();
  await page.evaluate(() => document.getElementById("pinned").remove());
  await page.waitForTimeout(400);
  await expect(tip(page)).toHaveCount(0);
  await (await pin(page, "top: 200px; left: 400px")).hover();
  await expect(tip(page)).toHaveText("Choisir les colonnes du tableau");

  // Some browsers do not tell that the focus went with the button.
  await away(page);
  await page.keyboard.press("Shift");
  await page.locator("#pinned").focus();
  await page.evaluate(() => document.getElementById("pinned").remove());
  await icon(page, "Régler l’affichage").hover();
  await expect(tip(page)).toHaveText("Régler l’affichage");
  await away(page);
  await expect(tip(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a screen reader hears the name once", async ({ page }) => {
  await open(page);
  const button = icon(page, "Régler l’affichage");
  await boxes(button);
  await expect(button).toHaveAccessibleName("Régler l’affichage");
  await expect(tip(page)).toHaveAttribute("aria-hidden", "true");
  for (const theme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme: theme });
    expect((await new AxeBuilder({ page }).include(".demo").analyze()).violations).toEqual([]);
  }
});

test.describe("with a finger", () => {
  test.use({ hasTouch: true });

  test("a touch acts and shows no name, and the keyboard still gets it afterwards", async ({ page }) => {
    await open(page);
    const button = icon(page, "Régler l’affichage");
    // Held down, before it acts.
    await button.dispatchEvent("pointerover", { pointerType: "touch" });
    await page.waitForTimeout(400);
    await expect(tip(page)).toHaveCount(0);
    await button.tap();
    await page.waitForTimeout(400);
    await expect(tip(page)).toHaveCount(0);
    await button.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(tip(page)).toHaveText("Régler l’affichage");
  });
});
