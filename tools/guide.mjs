// Writes what an agent finds in the kit, offline and for the version that the application has: a guide and the cards.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { Marked } from "marked";
import { about, alsoCalled, CARDS, classesOf, content, FAMILIES, markdown, names, plain, read, ROOT, SITE, slug } from "./sources.mjs";

const KIT = join(ROOT, "brume");
const DOCS = join(KIT, "docs");

// Past the first size, in characters, a card leaves its variants to other files. A section under the second one stays:
// it costs less to read than to open.
const LONG = 8000;
const SHORT = 1500;

// What comes before the first title, then each title with its text.
function sections(text) {
  const all = [{ raw: "" }];
  for (const token of new Marked().lexer(text)) {
    if (token.type === "heading" && token.depth === 2) all.push({ title: token.text, raw: "" });
    all.at(-1).raw += token.raw;
  }
  return all;
}

// The titles that leave a card, and their file: the examples between the first one and the contract. A whole screen has
// a file of its own, named after it.
function moved(card) {
  const text = content(card);
  if (text.length < LONG) return new Map();
  const all = sections(text);
  const contract = all.findIndex(({ title }) => title === "Contract");
  return new Map(
    all
      .slice(2, contract)
      .filter(({ raw }) => raw.length > SHORT && raw.includes("```html"))
      .map(({ title, raw }) => [title, `${raw.match(/^```html page (\S+)/m)?.[1] ?? `${posix.basename(card, ".md")}-variants`}.md`]),
  );
}

const MOVED = new Map(CARDS.map((card) => [card, moved(card)]));

// A card is in the folder; any other page is on the site.
const linkFrom = (card) => (href) => {
  if (/^https?:/.test(href)) return href;
  const [path, anchor] = href.split("#");
  const target = path ? posix.join("docs/components", path) : card;
  const hash = anchor ? `#${anchor}` : "";
  if (!CARDS.includes(target)) return `${SITE}/${target.replace(/README\.md$/, "index.md")}${hash}`;
  const [, file = posix.basename(target)] = [...MOVED.get(target)].find(([title]) => slug(title) === anchor) ?? [];
  return file + hash;
};

// The variants of a section start with their name in bold.
const inside = (raw) => [...raw.replace(/^```[^]*?^```$/gm, "").matchAll(/^\*\*(.+?)\*\*/gm)].map(([, name]) => plain(name).replace(/\.$/, ""));

function writeCard(card) {
  const name = posix.basename(card);
  const files = MOVED.get(card);
  const write = (file, text) => writeFileSync(join(DOCS, file), `${text.replaceAll(`](${file}#`, "](#").trim()}\n`);
  const all = sections(markdown(card, linkFrom(card)));
  if (!files.size) return write(name, all.map(({ raw }) => raw).join(""));

  const list = all
    .filter(({ title }) => files.has(title))
    .map(({ title, raw }) => `- [${title}](${files.get(title)}#${slug(title)})${inside(raw).length ? `: ${inside(raw).join("; ")}` : ""}`);
  const more = `## More examples\n\nIn other files. Open one only if you need what it shows:\n\n${list.join("\n")}\n\n`;
  const stays = all.filter(({ title }) => !files.has(title)).map(({ title, raw }) => (title === "Contract" ? more : "") + raw);
  write(name, stays.join(""));

  for (const file of new Set(files.values())) {
    const parts = all.filter(({ title }) => files.get(title) === file);
    const { title } = about(card);
    write(file, `# ${title}: ${parts.length > 1 ? "more examples" : parts[0].title.toLowerCase()}\n\nThe contract and the rules are in [${title}](${name}): read it first.\n\n${parts.map(({ raw }) => raw).join("")}`);
  }
}

const accents = [...new Set([...read("brume/brume.css").matchAll(/\[data-accent="(\w+)"\]/g)].map(([, name]) => `\`${name}\``))].join(", ");

rmSync(DOCS, { recursive: true, force: true });
mkdirSync(DOCS);
CARDS.forEach(writeCard);

const row = (card) => {
  const { title, lead } = about(card);
  // The script writes this one: it never goes in the HTML.
  const name = card.endsWith("/tooltip.md") ? "—" : `\`${classesOf(card)[0]}\``;
  return `| ${lead} | [${title}](docs/${posix.basename(card)}) | ${name} | ${alsoCalled(card)} |`;
};
const families = Object.entries(FAMILIES).map(
  ([family, cards]) => `### ${family}\n\n| Need | Component | Class | Other words |\n|---|---|---|---|\n${cards.map(row).join("\n")}\n`,
);

// The whole screens, by the page that presents them.
const templates = names("docs/templates", ".md")
  .map((name) => `docs/templates/${name}.md`)
  .flatMap((page) => {
    const files = read(page).match(/^```template\n([^]*?)\n```$/m)?.[1].split("\n").map((line) => `\`${line.split(" | ")[0]}.html\``);
    return files ? [`| ${about(page).lead} | [${about(page).title}](${SITE}/${page}) | ${files.join(", ")} |`] : [];
  });

writeFileSync(
  join(KIT, "AGENTS.md"),
  `# Brume, guide for agents

For an application whose interface uses Brume, a design system in plain HTML and CSS. This folder is a copy, and \`VERSION\` tells which one: never edit it. An update replaces it whole.

## Write a page

1. Find the component in the tables below, from the need.
2. Read its page in \`docs/\`. It gives the HTML, its contract and its rules.
3. Copy the HTML as it is. Change the texts, the addresses, the \`id\`s and the \`name\`s.
4. Online, start a whole screen from a [template](#templates).
5. Check the HTML that the application sends, with the \`check.py\` of this folder, \`python3 static/brume/check.py page.html\`, and correct what it reports. [More about it](${SITE}/docs/check-html.md).

A page holds the simplest example, the contract and the rules. When a component has many variants, they are in other files: its page names them, open one only for what you need.

To recall what a component requires without reading its page again, look for its class in \`check.py\`: the table \`CHECKS\`, at the top, has one line for each requirement that a program can verify. \`grep '\\.facts' static/brume/check.py\` gives those of the fact list. It does not replace the page, which has the HTML and the rules that need a judgment.

A page starts like this:

\`\`\`html
<!DOCTYPE html>
<html lang="en" data-accent="cumulus">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Devices | Harbor</title>
  <link rel="stylesheet" href="/static/brume/brume.min.css">
  <script src="/static/brume/brume.min.js"></script>
</head>
\`\`\`

The script has no \`defer\`. \`data-accent\` is the main color, the one of the logo: ${accents}. Without a match, see [theming](${SITE}/docs/theming.md). Before going live, complete the head: description, icons, sharing. See [head tags](${SITE}/docs/head.md).

\`/static/brume/\` stands for the function of your framework that gives the address of a static file: use it for the stylesheet, the scripts and every icon, such as \`{% static 'brume/icons.svg' %}#search\` in Django. The address then changes with the content, and no browser keeps an old file: see [production](${SITE}/docs/production.md).

The body follows the [page layout](docs/page.md). What goes in \`<main>\`, in this order, after the empty area of the [notifications](docs/notification.md) if the app has some:

| Screen | Order in \`<main>\` | Pages to read |
|---|---|---|
| List | \`page-head\` with the title and the main action, \`filters\`, \`results\`, \`table\`, then a \`dialog\` if an action needs one | [Page layout](docs/page.md), [filters](docs/filters.md), [table](docs/table.md), [menu](docs/menu.md), [dialog](docs/dialog.md), [badge](docs/badge.md) |
| One record | \`back\`, \`page-head\` with the name and its actions, \`facts\`, then the related lists. When the facts are only looked up, they go in the side column of a \`split\` | [Back link](docs/back.md), [facts](docs/facts.md), [side column](docs/split.md), [rows](docs/rows.md), [timeline](docs/timeline.md) |
| Form | \`page-head\` with the title, then \`form\`: \`errors\` first when it was refused, the fields, \`actions\` | [Form](docs/form.md), [field](docs/field.md), [checkbox and radio](docs/check.md), [error summary](docs/errors.md) |
| Settings | \`page-head\`, then a \`form-section\` for each subject | [Form](docs/form.md), [switch](docs/switch.md), [split layout](docs/split.md) |
| Dashboard | \`page-head\`, \`figures\`, then the \`board\` | [Dashboard](docs/board.md), [key figures](docs/figures.md), [chart](docs/chart.md) |

## Rules

- Use the classes of these pages only. Never invent one, never guess a variant: if a page does not show it, it does not exist.
- No \`style\` attribute, no inline script, no \`<style>\`: pages run under a strict security policy.
- No margin, color or size of your own around components: \`form\`, \`actions\`, \`page-head\` and the others place what they hold.
- In the application's own CSS, colors come from the tokens, \`var(--ink)\`, \`var(--line)\`…, never from a value. That CSS always wins over Brume, without \`!important\`.
- A state is an attribute, not a class: \`aria-current\`, \`aria-invalid\`, \`aria-busy\`. An unavailable button has \`aria-disabled="true"\` and its reason next to it: with \`disabled\`, the keyboard would skip it.
- Buttons, links and fields are the native elements. A link goes somewhere, a button does something.
- One \`btn-primary\` in a page, first in its \`actions\`. A dialog and a filter panel have their own. In a dialog, it comes last.
- What cannot be undone is confirmed in a [dialog](docs/dialog.md) that asks to type the name. In a list, do not write one dialog for each row: the action loads the dialog of its row with htmx, or leads to a page with the same form.
- After a refused form, the \`<title>\` starts with "Error:".
- Every field has a \`<label>\`. An icon alone in a button needs an \`aria-label\`.
- An icon comes from \`icons.svg\`: \`<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>\`. The names are the \`id\`s of that file. For another one, copy the paths of the outline icon of [Tabler](https://tabler.io/icons) in a \`<symbol>\` of a file of the application, such as \`/static/icons.svg\`: see [icons](${SITE}/docs/icons.md). Never draw one, never add it to this folder.
- Red, amber and green are for states. A state is always written too, never told by its color alone.
- Numbers and money are written for the person who reads: see [number and amount](docs/number.md).
- A date in the text is written by the server, in the language of the page, inside \`<time datetime="2026-12-28T09:12">Today, 9:12 AM</time>\`: the day in words when it is close, the year when it is not the current one. The script does not change it.
- The page works without JavaScript wherever its component says so: keep the forms and the links real.

## Components

${families.join("\n")}
## Templates

Whole screens, one complete file each. Get the file itself, for the version in \`VERSION\`:

\`\`\`sh
curl -sSf https://raw.githubusercontent.com/brumeforge/design-system/v$(cat static/brume/VERSION)/templates/records/index.html
\`\`\`

| Need | About it | Files |
|---|---|---|
${templates.join("\n")}

## More

[${SITE}/llms.txt](${SITE}/llms.txt) lists the pages of the site: theming, security policy, icons, templates.
`,
);
