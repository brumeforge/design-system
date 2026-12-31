import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const FILES = readdirSync(join(ROOT, "templates"), { recursive: true }).filter((file) => file.endsWith(".html"));

test("every file of a template is in its page", () => {
  const pages = readdirSync(join(ROOT, "docs/templates")).map((file) => read(`docs/templates/${file}`)).join("\n");
  expect(FILES.filter((file) => !pages.includes(`\n${file.replace(".html", "")} | `))).toEqual([]);
});

test("no template uses an id twice", () => {
  const twice = FILES.flatMap((file) => {
    const ids = [...read(`templates/${file}`).matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    return ids.filter((id, index) => ids.indexOf(id) !== index).map((id) => `${file}: ${id}`);
  });
  expect(twice).toEqual([]);
});

const PUBLIC = ["blog/article.html", "blog/index.html", "sign-in/index.html", "site/index.html"];

test("every template has the head of its kind of page", () => {
  for (const file of FILES) {
    const [, head] = read(`templates/${file}`).match(/<head>([^]*?)<\/head>/);
    const values = (pattern) => [...head.matchAll(pattern)].map(([, value]) => value);
    for (const tag of [
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta name="color-scheme" content="light dark">',
      '<link rel="icon" href="/favicon.ico" sizes="48x48">',
      '<link rel="icon" href="/static/logo.svg" type="image/svg+xml" sizes="any">',
      '<link rel="apple-touch-icon" href="/static/apple-touch-icon.png">',
    ])
      expect(head, file).toContain(tag);
    expect(values(/<title>([^<]+)<\/title>/g), file).toHaveLength(1);

    const [canonical] = values(/rel="canonical" href="([^"]*)"/g);
    const [description] = values(/name="description" content="([^"]*)"/g);
    expect(Boolean(canonical && description), file).toBe(PUBLIC.includes(file));
    expect(values(/property="og:url" content="([^"]*)"/g), file).toEqual(canonical ? [canonical] : []);
    expect(values(/property="og:description" content="([^"]*)"/g), file).toEqual(description ? [description] : []);
  }
});

test("the structured data of a template says what its page shows", async ({ page }) => {
  await page.goto("/_site/templates/blog/article.html");
  const data = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(data.headline);
  await expect(page.locator(".byline").first()).toContainText(data.author.name);
  await expect(page.locator(".byline time").first()).toHaveAttribute("datetime", data.datePublished);
  await page.goto("/_site/templates/site/index.html");
  const [site] = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())["@graph"];
  await expect(page.locator(".page-header .brand")).toHaveText(site.name);
});

test("every class of a template belongs to Brume", () => {
  // Some classes are for the script: they have no look of their own.
  const known = new Set([..."brume/brume.css brume/brume.js".split(" ").map(read).join("").matchAll(/\.([a-z][\w-]*)/g)].map(([, name]) => name));
  const unknown = FILES.flatMap((file) =>
    [...read(`templates/${file}`).matchAll(/class="([^"]*)"/g)].flatMap(([, names]) => names.split(/\s+/)).filter((name) => !known.has(name)).map((name) => `${file}: ${name}`),
  );
  expect([...new Set(unknown)]).toEqual([]);
});

for (const file of FILES) {
  test.describe(file, () => {
    test("sends what has no button, and writes the hours of its language", async ({ page }) => {
      const wrong = await page.evaluate((source) => {
        const { body } = new DOMParser().parseFromString(source, "text/html");
        // An action that opens nothing and sends nothing. A passkey needs a script of the application.
        const dead = [...body.querySelectorAll(":is(.actions, .menu) button[type=button]")].filter(
          (button) => !["popovertarget", "command", "data-copy", "data-download", "data-viewer-step"].some((name) => button.hasAttribute(name)) && !button.matches("[aria-disabled]") && !button.closest(".file, template") && !button.textContent.includes("passkey"),
        );
        const silent = [...body.querySelectorAll("form")].filter((form) => {
          const buttons = [...form.elements].filter((control) => control.type === "submit");
          return buttons.length && buttons.every((button) => button.closest(".no-script, noscript")) && !form.matches(":has([data-submit]), [data-submit]:has(.filter, .period, .drawer)");
        });
        return [...dead.map((button) => button.textContent.trim()), ...silent.map((form) => form.outerHTML.slice(0, 80)), ...(body.textContent.match(/\b(1[3-9]|2[0-4]):\d\d\b(?! UTC)/g) ?? [])];
      }, read(`templates/${file}`));
      expect(wrong).toEqual([]);
      // The site has no server: a form that posts would leave for an error page.
      expect(await (await page.request.get(`/_site/templates/${file}`)).text()).not.toContain('method="post"');
    });

    test("loads without an error, and all it asks for exists", async ({ page }) => {
      const wrong = [];
      page.on("console", (message) => message.type() === "error" && wrong.push(message.text()));
      page.on("pageerror", (error) => wrong.push(error.message));
      page.on("response", (response) => !response.ok() && wrong.push(response.url()));
      await page.goto(`/_site/templates/${file}`);
      // A link that leads nowhere is an anchor: the file has no application around it.
      const files = await page.locator("a[href$='.html']").evaluateAll((all) => [...new Set(all.map(({ href }) => href))]);
      for (const url of files) if (!(await page.request.get(url)).ok()) wrong.push(url);
      const icons = await page.locator("use").evaluateAll((all) => all.filter((use) => !use.closest("[hidden]") && use.checkVisibility() && !use.getBBox().width).map((use) => use.getAttribute("href")));
      expect([...wrong, ...icons]).toEqual([]);
    });

    test("never scrolls sideways, from a small phone to a desktop", async ({ page }) => {
      for (const width of [320, 390, 768, 1024, 1440]) {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/_site/templates/${file}`);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        expect(overflow, `${width} px`).toBeLessThanOrEqual(0);
      }
    });

    for (const colorScheme of ["light", "dark"]) {
      test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(`/_site/templates/${file}`);
        const { violations } = await new AxeBuilder({ page }).options({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] }).analyze();
        expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      });
    }
  });
}
