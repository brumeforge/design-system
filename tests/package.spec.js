import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const KIT = join(import.meta.dirname, "..", "brume");

test("SHA256SUMS covers every file of the kit", () => {
  const files = readdirSync(KIT, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== "SHA256SUMS")
    .map((entry) => join(entry.parentPath, entry.name).slice(KIT.length + 1))
    .sort();
  const expected = files.map((file) => {
    const hash = createHash("sha256").update(readFileSync(join(KIT, file)));
    return `${hash.digest("hex")}  ${file}`;
  });
  expect(readFileSync(join(KIT, "SHA256SUMS"), "utf8").trimEnd().split("\n")).toEqual(expected);
});
