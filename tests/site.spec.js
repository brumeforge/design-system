import { readdirSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const CARDS = readdirSync(join(import.meta.dirname, "../docs/composants")).map(
  (file) => `docs/composants/${file.replace("README", "index").replace(/md$/, "html")}`,
);
const PAGES = ["index.html", "docs/direction-artistique.html", "docs/technique.html", "logos/index.html", ...CARDS];

for (const path of PAGES) {
  test.describe(path, () => {
    test("links only to pages, files and anchors that exist", async ({ page, request }) => {
      await page.goto(`/_site/${path}`);
      const urls = await page
        .locator("a[href], img[src], audio[src], video[src], track[src], link[href], script[src]")
        .evaluateAll((all) => all.map((element) => element.href || element.src));
      const broken = [];
      for (const url of new Set(urls.filter((url) => url.startsWith(new URL(page.url()).origin)))) {
        const { hash, pathname } = new URL(url);
        const response = await request.get(pathname);
        const missingAnchor = hash && !(await response.text()).includes(`id="${decodeURIComponent(hash.slice(1))}"`);
        if (!pathname.startsWith("/_site/") || !response.ok() || missingAnchor) broken.push(url);
      }
      expect(broken).toEqual([]);
    });

    test("runs under a strict security policy", async ({ page }) => {
      await page.addInitScript(() => {
        window.violations = [];
        document.addEventListener("securitypolicyviolation", (e) => window.violations.push(e.violatedDirective));
      });
      await page.goto(`/_site/${path}`);
      expect(await page.evaluate(() => window.violations)).toEqual([]);
    });

    test("fits a 320 px wide screen", async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(`/_site/${path}`);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    for (const colorScheme of ["light", "dark"]) {
      test(`has no defect that axe can find in the ${colorScheme} theme`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(`/_site/${path}`);
        const { violations } = await new AxeBuilder({ page })
          .options({
            runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
            rules: { "target-size": { enabled: true } },
          })
          .analyze();
        expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
      });
    }
  });
}
