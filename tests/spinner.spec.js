import { expect, test } from "@playwright/test";

const list = (page) => page.locator("#spending");
const count = (page) => list(page).locator(".results > p");
const failure = (page) => list(page).getByRole("alert");
const sentence = (page) => page.locator(".demo .spinner").first();

// A stopped clock for the scripts. The animations of the style sheets keep their own time.
test.beforeEach(async ({ page, javaScriptEnabled }) => {
  if (!javaScriptEnabled) return void (await page.goto("/_site/docs/composants/spinner.html"));
  await page.clock.install({ time: 0 });
  await page.goto("/_site/docs/composants/spinner.html");
  await page.clock.pauseAt(60_000);
});

// A search above the list of the card. The requests stay open until the test answers.
async function search(page) {
  await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
  const requests = [];
  await page.route("**/spending?*", (route) => void requests.push(route));
  await list(page).evaluate((element) => {
    element.insertAdjacentHTML(
      "beforebegin",
      `<form id="search" hx-get="/spending" hx-trigger="input, submit" hx-sync="this:replace" hx-target="#spending"
         hx-indicator="#spending .table"><input name="q" aria-label="Chercher"></form>`,
    );
    window.htmx.process(element.previousElementSibling);
  });
  return requests;
}

async function type(page, requests, text) {
  const before = requests.length;
  await page.getByLabel("Chercher", { exact: true }).fill(text);
  await expect.poll(() => requests.length).toBe(before + 1);
}

test("shows after one second, in a room already taken", async ({ page }) => {
  const states = await sentence(page).evaluate((element) => {
    // Inserted again: on a slow machine, the wait of the first one is already over.
    const again = element.cloneNode(true);
    element.replaceWith(again);
    const [wait] = again.getAnimations();
    wait.pause();
    return [900, 1000].map((time) => {
      wait.currentTime = time;
      return [getComputedStyle(again).visibility, again.getBoundingClientRect().height];
    });
  });
  expect(states).toEqual([
    ["hidden", 20],
    ["visible", 20],
  ]);
});

test("the sentence takes the place of the count after one second, then goes with the answer", async ({ page }) => {
  const requests = await search(page);
  const { height } = await list(page).boundingBox();
  await type(page, requests, "halles");
  await page.clock.runFor(900);
  await expect(count(page)).toContainText("318 dépenses");
  await expect(count(page)).toHaveRole("status");
  await page.clock.runFor(200);
  await expect(count(page)).toHaveText("Recherche en cours");
  await expect(count(page).locator(".spinner")).toBeVisible();
  expect((await list(page).boundingBox()).height).toBe(height);

  await requests[0].fulfill({ contentType: "text/html", body: '<p data-busy="Recherche en cours">1 dépense</p>' });
  await expect(list(page)).toHaveText("1 dépense");
  await page.clock.runFor(1100);
  await expect(list(page)).toHaveText("1 dépense");
});

test("a request that replaces another goes on with its wait", async ({ page }) => {
  const requests = await search(page);
  await type(page, requests, "h");
  await page.clock.runFor(600);
  await type(page, requests, "ha");
  await page.clock.runFor(500);
  await expect(count(page)).toHaveText("Recherche en cours");
  await type(page, requests, "hal");
  await expect(count(page)).toHaveText("Recherche en cours");
});

test("an answer that changes nothing gives the count back", async ({ page }) => {
  const requests = await search(page);
  await type(page, requests, "halles");
  await page.clock.runFor(1100);
  await requests[0].fulfill({ status: 204 });
  await expect(count(page)).toHaveText("318 dépenses Total : 14 907,52 €");
  await expect(count(page)).not.toHaveAttribute("role");
});

test("without a network, the failure takes the place of the list", async ({ page }) => {
  const requests = await search(page);
  await expect(failure(page)).toBeHidden();
  await type(page, requests, "halles");
  await requests[0].abort();
  await expect(failure(page)).toContainText("Les dépenses ne s’affichent pas");
  await expect(list(page).getByRole("table")).toHaveCount(0);
  await expect(page.getByLabel("Chercher", { exact: true })).toBeFocused();

  await type(page, requests, "hall");
  await requests[1].fulfill({ contentType: "text/html", body: "<p>1 dépense</p>" });
  await expect(list(page)).toHaveText("1 dépense");
});

test("a server that takes too long is a failure too", async ({ page }) => {
  const requests = await search(page);
  await type(page, requests, "halles");
  await page.clock.runFor(61_000);
  await expect(failure(page)).toBeVisible();
});

test("the page of a server that crashed stays out of the list, a refusal shows", async ({ page }) => {
  const requests = await search(page);
  await type(page, requests, "halles");
  await requests[0].fulfill({ status: 422, contentType: "text/html", body: "<p>Texte trop court</p>" });
  await expect(list(page)).toHaveText("Texte trop court");

  await page.reload();
  const again = await search(page);
  await type(page, again, "halles");
  await again[0].fulfill({ status: 502, contentType: "text/html", body: "<h1>Bad Gateway</h1>" });
  await expect(failure(page)).toBeVisible();
  await expect(page.getByText("Bad Gateway")).toHaveCount(0);
});

test("a button outside the search tries it again", async ({ page }) => {
  const requests = await search(page);
  await list(page).locator("[data-failed] > .btn").evaluate((link) => {
    link.outerHTML = '<button class="btn" type="submit" form="search" data-busy="Nouvel essai">Réessayer</button>';
  });
  await type(page, requests, "halles");
  await requests[0].abort();
  await failure(page).getByRole("button", { name: "Réessayer" }).click();
  await expect.poll(() => requests.length).toBe(2);
  expect(requests[1].request().url()).toContain("?q=halles");
  await page.clock.runFor(1100);
  await expect(failure(page).getByRole("button", { name: "Nouvel essai" })).toHaveAttribute("aria-busy", "true");
});

test("a second failure keeps the way out, and the focus", async ({ page }) => {
  const requests = await search(page);
  await type(page, requests, "halles");
  await requests[0].abort();
  await failure(page).getByRole("link", { name: "Réessayer" }).focus();
  await page.evaluate(() => void window.htmx.ajax("GET", "/spending?again", { target: "#spending" }));
  await expect.poll(() => requests.length).toBe(2);
  await requests[1].fulfill({ status: 502, contentType: "text/html", body: "<h1>Bad Gateway</h1>" });
  await expect(page.locator(".htmx-request")).toHaveCount(0);
  await expect(failure(page).getByRole("link", { name: "Réessayer" })).toBeFocused();
  await expect(page.getByText("Bad Gateway")).toHaveCount(0);
});

test("the failure of a larger part of the page is not that of the list", async ({ page }) => {
  await search(page);
  await page.route("**/page", (route) => route.abort());
  await page.evaluate(() => window.htmx.ajax("GET", "/page", { target: "main" }).catch(() => {}));
  await expect(page.locator(".htmx-request")).toHaveCount(0);
  await expect(failure(page)).toBeHidden();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("a server that sends its error elsewhere is obeyed", async ({ page }) => {
  const requests = await search(page);
  await page.evaluate(() => document.querySelector("main").insertAdjacentHTML("afterbegin", '<p id="flash"></p>'));
  await type(page, requests, "halles");
  await requests[0].fulfill({ status: 500, headers: { "HX-Retarget": "#flash" }, contentType: "text/html", body: "Panne" });
  await expect(page.locator("#flash")).toHaveText("Panne");
  await expect(list(page).getByRole("table")).toBeVisible();
});

test("a morph brings the new count, not the one from before the wait", async ({ page }) => {
  const requests = await search(page);
  await page.locator("#search").evaluate((form) => form.setAttribute("hx-swap", "innerMorph"));
  const body = await list(page).evaluate((element) => {
    const next = element.cloneNode(true);
    next.querySelector("[data-busy]").innerHTML = "1 dépense <span>Total : <strong>5,00 €</strong></span>";
    return next.innerHTML;
  });
  await type(page, requests, "halles");
  await page.clock.runFor(1100);
  await requests[0].fulfill({ contentType: "text/html", body });
  await expect(page.locator(".htmx-request")).toHaveCount(0);
  await expect(count(page)).toHaveText("1 dépense Total : 5,00 €");
});

test("the sentence stays in a table with a selection while another part changes", async ({ page }) => {
  const requests = await search(page);
  await list(page).evaluate((element) => {
    element.innerHTML = `<div class="table"><p role="status" data-busy="Recherche en cours"
      data-one="1 choisie" data-other="{n} choisies">3 personnes</p>
      <table><thead><tr><th class="table-select"><input type="checkbox" data-select-all></th></tr></thead>
      <tbody><tr><td class="table-select"><input type="checkbox"></td></tr></tbody></table></div>`;
    document.dispatchEvent(new CustomEvent("htmx:after:swap"));
  });
  await type(page, requests, "halles");
  await page.clock.runFor(1100);
  await page.evaluate(() => document.dispatchEvent(new CustomEvent("htmx:after:swap")));
  await expect(list(page).getByRole("status")).toHaveText("Recherche en cours");
  await requests[0].fulfill({ status: 204 });
  await expect(list(page).getByRole("status")).toHaveText("3 personnes");
});

test("the focus goes to the way out when the failure removes what had it", async ({ page }) => {
  const requests = await search(page);
  const link = list(page).getByRole("link", { name: "Supermarché des Halles" });
  await link.evaluate((element) => {
    for (const [name, value] of Object.entries({ href: "?page=2", "hx-get": "/spending?page=2", "hx-target": "#spending" }))
      element.setAttribute(name, value);
    window.htmx.process(element);
  });
  await link.focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => requests.length).toBe(1);
  await requests[0].abort();
  await expect(failure(page).getByRole("link", { name: "Réessayer" })).toBeFocused();
});

test("the ring slows down when motion is reduced", async ({ page }) => {
  const duration = () => sentence(page).evaluate((e) => getComputedStyle(e, "::before").animationDuration);
  expect(await duration()).toBe("0.8s");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await duration()).toBe("4s");
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("a link takes the place of what will not come", async ({ page }) => {
    await expect(page.locator(".demo dd .spinner")).toBeHidden();
    await expect(page.getByRole("link", { name: "Calculer l’espace utilisé" })).toBeVisible();
  });
});
