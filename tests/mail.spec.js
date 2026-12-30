import { expect, test } from "@playwright/test";

const list = (page) => page.locator(".pane-list");
const reading = (page) => page.locator(".pane-read");

test("shows one pane at a time on a phone, and the Back button goes from one to the other", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/_site/templates/mail/index.html");
  await expect(list(page)).toBeVisible();
  await expect(reading(page)).toBeHidden();
  await page.getByRole("link", { name: /Oluwaseun Adebayo-Fitzgerald/ }).click();
  await expect(page).toHaveURL(/message\.html$/);
  await expect(reading(page)).toBeVisible();
  await expect(list(page)).toBeHidden();
  await page.goBack();
  await expect(list(page)).toBeVisible();
  await page.goForward();
  await page.getByRole("link", { name: "Back to Inbox" }).click();
  await expect(list(page)).toBeVisible();
  await expect(reading(page)).toBeHidden();
});

test("keeps the message open whatever the address says", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/_site/templates/mail/message.html");
  await page.getByRole("link", { name: "Skip to content" }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#content$/);
  await expect(reading(page)).toBeVisible();
});

for (const width of [390, 900]) {
  test(`searches from the message at ${width} px, where the list is hidden`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/_site/templates/mail/message.html");
    await expect(list(page)).toBeHidden();
    await page.keyboard.press("Control+k");
    await expect(page.getByRole("dialog", { name: "Search mail" })).toBeVisible();
    await expect(page.getByRole("combobox")).toBeFocused();
  });
}

test("opens a chat at its end", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto("/_site/templates/mail/chat.html");
  await expect(page.locator(".thread > li").last()).toBeInViewport({ ratio: 1 });
  await expect(page.locator(".thread > li").first()).not.toBeInViewport();
  await expect(page.locator(".composer")).toBeInViewport({ ratio: 1 });
});
