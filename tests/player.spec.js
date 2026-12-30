import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/audio.html";
const player = (page, index = 0) => page.locator(".demo .player").nth(index);
const media = (player) => player.locator("audio");
const button = (player, name) => player.getByRole("button", { name, exact: true });
const slider = (player) => player.getByRole("slider", { name: "Position" });
const volume = (player) => player.getByRole("slider", { name: "Volume" });
const state = (player, name) => media(player).evaluate((media, name) => media[name], name);
const ready = async (player) => expect.poll(() => state(player, "duration")).toBeGreaterThan(20);

test.beforeEach(async ({ page }) => {
  await page.goto(CARD);
  await ready(player(page));
});

test("plays and pauses, with a button that says what it will do", async ({ page }) => {
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:00 of 0:30");
  await button(player(page), "Play").press("Enter");
  await expect(button(player(page), "Pause")).toBeFocused();
  await expect(button(player(page), "Pause").locator("use")).toHaveAttribute("href", /#player-pause$/);
  await expect.poll(() => state(player(page), "currentTime")).toBeGreaterThan(0.3);
  await expect(button(player(page), "Pause")).toHaveAttribute("aria-busy", "false");

  await button(player(page), "Pause").click();
  await expect(button(player(page), "Play")).toBeVisible();
  expect(await state(player(page), "paused")).toBe(true);
});

// WebKit under Linux may miss a jump that closely follows another: `seeking` is false again, but `currentTime` stays at
// a former time, even on a page with nothing but an <audio>. The traces are in issue #91. In WebKit, the test of
// several jumps therefore replaces `currentTime` with a plain stored value; the tests that jump once use the real one.
const keepTime = (media) =>
  media.evaluate((media) => {
    let time = 0;
    Object.defineProperty(media, "currentTime", {
      get: () => time,
      set(value) {
        time = Number(value);
        media.dispatchEvent(new Event("seeking"));
      },
    });
  });

test("shows the time of the sound after a jump with an arrow", async ({ page }) => {
  await slider(player(page)).press("ArrowRight");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:05 of 0:30");
  await expect(player(page).locator(".player-time")).toHaveText("0:05 / 0:30");
  expect(await state(player(page), "currentTime")).toBeCloseTo(5, 1);
});

test("moves by five seconds with the arrows, and to both ends", async ({ page, browserName }) => {
  if (browserName === "webkit") await keepTime(media(player(page)));
  await slider(player(page)).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:10 of 0:30");
  await expect(player(page).locator(".player-time")).toHaveText("0:10 / 0:30");
  await page.keyboard.press("ArrowLeft");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:05 of 0:30");
  await page.keyboard.press("End");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:30 of 0:30");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowLeft");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:00 of 0:30");
});

test("jumps to the place of a click on the shape of the sound, and colours what was played", async ({ page }) => {
  const box = await slider(player(page)).boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(() => state(player(page), "currentTime")).toBeGreaterThan(13);
  expect(await state(player(page), "currentTime")).toBeLessThan(17);
  const cut = await player(page).locator(".player-wave svg").nth(1).evaluate((svg) => getComputedStyle(svg).clipPath);
  expect(Number(cut.match(/([\d.]+)%/)[1])).toBeGreaterThan(43);
  expect(Number(cut.match(/([\d.]+)%/)[1])).toBeLessThan(57);
});

test("plays one sound at a time", async ({ page }) => {
  await ready(player(page, 1));
  await button(player(page), "Play").click();
  await expect(button(player(page), "Pause")).toBeVisible();
  await button(player(page, 1), "Play").click();
  await expect(button(player(page, 1), "Pause")).toBeVisible();
  await expect(button(player(page), "Play")).toBeVisible();
  expect(await state(player(page), "paused")).toBe(true);
});

test("changes the speed and cuts the sound", async ({ page }) => {
  await player(page).getByLabel("Speed").selectOption("1.5");
  expect(await state(player(page), "playbackRate")).toBe(1.5);
  await button(player(page), "Mute").click();
  expect(await state(player(page), "muted")).toBe(true);
  await button(player(page), "Unmute").click();
  expect(await state(player(page), "muted")).toBe(false);
});

test("sets the volume with the keyboard and with the pointer, and leaves the time alone", async ({ page }) => {
  await volume(player(page)).focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  expect(await state(player(page), "volume")).toBeCloseTo(0.9);
  const box = await volume(player(page)).boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  expect(await state(player(page), "volume")).toBeCloseTo(0.5, 1);
  expect(await state(player(page), "currentTime")).toBe(0);
});

test("cuts the sound at nothing, and gives back the volume from before", async ({ page }) => {
  await volume(player(page)).fill("40");
  await button(player(page), "Mute").click();
  await expect(volume(player(page))).toHaveValue("0");
  await button(player(page), "Unmute").click();
  await expect(volume(player(page))).toHaveValue("40");

  // One gesture goes through every level on its way down.
  const box = await volume(player(page)).boundingBox();
  await page.mouse.move(box.x + box.width * 0.42, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 5, box.y + box.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(volume(player(page))).toHaveValue("0");
  expect(await state(player(page), "muted")).toBe(true);
  await button(player(page), "Unmute").click();
  expect(await state(player(page), "volume")).toBeCloseTo(0.4, 1);

  await button(player(page), "Mute").click();
  await expect(volume(player(page))).toHaveValue("0");
  await volume(player(page)).press("ArrowRight");
  await expect(button(player(page), "Mute")).toBeVisible();
  expect(await state(player(page), "volume")).toBeCloseTo(0.05);
});

test("takes a key held down for one gesture, and one player for itself", async ({ page }) => {
  await ready(player(page, 1));
  // Down and back without letting go: some browsers then report no change.
  const box = await volume(player(page, 1)).boundingBox();
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 2, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, y, { steps: 4 });
  await page.mouse.move(box.x + box.width - 2, y, { steps: 4 });
  await page.mouse.up();

  await volume(player(page)).fill("20");
  await volume(player(page)).focus();
  for (let step = 0; step < 4; step++) await page.keyboard.down("ArrowLeft");
  await page.keyboard.up("ArrowLeft");
  await expect(volume(player(page))).toHaveValue("0");
  await button(player(page), "Unmute").click();
  await expect(volume(player(page))).toHaveValue("20");
});

test("hides the volume where a page cannot set it, as on an iPhone", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLMediaElement.prototype, "volume", { get: () => 1, set: () => {} }),
  );
  await page.reload();
  await ready(player(page));
  await expect(button(player(page), "Mute")).toBeVisible();
  await expect(volume(player(page))).toBeHidden();
  // The name of the last icon stays inside the page.
  await page.setViewportSize({ width: 412, height: 700 });
  await expect(button(player(page), "Mute")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(412);
});

test("gives the line of time all the room beside the play button", async ({ page }) => {
  for (const width of [1200, 320]) {
    await page.setViewportSize({ width, height: 700 });
    const [bar, line, time] = await Promise.all(
      [".player-bar", ".player-wave", ".player-time"].map((part) => player(page).locator(part).boundingBox()),
    );
    expect(line.x + line.width).toBeCloseTo(bar.x + bar.width, 0);
    expect(time.y).toBeGreaterThanOrEqual(line.y + line.height);
  }
});

test("an icon says its name clear of the slider, and the new one once it changes", async ({ page }) => {
  const mute = player(page).locator('[data-player="mute"]');
  const name = player(page).locator(".tooltip");
  await mute.hover();
  await expect(name).toHaveText("Mute");
  const [button, tip] = [await mute.boundingBox(), await name.boundingBox()];
  expect(tip.y).toBeGreaterThanOrEqual(button.y + button.height);
  await mute.click();
  await expect(name).toHaveText("Unmute");
});

test("takes the same room with and without the shape of the sound", async ({ page }) => {
  for (const width of [1200, 320]) {
    await page.setViewportSize({ width, height: 700 });
    const height = (player) => page.locator(player).locator(".player-bar").first().evaluate((bar) => bar.offsetHeight);
    expect(await height(".demo .player:has(.player-wave)")).toBe(await height(".demo .player:not(:has(.player-wave))"));
  }
});

test("works when inserted later", async ({ page }) => {
  await page.locator(".demo").first().evaluate((demo) => {
    const source = document.createElement("template");
    source.innerHTML = demo.innerHTML;
    const figure = source.content.querySelector(".player");
    delete figure.dataset.ready;
    figure.querySelector("audio").controls = true;
    figure.querySelector(".player-bar").hidden = true;
    figure.querySelector(".player-wave svg:nth-of-type(2)").remove();
    demo.replaceChildren(figure);
    document.dispatchEvent(new CustomEvent("htmx:after:swap"));
  });
  await ready(player(page));
  await expect(player(page).locator(".player-wave svg")).toHaveCount(2);
  await button(player(page), "Play").click();
  await expect(button(player(page), "Pause")).toBeVisible();
});

test("can be paused while it waits for the network", async ({ page }) => {
  await button(player(page), "Play").click();
  await expect.poll(() => state(player(page), "currentTime")).toBeGreaterThan(0);
  await media(player(page)).evaluate((media) => media.dispatchEvent(new Event("waiting")));
  await expect(button(player(page), "Pause")).toHaveAttribute("aria-busy", "true");
  await button(player(page), "Pause").click();
  expect(await state(player(page), "paused")).toBe(true);
  await expect(button(player(page), "Play")).toHaveAttribute("aria-busy", "false");
});

test("shows every speed in full, without spare room", async ({ page }) => {
  for (const width of [1200, 320]) {
    await page.setViewportSize({ width, height: 700 });
    const [room, spare] = await player(page).getByLabel("Speed").evaluate((select) => {
      const style = getComputedStyle(select);
      const context = document.createElement("canvas").getContext("2d");
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const longest = Math.max(...[...select.options].map((option) => context.measureText(option.text).width));
      const room = select.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - longest;
      return [room, select.offsetWidth - longest];
    });
    expect(room).toBeGreaterThanOrEqual(0);
    // The arrow and the margins.
    expect(spare).toBeLessThan(42);
  }
});

test("shows only the time gone when the end is not known", async ({ page }) => {
  await media(player(page)).evaluate((media) => {
    Object.defineProperty(media, "duration", { value: Infinity, configurable: true });
    media.dispatchEvent(new Event("durationchange"));
  });
  await expect(slider(player(page))).toBeHidden();
  await expect(player(page).locator(".player-time")).toHaveText("0:00");
  await media(player(page)).evaluate((media) => {
    delete media.duration;
    media.dispatchEvent(new Event("durationchange"));
  });
  await expect(slider(player(page))).toBeVisible();
});

test("follows an answer of htmx that puts the HTML back while it plays", async ({ page }) => {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  const html = await (await page.request.get(CARD)).text();
  await page.route("**/player", (route) => {
    const figure = html.slice(html.indexOf('<figure class="player">'), html.indexOf("</figure>") + 9);
    return route.fulfill({ contentType: "text/html", body: figure });
  });
  await volume(player(page)).fill("40");
  await button(player(page), "Mute").click();
  await button(player(page), "Play").click();
  await expect.poll(() => state(player(page), "currentTime")).toBeGreaterThan(0);
  await player(page).evaluate((target) => window.htmx.ajax("GET", "/player", { target, swap: "outerMorph" }));
  await expect(button(player(page), "Pause")).toBeVisible();
  await button(player(page), "Unmute").click();
  await expect(volume(player(page))).toHaveValue("40");
  expect(await state(player(page), "paused")).toBe(false);
  await expect(player(page).locator(".player-wave svg")).toHaveCount(2);
});

test("follows a change of file", async ({ page }) => {
  await button(player(page), "Play").click();
  await media(player(page)).evaluate((media) => (media.src = "missing.mp3"));
  await expect(player(page).getByRole("link")).toBeVisible();
  await media(player(page)).evaluate((media) => (media.src = "../../examples/media/aria.mp3"));
  await expect(button(player(page), "Play")).toBeVisible();
  await expect(player(page).getByRole("link")).toBeHidden();
});

test("works without the options, and leaves Alt and an arrow to the browser", async ({ page }) => {
  await player(page).locator(".player-options").evaluate((options) => options.remove());
  await button(player(page), "Play").click();
  await button(player(page), "Pause").click();
  const kept = await slider(player(page)).evaluate((range) =>
    range.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true })),
  );
  expect(kept).toBe(true);
});

test("offers the file when it cannot be read", async ({ page }) => {
  // Firefox keeps the sound in memory through a reload: ask for another one.
  await media(player(page)).evaluate((media) => (media.src = "missing.mp3"));
  const error = player(page).getByText("This browser cannot play the recording.");
  await expect(error).toBeVisible();
  await expect(player(page).getByRole("link")).toHaveText("Download it (MP3, 304 KB)");
  await expect(player(page).getByRole("group", { name: "Playback controls" })).toBeHidden();
  await expect(media(player(page))).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("leaves the controls to the browser", async ({ page }) => {
    await expect(media(player(page))).toBeVisible();
    await expect(media(player(page))).toHaveAttribute("controls", "");
    await expect(player(page).getByRole("group", { name: "Playback controls" })).toBeHidden();
  });
});
