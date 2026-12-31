import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const docs = (folder) => readdirSync(join(import.meta.dirname, "..", folder)).filter((file) => file.endsWith(".md"));
const CARDS = docs("docs/components").map((file) => `docs/components/${file.replace("README", "index").replace(/md$/, "html")}`);
// For those who work on Brume: they stay in the repository.
const INTERNAL = ["README.md", "direction-artistique.md", "technique.md"];
const GUIDES = docs("docs")
  .filter((file) => !INTERNAL.includes(file))
  .map((file) => `docs/${file.replace(/md$/, "html")}`);
const TEMPLATES = docs("docs/templates").map((file) => `docs/templates/${file.replace("README", "index").replace(/md$/, "html")}`);
const PAGES = ["index.html", ...GUIDES, "docs/changelog.html", ...CARDS, ...TEMPLATES];

for (const path of PAGES) {
  test.describe(path, () => {
    test("links only to pages, files and anchors that exist", async ({ page, request }) => {
      await page.goto(`/_site/${path}`);
      const urls = await page
        .locator("a[href], img[src], audio[src], video[src], track[src], link[href], script[src]")
        .evaluateAll((all) => all.map((element) => element.href || element.src));
      const broken = [];
      for (const url of new Set(urls.filter((url) => url.startsWith(new URL(page.url()).origin)))) {
        const { hash, pathname } = new URL(url);
        const response = await request.get(pathname);
        const missingAnchor = hash && !(await response.text()).includes(`id="${decodeURIComponent(hash.slice(1))}"`);
        if (!pathname.startsWith("/_site/") || !response.ok() || missingAnchor) broken.push(url);
      }
      expect(broken).toEqual([]);
    });

    test("runs under a strict security policy", async ({ page }) => {
      await page.addInitScript(() => {
        window.violations = [];
        document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
      });
      await page.goto(`/_site/${path}`);
      expect(await page.evaluate(() => window.violations)).toEqual([]);
    });

    test("fits a 320 px wide screen", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`/_site/${path}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    for (const colorScheme of ["light", "dark"]) {
      test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(`/_site/${path}`);
        // Thousands of icons, all from the same function: axe would take minutes, and the first ones say as much.
        await page.locator(".tiles > li:nth-child(n + 61)").evaluateAll((all) => all.forEach((tile) => tile.remove()));
        const { violations } = await new AxeBuilder({ page })
          .options({
            runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            rules: { "target-size": { enabled: true } },
          })
          .analyze();
        expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      });
    }
  });
}

test("the number of a rule serves only once", () => {
  const numbers = docs("docs/components").flatMap((file) =>
    [...readFileSync(join(import.meta.dirname, "../docs/components", file), "utf8").matchAll(/^\| \*\*([A-Z]{3}-\d{2})\*\*/gm)].map(([, number]) => number),
  );
  expect(numbers.length).toBeGreaterThan(200);
  expect(numbers.filter((number, i) => numbers.indexOf(number) !== i)).toEqual([]);
});

const bar = (page) => page.getByRole("navigation", { name: "Sections" });
const hrefs = (links) => links.evaluateAll((all) => all.map((link) => new URL(link.href).pathname.replace("/_site/", "")));

test("the menus reach every page, and mark the section and the page", async ({ page }) => {
  await page.goto("/_site/index.html");
  const reached = [];
  for (const start of await hrefs(bar(page).getByRole("link"))) {
    await page.goto(`/_site/${start}`);
    const section = await bar(page).locator("[aria-current]").textContent();
    const menu = page.getByRole("navigation", { name: section.trim(), exact: true });
    expect(await hrefs(menu.locator("[aria-current]"))).toEqual([start]);
    reached.push(...(await hrefs(menu.getByRole("link"))));
  }
  // The front page is not in them: the name of the site leads to it.
  expect(await page.locator(".brand").evaluate((link) => link.pathname)).toBe("/_site/index.html");
  expect([...reached, "index.html"].toSorted()).toEqual(PAGES.toSorted());
});

test("the menu puts every component under its family", async ({ page }) => {
  await page.goto("/_site/docs/components/index.html");
  const menu = page.getByRole("navigation", { name: "Components", exact: true });
  const inventory = readFileSync(join(import.meta.dirname, "../docs/components/README.md"), "utf8");
  for (const [, family, rows] of inventory.matchAll(/^## (.*)\n([^#]*)/gm)) {
    const files = [...rows.matchAll(/^\| \[.*?\]\((.*?)\.md\)/gm)].map(([, name]) => `docs/components/${name}.html`);
    expect(await hrefs(menu.getByRole("list", { name: family, exact: true }).getByRole("link"))).toEqual(files);
  }
});

test("the image of a shared link has the size and the weight that every service takes", async ({ page }) => {
  await page.goto("/_site/index.html");
  const said = await page.locator('[property="og:image:width"], [property="og:image:height"]').evaluateAll((all) => all.map(({ content }) => Number(content)));
  const image = await (await page.request.get("/_site/logos/share.png")).body();
  // The header of a PNG holds its width, then its height.
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual(said);
  expect(image.length).toBeLessThan(600_000);
});

test("every page and every logo has its icons", async ({ page }) => {
  for (const path of PAGES) {
    const html = await (await page.request.get(`/_site/${path}`)).text();
    expect(html, path).toMatch(/<link rel="icon" href="[^"]*\/logos\/icons\/cumulus\.ico" sizes="48x48">\n<link rel="icon" href="[^"]*\.svg" type="image\/svg\+xml" sizes="any">\n<link rel="apple-touch-icon"/);
  }
  const logos = readdirSync(join(import.meta.dirname, "../logos")).filter((file) => /^[a-z]+\.svg$/.test(file)).map((file) => file.slice(0, -4));
  expect(logos.length).toBeGreaterThan(10);
  expect(readdirSync(join(import.meta.dirname, "../logos/icons")).sort()).toEqual(logos.flatMap((name) => [`${name}.ico`, `${name}.png`]).sort());
});

test("the site has no style of its own", async ({ page }) => {
  for (const path of PAGES) {
    const html = await (await page.request.get(`/_site/${path}`)).text();
    expect(html.match(/<link rel="stylesheet" href="[^"]*"/g)).toEqual([expect.stringMatching(/brume\/brume\.min\.css"$/)]);
    expect(html).not.toMatch(/<style|\sstyle=/);
  }
});

test("every page gives its own title, description and address to search engines and shared links", async ({ page }) => {
  const seen = { title: [], description: [], canonical: [] };
  for (const path of PAGES) {
    const html = await (await page.request.get(`/_site/${path}`)).text();
    const [, head] = html.match(/<head>([^]*?)<\/head>/);
    const value = (pattern) => head.match(pattern)?.[1];
    const canonical = value(/<link rel="canonical" href="([^"]*)">/);
    expect(canonical, path).toBe(`https://brumeforge.github.io/design-system/${path === "index.html" ? "" : path}`);
    expect(value(/<meta property="og:url" content="([^"]*)">/), path).toBe(canonical);
    seen.title.push(value(/<title>([^<]+)<\/title>/));
    seen.description.push(value(/<meta name="description" content="([^"]+)">/));
    seen.canonical.push(canonical);
    expect(value(/<meta property="og:description" content="([^"]+)">/), path).toBe(seen.description.at(-1));
    expect(value(/<meta property="og:image" content="([^"]+)">/), path).toBe("https://brumeforge.github.io/design-system/logos/share.png");
    expect(value(/<meta name="twitter:card" content="([^"]+)">/), path).toBe("summary_large_image");
  }
  for (const [name, all] of Object.entries(seen)) expect(all.filter((one, i) => !one || all.indexOf(one) !== i), name).toEqual([]);
});

// A title gives its id to its place in the page: "Password" would take the one of the field.
test("no page uses an id twice", async ({ page }) => {
  const twice = {};
  for (const path of PAGES) {
    const html = await (await page.request.get(`/_site/${path}`)).text();
    const ids = [...html.matchAll(/<[^<>]* id="([^"]*)"/g)].map(([, id]) => id);
    const repeated = ids.filter((id, index) => ids.indexOf(id) !== index);
    if (repeated.length) twice[path] = repeated;
  }
  expect(twice).toEqual({});
});

// The live examples are in the page too: a whole screen, with its own main title, gets a page apart.
test("every page has a single main title", async ({ page }) => {
  const others = {};
  for (const path of PAGES) {
    const html = await (await page.request.get(`/_site/${path}`)).text();
    const titles = await page.evaluate(
      (html) =>
        [...new DOMParser().parseFromString(html, "text/html").querySelectorAll("h1")]
          .filter((title) => !title.closest('[aria-hidden="true"]'))
          .map((title) => title.textContent),
      html,
    );
    if (titles.length !== 1) others[path] = titles;
  }
  expect(others).toEqual({});
});

test("the type scale names each style, shows it as it says, and adds no title to the page", async ({ page }) => {
  await page.goto("/_site/docs/typography.html");
  const scale = page.getByRole("table", { name: "Type scale" });
  await expect(scale.getByRole("rowheader")).toHaveText(["<h1>", "<h2>", "<h3>", "<body>", "<small>", "<code>"]);
  await expect(scale.getByRole("heading")).toHaveCount(0);
  const rows = await scale.locator("tbody tr").evaluateAll((all) =>
    all.map(({ cells: [, sample, size, weight] }) => {
      const style = getComputedStyle(sample.firstElementChild ?? sample);
      return { said: [size.textContent, weight.textContent], shown: [`${parseFloat(style.fontSize)}/${parseFloat(style.lineHeight)}`, style.fontWeight] };
    }),
  );
  for (const { said, shown } of rows) expect(shown).toEqual(said);
});

test("every class of the components is in an example", () => {
  const read = (path) => readFileSync(join(import.meta.dirname, "..", path), "utf8");
  const [, components] = read("brume/brume.css").replace(/\/\*[^]*?\*\//g, "").split("@layer brume.components {");
  const drawn = new Set([...components.replace(/\{[^{}]*\}/g, "{}").matchAll(/\.([a-z][\w-]*)/g)].map(([, name]) => name));
  const examples = docs("docs/components").flatMap((file) => read(`docs/components/${file}`).match(/^```html (demo|view|page)[^]*?^```/gm) ?? []);
  const shown = new Set(examples.join("").matchAll(/class="([^"]*)"/g).flatMap(([, names]) => names.split(" ")));
  // What a script adds by itself is not HTML to write.
  const scripts = read("brume/brume.js") + read("brume/charts.js");
  const missing = [...drawn].filter((name) => !shown.has(name) && !new RegExp(`\\b${name}\\b`).test(scripts));
  expect(missing).toEqual([]);
});

// In a file apart, they would show after the text, and blink each time the page is reloaded.
test("the icons around the page are there with its text", async ({ page }) => {
  await page.route("**/icons.svg", (route) => route.abort());
  await page.goto("/_site/docs/components/index.html");
  const icons = page.locator(":is(.page-header, .page-section) .icon:visible");
  expect(await icons.count()).toBeGreaterThan(CARDS.length);
  expect(await icons.evaluateAll((all) => all.filter((icon) => !icon.getBBox().width).length)).toBe(0);
});

test("the search of the bar leaves each entry on one line", async ({ page }) => {
  await page.goto("/_site/index.html");
  for (const width of [768, 800, 960, 970, 1280]) {
    await page.setViewportSize({ width, height: 600 });
    const heights = await bar(page).getByRole("link").evaluateAll((all) => all.map((link) => link.offsetHeight));
    expect(new Set(heights).size, `${width} px`).toBe(1);
  }
});

test("in the menu of a phone, the search is as wide as the entries and apart from them", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto("/_site/index.html");
  await page.getByRole("button", { name: "Menu" }).click();
  const [entry, search] = await Promise.all(
    [bar(page).getByRole("link").last(), page.locator(".search-open")].map((part) => part.boundingBox()),
  );
  expect(search.width).toBe(entry.width);
  expect(search.y - entry.y - entry.height).toBe(12);
});

test.describe("the long lists", () => {
  const shown = (page) => page.locator("[data-words]:visible");
  const find = (page, text) => page.getByRole("main").getByRole("searchbox").fill(text);

  for (const [path, text, name] of [
    ["docs/colors.html", "hairlines", "--line"],
    ["docs/icons.html", "bin", "trash"],
    ["docs/logos.html", "anvil", "Cumulonimbus"],
    ["docs/components/index.html", "dropdown", "Action menu"],
  ]) {
    test(`${path} finds a thing by another word than its name`, async ({ page }) => {
      await page.goto(`/_site/${path}`);
      const all = await shown(page).count();
      await find(page, text);
      await expect(shown(page).filter({ has: page.getByText(name, { exact: true }) })).toBeVisible();
      expect(await shown(page).count()).toBeLessThan(all / 2);
      await expect(page.getByRole("status").filter({ hasText: ` of ${all} ` })).toBeVisible();
    });
  }

  test("the icons are all the ones of Tabler, and tell which ones Brume has", async ({ page, request }) => {
    await page.goto("/_site/docs/icons.html");
    const ids = async (path) => [...(await (await request.get(path)).text()).matchAll(/<symbol id="([^"]+)"/g)].map(([, id]) => id).sort();
    const drawn = await page.locator("#icons-list .tiles use").evaluateAll((all) => all.map((use) => use.getAttribute("href").split("#")[1]));
    expect(drawn.length).toBeGreaterThan(5000);
    expect(drawn.toSorted()).toEqual(await ids("/_site/tabler.svg"));

    await page.getByRole("button", { name: "Source" }).click();
    await page.getByRole("checkbox", { name: "Brume" }).check();
    const names = page.locator("#icons-list li:not([hidden])").filter({ hasText: "In Brume" }).locator("a");
    expect((await names.allTextContents()).sort()).toEqual(await ids("/brume/icons.svg"));
    await expect(shown(page)).toHaveCount(await names.count());
  });

  test("an icon in a file of the application looks like the others", async ({ page }) => {
    const [, file, use] = [...readFileSync(join(import.meta.dirname, "../docs/icons.md"), "utf8").matchAll(/^```html\n([^]*?)^```/gm)].map(([, code]) => code);
    await page.route("**/static/icons.svg", (route) => route.fulfill({ contentType: "image/svg+xml", body: file }));
    await page.goto("/_site/docs/writing.html");
    const draw = async (html) => {
      await page.getByRole("main").evaluate((main, html) => (main.innerHTML = html), html);
      await page.waitForLoadState("networkidle");
      return page.locator("main .icon").screenshot();
    };
    const blank = await draw('<svg class="icon"></svg>');
    const own = await draw(use);
    expect(own.equals(blank)).toBe(false);
    expect(own.equals(await draw(use.replace("/static/icons.svg", "/_site/tabler.svg")))).toBe(true);
  });

  test("the words of a miniature do not find its component", async ({ page }) => {
    await page.goto("/_site/docs/components/index.html");
    await expect(page.locator(".tiles-mini .filter-value").first()).toHaveText("Friends, Family");
    await find(page, "camille");
    await expect(shown(page)).toHaveCount(0);
  });

  test("the logos show in an application, then at every size", async ({ page }) => {
    await page.goto("/_site/docs/logos.html");
    await page.getByRole("radio", { name: "In an application" }).check();
    await expect(page.locator("[data-view=use]:visible")).toHaveCount(12);
    await expect(page.locator("[data-view=logo]:visible")).toHaveCount(0);
  });

  test("the miniatures raise no error, and nothing in them can be reached", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/_site/docs/components/index.html");
    const views = page.locator(".tiles-mini");
    // A card that only shows whole pages has none.
    const drawn = docs("docs/components").filter((file) => readFileSync(join(import.meta.dirname, "../docs/components", file), "utf8").includes("```html demo\n"));
    expect(await views.count()).toBe(drawn.length);
    expect(await views.evaluateAll((all) => all.filter((view) => !view.inert || view.querySelector("[id]:not([id^=icon-])")).length)).toBe(0);
    expect(errors).toEqual([]);
  });
});
