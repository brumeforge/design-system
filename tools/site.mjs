// Builds the documentation site in _site/, with the same paths as the repository so that links work in both.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { Marked } from "marked";

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "_site");
const REPOSITORY = "https://github.com/brumeforge/design-system";

const PAGES = {
  "README.md": "index.html",
  "docs/direction-artistique.md": "docs/direction-artistique.html",
  "docs/technique.md": "docs/technique.html",
  "logos/README.md": "logos/index.html",
};
const COPIES = ["brume", "examples", "logos", "docs/maquettes", "site"];
const MENU = {
  Commencer: { "index.html": "Intégrer Brume", "docs/technique.html": "Technique" },
  Fondations: {
    "docs/direction-artistique.html": "Direction artistique",
    "examples/foundation.html": "Couleurs, texte, icônes",
    "logos/index.html": "Logos",
  },
  Maquettes: {
    "docs/maquettes/composants.html": "Composants",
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
  const hash = anchor ? `#${anchor}` : "";
  const from = posix.dirname(PAGES[source]);
  if (PAGES[target]) return posix.relative(from, PAGES[target]) + hash;
  if (COPIES.some((copy) => target.startsWith(`${copy}/`)) && !target.endsWith("/")) return href;
  return `${REPOSITORY}/tree/main/${target}${hash}`;
}

function render(source) {
  const marked = new Marked({
    walkTokens(token) {
      if (token.type === "link") token.href = resolve(token.href, source);
    },
    renderer: {
      heading({ tokens, depth, text }) {
        return `<h${depth} id="${slug(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
    },
  });
  // Wide blocks scroll on their own, so the keyboard must reach them.
  return marked
    .parse(readFileSync(join(ROOT, source), "utf8"))
    .replaceAll("<table>", '<div class="scroll" tabindex="0" role="region" aria-label="Tableau"><table>')
    .replaceAll("</table>", "</table></div>")
    .replaceAll("<pre>", '<pre tabindex="0">')
    .replaceAll("<th></th>", "<td></td>");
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
<fieldset class="segmented" data-theme-switch hidden>
<legend class="visually-hidden">Thème</legend>
<label><input type="radio" name="theme" value="auto">Auto</label>
<label><input type="radio" name="theme" value="light">Clair</label>
<label><input type="radio" name="theme" value="dark">Sombre</label>
</fieldset>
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
