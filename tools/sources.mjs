// The Markdown sources: what the site, the kit and the files for language models all read.
import { readdirSync, readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { Marked } from "marked";

export const ROOT = join(import.meta.dirname, "..");
export const REPOSITORY = "https://github.com/brumeforge/design-system";
export const SITE = "https://brumeforge.github.io/design-system";
export const INVENTORY = "docs/components/README.md";

export const read = (path) => readFileSync(join(ROOT, path), "utf8");
export const capital = (text) => text[0].toUpperCase() + text.slice(1);
export const names = (folder, extension) =>
  readdirSync(join(ROOT, folder)).filter((file) => file.endsWith(extension)).map((file) => file.slice(0, -extension.length));

export const CARDS = names("docs/components", ".md").filter((name) => name !== "README").map((name) => `docs/components/${name}.md`);

// The families of components and their cards, in the order of the inventory.
export const FAMILIES = Object.fromEntries(
  [...read(INVENTORY).matchAll(/^## (.*)\n([^#]*)/gm)].map(([, family, rows]) => [
    family,
    [...rows.matchAll(/^\| \[.*?\]\((.*?)\.md\)/gm)].map(([, name]) => `docs/components/${name}.md`),
  ]),
);

// Links and code marks out: these words go into attributes and lists.
export const plain = (markdown) => markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*]/g, "");
// The anchor of a title.
export const slug = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>|[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");

export const about = (source) => {
  const [title, lead] = read(source).split("\n\n");
  return { title: title.replace(/^# /, ""), lead: plain(lead) };
};
export const classesOf = (card) => {
  const row = read(INVENTORY).split("\n").find((line) => line.includes(`(${posix.basename(card)})`));
  return row.split("|")[2].match(/[\w-]+/g);
};
export const alsoCalled = (source) => read(source).split("\n\n")[2]?.match(/^<!-- Also called: (.*) -->$/)?.[1] ?? "";

// A source, with the facts that other files hold: the number of components, the credits kept next to the media.
const credits = (folder) => read(`${folder}/CREDITS.md`).replace(/^# .*\n\n/, "").trim();
export const content = (source) =>
  read(source)
    .replaceAll("{{count}}", CARDS.length)
    .replace(/\{\{credits (\S+)\}\}/g, (_, folder) => credits(folder));

// The Markdown of a page for a reader who has no site: `link` gives the address of a link, `block` replaces what only
// the site can draw, a list to generate or a code block of its own. Nothing else changes.
export function markdown(source, link, block = () => undefined) {
  return `${new Marked()
    .lexer(content(source))
    .map((token) => {
      const special = block(token);
      if (special !== undefined) return `${special}\n\n`;
      if (token.type === "code") return token.raw.replace(/^```html (demo|view|page \S+)$/m, "```html").replace(/(?:\.\.\/)+(?:examples\/media|templates\/blog|logos)\//g, "/media/");
      if (token.type === "html") return "";
      return token.raw.replace(/\]\(([^)\s]+)\)/g, (_, href) => `](${link(href)})`);
    })
    .join("")
    .replace(/\n{3,}/g, "\n\n")
    .trim()}\n`;
}
