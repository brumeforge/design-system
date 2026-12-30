# Icons

Icons come from [Tabler](https://tabler.io/icons). Brume carries the ones that its components and templates use, in one file. An icon alone never suffices: its button also has a name.

```html
<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
```

## An icon that Brume does not have

Take it from Tabler, and keep it in a file of your application. Never add it to `brume/icons.svg`: the next update replaces that file.

1. [Find the icon](#find-an-icon). Its name leads to its page on Tabler, where you copy the SVG.
2. Put its paths in a `<symbol>` of your own file, such as `/static/icons.svg`. One file holds all your icons, each with its `id`.
3. Use it like the others. The class `icon` gives it the same size, line and color.

```html
<svg xmlns="http://www.w3.org/2000/svg">
  <symbol id="truck" viewBox="0 0 24 24">
    <path d="M5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/>
    <path d="M15 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"/>
    <path d="M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5"/>
  </symbol>
</svg>
```

```html
<svg class="icon" aria-hidden="true"><use href="/static/icons.svg#truck"/></svg>
```

The file must come from the same origin as the page: browsers refuse a `<use>` that points to another host, such as a CDN. Take the outline version, never the filled one.

## Find an icon

Look first for one that is in `brume/icons.svg`, marked "In Brume". The others come from Tabler.

<!-- icons -->
