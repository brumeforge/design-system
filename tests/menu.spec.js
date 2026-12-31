import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const more = (page) => page.getByRole("button", { name: "More actions" });
const row = (page, name) => page.getByRole("button", { name: `Actions on ${name}` });
const opened = (page) => page.locator(".menu:popover-open");
const action = (page, name) => opened(page).locator("li > *", { hasText: name });

test.beforeEach(({ page }) => page.goto("/_site/docs/components/menu.html"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the keyboard opens the menu on its first action, and Escape gives the focus back", async ({ page }) => {
    await more(page).press("Enter");
    await expect(page.getByRole("button", { name: "Send a reminder" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Send a reminder" })).toBeHidden();
    await expect(more(page)).toBeFocused();
  });
});

test("Tab goes through a menu opened with the mouse", async ({ page }) => {
  await more(page).click();
  await page.keyboard.press("Tab");
  await expect(action(page, "Edit the groups")).toBeFocused();
});

test("a menu opened with the mouse shows no focus ring, one opened with the keyboard does", async ({ page }) => {
  await more(page).click();
  await expect(action(page, "Send a reminder")).toBeFocused();
  await expect(action(page, "Send a reminder")).toHaveCSS("outline-style", "none");
  await page.keyboard.press("Escape");

  await more(page).press("Enter");
  await expect(action(page, "Send a reminder")).toHaveCSS("outline-style", "solid");
});

test("a second press on the button closes the menu", async ({ page }) => {
  await more(page).click();
  await more(page).click();
  await expect(opened(page)).toHaveCount(0);
});

test("the focus never goes behind an open menu", async ({ page }) => {
  await more(page).press("Enter");
  await action(page, "Delete the account").focus();
  await page.keyboard.press("Tab");
  await expect(opened(page)).toHaveCount(0);
  expect(await page.evaluate(() => document.activeElement.closest(".menu"))).toBeNull();

  await more(page).press("Enter");
  await page.keyboard.press("Shift+Tab");
  await expect(more(page)).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(opened(page)).toHaveCount(0);
});

test("a press inside the menu that moves the focus to the page around it does not close it", async ({ page }) => {
  await more(page).click();
  await opened(page).click({ position: { x: 3, y: 3 } });
  await expect(opened(page)).toBeVisible();

  // Safari on a Mac or a phone does not focus a pressed button, but the element around it that can be.
  await page.evaluate(() =>
    document.addEventListener("mousedown", (event) => {
      event.preventDefault();
      document.querySelector("main").focus();
    }),
  );
  await action(page, "Send a reminder").evaluate((button) => button.addEventListener("click", () => (window.sent = true)));
  await action(page, "Send a reminder").click();
  expect(await page.evaluate(() => window.sent)).toBe(true);
  await more(page).click();
  await more(page).click();
  await expect(opened(page)).toHaveCount(0);
});

test("acting closes the menu, an unavailable action does not", async ({ page }) => {
  await more(page).click();
  await action(page, "Send a reminder").click();
  await expect(opened(page)).toHaveCount(0);

  await row(page, "Administration").click();
  // Playwright refuses to click on what is announced as disabled.
  await action(page, "Delete the group").click({ force: true });
  await expect(opened(page)).toBeVisible();
});

test("an action that destroys is red with its icon, unless it is unavailable", async ({ page }) => {
  const colour = (locator) => locator.evaluate((element) => getComputedStyle(element).color);
  const red = await page.evaluate(() => {
    document.body.style.color = "var(--danger)";
    const { color } = getComputedStyle(document.body);
    document.body.style.color = "";
    return color;
  });
  await more(page).click();
  const remove = action(page, "Delete the account");
  expect([await colour(remove), await colour(remove.locator(".icon"))]).toEqual([red, red]);
  expect(await colour(action(page, "Suspend the account"))).not.toBe(red);
  await page.keyboard.press("Escape");

  await row(page, "Administration").click();
  const unavailable = action(page, "Delete the group");
  expect(await colour(unavailable)).not.toBe(red);
  expect(await colour(unavailable.locator(".icon"))).not.toBe(red);
});

test("an action still sends its form", async ({ page }) => {
  await page.evaluate(() => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "sender";
    const button = document.querySelector("#more button");
    Object.assign(button, { type: "submit", name: "remind", value: "sacha" });
    button.setAttribute("form", "sender");
  });
  await more(page).click();
  await action(page, "Send a reminder").click();
  await expect(page).toHaveURL(/\?remind=sacha$/);
});

test("a window opened from the menu gives the focus back to the button of the menu", async ({ page }) => {
  await more(page).press("Enter");
  await action(page, "Delete the account").press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(opened(page)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(more(page)).toBeFocused();
});

test("a page restored from the history comes back with its menu closed", async ({ page }) => {
  await more(page).click();
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));
  await expect(opened(page)).toHaveCount(0);
});

test("works in HTML inserted later", async ({ page }) => {
  await page.locator(".demo").first().evaluate((demo) => (demo.innerHTML = demo.innerHTML));
  await more(page).click();
  await action(page, "Send a reminder").click();
  await expect(opened(page)).toHaveCount(0);
});

const boxes = async (page, button) => [await button.boundingBox(), await opened(page).boundingBox()];

for (const width of [1280, 320]) {
  test(`opens under its button, or above it at the bottom of the screen, ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    for (const [block, above] of [["start", false], ["end", true]]) {
      const button = row(page, "Media");
      await button.evaluate((element, side) => element.scrollIntoView({ block: side }), block);
      await button.click();
      const [from, menu] = await boxes(page, button);
      if (above) expect(menu.y + menu.height).toBeLessThanOrEqual(from.y);
      else expect(menu.y).toBeGreaterThanOrEqual(from.y + from.height);
      expect(menu.x).toBeGreaterThanOrEqual(0);
      expect(menu.x + menu.width).toBeCloseTo(from.x + from.width, 0);
      await page.keyboard.press("Escape");
    }
  });
}

test("every action stays within reach on a screen too short for the menu", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 200 });
  // A page that cannot scroll, which would bring the menu back with its button.
  await page.evaluate(() => document.body.replaceChildren(document.querySelector(".demo")));
  await more(page).press("Enter");
  for (const name of ["Send a reminder", "Delete the account"]) {
    await action(page, name).focus();
    await expect(action(page, name)).toBeInViewport({ ratio: 0.99 });
  }
});

test("long labels and reasons stay inside the menu and the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.evaluate(() => {
    const long = "nightly_backup_of_the_house_".repeat(3);
    document.querySelector("#more button").append(long, Object.assign(document.createElement("small"), { textContent: long }));
  });
  await more(page).click();
  const menu = await opened(page).boundingBox();
  expect(menu.x).toBeGreaterThanOrEqual(0);
  expect(menu.x + menu.width).toBeLessThanOrEqual(320);
  expect(await opened(page).evaluate((element) => element.scrollWidth - element.clientWidth)).toBeLessThanOrEqual(0);
});

test("the reason of an unavailable action does not make its row taller", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  const [first, second] = await page.locator(".demo tbody tr").all();
  await expect(first.locator("small")).toHaveCount(1);
  expect((await first.boundingBox()).height).toBeCloseTo((await second.boundingBox()).height, 0);
});

test("on a narrow screen, the button of a row stays inside it and leaves the name alone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const line = page.locator(".demo tbody tr").first();
  await line.locator("th a").evaluate((link) => (link.textContent = "Administration of the house and its outbuildings"));
  const [outer, name, button] = [await line.boundingBox(), await line.locator("th").boundingBox(), await row(page, "Administration").boundingBox()];
  expect(button.y).toBeGreaterThanOrEqual(outer.y);
  expect(button.y + button.height).toBeLessThanOrEqual(outer.y + outer.height);
  expect(button.x + button.width).toBeLessThanOrEqual(outer.x + outer.width);
  expect(name.x + name.width).toBeLessThanOrEqual(button.x);
});

for (const colorScheme of ["light", "dark"]) {
  test(`has no defect that axe can find once open, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    for (const button of [more(page), row(page, "Administration")]) {
      await button.click();
      const { violations } = await new AxeBuilder({ page }).include(".menu:popover-open").options({ rules: { "target-size": { enabled: true } } }).analyze();
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      await page.keyboard.press("Escape");
    }
  });
}

test.describe("the menu of languages", () => {
  const change = (page) => page.getByRole("button", { name: "Language: English" });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("opens on the current language, and Escape gives the focus back", async ({ page }) => {
      await change(page).press("Enter");
      await expect(page.getByRole("link", { name: "English" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(change(page)).toBeFocused();
    });
  });

  test("goes to the page in the language chosen, and closes", async ({ page }) => {
    await change(page).press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#example$/);
    await expect(opened(page)).toHaveCount(0);
  });

  test("sends the language to the server when the choice is a form", async ({ page }) => {
    await page.locator("#languages").evaluate((menu) => {
      menu.innerHTML = '<form><ul><li><button type="submit" name="language" value="fr" lang="fr">Français</button></li></ul></form>';
    });
    await change(page).click();
    await page.getByRole("button", { name: "Français" }).click();
    await expect(page).toHaveURL(/\?language=fr$/);
  });

  test("marks the current language, and lines up all the names", async ({ page }) => {
    await change(page).click();
    const [marks, edges] = await opened(page).locator("a").evaluateAll((links) => [
      links.map((link) => getComputedStyle(link, "::before").borderBottomStyle),
      links.map((link) => {
        const name = document.createRange();
        name.selectNodeContents(link);
        return name.getBoundingClientRect().left;
      }),
    ]);
    expect(marks).toEqual(["none", "solid", "none"]);
    expect(new Set(edges).size).toBe(1);
  });
});
