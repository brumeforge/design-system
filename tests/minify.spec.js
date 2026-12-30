import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { expect, test } from "@playwright/test";

const SITE = join(import.meta.dirname, "../_site");

// Every page of an application waits for the first two. Raising a limit is a decision, not a formality.
for (const [file, limit] of [["brume.min.css", 33_000], ["brume.min.js", 25_000], ["charts.min.js", 8_000]]) {
  test(`${file} weighs less than ${limit / 1000} KB once compressed`, () => {
    expect(gzipSync(readFileSync(join(SITE, "brume", file)), { level: 9 }).length).toBeLessThan(limit);
  });
}

test("the pages of the documentation load the minified files", () => {
  const pages = ["index.html", ...readdirSync(join(SITE, "docs"), { recursive: true }).map((file) => join("docs", file))];
  const loaded = pages
    .filter((file) => file.endsWith(".html"))
    .flatMap((file) => [...readFileSync(join(SITE, file), "utf8").matchAll(/<(?:link|script) [^>]*"[^"]*brume\/([^"/]+\.(?:css|js))"/g)])
    .map(([, name]) => name);
  expect([...new Set(loaded)].sort()).toEqual(["brume.min.css", "brume.min.js", "charts.min.js"]);
});
