import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const MAILS = join(import.meta.dirname, "../mails");
const CLOUDS = readdirSync(MAILS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !entry.name.startsWith("__"))
  .map(({ name }) => name);
const read = (cloud) => readFileSync(join(MAILS, cloud, "invitation.html"), "utf8");
const withoutTags = (html) => html.replace(/<img[^>]*>/g, "");

// The reader blocks the images, unless told otherwise.
async function open(page, html, cloud) {
  await page.unrouteAll();
  await page.route("https://example.org/**", (route) => {
    if (!cloud) return route.abort();
    return route.fulfill({ path: join(MAILS, cloud, route.request().url().split("/").pop()) });
  });
  await page.setContent(html);
}

const parts = (page) =>
  page.evaluate(() => {
    const text = [...document.querySelectorAll("td")].find((cell) => cell.textContent === "Harbor");
    const bands = [...document.querySelectorAll('[class^="on-mist"]')];
    return {
      name: Math.round(text.getBoundingClientRect().x - document.querySelector("h1").getBoundingClientRect().x),
      mist: bands[0].closest("table").offsetHeight,
      bands: bands.map((band) => [band.offsetWidth, band.offsetHeight, getComputedStyle(band).backgroundColor]),
    };
  });

for (const colorScheme of ["light", "dark"]) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme, viewport: { width: 640, height: 700 } });

    test("the images hide the bands under them, and take the same room", async ({ page }) => {
      for (const cloud of CLOUDS) {
        await open(page, read(cloud), cloud);
        const shown = await page.screenshot();
        const { name, mist } = await parts(page);
        expect([name, mist], cloud).toEqual([46, 36]);
        await page.locator('[class^="on-mist"]').evaluateAll((all) => all.forEach((band) => band.style.setProperty("background", "lime", "important")));
        expect((await page.screenshot()).equals(shown), cloud).toBe(true);
      }
    });

    test("without images, three bands fade from the sky to the page", async ({ page }) => {
      for (const cloud of CLOUDS) {
        for (const html of [read(cloud), withoutTags(read(cloud))]) {
          await open(page, html);
          const { name, mist, bands } = await parts(page);
          // What is left of the logo is the space that parted it from the name.
          expect(name, cloud).toBeLessThanOrEqual(10);
          expect(mist, cloud).toBe(36);
          expect(bands.map(([width, height]) => [width, height]), cloud).toEqual([[640, 8], [640, 6], [640, 4]]);
          expect(new Set(bands.map(([, , color]) => color)).size, cloud).toBe(3);
        }
      }
    });

    test("a blocked image leaves no frame over the bands", async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "Firefox and WebKit draw a thin frame around any missing image that has a size");
      const mist = page.locator('table:has(> tbody > tr > [class^="on-mist"])');
      await open(page, read("pileus"));
      const blocked = await mist.screenshot();
      await open(page, withoutTags(read("pileus")));
      expect((await mist.screenshot()).equals(blocked)).toBe(true);
    });
  });
}
