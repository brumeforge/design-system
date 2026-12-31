import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGE = "/examples/foundation.html";
const LIGHT = "rgb(250, 251, 252)";
const DARK = "rgb(11, 14, 20)";

const background = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const choose = (page, name) => page.getByRole("radio", { name }).check();
// Playwright keeps no page in memory: the event stands for the return to one.
const comeBack = (page) =>
  page.evaluate(() => dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));

test.describe("theme", () => {
  test("follows the system by default", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(PAGE);
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    expect(await background(page)).toBe(LIGHT);
    await page.emulateMedia({ colorScheme: "dark" });
    expect(await background(page)).toBe(DARK);
  });

  test("keeps a forced theme after a reload, until Auto is chosen again", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(PAGE);
    await choose(page, "Sombre");
    expect(await background(page)).toBe(DARK);

    await page.reload();
    await expect(page.getByRole("radio", { name: "Sombre" })).toBeChecked();
    expect(await background(page)).toBe(DARK);

    await choose(page, "Auto");
    expect(await background(page)).toBe(LIGHT);
    await page.reload();
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    expect(await background(page)).toBe(LIGHT);
  });

  test("applies the stored theme before the body is parsed", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("brume-theme", "dark");
      new MutationObserver((_, observer) => {
        if (!document.body) return;
        window.themeAtBody = document.documentElement.dataset.theme;
        observer.disconnect();
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto(PAGE);
    expect(await page.evaluate(() => window.themeAtBody)).toBe("dark");
  });

  test("follows the system when storage is blocked", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("denied", "SecurityError");
        },
      });
    });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(PAGE);
    expect(await background(page)).toBe(DARK);
    await choose(page, "Clair");
    expect(await background(page)).toBe(LIGHT);
    await comeBack(page);
    expect(await background(page)).toBe(LIGHT);
    expect(errors).toEqual([]);
  });

  test("ignores a stored value it does not know", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => localStorage.setItem("brume-theme", "sepia"));
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(PAGE);
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    expect(await background(page)).toBe(DARK);
    expect(errors).toEqual([]);
  });

  test("works on a switch that htmx brings later", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(PAGE);
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    await choose(page, "Sombre");

    await page.evaluate((url) => {
      const select = "[data-theme-switch]";
      document.querySelector(select).id = "replaced";
      return window.htmx.ajax("GET", url, { target: select, select, swap: "outerHTML" });
    }, PAGE);

    await expect(page.locator("#replaced")).toHaveCount(0);
    await expect(page.getByRole("radio", { name: "Sombre" })).toBeChecked();
    await choose(page, "Clair");
    expect(await background(page)).toBe(LIGHT);
  });

  test("applies the choice before the app hears of it", async ({ page }) => {
    await page.goto(PAGE);
    await page.locator("header").evaluate((header) =>
      header.addEventListener("change", () => (window.heard = document.documentElement.dataset.theme)),
    );
    await choose(page, "Sombre");
    expect(await page.evaluate(() => window.heard)).toBe("dark");
  });

  test("shows the theme in use after a return with the Back button", async ({ page }) => {
    await page.goto(PAGE);
    await page.goto("/_site/docs/components/segmented.html");
    await page.getByRole("button", { name: "Theme" }).click();
    await choose(page, "Dark");
    await page.goBack();
    expect(await background(page)).toBe(DARK);
    await expect(page.getByRole("radio", { name: "Sombre" })).toBeChecked();
  });

  test("a page kept in memory takes the theme chosen on another page", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto(PAGE);
    await page.evaluate(() => localStorage.setItem("brume-theme", "dark"));
    await comeBack(page);
    expect(await background(page)).toBe(DARK);
    await expect(page.getByRole("radio", { name: "Sombre" })).toBeChecked();

    await page.evaluate(() => localStorage.removeItem("brume-theme"));
    await comeBack(page);
    expect(await background(page)).toBe(LIGHT);
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
  });

  test("changes at once in the other tabs", async ({ page, context }) => {
    const other = await context.newPage();
    for (const tab of [page, other]) {
      await tab.emulateMedia({ colorScheme: "light" });
      await tab.goto(PAGE);
    }

    await choose(page, "Sombre");
    await expect(other.getByRole("radio", { name: "Sombre" })).toBeChecked();
    expect(await background(other)).toBe(DARK);

    await choose(other, "Auto");
    await expect(page.getByRole("radio", { name: "Auto" })).toBeChecked();
    expect(await background(page)).toBe(LIGHT);
  });

  test("keeps two switches of a page in agreement", async ({ page }) => {
    await page.goto(PAGE);
    await page.locator("[data-theme-switch]").evaluate((first) => {
      const second = first.cloneNode(true);
      for (const radio of second.querySelectorAll("input")) radio.name = "theme-2";
      first.after(second);
      second.dispatchEvent(new CustomEvent("htmx:after:swap", { bubbles: true }));
    });
    const [first, second] = await page.locator("[data-theme-switch]").all();

    await first.getByRole("radio", { name: "Sombre" }).check();
    await expect(second.getByRole("radio", { name: "Sombre" })).toBeChecked();

    await second.getByRole("radio", { name: "Clair" }).check();
    await expect(first.getByRole("radio", { name: "Clair" })).toBeChecked();
    expect(await background(page)).toBe(LIGHT);
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false, colorScheme: "dark" });

    test("follows the system and hides the switch", async ({ page }) => {
      await page.goto(PAGE);
      await expect(page.locator("body")).toHaveCSS("background-color", DARK);
      await expect(page.getByRole("radio", { name: "Auto" })).toBeHidden();
    });
  });
});

test("loads its fonts and files under a strict policy", async ({ page }) => {
  await page.addInitScript(() => {
    window.violations = [];
    document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
  });
  await page.goto(PAGE);
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family.replaceAll('"', ""));
  });
  expect(new Set(loaded)).toEqual(new Set(["Geist", "JetBrains Mono"]));
  expect(await page.evaluate(() => window.violations)).toEqual([]);
});

test("draws every icon", async ({ page }) => {
  await page.goto(PAGE);
  const undrawn = [];
  // Pixels, not getBBox(): WebKit reports an empty box for a flat shape such as `minus`.
  for (const icon of await page.locator("#icons .icon").all()) {
    const drawn = await icon.screenshot();
    const href = await icon.locator("use").evaluate((use) => {
      use.remove();
      return use.getAttribute("href");
    });
    if (drawn.equals(await icon.screenshot())) undrawn.push(href);
  }
  expect(undrawn).toEqual([]);
});

test("shows every colour and every icon of the kit", async ({ page, request }) => {
  await page.goto(PAGE);
  const css = await (await request.get("/brume/brume.css")).text();
  const tokens = css.slice(0, css.indexOf("@layer brume.base {"));
  // An accent gives some of them another value.
  const colors = [...new Set([...tokens.matchAll(/^ {4}--([a-z-]+): light-dark\(/gm)].map((m) => m[1]))];
  expect(await page.locator("[data-color]").evaluateAll((all) => all.map((e) => e.dataset.color))).toEqual(colors);

  const sprite = await (await request.get("/brume/icons.svg")).text();
  const icons = [...sprite.matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1]);
  expect(await page.locator("#icons code").allTextContents()).toEqual(icons);
});

// Minimum contrast of WCAG 2.2 AA: 4.5 for text, 3 for the outline of a control and for charts.
const SURFACES = ["canvas", "ground", "ground-muted"];
const PAIRS = [
  ...["ink", "ink-muted", "link", "visited", "code-value", "danger"].flatMap((text) => SURFACES.map((s) => [text, s, 4.5])),
  ...["ink", "ink-muted", "link"].map((text) => [text, "selection", 4.5]),
  ["ink", "line", 4.5],
  ["ink", "pill", 4.5],
  ["link", "pill", 4.5],
  ["on-accent", "accent", 4.5],
  ["on-accent", "danger-solid", 4.5],
  ["info", "info-bg", 4.5],
  ["success", "success-bg", 4.5],
  ["warning", "warning-bg", 4.5],
  ["danger", "danger-bg", 4.5],
  ...SURFACES.map((s) => ["control", s, 3]),
  ...["chart", "chart-fail", "chart-warning", "chart-second", "chart-third", "chart-fourth"].map((c) => [c, "ground", 3]),
];

for (const colorScheme of ["light", "dark"]) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    test("keeps readable colour pairs", async ({ page }) => {
      await page.goto(PAGE);
      const tooWeak = await page.evaluate((pairs) => {
        const probe = document.body.appendChild(document.createElement("i"));
        const luminance = (token) => {
          probe.style.color = `var(--${token})`;
          const [r, g, b] = getComputedStyle(probe)
            .color.match(/\d+/g)
            .map((v) => v / 255)
            .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        return pairs
          .map(([a, b, minimum]) => {
            const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
            return { a, b, minimum, ratio: (high + 0.05) / (low + 0.05) };
          })
          .filter(({ ratio, minimum }) => ratio < minimum);
      }, PAIRS);
      expect(tooWeak).toEqual([]);
    });

    test("has no accessibility defect that axe can find", async ({ page }) => {
      await page.goto(PAGE);
      const { violations } = await new AxeBuilder({ page })
        .options({
          runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          rules: { "target-size": { enabled: true } },
        })
        .analyze();
      expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
    });
  });
}

test("fits a 320 px wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(PAGE);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("lets the app override a colour without !important", async ({ page }) => {
  await page.goto(PAGE);
  await page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(":root { --accent: rgb(1, 2, 3) }");
    document.adoptedStyleSheets = [sheet];
  });
  const accent = page.locator('[data-color="accent"] .swatch');
  await expect(accent).toHaveCSS("background-color", "rgb(1, 2, 3)");
});

const PHONE = { width: 320, height: 640 };
const WIDE = { width: 1100, height: 700 };
const OPENERS = {
  "the menu of a phone": ["page-top.html", PHONE, ".page-header > .btn"],
  "a filter": ["filters.html", WIDE, ".filter > [popovertarget='people-group']"],
  "the period": ["period.html", WIDE, ".period > [popovertarget='spending-period']"],
  "the switch of the theme": ["page-top.html", WIDE, ".theme > .btn"],
};

for (const [name, [card, viewport, selector]] of Object.entries(OPENERS)) {
  test.describe(`a press on the text or the icon that opens ${name}`, () => {
    // Without a script, except for the theme, which needs one to show.
    test.use({ viewport, javaScriptEnabled: selector.startsWith(".theme") });

    test("lets Tab enter what it opened", async ({ page }) => {
      await page.goto(`/_site/docs/components/${card}`);
      const button = page.locator(selector);
      const positions = await button.evaluate((element) => {
        const outer = element.getBoundingClientRect();
        const range = document.createRange();
        const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
        const parts = [...element.querySelectorAll("svg")].map((icon) => icon.getBoundingClientRect());
        while (texts.nextNode()) {
          range.selectNodeContents(texts.currentNode);
          if (texts.currentNode.data.trim()) parts.push(range.getBoundingClientRect());
        }
        // An icon that is not shown has an empty box.
        return parts
          .filter(({ width }) => width > 0)
          .map(({ x, y, width, height }) => ({ x: x + width / 2 - outer.x, y: y + height / 2 - outer.y }));
      });
      expect(positions.length).toBeGreaterThan(0);

      for (const position of positions) {
        await button.click({ position });
        await page.keyboard.press("Tab");
        await expect(page.locator(`${selector} ~ :popover-open :focus`)).toBeVisible();
        await page.keyboard.press("Escape");
      }
    });
  });
}
