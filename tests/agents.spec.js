import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const SITE = "https://brumeforge.github.io/design-system/";
const RAW = "https://raw.githubusercontent.com/brumeforge/design-system/main/";
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const pages = (folder) => readdirSync(join(ROOT, "_site", folder)).filter((file) => file.endsWith(".html")).map((file) => posix.join(folder, file));
// The whole screens of the cards are examples, not pages.
const PAGES = ["index.html", ...["docs", "docs/components", "docs/templates"].flatMap(pages)].filter((path) => read(`_site/${path}`).includes('class="reading"') && read(`_site/${path}`).includes('id="site-search"'));
const outsideCode = (markdown) => markdown.replace(/^( *)```[^]*?^\1```$/gm, "").replace(/`[^`\n]*`/g, "");
const links = (markdown) => [...outsideCode(markdown).matchAll(/\]\(([^)\s]+)\)/g)].map(([, href]) => href);

test("serves the Markdown of every page next to it", () => {
  expect(PAGES.length).toBeGreaterThan(90);
  for (const page of PAGES) {
    const markdown = read(`_site/${page.replace(/html$/, "md")}`);
    expect(markdown, page).toMatch(/^# \S/);
    expect(read(`_site/${page}`), page).toContain(`<link rel="alternate" type="text/markdown" href="${posix.basename(page).replace(/html$/, "md")}">`);
    // What only the builder of the site understands is gone.
    expect(outsideCode(markdown), page).not.toMatch(/<!--|\{\{/);
    expect(markdown, page).not.toMatch(/^```(template|mail|\w+ \w)/m);
  }
});

test("gives in Markdown links that lead somewhere from anywhere", () => {
  const broken = PAGES.flatMap((page) =>
    links(read(`_site/${page.replace(/html$/, "md")}`))
      .filter((href) => {
        const [path, anchor] = href.split("#");
        if (path.startsWith(RAW)) return !existsSync(join(ROOT, path.slice(RAW.length)));
        if (path && !path.startsWith(SITE)) return !/^https:/.test(path);
        const target = join(ROOT, "_site", path ? path.slice(SITE.length) : page);
        // The anchors are those of the page: a title has none in Markdown.
        const html = target.replace(/md$/, "html");
        return !existsSync(target) || (anchor && !readFileSync(html, "utf8").includes(`id="${anchor}"`));
      })
      .map((href) => `${page}: ${href}`),
  );
  expect(broken).toEqual([]);
});

test("writes in Markdown the lists that a page shows in pictures", () => {
  const css = read("brume/brume.css");
  expect(read("_site/docs/colors.md")).toContain(`| \`--canvas\` | Ground of the page | \`${css.match(/--canvas: light-dark\((#\w+)/)[1]}\``);
  const icons = [...read("brume/icons.svg").matchAll(/<symbol id="([\w-]+)"/g)].map(([, name]) => name);
  expect(icons.filter((name) => !read("_site/docs/icons.md").includes(`\`${name}\``))).toEqual([]);
  expect(read("_site/docs/templates/mail.md")).toContain(`${RAW}templates/mail/message.html`);
});

test("lists every page in llms.txt, and holds them all in llms-full.txt", () => {
  const short = read("_site/llms.txt");
  const full = read("_site/llms-full.txt");
  expect(short).toMatch(/^# Brume\n\n> \S/);
  const listed = links(short).filter((href) => href.endsWith(".md"));
  expect([...listed].sort()).toEqual(PAGES.map((page) => SITE + page.replace(/html$/, "md")).sort());
  for (const page of PAGES) expect(full.includes(read(`_site/${page.replace(/html$/, "md")}`).trim()), page).toBe(true);
});

// The clipboard belongs to the machine: the page gets another one.
for (const [name, clipboard] of [
  ["copies the page", "{ writeText: async (text) => { window.copied = text; } }"],
  ["copies the page without a clipboard, and keeps its source hidden", "undefined"],
]) {
  test(name, async ({ page }) => {
    await page.addInitScript(`
      Object.defineProperty(navigator, "clipboard", { value: ${clipboard} });
      document.execCommand = () => { window.copied = getSelection().toString(); return true; };
    `);
    await page.goto("/_site/docs/components/btn.html");
    await page.getByRole("button", { name: "Copy page" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Copied" })).toHaveCount(1);
    expect((await page.evaluate(() => window.copied)).trim()).toBe(read("_site/docs/components/btn.md").trim());
    await expect(page.locator("#page-source")).toBeHidden();
  });
}

test("credits every media of the examples and of the templates", () => {
  const page = read("_site/docs/license.md");
  for (const folder of ["examples/media", "templates/blog"]) {
    const files = readdirSync(join(ROOT, folder)).filter((file) => /\.(webp|webm|mp3)$/.test(file));
    expect(files.length).toBeGreaterThan(3);
    expect(files.filter((file) => !page.includes(`\`${file}\``))).toEqual([]);
  }
});

const CARDS = readdirSync(join(ROOT, "docs/components")).filter((file) => file !== "README.md");
const KIT = readdirSync(join(ROOT, "brume/docs"));
const slug = (title) => title.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");

test("gives applications the guide and every card, with links that work offline", () => {
  expect(CARDS.filter((file) => !KIT.includes(file))).toEqual([]);
  const guide = read("brume/AGENTS.md");
  expect(CARDS.filter((file) => !guide.includes(`](docs/${file})`))).toEqual([]);
  const files = ["AGENTS.md", ...KIT.map((file) => `docs/${file}`)];
  const broken = files.flatMap((file) =>
    links(read(`brume/${file}`))
      .filter((href) => {
        if (/^https:/.test(href)) return false;
        const [path, anchor] = href.split("#");
        const target = path ? posix.join(posix.dirname(file), path) : file;
        if (!files.includes(target)) return true;
        const titles = [...outsideCode(read(`brume/${target}`)).matchAll(/^#+ (.*)$/gm)].map(([, title]) => slug(title));
        return Boolean(anchor) && !titles.includes(anchor);
      })
      .map((href) => `${file}: ${href}`),
  );
  expect(broken).toEqual([]);
  // The addresses of the examples are those of an application, and the guide gives every main color.
  expect(files.filter((file) => /(src|href|poster)="\.\.\//.test(read(`brume/${file}`)))).toEqual([]);
  const accents = [...read("brume/brume.css").matchAll(/\[data-accent="(\w+)"\]/g)].map(([, name]) => name);
  expect(accents.length).toBeGreaterThan(10);
  expect(accents.filter((name) => !guide.includes(`\`${name}\``))).toEqual([]);
});

test("keeps the example, the contract and the rules of a component together, and its variants within reach", () => {
  const others = KIT.filter((file) => !CARDS.includes(file));
  expect(others.length).toBeGreaterThan(10);
  const reached = new Set();
  for (const card of CARDS) {
    // A title, a rule or a line of an example: whatever is not a link reads the same in both.
    const lines = (text) => text.split("\n").filter((line) => line && !/\]\(|(src|href|poster)="|^```|^<!--|\{\{/.test(line));
    const source = read(`docs/components/${card}`);
    const page = read(`brume/docs/${card}`);
    const [, list = ""] = page.match(/^## More examples$([^]*?)^## /m) ?? [];
    const more = [...new Set(links(list).map((href) => href.split("#")[0]))];
    for (const file of more) reached.add(file);
    const whole = [page, ...more.map((file) => read(`brume/docs/${file}`))].join("\n").split("\n");
    expect(lines(source).filter((line) => !whole.includes(line)), card).toEqual([]);
    if (!more.length) continue;
    expect(page, card).toMatch(/^## Contract$/m);
    expect(page.indexOf("```html"), card).toBeLessThan(page.indexOf("## More examples"));
    const rules = (text) => [...text.matchAll(/^\| \*\*([A-Z]{3}-\d{2})\*\*/gm)].map(([, number]) => number);
    expect(rules(page), card).toEqual(rules(source));
  }
  expect([...reached].sort()).toEqual(others.sort());
});

test("gives each menu of the page layout in a file of its own", () => {
  for (const [file, body] of [["page.md", "page-top"], ["page-side.md", "page-side"], ["page-section.md", "page-top"]]) {
    const layouts = [...read(`brume/docs/${file}`).matchAll(/^<body class="([^"]+)"/gm)].map(([, name]) => name);
    expect(layouts, file).toEqual([body]);
  }
  expect(read("brume/docs/page-section.md")).toContain('class="page-section');
});

test("lists for agents the file of every whole screen", () => {
  const [, table] = read("brume/AGENTS.md").match(/^## Templates$([^]*?)^## /m);
  const listed = [...table.matchAll(/`([\w-]+\/[\w-]+\.html)`/g)].map(([, file]) => file);
  const files = readdirSync(join(ROOT, "templates"), { recursive: true }).filter((file) => file.endsWith(".html"));
  expect(listed.sort()).toEqual(files.sort());
});
