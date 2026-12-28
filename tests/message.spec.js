import { expect, test } from "@playwright/test";

const ICON = '<svg class="icon" aria-hidden="true"></svg>';
const TITLE = "<p><strong>La sauvegarde a échoué</strong></p>";
const TEXT = "<p>Le disque est plein. Les sauvegardes précédentes restent lisibles.</p>";
const BUTTON = '<button class="btn" type="button">Relancer la sauvegarde</button>';
const ACTIONS = { "a button": BUTTON, "a form": `<form method="post">${BUTTON}</form>` };

async function boxes(page, width, text, action) {
  const demo = page.locator(".demo").first();
  await demo.evaluate(
    (element, { html, width }) => {
      element.innerHTML = html;
      // Not a style attribute, which the strict policy refuses.
      element.style.width = `${width}px`;
      element.style.padding = 0;
    },
    { width, html: `<div class="message message-danger">${ICON}<div>${text}</div>${action}</div>` },
  );
  const box = (selector) => demo.locator(selector).boundingBox();
  return {
    message: await box(".message"),
    icon: await box(".icon"),
    text: await box(".message > div"),
    action: await box("button"),
  };
}

const middle = ({ y, height }) => y + height / 2;
const expectLevel = (a, b) => expect(Math.abs(middle(a) - middle(b))).toBeLessThanOrEqual(1);

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/composants/message.html");
});

for (const [name, action] of Object.entries(ACTIONS)) {
  test(`${name} stands on the right of the text`, async ({ page }) => {
    const { message, text, action: button } = await boxes(page, 700, TITLE + TEXT, action);
    expect(button.x).toBeGreaterThan(text.x + text.width);
    expect(message.x + message.width - button.x - button.width).toBeLessThan(20);
    expectLevel(button, text);
  });

  test(`${name} goes under the text in a narrow column of a wide screen`, async ({ page }) => {
    const { icon, text, action: button } = await boxes(page, 300, TITLE + TEXT, action);
    expect(button.y).toBeGreaterThanOrEqual(text.y + text.height);
    expect(button.x).toBeCloseTo(text.x, 0);
    expect(icon.y).toBeLessThan(text.y + 20);
  });
}

test("the text stays beside the icon in a very narrow column", async ({ page }) => {
  const { icon, text } = await boxes(page, 200, TITLE + TEXT, BUTTON);
  expect(text.x).toBeGreaterThan(icon.x + icon.width);
  expect(text.y).toBeLessThanOrEqual(icon.y);
});

test("a single sentence is level with its icon and its button", async ({ page }) => {
  const { icon, text, action } = await boxes(page, 700, "<p>La connexion est coupée.</p>", BUTTON);
  expectLevel(icon, action);
  expectLevel(text, action);
});

test("a link keeps the colour of its message under the pointer", async ({ page }) => {
  await page.goto("/_site/docs/composants/message.html");
  const link = page.locator(".demo").getByRole("link", { name: "Voir le journal" });
  const color = await link.evaluate((a) => getComputedStyle(a.closest(".message")).color);
  await link.hover();
  await expect(link).toHaveCSS("text-decoration-thickness", "2px");
  await expect(link).toHaveCSS("color", color);
});
