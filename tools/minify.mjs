// Writes the files that an application loads in production, next to the readable ones, which stay the source.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { transformSync } from "esbuild";

// The versions of docs/browser-support.md.
const target = ["chrome123", "edge123", "firefox125", "safari17.5"];

export const minify = (kit) =>
  [["brume", "css"], ["brume", "js"], ["charts", "js"]].map(([name, loader]) => {
    const { code } = transformSync(readFileSync(join(kit, `${name}.${loader}`), "utf8"), { loader, minify: true, target });
    const file = `${name}.min.${loader}`;
    writeFileSync(join(kit, file), code);
    return file;
  });
