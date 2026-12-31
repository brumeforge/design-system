# AGENTS.md

This file provides guidance to coding agents (Claude Code, Codex…) working in this repository.

Brume is a design system for web apps: plain CSS, a little JavaScript, fonts and icons, in `brume/`. Apps copy that
folder as is and write the HTML themselves. No package, no build step on their side. To use Brume in an app, read
`README.md`; this file is about working on Brume itself.

## Commands

```sh
npm ci && npx playwright install
npm run site     # builds the documentation in _site/
npm run build    # after a change of card, icon, colour or dependency: refreshes brume/docs, icons.svg, fonts, licences and mails
npm test         # builds the site, serves it, runs Playwright in Chromium, Firefox and WebKit

# After a change of look: the screens of README.md, in both themes. Look at them before committing.
npm run site && PORT=8931 node tools/readme.mjs

# One file, one browser, one test
PORT=8931 npx playwright test tests/btn.spec.js --project=chromium -g "part of the test name"

# Contact sheets of a card: light, dark and forced colours, at 1200 and 320 px
PORT=8931 node .claude/skills/component/scripts/shots.mjs _site/docs/components/btn.html
```

- There is no linter. CI (`.github/workflows/test.yml`) runs `npm run build && git diff --exit-code`, then the tests of
  each browser in several shards, in the image of Playwright. Its version must follow the one of `package-lock.json`.
- Several worktrees often run at once: give each its own `PORT` (default 8930), or the tests fail to start.
- The site is deployed to GitHub Pages on every push to `main`.

## How it fits together

A component is three things that must agree:

1. **the look**, one block in `@layer brume.components` of `brume/brume.css`;
2. **the HTML contract**, its card `docs/components/<name>.md`: example, contract, numbered rules (`BTN-02`);
3. **the proof**, `tests/<name>.spec.js`, which runs on the examples of the card.

`tools/site.mjs` links them. It turns the Markdown into `_site/`, with the same paths as the repository, and each
` ```html demo ` block into a live example with its code folded under it. So an example is at once documentation, test
fixture and the code people copy. A ` ```html page <name> ` block, a whole screen, becomes a page of its own.
`tests/site.spec.js` checks every page: links, strict security policy, 320 px, axe in both themes.

The sections of the site and their pages, `docs/*.md` and `docs/templates/*.md`, are listed in `SECTIONS` of `tools/site.mjs`. The components come
from the tables of `docs/components/README.md` (families, order) and from `CARD_ICONS`: a new card needs both, or the
build fails. A page asks for a generated list with a comment, `<!-- colors -->`: see `LISTS`.
The front page is the one page without Markdown: `tools/front.mjs` writes its HTML, with figures and sizes
read from the files. It has no menu on the left, and models read `llms.txt` instead.

`brume/check.py` checks the HTML of an app. Its table `CHECKS` holds one line for each requirement that the HTML is enough to
judge, and `tests/check-html.cases.mjs` one wrong HTML for each line. A contract or a rule that changes changes its line too.

The CSS has three layers: `brume.tokens`, `brume.base` (bare elements and `.prose`), `brume.components`. An app's own CSS
always wins without `!important`.

`brume.js` loads in `<head>` without `defer`, so that a forced theme applies before the first paint. It listens on
`document` and is switched on by `data-…` attributes: HTML inserted later by htmx works without setup. It holds no
visible text: words come from the HTML, so the kit has no language. `charts.js` draws the charts from the tables of the
page, and only pages with charts load it.

The templates, whole screens to copy, are complete files in `templates/<name>/`, with the addresses of an app (`/static/brume/`,
`/static/logo.svg`). A ` ```template ` block lists them in a page of `docs/templates/`, which shows them in a
[preview](docs/components/preview.md). They use delivered components only: a missing piece goes to Brume first.

Mails are apart, in `mails/<cloud>/`: complete files, HTML and plain text, that an app takes from the folder of its cloud.
`tools/mails.mjs` writes them during `npm run build`, with the colours of `brume.css`; never edit them by hand.
`mails/images.py` draws their images, to run again when a logo or an accent changes. A ` ```mail ` block shows
one in a page of `docs/templates/`, with its code. ` ```mail colors ` shows it in the colour of each logo.

## Rules

- **Apps depend on Brume, never the reverse.** No app name, data or business rule in the code, the cards, the tests, the
  commits or the pull requests. Restate a need that comes from an app in general terms.
- **Strict security policy.** No inline script, inline style, `style` attribute or `data:` font, anywhere. The test
  server enforces it.
  One exception: the mails, which no app serves as a page and whose readers only trust inline styles.
- **Works without JavaScript** wherever the platform allows it. State lives in HTML attributes (`aria-current`,
  `aria-busy`…), not in classes.
- **Colours only through tokens**, chosen by role. A missing token is a design decision: ask first.
- **The main colour of an app is the one of its logo**, everywhere: menu, buttons, links, selection, charts of one series. It is
  darkened only when the contrast asks for it. Red, amber and green stay reserved for states, and
  information stays blue whatever the logo. From two series on, or
  beside a state, a chart uses the fixed palette instead.
- **A face of its own, never neutral.** Between a neutral proposal and one with character, take the one with character. It
  belongs to the frame of the page: the data inside stays quiet.
- **Read `docs/direction-artistique.md` before drawing anything.** It lists the decisions and what was already turned
  down. Do not propose a rejected direction again.
- **Designing, adding or changing a component goes through `.claude/skills/component/SKILL.md`**: proposal shown first,
  checks, review.
- **Never touch `brume/VERSION`, `brume/SHA256SUMS` or the `.min` files in a branch**: every pull request would conflict
  with the others. Only a release changes them. The site minifies its own copy, so the tests run on what apps load, and
  `tests/minify.spec.js` limits its weight.
- If the HTML of apps must change, add the HTML before and after to `CHANGELOG.md`, under `## Unreleased`, at the top. The
  release gives that section its number.

## Merging and releasing

Several pull requests are often open at once. One that has no conflict is merged as it is, even behind `main`:
`gh pr merge <n> --rebase`. Rebase only to solve a conflict. The tests of `main` check the result: if they fail, fix that
first.

A release is made on the user's request, from an up-to-date `main`:

```sh
npm run release -- minor    # or patch, major: version, minified files, checksums, changelog, commit and tag; pushes nothing
```

Corrections only: `patch`. Something new: `minor`. HTML that apps must change: `minor` before 1.0, `major` after. The command
prints the push to run.

## Documentation

The site is the first user of Brume. If a page cannot be built with Brume, Brume is what lacks something.

- **Only Brume.** No CSS of its own, no `<style>`, no throwaway class. When something is missing, in this order: use an
  existing component, drop the effect, or add the component to Brume through the skill. `examples/foundation.css` is older than
  this rule and on its way out: never add a line to it.
- **Its own rules apply to it.** The site follows the numbered rules of the cards it publishes: page layout, menu,
  heading order, waiting states.
- **English only**: `README.md`, pages, cards, examples, search. Issues and pull requests stay in French.
- **Two levels of navigation.** The bar holds the four sections: Getting started, Foundations, Components, Templates. The
  menu on the left holds the pages of the section, under titles, each with its icon. A section with two entries is not
  finished.
- **The pages that every open source project has**, under their usual names: Installation, Theming, Dark mode, Browser
  support, Upgrading, Changelog, Contributing… A reader must not have to guess what a title means.
- **Nothing leaves the documentation.** Every page has the header, the menu and the search. No standalone HTML page:
  colours, type and icons are ordinary pages. A full screen that cannot fit in a card is a template, shown inside a page
  of the site with its size, theme and main colour to choose.
- **A long list has filters**: colours, icons, logos.
- **Written for the reader, not as a log.** A page says how things are. What was tried, turned down or is still to do
  belongs in `docs/direction-artistique.md`, `docs/recherche/`, `CHANGELOG.md` or an issue.
- **Every variant is visible.** A card shows all the variants and states of its component, live. A class or a state that
  exists in `brume.css` and appears in no example is a gap in the card.
- **One way to write the HTML.** Examples are minimal, complete, and use delivered components only. `id`s and radio
  `name`s are unique in the page.
- **One source for each fact.** Generate a list (icons, tokens, components) from the files that define it; never copy it
  by hand.

### For language models

Agents work in an app, not on the site. What they need travels with the kit, and everything comes from the same Markdown.

- The Markdown source of each page is served next to it, `<page>.md`, and a button copies it. `llms.txt` lists the pages
  with one line each, `llms-full.txt` holds them all. All three are generated, never written by hand.
- `brume/` carries a short guide and the cards, so that an agent reads the rules of the version it has, offline.
- Cards share one outline: what it is for and what to take instead, the minimal HTML, variants, contract, rules, common
  mistakes. One card must be enough to use its component. Keep it short: whole screens belong to the templates.
- Never rely on a picture, a colour or a live example alone to state a rule: a model reads the text only.

### Images, sound and video in examples

Use the works that other documentations use, never something generated for the project: no synthetic voice, no drawn
stand-in, no screenshot of Brume as a "photo".

| Need | Source | Licence |
|---|---|---|
| Video | *Big Buck Bunny*, a short excerpt | CC BY 3.0, credit « © 2008, Blender Foundation / www.bigbuckbunny.org » |
| Sound | *The Open Goldberg Variations*, Kimiko Ishizaka | CC0 |
| Speech | The first words on the Moon, NASA | Public domain |
| Photos, portraits | A public domain or CC0 collection | To check for each file |

- Files live in the repository, cut and compressed (a few hundred KB each): the strict policy and the tests allow no
  other host.
- Read the licence at the source before adding a file, and record title, author, licence and URL next to it.
- Captions and alternative texts describe what is really seen and heard.
