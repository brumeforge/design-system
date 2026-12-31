// Builds the documentation site in _site/, with the same paths as the repository so that links work in both.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { gzipSync } from "node:zlib";
import { Marked, Renderer } from "marked";
import { front, FRONT } from "./front.mjs";
import { escape, highlight } from "./highlight.mjs";
import { inlineSprite, sprite, tabler } from "./icons.mjs";
import { minify } from "./minify.mjs";
import { about, alsoCalled, capital, CARDS, classesOf, content, FAMILIES as CARDS_BY_FAMILY, INVENTORY, markdown, plain, read, REPOSITORY, ROOT, SITE } from "./sources.mjs";

const OUT = join(ROOT, "_site");

const TEMPLATES = "docs/templates/README.md";
const COPIES = ["brume", "examples", "logos", "mails", "templates"];
// The icon of each component in the menu of the site, any of Tabler: apps do not receive them.
const CARD_ICONS = {
  actions: "layout-distribute-vertical",
  agenda: "calendar-week",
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
  compare: "arrows-left-right",
  convos: "messages",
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
  front: "news",
  gallery: "layout-grid",
  image: "photo",
  link: "link",
  menu: "dots",
  message: "message",
  nav: "menu-2",
  notification: "bell",
  number: "decimal",
  outcome: "arrow-back-up",
  page: "layout-sidebar",
  panes: "layout-sidebar",
  password: "password",
  period: "calendar",
  plans: "receipt",
  preview: "device-tablet",
  procedure: "checklist",
  progress: "progress",
  prose: "article",
  quota: "gauge",
  ranking: "sort-descending",
  reading: "book",
  reel: "carousel-horizontal",
  rows: "list-details",
  search: "search",
  segmented: "columns-3",
  separator: "separator-horizontal",
  setup: "list-check",
  share: "chart-donut",
  "sign-in": "login-2",
  site: "browser",
  skeleton: "background",
  sky: "cloud",
  snippet: "code",
  spinner: "loader-2",
  split: "layout-columns",
  steps: "list-numbers",
  story: "article",
  suggest: "list-search",
  switch: "toggle-right",
  table: "table",
  text: "typography",
  theme: "sun-moon",
  thread: "message-circle",
  tiles: "layout-cards",
  timeline: "timeline-event",
  tooltip: "tooltip",
  uptime: "heartbeat",
  video: "video",
};

const FAMILIES = Object.fromEntries(
  Object.entries(CARDS_BY_FAMILY).map(([family, cards]) => [
    family,
    Object.fromEntries(
      cards.map((card) => {
        const name = posix.basename(card, ".md");
        if (!CARD_ICONS[name]) throw new Error(`${name} has no icon in CARD_ICONS`);
        return [card, CARD_ICONS[name]];
      }),
    ),
  ]),
);

// The bar holds the sections. The menu on the left holds the pages of one section, by group, each with its icon.
const SECTIONS = {
  "Getting started": {
    icon: "player-play",
    groups: {
      Start: { "docs/introduction.md": "book-2", "docs/installation.md": "download", "docs/first-page.md": "file-code" },
      Customize: { "docs/theming.md": "palette", "docs/dark-mode.md": "moon" },
      Guides: {
        "docs/production.md": "rocket",
        "docs/javascript.md": "brand-javascript",
        "docs/head.md": "file-search",
        "docs/csp.md": "shield-lock",
        "docs/accessibility.md": "accessible",
        "docs/browser-support.md": "browser-check",
        "docs/check-html.md": "clipboard-check",
        "docs/django.md": "brand-django",
        "docs/ai-agents.md": "robot",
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
      Applications: {
        "docs/templates/dashboard.md": "layout-dashboard",
        "docs/templates/mail.md": "messages",
        "docs/templates/calendar.md": "calendar-week",
        "docs/templates/records.md": "list-details",
        "docs/templates/settings.md": "settings",
      },
      Sites: {
        "docs/templates/blog.md": "news",
        "docs/templates/site.md": "browser",
      },
      Access: {
        "docs/templates/sign-in.md": "login-2",
        "docs/templates/first-steps.md": "list-check",
        "docs/templates/errors.md": "error-404",
      },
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
PAGES["CHANGELOG.md"] = "docs/changelog.html";
PAGES[INVENTORY] = "docs/components/index.html";
PAGES[TEMPLATES] = "docs/templates/index.html";
// The front page is in no section: its source is a script, not a text to read.
const HOME = "tools/front.mjs";
PAGES[HOME] = "index.html";
for (const card of CARDS) if (!PAGES[card]) throw new Error(`${card} is in no family of ${INVENTORY}`);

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

const assets = (html, kit, cloud = "cumulus") =>
  html
    .replaceAll("/static/brume/", kit)
    .replaceAll("/static/logo.svg", `${kit}../logos/${cloud}.svg`)
    .replaceAll('"/favicon.ico"', `"${kit}../logos/icons/${cloud}.ico"`)
    .replaceAll('"/static/apple-touch-icon.png"', `"${kit}../logos/icons/${cloud}.png"`);
const accentOf = (html) => html.match(/<html [^>]*data-accent="(\w+)"/)[1];

// A whole screen does not fit in a card: it gets a page of its own, made from the HTML of the card.
function standalone(body, kit) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Example screen | Brume</title>
<link rel="stylesheet" href="${kit}brume.min.css">
<script src="${kit}brume.min.js"></script>
<script src="${kit}charts.min.js"></script>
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
  cirrus: { look: "Fine hooked strands of ice", level: "High", color: "Teal" },
  cirrocumulus: { look: "Small grains in ripples", level: "High", color: "Purple" },
  cirrostratus: { look: "A veil with a halo", level: "High", color: "Pink" },
  altocumulus: { look: "Rows of small rolls", level: "Middle", color: "Green" },
  altostratus: { look: "A sheet, and a dull sun", level: "Middle", color: "Amber" },
  nimbostratus: { look: "A thick layer that rains", level: "Middle", color: "Gray" },
  stratus: { look: "A low, even layer", level: "Low", color: "Gray" },
  stratocumulus: { look: "Wide rolls, side by side", level: "Low", color: "Purple" },
  cumulus: { look: "Heaped, with a flat base", level: "Low", color: "Blue" },
  cumulonimbus: { look: "The anvil of a storm", level: "Low", color: "Blue" },
  lenticularis: { look: "A lens over a mountain", level: "Special", color: "Red" },
  pileus: { look: "A cap on a growing cloud", level: "Special", color: "Red" },
};
const DRAWINGS = {
  missing: "The page does not exist",
  locked: "The page is reserved",
  broken: "The application has failed",
  waiting: "The application is under maintenance",
  enter: "Sign in",
  code: "Enter the code of a second step",
};
const tiles = (items, more = "") => `<ul class="tiles${more}">\n${items.join("\n")}\n</ul>\n`;
const tile = (view, text, more = "") => `<li${more}><div class="tiles-view" aria-hidden="true">${view}</div><div>${text}</div></li>`;

// The words and the values that the filters of a list look at.
const facts = (words, values = {}) =>
  ` data-words="${escape(words)}"${Object.entries(values).map(([name, value]) => ` data-${name}="${value}"`).join("")}`;

// A long list has a search and filters. `criteria`: the label of each one, and its value for every item.
function filtered(id, noun, placeholder, criteria, total, list, more = "") {
  const filter = ([name, [label, all]]) => {
    const panel = `${id}-${name}`;
    const values = [...new Set(all)].sort();
    const box = (value) =>
      `<label class="check"><input type="checkbox" name="${name}" value="${value}">${value}<span class="check-count">${all.filter((one) => one === value).length}</span></label>`;
    return `<div class="filter">
<button type="button" popovertarget="${panel}"><span class="filter-name">${label}</span><span class="filter-value"></span>${icon("chevron-down")}</button>
<button type="button" data-filter-clear aria-label="Remove the ${label} filter">${icon("x")}</button>
<div class="panel" popover id="${panel}" role="dialog" aria-label="${label}">
${values.length > 8 ? `<input class="input" type="search" data-filter-find aria-label="Search the values of ${label}" placeholder="Search">\n` : ""}<fieldset><legend class="visually-hidden">${label}</legend>${values.map(box).join("")}</fieldset>
${values.length > 8 ? '<p class="filter-none" hidden>Nothing matches</p>\n' : ""}<button class="btn btn-primary panel-done" type="button" popovertarget="${panel}" popovertargetaction="hide">See ${noun}</button>
</div>
</div>`;
  };
  return `<form class="filters" id="${id}-filters" role="search" aria-label="${capital(noun)}" data-filters="${id}">
<div class="filters-search">${icon("search")}<input class="input" type="search" name="q" aria-label="Search ${noun}" placeholder="${placeholder}"></div>
${Object.entries(criteria).map(filter).join("\n")}
</form>
<div id="${id}">
<div class="results"><p role="status" data-filters-shown="{shown} of {total} ${noun}">${total} ${noun}</p>${more}</div>
${list}<div class="empty" data-filters-none hidden>
<h2>Nothing matches</h2>
<p>Try another word, or remove the filters.</p>
<button class="btn" type="reset" form="${id}-filters">Remove the filters</button>
</div>
</div>\n`;
}

function colors() {
  // The first block of tokens only: the main colours of the logos come after it.
  const css = read("brume/brume.css").split("[data-accent")[0];
  const values = new Map([...css.matchAll(/^    --([\w-]+): light-dark\((#\w+), (#\w+)\);/gm)].map(([, name, light, dark]) => [name, { light, dark }]));
  const roles = Object.values(ROLES).flatMap(Object.keys);
  for (const name of values.keys()) if (!roles.includes(name)) throw new Error(`--${name} has no role in ROLES`);
  return Object.entries(ROLES).flatMap(([group, tokens]) => Object.entries(tokens).map(([name, role]) => ({ name, role, group, ...values.get(name) })));
}

// All the icons of Tabler. `included`: the ones that apps receive.
function icons() {
  const kit = new Set([...read("brume/icons.svg").matchAll(/<symbol id="([\w-]+)"/g)].map(([, name]) => name));
  return tabler()
    .map((icon) => ({ ...icon, included: kit.has(icon.name) }))
    .sort((a, b) => (a.name < b.name ? -1 : 1));
}

// Lists that a page asks for with `<!-- name -->`, made from the files that define them.
const LISTS = {
  colors() {
    const all = colors();
    const swatch = ({ name, role, group, light, dark }) => {
      const view = `<svg width="176" height="72" viewBox="0 0 176 72"><rect width="88" height="72" fill="${light}"/><rect x="88" width="88" height="72" fill="${dark}"/><rect x="0.5" y="0.5" width="175" height="71" fill="none" stroke="currentColor" stroke-opacity="0.2"/></svg>`;
      return tile(view, `<code>--${name}</code><small>${role}</small><small><code>${light}</code> <code>${dark}</code></small>`, facts("", { group }));
    };
    const criteria = { group: ["Group", all.map(({ group }) => group)] };
    return [[null, filtered("colors-list", "colors", "Name, use or value", criteria, all.length, tiles(all.map(swatch)))]];
  },
  icons(kit) {
    const all = icons();
    const source = ({ included }) => (included ? "Brume" : "Tabler");
    const item = (one) => {
      const { name, category, tags } = one;
      const drawing = `<svg class="icon"><use href="${kit}../tabler.svg#${name}"/></svg>`;
      return tile(drawing, `<strong><a href="https://tabler.io/icons/icon/${name}">${name}</a></strong>${one.included ? "<small>In Brume</small>" : ""}`, facts(tags.join(" "), { source: source(one), category }));
    };
    const criteria = { source: ["Source", all.map(source)], category: ["Category", all.map(({ category }) => category)] };
    return [[null, filtered("icons-list", "icons", "Name or meaning: bin, person", criteria, all.length, tiles(all.map(item), " tiles-small"))]];
  },
  logos(kit) {
    const image = (name, size) => `<img src="${kit}../logos/${name}.svg" width="${size}" height="${size}" alt="">`;
    const cloud = ([name, { look, level, color }]) => {
      const small = existsSync(join(ROOT, `logos/${name}-small.svg`)) ? `${name}-small` : name;
      // The three views have the same place in the tile, and one shows at a time.
      const views = {
        logo: image(name, 96),
        use: `<div class="page-header"><span class="brand">${image(name, 26)}Harbor</span></div><span class="btn btn-primary">Save</span>`,
        sizes: `<div>${image(name, 64)} ${image(name, 40)} ${image(small, 24)} ${image(small, 16)}</div>`,
      };
      const parts = Object.entries(views).map(
        ([view, html]) => `<div class="tiles-view" aria-hidden="true"${view === "use" ? ` data-accent="${name}"` : ""} data-view="${view}"${view === "logo" ? "" : " hidden"}>${html}</div>`,
      );
      const file = `${kit}../logos/${name}.svg`;
      return `<li${facts("", { level, color })}>${parts.join("")}<div><strong>${capital(name)}</strong><small>${look}</small><small><a href="${file}" download>Download, SVG</a></small></div></li>`;
    };
    const all = Object.values(CLOUDS);
    const criteria = { level: ["Level", all.map(({ level }) => level)], color: ["Color", all.map(({ color }) => color)] };
    const option = ([value, label], index) => `<label><input type="radio" name="logo-view" value="${value}"${index ? "" : " checked"}>${label}</label>`;
    const choice = `<fieldset class="segmented results-group" data-views="logos-list"><legend class="visually-hidden">View</legend>${Object.entries({ logo: "Logo", use: "In an application", sizes: "Sizes" }).map(option).join("")}</fieldset>`;
    return [[null, filtered("logos-list", "logos", "Name or shape", criteria, all.length, tiles(Object.entries(CLOUDS).map(cloud)), choice)]];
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

// The same lists in Markdown, for a reader who sees no picture.
const table = (titles, rows) => [titles, titles.map(() => "---"), ...rows].map((cells) => `| ${cells.join(" | ")} |`).join("\n");
const TABLES = {
  colors: () => table(["Token", "Use", "Light", "Dark"], colors().map(({ name, role, light, dark }) => [`\`--${name}\``, role, `\`${light}\``, `\`${dark}\``])),
  // The thousands of others would fill llms-full.txt.
  icons: () => "The ones of `brume/icons.svg` only. Every other name is on [Tabler](https://tabler.io/icons).\n\n" + table(["Icon", "Category", "Other words"], icons().filter(({ included }) => included).map(({ name, category, tags }) => [`\`${name}\``, category, tags.join(", ")])),
  logos: () => table(["Logo", "Shape", "Level", "Color"], Object.entries(CLOUDS).map(([name, { look, level, color }]) => [`[${capital(name)}](${SITE}/logos/${name}.svg)`, look, level, color])),
  accents: () => Object.keys(CLOUDS).map((name) => `- \`data-accent="${name}"\``).join("\n"),
  templates() {
    const { Templates, ...groups } = SECTIONS.Templates.groups;
    return Object.entries(groups).map(([group, all]) => `## ${group}\n\n${Object.keys(all).map(listed).join("\n")}`).join("\n\n");
  },
  drawings: () => table(["Name", "Meaning"], Object.entries(DRAWINGS).map(([name, meaning]) => [`\`${name}\``, meaning])),
};
const markdownPage = (source) => PAGES[source].replace(/html$/, "md");
const listed = (source) => {
  const { title, lead } = described(source);
  return `- [${title}](${SITE}/${markdownPage(source)}): ${lead}`;
};
const described = (source) => (source === HOME ? { title: FRONT.name, lead: FRONT.lead } : source === INVENTORY ? { title: "Components", lead: "The components of Brume, by use." } : about(source));

// The Markdown of a page of the site. Its links work from anywhere: it is made to be copied.
function text(source) {
  if (source === INVENTORY) return `# Components\n\n${Object.entries(CARDS_BY_FAMILY).map(([family, cards]) => `## ${family}\n\n${cards.map(listed).join("\n")}`).join("\n\n")}\n`;
  const file = (path, name) => `- [${name}](https://raw.githubusercontent.com/brumeforge/design-system/main/${path})`;
  const link = (href) => {
    const target = resolve(href, source);
    if (/^(https:|#)/.test(target)) return target;
    const path = posix.join(posix.dirname(PAGES[source]), target);
    const [page] = path.split("#");
    return `${SITE}/${Object.values(PAGES).includes(page) ? path.replace(".html", ".md") : path}`;
  };
  return markdown(source, link, ({ type, text, lang }) => {
    if (type === "html") return TABLES[text.match(/^<!-- (\w+) -->/)?.[1]]?.();
    if (type !== "code") return undefined;
    if (lang === "template")
      return `The files to copy:\n\n${text.split("\n").map((line) => line.split(" | ")).map(([path, name]) => file(`templates/${path}.html`, name)).join("\n")}`;
    if (/^mail\b/.test(lang)) {
      const [name, title] = text.split(" | ");
      if (lang === "mail colors") return `In the color of each logo:\n\n${Object.keys(CLOUDS).map((cloud) => file(`mails/${cloud}/${name}.html`, capital(cloud))).join("\n")}`;
      return `The files to copy:\n\n${file(`mails/cumulus/${name}.html`, title)}\n${file(`mails/cumulus/${name}.txt`, `${title}, plain text`)}`;
    }
  });
}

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

  // A whole screen, or several: tried in a frame, then copied file by file. A line of the block gives a file and its name.
  function template(text) {
    const pages = text.split("\n").map((line) => line.split(" | "));
    const url = (file) => `${kit}../templates/${file}.html`;
    const [name] = pages[0][0].split("/");
    const first = accentOf(read(`templates/${pages[0][0]}.html`));
    const radios = (what, options) =>
      options
        .map(([value, label], index) => `<label><input type="radio" name="preview-${what}" value="${value}"${index ? "" : " checked"}>${label}</label>`)
        .join("");
    const segmented = (what, legend, options) =>
      `<fieldset class="segmented" data-preview-${what}><legend class="visually-hidden">${legend}</legend>${radios(what, options)}</fieldset>`;
    const logo = (cloud) => `<img src="${kit}../logos/${cloud}.svg" width="18" height="18" alt="">`;
    const cloud = (cloud) =>
      `<label><input type="radio" name="preview-accent" value="${cloud}"${cloud === first ? " checked" : ""}>${logo(cloud)}${capital(cloud)}</label>`;
    const codes = pages.map(([file]) => snippet(read(`templates/${file}.html`).trimEnd(), "html", true, { group: `${name}-files`, name: `${file}.html` }));
    return `<div class="preview">
<div class="preview-tools" data-preview="template">
${pages.length > 1 ? `<select class="input" data-preview-page aria-label="Page">${pages.map(([file, label]) => `<option value="${url(file)}">${label}</option>`).join("")}</select>` : ""}
${segmented("width", "Size", [["", "Desktop"], [768, "Tablet"], [390, "Phone"]])}
${segmented("theme", "Theme", [["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]])}
<div class="theme theme-accent" data-preview-accent><button class="btn" type="button" popovertarget="preview-accents">${logo(first)}<span class="visually-hidden">Main color:</span> <span>${capital(first)}</span>${icon("chevron-down")}</button>
<div id="preview-accents" popover><fieldset><legend class="visually-hidden">Main color</legend>${Object.keys(CLOUDS).map(cloud).join("")}</fieldset></div></div>
</div>
<iframe id="template" src="${url(pages[0][0])}" title="${escape(about(source).title)}"></iframe>
</div>
<div class="prose"><p>Full size: ${pages.map(([file, label]) => `<a href="${url(file)}">${label}</a>`).join(" · ")}</p></div>
<div class="snippets">\n${codes.join("")}</div>\n`;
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
    if (lang === "template") return template(text);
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
  const tokens = marked.lexer(content(source));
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

// The first example of a card, as a picture: nothing in it can be reached, sent, or found by its id.
// The names stay, for the scripts and the radio buttons, but no two cards share one.
function miniature(source, kit) {
  const example = read(source).match(/^```html demo\n([^]*?)^```/m)?.[1];
  return (
    example &&
    assets(example, kit)
      .replace(/\sname="/g, `$&mini-${posix.basename(source, ".md")}-`)
      .replace(/\s(id|for|form|href|src|popovertarget|commandfor|data-(suggest|words)|aria-(labelledby|describedby|controls))="[^"]*"/g, (attribute, name) =>
        /^\shref="[^"]*\.svg#|^\ssrc="[^"]*\.(svg|webp|jpg|png)"/.test(attribute) ? attribute : "",
      )
      .replace(/\s(popover|autofocus)(?=[\s>])/g, (_, name) => (name === "popover" ? " hidden" : ""))
  );
}

// The overview shows the components by family. The inventory itself is for those who work on Brume.
function overview() {
  const from = posix.dirname(PAGES[INVENTORY]);
  const kit = posix.join(posix.relative(from, "."), "brume/");
  const card = ([source, drawing]) => {
    const { title, lead } = about(source);
    const text = `<div><strong><a href="${posix.relative(from, PAGES[source])}">${escape(title)}</a></strong><small>${escape(lead)}</small></div>`;
    const view = miniature(source, kit);
    const preview = view ? `<div class="tiles-view tiles-mini" aria-hidden="true" inert><div>${view}</div></div>` : `<div class="tiles-view" aria-hidden="true">${icon(drawing)}</div>`;
    return `<li${facts([...classesOf(source), alsoCalled(source)].join(" "))}>${preview}${text}</li>`;
  };
  const families = Object.entries(FAMILIES);
  const group = ([family, cards]) =>
    `<section data-filters-group aria-labelledby="${slug(family)}">\n<div class="prose"><h2 id="${slug(family)}">${family}</h2></div>\n${tiles(Object.entries(cards).map(card))}</section>\n`;
  return {
    contents: families.map(([family]) => [slug(family), family]),
    body: `<div class="prose">
<h1 id="components">Components</h1>
<p>${CARDS.length} components, by use. Each page gives the HTML to copy, its rules and its variants.</p>
</div>
${filtered("component-list", "components", "Name, class or use", {}, CARDS.length, families.map(group).join(""))}`,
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
  const option = ([target, drawing]) => {
    const card = CARDS.includes(target);
    const { title, lead } = target === INVENTORY ? { title: "Components", lead: "All of them, by use." } : about(target);
    const classes = card ? classesOf(target) : [];
    const words = [...classes.slice(1), alsoCalled(target)].filter(Boolean).join(" ");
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

// The title of the page, beside the button that copies it all in Markdown.
function headed(body, source) {
  const [, title, rest] = body.match(/^<div class="prose">\n(<h1.*<\/h1>)\n([^]*)$/);
  return `<div class="page-head">
${title}
<div class="actions">
<button class="btn btn-quiet" type="button" data-copy="page-source" data-copied="Copied">${icon("copy")}Copy page</button>
<p class="visually-hidden" role="status"></p>
</div>
</div>
<div class="prose">
${rest}
<pre id="page-source" hidden>${escape(text(source))}</pre>`;
}

// The menu of the section, then the text beside the list of its titles.
function reading(source) {
  const { body, contents } = source === INVENTORY ? overview() : render(source);
  const section = sectionOf(source);
  return `<div class="page-section">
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
${headed(body, source)}${neighbours(source)}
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
</main>`;
}

// The first example of a card, live. The site has no server: a form that posts would leave for an error page.
const demo = (card) => assets(read(`docs/components/${card}.md`).match(/^```html demo\n([^]*?)\n```$/m)[1], "brume/").replaceAll("../../examples/", "examples/").replaceAll('method="post"', 'method="get"');
// What a visitor receives, compressed. A font already is.
function size(name) {
  const kit = join(OUT, "brume");
  if (name === "fonts/") return kilobytes(readdirSync(join(kit, name)).reduce((sum, file) => sum + statSync(join(kit, name, file)).size, 0));
  return /\.(css|js|svg)$/.test(name) ? kilobytes(gzipSync(readFileSync(join(kit, name)), { level: 9 }).length) : "Never";
}
const kilobytes = (bytes) => `${Math.round(bytes / 1000)} KB`;

function layout(source) {
  const page = PAGES[source];
  const { title, lead } = described(source);
  const root = relative(dirname(page), ".") || ".";
  const section = sectionOf(source);
  const home = source === HOME;
  // A template may have the name of a component: Calendar, Dashboard.
  const name = escape(section === "Templates" && source !== TEMPLATES ? `${title} | Templates` : title);
  const description = escape(lead).replaceAll('"', "&quot;");
  const address = `${SITE}/${home ? "" : page}`;
  const html = `<!DOCTYPE html>
<html lang="en" data-accent="cumulus">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${home ? name : `${name} | Brume`}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${address}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Brume">
<meta property="og:title" content="${name.replaceAll('"', "&quot;")}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${address}">
<meta property="og:image" content="${SITE}/logos/share.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Brume, a design system in plain HTML and CSS: twelve clouds, each in the color of its sky, above the same mist">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}/logos/icons/cumulus.ico" sizes="48x48">
<link rel="icon" href="${root}/logos/cumulus.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="${root}/logos/icons/cumulus.png">
<link rel="alternate" type="text/markdown" href="${home ? "llms.txt" : posix.basename(markdownPage(source))}">
<link rel="stylesheet" href="${root}/brume/brume.min.css">
<script src="${root}/brume/brume.min.js"></script>
<script src="${root}/brume/charts.min.js"></script>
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
<div class="theme" data-accent-switch hidden>
<button class="btn btn-quiet" type="button" popovertarget="site-accent">
${icon("palette")}
<span>Main color</span>
</button>
<div id="site-accent" popover>
<fieldset>
<legend class="visually-hidden">Main color</legend>
${Object.keys(CLOUDS).map((name) => `<label><input type="radio" name="site-accent" value="${name}"><img src="${root}/logos/${name}.svg" width="18" height="18" alt="">${capital(name)}</label>`).join("\n")}
</fieldset>
</div>
</div>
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
${home ? front({ icon, size, demo }) : reading(source)}
${search(source)}
</body>
</html>
`;
  const icons = new Set([...html.matchAll(/<use href="#icon-([\w-]+)"/g)].map(([, name]) => name));
  return html.replace(/<body[^>]*>/, (body) => `${body}\n${inlineSprite([...icons])}`);
}

rmSync(OUT, { recursive: true, force: true });
for (const copy of COPIES) cpSync(join(ROOT, copy), join(OUT, copy), { recursive: true });
// For the page of the icons only: apps receive `brume/icons.svg`.
writeFileSync(join(OUT, "tabler.svg"), sprite(tabler().map(({ name }) => name)));
minify(join(OUT, "brume"));
// The images of a mail live at the address of the app that sends it. Here, they are beside it.
for (const file of readdirSync(join(OUT, "mails"), { recursive: true }).filter((file) => file.endsWith(".html"))) {
  const path = join(OUT, "mails", file);
  writeFileSync(path, readFileSync(path, "utf8").replaceAll("https://example.org/static/mail/", ""));
}
// A template is written for an application: here, its addresses lead to the files of the site. Without a server,
// a form that posts would leave for an error page, and one that goes by itself would only undo the choice.
for (const file of readdirSync(join(OUT, "templates"), { recursive: true }).filter((file) => file.endsWith(".html"))) {
  const path = join(OUT, "templates", file);
  const html = readFileSync(path, "utf8");
  const still = html.replaceAll('method="post"', 'method="get"').replaceAll(" data-submit", "");
  writeFileSync(path, assets(still, "../../brume/", accentOf(html)));
}
for (const [source, page] of Object.entries(PAGES)) {
  mkdirSync(dirname(join(OUT, page)), { recursive: true });
  writeFileSync(join(OUT, page), layout(source));
  if (source !== HOME) writeFileSync(join(OUT, markdownPage(source)), text(source));
}
const everything = Object.keys(SECTIONS).flatMap(sources);
writeFileSync(
  join(OUT, "llms.txt"),
  `# Brume

> ${about("docs/introduction.md").lead}

Copy the HTML of a component as it is, and never edit the folder \`brume/\`. That folder carries the same component pages for the version of an application, with a guide: \`brume/AGENTS.md\`. All the pages below in one file: [llms-full.txt](${SITE}/llms-full.txt).

${Object.keys(SECTIONS).map((section) => `## ${section}\n\n${sources(section).map(listed).join("\n")}`).join("\n\n")}
`,
);
writeFileSync(join(OUT, "llms-full.txt"), everything.map(text).join("\n---\n\n"));
