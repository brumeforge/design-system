// Writes what an agent finds in the kit, offline and for the version that the application has: a guide and the cards.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, posix } from "node:path";
import { about, alsoCalled, CARDS, classesOf, FAMILIES, markdown, read, ROOT, SITE } from "./sources.mjs";

const KIT = join(ROOT, "brume");
const DOCS = join(KIT, "docs");

// A card is in the folder; any other page is on the site.
function link(href) {
  if (/^(https?:|#)/.test(href)) return href;
  const [path, anchor] = href.split("#");
  const target = posix.join("docs/components", path);
  const hash = anchor ? `#${anchor}` : "";
  if (CARDS.includes(target)) return posix.basename(target) + hash;
  return `${SITE}/${target.replace(/README\.md$/, "index.md")}${hash}`;
}

const accents = [...new Set([...read("brume/brume.css").matchAll(/\[data-accent="(\w+)"\]/g)].map(([, name]) => `\`${name}\``))].join(", ");

rmSync(DOCS, { recursive: true, force: true });
mkdirSync(DOCS);
for (const card of CARDS) writeFileSync(join(DOCS, posix.basename(card)), markdown(card, link));

const row = (card) => {
  const { title, lead } = about(card);
  // The script writes this one: it never goes in the HTML.
  const name = card.endsWith("/tooltip.md") ? "—" : `\`${classesOf(card)[0]}\``;
  return `| ${lead} | [${title}](docs/${posix.basename(card)}) | ${name} | ${alsoCalled(card)} |`;
};
const families = Object.entries(FAMILIES).map(
  ([family, cards]) => `### ${family}\n\n| Need | Component | Class | Other words |\n|---|---|---|---|\n${cards.map(row).join("\n")}\n`,
);

writeFileSync(
  join(KIT, "AGENTS.md"),
  `# Brume, guide for agents

For an application whose interface uses Brume, a design system in plain HTML and CSS. This folder is a copy, and \`VERSION\` tells which one: never edit it. An update replaces it whole.

## Write a page

1. Find the component in the tables below, from the need.
2. Read its page in \`docs/\`. It gives the HTML, its contract and its rules.
3. Copy the HTML as it is. Change the texts, the addresses, the \`id\`s and the \`name\`s.
4. Online, start a whole screen from a [template](${SITE}/docs/templates/index.md).
5. Check the HTML that the application sends, with the \`check.py\` of this folder, \`python3 static/brume/check.py page.html\`, and correct what it reports. [More about it](${SITE}/docs/check-html.md).

A long page starts with its simplest example. Read it, then the contract and the rules; look into the variants only for what you need.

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
| One record | \`back\`, \`page-head\` with the name and its actions, \`facts\`, then the related lists | [Back link](docs/back.md), [facts](docs/facts.md), [rows](docs/rows.md), [timeline](docs/timeline.md) |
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
## More

[${SITE}/llms.txt](${SITE}/llms.txt) lists the pages of the site: theming, security policy, icons, templates.
`,
);
