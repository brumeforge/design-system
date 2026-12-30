# Dark mode

Pages follow the theme of the device. There is nothing to do, and no script is needed.

## Let people choose

Copy the [theme switch](components/theme.md). It offers Auto, Light and Dark, and `brume.js` remembers the choice in the browser.

## Force a theme

```html
<html lang="en" data-theme="dark">
```

## Write your own colors

Use the tokens: they already hold both values. For a color that Brume does not have, write both:

```css
.map-water {
  fill: light-dark(#cfe3f5, #17324a);
}
```

## Images

A logo or a screenshot with a white ground glares in the dark theme. Prefer an SVG with a transparent ground, or serve a second image:

```html
<picture>
  <source srcset="/static/plan-dark.webp" media="(prefers-color-scheme: dark)">
  <img src="/static/plan.webp" width="1200" height="800" alt="Plan of the ground floor">
</picture>
```

This follows the device, not a theme that was forced on the page.
