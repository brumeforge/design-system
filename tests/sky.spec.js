import { expect, test } from "@playwright/test";

const URL = "/_site/docs/components/sky-colors.html";
const CLOUDS = ["altocumulus", "altostratus", "cirrocumulus", "cirrostratus", "cirrus", "cumulonimbus", "cumulus", "lenticularis", "nimbostratus", "pileus", "stratocumulus", "stratus"];
const cloud = (page, name) => page.getByRole("radio", { name, exact: true });
const root = (page) => page.locator("html");
const box = (page, selector) => page.locator(selector).first().evaluate((el) => el.getBoundingClientRect().toJSON());

test("a cloud colors the page, its logo, its last sky and the live screen", async ({ page }) => {
  await page.goto(URL);
  await cloud(page, "Cumulus").focus();
  await page.keyboard.press("ArrowRight");
  await expect(cloud(page, "Stratocumulus")).toBeChecked();
  await expect(root(page)).toHaveAttribute("data-accent", "stratocumulus");
  await expect(page.locator(".brand img")).toHaveAttribute("src", /\/logos\/stratocumulus\.svg$/);
  await expect(page.locator(".sky-end .sky-cloud")).toHaveAttribute("src", /\/clouds\/stratocumulus\.svg$/);
  await expect(page.frameLocator(".frame > iframe").locator("html")).toHaveAttribute("data-accent", "stratocumulus");

  await page.reload();
  await expect(cloud(page, "Stratocumulus")).toBeChecked();
  await expect(page.locator(".sky-end .sky-cloud")).toHaveAttribute("src", /\/clouds\/stratocumulus\.svg$/);
});

test("the logo of the footer follows the color, not the picture of a partner", async ({ page }) => {
  await page.goto(URL);
  await page.locator(".page-footer").evaluate((footer) => {
    footer.insertAdjacentHTML("afterbegin", '<p><img src="../../logos/pileus.svg" alt="Funded by a partner"></p>');
    footer.querySelector("div > p").insertAdjacentHTML("afterbegin", '<img src="../../logos/cumulus.svg" alt="">');
  });
  await cloud(page, "Cirrus").focus();
  await page.keyboard.press("Space");
  await expect(page.locator(".page-footer > div > p > img")).toHaveAttribute("src", /\/logos\/cirrus\.svg$/);
  await expect(page.getByRole("img", { name: "Funded by a partner" })).toHaveAttribute("src", "../../logos/pileus.svg");
});

test("the chosen cloud comes near, and its name goes above it", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL);
  const pileus = page.locator("label", { has: cloud(page, "Pileus") });
  const far = await pileus.boundingBox();
  await pileus.click();
  expect((await pileus.boundingBox()).width).toBeGreaterThan(far.width * 3);
  const name = await pileus.locator("span").boundingBox();
  expect(name.y + name.height).toBeLessThanOrEqual((await pileus.boundingBox()).y + 1);
});

test("each name holds on one line, in the page, and leaves the sky around free", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL);
  for (const width of [320, 390, 820, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const wrong = await page.locator(".sky-clouds span").evaluateAll((names) => names.filter((el) => {
      const { left, right, height } = el.getBoundingClientRect();
      return left < 0 || right > innerWidth || height > 30 || getComputedStyle(el).pointerEvents !== "none";
    }).map((el) => el.textContent));
    expect(wrong, `${width} px`).toEqual([]);
  }
});

test("with the keyboard, the name of the chosen cloud is seen, above the mist", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL);
  await cloud(page, "Cumulus").focus();
  await page.keyboard.press("ArrowRight");
  const label = page.locator("label", { has: cloud(page, "Stratocumulus") });
  await expect(label.locator("span")).toHaveCSS("opacity", "1");
  const [name, whole] = [await label.locator("span").boundingBox(), await label.boundingBox()];
  expect(name.y + name.height).toBeLessThanOrEqual(whole.y + 1);
});

test("the header takes the tone of the sky, day and night", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL);
  const ground = (selector) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    expect(await ground(".page-header"), colorScheme).toBe(await ground(".sky"));
  }
});

// White is hard to read on the mist, and axe gives no opinion on a text above an image: the pixels tell.
for (const colorScheme of ["light", "dark"]) {
  test(`no text touches the mist nor a star, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
    await page.goto(URL);
    const touched = [];
    for (const width of [320, 390, 760, 820, 961, 1100, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const sky of await page.locator(".sky").all()) {
        const text = sky.locator("> div:first-child");
        await text.scrollIntoViewIfNeeded();
        const parts = await text.locator("h1, h2, p, .actions").evaluateAll((all) =>
          all.map((part) => {
            const range = document.createRange();
            range.selectNodeContents(part);
            const { left, width } = range.getBoundingClientRect();
            const { top, height } = part.getBoundingClientRect();
            return { name: part.textContent, clip: { x: Math.floor(left), y: Math.ceil(top), width: Math.ceil(width), height: Math.floor(height) } };
          }),
        );
        await text.evaluate((text) => [...text.children].forEach((part) => (part.style.visibility = "hidden")));
        for (const { name, clip } of parts) {
          const image = (await page.screenshot({ clip })).toString("base64");
          const plain = await page.evaluate(async (image) => {
            const picture = new Image();
            picture.src = `data:image/png;base64,${image}`;
            await picture.decode();
            const canvas = new OffscreenCanvas(picture.width, picture.height).getContext("2d");
            canvas.drawImage(picture, 0, 0);
            const { data } = canvas.getImageData(0, 0, picture.width, picture.height);
            // A plain color, give or take the grain of a gradient.
            return data.every((value, i) => Math.abs(value - data[i % 4]) <= 3);
          }, image);
          if (!plain) touched.push(`${width} px: ${name}`);
        }
        await text.evaluate((text) => [...text.children].forEach((part) => part.removeAttribute("style")));
      }
    }
    expect(touched).toEqual([]);
  });
}

test("white text holds on every sky, day and night", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(URL);
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    const weak = await page.locator(".sky").first().evaluate((sky, clouds) => {
      const canvas = new OffscreenCanvas(1, 1).getContext("2d", { willReadFrequently: true });
      const luminance = (color) => {
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      return clouds.filter((name) => {
        document.documentElement.dataset.accent = name;
        const { color, backgroundColor } = getComputedStyle(sky);
        return (luminance(color) + 0.05) / (luminance(backgroundColor) + 0.05) < 4.5;
      });
    }, CLOUDS);
    expect(weak, colorScheme).toEqual([]);
  }
});

test("reaches both edges, its text and its screen in line with the header", async ({ page }) => {
  await page.goto(URL);
  for (const width of [320, 390, 820, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width} px`).toBeLessThanOrEqual(width);
    const [sky, title, brand] = [await box(page, ".sky"), await box(page, "h1"), await box(page, ".brand img")];
    expect([sky.left, sky.width], `${width} px`).toEqual([0, width]);
    expect(Math.abs(title.left - brand.left), `${width} px`).toBeLessThanOrEqual(1);
  }
});

test("the focus shows on the sky, and on what is not the sky", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/_site/docs/components/sky-home.html");
  await page.locator(".sky-lift > p").evaluate((text) => (text.innerHTML = '<a href="#how">The list</a>'));
  // White on the color of the logo, blue on the light ground of a code and of the mist.
  const ring = async (target) => {
    await target.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(target).toBeFocused();
    return target.evaluate((el) => getComputedStyle(el).outlineColor);
  };
  const white = "rgb(255, 255, 255)";
  expect(await ring(page.locator(".sky .actions .btn").first())).toBe(white);
  expect(await ring(page.getByRole("link", { name: "The list" }))).not.toBe(white);
  expect(await ring(page.locator(".sky-end [data-copy]"))).not.toBe(white);
});

test("the far clouds stand still when less motion is asked for", async ({ page }) => {
  const moving = () => page.locator(".sky-clouds").evaluate((form) => form.getAnimations({ subtree: true }).filter((one) => one.animationName === "brume-drift").length);
  await page.goto(URL);
  expect(await moving()).toBe(CLOUDS.length - 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await moving()).toBe(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("one cloud, and no choice that would do nothing", async ({ page }) => {
    await page.goto(URL);
    await expect(page.locator(".sky-clouds")).toBeHidden();
    await expect(page.getByText("Try a cloud")).toBeHidden();
    await expect(page.locator(".sky").first().locator("> .sky-cloud")).toBeVisible();
  });
});
