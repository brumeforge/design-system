import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const PYTHON = process.env.PYTHON ?? "python3";
const hasDjango = spawnSync(PYTHON, ["-c", "import django"]).status === 0;

test.skip(({ browserName }) => browserName !== "chromium", "Django writes the same HTML for every browser.");
test.skip(!hasDjango && !process.env.CI, "Django is not installed: see docs/contributing.md.");

let pages;
test.beforeAll(() => {
  const { stdout, stderr, status } = spawnSync(PYTHON, [join(ROOT, "tests/django-pages.py")], { encoding: "utf8" });
  if (status) throw new Error(stderr);
  pages = JSON.parse(stdout);
});

// The test server gives the files of the repository, under the strict policy.
async function open(page, name) {
  const folder = test.info().outputDir;
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "page.html"), pages[name]);
  await page.addInitScript(() => {
    window.violations = [];
    document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
  });
  await page.goto(`/${relative(ROOT, folder)}/page.html`);
  expect(await page.evaluate(() => window.violations)).toEqual([]);
}

test("every page respects the contracts and the rules of Brume", () => {
  for (const [name, html] of Object.entries(pages).filter(([name]) => name !== "admin")) {
    const { stdout, status } = spawnSync(PYTHON, [join(ROOT, "brume/check.py"), "-"], { input: html, encoding: "utf8" });
    expect(stdout, name).toBe("");
    expect(status, name).toBe(0);
  }
});

test("a form has the fields of the cards, and marks the optional ones", async ({ page }) => {
  await open(page, "empty");
  await expect(page.locator(".errors, .error, .message, [autofocus], [aria-invalid], [maxlength]")).toHaveCount(0);
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription("They receive a link.");
  await expect(page.getByLabel("Zone")).toHaveClass("input");
  await expect(page.getByLabel("Welcome message (optional)")).toHaveClass("input");
  await expect(page.getByLabel("Code (optional)")).toHaveClass("input input-code");
  await expect(page.getByRole("group", { name: "Groups" })).toHaveAccessibleDescription("They see what these groups see.");
  await expect(page.getByRole("group", { name: "Expiry (optional)" }).getByRole("radio", { name: "7 days" })).toBeChecked();
  await expect(page.locator(".fields > .field")).toHaveCount(7);
  await expect(page.locator(".fields [type=hidden]")).toHaveCount(0);
  await page.getByText("I accept the").click({ position: { x: 5, y: 5 } });
  await expect(page.getByRole("checkbox", { name: "I accept the charter" })).toBeChecked();
});

test("a refused form gives the focus to a summary that leads to each field", async ({ page }) => {
  await open(page, "refused");
  await expect(page.getByRole("group", { name: "The invitation was not sent" })).toBeFocused();
  await expect(page.locator("[autofocus]")).toHaveCount(1);
  await expect(page.getByLabel("Email")).toHaveAccessibleDescription(/^They receive a link\. .*email address/);
  await expect(page.getByRole("group", { name: "Groups" })).toHaveAccessibleDescription(/Choose at least one group$/);
  for (const [link, control] of [
    [/email address/, page.getByLabel("Email")],
    ["Choose at least one group", page.getByRole("checkbox", { name: "Volunteers" })],
    ["Accept the charter", page.getByRole("checkbox", { name: "I accept the charter" })],
  ]) {
    await page.locator(".errors").getByRole("link", { name: link }).click();
    await expect(control).toBeFocused();
    await expect(control).toHaveAttribute("aria-invalid", "true");
  }
});

test("what concerns the whole form is a message, escaped, without a summary", async ({ page }) => {
  await open(page, "refused-whole");
  await expect(page.locator(".errors")).toHaveCount(0);
  await expect(page.locator(".message-danger")).toHaveText("The space is full: <remove> someone first");
});

test("a form of a single field has no summary: the focus goes to the field", async ({ page }) => {
  await open(page, "one-field");
  await expect(page.locator(".errors")).toHaveCount(0);
  await expect(page.getByLabel("Username")).toBeFocused();
  await open(page, "one-group");
  await expect(page.getByRole("group", { name: "Plan" })).toBeFocused();
});

test("a password can be shown, and comes back empty", async ({ page }) => {
  await open(page, "password");
  const field = page.getByLabel("New password", { exact: true });
  await expect(field).toHaveValue("");
  await page.getByRole("button", { name: "Show the password" }).first().click();
  await expect(field).toHaveAttribute("type", "text");
});

test("a refusal to sign in is read before the first field", async ({ page }) => {
  await open(page, "sign-in");
  await expect(page.getByLabel("Username")).toBeFocused();
  await open(page, "sign-in-refused");
  await expect(page.locator(".message-danger")).toBeVisible();
  await expect(page.locator("[autofocus]")).toHaveCount(0);
});

test("a message takes the level of Brume or the one of Django", async ({ page }) => {
  await open(page, "messages");
  const kinds = await page.locator(".message").evaluateAll((all) => all.map((one) => [one.className, one.querySelector("use").href.baseVal.split("#")[1]]));
  expect(kinds).toEqual([
    ["message message-success", "circle-check"],
    ["message message-warning", "alert-triangle"],
    ["message message-danger", "alert-circle"],
    ["message message-info", "info-circle"],
    ["message message-danger", "alert-circle"],
    ["message message-info", "info-circle"],
  ]);
});

test("the theme switch works, twice in a page", async ({ page }) => {
  await open(page, "theme");
  await page.getByRole("button", { name: "Theme" }).last().click();
  await page.locator("#theme-footer").getByText("Dark").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#theme [value=dark]")).toBeChecked();
});

test("the administration of Django keeps its own HTML", () => {
  expect(pages.admin).toContain('<ul class="errorlist"');
  expect(pages.admin).not.toMatch(/class="(field|error|icon|check)"/);
});
