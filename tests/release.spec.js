import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, cpSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
// The settings of the machine, such as signed commits, must not reach the repository of the test. Nor the GIT_DIR that
// a hook or `git rebase --exec` sets: the test would commit to the real repository.
const env = {
  ...Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_"))),
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_AUTHOR_NAME: "Test",
  GIT_AUTHOR_EMAIL: "test@example.org",
  GIT_COMMITTER_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.org",
};

let repo;
const git = (...args) => execFileSync("git", args, { cwd: repo, env, encoding: "utf8" }).trim();
const release = (...args) => spawnSync("node", ["tools/release.mjs", ...args], { cwd: repo, env, encoding: "utf8" });
const read = (file) => readFileSync(join(repo, file), "utf8");
const commitAll = () => {
  git("add", "--all");
  git("commit", "--quiet", "--message", "test: prepare");
};

test.beforeEach(({}, testInfo) => {
  repo = testInfo.outputPath("repo");
  cpSync(join(ROOT, "brume"), join(repo, "brume"), { recursive: true });
  for (const tool of ["release", "minify"]) cpSync(join(ROOT, `tools/${tool}.mjs`), join(repo, `tools/${tool}.mjs`));
  writeFileSync(join(repo, "package.json"), '{ "type": "module" }\n');
  writeFileSync(join(repo, "brume/VERSION"), "1.2.3\n");
  writeFileSync(join(repo, "CHANGELOG.md"), "# Changelog\n\n## 1.0.0\n\nOld.\n");
  git("init", "--quiet", "--initial-branch=main");
  commitAll();
});

for (const [level, version] of [["patch", "1.2.4"], ["minor", "1.3.0"], ["major", "2.0.0"]]) {
  test(`a ${level} release sets the version in one commit and its tag`, () => {
    const before = git("rev-parse", "HEAD");
    expect(release(level)).toMatchObject({ status: 0, stderr: "" });
    expect(read("brume/VERSION")).toBe(`${version}\n`);
    expect(git("rev-parse", "HEAD~1")).toBe(before);
    expect(git("rev-parse", `v${version}^{commit}`)).toBe(git("rev-parse", "HEAD"));
    expect(git("status", "--porcelain")).toBe("");
  });
}

test("the checksums of a release cover every file of the kit", () => {
  appendFileSync(join(repo, "brume/brume.css"), "/* changed */\n");
  writeFileSync(join(repo, "brume/added.txt"), "added\n");
  commitAll();
  expect(release("patch").status).toBe(0);
  execFileSync("sha256sum", ["--check", "--strict", "--quiet", "SHA256SUMS"], { cwd: join(repo, "brume") });
  const listed = read("brume/SHA256SUMS").trimEnd().split("\n").map((line) => `brume/${line.slice(66)}`);
  expect([...listed, "brume/SHA256SUMS"].sort()).toEqual(git("ls-files", "brume").split("\n").sort());
});

test("a release minifies the files of its version", () => {
  const files = [
    { file: "brume.css", minified: "brume.min.css", source: ".added { color: red; }", code: ".added{color:red}" },
    { file: "brume.js", minified: "brume.min.js", source: 'console.log( "brume" );', code: 'console.log("brume");' },
    { file: "charts.js", minified: "charts.min.js", source: 'console.log( "charts" );', code: 'console.log("charts");' },
  ];
  for (const { file, source } of files) appendFileSync(join(repo, "brume", file), `${source}\n`);
  commitAll();
  expect(release("patch").status).toBe(0);
  for (const { file, minified, source, code } of files) {
    expect(git("show", `HEAD:brume/${file}`).endsWith(source), file).toBe(true);
    expect(git("show", `HEAD:brume/${minified}`).endsWith(code), minified).toBe(true);
  }
});

test("a release names the changes to come after its version", () => {
  writeFileSync(join(repo, "CHANGELOG.md"), "# Changelog\n\n## Unreleased\n\nNew.\n\n## 1.0.0\n\nOld.\n");
  commitAll();
  expect(release("minor").status).toBe(0);
  expect(git("show", "HEAD:CHANGELOG.md")).toBe("# Changelog\n\n## 1.3.0\n\nNew.\n\n## 1.0.0\n\nOld.");
});

test("a release without changes to come leaves the changelog alone", () => {
  const before = read("CHANGELOG.md");
  expect(release("minor").status).toBe(0);
  expect(read("CHANGELOG.md")).toBe(before);
});

const REFUSALS = [
  { reason: "no level", args: [], message: "patch|minor|major" },
  { reason: "an unknown level", args: ["huge"], message: "patch|minor|major" },
  {
    reason: "changes that are not committed",
    prepare: () => appendFileSync(join(repo, "brume/brume.css"), "/* draft */\n"),
    message: "not committed",
  },
  { reason: "a branch other than main", prepare: () => git("switch", "--quiet", "--create", "feat/x"), message: "main" },
  { reason: "a version that already has its tag", prepare: () => git("tag", "v1.2.4"), message: "v1.2.4" },
];
for (const { reason, args = ["patch"], prepare = () => {}, message } of REFUSALS) {
  test(`a release refuses ${reason}, and changes nothing`, () => {
    prepare();
    const state = () => [git("rev-parse", "HEAD"), git("tag"), git("diff", "HEAD")];
    const before = state();
    const { status, stderr } = release(...args);
    expect(status).toBe(1);
    expect(stderr).toContain(message);
    expect(stderr).not.toContain("node:");
    expect(state()).toEqual(before);
  });
}
