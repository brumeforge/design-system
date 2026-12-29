import { expect, test } from "@playwright/test";

const bar = (page) => page.getByRole("progressbar", { name: "Import des comptes" });

test.beforeEach(({ page }) => page.goto("/_site/docs/composants/progress.html"));

// The colours of the bar, read in its picture at a few places of its width.
async function colours(page, places) {
  const picture = (await bar(page).screenshot()).toString("base64");
  return page.evaluate(
    async ([data, places]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.width, image.height];
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      const at = (place) => context.getImageData(image.width * place, image.height / 2, 1, 1).data.join();
      return places.map(at);
    },
    [picture, places],
  );
}

test("has a name and a value", async ({ page }) => {
  await expect(bar(page)).toHaveJSProperty("position", 24 / 38);
});

for (const forcedColors of ["none", "active"]) {
  test(`the drawing follows the value, forced colours: ${forcedColors}`, async ({ page, browserName }) => {
    test.skip(browserName === "webkit" && forcedColors === "active", "WebKit has no forced colours");
    await page.emulateMedia({ forcedColors });
    const [start, before, after, end] = await colours(page, [0.1, 0.6, 0.66, 0.9]);
    expect(before).toBe(start);
    expect(after).toBe(end);
    expect(before).not.toBe(after);
    if (forcedColors === "none") expect([start, end]).toEqual(["22,104,245,255", "229,233,238,255"]);
    await bar(page).evaluate((element) => (element.value = 38));
    expect(await colours(page, [0.9])).toEqual([start]);
  });
}

test("each answer moves the bar without taking the focus, the last one is a message", async ({ page }) => {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  const stop = page.getByRole("button", { name: "Arrêter l’import" });
  // The region of the card, around its own example. Returns its next state.
  let answer = await page.locator(".progress", { has: stop }).evaluate((progress) => {
    const region = document.createElement("div");
    region.id = "import";
    for (const [name, value] of Object.entries({
      "hx-get": "/imports/12",
      "hx-trigger": "every 200ms",
      "hx-swap": "outerMorph",
      "hx-status:5xx": "swap:none",
    }))
      region.setAttribute(name, value);
    region.innerHTML = '<div role="status"></div>';
    progress.replaceWith(region);
    region.append(progress);
    progress.querySelector("form").setAttribute("hx-morph-skip", "");
    window.zone = region.firstElementChild;
    return region.outerHTML.replace('value="1204"', 'value="9000"');
  });
  let asked = 0;
  let status = 200;
  await page.route("**/imports/12", (route) => {
    asked += 1;
    return route.fulfill({ status, contentType: "text/html", body: status === 200 ? answer : "Bad Gateway" });
  });
  await stop.focus();
  await page.evaluate(() => window.htmx.process(document.querySelector("#import")));
  await expect(page.locator("#import-photos")).toHaveJSProperty("value", 9000);
  await expect(stop).toBeFocused();

  // Pressed, then a server that restarts: neither the wait of the button nor the bar is lost.
  await stop.evaluate((button) => button.setAttribute("aria-busy", "true"));
  status = 502;
  const crashed = asked + 2;
  await expect.poll(() => asked).toBeGreaterThanOrEqual(crashed);
  status = 200;
  await expect.poll(() => asked).toBeGreaterThanOrEqual(crashed + 2);
  await expect(page.locator("#import-photos")).toHaveJSProperty("value", 9000);
  await expect(stop).toHaveAttribute("aria-busy", "true");

  answer = '<div id="import"><div role="status"><p>18 204 photos importées</p></div></div>';
  await expect(page.locator("#import")).toHaveText("18 204 photos importées");
  expect(await page.evaluate(() => window.zone.isConnected)).toBe(true);
  const last = asked;
  await page.waitForTimeout(600);
  expect(asked).toBe(last);
});
