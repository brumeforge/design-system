import { expect, test } from "@playwright/test";

const URL = "/_site/docs/components/reel.html";
const screen = (page, index) => page.frameLocator(".reel iframe").nth(index);

test("each screen keeps its color and its logo, whatever the visitor chose", async ({ page }) => {
  await page.goto(URL);
  await page.evaluate(() => localStorage.setItem("brume-accent", `cumulonimbus ${new URL("../../logos/cumulonimbus.svg", location.href)}`));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-accent", "cumulonimbus");
  for (const [index, cloud] of ["cirrus", "pileus", "stratocumulus"].entries()) {
    await page.locator(".reel > li").nth(index).scrollIntoViewIfNeeded();
    await expect(screen(page, index).locator("html")).toHaveAttribute("data-accent", cloud);
    await expect(screen(page, index).locator(".brand img").first()).toHaveAttribute("src", new RegExp(`/logos/${cloud}\\.svg$`));
  }
});

test("the keyboard goes from link to link, never into a screen, and each comes into view", async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 900 });
  await page.goto(URL);
  await page.locator(".reel").focus();
  for (const name of ["Menu on the left", "Site page", "Menu at the top"]) {
    await page.keyboard.press("Tab");
    const link = page.locator(".reel").getByRole("link", { name });
    await expect(link).toBeFocused();
    await expect(link.locator("strong")).toBeInViewport({ ratio: 1 });
  }
});

test("a long text pushes its screen down, and two lines leave the screens in line", async ({ page }) => {
  await page.goto(URL);
  const tops = () => page.locator(".reel iframe").evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().top)));
  expect(new Set(await tops()).size).toBe(1);
  await page.locator(".reel small").first().evaluate((el) => (el.textContent = "Every member, their role and their last visit. ".repeat(6)));
  const text = await page.locator(".reel small").first().boundingBox();
  expect((await tops())[0]).toBeGreaterThanOrEqual(text.y + text.height);
});

test("the next screen is cut by the edge", async ({ page }) => {
  await page.goto(URL);
  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const cut = await page.locator(".reel").evaluate((reel) => {
      const edge = reel.getBoundingClientRect().right;
      return [...reel.children].some((item) => item.getBoundingClientRect().left < edge && item.getBoundingClientRect().right > edge);
    });
    expect(cut, `${width} px`).toBe(true);
  }
});
