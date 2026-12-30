# Theming

The main color of an application is the one of its logo. Set it once, on the page.

```html
<html lang="en" data-accent="cirrus">
```

The top bar, buttons, links, the selection and charts of one series follow. Without the attribute, the page is blue, like the cumulus.

<!-- accents -->

An email cannot read this attribute: its colors are written in the file. Take the [email](templates/emails.md) of the same cloud.

## Keep the meaning of other colors

Red, amber and green say that something failed, needs care or went well. They never change with the main color, even when it is close to them.

## Use a color of your own

Set the four roles together in your stylesheet, with a value for each theme:

```css
:root {
  --accent: light-dark(#0b6b4f, #137a5b);
  --on-accent: #ffffff;
  --link: light-dark(#0a6148, #6fd6b4);
  --selection: light-dark(#d3f1e6, #0c3a2c);
}
```

Text needs a contrast of at least 4.5:1: `--on-accent` on `--accent`, and `--link` on the three grounds and on `--selection`.

## Change something else

Your stylesheet always comes after Brume, without `!important`, because Brume lives in cascade layers. Change a [token](colors.md) rather than a component: the next version may move its parts.
