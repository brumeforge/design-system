# Accessibility

Brume aims at level AA of WCAG 2.2. The HTML does most of the work, so copy it whole.

## What Brume takes care of

- **Contrast.** 4.5:1 for text, 3:1 for the outline of a field and for charts, in both themes and with every main color.
- **Keyboard.** Every control can be reached and used, with a visible focus.
- **State.** What is seen comes from what is announced: `aria-current`, `aria-invalid` and `aria-busy` draw the state.
- **Small screens.** Pages work at 320 px, and targets grow to 44 px for a finger.
- **Settings of the person.** Reduced motion and forced colors are respected.

## Contrast that a tool cannot measure

axe gives no verdict on a text above an image, a gradient or a drawn element: it lists it as "needs review", in `incomplete` and not in `violations`. For the components, the tests of Brume measure these cases, so there is nothing to review:

| Text | Ground | Contrast |
|---|---|---|
| Menu on the left, `page-side` | The mist at its foot, where its two bands overlap | At least 4.5:1 with the 12 main colors and the default one, in both themes. The lowest is 4.56:1. |
| Menu on the left, `page-side` | The sky above the mist | The lowest is 6.99:1. |
| Text on a [sky](components/sky.md) | The plain color, without mist or star behind it | At least 4.5:1 for each cloud, day and night. |
| Lists (`<select>`), [first steps](components/setup.md), [outcome](components/outcome.md) | An ordinary token: the arrow, the sheets and the dashes are beside the text or behind its ground | The one of the token |

With [a color of your own](theming.md#use-a-color-of-your-own), measure again: these figures are the ones of the logos of Brume.

## What stays with you

- One `<h1>` per page, and titles in order.
- A label on each field, a name on each button without text.
- An alternative text that says what an image shows, or an empty one when it only decorates.
- Errors in words, next to the field, never with a color alone.

## Check your pages

[check.py](check-html.md) reads the HTML, and axe the page. Neither sees a page that is too wide for a phone, nor a title that is cut. With [Playwright](https://playwright.dev), a few lines measure the first:

```js
test("fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/", "/groups", "/account"]) {
    await page.goto(path);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, path).toBeLessThanOrEqual(320);
  }
});
```

Run it on data with the longest names that you allow: a domain, a group, a name of forty letters without a space. For what is cut, look at the page.

## How it is checked

Every example of this documentation goes through axe in the light and dark themes, and through a test at 320 px, in Chromium, Firefox and WebKit. An automatic tool only finds part of the problems.

**Not checked yet:** screen readers, and the emails in real email clients.
