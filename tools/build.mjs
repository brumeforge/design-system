// Refreshes the third-party files of brume/ and its checksums. Run it after any change in brume/.
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const KIT = join(ROOT, "brume");
const MODULES = join(ROOT, "node_modules");

const ICONS = [
  "activity",
  "adjustments-horizontal",
  "alert-circle",
  "alert-triangle",
  "apps",
  "arrow-down",
  "arrow-left",
  "arrow-right",
  "arrow-up",
  "arrows-sort",
  "badge-cc",
  "calendar",
  "category",
  "check",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "circle-check",
  "copy",
  "device-desktop",
  "dots",
  "currency-euro",
  "download",
  "external-link",
  "file-text",
  "info-circle",
  "login-2",
  "logout",
  "mail",
  "maximize",
  "menu-2",
  "minimize",
  "minus",
  "moon",
  "player-pause",
  "player-play",
  "plus",
  "robot",
  "search",
  "settings",
  "sun",
  "trash",
  "user-circle",
  "tag",
  "user",
  "users",
  "users-group",
  "volume",
  "volume-off",
  "x",
  "zoom-in",
];

const COPIES = {
  "fonts/geist-latin.woff2": "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  "fonts/geist-latin-ext.woff2": "@fontsource-variable/geist/files/geist-latin-ext-wght-normal.woff2",
  "fonts/geist-latin-italic.woff2": "@fontsource-variable/geist/files/geist-latin-wght-italic.woff2",
  "fonts/geist-latin-ext-italic.woff2": "@fontsource-variable/geist/files/geist-latin-ext-wght-italic.woff2",
  "fonts/jetbrains-mono-latin.woff2":
    "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  "licenses/geist.txt": "@fontsource-variable/geist/LICENSE",
  "licenses/jetbrains-mono.txt": "@fontsource-variable/jetbrains-mono/LICENSE",
  "licenses/tabler-icons.txt": "@tabler/icons/LICENSE",
};

function symbol(name) {
  const svg = readFileSync(join(MODULES, `@tabler/icons/icons/outline/${name}.svg`), "utf8");
  // The first path of a Tabler icon is an invisible bounding box.
  const shapes = svg.match(/<(path|circle|rect|line)\b[^>]*>/g).filter((shape) => !shape.includes('stroke="none"'));
  return `<symbol id="${name}" viewBox="0 0 24 24">${shapes.join("")}</symbol>`;
}

for (const [target, source] of Object.entries(COPIES)) {
  mkdirSync(join(KIT, target, ".."), { recursive: true });
  copyFileSync(join(MODULES, source), join(KIT, target));
}

copyFileSync(join(ROOT, "LICENSE"), join(KIT, "licenses/brume.txt"));

const symbols = ICONS.map(symbol).join("\n");
writeFileSync(join(KIT, "icons.svg"), `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols}\n</svg>\n`);

const sums = readdirSync(KIT, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name !== "SHA256SUMS")
  .map((entry) => join(entry.parentPath, entry.name).slice(KIT.length + 1))
  .sort()
  .map((file) => `${createHash("sha256").update(readFileSync(join(KIT, file))).digest("hex")}  ${file}\n`);
writeFileSync(join(KIT, "SHA256SUMS"), sums.join(""));
