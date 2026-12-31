// The front page of the site. Everything it shows is real: live components, whole screens in frames, sizes read from the files.
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { highlight } from "./highlight.mjs";
import { about, capital, CARDS, read, REPOSITORY, ROOT } from "./sources.mjs";

// The screens of the reel, each in its own color.
const TEMPLATES = {
  calendar: ["index", "cumulonimbus"],
  mail: ["message", "altostratus"],
  records: ["index", "cirrostratus"],
  "sign-in": ["index", "altocumulus"],
  dashboard: ["index", "cumulus"],
  blog: ["index", "nimbostratus"],
  settings: ["index", "stratocumulus"],
  errors: ["index", "pileus"],
  "first-steps": ["index", "lenticularis"],
  site: ["index", "cirrus"],
};
const missing = readdirSync(join(ROOT, "templates")).filter((name) => !TEMPLATES[name]);
if (missing.length) throw new Error(`The reel of tools/front.mjs lacks ${missing.join(", ")}`);

// In the order of the sky, from the highest to the lowest: the place of a cloud comes from its rank.
const SKY = ["cirrus", "cirrocumulus", "cirrostratus", "altocumulus", "altostratus", "lenticularis", "cumulonimbus", "pileus", "nimbostratus", "cumulus", "stratocumulus", "stratus"];

const COUNT = CARDS.length;
const SCREENS = Object.keys(TEMPLATES).length;
const ICONS = read("brume/icons.svg").match(/<symbol /g).length;

export const FRONT = {
  name: "Brume, a design system in plain HTML and CSS",
  lead: `${COUNT} components and ${SCREENS} whole screens, for day and night. Copy one folder, write the HTML, and pick the cloud your app will wear.`,
};

const each = (all, html) => all.map(html).join("\n");
const hidden = (text) => `<span class="visually-hidden">${text}</span>`;

const COMPONENTS = {
  table: ["Table", "board-main", () => `<form class="table">
<div class="table-bar">
<p role="status" data-one="1 boat selected" data-other="{n} boats selected">4 boats</p>
<div class="actions"><button class="btn" type="button">Reserve</button><button class="btn" type="button">Send to repair</button></div>
</div>
<table>
<caption class="visually-hidden">Boats</caption>
<thead><tr><th scope="col" class="table-select"><label class="check"><input type="checkbox" data-select-all>${hidden("Select all")}</label></th><th scope="col">Boat</th><th scope="col">Berth</th><th scope="col">Next outing</th><th scope="col">State</th></tr></thead>
<tbody>
${each(
  [
    ["Marsh Heron", "Sailing dinghy, 4 people", "A12", "Today, 2:00 PM", '<span class="badge badge-success">Ready</span>', " checked"],
    ["Old Friend", "Rowing boat, 3 people", "A14", "Tomorrow, 9:30 AM", '<span class="badge badge-warning">Oars missing</span>'],
    ["Petrel", "Keelboat, 6 people", "C03", "Sat, May 22", '<span class="badge badge-success">Ready</span>'],
    ["Blue Hour", "Kayak, 2 people", "B07", "None", '<span class="badge badge-danger">Leaking</span>'],
  ],
  ([name, kind, berth, outing, state, checked = ""]) =>
    `<tr><td class="table-select"><label class="check"><input type="checkbox" name="boat"${checked}>${hidden(`Select ${name}`)}</label></td><th scope="row">${name}<small>${kind}</small></th><td>${berth}</td><td data-label="Next:">${outing}</td><td>${state}</td></tr>`,
)}
</tbody>
</table>
</form>`],
  timeline: ["Timeline", "board-side", () => `<div class="timeline">
<h4>Today</h4>
<ol>
<li><time datetime="11:20">11:20</time><div><p><strong>Marsh Heron is back</strong></p><p>By Ines Duarte, 40 minutes early</p></div></li>
<li><time datetime="09:05">9:05</time><div><p><strong>Leak reported <span class="badge badge-danger">Blue Hour</span></strong></p><p>By Tom Weller, with 2 photos</p></div></li>
<li><time datetime="08:30">8:30</time><div><p><strong>Slipway open</strong></p><p>Wind 9 knots, from the west</p></div></li>
</ol>
<h4>Yesterday</h4>
<ol>
<li><time datetime="18:45">18:45</time><div><p><strong>Season pass renewed</strong></p><p>By Hana Okafor, until April 2028</p></div></li>
</ol>
</div>`],
  video: ["Video", "board-main", (demo) => demo("video")],
  thread: ["Message thread", "board-side", (demo) => demo("thread")],
  file: ["File upload", "board-side", (demo) => demo("file")],
  switch: ["Switch", "board-side", () => each(
    [
      ["Storm warnings", "By text message, at any hour", " checked"],
      ["Outing reminders", "The evening before", " checked"],
      ["News of the club", "On the first Monday of the month", ""],
    ],
    ([name, when, checked]) => `<label class="switch"><input type="checkbox" role="switch"${checked}><span>${name}<span class="hint">${when}</span></span></label>`,
  )],
  avatar: ["Avatar", "board-side", () => `<ul class="rows">
${each(
  [
    ["HO", "Hana Okafor", "Skipper", ""],
    ["TW", "Tom Weller", "Crew", ""],
    ["Y", "Youth crew", "Group of 12 people", " avatar-group"],
  ],
  ([initials, name, role, group]) => `<li><div><span class="avatar${group}" aria-hidden="true">${initials}</span><strong>${name}</strong><p>${role}</p></div><button class="btn" type="button">Call${hidden(` ${name}`)}</button></li>`,
)}
</ul>`],
};

const chart = (kind, name, head, rows, more = "") => `<figure class="chart" data-chart="${kind}"${more}>
  <figcaption>
    <h3>${name}</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="${name}, as a table">
    <table>
      <thead>
        <tr>${head}</tr>
      </thead>
      <tbody>
${rows}
      </tbody>
    </table>
  </div>
</figure>`;
const value = (number) => `<td data-value="${number}">${number}</td>`;

// The reservations of a boat club: this year, and the year before.
const WEEKS = [["Mar 1", 38, 31], ["Mar 8", 44, 36], ["Mar 15", 41, 39], ["Mar 22", 57, 42], ["Mar 29", 63, 51], ["Apr 5", 82, 58], ["Apr 12", 91, 66], ["Apr 19", 78, 71], ["Apr 26", 104, 69], ["May 3", 118, 84], ["May 10", 109, 92], ["May 17", 131, 95]];
const reservations = (weeks) =>
  chart(
    "lines",
    "Reservations each week",
    '<th scope="col">Week</th><th scope="col">2027</th><th scope="col" data-series="previous">2026</th>',
    each(weeks, ([day, now, before]) => `        <tr><th scope="row" data-short="${day}">Week of ${day}</th>${value(now)}${value(before)}</tr>`),
  );

// From 7:00 to 20:00, each day: the evenings of the week, the middle of the day at the weekend.
const OUTINGS = {
  Mon: [0, 0, 1, 2, 0, 0, 1, 2, 2, 4, 6, 7, 6, 4],
  Tue: [0, 1, 2, 0, 0, 1, 2, 1, 3, 5, 7, 8, 6, 4],
  Wed: [1, 2, 0, 0, 1, 2, 4, 6, 7, 7, 6, 8, 7, 4],
  Thu: [2, 0, 0, 1, 2, 0, 1, 2, 4, 6, 8, 7, 5, 5],
  Fri: [0, 0, 1, 2, 0, 1, 2, 2, 4, 7, 9, 9, 8, 6],
  Sat: [5, 9, 13, 16, 17, 16, 14, 11, 7, 5, 4, 2, 0, 1],
  Sun: [6, 8, 12, 15, 16, 16, 12, 9, 6, 5, 2, 0, 1, 2],
};
const HEAT = chart(
  "heat",
  "When boats go out",
  `<th scope="col">Day</th>${each(OUTINGS.Mon, (_, hour) => `<th scope="col">${hour + 7}:00</th>`)}`,
  each(Object.entries(OUTINGS), ([day, hours]) => `<tr><th scope="row">${day}</th>${hours.map(value).join("")}</tr>`),
  ' data-less="Fewer" data-more="More" data-unit="outings"',
);
const RANKING = `<h3 id="front-boats">The boats people ask for</h3>
<table class="ranking" aria-labelledby="front-boats">
<caption class="visually-hidden">Reservations of the season, boat by boat</caption>
<tbody>
${each([["Marsh Heron", 214], ["Petrel", 187], ["Old Friend", 121], ["Blue Hour", 96], ["Windfall", 41]], ([name, count]) => `<tr><th scope="row">${name}</th>${value(count)}</tr>`)}
</tbody>
</table>`;

// `icon`, `size` and `demo` come from the builder: an icon of the page, what a file of the kit weighs, the first example of a card.
export function front({ icon, size, demo }) {
  const strip = (id, title, text, [href, label], content, look = "") => `<section class="band${look}" aria-labelledby="${id}">
<div class="band-intro">
<h2 id="${id}">${title}</h2>
<p>${text}</p>
<a class="link" href="${href}">${label}${icon("chevron-right")}</a>
</div>
${content}
</section>`;

  const cloud = (name) =>
    `<label><input type="radio" name="sky" value="${name}" data-logo="logos/${name}.svg"${name === "cumulus" ? " checked" : ""}><img src="logos/clouds/${name}.svg" width="64" height="60" alt=""><span>${capital(name)}</span></label>`;
  const near = '<img class="sky-cloud" src="logos/clouds/cumulus.svg" width="64" height="60" alt="">';

  const files = [
    ["brume.min.css", "Every component, both themes and the twelve main colors. The readable file is next to it."],
    ["brume.min.js", "Menus, dialogs, uploads, players. Without it, pages still read and forms still post."],
    ["charts.min.js", "Draws the charts. Only the pages that have some load it."],
    ["icons.svg", `${ICONS} icons, in the color of the text around them.`],
    ["fonts/", "Geist and JetBrains Mono: a page loads the ones it uses. No request leaves for another server."],
    ["docs/", `The rules of the ${COUNT} components, for the exact version you copied.`],
    ["check.py", 'Reads your pages and names each class or rule they get wrong. See <a href="docs/check-html.html">Check your HTML</a>.'],
    ["AGENTS.md", 'The way in for AI agents: they copy the right HTML instead of guessing it. Online, they read <a href="llms.txt">llms.txt</a>.'],
  ];

  const main = `<main id="content" class="site page-wide">
<section class="sky" aria-labelledby="front-title">
<div>
<h1 id="front-title">Web apps with a face of their own, in plain HTML</h1>
<p>Brume is a design system: ${FRONT.lead}</p>
<div class="actions"><a class="btn" href="docs/installation.html">Get started</a><a class="link" href="docs/components/index.html">See the components</a></div>
<p class="hint">Try one here: the whole page takes its color.</p>
</div>
<form class="sky-clouds" data-accent-switch hidden>
<fieldset>
<legend class="visually-hidden">Main color of the page</legend>
${each(SKY, cloud)}
</fieldset>
</form>
${near}
<div class="sky-lift">
<div class="frame"><iframe src="templates/dashboard/index.html" title="A dashboard made with Brume" inert></iframe></div>
<p>A live page, not a picture: <a href="docs/templates/dashboard.html">the dashboard</a>, one of the ${SCREENS} templates.</p>
</div>
</section>
${strip(
  "front-components",
  `${COUNT} components that belong together`,
  "Same spacing, same states, same keyboard, from the table to the video player. They all work here: tick a row, drop a file, play the film.",
  ["docs/components/index.html", "All components"],
  `<div class="board board-plain">
${each(Object.entries(COMPONENTS), ([card, [name, place, content]]) => `<section class="${place}">\n<h3><a href="docs/components/${card}.html">${name}</a></h3>\n${content(demo)}\n</section>`)}
</div>`,
)}
${strip(
  "front-charts",
  "Write a table, get a chart",
  "The figures stay in the page, for people, screen readers and search engines alike. Brume draws them, in the color of your app.",
  ["docs/components/chart.html", "All charts"],
  `<div class="split split-aside">
<div class="snippet"><pre tabindex="0" id="front-chart-code"><code>${highlight(reservations(WEEKS.slice(0, 3)), "html")}</code></pre>
<button type="button" data-copy="front-chart-code" data-copied="Copied">${icon("copy")}Copy</button>
<p class="visually-hidden" role="status"></p></div>
<div>${reservations(WEEKS)}</div>
</div>
<div class="split">
<div>${HEAT}</div>
<div>${RANKING}</div>
</div>`,
  " band-muted",
)}
${strip(
  "front-night",
  "Day and night, from the same HTML",
  "Each color has its value for the night, and tests check the contrast of both. Slide to see the sun go down.",
  ["docs/dark-mode.html", "Dark mode"],
  `<div class="compare">
<iframe src="templates/calendar/index.html" title="A calendar in the light theme" data-theme="light" loading="lazy" inert></iframe>
<iframe src="templates/calendar/index.html" title="The same calendar in the dark theme" data-theme="dark" loading="lazy" inert></iframe>
<input type="range" min="0" max="100" value="55" aria-label="Share of the light theme" hidden>
<span aria-hidden="true">${icon("sun")}${icon("moon")}</span>
</div>`,
)}
${strip(
  "front-templates",
  "Start from a whole screen",
  `${SCREENS} templates, each in the color of its own cloud. Copy the page, change the words, keep the rest.`,
  ["docs/templates/index.html", "All templates"],
  `<ul class="reel" tabindex="0" aria-label="Templates">
${each(Object.entries(TEMPLATES), ([name, [file, color]]) => {
  const { title, lead } = about(`docs/templates/${name}.md`);
  return `<li data-accent="${color}"><a href="docs/templates/${name}.html"><strong>${title}</strong><small>${lead}</small></a><iframe src="templates/${name}/${file}.html" title="${title}" data-accent="${color}" data-logo="logos/${color}.svg" loading="lazy" inert></iframe></li>`;
})}
</ul>`,
)}
<section class="band band-muted" aria-labelledby="front-folder">
<div class="split split-aside">
<div class="band-intro">
<h2 id="front-folder">One folder, and it is yours</h2>
<p>No account, no package, no build. Django, Rails, Go or PHP serve the same files, and your copy keeps working whatever happens here.</p>
<p>Every change is checked in Chromium, Firefox and Safari’s engine: keyboard, contrast, small screens, no JavaScript.</p>
<a class="link" href="docs/installation.html">Installation${icon("chevron-right")}</a>
</div>
<div class="table table-plain"><table>
<caption class="visually-hidden">What an application loads and reads</caption>
<thead><tr><th scope="col">In <code>brume/</code></th><th scope="col">What it is for</th><th scope="col" class="number">Sent</th></tr></thead>
<tbody>
${each(files, ([name, role]) => `<tr><th scope="row"><code>${name}</code></th><td>${role}</td><td class="number" data-label="Sent:">${size(name)}</td></tr>`)}
</tbody>
</table></div>
</div>
</section>
<section class="sky sky-end" aria-labelledby="front-end">
<div>
<h2 id="front-end">Two lines, and the mist lifts</h2>
<div class="snippet"><pre tabindex="0" id="front-install"><code>${highlight('<link rel="stylesheet" href="/static/brume/brume.min.css">\n<script src="/static/brume/brume.min.js"></script>', "html")}</code></pre>
<button type="button" data-copy="front-install" data-copied="Copied">${icon("copy")}Copy</button>
<p class="visually-hidden" role="status"></p></div>
<div class="actions"><a class="btn" href="docs/installation.html">Get started</a><a class="link" href="docs/first-page.html">Write your first page</a></div>
</div>
${near}
</section>
</main>`;

  const links = {
    "Getting started": { Installation: "docs/installation.html", "Your first page": "docs/first-page.html", Theming: "docs/theming.html", Production: "docs/production.html" },
    Build: { Components: "docs/components/index.html", Templates: "docs/templates/index.html", Icons: "docs/icons.html", Logos: "docs/logos.html" },
    "AI agents": { Guide: "docs/ai-agents.html", "llms.txt": "llms.txt", "llms-full.txt": "llms-full.txt" },
    Project: { "Source code": REPOSITORY, Changelog: "docs/changelog.html", Contributing: "docs/contributing.html" },
  };
  const footer = `<footer class="page-footer">
<nav aria-label="Footer">
${each(Object.entries(links), ([title, all], index) => `<div><p id="front-links-${index + 1}">${title}</p><ul aria-labelledby="front-links-${index + 1}">${each(Object.entries(all), ([label, href]) => `<li><a href="${href}">${label}</a></li>`)}</ul></div>`)}
</nav>
<div>
<p><img src="logos/cumulus.svg" width="20" height="20" alt="">Brume, MIT license</p>
<ul><li><a href="docs/accessibility.html">Accessibility</a></li><li><a href="docs/license.html">License</a></li></ul>
</div>
</footer>`;
  return `${main}\n${footer}`;
}
