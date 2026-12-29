import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/search.html";
const opener = (page) => page.locator("main .search-open");
const search = (page) => page.getByRole("dialog", { name: "Recherche rapide" });
const field = (page) => search(page).getByRole("combobox");
const options = (page) => search(page).getByRole("option");
const names = (page) => options(page).locator("strong").allTextContents();
const current = (page) => search(page).getByRole("option", { selected: true });

test.describe("on the example", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(CARD);
    // The site has a quick search of its own, which would take the shortcut.
    await page.locator("body > header").evaluate((header) => header.remove());
    // The card has no page to open: tell one line from the others.
    await page.locator("#quick-search a", { hasText: "Journal" }).evaluate((link) => (link.href = "#log"));
    await opener(page).click();
  });

  test("opens on the field, with the whole list and its first line chosen", async ({ page }) => {
    await expect(field(page)).toBeFocused();
    await expect(field(page)).toHaveAttribute("aria-expanded", "true");
    await expect(options(page)).toHaveCount(7);
    await expect(current(page)).toHaveText(/^Personnes/);
    await expect(field(page)).toHaveAttribute("aria-activedescendant", await current(page).getAttribute("id"));
  });

  test("finds a name, a synonym or a description, whatever the accents and capitals", async ({ page }) => {
    for (const [typed, found] of Object.entries({
      reglages: ["Réglages"],
      PRÉFÉRENCES: ["Réglages"],
      connexions: ["Personnes"],
      "delacourt anne": ["Anne-Sophie Vandenbroucke-Delacourt"],
      "s'est": ["Journal"],
    })) {
      await field(page).fill(typed);
      expect(await names(page), typed).toEqual(found);
    }
  });

  test("looks at the start of the words only", async ({ page }) => {
    await field(page).fill("onnes");
    await expect(options(page)).toHaveCount(0);
  });

  test("puts the best result first, with its group", async ({ page }) => {
    await field(page).fill("s");
    expect((await names(page)).slice(0, 2)).toEqual(["Sacha Morel", "Anne-Sophie Vandenbroucke-Delacourt"]);
    await expect(current(page)).toHaveText(/^Sacha/);
    await expect(search(page).getByRole("group").first()).toHaveAccessibleName("Personnes");

    await field(page).fill("");
    expect((await names(page)).slice(0, 2)).toEqual(["Personnes", "Journal"]);
  });

  test("marks what is found without changing the text", async ({ page }) => {
    await field(page).fill("groupes derni");
    await expect(options(page).locator("mark")).toHaveText(["groupes", "derni"]);
    await expect(options(page).locator("small")).toHaveText("Comptes, groupes et dernières connexions");
    await field(page).fill("");
    await expect(options(page).locator("mark")).toHaveCount(0);
  });

  test("the arrows go round the list while the focus stays in the field", async ({ page }) => {
    await page.keyboard.press("ArrowDown");
    await expect(current(page)).toHaveText(/^Journal/);
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(current(page)).toHaveText("Passer au thème sombre");
    await expect(field(page)).toHaveAttribute("aria-activedescendant", await current(page).getAttribute("id"));
    await page.keyboard.press("ArrowDown");
    await expect(current(page)).toHaveText(/^Personnes/);
    await expect(field(page)).toBeFocused();
  });

  test("Enter opens the page chosen and closes the window", async ({ page }) => {
    await page.keyboard.type("journal");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#log$/);
    await expect(search(page)).toBeHidden();
  });

  test("an action may open a window, which gives the focus back to the button of the page", async ({ page }) => {
    await page.keyboard.type("inviter");
    await page.keyboard.press("Enter");
    await expect(search(page)).toBeHidden();
    await expect(page.getByLabel("Adresse e-mail")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(opener(page)).toBeFocused();
  });

  test("an action may change the theme", async ({ page }) => {
    await page.keyboard.type("sombre");
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("the line under the pointer is the one chosen, and a press opens it", async ({ page }) => {
    await search(page).getByRole("option", { name: /^Journal/ }).hover();
    await expect(current(page)).toHaveText(/^Journal/);
    await search(page).getByRole("option", { name: /^Journal/ }).click();
    await expect(page).toHaveURL(/#log$/);
    await expect(search(page)).toBeHidden();
  });

  test("says that nothing is found, and Enter does nothing", async ({ page }) => {
    await field(page).fill("carrousel");
    await expect(search(page).getByRole("status")).toHaveText(/^Rien pour « carrousel »/);
    await expect(field(page)).toHaveAttribute("aria-expanded", "false");
    await expect(field(page)).not.toHaveAttribute("aria-activedescendant");
    await page.keyboard.press("Enter");
    await expect(search(page)).toBeVisible();
    await field(page).fill("journal");
    await expect(search(page).getByText("Rien pour")).toBeHidden();
  });

  test("closes with Escape, the button or a press beside it, and opens again empty", async ({ page }) => {
    for (const close of [
      () => page.keyboard.press("Escape"),
      () => search(page).getByRole("button", { name: "Fermer" }).click(),
      () => page.mouse.click(5, 5),
    ]) {
      await field(page).fill("journal");
      await close();
      await expect(search(page)).toBeHidden();
      await expect(opener(page)).toBeFocused();
      await opener(page).click();
      await expect(field(page)).toHaveValue("");
      await expect(options(page)).toHaveCount(7);
    }
  });

  test("Tab leads to the button, not through the results", async ({ page }) => {
    await page.keyboard.press("Tab");
    await expect(search(page).getByRole("button", { name: "Fermer" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(field(page)).toBeFocused();
  });

  test("the field stays in place when the list gets shorter", async ({ page }) => {
    const { y } = await field(page).boundingBox();
    await field(page).fill("journal");
    expect((await field(page).boundingBox()).y).toBe(y);
  });

  test("a list that came later serves at the next opening", async ({ page }) => {
    await page.keyboard.press("Escape");
    await search(page).or(page.locator("#quick-search")).getByRole("listbox", { includeHidden: true }).evaluate((list) => {
      list.innerHTML = '<div role="group" aria-label="Pages"><a role="option" href="#new"><span><strong>Sauvegardes</strong></span></a></div>';
    });
    await opener(page).click();
    await expect(current(page)).toHaveText("Sauvegardes");
    await page.keyboard.type("sauv");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#new$/);
  });

  test("a list replaced while it is open takes the place of the old one", async ({ page }) => {
    await field(page).fill("journal");
    await search(page).getByRole("listbox").evaluate((list) => {
      list.innerHTML = '<div role="group" aria-label="Pages"><a role="option" href="#new"><span><strong>Sauvegardes</strong></span></a></div>';
    });
    await field(page).fill("");
    expect(await names(page)).toEqual(["Sauvegardes"]);
    await expect(current(page)).toHaveText("Sauvegardes");
  });

  test("a line added between two openings has an id of its own", async ({ page }) => {
    await page.keyboard.press("Escape");
    await page.locator("#quick-search [role=group]").first().evaluate((group) => {
      group.insertAdjacentHTML("afterbegin", '<a role="option" href="#new"><span><strong>Sauvegardes</strong></span></a>');
    });
    await opener(page).click();
    const ids = await options(page).evaluateAll((all) => all.map(({ id }) => id));
    expect(new Set(ids).size).toBe(8);
  });

  test("marks the right letters in decomposed text, and the longest of two words", async ({ page }) => {
    await options(page).locator("small").first().evaluate((text) => (text.textContent = "Réglages et sécurité".normalize("NFD")));
    await field(page).fill("secu");
    await expect(options(page).locator("small mark").first()).toHaveText("sécu");
    await field(page).fill("jo journal");
    await expect(options(page).locator("mark")).toHaveText("Journal");
  });
});

test.describe("the shortcut", () => {
  test("opens the search, but not over another window", async ({ page }) => {
    await page.goto(CARD);
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.locator("dialog.search[open]")).toHaveCount(1);
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.locator("dialog[open]")).toHaveCount(1);
    await page.keyboard.press("Escape");

    await page.locator("#search-invite").evaluate((dialog) => dialog.showModal());
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.locator("dialog[open]")).toHaveCount(1);
  });

  test("leaves the keys to an editor that uses them", async ({ page }) => {
    await page.goto(CARD);
    await page.locator("main").evaluate((main) => main.addEventListener("keydown", (event) => event.preventDefault()));
    await opener(page).focus();
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

  test("from an open panel, gives the focus back to the button of the panel", async ({ page }) => {
    await page.goto(CARD);
    const theme = page.getByRole("button", { name: "Thème" });
    await theme.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("ControlOrMeta+k");
    await expect(page.locator("dialog.search[open]")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(theme).toBeFocused();
  });

  test("is written as on the keyboard of a Mac", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "platform", { value: "MacIntel" }));
    await page.goto(CARD);
    await expect(opener(page).locator("kbd")).toHaveText("⌘ K");
    await page.keyboard.press("Control+k");
    await expect(page.locator("dialog[open]")).toHaveCount(0);
    await page.keyboard.press("Meta+k");
    await expect(page.locator("dialog.search[open]")).toHaveCount(1);
  });
});

test("a browser that does not know `closedby` closes on a press beside it too", async ({ page }) => {
  await page.addInitScript(() => delete HTMLDialogElement.prototype.closedBy);
  await page.goto(CARD);
  await opener(page).click();
  await page.locator("#quick-search").evaluate((dialog) => dialog.removeAttribute("closedby"));
  await page.mouse.click(5, 5);
  await expect(search(page)).toBeVisible();
  await page.locator("#quick-search").evaluate((dialog) => dialog.setAttribute("closedby", "any"));
  // Pressed in the field and released on the veil, to select a text: the browser gives the click to the window.
  const { x, y } = await field(page).boundingBox();
  await page.mouse.move(x + 20, y + 10);
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(search(page)).toBeVisible();
  // Its own padding is not beside it.
  await page.locator("#quick-search").evaluate((dialog) => (dialog.style.padding = "24px"));
  const box = await search(page).boundingBox();
  await page.mouse.click(box.x + 8, box.y + 8);
  await expect(search(page)).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(search(page)).toBeHidden();
});

test("on a small phone, the window fits and the last result can be reached", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 400 });
  await page.goto(CARD);
  await opener(page).click();
  const box = await search(page).boundingBox();
  expect(box).toMatchObject({ x: 8, y: 8, width: 304 });
  expect(box.y + box.height).toBeLessThanOrEqual(392);
  await page.keyboard.press("ArrowUp");
  await expect(current(page)).toBeInViewport({ ratio: 1 });
  expect(await search(page).evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
});

for (const colorScheme of ["light", "dark"]) {
  test(`open, it has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(CARD);
    await opener(page).click();
    for (const typed of ["", "personnes", "carrousel"]) {
      await field(page).fill(typed);
      const { violations } = await new AxeBuilder({ page }).include("#quick-search").analyze();
      expect(violations.map((v) => [typed, v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    }
  });
}

test.describe("on the documentation", () => {
  test("finds a component by its use, by another name or by its class, and opens its card", async ({ page }) => {
    await page.goto("/_site/index.html");
    for (const [typed, name] of Object.entries({ modale: "Fenêtre", toast: "Message", "input-code": "Code à usage unique" })) {
      await page.keyboard.press("ControlOrMeta+k");
      await page.keyboard.type(typed);
      await expect(page.getByRole("option", { selected: true }).locator("strong")).toHaveText(name);
      await page.keyboard.press("Enter");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    }
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the button does not show", async ({ page }) => {
    await page.goto(CARD);
    await expect(opener(page)).toBeHidden();
  });
});
