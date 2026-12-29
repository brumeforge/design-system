import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/composants/audio.html";
const player = (page, index = 0) => page.locator(".demo .player").nth(index);
const media = (player) => player.locator("audio");
const button = (player, name) => player.getByRole("button", { name, exact: true });
const slider = (player) => player.getByRole("slider", { name: "Position" });
const volume = (player) => player.getByRole("slider", { name: "Volume" });
const state = (player, name) => media(player).evaluate((media, name) => media[name], name);
const ready = async (player) => expect.poll(() => state(player, "duration")).toBeGreaterThan(29);

test.beforeEach(async ({ page }) => {
  await page.goto(CARD);
  await ready(player(page));
});

test("plays and pauses, with a button that says what it will do", async ({ page }) => {
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:00 sur 0:30");
  await button(player(page), "Lire").press("Enter");
  await expect(button(player(page), "Mettre en pause")).toBeFocused();
  await expect(button(player(page), "Mettre en pause").locator("use")).toHaveAttribute("href", /#player-pause$/);
  await expect.poll(() => state(player(page), "currentTime")).toBeGreaterThan(0.3);
  await expect(button(player(page), "Mettre en pause")).toHaveAttribute("aria-busy", "false");

  await button(player(page), "Mettre en pause").click();
  await expect(button(player(page), "Lire")).toBeVisible();
  expect(await state(player(page), "paused")).toBe(true);
});

test("moves by five seconds with the arrows, and to both ends", async ({ page }) => {
  await slider(player(page)).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:10 sur 0:30");
  await expect(player(page).locator(".player-time")).toHaveText("0:10 / 0:30");
  await page.keyboard.press("ArrowLeft");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:05 sur 0:30");
  await page.keyboard.press("End");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:30 sur 0:30");
  await page.keyboard.press("Home");
  await page.keyboard.press("ArrowLeft");
  await expect(slider(player(page))).toHaveAttribute("aria-valuetext", "0:00 sur 0:30");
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
  await button(player(page), "Lire").click();
  await expect(button(player(page), "Mettre en pause")).toBeVisible();
  await button(player(page, 1), "Lire").click();
  await expect(button(player(page, 1), "Mettre en pause")).toBeVisible();
  await expect(button(player(page), "Lire")).toBeVisible();
  expect(await state(player(page), "paused")).toBe(true);
});

test("changes the speed and cuts the sound", async ({ page }) => {
  await player(page).getByLabel("Vitesse").selectOption("1.5");
  expect(await state(player(page), "playbackRate")).toBe(1.5);
  await button(player(page), "Couper le son").click();
  expect(await state(player(page), "muted")).toBe(true);
  await button(player(page), "Remettre le son").click();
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
  await button(player(page), "Couper le son").click();
  await expect(volume(player(page))).toHaveValue("0");
  await button(player(page), "Remettre le son").click();
  await expect(volume(player(page))).toHaveValue("40");

  // One gesture goes through every level on its way down.
  const box = await volume(player(page)).boundingBox();
  await page.mouse.move(box.x + box.width * 0.42, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x - 5, box.y + box.height / 2, { steps: 10 });
  await page.mouse.up();
  await expect(volume(player(page))).toHaveValue("0");
  expect(await state(player(page), "muted")).toBe(true);
  await button(player(page), "Remettre le son").click();
  expect(await state(player(page), "volume")).toBeCloseTo(0.4, 1);

  await button(player(page), "Couper le son").click();
  await expect(volume(player(page))).toHaveValue("0");
  await volume(player(page)).press("ArrowRight");
  await expect(button(player(page), "Couper le son")).toBeVisible();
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
  await button(player(page), "Remettre le son").click();
  await expect(volume(player(page))).toHaveValue("20");
});

test("hides the volume where a page cannot set it, as on an iPhone", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(HTMLMediaElement.prototype, "volume", { get: () => 1, set: () => {} }),
  );
  await page.reload();
  await ready(player(page));
  await expect(button(player(page), "Couper le son")).toBeVisible();
  await expect(volume(player(page))).toBeHidden();
  // The name of the last icon stays inside the page.
  await page.setViewportSize({ width: 412, height: 700 });
  await expect(button(player(page), "Couper le son")).toBeVisible();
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

test("an icon shows its name to the pointer and to the keyboard, until Escape", async ({ page }) => {
  const mute = button(player(page), "Couper le son");
  const shown = () => mute.evaluate((button) => getComputedStyle(button, "::after").opacity);
  expect(await shown()).toBe("0");
  await mute.hover();
  expect(await shown()).toBe("1");
  await page.keyboard.press("Escape");
  expect(await shown()).toBe("0");
  await page.mouse.move(0, 0);
  await player(page).getByLabel("Vitesse").focus();
  await page.keyboard.press("Shift");
  await mute.focus();
  expect(await shown()).toBe("1");
});

test("takes the same room with and without the shape of the sound", async ({ page }) => {
  for (const width of [1200, 320]) {
    await page.setViewportSize({ width, height: 700 });
    const heights = await page.locator(".demo .player-bar").evaluateAll((bars) => bars.map((bar) => bar.offsetHeight));
    expect(heights[0]).toBe(heights[1]);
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
  await button(player(page), "Lire").click();
  await expect(button(player(page), "Mettre en pause")).toBeVisible();
});

test("can be paused while it waits for the network", async ({ page }) => {
  await button(player(page), "Lire").click();
  await expect.poll(() => state(player(page), "currentTime")).toBeGreaterThan(0);
  await media(player(page)).evaluate((media) => media.dispatchEvent(new Event("waiting")));
  await expect(button(player(page), "Mettre en pause")).toHaveAttribute("aria-busy", "true");
  await button(player(page), "Mettre en pause").click();
  expect(await state(player(page), "paused")).toBe(true);
  await expect(button(player(page), "Lire")).toHaveAttribute("aria-busy", "false");
});

test("shows every speed in full, without spare room", async ({ page }) => {
  for (const width of [1200, 320]) {
    await page.setViewportSize({ width, height: 700 });
    const [room, spare] = await player(page).getByLabel("Vitesse").evaluate((select) => {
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
  await button(player(page), "Couper le son").click();
  await button(player(page), "Lire").click();
  await expect.poll(() => state(player(page), "currentTime")).toBeGreaterThan(0);
  await player(page).evaluate((target) => window.htmx.ajax("GET", "/player", { target, swap: "outerMorph" }));
  await expect(button(player(page), "Mettre en pause")).toBeVisible();
  await button(player(page), "Remettre le son").click();
  await expect(volume(player(page))).toHaveValue("40");
  expect(await state(player(page), "paused")).toBe(false);
  await expect(player(page).locator(".player-wave svg")).toHaveCount(2);
});

test("follows a change of file", async ({ page }) => {
  await button(player(page), "Lire").click();
  await media(player(page)).evaluate((media) => (media.src = "missing.mp3"));
  await expect(player(page).getByRole("link")).toBeVisible();
  await media(player(page)).evaluate((media) => (media.src = "../../examples/media/reunion.mp3"));
  await expect(button(player(page), "Lire")).toBeVisible();
  await expect(player(page).getByRole("link")).toBeHidden();
});

test("works without the options, and leaves Alt and an arrow to the browser", async ({ page }) => {
  await player(page).locator(".player-options").evaluate((options) => options.remove());
  await button(player(page), "Lire").click();
  await button(player(page), "Mettre en pause").click();
  const kept = await slider(player(page)).evaluate((range) =>
    range.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true })),
  );
  expect(kept).toBe(true);
});

test("offers the file when it cannot be read", async ({ page }) => {
  // Firefox keeps the sound in memory through a reload: ask for another one.
  await media(player(page)).evaluate((media) => (media.src = "missing.mp3"));
  const error = player(page).getByText("Ce navigateur ne peut pas lire l’enregistrement.");
  await expect(error).toBeVisible();
  await expect(player(page).getByRole("link")).toHaveText("Le télécharger (MP3, 122 Ko)");
  await expect(player(page).getByRole("group", { name: "Commandes de lecture" })).toBeHidden();
  await expect(media(player(page))).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("leaves the controls to the browser", async ({ page }) => {
    await expect(media(player(page))).toBeVisible();
    await expect(media(player(page))).toHaveAttribute("controls", "");
    await expect(player(page).getByRole("group", { name: "Commandes de lecture" })).toBeHidden();
  });
});
