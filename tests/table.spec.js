import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/table.html";
const table = (page) => page.locator(".demo form.table");
const box = (page, name) => table(page).getByRole("checkbox", { name });
const all = (page) => box(page, "Tout sélectionner sur cette page");
const status = (page) => table(page).getByRole("status");
const suspend = (page) => table(page).getByRole("button", { name: "Suspendre" });

test("counts the chosen rows, then shows their actions", async ({ page }) => {
  await page.goto(CARD);
  await expect(status(page)).toHaveText("93 personnes");
  await expect(suspend(page)).toBeHidden();

  await box(page, "Choisir Sacha Morel").check();
  await expect(status(page)).toHaveText("1 personne choisie");
  await expect(suspend(page)).toBeVisible();
  await expect(all(page)).toBeChecked({ indeterminate: true });

  await box(page, "Choisir Jeanne Petit").check();
  await expect(status(page)).toHaveText("2 personnes choisies");

  await box(page, "Choisir Sacha Morel").uncheck();
  await box(page, "Choisir Jeanne Petit").uncheck();
  await expect(status(page)).toHaveText("93 personnes");
  await expect(suspend(page)).toBeHidden();
  await expect(all(page)).toBeChecked({ indeterminate: false, checked: false });
});

test("selects the whole page, except the rows that cannot be chosen", async ({ page }) => {
  await page.goto(CARD);
  await box(page, "Choisir Sacha Morel").evaluate((input) => (input.disabled = true));

  await all(page).check();
  await expect(status(page)).toHaveText("3 personnes choisies");
  await expect(box(page, "Choisir Sacha Morel")).not.toBeChecked();

  await all(page).uncheck();
  await expect(status(page)).toHaveText("93 personnes");
});

test("works in a table inserted later", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => (form.outerHTML = form.outerHTML));

  await all(page).check();
  await expect(status(page)).toHaveText("4 personnes choisies");
});

test("counts the rows that a response of htmx brings already chosen", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => {
    form.querySelector("tbody input").setAttribute("checked", "");
    const parent = form.parentElement;
    form.outerHTML = form.outerHTML;
    parent.dispatchEvent(new CustomEvent("htmx:after:swap", { bubbles: true }));
  });
  await expect(status(page)).toHaveText("1 personne choisie");
});

test("Enter on a box does not run an action", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) =>
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      window.sent = true;
    }),
  );
  await box(page, "Choisir Sacha Morel").press("Enter");
  expect(await page.evaluate(() => window.sent)).toBeUndefined();
});

test("a long word stays inside the table", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => {
    form.querySelector("tbody td:last-child").textContent = "sauvegarde_nocturne_de_la_maison_de_campagne_".repeat(2);
  });
  for (const width of [1000, 740, 320]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await table(page).evaluate((form) => form.scrollWidth - form.clientWidth)).toBeLessThanOrEqual(0);
  }
});

test("counts the rows that the browser restores", async ({ page }) => {
  await page.goto(CARD);
  await box(page, "Choisir Sacha Morel").evaluate((input) => {
    input.checked = true;
    dispatchEvent(new PageTransitionEvent("pageshow"));
  });
  await expect(status(page)).toHaveText("1 personne choisie");
});

test("shows a chosen row, in forced colours too", async ({ page }) => {
  await page.goto(CARD);
  const row = table(page).getByRole("row", { name: "Sacha Morel" });
  const background = await row.evaluate((element) => getComputedStyle(element).backgroundColor);
  await box(page, "Choisir Sacha Morel").check();
  await page.mouse.move(0, 0);
  await expect(row).not.toHaveCSS("background-color", background);

  await page.emulateMedia({ forcedColors: "active" });
  await expect(row).toHaveCSS("outline-style", "solid");
});

for (const colorScheme of ["light", "dark"]) {
  test(`the information badge stands out on a chosen row, in the ${colorScheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto(CARD);
    await box(page, "Choisir Jeanne Petit").check();
    const row = table(page).getByRole("row", { name: "Jeanne Petit" });
    const background = await row.evaluate((element) => getComputedStyle(element).backgroundColor);
    await expect(row.locator(".badge-info")).not.toHaveCSS("background-color", background);
    const { violations } = await new AxeBuilder({ page }).include("form.table tbody").analyze();
    expect(violations).toEqual([]);
  });
}

for (const width of [320, 640]) {
  test(`what follows the rows never covers the focus at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 400 });
    await page.goto(CARD);
    await box(page, "Choisir Jeanne Petit").check();
    const uncovered = async (target) => {
      await target.focus();
      // WebKit scrolls to the focus just before it paints again.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      const { y, height } = await target.boundingBox();
      const above = await status(page).boundingBox();
      const below = await suspend(page).locator("..").boundingBox();
      expect(y).toBeGreaterThanOrEqual(above.y + above.height);
      expect(y + height).toBeLessThanOrEqual(below.y);
    };
    const names = ["Tout sélectionner", "Choisir Camille", "Choisir Sacha", "Choisir Anne-Sophie", "Choisir Jeanne"];
    for (const name of [...names, ...names.toReversed()]) await uncovered(box(page, name));
    await uncovered(table(page).getByRole("link", { name: "Page suivante" }));

    const size = table(page).getByRole("combobox", { name: "Lignes par page" });
    await expect(size).toBeVisible({ visible: width === 640 });
    if (width === 640) {
      // At the very bottom of the screen, where the actions are.
      await size.evaluate((select) => scrollBy(0, select.getBoundingClientRect().bottom - innerHeight));
      await uncovered(size);
    }
  });
}

test("the number of rows goes to the address, with the filters", async ({ page }) => {
  await page.goto(CARD);
  await page.locator("#people-filters").evaluate((form) => (form.innerHTML = '<input type="hidden" name="q" value="ami">'));
  await table(page).getByRole("combobox", { name: "Lignes par page" }).selectOption("50 par page");
  await expect(page).toHaveURL(/\?q=ami&size=50$/);
});

test("the current page is the only one with a frame, in forced colours too", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto(CARD);
  const frame = (name) =>
    table(page)
      .getByRole("link", { name, exact: true })
      .evaluate((link) => getComputedStyle(link).borderColor);
  // Not the background of the page: WebKit under test does not force it.
  const ground = await page.evaluate(() => {
    document.body.style.backgroundColor = "Canvas";
    return getComputedStyle(document.body).backgroundColor;
  });
  expect(await frame("Page 1")).not.toBe(ground);
  expect(await frame("Page 2")).toBe(ground);
});

test("without a frame, the text lines up with the page around it", async ({ page }) => {
  await page.goto(CARD);
  const plain = page.locator(".demo .table-plain");
  for (const width of [1000, 320]) {
    await page.setViewportSize({ width, height: 640 });
    const { x } = await plain.boundingBox();
    expect((await plain.getByRole("link", { name: "Photos" }).boundingBox()).x).toBeCloseTo(x, 0);
  }
});

const grouped = (page) => page.locator(".demo .table:has(.table-group)");

test("a group keeps its name in sight while its rows go by", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 500 });
  await page.goto(CARD);
  await grouped(page).evaluate((element) => {
    const row = element.querySelector("tbody:last-child tr:last-child");
    for (let i = 0; i < 30; i++) row.after(row.cloneNode(true));
  });
  const header = grouped(page).getByRole("rowheader", { name: /Novembre 2026/ });
  await header.evaluate((element) => scrollTo(0, element.getBoundingClientRect().top + scrollY + 600));
  expect((await header.boundingBox()).y).toBeCloseTo(0, 0);
});

test("a group steps aside for the bar of the chosen rows", async ({ page }) => {
  await page.goto(CARD);
  await table(page).evaluate((form) => {
    const row = form.querySelector("tbody tr");
    row.insertAdjacentHTML("beforebegin", '<tr class="table-group"><th scope="rowgroup" colspan="5">Décembre</th></tr>');
  });
  const group = table(page).locator(".table-group > th");
  await expect(group).toHaveCSS("position", "sticky");
  await box(page, "Choisir Sacha Morel").check();
  await expect(group).toHaveCSS("position", "static");
});

test("the grouping goes to the address", async ({ page }) => {
  await page.goto(CARD);
  await page.getByRole("combobox", { name: "Grouper par" }).selectOption("Trimestre");
  await expect(page).toHaveURL(/\?group=quarter$/);
});

test("a group fits a narrow screen, its subtotal at the end", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(CARD);
  for (const row of await grouped(page).locator(".table-group").all()) {
    const outer = await row.boundingBox();
    const name = await row.locator("th").boundingBox();
    const total = await row.locator("td").boundingBox();
    expect(total.x).toBeGreaterThanOrEqual(name.x + name.width);
    expect(outer.x + outer.width - total.x - total.width).toBeLessThanOrEqual(13);
    expect(name.y + name.height).toBeLessThanOrEqual(outer.y + outer.height);
  }
});

test.describe("on a narrow screen", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("keeps every cell inside its row, and every row on the screen", async ({ page }) => {
    await page.goto(CARD);
    for (const row of await table(page).locator("tbody tr").all()) {
      const outer = await row.boundingBox();
      expect(outer.x).toBeGreaterThanOrEqual(0);
      expect(outer.x + outer.width).toBeLessThanOrEqual(320);
      for (const cell of await row.locator("th, td").all()) {
        await expect(cell).toBeVisible();
        const inner = await cell.boundingBox();
        expect(inner.x + inner.width).toBeLessThanOrEqual(outer.x + outer.width);
        expect(inner.y + inner.height).toBeLessThanOrEqual(outer.y + outer.height);
      }
    }
    const label = (cell) => getComputedStyle(cell, "::before").content;
    expect(await table(page).locator("[data-label]").first().evaluate(label)).toContain("Vue\u00a0:");
  });

  for (const label of ["Suspendre", "Suspendre l’accès jusqu’à nouvel ordre"]) {
    test(`choosing a row moves nothing, its actions at the bottom of the screen: ${label}`, async ({ page }) => {
      await page.goto(CARD);
      await table(page).evaluate((form, text) => (form.querySelector("[value=suspend]").textContent = text), label);
      const first = box(page, "Choisir Camille Roussel");
      await table(page).evaluate((form) => form.scrollIntoView());
      const before = await first.boundingBox();
      // Not `check()`, which scrolls the page by itself.
      await page.mouse.click(before.x + 9, before.y + 9);
      await expect(first).toBeChecked();
      expect(await first.boundingBox()).toEqual(before);

      const actions = await table(page).getByRole("button", { name: label }).locator("..").boundingBox();
      expect(actions.y + actions.height).toBeCloseTo(640, 0);
      await page.evaluate(() => scrollBy(0, 200));
      expect((await status(page).boundingBox()).y).toBeCloseTo(0, 0);
    });
  }

  test("still sorts, and names the columns for a screen reader", async ({ page }) => {
    await page.goto(CARD);
    const sort = table(page).getByRole("link", { name: "Dernière connexion" });
    await sort.click({ trial: true });
    expect((await sort.boundingBox()).height).toBeGreaterThanOrEqual(44);
    const groups = table(page).getByRole("columnheader", { name: "Groupes" });
    await expect(groups).toHaveCount(1);
    expect((await groups.boundingBox()).width).toBeLessThanOrEqual(1);
  });

  test("keeps the arrows and the current page, large enough for a finger", async ({ page }) => {
    await page.goto(CARD);
    const pages = table(page).getByRole("navigation", { name: "Pages" });
    await expect(pages.getByRole("link", { name: "Page 1", exact: true })).toBeVisible();
    await expect(pages.getByRole("link", { name: "Page 2", exact: true })).toBeHidden();
    await expect(pages.getByRole("combobox")).toBeHidden();
    for (const arrow of [
      pages.getByRole("button", { name: "Page précédente" }),
      pages.getByRole("link", { name: "Page suivante" }),
    ]) {
      const { width, height } = await arrow.boundingBox();
      expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
    }
  });

  test("keeps room for the box of the header when no column sorts", async ({ page }) => {
    await page.goto(CARD);
    await table(page).evaluate((form) => form.querySelectorAll("thead a").forEach((link) => link.replaceWith("Nom")));
    expect((await table(page).locator("thead tr").boundingBox()).height).toBeGreaterThanOrEqual(44);
  });

  test("gives a finger the whole start of the row", async ({ page }) => {
    await page.goto(CARD);
    const row = table(page).getByRole("row", { name: "Sacha Morel" });
    await row.scrollIntoViewIfNeeded();
    const { x, y, height } = await row.boundingBox();
    await page.mouse.click(x + 42, y + height - 4);
    await expect(box(page, "Choisir Sacha Morel")).toBeChecked();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the rows and their actions work, the useless box is hidden", async ({ page }) => {
    await page.goto(CARD);
    await expect(all(page)).toBeHidden();
    await expect(table(page).getByRole("combobox")).toBeHidden();
    await box(page, "Choisir Sacha Morel").check();
    await expect(suspend(page)).toBeVisible();
  });
});
