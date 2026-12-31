import { expect, test } from "@playwright/test";

test("a long text wraps between two lines that stay visible", async ({ page }) => {
  await page.goto("/_site/docs/components/separator.html");
  const separator = page.locator(".demo .separator").last();
  const measure = () =>
    separator.evaluate((element) => ({
      lines: ["::before", "::after"].map((side) => {
        const { borderTopStyle, width } = getComputedStyle(element, side);
        return borderTopStyle === "solid" ? Number.parseFloat(width) : 0;
      }),
      overflow: element.scrollWidth - element.clientWidth,
    }));
  const wide = await measure();
  expect(wide.lines[0]).toBeGreaterThan(24);
  expect(wide.lines[0]).toBeCloseTo(wide.lines[1], 0);

  await separator.evaluate((element) => {
    const box = document.createElement("div");
    box.style.width = "160px";
    element.replaceWith(box);
    box.append(element);
    element.textContent = "or, if you do not have an account yet";
  });

  const narrow = await measure();
  expect(narrow.lines).toEqual([24, 24]);
  expect(narrow.overflow).toBe(0);
});

test("keeps its distance between two forms, inside a form and outside", async ({ page }) => {
  await page.goto("/_site/docs/components/separator.html");
  const gaps = await page.locator(".demo").first().evaluate((demo) => {
    const ways = '<form class="form"><button class="btn">Sign in</button></form><p class="separator">or</p><form><button class="btn">Use a passkey</button></form>';
    demo.innerHTML = `<div>${ways}</div><div class="form">${ways}</div>`;
    return [...demo.children].flatMap(({ children: [above, word, below] }) => {
      const [one, two, three] = [above, word, below].map((part) => part.getBoundingClientRect());
      return [two.top - one.bottom, three.top - two.bottom];
    });
  });
  expect(gaps).toEqual([20, 20, 20, 20]);
});
