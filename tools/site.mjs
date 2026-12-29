// Builds the documentation site in _site/, with the same paths as the repository so that links work in both.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { Marked, Renderer } from "marked";
import { escape, highlight } from "./highlight.mjs";
import { sprite } from "./icons.mjs";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "_site");
const REPOSITORY = "https://github.com/brumeforge/design-system";

const CARDS = readdirSync(join(ROOT, "docs/composants"))
  .filter((file) => file.endsWith(".md") && file !== "README.md")
  .map((file) => `docs/composants/${file}`);
const html = (source) => source.replace(/\.md$/, ".html");
const heading = (source) => readFileSync(join(ROOT, source), "utf8").match(/^# (.*)$/m)[1];

const PAGES = {
  "README.md": "index.html",
  "docs/direction-artistique.md": "docs/direction-artistique.html",
  "docs/technique.md": "docs/technique.html",
  "docs/composants/README.md": "docs/composants/index.html",
  "logos/README.md": "logos/index.html",
  ...Object.fromEntries(CARDS.map((card) => [card, html(card)])),
};
const COPIES = ["brume", "examples", "logos", "docs/maquettes", "site"];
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
  timeline: "timeline-event",
  tooltip: "tooltip",
  uptime: "heartbeat",
  video: "video",
};
const INVENTORY = readFileSync(join(ROOT, "docs/composants/README.md"), "utf8");
const FAMILIES = [...INVENTORY.matchAll(/^## \d+\. (.*)\n([^#]*)/gm)].map(([, family, rows]) => {
  const names = [...rows.matchAll(/^\| \[.*?\]\((.*?)\.md\)/gm)].map(([, name]) => name);
  return [family, Object.fromEntries(names.map((name) => {
    if (!CARD_ICONS[name]) throw new Error(`${name} has no icon in CARD_ICONS`);
    return [`docs/composants/${name}.html`, [heading(`docs/composants/${name}.md`), CARD_ICONS[name]]];
  }))];
});
const MENU = {
  Commencer: {
    "index.html": ["Intégrer Brume", "package"],
    "docs/technique.html": ["Technique", "tool"],
    "docs/composants/index.html": ["Composants", "list-check"],
  },
  Fondations: {
    "docs/direction-artistique.html": ["Direction artistique", "palette"],
    "examples/foundation.html": ["Couleurs, texte, icônes", "color-swatch"],
    "logos/index.html": ["Logos", "cloud"],
  },
  ...Object.fromEntries(FAMILIES),
  Maquettes: {
    "docs/maquettes/composants.html": ["Tous les composants", "components"],
    "docs/maquettes/journal-connexions.html": ["Écran complet", "device-desktop"],
  },
};

// What the quick search offers besides the components: these pages have no line that says what they are for.
const PURPOSES = {
  "index.html": "Copier le dossier, charger la feuille de style et le script.",
  "docs/technique.html": "JavaScript, htmx, politique de sécurité.",
  "docs/direction-artistique.html": "Ce qui est décidé, essayé, écarté.",
  "examples/foundation.html": "Le socle, en clair et en sombre.",
  "logos/index.html": "Les nuages, un par application.",
  "docs/composants/index.html": "Les composants livrés, prévus et à corriger.",
  "docs/maquettes/composants.html": "L’apparence validée, avant les fiches.",
  "docs/maquettes/journal-connexions.html": "Un journal des connexions, avec ses filtres et son graphique.",
};
const COMPONENTS = CARDS.map((card) => {
  const [, purpose, names] = readFileSync(join(ROOT, card), "utf8").split("\n\n");
  const classes = INVENTORY.split("\n").find((line) => line.includes(`(${posix.basename(card)})`)).split("|")[2];
  const [main, ...others] = classes.match(/[\w-]+/g);
  const words = [...others, names.match(/^<!-- Autres noms : (.*) -->$/)?.[1]].filter(Boolean).join(" ");
  return { page: html(card), name: heading(card), purpose, main, words };
}).sort((a, b) => a.name.localeCompare(b.name, "fr"));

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
  if (COPIES.some((copy) => target.startsWith(`${copy}/`)) && !target.endsWith("/")) return href;
  return `${REPOSITORY}/tree/main/${target}${hash}`;
}

// A whole screen does not fit in a card: it gets a page of its own, made from the HTML of the card.
function standalone(body, kit) {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Écran d’exemple | Brume</title>
<link rel="stylesheet" href="${kit}brume.css">
<script src="${kit}brume.js"></script>
<script src="${kit}charts.js"></script>
</head>
${body.replaceAll("/static/brume/", kit).replaceAll("/static/logo.svg", `${kit}../logos/stratus.svg`)}
</html>
`;
}

function render(source) {
  const kit = posix.join(posix.relative(posix.dirname(PAGES[source]), "."), "brume/");
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="${kit}icons.svg#${name}"/></svg>`;
  let snippets = 0;

  // The code of an example is folded under its result; a code alone is the content, so it shows.
  function snippet(text, language, folded) {
    const id = `code-${++snippets}`;
    const code = `<pre tabindex="0" id="${id}"><code>${highlight(text, language)}</code></pre>`;
    return `<div class="snippet">
${folded ? `<details><summary>${icon("chevron-right")}Code HTML</summary>${code}</details>` : code}
<button type="button" data-copy="${id}" data-copied="Copié">${icon("copy")}Copier</button>
<p class="visually-hidden" role="status"></p>
</div>\n`;
  }

  const marked = new Marked({
    walkTokens(token) {
      if (token.type === "link") token.href = resolve(token.href, source);
    },
    renderer: {
      heading({ tokens, depth, text }) {
        return `<h${depth} id="${slug(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      code({ text, lang = "" }) {
        const [language] = lang.split(" ");
        const screen = lang.match(/^html page (\S+)$/)?.[1];
        if (screen) {
          writeFileSync(join(OUT, dirname(PAGES[source]), `${screen}.html`), standalone(text, kit));
          return `<p><a href="${screen}.html">Ouvrir cet écran</a></p>\n${snippet(text, language, true)}`;
        }
        if (lang !== "html demo") return snippet(text, language, false);
        // The site has no server: a form that posts would leave for an error page.
        const live = text.replaceAll("/static/brume/", kit).replaceAll('method="post"', 'method="get"');
        return `<div class="snippets">\n<div class="snippets-result demo">${live}</div>\n${snippet(text, language, true)}</div>\n`;
      },
      table(token) {
        const table = Renderer.prototype.table.call(this, token).replaceAll("<th></th>", "<td></td>");
        return `<div class="scroll" tabindex="0" role="region" aria-label="Tableau">${table}</div>\n`;
      },
    },
  });
  return marked.parse(readFileSync(join(ROOT, source), "utf8"));
}

function menu(page, root) {
  const link = ([target, [label, icon]]) => {
    const current = target === page ? ' aria-current="page"' : "";
    const drawing = `<svg class="icon" aria-hidden="true"><use href="${root}/site/icons.svg#${icon}"/></svg>`;
    return `<li><a href="${posix.relative(posix.dirname(page), target)}"${current}>${drawing}${label}</a></li>`;
  };
  return Object.entries(MENU)
    .map(([title, links], index) => {
      const id = `site-menu-${index + 1}`;
      return `<p id="${id}">${title}</p>\n<ul aria-labelledby="${id}">${Object.entries(links).map(link).join("")}</ul>`;
    })
    .join("\n");
}

function search(page, root) {
  const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#${name}"/></svg>`;
  const text = (name, purpose) => `<span><strong>${escape(name)}</strong><small>${escape(purpose)}</small></span>`;
  const href = (target) => posix.relative(posix.dirname(page), target);
  const components = COMPONENTS.map(
    ({ page, name, purpose, main, words }) =>
      `<a role="option" href="${href(page)}" data-words="${words}">${icon("category")}${text(name, purpose)}<code>${main}</code></a>`,
  );
  const pages = Object.values(MENU)
    .flatMap(Object.entries)
    .filter(([target]) => PURPOSES[target])
    .map(([target, [name]]) => `<a role="option" href="${href(target)}">${icon("file-text")}${text(name, PURPOSES[target])}</a>`);
  return `<dialog class="dialog search" id="site-search" closedby="any" aria-label="Rechercher dans la documentation">
<div class="search-field">
${icon("search")}
<input type="text" role="combobox" aria-expanded="false" aria-controls="site-search-list" aria-autocomplete="list" aria-label="Composant, page ou action" placeholder="Rechercher" autocomplete="off" spellcheck="false" autofocus>
<button class="btn btn-quiet" type="button" command="close" commandfor="site-search">Fermer</button>
</div>
<div role="listbox" id="site-search-list" aria-label="Résultats">
<div role="group" aria-label="Composants">
${components.join("\n")}
</div>
<div role="group" aria-label="Pages">
${pages.join("\n")}
</div>
<div role="group" aria-label="Actions">
<button role="option" type="button" data-set-theme="light" data-words="jour light">${icon("sun")}<span><strong>Passer au thème clair</strong></span></button>
<button role="option" type="button" data-set-theme="dark" data-words="nuit dark">${icon("moon")}<span><strong>Passer au thème sombre</strong></span></button>
<button role="option" type="button" data-set-theme="auto" data-words="auto système">${icon("device-desktop")}<span><strong>Suivre le thème de l’appareil</strong></span></button>
</div>
</div>
<div class="search-none" role="status"><p hidden><strong>Rien pour « <span></span> »</strong> Essayez un autre mot, ou parcourez l’inventaire des composants.</p></div>
</dialog>`;
}

function layout(source, page) {
  const body = render(source);
  const title = body.match(/<h1[^>]*>(.*?)<\/h1>/)[1].replace(/<[^>]+>/g, "");
  const root = relative(dirname(page), ".") || ".";
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title === "Brume" ? "Brume, le design system de Brumeforge" : `${title} | Brume`}</title>
<link rel="icon" href="${root}/logos/stratus.svg">
<link rel="stylesheet" href="${root}/brume/brume.css">
<link rel="stylesheet" href="${root}/site/site.css">
<script src="${root}/brume/brume.js"></script>
<script src="${root}/brume/charts.js"></script>
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header>
<a class="brand" href="${root}/index.html"><img src="${root}/logos/stratus.svg" width="28" height="28" alt="">Brume</a>
<button class="btn search-open" type="button" command="show-modal" commandfor="site-search">
<svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#search"/></svg>
Rechercher
<kbd>Ctrl K</kbd>
</button>
<nav class="nav" aria-label="Documentation">
${menu(page, root)}
</nav>
<div class="theme" data-theme-switch hidden>
<button class="btn btn-quiet" type="button" popovertarget="site-theme">
<svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#device-desktop"/></svg>
<svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#sun"/></svg>
<svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#moon"/></svg>
<span>Thème</span>
</button>
<div id="site-theme" popover>
<fieldset>
<legend class="visually-hidden">Thème</legend>
<label><input type="radio" name="site-theme" value="auto"><svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#device-desktop"/></svg><span>Auto<small>Suit votre appareil</small></span></label>
<label><input type="radio" name="site-theme" value="light"><svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#sun"/></svg>Clair</label>
<label><input type="radio" name="site-theme" value="dark"><svg class="icon" aria-hidden="true"><use href="${root}/brume/icons.svg#moon"/></svg>Sombre</label>
</fieldset>
</div>
</div>
</header>
<main id="contenu" tabindex="-1">
${body}</main>
${search(page, root)}
</body>
</html>
`;
}

rmSync(OUT, { recursive: true, force: true });
for (const copy of COPIES) cpSync(join(ROOT, copy), join(OUT, copy), { recursive: true });
const menuIcons = Object.values(MENU).flatMap(Object.values).map(([, icon]) => icon);
writeFileSync(join(OUT, "site/icons.svg"), sprite([...new Set(menuIcons)]));
for (const [source, page] of Object.entries(PAGES)) {
  mkdirSync(dirname(join(OUT, page)), { recursive: true });
  writeFileSync(join(OUT, page), layout(source, page));
}
