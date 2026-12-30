// Makes a release: version, minified files, checksums and changelog, in one commit and its tag. Pushes nothing.
// Only a release touches VERSION, SHA256SUMS and the minified files: in every branch, they would make all of them conflict.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { minify } from "./minify.mjs";

const ROOT = join(import.meta.dirname, "..");
const KIT = join(ROOT, "brume");
const VERSION = join(KIT, "VERSION");
const CHANGELOG = join(ROOT, "CHANGELOG.md");

const git = (cwd, ...args) => execFileSync("git", args, { cwd, encoding: "utf8" });
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const level = ["major", "minor", "patch"].indexOf(process.argv[2]);
if (level === -1) fail("Usage: npm run release -- <patch|minor|major>");
if (git(ROOT, "branch", "--show-current").trim() !== "main") fail("A release is made from main.");
if (git(ROOT, "status", "--porcelain")) fail("Some changes are not committed: commit them or set them aside first.");

const version = readFileSync(VERSION, "utf8")
  .trim()
  .split(".")
  .map((part, index) => (index < level ? part : index === level ? Number(part) + 1 : 0))
  .join(".");
const tag = `v${version}`;
if (git(ROOT, "tag", "--list", tag)) fail(`The tag ${tag} already exists. If it was never pushed, delete it: git tag -d ${tag}`);

writeFileSync(VERSION, `${version}\n`);
git(KIT, "add", ...minify(KIT));

const sums = git(KIT, "ls-files")
  .trimEnd()
  .split("\n")
  .filter((file) => file !== "SHA256SUMS")
  .map((file) => `${createHash("sha256").update(readFileSync(join(KIT, file))).digest("hex")}  ${file}\n`);
writeFileSync(join(KIT, "SHA256SUMS"), sums.join(""));

writeFileSync(CHANGELOG, readFileSync(CHANGELOG, "utf8").replace(/^## Unreleased$/m, `## ${version}`));

git(ROOT, "commit", "--quiet", "--all", "--message", `chore: release ${version}`);
git(ROOT, "tag", "--annotate", "--message", `Brume ${version}`, tag);
console.log(`${tag} is ready. To publish it: git push --atomic origin main ${tag}`);
