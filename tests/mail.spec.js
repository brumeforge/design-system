import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const ROOT = join(import.meta.dirname, "..");
const NAMES = ["alert", "code", "summary", "invitation"];
const clouds = (folder, pattern) =>
  readdirSync(join(ROOT, folder)).map((file) => file.match(pattern)?.[1]).filter(Boolean).sort();
const CLOUDS = clouds("logos", /^([a-z]+)\.svg$/);
const read = (cloud, file) => readFileSync(join(ROOT, "mails", cloud, file), "utf8");
const MAILS = CLOUDS.flatMap((cloud) => NAMES.map((name) => ({ cloud, name, html: read(cloud, `${name}.html`), text: read(cloud, `${name}.txt`) })));
const failing = (check) => MAILS.filter(check).map(({ cloud, name }) => `${cloud}/${name}`);

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

test("each logo has its mails", () => {
  expect(clouds("mails", /^([a-z]+)$/)).toEqual(CLOUDS);
  for (const cloud of CLOUDS) {
    const files = NAMES.flatMap((name) => [`${name}.html`, `${name}.txt`]);
    expect(readdirSync(join(ROOT, "mails", cloud)).sort()).toEqual([...files, "cloud.png", "mist.png"].sort());
  }
});

test.describe("what mail readers do not understand", () => {
  test("no script, variable, web font or modern layout", () => {
    expect(failing(({ html }) => /<script|<link|var\(|light-dark\(|@font-face|display:\s*(flex|grid)|position:/.test(html))).toEqual([]);
  });

  test("only absolute addresses", () => {
    expect(failing(({ html }) => /(src|href)="(?!https:\/\/)/.test(html))).toEqual([]);
  });

  // Orange drops a hexadecimal `background-color`: white text would be left on white.
  test("a ground is written twice, as an attribute and as a shorthand", () => {
    const cells = ({ html }) => [...html.matchAll(/<(?:td|table|body)\b[^>]*background[^>]*>/g)].map(([tag]) => tag);
    expect(MAILS.every((mail) => cells(mail).length > 3)).toBe(true);
    expect(failing((mail) => cells(mail).some((tag) => tag.match(/bgcolor="(#\w+)"/)?.[1] !== tag.match(/background:(#\w+)/)?.[1]))).toEqual([]);
    expect(failing(({ html }) => html.includes("background-color"))).toEqual([]);
  });

  // Without the space, Orange removes the whole declaration.
  test("a space comes before !important", () => {
    expect(failing(({ html }) => /\S!important/.test(html))).toEqual([]);
  });

  test("the old Outlook never receives an image sized in per cent", () => {
    const outlook = (html) => html.replace(/<!--\[if !mso\]><!-->[^]*?<!--<!\[endif\]-->/g, "");
    expect(failing(({ html }) => !html.includes("mist.png"))).toEqual([]);
    expect(failing(({ html }) => /<img[^>]*%/.test(outlook(html)))).toEqual([]);
  });

  test("Gmail keeps the style of the head under 16 KB", () => {
    expect(failing(({ html }) => html.match(/<head>[^]*<\/head>/)[0].length > 16_000)).toEqual([]);
  });

  test("the Gmail apps are asked not to recolour the sky", () => {
    expect(failing(({ html }) => !html.includes('<meta name="color-scheme" content="light only">'))).toEqual([]);
  });
});

test("the plain text says everything the mail shows", () => {
  const plain = (text) => text.replaceAll("&nbsp;", "\u00a0").replaceAll("&amp;", "&").trim().toLowerCase();
  // The name beside the cloud, and the sentence that introduces an address already written in full.
  const SKIPPED = ["harbor", plain("The button leads to this address, to copy if it does not open:")];
  for (const { html, text } of MAILS) {
    expect(text).not.toMatch(/<|&\w+;/);
    const shown = html
      .replace(/^[^]*?<!-- Sky -->/, "")
      .replace(/<!-- Code -->[^]*?<\/table>/, "")
      .split(/<[^>]+>/)
      .map(plain)
      .filter((part) => part && !SKIPPED.includes(part));
    expect(shown.length).toBeGreaterThan(3);
    expect(shown.filter((part) => !text.toLowerCase().includes(part))).toEqual([]);
    for (const [, href] of html.matchAll(/<a href="([^"]+)"/g)) expect(text).toContain(href);
  }
  const code = read("cumulus", "code.html").match(/<!-- Code -->([^]*?)<\/table>/)[1].replace(/<[^>]+>/g, "").trim();
  expect(code).toBe("481902");
  expect(read("cumulus", "code.txt")).toContain(code);
});

test("every colour stays readable, in both themes", () => {
  const weak = [];
  for (const { cloud, name, html } of MAILS) {
    const dark = Object.fromEntries([...html.matchAll(/\.([\w-]+)\{(?:color|background):(#\w+)/g)].map(([, role, value]) => [role, value]));
    const light = Object.fromEntries(
      [...html.matchAll(/class="([^"]+)" style="([^"]+)"/g)].flatMap(([, names, style]) =>
        names.split(" ").map((role) => [role, style.match(role.startsWith("on-") ? /background:(#\w+)/ : /(?:^|;)color:(#\w+)/)?.[1]]),
      ),
    );
    const forgotten = Object.keys(light).filter((role) => !dark[role] && role !== "line");
    if (forgotten.length) weak.push(`${cloud}/${name} has no dark colour for ${forgotten}`);
    // The sky is the same in both themes: it has no dark rule.
    const sky = html.match(/<!-- Sky -->[^#]*bgcolor="(#\w+)"/)[1];
    if (contrast(sky, "#ffffff") < 4.5) weak.push(`${cloud}/${name} sky`);
    for (const [theme, colours] of Object.entries({ light, dark })) {
      colours.white = "#ffffff";
      const pairs = [["ink", "on-ground"], ["muted", "on-ground"], ["link", "on-ground"], ["ink", "on-panel"], ["danger", "on-danger"], ["white", "on-accent"]];
      for (const [text, ground] of pairs) {
        if (colours[text] && colours[ground] && contrast(colours[text], colours[ground]) < 4.5) weak.push(`${cloud}/${name} ${theme} ${text} ${ground}`);
      }
    }
  }
  expect(weak).toEqual([]);
});

for (const name of NAMES) {
  test(`${name} fits a 320 px wide screen, and a wide one`, async ({ page }) => {
    for (const width of [320, 1200]) {
      await page.setViewportSize({ width, height: 640 });
      await page.goto(`/_site/mails/cumulus/${name}.html`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const column = await page.locator("h1").boundingBox();
      expect(column.width).toBeLessThanOrEqual(560);
    }
  });
}

test("the name of a bar never touches it", async ({ page }) => {
  await page.goto("/_site/mails/cumulus/summary.html");
  const gaps = await page.locator("th").evaluateAll((names) =>
    names.map((name) => {
      const text = document.createRange();
      text.selectNodeContents(name);
      return name.nextElementSibling.querySelector("table").getBoundingClientRect().left - text.getBoundingClientRect().right;
    }),
  );
  expect(gaps).toHaveLength(7);
  expect(Math.min(...gaps)).toBeGreaterThanOrEqual(8);
});

test("the dark theme comes from the mail itself", async ({ page }) => {
  await page.goto("/_site/mails/cumulus/alert.html");
  const colours = () =>
    page.evaluate(() => [
      getComputedStyle(document.body).backgroundColor,
      getComputedStyle(document.querySelector("th")).color,
      getComputedStyle(document.querySelector("h1").closest("[bgcolor]")).backgroundColor,
    ]);
  const [ground, text, sky] = await colours();
  await page.emulateMedia({ colorScheme: "dark" });
  const [darkGround, darkText, darkSky] = await colours();
  expect(darkGround).not.toBe(ground);
  expect(darkText).not.toBe(text);
  expect(darkSky).toBe(sky);
});

// The images are drawn apart, by mails/images.py: a colour changed on one side only would leave a seam.
test("the mist continues the sky", async ({ page }) => {
  await page.goto("/_site/mails/cumulus/code.html");
  const seams = await page.evaluate(
    (clouds) =>
      Promise.all(
        clouds.map(async ({ cloud, sky }) => {
          const image = Object.assign(new Image(), { src: `../${cloud}/mist.png` });
          await image.decode();
          const context = document.createElement("canvas").getContext("2d");
          context.drawImage(image, 0, 0);
          const pixel = [...context.getImageData(20, 1, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0"));
          return { cloud, sky, mist: `#${pixel.join("")}` };
        }),
      ),
    CLOUDS.map((cloud) => ({ cloud, sky: read(cloud, "code.html").match(/<!-- Sky -->[^#]*bgcolor="(#\w+)"/)[1] })),
  );
  expect(seams.filter(({ sky, mist }) => sky !== mist)).toEqual([]);
});

test.describe("the mist stays sharp", () => {
  // At the size it is shown, it would be blurred on a phone. At three times, Chrome shows steps on a wide screen.
  test("two pixels for one", async ({ page }) => {
    await page.goto("/_site/mails/cumulus/code.html");
    const heights = await page.evaluate(
      (clouds) =>
        Promise.all(
          clouds.map(async (cloud) => {
            const image = Object.assign(new Image(), { src: `../${cloud}/mist.png` });
            await image.decode();
            return { cloud, height: image.naturalHeight };
          }),
        ),
      CLOUDS,
    );
    expect(heights.filter(({ height }) => height !== 72)).toEqual([]);
  });

  // Shapes cut one over the other along the same edge add up their smoothing: steps, and a rim of the colours behind.
  test("its edge holds the colour of the last band alone", async ({ page }) => {
    await page.goto("/_site/mails/cumulus/code.html");
    const rims = await page.evaluate(
      (clouds) =>
        Promise.all(
          clouds.map(async (cloud) => {
            const image = Object.assign(new Image(), { src: `../${cloud}/mist.png` });
            await image.decode();
            const { naturalWidth: width, naturalHeight: height } = image;
            const context = Object.assign(document.createElement("canvas"), { width, height }).getContext("2d");
            context.drawImage(image, 0, 0);
            let rim = 0;
            for (let x = 0; x < width / 4; x++) {
              const column = context.getImageData(x, 0, 1, height).data;
              let y = height - 1;
              while (column[y * 4 + 3] < 128) y--;
              if (column[y * 4 + 3] === 255) continue;
              // Two rows up, the band is plain.
              for (const channel of [0, 1, 2]) rim = Math.max(rim, Math.abs(column[y * 4 + channel] - column[(y - 2) * 4 + channel]));
            }
            return { cloud, rim };
          }),
        ),
      CLOUDS,
    );
    // The canvas rounds the colour of a translucent pixel.
    expect(rims.filter(({ rim }) => rim > 3)).toEqual([]);
  });
});

for (const name of NAMES) {
  test.describe(`the page of the ${name}`, () => {
    test.beforeEach(({ page }) => page.goto(`/_site/docs/templates/email-${name}.html`));

    test("shows the mail, with its HTML and its text to copy", async ({ page }) => {
      const example = page.locator(".snippets").first();
      const mail = example.frameLocator("iframe");
      await expect(mail.getByRole("heading", { level: 1 })).toBeVisible();
      // The images are there: in the repository their addresses are those of an app.
      await expect.poll(() => mail.locator("img").evaluateAll((all) => all.every((image) => image.naturalWidth > 0))).toBe(true);
      await example.getByText(`${name}.html`, { exact: true }).click();
      await example.getByText(`${name}.txt`, { exact: true }).click();
      await expect(example.locator("details[open]")).toHaveCount(1);
      await expect(example.getByRole("button", { name: "Copy" }).last()).toHaveAccessibleDescription(`${name}.txt`);
      await expect(example.locator("pre")).toHaveText([read("cumulus", `${name}.html`).trimEnd(), read("cumulus", `${name}.txt`).trimEnd()]);
    });

    test("shows it in the color of each logo, without leaving", async ({ page }) => {
      const links = page.locator('a[target="colors"]');
      expect((await links.allTextContents()).map((text) => text.toLowerCase()).sort()).toEqual(CLOUDS);
      const address = page.url();
      const sky = page.frameLocator('iframe[name="colors"]').locator("td[bgcolor]").first();
      for (const cloud of ["Pileus", "Stratus"]) {
        await links.filter({ hasText: new RegExp(`^${cloud}$`) }).click();
        await expect(sky).toHaveAttribute("bgcolor", read(cloud.toLowerCase(), `${name}.html`).match(/<!-- Sky -->[^#]*bgcolor="(#\w+)"/)[1]);
      }
      expect(page.url()).toBe(address);
    });
  });
}
