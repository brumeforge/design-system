import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/video.html";
const player = (page) => page.locator(".demo .player").first();
const video = (page) => player(page).locator("video");
const button = (page, name) => player(page).getByRole("button", { name, exact: true });
const bar = (page) => player(page).getByRole("group", { name: "Playback controls" });
const captions = (page) => player(page).locator(".player-captions span");
const state = (page, name) => video(page).evaluate((video, name) => video[name], name);
const play = async (page) => {
  await button(page, "Play video").press("Enter");
  await expect.poll(() => state(page, "currentTime")).toBeGreaterThan(0.2);
};
// As a person does: WebKit may ignore a jump asked for at the very moment of a pause.
const pauseAtSecondCaption = async (page) => {
  await button(page, "Pause").press("Enter");
  await expect(button(page, "Play")).toBeVisible();
  await player(page).getByRole("slider", { name: "Position" }).press("ArrowRight");
};

test.beforeEach(async ({ page }) => {
  await page.goto(CARD);
  await expect.poll(() => state(page, "duration")).toBeGreaterThan(20);
});

test("starts from one button, then gives the bar and the focus", async ({ page }) => {
  await expect(bar(page)).toBeHidden();
  await play(page);
  await expect(button(page, "Play video")).toBeHidden();
  await expect(button(page, "Pause")).toBeFocused();
});

test("a click on the picture pauses, and plays again", async ({ page }) => {
  await play(page);
  await video(page).click({ position: { x: 100, y: 60 } });
  expect(await state(page, "paused")).toBe(true);
  await video(page).click({ position: { x: 100, y: 60 } });
  expect(await state(page, "paused")).toBe(false);
});

test("the name of an icon leaves the slider alone", async ({ page }) => {
  await play(page);
  const mute = button(page, "Mute");
  // At the very bottom of the window, there is no room under the bar.
  await player(page).evaluate((element) => element.scrollIntoView({ block: "center" }));
  await mute.hover();
  const name = player(page).locator(".tooltip");
  await expect(name).toHaveText("Mute");
  const [below, tip] = [await mute.boundingBox(), await name.boundingBox()];
  expect(tip.y).toBeGreaterThanOrEqual(below.y + below.height);
});

test("the bar leaves after three seconds, but not in pause nor under the keyboard", async ({ page }) => {
  await play(page);
  await page.waitForTimeout(3300);
  await expect(bar(page)).toHaveCSS("opacity", "1");

  await button(page, "Pause").evaluate((button) => button.blur());
  await video(page).hover({ position: { x: 100, y: 60 } });
  await expect(bar(page)).toHaveCSS("opacity", "0", { timeout: 4500 });
  await page.keyboard.press("Tab");
  await player(page).getByRole("slider", { name: "Position" }).focus();
  await expect(bar(page)).toHaveCSS("opacity", "1");

  await player(page).getByRole("slider", { name: "Position" }).blur();
  await video(page).click({ position: { x: 100, y: 60 } });
  await page.waitForTimeout(3300);
  await expect(bar(page)).toHaveCSS("opacity", "1");
});

test("the bar leaves once the pointer or the keyboard has left it", async ({ page }) => {
  await play(page);
  await button(page, "Pause").evaluate((button) => button.blur());
  await button(page, "Pause").hover();
  await page.waitForTimeout(3300);
  await expect(bar(page)).toHaveCSS("opacity", "1");
  await page.mouse.move(0, 0);
  await expect(bar(page)).toHaveCSS("opacity", "0", { timeout: 4500 });
});

test("the bar leaves after a speed chosen with the mouse", async ({ page }) => {
  await play(page);
  await player(page).getByLabel("Speed").click();
  await player(page).getByLabel("Speed").selectOption("0.75");
  await video(page).hover({ position: { x: 100, y: 60 } });
  await expect(bar(page)).toHaveCSS("opacity", "0", { timeout: 4500 });
});

test("sets the volume, and keeps its bar under the hand", async ({ page }) => {
  await play(page);
  const volume = player(page).getByRole("slider", { name: "Volume" });
  await volume.press("ArrowLeft");
  expect(await state(page, "volume")).toBeCloseTo(0.95);
  await page.waitForTimeout(3300);
  await expect(bar(page)).toHaveCSS("opacity", "1");
});

test("keeps its caption, or its absence, through an answer of htmx", async ({ page }) => {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  const html = await (await page.request.get(CARD)).text();
  const figure = html.slice(html.indexOf('<figure class="player">'), html.indexOf("</figure>") + 9);
  await page.route("**/player", (route) => route.fulfill({ contentType: "text/html", body: figure }));
  const refresh = () => player(page).evaluate((target) => window.htmx.ajax("GET", "/player", { target, swap: "outerMorph" }));
  await play(page);
  await pauseAtSecondCaption(page);
  await expect(captions(page)).toHaveText(/^\[The big rabbit stretches/);
  await refresh();
  await expect(captions(page)).toHaveText(/^\[The big rabbit stretches/);
  await button(page, "Captions").click();
  await refresh();
  await expect(button(page, "Captions")).toHaveAttribute("aria-pressed", "false");
  await expect(captions(page)).toBeHidden();
});

test("writes whole captions above the bar, until they are turned off", async ({ page }) => {
  await play(page);
  await pauseAtSecondCaption(page);
  for (const width of [1200, 414, 390, 375, 320]) {
    await page.setViewportSize({ width, height: 700 });
    await expect(captions(page)).toHaveText(/^\[The big rabbit stretches .* a long yawn\]$/);
    const text = await captions(page).boundingBox();
    const picture = await player(page).locator(".player-screen").boundingBox();
    const slider = await player(page).getByRole("slider", { name: "Position" }).boundingBox();
    expect(text.y).toBeGreaterThanOrEqual(picture.y);
    expect(text.x).toBeGreaterThanOrEqual(picture.x);
    expect(text.x + text.width).toBeLessThanOrEqual(picture.x + picture.width);
    expect(text.y + text.height).toBeLessThanOrEqual(slider.y + 1);
  }
  await button(page, "Captions").click();
  await expect(button(page, "Captions")).toHaveAttribute("aria-pressed", "false");
  await expect(captions(page)).toBeHidden();
});

test("keeps its captions clear of the slider in forced colours", async ({ browserName, page }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  await play(page);
  await button(page, "Pause").click();
  await expect(captions(page)).toBeVisible();
  const [text, slider] = [await captions(page).boundingBox(), await player(page).getByRole("slider", { name: "Position" }).boundingBox()];
  expect(text.y + text.height).toBeLessThanOrEqual(slider.y + 1);
});

test("takes the whole screen, and names the way out", async ({ page }) => {
  await play(page);
  await button(page, "Full screen").click();
  await expect(button(page, "Exit full screen")).toBeVisible();
  // Whatever the shape of the picture: this one is taller than the screen.
  await video(page).evaluate((video) => (video.style.aspectRatio = "9 / 16"));
  const inside = await bar(page).evaluate((bar) => bar.getBoundingClientRect().bottom <= innerHeight);
  expect(inside).toBe(true);
  await button(page, "Exit full screen").click();
  await expect(button(page, "Full screen")).toBeVisible();
});

test("keeps its place when the file cannot be read, and offers it", async ({ page }) => {
  const before = await player(page).locator(".player-screen").boundingBox();
  await video(page).evaluate((video) => (video.src = "missing.webm"));
  await expect(player(page).getByRole("link")).toHaveText("Download it (WebM, 532 KB)");
  await expect(button(page, "Play video")).toBeHidden();
  await expect(bar(page)).toBeHidden();
  expect(await player(page).locator(".player-screen").boundingBox()).toEqual(before);
  // Over the poster, the sentence could not be read.
  expect(await player(page).locator(".player-error").boundingBox()).toEqual(before);

  await video(page).evaluate((video) => (video.src = "../../examples/media/big-buck-bunny.webm"));
  await expect(button(page, "Play video")).toBeVisible();
  await expect(player(page).getByRole("link")).toBeHidden();
});

test("holds its bar in two rows at every width, with whole speeds", async ({ page }) => {
  await play(page);
  for (const width of [640, 520, 500, 480, 430, 414, 390, 375, 360, 320]) {
    await page.setViewportSize({ width, height: 700 });
    const tops = await player(page).locator(".player-bar :is(.btn, select, [data-player='volume'])").evaluateAll((all) =>
      all.filter((control) => control.offsetWidth).map((control) => control.getBoundingClientRect()).map((box) => box.top + box.height / 2),
    );
    expect(Math.max(...tops) - Math.min(...tops), `${width} px`).toBeLessThan(1);
  }
  const room = await player(page).getByLabel("Speed").evaluate((select) => {
    const style = getComputedStyle(select);
    const context = document.createElement("canvas").getContext("2d");
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    return select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - context.measureText("1.25×").width;
  });
  expect(room).toBeGreaterThanOrEqual(0);
});

test("holds its bar in two rows for a video of several hours", async ({ page }) => {
  await play(page);
  await video(page).evaluate((video) => {
    video.pause();
    Object.defineProperty(video, "duration", { value: 7449 });
    Object.defineProperty(video, "currentTime", { value: 4360 });
    video.dispatchEvent(new Event("durationchange"));
  });
  await expect(player(page).locator(".player-time")).toHaveText("1:12:40 / 2:04:09");
  for (let width = 440; width <= 640; width += 10) {
    await page.setViewportSize({ width, height: 700 });
    const [time, options] = await Promise.all(
      [".player-time", ".player-options"].map((part) => player(page).locator(part).boundingBox()),
    );
    expect(time.y, `${width} px`).toBeGreaterThan(options.y);
  }
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true });

  test("the first touch brings the bar back, the second one pauses", async ({ page }) => {
    await button(page, "Play video").tap();
    await expect(player(page)).toHaveAttribute("data-idle", "", { timeout: 6000 });
    await video(page).tap({ position: { x: 100, y: 60 } });
    await expect(player(page)).not.toHaveAttribute("data-idle");
    expect(await state(page, "paused")).toBe(false);
    await video(page).tap({ position: { x: 100, y: 60 } });
    expect(await state(page, "paused")).toBe(true);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("leaves the controls to the browser", async ({ page }) => {
    await expect(video(page)).toHaveAttribute("controls", "");
    await expect(button(page, "Play video")).toBeHidden();
    await expect(bar(page)).toBeHidden();
  });
});

// Safari has no list of cues until the file of the captions is read.
test("a video whose captions are not read yet raises no error", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.evaluate(() => {
    const player = document.querySelector(".player:has(track)");
    const copy = player.cloneNode(true);
    delete copy.dataset.ready;
    copy.querySelector("track").removeAttribute("src");
    player.after(copy);
    document.dispatchEvent(new CustomEvent("htmx:after:swap"));
  });
  await expect(page.locator(".player[data-ready]:has(track:not([src]))")).toHaveCount(1);
  expect(errors).toEqual([]);
});
