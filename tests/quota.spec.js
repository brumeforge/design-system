import { expect, test } from "@playwright/test";

// The colours of a gauge, read in its picture at a few places of its width, near its top and near its bottom.
async function colours(page, name, places) {
  const picture = (await page.getByRole("meter", { name }).screenshot()).toString("base64");
  return page.evaluate(
    async ([data, places]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.width, image.height];
      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0);
      const at = (place, y) => context.getImageData(image.width * place, y, 1, 1).data.join();
      return places.map((place) => [...new Set([at(place, 1.5), at(place, image.height - 1.5)])].join(" then "));
    },
    [picture, places],
  );
}

const EMPTY = "229,233,238,255";
const GAUGES = { Mémoire: [0.35, "0,92,233,255"], Stockage: [0.8, "194,120,0,255"], "Sauvegardes distantes": [0.943, "212,26,53,255"] };

for (const [name, [full, colour]] of Object.entries(GAUGES)) {
  test(`the drawing follows the value and its state: ${name}`, async ({ page }) => {
    await page.goto("/_site/docs/composants/quota.html");
    expect(await colours(page, name, [0.1, full - 0.02, full + 0.02])).toEqual([colour, colour, EMPTY]);
  });
}

test("stays readable in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/_site/docs/composants/quota.html");
  const [start, end] = await colours(page, "Mémoire", [0.1, 0.9]);
  expect(start).not.toBe(end);
});
