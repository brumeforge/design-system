import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { RIGHT, WRONG } from "./check-html.cases.mjs";

const ROOT = join(import.meta.dirname, "..");
const check = (args, input) => {
  const { status, stdout, stderr } = spawnSync("python3", [join(ROOT, "brume/check.py"), ...args], { cwd: test.info().outputDir, input, encoding: "utf8" });
  return { status, lines: stdout.split("\n").filter(Boolean), stderr };
};
const checkHtml = (html) => check(["-"], html);

test.skip(({ browserName }) => browserName !== "chromium", "The command opens no browser: once is enough.");
test.beforeEach(({}, testInfo) => mkdirSync(testInfo.outputDir, { recursive: true }));

test("a class that Brume does not have is reported with its line", () => {
  const { status, lines } = checkHtml('<p>Hello</p>\n<b class="btn btn-blue">Save</b>\n<span\n  class="badge badge-new">New</span>\n');
  expect(lines).toEqual(['stdin:2  class  unknown class "btn-blue"', 'stdin:3  class  unknown class "badge-new"']);
  expect(status).toBe(1);
});

test("the classes of Brume and the ones of the application are left alone", () => {
  // `period-value` is only in brume.js.
  const { status, lines } = checkHtml(
    '<div class="invoice-table js-btn visually-striking"><button class="btn btn-primary" type="submit">Save profile</button><span class="period-value">Today</span></div>',
  );
  expect(lines).toEqual([]);
  expect(status).toBe(0);
});

test("a component whose name alone is not a class is known too", () => {
  expect(checkHtml('<body class="page-tpo">').lines).toEqual(['stdin:1  class  unknown class "page-tpo"']);
});

test("what is not HTML of the page is not read", () => {
  expect(checkHtml('<!-- <b class="btn-blue"></b> --><script>"<b class=\\"btn-blue\\">"</script>').lines).toEqual([]);
});

test("files and folders are read, and each problem names its file", () => {
  const folder = test.info().outputPath("pages");
  mkdirSync(join(folder, "admin"), { recursive: true });
  writeFileSync(join(folder, "home.html"), '<b class="btn-blue"></b>');
  writeFileSync(join(folder, "admin/people.html"), '\n<b class="btn-red"></b>');
  writeFileSync(join(folder, "notes.txt"), '<b class="btn-green"></b>');
  const expected = ['pages/admin/people.html:2  class  unknown class "btn-red"', 'pages/home.html:1  class  unknown class "btn-blue"'];
  expect(check(["pages"]).lines).toEqual(expected);
  expect(check(["pages/admin/people.html", "pages/home.html"]).lines).toEqual(expected);
});

// In a continuous integration, a wrong path would otherwise pass for a clean application.
test("a path without any HTML is an error, not a success", () => {
  mkdirSync(test.info().outputPath("empty"));
  for (const path of ["empty", "missing.html"]) {
    const { status, stderr } = check([path]);
    expect(status).toBe(2);
    expect(stderr).toContain(path);
    expect(stderr).not.toContain("Traceback");
  }
});

test("an empty standard input is an error: the page did not arrive", () => {
  expect(check(["-"], "\n")).toMatchObject({ lines: [], status: 2, stderr: expect.stringContaining("standard input") });
});

// A `view` block compares variants side by side: it is not a screen.
test("every example of the cards passes, and every template", () => {
  const folder = test.info().outputPath("examples");
  mkdirSync(folder);
  let count = 0;
  for (const file of readdirSync(join(ROOT, "docs/components"))) {
    for (const [, html] of readFileSync(join(ROOT, "docs/components", file), "utf8").matchAll(/^```html (?:demo|page)[^\n]*\n([^]*?)^```/gm)) {
      writeFileSync(join(folder, `${file}-${(count += 1)}.html`), html);
    }
  }
  expect(count).toBeGreaterThan(200);
  const [firstPage] = readFileSync(join(ROOT, "docs/first-page.md"), "utf8").match(/<!DOCTYPE html>[^]*?<\/html>/);
  writeFileSync(join(folder, "first-page.html"), firstPage);
  expect(check(["examples", join(ROOT, "templates")])).toMatchObject({ lines: [], status: 0 });
});

const page = (first, layout = "page-top") => `<body class="${layout}">\n${first}\n<main id="content"><h1>Orders</h1></main></body>`;
const SKIP = '<a class="skip-link" href="#content">Skip to content</a>';
const CASES = {
  "BTN-01": {
    right: [
      '<button class="btn btn-primary">Save</button><dialog><button class="btn btn-primary">Delete</button></dialog><div popover><button class="btn btn-primary">See people</button></div>',
      '<button class="btn btn-primary">Save</button><div hidden><button class="btn btn-primary">Send</button></div>',
      '<button class="btn btn-primary">Save</button><template><button class="btn btn-primary">Send</button></template>',
    ],
    wrong: [
      '<button class="btn btn-primary">Save</button>\n<a class="btn btn-primary" href="/new">New order</a>',
      // The end tag of <li> is optional.
      '<div popover><ul><li>One</ul></div><button class="btn btn-primary">Save</button>\n<button class="btn btn-primary">Send</button>',
    ],
  },
  "BTN-06": {
    right: [
      '<button aria-label="Copy the address"><svg></svg></button>',
      '<button><svg></svg><b>Copy</b></button>',
      '<button><img src="harbor.webp" alt="The harbor"></button>',
      '<span id="close">Close</span><button aria-labelledby="close"><svg></svg></button>',
      '<button x-text="label"></button><button :aria-label="label"></button>',
      '<input class="btn" type="submit" value="Save">',
    ],
    wrong: [
      '\n<button class="btn btn-icon"><svg><title>Copy</title></svg></button>',
      '\n<a class="btn" href="/new"><span class="visually-hidden">New order</span></a>',
      '\n<button aria-label=""><span aria-hidden="true">x</span></button>',
      '\n<button><span hidden>Copy</span></button>',
      '\n<button><img src="copy.svg" alt="Copy" aria-hidden="true"></button>',
    ],
  },
  "BTN-07": {
    right: ['<a class="btn" href="/log">See the log</a>', '<a class="btn" href="">Try again</a>', '<a class="btn" download data-viewer-file="Download">Download</a>'],
    wrong: ['\n<a class="btn">Delete</a>', '\n<a class="btn" href="#">Delete</a>'],
  },
  "LIE-05": {
    right: ['<a href="#example">See the example</a>', '<div aria-hidden="true"><a></a></div>', '<a href>Again</a><a :href="url">See</a><svg><a xlink:href="/log">See</a></svg>'],
    // An image holds nothing: its aria-hidden does not cover the link.
    wrong: ['\n<a>Delete</a>', '\n<a href="#">Delete</a>', '\n<img src="x.webp" alt="" aria-hidden="true"><a>Delete</a>'],
  },
  "NAV-03": {
    right: [
      '<nav class="nav"><a href="/a" aria-current="page">A</a><a href="/b">B</a></nav><nav class="nav"><a href="/c" aria-current="page">C</a></nav>',
      '<nav class="nav"><a href="/a">A</a></nav>',
    ],
    wrong: ["page", "false"].map((value) => `<nav class="nav"><ul><li><a href="/a" aria-current="page">A</a></li>\n<li><a href="/b" aria-current="${value}">B</a></li></ul></nav>`),
  },
  "PAG-02": {
    right: [page(SKIP), page(`<div popover><a href="/">Home</a></div><input type="hidden">${SKIP}`), '<a href="/">Home</a>', page(`<button disabled>Save</button><a href="/" tabindex="-1">Home</a>${SKIP}`)],
    wrong: [
      page('<a href="/">Home</a>'),
      page('<a href="/">Home</a>', "page-side"),
      '\n<body class="page-top"><main id="content"></main></body>',
      page(`<a href="/">Home</a>${SKIP}`),
      page(SKIP.replace("#content", "#main")),
      page(`<a href="/" aria-hidden="true">Home</a>${SKIP}`),
    ],
  },
};
const card = (file) => readFileSync(join(ROOT, "docs/components", file), "utf8");
const RULES = readdirSync(join(ROOT, "docs/components")).flatMap((file) => [...card(file).matchAll(/^\| \*\*(.*?)\*\* \| (.*) \| (.*) \|$/gm)]);

const quote = (rule) => RULES.find(([, number]) => number === rule)[2].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
const about = (code, lines) => lines.filter((line) => line.includes(`  ${code}  `));

for (const [rule, { right, wrong }] of Object.entries(CASES)) {
  test(`${rule} is checked, and quoted from its card`, () => {
    for (const html of right) expect(about(rule, checkHtml(html).lines), html).toEqual([]);
    for (const html of wrong) expect(about(rule, checkHtml(html).lines), html).toEqual([`stdin:2  ${rule}  ${quote(rule)}`]);
  });
}

test("every line of the table finds its wrong HTML", () => {
  const table = readFileSync(join(ROOT, "brume/check.py"), "utf8").match(/^CHECKS = r"""\n([^]*?)^"""/m)[1];
  const rows = table.split("\n").filter(Boolean).map((line) => line.split(/\s{2,}/));
  const folder = test.info().outputPath("wrong");
  mkdirSync(folder);
  for (const [code, pages] of Object.entries(WRONG)) pages.forEach((html, i) => writeFileSync(join(folder, `${code}.${i}.html`), html));
  const { lines } = check(["wrong"]);
  const found = (code, i = "") => about(code, lines).filter((line) => line.startsWith(`wrong/${code}.${i}`)).map((line) => line.split("  ").slice(2).join("  "));

  for (const [code, pages] of Object.entries(WRONG)) {
    if (/^[A-Z]{3}-\d/.test(code)) pages.forEach((html, i) => expect(found(code, i), `${code} ${html}`).toContain(quote(code)));
  }
  const missed = rows.filter(([code, selector, how, what = ""]) => {
    if (code in CASES) return false;
    if (/^[A-Z]{3}-\d/.test(code)) return (WRONG[code] ?? []).length < rows.filter((row) => row[0] === code).length;
    const end = { needs: "(needs|must)", never: "is not allowed", "holds no": "cannot hold" }[how] ?? "holds";
    const target = how === "needs" || how === "holds no" ? what : "";
    return !found(code).some((message) => {
      if (how === "one of") return message.endsWith("do not go together");
      const [start, ...rest] = message.split(`\`${selector}\` `);
      return start === "" && new RegExp(`^${end}`).test(rest.join()) && (message.includes(`\`${target}\``) || message.includes(`\`${target.replaceAll("&", "")}\``) || !target);
    });
  });
  expect(missed).toEqual([]);
});

test("the exceptions and the limits of the table leave right HTML alone", () => {
  for (const [code, pages] of Object.entries(RIGHT)) for (const html of pages) expect(about(code, checkHtml(html).lines), html).toEqual([]);
});

test("what a check says tells the element from what it holds", () => {
  const { lines } = checkHtml('<div class="filters" aria-label="Orders"></div>\n<div class="board-main"></div>\n<ul class="rows"><li></li></ul>');
  expect(lines).toEqual([
    "stdin:1  filters  `.filters` must be `form[role=search]`",
    "stdin:2  board  `.board-main, .board-side, .board-wide` must match `.board > &`",
    "stdin:3  rows  `.rows > li` needs `strong`",
  ]);
});

test("end tags left out give the same tree, however long the page", () => {
  expect(about("OFF-01", checkHtml('<table class="plans"><tbody><tr><td>-<td>Yes<tr><td>Yes</table>').lines)).toHaveLength(1);
  expect(checkHtml("<p>Hello".repeat(5000))).toMatchObject({ lines: [], status: 0 });
  expect(checkHtml("<div>".repeat(3000))).toMatchObject({ lines: [], status: 0 });
});

test("the cards say which rules the command checks", () => {
  const rules = [...Object.keys(CASES), ...Object.keys(WRONG).filter((code) => /^[A-Z]{3}-\d/.test(code))];
  expect(RULES.filter(([, , , how]) => how.includes("`check.py`")).map(([, number]) => number).sort()).toEqual(rules.sort());
});

test("what is not a rule names the page of its component", () => {
  const cards = readdirSync(join(ROOT, "docs/components")).map((file) => file.replace(".md", ""));
  expect(Object.keys(WRONG).filter((code) => !/^[A-Z]{3}-\d/.test(code) && !cards.includes(code))).toEqual([]);
});

test("each primary button after the first is reported", () => {
  expect(about("BTN-01", checkHtml('<button class="btn btn-primary">Save</button>\n'.repeat(3)).lines)).toHaveLength(2);
});

test("an icon, a drawing or a main color that Brume does not have is reported", () => {
  const { lines } = checkHtml(
    '<html data-accent="blue"><svg><use href="/static/brume/icons.svg#rocket"/></svg>\n<svg><use href="/static/brume/drawings.svg#cat"/></svg><svg><use href="/static/brume/icons.svg#search"/></svg><svg><use href="/static/shop/icons.svg#cart"/><use :href="`/static/brume/icons.svg#${name}`"/></svg>',
  );
  expect(lines).toEqual(['stdin:1  accent  unknown main color "blue"', 'stdin:1  icon  "rocket" is not in icons.svg', 'stdin:2  icon  "cat" is not in drawings.svg']);
});

test("in a whole page, an id is unique and each link finds its element", () => {
  const html = '<p id="a"></p>\n<p id="a"></p>\n<p aria-describedby="a b"></p>';
  expect(checkHtml(html).lines).toEqual([]);
  expect(checkHtml(`<body>${html}`).lines).toEqual(['stdin:2  id  the id "a" is already used on line 1', 'stdin:3  id  aria-describedby: no element has the id "b"']);
});

test("every attribute that holds an id is followed, on the elements of Brume", () => {
  const holders = [
    ...["aria-controls", "aria-describedby", "aria-labelledby", "commandfor", "for", "form", "list", "popovertarget"].map((name) => `<i ${name}="gone"></i>`),
    '<i data-copy="gone" data-copied="Copied"></i>',
    '<i data-download="gone" data-filename="codes.txt"></i>',
    '<form class="filters" data-filters="gone"></form>',
    '<ul class="gallery" data-viewer="gone"></ul>',
    '<figure class="image" data-viewer="gone"></figure>',
    '<fieldset class="segmented" data-views="gone"></fieldset>',
  ];
  for (const html of holders) {
    expect(about("id", checkHtml(`<body>${html}</body>`).lines), html).toHaveLength(1);
    expect(about("id", checkHtml(`<body><div aria-hidden="true"><p>${html}</p></div></body>`).lines), html).toEqual([]);
  }
  expect(checkHtml('<body><p data-views="1234"></p><template><i id="a"></i></template><template><i id="a"></i></template><i id="a"></i></body>').lines).toEqual([]);
});

test("a comment ignores a problem in the next element, and gives the reason", () => {
  const wrong = '<div><a href="#">Delete</a><b class="btn-blue"></b></div>';
  expect(checkHtml(`<!-- brume-ignore LIE-05, class: the old menu, until March -->${wrong}`).lines).toEqual([]);
  expect(about("LIE-05", checkHtml(`<!-- brume-ignore class: old -->${wrong}\n<a>Delete</a>`).lines)).toHaveLength(2);
  expect(checkHtml("<!-- brume-ignore LIE-05: old --><!-- brume-ignore class: old --><a class='btn-blue'>Delete</a>").lines).toEqual([]);
  expect(about("LIE-05", checkHtml("<div><!-- brume-ignore LIE-05: old --></div>\n<a>Delete</a>").lines)).toHaveLength(1);
  const [example] = readFileSync(join(ROOT, "docs/check-html.md"), "utf8").match(/<!-- brume-ignore [^]*?-->/);
  expect(checkHtml(`${example}<div class="actions">${'<button class="btn btn-primary" type="button">Pay</button>'.repeat(2)}</div>`).lines).toEqual([]);
  expect(checkHtml("<!-- brume-ignore LIE-05 --><a>Delete</a>").lines).toEqual(["stdin:1  brume-ignore  write what to ignore, then the reason after a colon"]);
});

test("a preview hidden from screen readers is not checked as a component", () => {
  expect(checkHtml('<div aria-hidden="true"><a class="back">Back</a></div>').lines).toEqual([]);
});

test("a preview hidden from screen readers keeps its ids unique, and can be the target of a link", () => {
  const preview = '<div aria-hidden="true"><p id="a"></p></div>';
  expect(checkHtml(`<body><p id="a"></p>\n${preview}</body>`).lines).toEqual(['stdin:2  id  the id "a" is already used on line 1']);
  expect(checkHtml(`<body><p aria-describedby="a"></p>${preview}</body>`).lines).toEqual([]);
  // The element that is hidden is not inside a preview: its own link still counts.
  expect(checkHtml('<body><label for="gone" aria-hidden="true">Name</label></body>').lines).toEqual(['stdin:1  id  for: no element has the id "gone"']);
});

// The whole site takes long to read: in parts, the tests share it between them.
const SITE_PAGES = readdirSync(join(ROOT, "_site"), { recursive: true }).filter((file) => file.endsWith(".html"));
for (const part of [0, 1, 2, 3]) {
  test(`no page of the site has a problem of id, part ${part + 1} of 4`, () => {
    const pages = SITE_PAGES.filter((_, i) => i % 4 === part).map((file) => join(ROOT, "_site", file));
    const { lines, stderr } = check(pages);
    expect(pages.length).toBeGreaterThan(50);
    expect(stderr).toContain(`Files: ${pages.length},`);
    expect(about("id", lines)).toEqual([]);
  });
}

test("the problems of a page are in the order of its lines", () => {
  const { lines } = checkHtml('<button></button>\n<b class="btn-blue"></b>\n<a>Delete</a>');
  expect(lines.map((line) => line.split("  ")[0])).toEqual(["stdin:1", "stdin:2", "stdin:3"]);
});

test.describe("the templates", () => {
  const checkTemplate = (html) => check(["--templates", "-"], html);

  test("a class written in full is checked, even beside a tag of the template", () => {
    for (const html of [
      '<b class="btn {% if kind == "big" %}btn-blue{% endif %}">',
      '<b class="btn-blue{% if big %} btn-primary{% endif %}">',
      '<b {% if a > b %}hidden{% endif %} class="btn btn-blue {{ more }}">',
      '<b class="btn <% if big %>btn-blue<% end %>">',
      '<b class="btn <?php if ($big): ?>btn-blue<?php endif ?>">',
    ]) {
      expect(checkTemplate(`{# Two\nlines #}\n${html}`), html).toMatchObject({ lines: ['stdin:3  class  unknown class "btn-blue"'], status: 1 });
    }
  });

  test("a class that the template completes is left alone", () => {
    for (const name of [
      "btn-{{ kind }}",
      "{{ prefix }}btn-blue",
      "btn-{{ kind }}-large",
      "btn-{% if big %}primary{% else %}danger{% endif %}",
      "btn-<%= kind %>",
      "btn-<?= $kind ?>",
      "btn-${kind}",
      "btn-#{kind}",
      "btn-{!! $kind !!}",
    ]) {
      expect(checkTemplate(`<b class="btn ${name}">`), name).toMatchObject({ lines: [], status: 0 });
    }
  });

  test("what the template never writes is not read", () => {
    for (const html of ['{% comment "old" %}\n<b class="btn-blue">\n{% endcomment %}', '<?php\n$old = \'<b class="btn-blue">\';\n']) {
      expect(checkTemplate(html), html).toMatchObject({ lines: [], status: 0 });
    }
  });

  test("an icon is checked, wherever the template finds its file", () => {
    for (const file of ["{% static 'brume/icons.svg' %}", "{{ url_for('static', filename='brume/icons.svg') }}", '<%= asset_path "brume/icons.svg" %>', "/static/brume/icons.svg"]) {
      expect(checkTemplate(`<svg><use href="${file}#rocket"/><use href="${file}#search"/><use href="${file}#{{ name }}"/></svg>`).lines, file).toEqual([
        'stdin:1  icon  "rocket" is not in icons.svg',
      ]);
    }
  });

  test("names between the tags are read one by one", () => {
    const page = '<html data-accent="{% block accent %}altocumulus{% endblock %}"><use href="/brume/icons.svg#star{% if full %}-filled{% endif %}"/></html>';
    expect(checkTemplate(page).lines).toEqual([]);
    expect(checkTemplate(page.replace("altocumulus", "blue")).lines).toEqual(['stdin:1  accent  unknown main color "blue"']);
  });

  test("no rule is checked: a template is not a whole page", () => {
    expect(checkTemplate('<a>Delete</a><button>{% include "icon.html" %}</button>')).toMatchObject({ lines: [], status: 0 });
  });

  test("a folder gives its templates of every kind", () => {
    const folder = test.info().outputPath("templates");
    mkdirSync(folder);
    mkdirSync(join(folder, "folder.html"));
    for (const file of ["a.html", "b.html.erb", "c.blade.php", "d.txt"]) writeFileSync(join(folder, file), '<b class="btn-blue">');
    expect(check(["--templates", "templates"]).lines).toEqual(["a.html", "b.html.erb", "c.blade.php"].map((file) => `templates/${file}:1  class  unknown class "btn-blue"`));
  });
});

test("the middleware of the page stops on a wrong page, and lets the others through", () => {
  const [, code] = readFileSync(join(ROOT, "docs/check-html.md"), "utf8").match(/```python\n([^]*?)```/);
  // Django is not needed to run it: the two settings and the answer are all that it reads.
  const run = `
import sys, types
from pathlib import Path
conf = types.ModuleType("django.conf")
conf.settings = types.SimpleNamespace(BASE_DIR=Path("app"))
sys.modules.update({"django": types.ModuleType("django"), "django.conf": conf})
exec(sys.stdin.read())
request = types.SimpleNamespace(path="/people")
def ask(content, kind="text/html; charset=utf-8"):
    response = types.SimpleNamespace(headers={"Content-Type": kind}, content=content.encode())
    try:
        assert CheckHtml(lambda request: response)(request) is response
        return "ok"
    except AssertionError as error:
        return str(error)
print(ask("<p>Café</p>"), ask("<b class='btn-blue'>"), ask("", "text/html"), ask("<b class='btn-blue'>", "image/png"), sep="\\n")
`;
  const folder = test.info().outputPath("django");
  mkdirSync(join(folder, "app/static"), { recursive: true });
  cpSync(join(ROOT, "brume"), join(folder, "app/static/brume"), { recursive: true });
  const { stdout, stderr } = spawnSync("python3", ["-c", run], { cwd: folder, input: code, encoding: "utf8" });
  expect(stderr).toBe("");
  expect(stdout.trim().split("\n")).toEqual(["ok", expect.stringMatching(/^\/people: \[.*btn-blue/), "ok", "ok"]);
});
