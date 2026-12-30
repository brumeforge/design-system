# Image

Show an image in a text or a page, with its caption, and open it in large.

<!-- Also called: figure picture photo screenshot lightbox zoom viewer -->

- **Use it** for a screenshot, a diagram or a photo that people look at for itself.
- **Use something else** for several images to look through ([gallery](gallery.md)), for a [long text](prose.md) that comes from Markdown (a plain `<figure>`), or when there is nothing to show ([empty state](empty.md)).

## Example

A click opens the image over the whole window. The viewer is written only once per page.

```html demo
<article class="prose">
  <p>The log shows every sign-in of the last seven days. A series of failures goes to the top of the page.</p>
  <figure class="image" data-viewer="viewer">
    <a href="../../examples/media/journal.webp" data-file="WebP, 38 KB">
      <img src="../../examples/media/journal.webp" width="1200" height="800" alt="Screen of the sign-ins: a warning, four figures, two charts, then the log">
      <span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#zoom-in"/></svg>Enlarge</span>
    </a>
    <figcaption>The sign-ins of the week</figcaption>
  </figure>
  <p>Each failure keeps the address that it came from.</p>
</article>

<dialog class="viewer" id="viewer" aria-labelledby="viewer-title">
  <header>
    <div aria-live="polite">
      <h2 id="viewer-title"></h2>
      <p data-viewer-count="Image {index} of {total}"></p>
    </div>
    <div class="actions">
      <a class="btn btn-quiet" download data-viewer-file="Download ({file})"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#download"/></svg>Download</a>
      <button class="btn" type="button" command="close" commandfor="viewer" autofocus>Close</button>
    </div>
  </header>
  <footer>
    <button class="btn" type="button" data-viewer-step="-1"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrow-left"/></svg>Previous</button>
    <button class="btn" type="button" data-viewer-step="1">Next<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrow-right"/></svg></button>
  </footer>
</dialog>
```

## Variants and states

**Taller than wide.** `image-tall` limits it to 360 px wide: it fits on the screen with the text around it.

```html demo
<figure class="image image-tall" data-viewer="viewer">
  <a href="../../examples/media/journal-telephone.webp" data-file="WebP, 38 KB">
    <img src="../../examples/media/journal-telephone.webp" width="780" height="1560" alt="The same screen on a phone: the menu, the warning, then the figures in two columns">
    <span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#zoom-in"/></svg>Enlarge</span>
  </a>
  <figcaption>The same screen on a phone</figcaption>
</figure>
```

**Small image.** Nothing to enlarge: no link. It is never stretched.

```html demo
<figure class="image">
  <img src="../../logos/stratus.svg" width="96" height="96" alt="Three rows of white clouds, low and even, above hills">
  <figcaption>Stratus, a low and even cloud</figcaption>
</figure>
```

**Loading or not found.** A gray ground keeps the place, the caption stays. If the image is missing, its `alt` is written on this ground.

```html demo
<figure class="image">
  <!-- This file is not an image: it shows what a missing one looks like. -->
  <img src="../../examples/media/nuages.vtt" width="360" height="240" alt="A lens-shaped cloud above a mountain">
  <figcaption>Lenticularis, seen from the valley</figcaption>
</figure>
```

## Contract

| Element, class or attribute | Role |
|---|---|
| `<figure class="image">` | Required. |
| `image-tall` | Added when the image is taller than wide. |
| `<a href="…">` | The file to see in large. Left out if the image is already shown at its size. |
| `data-viewer="…"` | The `id` of the viewer, on the `<figure>`. |
| `data-file` | Required with the link: the format and the size of the file. |
| `width`, `height` | Required on `<img>`: the dimensions of the file. They keep the place before it loads. |
| `alt` | Required: what one sees, not the caption. |
| `<span>` | Required in the link: the `zoom-in` icon, then "Enlarge". |
| `<figcaption>` | The caption. It is also the title of the image in large; without a caption, the `alt` takes its place. |

The viewer serves all the images of the page, [galleries](gallery.md) included. It goes outside the long text.

| Element or attribute | Role |
|---|---|
| `<dialog class="viewer" id="…">` | Required, with `aria-labelledby` pointing to its `<h2>`. |
| `<h2>`, `data-viewer-count` | Empty: `brume.js` writes the title and the position. `{index}` and `{total}` take their value. |
| `data-viewer-file` | On the download link. `{file}` becomes the value of `data-file`. |
| `data-viewer-step` | `-1` for the previous one, `1` for the next one. The foot goes away when the image is alone. |
| `command="close"` | On "Close", with `autofocus`, as in a [dialog](dialog.md). |

## Rules

| Rule | | Check |
|---|---|---|
| **IMG-01** | Nothing moves when the image arrives. | test |
| **IMG-02** | "Enlarge" shows on hover and by keyboard, and always on a touch screen. | test |
| **IMG-03** | An image is never stretched, nor wider than the text. | test |
| **IMG-04** | An image that holds useful text or figures also gives them in the page. | review |
| **IMG-05** | The download states the format and the size (LIE-04). | test |

## Keyboard and screen readers

Enter opens the image. Escape or "Close" closes it, and the focus returns to the image. A screen reader reads the description, then "Enlarge".

## Without JavaScript, with htmx

The link opens the file in the tab. A click with Ctrl or Cmd opens it in another one, with or without a script. Inserted later, the image works with nothing to set, if the page already holds the viewer.
