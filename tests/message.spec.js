import { expect, test } from "@playwright/test";

const ICON = '<svg class="icon" aria-hidden="true"></svg>';
const TITLE = "<p><strong>The backup failed</strong></p>";
const TEXT = "<p>The disk is full. Earlier backups can still be read.</p>";
const BUTTON = '<button class="btn" type="button">Run the backup again</button>';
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
    lines: await demo.locator(".message > div").evaluate((text) => {
      const range = document.createRange();
      range.selectNodeContents(text.querySelector("p"));
      return [...range.getClientRects()].map((line) => line.toJSON());
    }),
    icon: await box(".message > .icon"),
    text: await box(".message > div"),
    action: await box("button"),
  };
}

const middle = ({ y, height }) => y + height / 2;
const expectLevel = (a, b) => expect(Math.abs(middle(a) - middle(b))).toBeLessThanOrEqual(1);

test.beforeEach(async ({ page }) => {
  await page.goto("/_site/docs/components/message.html");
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

const SENTENCE = "<p>The invitation of Anne-Sophie Vandenbroucke has expired.</p>";
const BUTTONS = {
  ...ACTIONS,
  "a button with an icon": BUTTON.replace(">", `>${ICON}`),
  "a busy button": BUTTON.replace(">", ' aria-busy="true">'),
};

for (const [name, action] of Object.entries(BUTTONS)) {
  test(`a single sentence is level with its icon and ${name}`, async ({ page }) => {
    const { message, icon, text, action: button } = await boxes(page, 700, "<p>The connection is down.</p>", action);
    expectLevel(icon, button);
    expectLevel(text, button);
    expectLevel(message, button);
    expect(button.height).toBe(38);
  });

  test(`a sentence on two lines has its icon and ${name} on the first`, async ({ page }) => {
    const { icon, lines, action: button } = await boxes(page, 540, SENTENCE, action);
    expect(lines).toHaveLength(2);
    expect(button.x).toBeGreaterThan(lines[0].right);
    expectLevel(icon, lines[0]);
    expectLevel(button, lines[0]);
  });
}

test("on a phone, the icon is on the first line of a sentence, as close to the edge as with a title", async ({ page }) => {
  const { message, icon, lines, action } = await boxes(page, 288, SENTENCE, BUTTON);
  expect(lines).toHaveLength(2);
  expect(action.y).toBeGreaterThan(lines[1].bottom);
  expectLevel(icon, lines[0]);
  const titled = await boxes(page, 288, TITLE + TEXT, BUTTON);
  expect(Math.abs(icon.y - message.y - (titled.icon.y - titled.message.y))).toBeLessThanOrEqual(1);
});

test("a link keeps the colour of its message under the pointer", async ({ page }) => {
  await page.goto("/_site/docs/components/message.html");
  const link = page.locator(".demo").getByRole("link", { name: "See the log" });
  const color = await link.evaluate((a) => getComputedStyle(a.closest(".message")).color);
  await link.hover();
  await expect(link).toHaveCSS("text-decoration-thickness", "2px");
  await expect(link).toHaveCSS("color", color);
});
