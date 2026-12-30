// One SVG file that holds Tabler icons, each reached with <use href="…#name">.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const TABLER = join(import.meta.dirname, "../node_modules/@tabler/icons");
const OUTLINE = join(TABLER, "icons/outline");

// Every outline icon of Tabler, with its category and its tags. The old names of an icon are left out.
export const tabler = () =>
  Object.values(JSON.parse(readFileSync(join(TABLER, "icons.json"), "utf8"))).filter(({ styles }) => styles.outline);

function symbol(name, id = name) {
  const svg = readFileSync(join(OUTLINE, `${name}.svg`), "utf8");
  // The first path of a Tabler icon is an invisible bounding box.
  const shapes = svg.match(/<(path|circle|rect|line)\b[^>]*>/g).filter((shape) => !shape.includes('stroke="none"'));
  return `<symbol id="${id}" viewBox="0 0 24 24">${shapes.join("")}</symbol>`;
}

export const sprite = (names) =>
  `<svg xmlns="http://www.w3.org/2000/svg">\n${names.map((name) => symbol(name)).join("\n")}\n</svg>\n`;

// In the page itself, where an id may already be a word of the content: each one starts with `icon-`.
export const inlineSprite = (names) => `<svg hidden>${names.map((name) => symbol(name, `icon-${name}`)).join("")}</svg>`;
