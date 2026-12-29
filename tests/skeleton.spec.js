import { expect, test } from "@playwright/test";

const skeletons = (page) => page.locator(".demo .skeleton");

test.beforeEach(({ page }) => page.goto("/_site/docs/composants/skeleton.html"));

for (const width of [1200, 320]) {
  test(`takes the room of what arrives at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const heights = () => skeletons(page).evaluateAll((all) => all.map((e) => e.getBoundingClientRect().height));
    const before = await heights();
    expect(before.every((height) => height >= 60)).toBe(true);
    await skeletons(page).evaluateAll((all) => {
      for (const element of all.flatMap((skeleton) => [...skeleton.querySelectorAll(":empty")])) {
        element.textContent = "Photos";
      }
    });
    expect(await heights()).toEqual(before);
  });

  test(`draws a line in each empty element at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const lines = await skeletons(page)
      .locator(":empty")
      .evaluateAll((all) => all.map((element) => Number.parseFloat(getComputedStyle(element, "::before").width)));
    expect(lines).toHaveLength(18);
    expect(Math.min(...lines)).toBeGreaterThan(30);
  });
}

test("the label of a cell stays out of its line on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const content = await skeletons(page)
    .first()
    .locator("td")
    .last()
    .evaluate((cell) => {
      cell.dataset.label = "Vue :";
      return getComputedStyle(cell, "::before").content;
    });
  expect(content).toBe('""');
});

test("stays hidden for one second", async ({ page }) => {
  const states = await skeletons(page)
    .first()
    .evaluate((element) => {
      // Inserted again: on a slow machine, the wait of the first one is already over.
      const again = element.cloneNode(true);
      element.replaceWith(again);
      const [wait] = again.getAnimations();
      wait.pause();
      return [900, 1000].map((time) => {
        wait.currentTime = time;
        return getComputedStyle(again).visibility;
      });
    });
  expect(states).toEqual(["hidden", "visible"]);
});

test("goes with the answer, or gives way to the failure", async ({ page }) => {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  const answers = [{ status: 503, body: "" }, { contentType: "text/html", body: "<p>3 connexions</p>" }];
  await page.route("**/visits", (route) => route.fulfill(answers.shift()));
  const load = () =>
    page.evaluate(() => {
      const visits = document.querySelector("#visits") ?? document.createElement("div");
      const skeleton = document.querySelector(".demo .skeleton");
      if (skeleton) {
        skeleton.replaceWith(visits);
        visits.append(skeleton);
        visits.insertAdjacentHTML("beforeend", '<p role="alert" data-failed hidden>Échec <a href="?">Réessayer</a></p>');
      }
      visits.id = "visits";
      return window.htmx.ajax("GET", "/visits", { target: visits });
    });
  await load();
  await expect(page.locator("#visits")).toHaveText("Échec Réessayer");
  await load();
  await expect(page.locator("#visits")).toHaveText("3 connexions");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a link takes the place of what will not come", async ({ page }) => {
    // Not `toBeHidden()`: the first second hides them anyway.
    for (const skeleton of await skeletons(page).all()) await expect(skeleton).toHaveCSS("display", "none");
    await expect(page.getByRole("link", { name: "Voir les connexions" })).toBeVisible();
  });
});
