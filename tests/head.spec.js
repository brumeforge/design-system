import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const read = (path) => readFileSync(join(import.meta.dirname, "..", path), "utf8");
const GUIDE = read("docs/head.md");
const blocks = (language) => [...GUIDE.matchAll(new RegExp(`^\`\`\`${language}\n([^]*?)^\`\`\``, "gm"))].map(([, code]) => code);
const [PUBLIC, PRIVATE] = blocks("html").filter((code) => code.startsWith("<!DOCTYPE html>"));
const ARTICLE = blocks("html").find((code) => code.startsWith('<script type="application/ld+json">'));
// The policy that the documentation gives, with what it says to add for a manifest.
const POLICY = `${read("docs/csp.md").match(/^```\n([^]*?)^```/m)[1].replaceAll("\n", " ").trim()}; manifest-src 'self'; frame-ancestors 'none'`;

// Opens an example at the root of a site, as an application would serve it, and gives what the policy refused.
async function open(page, html) {
  await page.addInitScript(() => {
    window.violations = [];
    document.addEventListener("securitypolicyviolation", (e) => window.violations.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  await page.route("**/static/brume/**", (route) => route.fulfill({ path: join(import.meta.dirname, "../_site", new URL(route.request().url()).pathname.replace("/static/", "")) }));
  await page.route("**/example", (route) =>
    route.fulfill({ body: html, headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": POLICY } }),
  );
  await page.goto("/example");
  return page.evaluate(() => window.violations);
}

for (const [name, html] of Object.entries({ public: PUBLIC, private: PRIVATE, "with structured data": PUBLIC.replace("</head>", `${ARTICLE}</head>`) })) {
  test(`the ${name} head runs under the strict policy, and nothing falls out of it`, async ({ page }) => {
    expect(await open(page, html)).toEqual([]);
    const written = html.match(/<(meta|title|link|script)\b/g).length;
    expect(await page.evaluate(() => document.head.children.length)).toBe(written);
  });
}

test("the policy of the tests does refuse an inline script", async ({ page }) => {
  expect(await open(page, PUBLIC.replace("</head>", "<script>window.ran = true</script></head>"))).toHaveLength(1);
});

test("the tags of the public head agree with each other", async ({ page }) => {
  await open(page, PUBLIC);
  const content = (selector) => page.locator(selector).getAttribute("content");
  expect(await content('[property="og:url"]')).toBe(await page.locator('[rel="canonical"]').getAttribute("href"));
  expect(await content('[property="og:description"]')).toBe(await content('[name="description"]'));
  expect(await page.title()).toBe(`${await content('[property="og:title"]')} | ${await content('[property="og:site_name"]')}`);
});

test("the manifest is valid JSON", () => {
  const [manifest] = blocks("json").map((code) => JSON.parse(code));
  expect(manifest.icons.map(({ sizes }) => sizes)).toEqual(["192x192", "512x512", "512x512"]);
});
