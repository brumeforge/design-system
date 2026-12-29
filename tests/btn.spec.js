import { expect, test } from "@playwright/test";

const demo = (page) => page.locator(".demo");
const create = (page) => demo(page).getByRole("button", { name: "Créer le groupe" });
const creating = (page) => demo(page).getByRole("button", { name: "Création" });

// A stopped clock: the ring must wait for one second exactly, whatever the speed of the machine.
test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto("/_site/docs/composants/btn.html");
  await page.clock.pauseAt(60_000);
});

// "No content" leaves the page in place: it stands for a server that has not answered yet, which Playwright waits for.
const NO_CONTENT = { status: 204 };

// Puts the button of the card in a form. Without an answer, the requests stay open.
async function sendTo(page, form, answer) {
  const requests = [];
  await page.route("**/groups", (route) => {
    requests.push(route);
    return answer && route.fulfill(answer);
  });
  await create(page).evaluate((button, html) => {
    const template = document.createElement("template");
    template.innerHTML = html;
    const form = template.content.firstElementChild;
    button.replaceWith(form);
    form.append(button);
    window.htmx?.process(form);
  }, form);
  return requests;
}

test("an unavailable button takes the focus, gives its reason and does nothing", async ({ page }) => {
  const button = demo(page).getByRole("button", { name: "Supprimer le compte" });
  await button.evaluate((element) => element.addEventListener("click", () => (window.acted = true)));

  await button.focus();
  await expect(button).toBeFocused();
  await expect(button).toHaveAccessibleDescription("C’est la seule personne à administrer cet espace.");
  await page.keyboard.press("Enter");
  await button.click({ force: true });

  expect(await page.evaluate(() => window.acted)).toBeUndefined();
});

test("the ring of a button that opens a panel keeps its place", async ({ page }) => {
  const button = create(page);
  await button.evaluate((element) => element.setAttribute("aria-busy", "true"));
  const { width } = await button.boundingBox();
  await button.evaluate((element) => element.setAttribute("popovertarget", "panel"));
  expect((await button.boundingBox()).width).toBe(width);
});

// WebKit drops the orders given to the clock while a form is being sent: here the time flows.
test.describe("a form sent without htmx", () => {
  test.beforeEach(({ page }) => page.clock.resume());

  test("shows that it waits, and is sent once", async ({ page }) => {
    const field = '<input name="name" aria-label="Nom">';
    const requests = await sendTo(page, `<form method="post" action="/groups">${field}</form>`, NO_CONTENT);
    const button = page.locator("form button");
    await button.click();
    await button.click();
    await expect(creating(page)).toHaveAttribute("aria-busy", "true");

    await button.click();
    await button.press("Enter");
    await page.getByRole("textbox").press("Enter");
    await page.waitForTimeout(100);
    expect(requests).toHaveLength(1);
  });

  test("no longer waits when the page comes back from the history", async ({ page }) => {
    await sendTo(page, '<form method="post" action="/groups"></form>', NO_CONTENT);
    await create(page).click();
    await expect(creating(page)).toBeVisible();

    await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide", { persisted: true })));

    await expect(create(page)).not.toHaveAttribute("aria-busy");
  });
});

test("a form that the app takes over does not wait", async ({ page }) => {
  await sendTo(page, '<form method="post" action="/groups"></form>', NO_CONTENT);
  await page.evaluate(() => document.addEventListener("submit", (event) => event.preventDefault()));

  await create(page).click();
  await page.clock.runFor(1100);

  await expect(create(page)).not.toHaveAttribute("aria-busy");
});

test.describe("with htmx", () => {
  test.beforeEach(({ page }) => page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" }));

  test("a button inserted later waits after one second, is sent once, then comes back with the focus", async ({ page }) => {
    const requests = await sendTo(page, '<form hx-post="/groups" hx-target="find output"><output></output></form>');
    await create(page).click();
    await create(page).click();
    await expect.poll(() => requests.length).toBe(1);
    await page.clock.runFor(900);
    await expect(create(page)).not.toHaveAttribute("aria-busy");
    await page.clock.runFor(200);
    await expect(creating(page)).toHaveAttribute("aria-busy", "true");

    await requests[0].fulfill({ status: 422, contentType: "text/html", body: "Ce nom est déjà pris." });

    await expect(page.locator("output")).toHaveText("Ce nom est déjà pris.");
    await expect(create(page)).not.toHaveAttribute("aria-busy");
    await expect(create(page)).toBeFocused();
    await page.clock.runFor(1100);
    expect(requests).toHaveLength(1);
  });

  test("a button without a form waits too, and an icon keeps a name", async ({ page }) => {
    const requests = [];
    await page.route("**/address", (route) => void requests.push(route));
    const button = demo(page).getByRole("button", { name: "Copier l’adresse" });
    await button.evaluate((element) => {
      element.dataset.busy = "Copie en cours";
      element.setAttribute("hx-post", "/address");
      element.setAttribute("hx-swap", "none");
      window.htmx.process(element);
    });

    await button.click();
    await expect.poll(() => requests.length).toBe(1);
    await page.clock.runFor(1100);
    const busy = demo(page).getByRole("button", { name: "Copie en cours" });
    await expect(busy).toHaveAttribute("aria-busy", "true");

    await requests[0].abort();
    await expect(button).not.toHaveAttribute("aria-busy");
  });

  test("a redirection keeps the button waiting until the page leaves", async ({ page }) => {
    const requests = await sendTo(page, '<form hx-post="/groups"></form>');
    await page.route("**/created", (route) => route.fulfill(NO_CONTENT));
    await create(page).click();
    await expect.poll(() => requests.length).toBe(1);

    const redirected = page.waitForRequest("**/created");
    await requests[0].fulfill({ status: 200, headers: { "HX-Redirect": "/created" } });
    await redirected;
    await create(page).click();

    await page.clock.runFor(1100);
    await expect(creating(page)).toHaveAttribute("aria-busy", "true");
    expect(requests).toHaveLength(1);
  });

  test("a label changed by the answer is kept", async ({ page }) => {
    const requests = await sendTo(page, '<form hx-post="/groups" hx-swap="none"></form>');
    await create(page).click();
    await expect.poll(() => requests.length).toBe(1);
    await page.clock.runFor(1100);
    await creating(page).evaluate((button) => {
      button.lastChild.data = "Ouvrir le groupe";
    });

    await requests[0].fulfill({ status: 200, contentType: "text/html", body: "" });

    const open = demo(page).getByRole("button", { name: "Ouvrir le groupe" });
    await expect(open).not.toHaveAttribute("aria-busy");
  });
});

test("an unavailable button looks the same whatever its variant, even under the pointer", async ({ page }) => {
  const look = (button) =>
    button.evaluate((element) => {
      const { backgroundColor, borderStyle, color } = getComputedStyle(element);
      return { backgroundColor, borderStyle, color };
    });
  const expected = await look(demo(page).getByRole("button", { name: "Supprimer le compte" }));
  for (const name of ["Enregistrer le profil", "Annuler", "Supprimer le groupe", "Renvoyer le code"]) {
    const button = demo(page).getByRole("button", { name });
    await button.evaluate((element) => element.setAttribute("aria-disabled", "true"));
    await button.hover({ force: true });
    expect(await look(button)).toEqual(expected);
  }
});

test("the ring takes exactly the room of the icon", async ({ page }) => {
  const width = () => create(page).evaluate((button) => button.getBoundingClientRect().width);
  const before = await width();
  await create(page).evaluate((button) => button.setAttribute("aria-busy", "true"));

  await expect(create(page).locator(".icon")).toBeHidden();
  expect(await width()).toBeCloseTo(before, 1);
});

test("the main button stands out in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit has no forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  const background = (name) =>
    demo(page).getByRole("button", { name }).evaluate((button) => getComputedStyle(button).backgroundColor);
  expect(await background("Enregistrer le profil")).not.toBe(await background("Exporter la liste"));
});

test("an inline action looks like a link under the pointer too", async ({ page }) => {
  const action = demo(page).getByRole("button", { name: "Renvoyer le code" });
  const color = await action.evaluate((button) => getComputedStyle(button).color);
  await expect(action).toHaveCSS("text-decoration-line", "none");
  await action.hover();
  await expect(action).toHaveCSS("color", color);
  await expect(action).toHaveCSS("text-decoration-line", "underline");

  await action.evaluate((button) => button.setAttribute("aria-disabled", "true"));
  await expect(action).toHaveCSS("text-decoration-line", "none");
});
