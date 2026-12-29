import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/avatar.html";
const left = (locator) => locator.evaluate((element) => {
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect().left;
});

test("gives the place back to the initials when the image never comes, even one added later", async ({ page }) => {
  await page.goto(CARD);
  const avatars = page.locator(".rows .avatar:has(img)");
  const before = await avatars.count();
  await avatars.first().evaluate((avatar) => {
    const late = avatar.cloneNode(true);
    late.querySelector("img").src = "missing.webp";
    avatar.after(late);
  });
  await expect(page.locator(".rows .avatar + .avatar")).toHaveText("CR");
  await expect(page.locator(".rows .avatar + .avatar > img")).toHaveCount(0);
  await expect(avatars).toHaveCount(before);
});

test("is silent beside a name, and says the whole name when alone", async ({ page }) => {
  await page.goto(CARD);
  await expect(page.getByRole("rowheader", { name: "Camille Roussel camille@maison.example", exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: "Sacha Morel", exact: true })).toHaveText("SM");
});

test("an image fills the shape without being stretched, whatever its proportions", async ({ page }) => {
  await page.goto(CARD);
  const avatar = page.locator('.avatar:has(img[src*="portrait-haut"])').first();
  expect(await avatar.evaluate((element) => [element.offsetWidth, element.offsetHeight])).toEqual([32, 32]);
  const image = avatar.locator("img");
  expect(await image.boundingBox()).toEqual(await avatar.boundingBox());
  expect(await image.evaluate((element) => element.naturalHeight > element.naturalWidth)).toBe(true);
  await expect(image).toHaveCSS("object-fit", "cover");
});

for (const [place, rows, name, detail] of [
  ["list", ".rows > li", "strong", "p"],
  ["table", ".table:not(.table-plain) tbody tr", "th > a", "small"],
]) {
  test(`in a ${place}, the row keeps its height and the text its edge`, async ({ page }) => {
    await page.goto(CARD);
    const row = page.locator(rows).filter({ hasText: "Anne-Sophie" });
    expect((await row.boundingBox()).height).toBeCloseTo(56, 0);

    await page.setViewportSize({ width: 320, height: 640 });
    const avatar = await row.locator(".avatar").boundingBox();
    expect(await left(row.locator(name))).toBeCloseTo(await left(row.locator(detail)), 0);
    expect(await left(row.locator(name))).toBeCloseTo(avatar.x + avatar.width + 12, 0);
  });
}

test("in a table without a frame, starts where the text of the page does", async ({ page }) => {
  await page.goto(CARD);
  const table = page.locator(".table-plain");
  const avatar = await table.locator(".avatar").first().boundingBox();
  expect(avatar.x).toBeCloseTo((await table.boundingBox()).x, 0);
  expect(await left(table.locator("th > a").first())).toBeCloseTo(avatar.x + 44, 0);
});

for (const [where, width] of [["the menu on the left", 1100], ["the menu of a phone", 320]]) {
  test(`in ${where}, the name of the account is level with the entries`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto("/_site/docs/composants/page-side.html");
    if (width === 320) await page.getByRole("button", { name: "Menu" }).click();
    const text = (locator) => locator.evaluate((link) => {
      const node = [...link.childNodes].findLast((child) => child.nodeType === 3 && child.data.trim());
      const range = document.createRange();
      const start = node.data.search(/\S/);
      range.setStart(node, start);
      range.setEnd(node, start + 1);
      return range.getBoundingClientRect().left;
    });
    const account = page.getByRole("link", { name: "Camille Roussel", exact: true });
    await expect(account.locator(".avatar")).toBeVisible();
    expect(await text(account)).toBeCloseTo(await text(page.getByRole("link", { name: "Réglages" })), 0);
  });
}

test("leaves the name of a group in sight above its rows", async ({ page }) => {
  await page.goto("/_site/docs/composants/table.html");
  const group = page.locator(".table-group > th").first();
  await group.evaluate((cell) => cell.insertAdjacentHTML("afterbegin", '<span class="avatar" aria-hidden="true">T</span>'));
  await expect(group).toHaveCSS("position", "sticky");
});

test("on a phone, is level with the box of its row, with or without a detail", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/_site/docs/composants/table.html");
  const rows = page.locator(".table:has([data-select-all]):not(:has(.table-detail)) tbody tr");
  await rows.evaluateAll((all) => {
    for (const row of all) row.querySelector("th").insertAdjacentHTML("afterbegin", '<span class="avatar" aria-hidden="true">CR</span>');
    all[0].querySelector("small").remove();
  });
  const middle = async (locator) => {
    const { y, height } = await locator.boundingBox();
    return y + height / 2;
  };
  for (const row of [rows.nth(0), rows.nth(1)]) {
    const gap = (await middle(row.locator("th > a"))) - (await middle(row.getByRole("checkbox")));
    expect(Math.abs(gap)).toBeLessThanOrEqual(1.5);
  }
});
