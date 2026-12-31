import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const read = (file) => readFileSync(join(ROOT, file), "utf8");
const python = (...args) => spawnSync("python3", args, { cwd: ROOT, encoding: "utf8" });
const accent = (...args) => python("brume/accent.py", ...args);

const rolesOf = (colors) => {
  const code = "import json, runpy, sys\nroles = runpy.run_path('brume/accent.py')['roles']\nprint(json.dumps([roles(color) for color in json.loads(sys.argv[1])]))";
  const { stdout, stderr } = python("-c", code, JSON.stringify(colors));
  expect(stderr).toBe("");
  return JSON.parse(stdout);
};

const channels = (color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
const luminance = (color) => {
  const [r, g, b] = channels(color).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

const css = read("brume/brume.css");
const pair = (name, text) => text.match(new RegExp(`--${name}: light-dark\\((#\\w{6}), (#\\w{6})\\)`)).slice(1);
const GROUNDS = ["canvas", "ground", "ground-muted", "pill"];
const LOGOS = [...css.matchAll(/^ {2}\[data-accent="(\w+)"\] \{([^}]*)\}/gm)].map(([, name, body]) => ({
  name,
  hand: Object.fromEntries(["accent", "link", "selection"].map((role) => [role, pair(role, body)])),
}));
const STEPS = ["00", "20", "40", "60", "80", "a0", "c0", "e0", "ff"];
const SWEEP = STEPS.flatMap((r) => STEPS.flatMap((g) => STEPS.map((b) => `#${r}${g}${b}`)));

test.skip(({ browserName }) => browserName !== "chromium", "Python is only installed next to Chromium in the integration.");

test("whatever the color, every text is readable in both themes", () => {
  const weak = [];
  rolesOf(SWEEP).forEach((roles, index) => {
    for (const theme of [0, 1]) {
      const own = (role) => roles[role][theme];
      const pairs = [
        [own("on-accent"), own("accent"), 4.5],
        // The shape of a button, a bar of a chart. The pill of a menu holds neither.
        ...GROUNDS.filter((name) => name !== "pill").map((name) => [own("accent"), pair(name, css)[theme], 3]),
        ...[...GROUNDS.map((name) => pair(name, css)[theme]), own("selection")].map((ground) => [own("link"), ground, 4.5]),
        ...["ink", "ink-muted"].map((name) => [pair(name, css)[theme], own("selection"), 4.5]),
      ];
      for (const [a, b, minimum] of pairs) if (contrast(a, b) < minimum) weak.push([SWEEP[index], theme, a, b, contrast(a, b)]);
    }
  });
  expect(weak).toEqual([]);
});

test("a color that white text can be read on is kept as it is", () => {
  const readable = SWEEP.filter((color) => contrast("#ffffff", color) >= 4.5);
  expect(readable.length).toBeGreaterThan(200);
  expect(rolesOf(readable).map((roles) => roles.accent[0])).toEqual(readable);
});

test("from the color of a logo, the shades are the ones chosen by hand", () => {
  expect(LOGOS.length).toBeGreaterThan(10);
  const found = rolesOf(LOGOS.map(({ hand }) => hand.accent[0]));
  LOGOS.forEach(({ name, hand }, index) => {
    for (const role of ["accent", "link", "selection"]) {
      for (const theme of [0, 1]) {
        const apart = Math.max(...channels(hand[role][theme]).map((v, i) => Math.abs(v - channels(found[index][role][theme])[i])));
        expect(apart, `${name}, ${role}, ${theme ? "dark" : "light"}`).toBeLessThanOrEqual(6);
      }
    }
  });
});

test("the command prints a stylesheet that dresses the page", async ({ page }) => {
  const { status, stdout, stderr } = accent("#7A1F5C");
  expect([status, stderr]).toEqual([0, ""]);
  const [roles] = rolesOf(["#7a1f5c"]);
  await page.route("**/accent.css", (route) => route.fulfill({ contentType: "text/css", body: stdout }));
  await page.goto("/_site/docs/components/btn.html");
  // As an application does under the strict policy: a file of its own, after Brume. The attribute of a logo gives way.
  await page.evaluate(async () => {
    document.documentElement.dataset.accent = "cirrus";
    const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: "/accent.css" });
    await new Promise((resolve, reject) => {
      Object.assign(link, { onload: resolve, onerror: reject });
      document.head.append(link);
    });
  });
  const rgb = (color) => `rgb(${channels(color).join(", ")})`;
  for (const [theme, colorScheme] of ["light", "dark"].entries()) {
    await page.emulateMedia({ colorScheme });
    const shown = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("i"));
      return ["accent", "on-accent", "link", "selection"].map((name) => {
        probe.style.color = `var(--${name})`;
        return [name, getComputedStyle(probe).color];
      });
    });
    expect(Object.fromEntries(shown), colorScheme).toEqual(Object.fromEntries(Object.entries(roles).map(([name, shades]) => [name, rgb(shades[theme])])));
  }
});

test("a color too light for white text is darkened, and the command says so", () => {
  const { status, stdout, stderr } = accent("ffcc00");
  const [darker] = rolesOf(["#ffcc00"])[0].accent;
  expect(status).toBe(0);
  expect(stdout).toContain(darker);
  expect(stderr).toContain("#ffcc00");
  expect(stderr).toContain(darker);
});

test("what is not a color is refused, and nothing is printed", () => {
  for (const wrong of ["", "red", "#12345", "#1234567", "#12345g", "#123456;}", "#123456\n", "#١٢٣٤٥٦"]) {
    const { status, stdout, stderr } = accent(wrong);
    expect([status, stdout], wrong).toEqual([2, ""]);
    expect(stderr).toContain("#1668f5");
    expect(stderr).not.toContain("Traceback");
  }
});

test("the stylesheet of the documentation is the one that the command prints", () => {
  const [, color, printed] = read("docs/theming.md").match(/accent\.py (\w{6})\n```\n+```css\n([^`]*)```/);
  expect(accent(color).stdout).toBe(printed);
});
