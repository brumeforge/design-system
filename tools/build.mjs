// Refreshes the third-party files of brume/, icons, fonts and licences, then the guide for agents and the mails. The checksums belong to tools/release.mjs.
import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { sprite } from "./icons.mjs";
import "./guide.mjs";
import "./mails.mjs";

const ROOT = join(import.meta.dirname, "..");
const KIT = join(ROOT, "brume");
const MODULES = join(ROOT, "node_modules");

const ICONS = [
  "activity",
  "adjustments-horizontal",
  "alert-circle",
  "alert-octagon",
  "alert-triangle",
  "apps",
  "archive",
  "arrow-back-up",
  "arrow-back-up-double",
  "arrow-down",
  "arrow-forward-up",
  "arrow-left",
  "arrow-right",
  "arrow-up",
  "arrows-sort",
  "at",
  "badge-cc",
  "ban",
  "bell",
  "bookmark",
  "briefcase",
  "calendar",
  "calendar-month",
  "calendar-week",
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
  "folder-symlink",
  "home",
  "inbox",
  "info-circle",
  "key",
  "language",
  "lock",
  "login-2",
  "logout",
  "mail",
  "mail-opened",
  "maximize",
  "menu-2",
  "message-circle",
  "messages",
  "minimize",
  "minus",
  "moon",
  "palette",
  "paperclip",
  "pencil",
  "player-pause",
  "player-play",
  "plus",
  "printer",
  "robot",
  "school",
  "search",
  "send",
  "settings",
  "star",
  "sun",
  "trash",
  "user-circle",
  "tag",
  "tool",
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

for (const [target, source] of Object.entries(COPIES)) {
  mkdirSync(join(KIT, target, ".."), { recursive: true });
  copyFileSync(join(MODULES, source), join(KIT, target));
}

copyFileSync(join(ROOT, "LICENSE"), join(KIT, "licenses/brume.txt"));

writeFileSync(join(KIT, "icons.svg"), sprite(ICONS));
