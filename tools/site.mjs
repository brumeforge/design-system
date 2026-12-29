// Builds the documentation site in _site/, with the same paths as the repository so that links work in both.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { Marked, Renderer } from "marked";
import { highlight } from "./highlight.mjs";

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
const MENU = {
  Commencer: { "index.html": "Intégrer Brume", "docs/technique.html": "Technique" },
  Fondations: {
    "docs/direction-artistique.html": "Direction artistique",
    "examples/foundation.html": "Couleurs, texte, icônes",
    "logos/index.html": "Logos",
  },
  Composants: {
    "docs/composants/index.html": "Inventaire",
    ...Object.fromEntries(CARDS.map((card) => [html(card), heading(card)])),
  },
  Maquettes: {
    "docs/maquettes/composants.html": "Tous les composants",
    "docs/maquettes/journal-connexions.html": "Écran complet",
  },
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

function menu(page) {
  const link = ([target, label]) => {
    const current = target === page ? ' aria-current="page"' : "";
    return `<li><a href="${posix.relative(posix.dirname(page), target)}"${current}>${label}</a></li>`;
  };
  return Object.entries(MENU)
    .map(([title, links]) => `<h2>${title}</h2>\n<ul>${Object.entries(links).map(link).join("")}</ul>`)
    .join("\n");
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
</head>
<body>
<a class="skip" href="#contenu">Aller au contenu</a>
<header>
<a class="brand" href="${root}/index.html"><img src="${root}/logos/stratus.svg" width="28" height="28" alt="">Brume</a>
<nav aria-label="Documentation">
${menu(page)}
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
</body>
</html>
`;
}

rmSync(OUT, { recursive: true, force: true });
for (const copy of COPIES) cpSync(join(ROOT, copy), join(OUT, copy), { recursive: true });
for (const [source, page] of Object.entries(PAGES)) {
  mkdirSync(dirname(join(OUT, page)), { recursive: true });
  writeFileSync(join(OUT, page), layout(source, page));
}
