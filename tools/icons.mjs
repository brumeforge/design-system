// One SVG file that holds Tabler icons, each reached with <use href="…#name">.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const OUTLINE = join(import.meta.dirname, "../node_modules/@tabler/icons/icons/outline");

function symbol(name) {
  const svg = readFileSync(join(OUTLINE, `${name}.svg`), "utf8");
  // The first path of a Tabler icon is an invisible bounding box.
  const shapes = svg.match(/<(path|circle|rect|line)\b[^>]*>/g).filter((shape) => !shape.includes('stroke="none"'));
  return `<symbol id="${name}" viewBox="0 0 24 24">${shapes.join("")}</symbol>`;
}

export const sprite = (names) => `<svg xmlns="http://www.w3.org/2000/svg">\n${names.map(symbol).join("\n")}\n</svg>\n`;
