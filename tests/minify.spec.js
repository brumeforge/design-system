import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const SITE = join(ROOT, "_site");

// Every page of an application waits for the first two. Raising a limit is a decision, not a formality.
for (const [file, limit] of [["brume.min.css", 33_000], ["brume.min.js", 25_000], ["charts.min.js", 8_000]]) {
  test(`${file} weighs less than ${limit / 1000} KB once compressed`, () => {
    expect(gzipSync(readFileSync(join(SITE, "brume", file)), { level: 9 }).length).toBeLessThan(limit);
  });
}

const under = (root, folder) => readdirSync(join(root, folder), { recursive: true }).map((file) => join(root, folder, file));
const loadedBy = (files) => {
  const tags = files.flatMap((file) => [...readFileSync(file, "utf8").matchAll(/<(?:link|script) [^>]*"[^"]*brume\/([^"/]+\.(?:css|js))"/g)]);
  return [...new Set(tags.map(([, name]) => name))].sort();
};

test("the pages of the documentation load the minified files", () => {
  const pages = [join(SITE, "index.html"), ...under(SITE, "docs"), ...under(SITE, "templates")].filter((file) => file.endsWith(".html"));
  expect(loadedBy(pages)).toEqual(["brume.min.css", "brume.min.js", "charts.min.js"]);
});

test("the code to copy loads the minified files", () => {
  // The research notes describe what was found at their date.
  const copied = [...under(ROOT, "docs"), ...under(ROOT, "brume"), join(ROOT, "README.md")].filter((file) => file.endsWith(".md") && !file.includes("/recherche/"));
  expect(loadedBy(copied)).toEqual(["brume.min.css", "brume.min.js", "charts.min.js"]);
});

test("no template names a readable file, even in a comment", () => {
  const templates = under(ROOT, "templates").filter((file) => file.endsWith(".html"));
  expect(templates.filter((file) => /\b(brume|charts)\.(css|js)\b/.test(readFileSync(file, "utf8")))).toEqual([]);
});
