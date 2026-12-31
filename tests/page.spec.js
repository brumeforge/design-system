import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PHONE = { width: 320, height: 640 };
const WIDE = { width: 1100, height: 700 };

const nav = (page, name = "Main") => page.getByRole("navigation", { name });
const button = (page) => page.getByRole("button", { name: "Menu" });
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const layout of ["page-top", "page-side"]) {
  test.describe(layout, () => {
    test.beforeEach(({ page }) => page.goto(`/_site/docs/components/${layout}.html`));

    test.describe("on a phone, without JavaScript", () => {
      test.use({ viewport: PHONE, javaScriptEnabled: false });

      test("the keyboard opens the menu, enters it, and Escape gives the focus back", async ({ page }) => {
        await expect(nav(page)).toBeHidden();

        await button(page).press("Enter");
        await expect(nav(page)).toBeVisible();
        await page.keyboard.press("Tab");
        await expect(nav(page).getByRole("link").first()).toBeFocused();

        await page.keyboard.press("Escape");
        await expect(nav(page)).toBeHidden();
        await expect(button(page)).toBeFocused();
      });

      test("a press beside the menu closes it", async ({ page }) => {
        await button(page).click();
        await page.mouse.click(PHONE.width / 2, PHONE.height - 10);
        await expect(nav(page)).toBeHidden();
      });
    });

    test("the page stays still behind the opened menu, whose last entry stays within reach", async ({ page }) => {
      await page.setViewportSize({ width: 640, height: 240 });
      await page.evaluate(() => {
        for (let i = 0; i < 80; i++) document.querySelector("main").append(document.createElement("p"), "Line");
      });
      await button(page).click();
      await page.mouse.move(320, 150);
      await page.mouse.wheel(0, 2000);

      const account = page.getByRole("link", { name: "Camille Roussel" });
      await expect(account).toBeInViewport({ ratio: 1 });
      expect(await page.evaluate(() => scrollY)).toBe(0);
    });

    test("the focus never goes behind the opened menu", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await button(page).press("Enter");
      await page.getByRole("link", { name: "Camille Roussel" }).focus();
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement.closest("main"))).toBeNull();

      await page.keyboard.press("Escape");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });

    test("a page restored from the history comes back with its menu closed", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await button(page).click();
      await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));
      await expect(nav(page)).toBeHidden();
    });

    for (const press of ["click", "Enter"]) {
      test(`an entry that leads further down the page closes the menu and shows the place, ${press}`, async ({ page }) => {
        await page.setViewportSize(PHONE);
        await page.evaluate(() => {
          const place = document.createElement("section");
          place.id = "groups";
          place.style.marginTop = "2000px";
          place.innerHTML = '<h2>The groups</h2><a href="#family">Family</a>';
          document.querySelector("main").append(place);
        });
        const entry = nav(page).getByRole("link", { name: /^Groups/ });
        // Twice: the second time, the address does not change.
        for (let i = 0; i < 2; i++) {
          await page.evaluate(() => scrollTo(0, 0));
          await button(page).click();
          await (press === "click" ? entry.click() : entry.press(press));
          await expect(nav(page)).toBeHidden();
          await expect(page.getByRole("heading", { name: "The groups" })).toBeInViewport({ ratio: 1 });
          await page.keyboard.press("Tab");
          await expect(page.getByRole("link", { name: "Family" })).toBeFocused();
        }
      });
    }

    test("an entry that leads to another page leaves the menu open until that page comes", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await button(page).click();
      const entry = nav(page).getByRole("link", { name: /^Groups/ });
      await entry.evaluate((link) => {
        link.href = "nav.html#groups";
        addEventListener("click", (event) => event.preventDefault());
      });
      await entry.click();
      await expect(nav(page)).toBeVisible();
    });

    test("a long name stays inside the bar of a phone", async ({ page }) => {
      await page.setViewportSize(PHONE);
      const brand = page.getByRole("link", { name: "Harbor" });
      await brand.evaluate((link) => link.append(" access and identity management"));
      const box = await page.locator(".brand").boundingBox();
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height).toBeLessThanOrEqual((await page.locator(".page-header").boundingBox()).height);
    });

    test("the opened menu starts right under the bar and fits twice longer labels", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.evaluate(() => {
        for (const link of document.querySelectorAll(".nav a")) link.append(` ${link.textContent}`);
      });
      await button(page).click();
      const bar = await page.locator(".page-header").boundingBox();
      const menu = await page.locator(".page-menu").boundingBox();
      expect(menu).toMatchObject({ x: 0, y: bar.height, width: PHONE.width });
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });

    test("a wide screen always shows the menu, without the button", async ({ page }) => {
      await page.setViewportSize(WIDE);
      await expect(nav(page)).toBeVisible();
      await expect(page.getByRole("link", { name: "Camille Roussel" })).toBeVisible();
      await expect(button(page)).toBeHidden();
    });

    test("a menu left open while the screen widens leaves the page usable", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await button(page).click();
      await page.setViewportSize(WIDE);

      const header = await page.locator(".page-header").boundingBox();
      const menu = await page.locator(".page-menu").boundingBox();
      expect(menu.x).toBe(0);
      if (layout === "page-side") expect(menu.width).toBeLessThanOrEqual(header.width);
      else expect(menu.y).toBe(header.height);
      const title = await page.getByRole("main").locator(":scope > *").first().boundingBox();
      if (layout === "page-top") expect(title.y).toBeGreaterThanOrEqual(menu.y + menu.height);
      await page.keyboard.press("Escape");
      await expect(nav(page)).toBeVisible();
    });

    test("the skip link shows up first and leads past the menu", async ({ page }) => {
      const skip = page.getByRole("link", { name: "Skip to content" });
      await expect(skip).not.toHaveCSS("clip-path", "none");

      await page.keyboard.press("Tab");
      await expect(skip).toBeFocused();
      await expect(skip).toHaveCSS("clip-path", "none");

      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
      await expect(page.getByRole("main").getByRole("link").first()).toBeFocused();
    });

    test("the current page stands out in forced colours", async ({ page, browserName }) => {
      test.skip(browserName === "webkit", "WebKit has no forced colours");
      await page.emulateMedia({ forcedColors: "active" });
      // Compared with the system colour: next to its neighbours, a transparent background would pass for a mark.
      const selected = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("i"));
        probe.style.cssText = "forced-color-adjust: none; background: SelectedItem; color: SelectedItemText";
        const { backgroundColor, color } = getComputedStyle(probe);
        probe.remove();
        return { backgroundColor, color };
      });
      for (const viewport of [WIDE, PHONE]) {
        await page.setViewportSize(viewport);
        if (viewport === PHONE) await button(page).click();
        const current = nav(page).locator("[aria-current]");
        await expect(current).toHaveCSS("background-color", selected.backgroundColor);
        await expect(current).toHaveCSS("color", selected.color);
      }
    });

    for (const colorScheme of ["light", "dark"]) {
      for (const viewport of [WIDE, PHONE]) {
        test(`has no defect that axe can find, ${colorScheme}, ${viewport.width} px`, async ({ page }) => {
          await page.emulateMedia({ colorScheme });
          await page.setViewportSize(viewport);
          if (viewport === PHONE) await button(page).click();
          expect(await overflow(page)).toBeLessThanOrEqual(0);
          // The opened menu hides the content on purpose: these two rules, not part of WCAG, would ask for it.
          const content = { enabled: viewport !== PHONE };
          const { violations } = await new AxeBuilder({ page })
            .options({
              rules: { "target-size": { enabled: true }, "landmark-one-main": content, "page-has-heading-one": content },
            })
            .analyze();
          expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
        });
      }
    }
  });
}

test("the top bar marks the current page with a line, the other menus with a pill", async ({ page }) => {
  const mark = async (layout, viewport) => {
    await page.goto(`/_site/docs/components/${layout}.html`);
    await page.setViewportSize(viewport);
    if (viewport === PHONE) await button(page).click();
    return nav(page)
      .locator("[aria-current]")
      .evaluate((link) => ({
        line: getComputedStyle(link, "::after").content !== "none",
        pill: getComputedStyle(link).backgroundColor !== "rgba(0, 0, 0, 0)",
      }));
  };
  expect(await mark("page-top", WIDE)).toEqual({ line: true, pill: false });
  expect(await mark("page-top", PHONE)).toEqual({ line: false, pill: true });
  expect(await mark("page-side", WIDE)).toEqual({ line: false, pill: true });
  expect(await mark("page-side", PHONE)).toEqual({ line: false, pill: true });
});

for (const width of [761, 900, 1024]) {
  test(`five entries fit in the top bar, with the line on its edge, ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 600 });
    await page.goto("/_site/docs/components/page-top.html");
    await page.evaluate(() => {
      const last = document.querySelector(".nav li:last-child");
      for (const label of ["People", "Settings"]) {
        const entry = last.cloneNode(true);
        entry.querySelector("a").lastChild.data = label;
        last.after(entry);
      }
    });
    const bar = await page.locator(".page-header").boundingBox();
    expect(bar.height).toBe(57);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    const tops = await nav(page).getByRole("link").evaluateAll((all) => all.map((a) => a.getBoundingClientRect().top));
    expect(new Set(tops).size).toBe(1);
    const lineBottom = await nav(page).locator("[aria-current]").evaluate((link) => {
      const { bottom } = getComputedStyle(link, "::after");
      return link.offsetParent.getBoundingClientRect().bottom - Number.parseFloat(bottom);
    });
    expect(lineBottom).toBeCloseTo(bar.height, 0);
  });
}

const MESSAGE = '<div class="message message-warning"><div><p>The backup failed</p></div></div>';

// The room between one element and the next, in a page that holds this HTML.
async function gap(page, html, upper, lower) {
  await page.goto("/_site/docs/components/page-top.html");
  const main = page.locator("main");
  await main.evaluate((element, html) => (element.innerHTML = html), html);
  const [above, below] = [await main.locator(upper).boundingBox(), await main.locator(lower).boundingBox()];
  return Math.round(below.y - above.y - above.height);
}

test("a message of a page keeps its distance from what follows it", async ({ page }) => {
  expect(await gap(page, `${MESSAGE}<h1>Backups</h1>`, ".message", "h1")).toBe(16);
  expect(await gap(page, `<div role="status">${MESSAGE}</div><h1>Backups</h1>`, ".message", "h1")).toBe(16);
});

test("the room after a message does not add up with another", async ({ page }) => {
  const board = '<h2>Activity</h2><div class="board"><section><h3>Services</h3></section></div>';
  expect(await gap(page, MESSAGE + board, ".message", "h2")).toBe(28);
  expect(await gap(page, `<div class="form">${MESSAGE}<div class="fields">Name</div></div>`, ".message", ".fields")).toBe(20);
});

test("a message at the end of a page adds nothing to the bottom of it", async ({ page }) => {
  await gap(page, `<h1>Backups</h1>${MESSAGE}`, "h1", ".message");
  const [main, message] = [await page.locator("main").boundingBox(), await page.locator(".message").boundingBox()];
  await expect(page.locator("main")).toHaveCSS("padding-bottom", `${Math.round(main.y + main.height - message.y - message.height)}px`);
});

const FIGURES = '<div class="figures"><div><span>Backups</span><strong>412</strong><small>this month</small></div></div>';

test("the figures of a page keep their distance from what follows them", async ({ page }) => {
  expect(await gap(page, `${FIGURES}<p>Since Monday</p>`, ".figures", "p")).toBe(16);
  expect(await gap(page, `<div id="overview">${FIGURES}</div><p>Since Monday</p>`, ".figures", "p")).toBe(16);
  expect(await gap(page, `<div class="board"><section>${FIGURES}<p>Since Monday</p></section></div>`, ".figures", "p")).toBe(0);
});

const TABLE = '<div class="table"><table><tbody><tr><th scope="row">Photos</th></tr></tbody></table></div>';
const FILTERS = '<form class="filters"><div class="filters-search"><input class="input" type="search" aria-label="Search"></div></form>';

for (const [name, block, html] of [
  ["a table", ".table", TABLE],
  ["filters", ".filters", FILTERS],
  ["figures", ".figures", FIGURES],
]) {
  test(`the title of a part stands apart from what comes before, and close to ${name}`, async ({ page }) => {
    for (const part of [`<h2>Services</h2>${html}`, `<section><h2>Services</h2>${html}</section>`]) {
      expect(await gap(page, `<p>Since Monday</p>${part}`, "p", "h2")).toBe(28);
      expect(await gap(page, `<p>Since Monday</p>${part}`, "h2", block)).toBe(10);
    }
  });
}

test("a title keeps its place in a cell and in a window", async ({ page }) => {
  expect(await gap(page, `<div class="board"><section><h3>Services</h3>${TABLE}</section></div>`, "h3", ".table")).toBe(0);
  const window = `<dialog class="dialog" open><form><h2>Services</h2>${TABLE}</form></dialog>`;
  expect(await gap(page, window, "h2", ".table")).toBe(16);
});

test.describe("page-section", () => {
  const section = (page) => page.getByRole("navigation", { name: "Guide" });

  test.beforeEach(({ page }) => page.goto("/_site/docs/components/page-section.html"));

  test("on a wide screen, the pages of the section stay in sight on the left of the text", async ({ page }) => {
    await page.setViewportSize(WIDE);
    await expect(page.getByRole("button", { name: "Guide" })).toBeHidden();
    const [menu, main, header] = await Promise.all(
      [section(page), page.getByRole("main"), page.locator(".page-header")].map((part) => part.boundingBox()),
    );
    expect(menu.x + menu.width).toBeLessThanOrEqual(main.x);
    expect(menu.y).toBeGreaterThanOrEqual(header.y + header.height);
    expect(header.width).toBe(WIDE.width);

    await page.evaluate(() => {
      for (let i = 0; i < 80; i++) document.querySelector("main").append(document.createElement("p"), "Line");
      scrollTo(0, 900);
    });
    await expect(section(page).getByRole("link").first()).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("link", { name: "Tools" })).toBeInViewport({ ratio: 1 });
  });

  test("each menu marks its own entry: a line in the bar, a pill on the left", async ({ page }) => {
    await page.setViewportSize(WIDE);
    const line = (link) => link.evaluate((element) => getComputedStyle(element, "::after").borderBottomWidth);
    expect(await line(nav(page, "Sections").getByRole("link", { name: "Guide" }))).toBe("2px");
    const entry = section(page).getByRole("link", { name: "First loan" });
    expect(await entry.evaluate((element) => getComputedStyle(element, "::after").content)).toBe("none");
    await expect(entry).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  });

  test("a link to a place of the page shows it under the bar, not behind it", async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.evaluate(() => {
      const place = '<div class="tall"></div><h2 id="group">With others</h2><div class="tall"></div>';
      document.querySelector("main").insertAdjacentHTML("beforeend", place);
      for (const tall of document.querySelectorAll(".tall")) tall.style.height = "2000px";
    });
    await section(page).getByRole("link", { name: "Share a loan" }).click();
    const [title, header] = await Promise.all([page.locator("#group"), page.locator(".page-header")].map((part) => part.boundingBox()));
    expect(title.y).toBeGreaterThan(header.y + header.height);
    expect(title.y).toBeLessThan(WIDE.height / 2);
  });

  for (const colorScheme of ["light", "dark"]) {
    test(`the menu of the section stands apart from the page, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(WIDE);
      const light = (selector) =>
        page.locator(selector).evaluate((element) => {
          const [red, green, blue] = getComputedStyle(element).backgroundColor.match(/\d+/g).map(Number);
          return red + green + blue;
        });
      const [menu, ground] = await Promise.all([".page-section", "body"].map(light));
      expect(Math.abs(ground - menu)).toBeGreaterThan(10);
    });
  }

  test("the foot of a short page rests at the bottom, under the text", async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.evaluate(() => document.querySelector("main").insertAdjacentHTML("afterend", '<footer class="page-footer"><p>Foot</p></footer>'));
    const [main, footer] = await Promise.all([page.getByRole("main"), page.locator(".page-footer")].map((part) => part.boundingBox()));
    expect(footer.x).toBe(main.x);
    expect(footer.y + footer.height).toBe(WIDE.height);
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(WIDE.height);
  });

  test.describe("on a phone, without JavaScript", () => {
    test.use({ viewport: PHONE, javaScriptEnabled: false });

    test("a button named after the section opens its pages, and Escape gives the focus back", async ({ page }) => {
      const open = page.getByRole("button", { name: "Guide" });
      await expect(section(page)).toBeHidden();
      await open.press("Enter");
      await expect(section(page)).toBeVisible();
      await page.keyboard.press("Tab");
      await expect(section(page).getByRole("link").first()).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(section(page)).toBeHidden();
      await expect(open).toBeFocused();
    });
  });

  test("on a phone, an entry that leads further down the page closes the menu", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.getByRole("button", { name: "Guide" }).click();
    await section(page).getByRole("link", { name: "Share a loan" }).click();
    await expect(section(page)).toBeHidden();
  });

  for (const colorScheme of ["light", "dark"]) {
    for (const viewport of [WIDE, PHONE]) {
      test(`has no defect that axe can find, ${viewport.width} px, ${colorScheme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize(viewport);
        if (viewport === PHONE) await page.getByRole("button", { name: "Guide" }).click();
        // As above: the opened menu hides the content on purpose.
        const content = { enabled: viewport !== PHONE };
        const { violations } = await new AxeBuilder({ page })
          .options({
            rules: { "target-size": { enabled: true }, "landmark-one-main": content, "page-has-heading-one": content },
          })
          .analyze();
        expect(violations.map(({ id }) => id)).toEqual([]);
        expect(await overflow(page)).toBeLessThanOrEqual(0);
      });
    }
  }
});

test.describe("the menu in the main colour", () => {
  const CLOUDS = ["", "altocumulus", "altostratus", "cirrocumulus", "cirrostratus", "cirrus", "cumulonimbus", "cumulus", "lenticularis", "nimbostratus", "pileus", "stratocumulus", "stratus"];
  const header = (page) => page.locator(".page-header");
  const resolve = (page, value) =>
    page.evaluate((value) => {
      const probe = document.body.appendChild(document.createElement("i"));
      probe.style.color = value;
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    }, value);
  const token = (page, name) => resolve(page, `var(--${name})`);
  // The column on the left is a sky: deeper than the main colour by day, halfway to the page at night.
  const DAY = "color-mix(in oklab, var(--accent) 76%, black)";
  const NIGHT = "color-mix(in oklab, var(--accent) 45%, var(--canvas))";
  const VEILS = [...readFileSync(join(import.meta.dirname, "../brume/mist.svg"), "utf8").matchAll(/fill-opacity="([\d.]+)"/g)].map(([, part]) => Number(part));
  // Where the bands of mist overlap: the lightest ground, so the hardest one for white words.
  const misted = (sky) => VEILS.reduce((ground, part) => `color-mix(in srgb, white ${part * 100}%, ${ground})`, sky);
  // axe gives no opinion on a text above an image: the header gets one plain colour instead.
  const unreadable = async (page, ground) => {
    await header(page).evaluate((header, color) => (header.style.background = color), await resolve(page, ground));
    const { violations, incomplete } = await new AxeBuilder({ page }).include(".page-header").withRules("color-contrast").analyze();
    await header(page).evaluate((header) => header.removeAttribute("style"));
    return [...violations, ...incomplete].flatMap((v) => v.nodes.map((n) => n.target));
  };

  test.beforeEach(({ page }) => page.goto("/_site/docs/components/page-top.html"));

  for (const [layout, colorScheme, ground] of [
    ["page-top", "light", "var(--accent)"],
    ["page-top", "dark", "var(--accent)"],
    ["page-side", "light", DAY],
    ["page-side", "dark", NIGHT],
  ]) {
    test(`${layout} follows the logo, and its words hold on every colour, ${colorScheme}`, async ({ page }) => {
      await page.goto(`/_site/docs/components/${layout}.html`);
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(WIDE);
      for (const cloud of CLOUDS) {
        await page.evaluate((cloud) => (document.documentElement.dataset.accent = cloud), cloud);
        await expect(header(page)).toHaveCSS("background-color", await resolve(page, ground));
        await nav(page).getByRole("link", { name: "Groups" }).hover();
        expect(await unreadable(page, layout === "page-side" ? misted(ground) : ground), cloud).toEqual([]);
      }
    });
  }

  test("the mist lies at the bottom of the column, and nowhere else", async ({ page }) => {
    const image = () => header(page).evaluate((header) => getComputedStyle(header).backgroundImage);
    await page.setViewportSize(WIDE);
    expect(await image()).toBe("none");
    await page.goto("/_site/docs/components/page-side.html");
    const [, address] = (await image()).match(/^url\("(.+\/mist\.svg)"\)$/);
    expect((await page.request.get(address)).ok()).toBe(true);
    await page.setViewportSize(PHONE);
    expect(await image()).toBe("none");
    await page.setViewportSize(WIDE);
    await page.emulateMedia({ forcedColors: "active" });
    expect(await image()).toBe("none");
  });

  // One test for each theme: with twelve logos, both would not fit in the time of a test on a busy machine.
  for (const [colorScheme, sky] of [["light", DAY], ["dark", NIGHT]]) {
    test(`the small words beside the calendars hold on the mist, where a low screen puts them, ${colorScheme}`, async ({ page }) => {
      await page.goto("/_site/templates/calendar/index.html");
      await page.setViewportSize(WIDE);
      await page.emulateMedia({ colorScheme });
      for (const cloud of CLOUDS) {
        await page.evaluate((cloud) => (document.documentElement.dataset.accent = cloud), cloud);
        expect(await unreadable(page, misted(sky)), cloud).toEqual([]);
      }
    });
  }

  test("at night, the initials and the opened theme stand out from the mist", async ({ page }) => {
    await page.goto("/_site/docs/components/page-side.html");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.setViewportSize(WIDE);
    await page.getByRole("button", { name: "Theme" }).click();
    for (const part of [header(page).locator(".avatar"), header(page).locator(".theme > .btn")])
      await expect(part).toHaveCSS("background-color", await resolve(page, NIGHT));
  });

  for (const colorScheme of ["light", "dark"]) {
    test(`the line of the current page has the colour of the words of the bar, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(WIDE);
      for (const cloud of CLOUDS) {
        await page.evaluate((cloud) => (document.documentElement.dataset.accent = cloud), cloud);
        const line = await nav(page).locator("[aria-current]").evaluate((link) => getComputedStyle(link, "::after").borderBottomColor);
        expect(line, cloud).toBe(await token(page, "on-accent"));
      }
    });
  }

  for (const [layout, names] of [
    ["page-top", ["Harbor", "Applications", "Groups", "Log", "Theme", "Camille Roussel"]],
    ["page-side", ["Harbor", "People", "Groups", "Service status", "Settings", "Theme", "Camille Roussel"]],
  ]) {
    test(`the ring of the focus shows on the colour, ${layout}`, async ({ page }) => {
      await page.goto(`/_site/docs/components/${layout}.html`);
      await page.setViewportSize(WIDE);
      const ring = await token(page, "on-accent");
      await page.keyboard.press("Tab");
      for (const name of names) {
        await page.keyboard.press("Tab");
        const control = header(page).locator(":focus");
        await expect(control).toContainText(name);
        await expect(control).toHaveCSS("outline-color", ring);
      }
    });

    test(`the panel of the theme keeps the colours of the page, ${layout}`, async ({ page }) => {
      await page.goto(`/_site/docs/components/${layout}.html`);
      await page.setViewportSize(WIDE);
      await page.getByRole("button", { name: "Theme" }).click();
      const panel = page.locator("#theme");
      await expect(panel).toHaveCSS("background-color", await token(page, "ground"));
      await expect(panel.locator("label").first()).toHaveCSS("color", await token(page, "ink"));
    });
  }

  test("in forced colours, the line of the current entry shows on the bar", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.setViewportSize(WIDE);
    const line = await nav(page).locator("[aria-current]").evaluate((link) => getComputedStyle(link, "::after").borderBottomColor);
    await expect(header(page)).not.toHaveCSS("background-color", line);
  });

  for (const layout of ["page-top", "page-side"]) {
    test(`on a phone, the bar is coloured and the menu under it stays grey, ${layout}`, async ({ page }) => {
      await page.goto(`/_site/docs/components/${layout}.html`);
      await page.setViewportSize(PHONE);
      await button(page).click();
      await expect(header(page)).toHaveCSS("background-color", await token(page, "accent"));
      await expect(page.locator(".page-menu")).toHaveCSS("background-color", await token(page, "ground-muted"));
      await expect(nav(page).getByRole("link", { name: "Groups" })).toHaveCSS("color", await token(page, "ink-muted"));
      const { violations } = await new AxeBuilder({ page }).withRules("color-contrast").analyze();
      expect(violations).toEqual([]);
    });
  }

  for (const [colorScheme, pill, text, icon] of [
    ["light", "var(--ground)", "var(--ink)", "var(--link)"],
    ["dark", `color-mix(in oklab, ${NIGHT} 82%, white)`, "var(--on-accent)", "var(--on-accent)"],
  ]) {
    test(`on the left, the current page has a readable pill, under the pointer too, ${colorScheme}`, async ({ page }) => {
      await page.goto("/_site/docs/components/page-side.html");
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize(WIDE);
      const current = nav(page).locator("[aria-current]");
      // axe says nothing of a text that has exactly the colour of its ground.
      const keeps = async () => {
        await expect(current).toHaveCSS("background-color", await resolve(page, pill));
        await expect(current).toHaveCSS("color", await resolve(page, text));
        await expect(current.locator(".icon")).toHaveCSS("color", await resolve(page, icon));
      };
      await keeps();
      await current.hover();
      await keeps();
    });
  }

  test("a menu left open while the screen widens takes the colour of its column", async ({ page }) => {
    await page.goto("/_site/docs/components/page-side.html");
    await page.setViewportSize(PHONE);
    await button(page).click();
    await page.setViewportSize(WIDE);
    await expect(page.locator(".page-menu")).toHaveCSS("background-color", await resolve(page, DAY));
  });
});

for (const [card, name] of [["page-top", "Theme"], ["page-section", "Theme"], ["page-account", "Camille Roussel"]]) {
  test(`in the bar of ${card}, what "${name}" opens starts under the bar and ends with its button`, async ({ page }) => {
    await page.goto(`/_site/docs/components/${card}.html`);
    for (const width of [800, 1100, 2560]) {
      await page.setViewportSize({ width, height: 700 });
      const opener = page.getByRole("button", { name });
      await opener.click();
      const [bar, from, panel] = await Promise.all([page.locator(".page-header"), opener, page.locator(".page-menu > .menu, .theme > [popover]").filter({ visible: true })].map((part) => part.boundingBox()));
      expect(panel.y - (bar.y + bar.height), `${width} px`).toBeCloseTo(6, 0);
      expect(panel.x + panel.width, `${width} px`).toBeCloseTo(from.x + from.width, 0);
      await page.keyboard.press("Escape");
    }
  });
}
