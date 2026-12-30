// Builds the documentation site in _site/, with the same paths as the repository so that links work in both.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { Marked, Renderer } from "marked";
import { escape, highlight } from "./highlight.mjs";
import { inlineSprite } from "./icons.mjs";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "_site");
const REPOSITORY = "https://github.com/brumeforge/design-system";

const read = (path) => readFileSync(join(ROOT, path), "utf8");
const names = (folder, extension) =>
  readdirSync(join(ROOT, folder)).filter((file) => file.endsWith(extension)).map((file) => file.slice(0, -extension.length));

const INVENTORY = "docs/components/README.md";
const TEMPLATES = "docs/templates/README.md";
const CARDS = names("docs/components", ".md").filter((name) => name !== "README").map((name) => `docs/components/${name}.md`);
const COPIES = ["brume", "examples", "logos", "mails"];
// The icon of each component in the menu of the site, any of Tabler: apps do not receive them.
const CARD_ICONS = {
  actions: "layout-distribute-vertical",
  audio: "volume",
  avatar: "user-circle",
  back: "arrow-left",
  badge: "tag",
  board: "layout-dashboard",
  breadcrumb: "sitemap",
  btn: "hand-click",
  chart: "chart-bar",
  check: "checkbox",
  code: "number-123",
  codes: "key",
  date: "calendar-event",
  dialog: "app-window",
  disclosure: "fold-down",
  empty: "inbox",
  "error-page": "file-unknown",
  errors: "alert-circle",
  facts: "list-letters",
  field: "forms",
  figures: "trending-up",
  file: "file-upload",
  filters: "filter",
  footer: "layout-bottombar",
  form: "clipboard-text",
  gallery: "layout-grid",
  image: "photo",
  link: "link",
  menu: "dots",
  message: "message",
  nav: "menu-2",
  page: "layout-sidebar",
  password: "password",
  period: "calendar",
  progress: "progress",
  prose: "article",
  quota: "gauge",
  ranking: "sort-descending",
  reading: "book",
  rows: "list-details",
  search: "search",
  segmented: "columns-3",
  separator: "separator-horizontal",
  share: "chart-donut",
  skeleton: "background",
  snippet: "code",
  spinner: "loader-2",
  steps: "list-numbers",
  suggest: "list-search",
  switch: "toggle-right",
  table: "table",
  text: "typography",
  theme: "sun-moon",
  tiles: "layout-cards",
  timeline: "timeline-event",
  tooltip: "tooltip",
  uptime: "heartbeat",
  video: "video",
};

const FAMILIES = Object.fromEntries(
  [...read(INVENTORY).matchAll(/^## (.*)\n([^#]*)/gm)].map(([, family, rows]) => {
    const cards = [...rows.matchAll(/^\| \[.*?\]\((.*?)\.md\)/gm)].map(([, name]) => {
      if (!CARD_ICONS[name]) throw new Error(`${name} has no icon in CARD_ICONS`);
      return [`docs/components/${name}.md`, CARD_ICONS[name]];
    });
    return [family, Object.fromEntries(cards)];
  }),
);

// The bar holds the sections. The menu on the left holds the pages of one section, by group, each with its icon.
const SECTIONS = {
  "Getting started": {
    icon: "player-play",
    groups: {
      Start: { "docs/introduction.md": "home", "docs/installation.md": "download", "docs/first-page.md": "file-code" },
      Customize: { "docs/theming.md": "palette", "docs/dark-mode.md": "moon" },
      Guides: {
        "docs/javascript.md": "brand-javascript",
        "docs/csp.md": "shield-lock",
        "docs/accessibility.md": "accessible",
        "docs/browser-support.md": "browser-check",
      },
      Project: {
        "docs/upgrading.md": "arrow-up-circle",
        "CHANGELOG.md": "history",
        "docs/contributing.md": "git-pull-request",
        "docs/license.md": "license",
      },
    },
  },
  Foundations: {
    icon: "sun",
    groups: {
      Design: {
        "docs/principles.md": "compass",
        "docs/colors.md": "color-swatch",
        "docs/typography.md": "typography",
        "docs/sizes.md": "ruler-measure",
      },
      Assets: { "docs/icons.md": "icons", "docs/illustrations.md": "photo", "docs/logos.md": "cloud" },
      Content: { "docs/writing.md": "pencil" },
    },
  },
  Components: { icon: "category", groups: { Components: { [INVENTORY]: "list-check" }, ...FAMILIES } },
  Templates: {
    icon: "device-desktop",
    groups: {
      Templates: { [TEMPLATES]: "layout-2" },
      Emails: {
        "docs/templates/emails.md": "mail",
        "docs/templates/email-code.md": "number-123",
        "docs/templates/email-invitation.md": "user-plus",
        "docs/templates/email-alert.md": "alert-triangle",
        "docs/templates/email-summary.md": "report-analytics",
        "docs/templates/email-clients.md": "devices",
      },
    },
  },
};
const sectionOf = (source) => Object.keys(SECTIONS).find((name) => sources(name).includes(source));
const sources = (section) => Object.values(SECTIONS[section].groups).flatMap(Object.keys);

const PAGES = Object.fromEntries(Object.keys(SECTIONS).flatMap(sources).map((source) => [source, source.replace(/\.md$/, ".html")]));
PAGES["docs/introduction.md"] = "index.html";
PAGES["CHANGELOG.md"] = "docs/changelog.html";
PAGES[INVENTORY] = "docs/components/index.html";
PAGES[TEMPLATES] = "docs/templates/index.html";
for (const card of CARDS) if (!PAGES[card]) throw new Error(`${card} is in no family of ${INVENTORY}`);

// Links and code marks out: these words go into attributes and lists.
const plain = (markdown) => markdown.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*]/g, "");
const about = (source) => {
  const [title, lead] = read(source).split("\n\n");
  return { title: title.replace(/^# /, ""), lead: plain(lead) };
};

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>|[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");

// Links to files that the site does not carry lead to the repository.
function resolve(href, source) {
  if (/^(https?:|#)/.test(href)) return href;
  const [path, anchor] = href.split("#");
  const target = posix.join(posix.dirname(source), path);
  if (!existsSync(join(ROOT, target))) throw new Error(`${source} links to ${target}, which does not exist`);
  const hash = anchor ? `#${anchor}` : "";
  const from = posix.dirname(PAGES[source]);
  if (PAGES[target]) return posix.relative(from, PAGES[target]) + hash;
  if (COPIES.some((copy) => target.startsWith(`${copy}/`)) && !target.endsWith("/")) return posix.relative(from, target) + hash;
  return `${REPOSITORY}/tree/main/${target}${hash}`;
}

const assets = (html, kit) =>
  html.replaceAll("/static/brume/", kit).replaceAll("/static/logo.svg", `${kit}../logos/cumulus.svg`);

// A whole screen does not fit in a card: it gets a page of its own, made from the HTML of the card.
function standalone(body, kit) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Example screen | Brume</title>
<link rel="stylesheet" href="${kit}brume.css">
<script src="${kit}brume.js"></script>
<script src="${kit}charts.js"></script>
</head>
${assets(body, kit)}
</html>
`;
}

// What each colour is for. Its values come from the stylesheet, which must not have one that is missing here.
const ROLES = {
  Surfaces: {
    canvas: "Ground of the page",
    ground: "Work areas, fields, windows",
    "ground-muted": "Side menu, track, hover",
    pill: "Current menu entry, current choice",
    selection: "Selected row",
  },
  Lines: { line: "Hairlines, neutral badge", edge: "Outline of buttons", control: "Outline of fields" },
  Text: { ink: "Text", "ink-muted": "Secondary text", "code-value": "Value in a code snippet" },
  "Main color": {
    accent: "Main action",
    "on-accent": "Text on the main color",
    link: "Links, focus, mark of a selection",
    visited: "Visited link, in a long text",
  },
  States: {
    "info-bg": "Ground of an information",
    info: "Text of an information",
    "success-bg": "Ground of a success",
    success: "Text of a success",
    "warning-bg": "Ground of a warning",
    warning: "Text of a warning",
    "danger-bg": "Ground of a danger",
    danger: "Text of a danger, error of a field",
    "danger-solid": "Button that destroys",
  },
  Charts: {
    chart: "Bars and lines",
    "chart-fail": "Failures",
    "chart-warning": "Warnings",
    "chart-second": "Second series",
    "chart-third": "Third series",
    "chart-fourth": "Fourth series",
  },
};
const CLOUDS = {
  cirrus: "Fine hooked strands of ice",
  cirrocumulus: "Small grains in ripples",
  cirrostratus: "A veil with a halo",
  altocumulus: "Rows of small rolls",
  altostratus: "A sheet, and a dull sun",
  nimbostratus: "A thick layer that rains",
  stratus: "A low, even layer",
  stratocumulus: "Wide rolls, side by side",
  cumulus: "Heaped, with a flat base",
  cumulonimbus: "The anvil of a storm",
  lenticularis: "A lens over a mountain",
  pileus: "A cap on a growing cloud",
};
const DRAWINGS = {
  missing: "The page does not exist",
  locked: "The page is reserved",
  broken: "The application has failed",
  waiting: "The application is under maintenance",
};
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const tiles = (items, more = "") => `<ul class="tiles${more}">\n${items.join("\n")}\n</ul>\n`;
const tile = (view, text) => `<li><div class="tiles-view" aria-hidden="true">${view}</div><div>${text}</div></li>`;

// Lists that a page asks for with `<!-- name -->`, made from the files that define them.
const LISTS = {
  colors() {
    // The first block of tokens only: the main colours of the logos come after it.
    const css = read("brume/brume.css").split("[data-accent")[0];
    const values = new Map([...css.matchAll(/^    --([\w-]+): light-dark\((#\w+), (#\w+)\);/gm)].map(([, name, ...both]) => [name, both]));
    const roles = Object.values(ROLES).flatMap(Object.keys);
    for (const name of values.keys()) if (!roles.includes(name)) throw new Error(`--${name} has no role in ROLES`);
    const swatch = ([name, role]) => {
      const [light, dark] = values.get(name);
      const view = `<svg width="176" height="72" viewBox="0 0 176 72"><rect width="88" height="72" fill="${light}"/><rect x="88" width="88" height="72" fill="${dark}"/><rect x="0.5" y="0.5" width="175" height="71" fill="none" stroke="currentColor" stroke-opacity="0.2"/></svg>`;
      return tile(view, `<code>--${name}</code><small>${role}</small><small><code>${light}</code> <code>${dark}</code></small>`);
    };
    return Object.entries(ROLES).map(([group, all]) => [group, tiles(Object.entries(all).map(swatch))]);
  },
  icons(kit) {
    const all = [...read("brume/icons.svg").matchAll(/<symbol id="([\w-]+)"/g)].map(([, name]) => name).sort();
    const view = (name) => `<svg class="icon"><use href="${kit}icons.svg#${name}"/></svg>`;
    return [[null, tiles(all.map((name) => tile(view(name), `<code>${name}</code>`)), " tiles-small")]];
  },
  logos(kit) {
    const cloud = ([name, look]) => {
      const file = `${kit}../logos/${name}.svg`;
      const text = `<strong>${capital(name)}</strong><small>${look}</small><small><a href="${file}" download>Download, SVG</a></small>`;
      return tile(`<img src="${file}" width="96" height="96" alt="">`, text);
    };
    return [[null, tiles(Object.entries(CLOUDS).map(cloud))]];
  },
  accents(kit) {
    const accent = (name) =>
      tile(`<img src="${kit}../logos/${name}.svg" width="40" height="40" alt="">`, `<strong>${capital(name)}</strong><small><code>data-accent="${name}"</code></small>`);
    return [[null, tiles(Object.keys(CLOUDS).map(accent))]];
  },
  templates() {
    const from = posix.dirname(TEMPLATES);
    const template = ([source, drawing]) => {
      const { title, lead } = about(source);
      return tile(icon(drawing), `<strong><a href="${posix.relative(from, PAGES[source])}">${escape(title)}</a></strong><small>${escape(lead)}</small>`);
    };
    const { Templates, ...groups } = SECTIONS.Templates.groups;
    return Object.entries(groups).map(([group, all]) => [group, tiles(Object.entries(all).map(template))]);
  },
  drawings(kit) {
    const drawing = ([name, meaning]) =>
      tile(`<svg width="106" height="100" viewBox="0 0 340 320"><use href="${kit}drawings.svg#${name}"/></svg>`, `<code>${name}</code><small>${meaning}</small>`);
    return [[null, tiles(Object.entries(DRAWINGS).map(drawing))]];
  },
};

// The icons around the content are in the page: from a file, they would blink at each reload.
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;

// Text goes in `.prose`. Examples, code and lists stand between two texts.
function render(source) {
  const kit = posix.join(posix.relative(posix.dirname(PAGES[source]), "."), "brume/");
  const contents = [];
  let snippets = 0;

  // The code of an example is folded under its result; a code alone is the content, so it shows.
  function snippet(text, language, folded, file) {
    const id = `code-${++snippets}`;
    // Several files share a bar: each has its name, and opening one closes the other.
    const [group, name, described] = file ? [` name="${file.group}"`, ` id="${id}-name"`, ` aria-describedby="${id}-name"`] : ["", "", ""];
    const code = `<pre tabindex="0" id="${id}"><code>${highlight(text, language)}</code></pre>`;
    return `<div class="snippet">
${folded ? `<details${group}><summary${name}>${icon("chevron-right")}${file ? `<code>${file.name}</code>` : "HTML"}</summary>${code}</details>` : code}
<button type="button"${described} data-copy="${id}" data-copied="Copied">${icon("copy")}Copy</button>
<p class="visually-hidden" role="status"></p>
</div>\n`;
  }

  function example({ text, lang = "" }) {
    const [language] = lang.split(" ");
    const screen = lang.match(/^html page (\S+)$/)?.[1];
    if (screen) {
      writeFileSync(join(OUT, dirname(PAGES[source]), `${screen}.html`), standalone(text, kit));
      return `<p><a class="link" href="${screen}.html">Open this screen</a></p>\n${snippet(text, language, true)}`;
    }
    // A mail has inline styles and a page of its own: it shows in a frame. The text of the block names it.
    if (language === "mail") {
      const [name, title, height] = text.split(" | ");
      const frame = (cloud, more = "") =>
        `<iframe src="${kit}../mails/${cloud}/${name}.html" title="${title}" width="100%" height="${height}" frameborder="0"${more}></iframe>`;
      if (lang === "mail colors") {
        const cloud = (cloud) =>
          tile(
            `<img src="${kit}../logos/${cloud}.svg" width="40" height="40" alt="">`,
            `<strong><a href="${kit}../mails/${cloud}/${name}.html" target="colors">${capital(cloud)}</a></strong>`,
          );
        return `${tiles(Object.keys(CLOUDS).map(cloud), " tiles-small")}${frame("cirrus", ' name="colors"')}\n`;
      }
      const file = (extension, language) =>
        snippet(read(`mails/cumulus/${name}.${extension}`).trimEnd(), language, true, { group: name, name: `${name}.${extension}` });
      return `<div class="snippets">\n<div class="snippets-result">${frame("cumulus")}</div>\n${file("html", "html")}${file("txt", "text")}</div>\n`;
    }
    // All the variants side by side: a view to compare them, not a code to copy.
    if (lang === "html view") return `<div class="demo">${assets(text, kit)}</div>\n`;
    if (lang !== "html demo") return snippet(text, language, false);
    // The site has no server: a form that posts would leave for an error page.
    const live = assets(text, kit).replaceAll('method="post"', 'method="get"');
    return `<div class="snippets">\n<div class="snippets-result demo">${live}</div>\n${snippet(text, language, true)}</div>\n`;
  }

  const title = (depth, text, inner = text) => {
    if (depth === 2) contents.push([slug(text), plain(text)]);
    return `<h${depth} id="${slug(text)}">${inner}</h${depth}>\n`;
  };
  const marked = new Marked({
    walkTokens(token) {
      if (token.type === "link") token.href = resolve(token.href, source);
    },
    renderer: {
      heading({ tokens, depth, text }) {
        return title(depth, text, this.parser.parseInline(tokens));
      },
      code: ({ text, lang = "" }) => snippet(text, lang, false),
      table(token) {
        return Renderer.prototype.table.call(this, token).replaceAll("<th></th>", "<td></td>").replace("<table>", '<table tabindex="0">');
      },
    },
  });

  let body = "";
  let run = [];
  const flush = () => {
    if (run.some((token) => token.type !== "space")) body += `<div class="prose">\n${marked.parser(run)}</div>\n`;
    run = [];
  };
  const tokens = marked.lexer(read(source).replaceAll("{{count}}", CARDS.length));
  marked.walkTokens(tokens, marked.defaults.walkTokens);
  for (const token of tokens) {
    const list = token.type === "html" && token.text.match(/^<!-- (\w+) -->/)?.[1];
    if (token.type === "code") {
      flush();
      body += example(token);
    } else if (LISTS[list]) {
      flush();
      for (const [group, html] of LISTS[list](kit)) body += (group ? `<div class="prose">${title(2, group)}</div>\n` : "") + html;
    } else if (token.type !== "html") run.push(token);
  }
  flush();
  return { body, contents };
}

// The overview shows the components by family. The inventory itself is for those who work on Brume.
function overview() {
  const from = posix.dirname(PAGES[INVENTORY]);
  const card = ([source, drawing]) => {
    const { title, lead } = about(source);
    return tile(icon(drawing), `<strong><a href="${posix.relative(from, PAGES[source])}">${escape(title)}</a></strong><small>${escape(lead)}</small>`);
  };
  const families = Object.entries(FAMILIES);
  return {
    contents: families.map(([family]) => [slug(family), family]),
    body: `<div class="prose">
<h1 id="components">Components</h1>
<p>${CARDS.length} components, by use. Each page gives the HTML to copy, its rules and its variants.</p>
</div>
${families.map(([family, cards]) => `<div class="prose"><h2 id="${slug(family)}">${family}</h2></div>\n${tiles(Object.entries(cards).map(card))}`).join("")}`,
  };
}

function link(source, target, drawing, label) {
  const current = target === source ? ' aria-current="page"' : "";
  const href = posix.relative(posix.dirname(PAGES[source]), PAGES[target]);
  return `<li><a href="${href}"${current}>${icon(drawing)}${escape(label)}</a></li>`;
}

function sections(source) {
  const current = sectionOf(source);
  return Object.entries(SECTIONS)
    .map(([name, { icon: drawing }]) => link(source, sources(name)[0], drawing, name).replace(/ aria-current="page"/, "").replace("<a ", name === current ? '<a aria-current="page" ' : "<a "))
    .join("\n");
}

function pages(source) {
  return Object.entries(SECTIONS[sectionOf(source)].groups)
    .map(([group, all], index) => {
      const id = `site-group-${index + 1}`;
      const links = Object.entries(all).map(([target, drawing]) => link(source, target, drawing, target === INVENTORY || target === TEMPLATES ? "Overview" : about(target).title));
      return `<p id="${id}">${group}</p>\n<ul aria-labelledby="${id}">${links.join("")}</ul>`;
    })
    .join("\n");
}

function neighbours(source) {
  const all = sources(sectionOf(source));
  const at = all.indexOf(source);
  const near = (target, word) => {
    if (!target) return "";
    const href = posix.relative(posix.dirname(PAGES[source]), PAGES[target]);
    const title = target === INVENTORY ? "Components" : escape(about(target).title);
    return `<a class="link" href="${href}"><small>${word}</small>${title}</a>\n`;
  };
  return `<nav class="reading-next" aria-label="Next pages">\n${near(all[at - 1], "Previous")}${near(all[at + 1], "Next")}</nav>`;
}

function search(source) {
  const from = posix.dirname(PAGES[source]);
  const inventory = read(INVENTORY).split("\n");
  const option = ([target, drawing]) => {
    const card = CARDS.includes(target);
    const { title, lead } = target === INVENTORY ? { title: "Components", lead: "All of them, by use." } : about(target);
    const classes = card ? inventory.find((line) => line.includes(`(${posix.basename(target)})`)).split("|")[2].match(/[\w-]+/g) : [];
    const [, , others] = read(target).split("\n\n");
    const words = [...classes.slice(1), others?.match(/^<!-- Also called: (.*) -->$/)?.[1]].filter(Boolean).join(" ");
    return `<a role="option" href="${posix.relative(from, PAGES[target])}"${words ? ` data-words="${words}"` : ""}>${icon(drawing)}<span><strong>${escape(title)}</strong><small>${escape(lead)}</small></span>${card ? `<code>${classes[0]}</code>` : ""}</a>`;
  };
  const groups = Object.entries(SECTIONS).map(
    ([name, { groups }]) => `<div role="group" aria-label="${name}">
${Object.values(groups).flatMap(Object.entries).map(option).join("\n")}
</div>`,
  );
  return `<dialog class="dialog search" id="site-search" closedby="any" aria-label="Search the documentation">
<div class="search-field">
${icon("search")}
<input type="text" role="combobox" aria-expanded="false" aria-controls="site-search-list" aria-autocomplete="list" aria-label="Page, component or action" placeholder="Search" autocomplete="off" spellcheck="false" autofocus>
<button class="btn btn-quiet" type="button" command="close" commandfor="site-search">Close</button>
</div>
<div role="listbox" id="site-search-list" aria-label="Results">
${groups.join("\n")}
<div role="group" aria-label="Actions">
<button role="option" type="button" data-set-theme="light">${icon("sun")}<span><strong>Use the light theme</strong></span></button>
<button role="option" type="button" data-set-theme="dark">${icon("moon")}<span><strong>Use the dark theme</strong></span></button>
<button role="option" type="button" data-set-theme="auto">${icon("device-desktop")}<span><strong>Follow the theme of the device</strong></span></button>
</div>
</div>
<div class="search-none" role="status"><p hidden><strong>Nothing for “<span></span>”</strong> Try another word, or browse the components.</p></div>
</dialog>`;
}

function layout(source) {
  const page = PAGES[source];
  const { body, contents } = source === INVENTORY ? overview() : render(source);
  const { title, lead } = source === INVENTORY ? { title: "Components", lead: "The components of Brume, by use." } : about(source);
  const root = relative(dirname(page), ".") || ".";
  const section = sectionOf(source);
  const html = `<!DOCTYPE html>
<html lang="en" data-accent="cumulus">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${page === "index.html" ? "Brume, a design system in plain HTML and CSS" : `${escape(title)} | Brume`}</title>
<meta name="description" content="${escape(lead).replaceAll('"', "&quot;")}">
<link rel="icon" href="${root}/logos/cumulus.svg">
<link rel="stylesheet" href="${root}/brume/brume.css">
<script src="${root}/brume/brume.js"></script>
<script src="${root}/brume/charts.js"></script>
</head>
<body class="page-top">
<a class="skip-link" href="#content">Skip to content</a>
<header class="page-header">
<a class="brand" href="${root}/index.html"><img src="${root}/logos/cumulus.svg" width="26" height="26" alt="">Brume</a>
<button class="btn" type="button" popovertarget="site-menu">${icon("menu-2")}Menu</button>
<div class="page-menu" id="site-menu" popover>
<nav class="nav" aria-label="Sections">
<ul>
${sections(source)}
</ul>
</nav>
<button class="btn search-open" type="button" command="show-modal" commandfor="site-search">
${icon("search")}
Search
<kbd>Ctrl K</kbd>
</button>
<div class="theme" data-theme-switch hidden>
<button class="btn btn-quiet" type="button" popovertarget="site-theme">
${icon("device-desktop")}
${icon("sun")}
${icon("moon")}
<span>Theme</span>
</button>
<div id="site-theme" popover>
<fieldset>
<legend class="visually-hidden">Theme</legend>
<label><input type="radio" name="site-theme" value="auto">${icon("device-desktop")}<span>Auto<small>Follows your device</small></span></label>
<label><input type="radio" name="site-theme" value="light">${icon("sun")}Light</label>
<label><input type="radio" name="site-theme" value="dark">${icon("moon")}Dark</label>
</fieldset>
</div>
</div>
</div>
</header>
<div class="page-section">
<button class="btn" type="button" popovertarget="site-section">${section}${icon("chevron-down")}</button>
<div id="site-section" popover>
<nav class="nav" aria-label="${section}">
${pages(source)}
</nav>
</div>
</div>
<main id="content">
<div class="reading">
<article>
${body}${neighbours(source)}
</article>
${
  contents.length > 1
    ? `<nav class="contents" aria-labelledby="site-contents">
<p id="site-contents">On this page</p>
<ul>${contents.map(([id, text]) => `<li><a href="#${id}">${escape(text)}</a></li>`).join("")}</ul>
</nav>`
    : ""
}
</div>
</main>
${search(source)}
</body>
</html>
`;
  const icons = new Set([...html.matchAll(/<use href="#icon-([\w-]+)"/g)].map(([, name]) => name));
  return html.replace(/<body[^>]*>/, (body) => `${body}\n${inlineSprite([...icons])}`);
}

rmSync(OUT, { recursive: true, force: true });
for (const copy of COPIES) cpSync(join(ROOT, copy), join(OUT, copy), { recursive: true });
// The images of a mail live at the address of the app that sends it. Here, they are beside it.
for (const file of readdirSync(join(OUT, "mails"), { recursive: true }).filter((file) => file.endsWith(".html"))) {
  const path = join(OUT, "mails", file);
  writeFileSync(path, readFileSync(path, "utf8").replaceAll("https://example.org/static/mail/", ""));
}
for (const [source, page] of Object.entries(PAGES)) {
  mkdirSync(dirname(join(OUT, page)), { recursive: true });
  writeFileSync(join(OUT, page), layout(source));
}
