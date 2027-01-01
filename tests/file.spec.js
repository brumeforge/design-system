import { expect, test } from "@playwright/test";

const CARD = "/_site/docs/components/file.html";
const zone = (page, name = "Receipts") => page.locator(".field", { has: page.getByLabel(name, { exact: true }) }).first().locator(".file");
const input = (zone) => zone.locator('[type="file"]');
const rows = (zone) => zone.locator("li");
const count = (zone) => zone.locator(".file-count");
const sent = (zone) => input(zone).evaluate(({ files }) => [...files].map(({ name }) => name));
const file = (name, size = 1200, mimeType = "") => ({ name, mimeType, buffer: Buffer.alloc(size, 1) });
const picture = {
  name: "receipt.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
    "base64",
  ),
};

// What a hand does with files over an element: they come over it, then are let go.
async function drag(target, types, files) {
  return target.evaluate(
    (element, [types, files]) => {
      const dataTransfer = new DataTransfer();
      for (const name of files) dataTransfer.items.add(new File(["1"], name));
      return types.map((type) => {
        const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer });
        element.dispatchEvent(event);
        return event.defaultPrevented;
      });
    },
    [types, files],
  );
}

test.beforeEach(({ page }) => page.goto(CARD));

test("lists what is chosen, adds the next choice and removes one", async ({ page }) => {
  const files = zone(page);
  await expect(files.locator(".file-invite")).toBeVisible();
  await input(files).setInputFiles([file("Port Hotel invoice.pdf", 1_200_000), file("ticket.pdf", 214_000)]);
  await expect(rows(files)).toHaveCount(2);
  await expect(rows(files).first()).toContainText(/PDF, 1\.2\sMB/);
  await expect(count(files)).toHaveText(/^2 files, 1\.4\sMB$/);
  await expect(files.locator(".file-invite")).toBeHidden();

  await input(files).setInputFiles([file("plan.png", 3_000), file("ticket.pdf", 214_000)]);
  expect(await sent(files)).toEqual(["Port Hotel invoice.pdf", "ticket.pdf", "plan.png", "ticket.pdf"]);

  await files.getByRole("button", { name: "Remove Port Hotel invoice.pdf" }).press("Enter");
  await expect(files.getByRole("button", { name: "Remove ticket.pdf" }).first()).toBeFocused();
  expect(await sent(files)).toEqual(["ticket.pdf", "plan.png", "ticket.pdf"]);
  for (let i = 0; i < 3; i++) await files.getByRole("button", { name: /^Remove/ }).last().press("Enter");
  await expect(input(files)).toBeFocused();
  await expect(count(files)).toHaveText("");
  await expect(files.locator(".file-invite")).toBeVisible();
});

test("on a page in French, sizes are written the French way", async ({ page }) => {
  await page.evaluate(() => (document.documentElement.lang = "fr"));
  const files = zone(page);
  await input(files).setInputFiles([file("a.pdf", 1_200_000), file("b.pdf", 1_200)]);
  await expect(rows(files).first()).toContainText(/PDF, 1,2\sMo/);
  await expect(rows(files).nth(1)).toContainText(/PDF, 2\sKo/);
  await expect(count(files)).toHaveText(/^2 files, 1,2\sMo$/);
});

test("a cross says what it does, clear of the cross of the file before", async ({ page }) => {
  const files = zone(page);
  await input(files).setInputFiles([file("Port Hotel invoice.pdf"), file("ticket.pdf")]);
  const [before, cross] = ["Remove Port Hotel invoice.pdf", "Remove ticket.pdf"].map((name) =>
    files.getByRole("button", { name, exact: true }),
  );
  await cross.hover();
  const name = cross.locator(".tooltip");
  await expect(name).toHaveText("Remove");
  await expect(name).toBeVisible();
  const [button, tip, above] = [await cross.boundingBox(), await name.boundingBox(), await before.boundingBox()];
  expect(tip.x + tip.width).toBeLessThanOrEqual(button.x);
  expect(tip.y).toBeGreaterThanOrEqual(above.y + above.height);
  await expect(cross).toHaveAccessibleName("Remove ticket.pdf");
  // The word in the button does not show a second time.
  expect(await cross.locator("> span").evaluate((word) => getComputedStyle(word).clipPath)).toBe("inset(50%)");

  await page.keyboard.press("Escape");
  await expect(name).toHaveCount(0);
});

test("a refused file says why and does not leave", async ({ page }) => {
  const files = zone(page);
  await input(files).setInputFiles([file("visit.mov"), file("scan.PDF", 10_000_001), file("ticket.pdf")]);
  await expect(rows(files).nth(0).locator(".error")).toHaveText("Will not be sent: not a PDF, a JPEG or a PNG");
  await expect(rows(files).nth(1).locator(".error")).toHaveText("Will not be sent: over 10 MB");
  await expect(rows(files).nth(2).locator(".error")).toHaveCount(0);
  expect(await sent(files)).toEqual(["ticket.pdf"]);
  await expect(count(files)).toContainText("To send: 1 of 3");
  // Announced with the count, for who does not see the list.
  await expect(count(files)).toContainText("visit.mov: Will not be sent");
});

test("on a page in French, a no-break space goes before the colon that is read", async ({ page }) => {
  await page.evaluate(() => (document.documentElement.lang = "fr"));
  const files = zone(page);
  await input(files).setInputFiles([file("visit.mov")]);
  expect(await count(files).textContent()).toContain("visit.mov\u00a0: Will not be sent");
});

test("a required field in error keeps it until a file fits", async ({ page }) => {
  const files = page.locator(".file", { has: page.locator("#missing") });
  await input(files).setInputFiles([file("visit.mov")]);
  await expect(input(files)).toHaveAttribute("aria-invalid", "true");
  await input(files).setInputFiles([file("ticket.pdf")]);
  await expect(input(files)).not.toHaveAttribute("aria-invalid");
  await expect(page.locator("#missing-error")).toHaveCount(0);
  await expect(rows(files).first().locator(".error")).toContainText("Will not be sent");
});

test("a single file takes the place of the previous one", async ({ page }) => {
  const files = zone(page, "Bank details");
  await input(files).setInputFiles(file("old.pdf"));
  await input(files).setInputFiles(file("new.pdf"));
  await expect(rows(files)).toHaveCount(1);
  expect(await sent(files)).toEqual(["new.pdf"]);
});

test("a stored file is kept or removed with the form", async ({ page }) => {
  const files = page.locator(".file", { has: page.locator("#kept") });
  const kept = () => files.evaluate((zone) => [...zone.querySelectorAll('[name="kept_ids"]:checked')].map(({ value }) => value));
  expect(await kept()).toEqual(["12", "13"]);
  await input(files).setInputFiles(file("a.pdf", 100_000));
  await expect(count(files)).toHaveText(/^3 files, 1\.3\sMB$/);
  await files.getByRole("button", { name: "Remove Port Hotel invoice.pdf" }).click();
  expect(await kept()).toEqual(["12"]);
  expect(await sent(files)).toEqual(["a.pdf"]);
});

test.describe("a single file, with one already stored", () => {
  const cross = (files, name) => files.getByRole("button", { name: `Remove ${name}`, exact: true });
  const shown = (files) => files.locator("li:visible strong").allTextContents();
  // What the form would send: the stored files to keep, then the new one.
  const leaving = (files) =>
    files.evaluate((zone) => {
      const form = document.createElement("form");
      zone.replaceWith(form);
      form.append(zone);
      const data = new FormData(form);
      form.replaceWith(zone);
      return [...data.getAll("kept_ids"), ...data.getAll("bank").map(({ name }) => name)].filter(Boolean);
    });
  let files;

  test.beforeEach(async ({ page }) => {
    files = zone(page, "Bank details");
    const stored = await rows(page.locator(".file", { has: page.locator("#kept") })).nth(1).evaluate((row) => row.outerHTML);
    await files.locator("ul").evaluate((list, stored) => (list.innerHTML = stored), stored);
  });

  for (const [what, refused, reason] of [
    ["of a wrong format", file("visit.mov"), "Will not be sent: not a PDF"],
    ["too heavy", file("scan.pdf", 2_000_001), "Will not be sent: over 2 MB"],
  ])
    test(`stays when the new one is ${what}`, async () => {
      await input(files).setInputFiles(refused);
      expect(await shown(files)).toEqual(["Port Hotel invoice.pdf", refused.name]);
      await expect(rows(files).nth(1).locator(".error")).toHaveText(reason);
      expect(await leaving(files)).toEqual(["13"]);
      await expect(count(files)).toHaveText(`1 file, 1.2\u00a0MB. ${refused.name}: ${reason}`);

      await cross(files, refused.name).press("Enter");
      await expect(cross(files, "Port Hotel invoice.pdf")).toBeFocused();
      expect(await shown(files)).toEqual(["Port Hotel invoice.pdf"]);
      expect(await leaving(files)).toEqual(["13"]);
    });

  test("gives its place to an accepted one, and comes back when that one is removed", async () => {
    for (const name of ["old.pdf", "new.pdf"]) {
      await input(files).setInputFiles(file(name, 100_000));
      expect(await shown(files)).toEqual([name]);
      expect(await leaving(files)).toEqual([name]);
      await expect(count(files)).toHaveText(/^1 file, 100\sKB$/);
    }
    await cross(files, "new.pdf").press("Enter");
    await expect(cross(files, "Port Hotel invoice.pdf")).toBeFocused();
    expect(await shown(files)).toEqual(["Port Hotel invoice.pdf"]);
    expect(await leaving(files)).toEqual(["13"]);
    await expect(count(files)).toHaveText(/^1 file, 1\.2\sMB$/);
  });

  test("comes back beside a refusal when the accepted one is removed", async () => {
    await input(files).setInputFiles(file("new.pdf"));
    await input(files).setInputFiles(file("visit.mov"));
    expect(await shown(files)).toEqual(["new.pdf", "visit.mov"]);
    expect(await leaving(files)).toEqual(["new.pdf"]);
    await cross(files, "new.pdf").press("Enter");
    await expect(cross(files, "visit.mov")).toBeFocused();
    expect(await shown(files)).toEqual(["Port Hotel invoice.pdf", "visit.mov"]);
    expect(await leaving(files)).toEqual(["13"]);
  });

  test("does not come back once removed with its own cross", async () => {
    await cross(files, "Port Hotel invoice.pdf").press("Enter");
    await expect(input(files)).toBeFocused();
    await input(files).setInputFiles(file("new.pdf"));
    await cross(files, "new.pdf").press("Enter");
    await expect(rows(files)).toHaveCount(0);
    expect(await leaving(files)).toEqual([]);
  });

  test("comes back with the form as it was", async ({ page }) => {
    await files.evaluate((zone) => {
      const form = document.createElement("form");
      zone.closest(".field").replaceWith(form);
      form.append(zone);
    });
    const own = page.locator("form .file");
    await input(own).setInputFiles(file("new.pdf"));
    expect(await shown(own)).toEqual(["new.pdf"]);
    await page.evaluate(() => document.querySelector("form:has(.file)").reset());
    await expect(cross(own, "Port Hotel invoice.pdf")).toBeVisible();
    expect(await shown(own)).toEqual(["Port Hotel invoice.pdf"]);
    expect(await leaving(own)).toEqual(["13"]);
  });

  test("gives its place to the file that the browser fills in after a return", async () => {
    await input(files).evaluate((input) => {
      const transfer = new DataTransfer();
      transfer.items.add(new File(["1"], "new.pdf"));
      input.files = transfer.files;
      dispatchEvent(new Event("pageshow"));
    });
    expect(await shown(files)).toEqual(["new.pdf"]);
    expect(await leaving(files)).toEqual(["new.pdf"]);
  });
});

test("a refused file leaves alone the good one chosen before, and goes with the next choice", async ({ page }) => {
  const files = zone(page, "Bank details");
  await input(files).setInputFiles(file("good.pdf"));
  for (const name of ["visit.mov", "notes.txt"]) {
    await input(files).setInputFiles(file(name));
    await expect(rows(files)).toHaveCount(2);
    await expect(rows(files).nth(1)).toContainText(name);
    expect(await sent(files)).toEqual(["good.pdf"]);
    await expect(count(files)).toHaveText(/^1 file, 2\sKB\. /);
  }
  await input(files).setInputFiles(file("better.pdf"));
  await expect(rows(files)).toHaveCount(1);
  expect(await sent(files)).toEqual(["better.pdf"]);

  await files.getByRole("button", { name: "Remove better.pdf" }).click();
  await input(files).setInputFiles(file("visit.mov"));
  await expect(count(files)).toHaveText(/^No file to send/);
});

test("the list empties with the form", async ({ page }) => {
  const files = zone(page);
  await files.evaluate((zone) => {
    const form = document.createElement("form");
    zone.closest(".field").replaceWith(form);
    form.append(zone);
  });
  const own = page.locator("form .file");
  await input(own).setInputFiles(file("a.pdf"));
  await expect(rows(own)).toHaveCount(1);
  await page.evaluate(() => document.querySelector("form:has(.file)").reset());
  await expect(rows(own)).toHaveCount(0);
  await expect(count(own)).toHaveText("");
});

test("an image shows itself, under the strict policy", async ({ page }) => {
  const files = zone(page);
  await input(files).setInputFiles([picture, file("fake.png", 100, "image/png")]);
  await expect(rows(files).first().locator("canvas")).toBeVisible();
  await expect(rows(files).nth(1).locator(".file-sheet")).toHaveText("PNG");
});

test("takes files dropped anywhere on it, and nothing opens beside it", async ({ page }) => {
  const files = zone(page);
  expect(await drag(files, ["dragover"], ["a.pdf"])).toEqual([true]);
  await expect(files.locator(".file-drop")).toBeVisible();
  await expect(files.locator(".file-invite")).toBeHidden();
  await drag(files, ["drop"], ["a.pdf"]);
  await expect(files.locator(".file-drop")).toBeHidden();
  expect(await sent(files)).toEqual(["a.pdf"]);

  await drag(rows(files).first(), ["dragover", "drop"], ["b.pdf"]);
  expect(await sent(files)).toEqual(["a.pdf", "b.pdf"]);

  expect(await drag(page.locator("h1"), ["dragover", "drop"], ["c.pdf"])).toEqual([true, true]);
  expect(await sent(files)).toEqual(["a.pdf", "b.pdf"]);
  const closed = page.locator(".file", { has: page.locator("#closed") });
  await drag(closed, ["dragover", "drop"], ["d.pdf"]);
  await expect(rows(closed)).toHaveCount(0);
});

test("the outline follows the focus, and a long name is whole at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const files = zone(page);
  const outline = () => files.evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(await outline()).toBe("none");
  await input(files).focus();
  await page.keyboard.press("Shift");
  expect(await outline()).toBe("solid");
  const name = `${"receipt-".repeat(20)}end.pdf`;
  await input(files).setInputFiles(file(name));
  await expect(rows(files).locator("strong")).toHaveText(name);
  expect(await rows(files).evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("the small one takes less height, empty and filled, and keeps every text", async ({ page }) => {
  const [normal, small] = [zone(page), zone(page, "Expense receipts")];
  const height = async (zone) => (await zone.boundingBox()).height;
  expect(await height(small)).toBeLessThan((await height(normal)) / 2);
  await expect(small.locator(".hint")).toBeVisible();
  for (const one of [normal, small]) await input(one).setInputFiles([file("a.pdf"), file("visit.mov")]);
  expect(await height(small)).toBeLessThan(await height(normal));
  await expect(rows(small).first().getByText(/PDF, 2\sKB/)).toBeVisible();
  await expect(rows(small).nth(1).locator(".error")).toBeVisible();
});

test.describe("sent with htmx", () => {
  let answer;

  test.beforeEach(async ({ page }) => {
    await page.route("**/requests", async (route) => answer(route));
    await page.addScriptTag({ url: "/node_modules/htmx.org/dist/htmx.js" });
    // The form of the card, around its own examples.
    await page.evaluate(() => {
      const field = document.querySelector(".file").closest(".field");
      const failed = document.querySelector("[data-file-failed]");
      const form = document.createElement("form");
      form.id = "request";
      form.className = "form";
      for (const [name, value] of Object.entries({
        method: "post",
        enctype: "multipart/form-data",
        "hx-post": "/requests",
        "hx-swap": "outerMorph",
        novalidate: "",
      }))
        form.setAttribute(name, value);
      field.replaceWith(form);
      failed.hidden = true;
      form.innerHTML = '<div class="field"><label for="why">Reason</label><input class="input" id="why" name="why"></div>';
      form.append(field);
      form.insertAdjacentHTML("beforeend", '<div class="actions"><button class="btn btn-primary">Send the request</button></div>');
      form.append(failed);
      window.blank = form.outerHTML;
      htmx.process(form);
    });
  });

  const form = (page) => page.locator("#request");
  const send = (page) => page.getByRole("button", { name: "Send the request" });
  const stop = (page) => form(page).getByRole("button", { name: "Stop sending" });

  // What the browser says of the bytes gone, which a local server swallows at once.
  const slow = (page) =>
    page.evaluate(() => {
      XMLHttpRequest.prototype.send = function () {
        window.upload = this;
      };
      window.progress = (loaded, total) =>
        window.upload.upload.dispatchEvent(new ProgressEvent("progress", { lengthComputable: true, loaded, total }));
    });

  test("the files arrive, and stay chosen when the form comes back with errors", async ({ page }) => {
    const blank = await page.evaluate(() => window.blank);
    let body;
    answer = (route) => {
      body = route.request().postDataBuffer()?.toString("latin1");
      return route.fulfill({
        status: 422,
        contentType: "text/html",
        body: blank.replace("<ul></ul>", "<ul></ul><!-- refused -->").replace('id="receipts"', 'id="receipts" aria-invalid="true"'),
      });
    };
    const files = zone(page);
    await input(files).setInputFiles([file("a.pdf"), file("b.pdf"), file("c.mov")]);
    await send(page).click();
    await expect(input(files)).toHaveAttribute("aria-invalid", "true");
    if (body) {
      expect(body).toContain('filename="b.pdf"');
      expect(body).not.toContain("c.mov");
    }
    await expect(rows(files)).toHaveCount(2);
    expect(await sent(files)).toEqual(["a.pdf", "b.pdf"]);
    await expect(count(files)).toHaveText(/^2 files/);
  });

  test("each file moves on its line, then is ticked", async ({ page }) => {
    const files = zone(page);
    await input(files).setInputFiles([file("a.pdf", 1_000_000), file("b.pdf", 3_000_000)]);
    await slow(page);
    await send(page).click();
    await page.evaluate(() => window.progress(10, 100));
    await expect(send(page)).toBeVisible();
    await expect(stop(page)).toBeHidden();
    await expect(stop(page)).toBeFocused();
    await expect(send(page)).toBeHidden();

    await page.evaluate(() => window.progress(50, 100));
    await expect(files.locator(".file-sending")).toContainText(/Sending: 2\sMB of 4\sMB, about \d+\s(second|minute)s? left/);
    await expect(rows(files).nth(0).getByText("Sent")).toBeAttached();
    await expect(rows(files).nth(0).getByRole("progressbar")).toHaveCount(0);
    await expect(rows(files).nth(1)).toContainText(/1\sMB of 3\sMB/);
    expect(await rows(files).nth(1).getByRole("progressbar", { name: "b.pdf" }).evaluate((bar) => bar.position)).toBeCloseTo(1 / 3, 2);
    await page.evaluate(() => window.progress(100, 100));
    await expect(files.locator(".file-sending")).toContainText("Everything is sent, saving");

    await stop(page).click();
    await expect(send(page)).toBeFocused();
    await expect(rows(files).nth(0)).toContainText(/PDF, 1\sMB/);
    await expect(rows(files).nth(1).getByRole("button", { name: "Remove b.pdf" })).toBeVisible();
    await expect(page.locator("[data-file-failed]")).toBeHidden();
    expect(await sent(files)).toEqual(["a.pdf", "b.pdf"]);
  });

  test("on a page in French, what is left is written the French way", async ({ page }) => {
    await page.evaluate(() => (document.documentElement.lang = "fr"));
    const files = zone(page);
    await input(files).setInputFiles([file("a.pdf", 1_500_000), file("b.pdf", 3_000_000)]);
    await slow(page);
    await send(page).click();
    await page.evaluate(() => window.progress(50, 100));
    await expect(files.locator(".file-sending")).toContainText(/2,3\sMo of 4,5\sMo, about \d+\s(seconde|minute)/);
    await expect(rows(files).nth(1)).toContainText(/750\sKo of 3\sMo/);
    await page.evaluate(() => window.upload.dispatchEvent(new ProgressEvent("error")));
    await expect(page.locator("[data-file-failed]")).toContainText(/at 2,3\sMo of 4,5\sMo/);
  });

  test("a lost connection says how far it went, and the files can leave again", async ({ page }) => {
    const files = zone(page);
    await input(files).setInputFiles([file("a.pdf", 4_000_000)]);
    await slow(page);
    await send(page).click();
    await page.evaluate(() => window.progress(50, 100));
    await expect(stop(page)).toBeFocused();
    await page.evaluate(() => window.upload.dispatchEvent(new ProgressEvent("error")));
    const failed = page.locator("[data-file-failed]");
    await expect(failed).toBeFocused();
    await expect(failed).toContainText(/Sending stopped at 2\sMB of 4\sMB/);
    await failed.getByRole("button", { name: "Send again" }).click();
    await expect(failed).toBeHidden();
    await expect(form(page).locator(".file")).toHaveAttribute("data-sending");
  });

  test("what is typed keeps the focus, and Enter sends only once", async ({ page }) => {
    const files = zone(page);
    await input(files).setInputFiles([file("a.pdf")]);
    await slow(page);
    await page.evaluate(() => {
      window.count = 0;
      const { open } = XMLHttpRequest.prototype;
      XMLHttpRequest.prototype.open = function (...all) {
        window.count++;
        return open.apply(this, all);
      };
    });
    const why = page.getByLabel("Reason");
    await why.press("Enter");
    await expect(stop(page)).toBeVisible();
    await expect(why).toBeFocused();
    await why.press("Enter");
    await stop(page).click();
    await expect(send(page)).toBeVisible();
    expect(await page.evaluate(() => window.count)).toBe(1);
  });

  test("files that have arrived do not leave a second time", async ({ page }) => {
    const blank = await page.evaluate(() => window.blank);
    const stored = await page.locator(".file li").first().evaluate((row) => row.outerHTML);
    answer = (route) =>
      route.fulfill({ contentType: "text/html", body: blank.replace("<ul></ul>", () => `<ul>${stored}</ul>`) });
    const files = zone(page);
    await input(files).setInputFiles([file("a.pdf"), file("b.pdf")]);
    await send(page).click();
    await expect(rows(files)).toHaveCount(1);
    await expect(rows(files)).toContainText("added on December 14");
    expect(await sent(files)).toEqual([]);
  });

  test.describe("a single file, with one already stored", () => {
    const cross = (files) => files.getByRole("button", { name: "Remove new.pdf" });
    let files;
    let blank;

    test.beforeEach(async ({ page }) => {
      files = zone(page);
      const stored = await page.locator(".file", { has: page.locator("#kept") }).locator("li").nth(1).evaluate((row) => row.outerHTML);
      blank = await form(page).evaluate((form, stored) => {
        form.querySelector('[type="file"]').multiple = false;
        form.querySelector(".file > ul").innerHTML = stored;
        return form.outerHTML;
      }, stored);
      await input(files).setInputFiles(file("new.pdf"));
    });

    test("the new one still replaces it when the form comes back with errors, and can be removed", async ({ page }) => {
      answer = (route) =>
        route.fulfill({ status: 422, contentType: "text/html", body: blank.replace('id="receipts"', 'id="receipts" aria-invalid="true"') });
      await send(page).click();
      await expect(input(files)).toHaveAttribute("aria-invalid", "true");
      await expect(rows(files).filter({ visible: true })).toHaveText(/new\.pdf/);
      expect(await sent(files)).toEqual(["new.pdf"]);
      await expect(files.locator('[name="kept_ids"]')).toBeDisabled();

      await cross(files).click();
      await expect(rows(files).filter({ visible: true })).toHaveText(/Port Hotel invoice\.pdf/);
      await expect(files.locator('[name="kept_ids"]')).toBeEnabled();
    });

    test("it does not come back once the new one has arrived", async ({ page }) => {
      answer = (route) => route.fulfill({ status: 204 });
      await send(page).click();
      await expect(rows(files)).toHaveCount(0);
      await input(files).setInputFiles(file("new.pdf"));
      await cross(files).click();
      await expect(rows(files)).toHaveCount(0);
    });
  });

  test("a long sending outlives the time limit of htmx", async ({ page }) => {
    await page.evaluate(() => (htmx.config.defaultTimeout = 300));
    await input(zone(page)).setInputFiles([file("a.pdf")]);
    await slow(page);
    await send(page).click();
    await expect(stop(page)).toBeFocused();
    await expect(page.locator("[data-file-failed]")).toBeHidden();
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the field of the browser takes the place of the drawing", async ({ page }) => {
    const files = zone(page);
    await expect(files.locator(".file-invite")).toBeHidden();
    expect(await input(files).evaluate((element) => getComputedStyle(element).opacity)).toBe("1");
    await input(files).setInputFiles(file("a.pdf"));
    expect(await sent(files)).toEqual(["a.pdf"]);
    await expect(page.getByRole("checkbox", { name: "Keep Port Hotel invoice.pdf" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Remove/ })).toHaveCount(0);
  });

  test("the small one has nothing over the field of the browser, and its hint under it", async ({ page }) => {
    const small = zone(page, "Expense receipts");
    for (const drawn of [".file-fan", ".file-invite"]) await expect(small.locator(drawn)).toBeHidden();
    const field = await input(small).boundingBox();
    const hint = await small.locator(".hint").boundingBox();
    expect(hint.y).toBeGreaterThanOrEqual(field.y + field.height);
    expect(hint.x).toBe(field.x);
  });
});
