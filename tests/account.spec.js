import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PHONE = { width: 320, height: 640 };
const WIDE = { width: 1100, height: 700 };

const account = (page) => page.getByRole("button", { name: "Camille Roussel" });
const menu = (page) => page.locator(".account + .menu");
const signOut = (page) => menu(page).getByRole("button", { name: "Sign out" });

// The example has its menu at the top. The other layout only changes the class of the body.
async function open(page, layout, viewport) {
  await page.setViewportSize(viewport);
  await page.goto("/_site/docs/components/page-account.html");
  await page.evaluate((layout) => (document.body.className = layout), layout);
  if (viewport === PHONE) await page.getByRole("button", { name: "Menu" }).click();
}

for (const layout of ["page-top", "page-side"]) {
  for (const [where, viewport] of [["on a wide screen", WIDE], ["on a phone", PHONE]]) {
    test.describe(`${layout}, ${where}`, () => {
      test.beforeEach(({ page }) => open(page, layout, viewport));

      test("the name looks like the link that leads to the account", async ({ page }) => {
        const look = () =>
          page.locator(".account").evaluate((element) => {
            const style = getComputedStyle(element);
            const { x, y, height } = element.getBoundingClientRect();
            const avatar = element.querySelector(".avatar").getBoundingClientRect();
            const kept = ["color", "backgroundColor", "borderStyle", "fontSize", "fontWeight", "cursor", "textAlign"].map((name) => style[name]);
            return [...kept, Math.round(y), Math.round(height), Math.round(avatar.x - x)];
          });
        await page.mouse.move(0, 0);
        const button = await look();
        await page.locator(".account").evaluate((element) => {
          const link = document.createElement("a");
          link.className = "account";
          link.href = "#account";
          link.innerHTML = element.innerHTML;
          element.replaceWith(link);
        });
        expect(button).toEqual(await look());
      });

      test("the menu opens next to the name, inside the screen", async ({ page }) => {
        await account(page).click();
        await expect(menu(page)).toBeInViewport({ ratio: 1 });
        // In a bar, it leaves the bar whole.
        const inBar = layout === "page-top" && viewport === WIDE;
        const [a, b] = [await (inBar ? page.locator(".page-header") : account(page)).boundingBox(), await menu(page).boundingBox()];
        expect(Math.max(b.y - (a.y + a.height), a.y - (b.y + b.height))).toBeCloseTo(6, 0);
      });

      test("the name stays marked while its menu is open", async ({ page }) => {
        const ground = () => account(page).evaluate((button) => getComputedStyle(button).backgroundColor);
        const closed = await ground();
        await account(page).press("Enter");
        await expect(menu(page)).toBeVisible();
        expect(await ground()).not.toBe(closed);
      });

      test("Escape closes the menu and gives the focus back to the name", async ({ page }) => {
        await account(page).press("Enter");
        await expect(menu(page).getByRole("link", { name: "Your account" })).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(menu(page)).toBeHidden();
        await expect(account(page)).toBeFocused();
      });

      for (const colorScheme of ["light", "dark"]) {
        test(`the opened menu has no defect that axe can find, ${colorScheme}`, async ({ page }) => {
          await page.emulateMedia({ colorScheme });
          await account(page).click();
          const { violations } = await new AxeBuilder({ page })
            .options({ runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"], rules: { "target-size": { enabled: true } } })
            .analyze();
          expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([]);
        });
      }
    });
  }
}

test("on a phone, the whole line opens the menu", async ({ page }) => {
  await open(page, "page-top", PHONE);
  const [button, entry] = [await account(page).boundingBox(), await page.locator(".nav a").first().boundingBox()];
  expect(button.width).toBeCloseTo(entry.width, 0);
});

test("a very long name never widens the page", async ({ page }) => {
  for (const [layout, viewport] of [["page-top", { width: 800, height: 700 }], ["page-side", WIDE], ["page-top", PHONE]]) {
    await open(page, layout, viewport);
    await account(page).evaluate((button) => (button.childNodes[2].data = "Wilhelmina Vanderberg-Okonkwo-Montgomery de La Rochefoucauld"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await expect(page.locator(".account > .icon")).toBeInViewport({ ratio: 1 });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("signing out sends the form by POST", async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto("/_site/docs/components/page-account.html");
    await page.route("**/sign-out", (route) => route.fulfill({ body: "Signed out" }));
    await account(page).click();
    const [request] = await Promise.all([page.waitForRequest("**/sign-out"), signOut(page).click()]);
    expect(request.method()).toBe("POST");
  });
});
