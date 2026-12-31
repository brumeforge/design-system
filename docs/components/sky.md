# Sky

Open and close the page of a site in the color of its logo, with a live screen that comes out of the mist.

<!-- Also called: hero landing page banner cover clouds mist illustration background color picker call to action -->

- **Use it** on a [site page](site.md), when the look of the application is what one comes to see.
- **Use something else** when the text says enough: the plain [`hero`](site.md) is lighter. Never in an application, where the data come first.

## Example

The opening, then the last call. The header of the page takes the tone of the sky. The cloud is the one of the logo.

```html page sky-home
<body class="page-top">
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="page-header">
    <a class="brand" href="#content"><img src="/static/logo.svg" width="26" height="26" alt="">Harbor</a>
  </header>
  <main class="site page-wide" id="content">
    <section class="sky" aria-labelledby="title">
      <div>
        <h1 id="title">Every berth of the marina, on one page</h1>
        <p>See which berths are free, who arrives tonight and what is left to invoice.</p>
        <div class="actions"><a class="btn" href="/start">Start a 30-day trial</a><a class="link" href="#how">See how it works</a></div>
      </div>
      <img class="sky-cloud" src="../../logos/clouds/cumulus.svg" width="64" height="60" alt="">
      <div class="sky-lift">
        <div class="frame"><iframe src="page-side.html" title="The list of the berths" inert></iframe></div>
        <p>A live screen, not a picture.</p>
      </div>
    </section>
    <section class="band" id="how" aria-labelledby="how-title">
      <div class="band-intro">
        <h2 id="how-title">How it works</h2>
        <p>One hour to draw the berths, then nothing to install.</p>
      </div>
    </section>
    <section class="sky sky-end" aria-labelledby="last">
      <div>
        <h2 id="last">The season opens in March</h2>
        <div class="snippet">
          <pre tabindex="0" id="install"><code>harbor new my-marina</code></pre>
          <button type="button" data-copy="install" data-copied="Copied"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"></use></svg>Copy</button>
          <p class="visually-hidden" role="status"></p>
        </div>
        <div class="actions"><a class="btn" href="/start">Start a 30-day trial</a></div>
      </div>
      <img class="sky-cloud" src="../../logos/clouds/cumulus.svg" width="64" height="60" alt="">
    </section>
  </main>
  <footer class="page-footer">
    <div><p>© 2026 Harbor</p></div>
  </footer>
</body>
```

Each [logo](../logos.md) has its cloud without the tile, in `logos/clouds/`. Copy the one of your logo beside it.

## Let visitors choose the color

For a site whose visitors choose its color, as the documentation of Brume does. The other clouds float around, and the one that is picked comes forward. The choice is kept, and any other `data-accent-switch` of the page follows it.

```html page sky-colors
<body class="page-top">
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="page-header">
    <a class="brand" href="#content"><img src="/static/logo.svg" width="26" height="26" alt="">Harbor</a>
  </header>
  <main class="site page-wide" id="content">
    <section class="sky" aria-labelledby="title">
      <div>
        <h1 id="title">Every berth of the marina, on one page</h1>
        <p>See which berths are free, who arrives tonight and what is left to invoice.</p>
        <div class="actions"><a class="btn" href="/start">Start a 30-day trial</a><a class="link" href="#how">See how it works</a></div>
        <p class="hint">Try a cloud: the whole page takes its color.</p>
      </div>
      <form class="sky-clouds" data-accent-switch hidden>
        <fieldset>
          <legend class="visually-hidden">Main color of the page</legend>
          <label><input type="radio" name="sky" value="cirrus" data-logo="../../logos/cirrus.svg"><img src="../../logos/clouds/cirrus.svg" width="64" height="60" alt=""><span>Cirrus</span></label>
          <label><input type="radio" name="sky" value="cirrocumulus" data-logo="../../logos/cirrocumulus.svg"><img src="../../logos/clouds/cirrocumulus.svg" width="64" height="60" alt=""><span>Cirrocumulus</span></label>
          <label><input type="radio" name="sky" value="cirrostratus" data-logo="../../logos/cirrostratus.svg"><img src="../../logos/clouds/cirrostratus.svg" width="64" height="60" alt=""><span>Cirrostratus</span></label>
          <label><input type="radio" name="sky" value="altocumulus" data-logo="../../logos/altocumulus.svg"><img src="../../logos/clouds/altocumulus.svg" width="64" height="60" alt=""><span>Altocumulus</span></label>
          <label><input type="radio" name="sky" value="altostratus" data-logo="../../logos/altostratus.svg"><img src="../../logos/clouds/altostratus.svg" width="64" height="60" alt=""><span>Altostratus</span></label>
          <label><input type="radio" name="sky" value="lenticularis" data-logo="../../logos/lenticularis.svg"><img src="../../logos/clouds/lenticularis.svg" width="64" height="60" alt=""><span>Lenticularis</span></label>
          <label><input type="radio" name="sky" value="cumulonimbus" data-logo="../../logos/cumulonimbus.svg"><img src="../../logos/clouds/cumulonimbus.svg" width="64" height="60" alt=""><span>Cumulonimbus</span></label>
          <label><input type="radio" name="sky" value="pileus" data-logo="../../logos/pileus.svg"><img src="../../logos/clouds/pileus.svg" width="64" height="60" alt=""><span>Pileus</span></label>
          <label><input type="radio" name="sky" value="nimbostratus" data-logo="../../logos/nimbostratus.svg"><img src="../../logos/clouds/nimbostratus.svg" width="64" height="60" alt=""><span>Nimbostratus</span></label>
          <label><input type="radio" name="sky" value="cumulus" data-logo="../../logos/cumulus.svg" checked><img src="../../logos/clouds/cumulus.svg" width="64" height="60" alt=""><span>Cumulus</span></label>
          <label><input type="radio" name="sky" value="stratocumulus" data-logo="../../logos/stratocumulus.svg"><img src="../../logos/clouds/stratocumulus.svg" width="64" height="60" alt=""><span>Stratocumulus</span></label>
          <label><input type="radio" name="sky" value="stratus" data-logo="../../logos/stratus.svg"><img src="../../logos/clouds/stratus.svg" width="64" height="60" alt=""><span>Stratus</span></label>
        </fieldset>
      </form>
      <img class="sky-cloud" src="../../logos/clouds/cumulus.svg" width="64" height="60" alt="">
      <div class="sky-lift">
        <div class="frame"><iframe src="page-side.html" title="The list of the berths" inert></iframe></div>
        <p>A live screen, not a picture.</p>
      </div>
    </section>
    <section class="band" id="how" aria-labelledby="how-title">
      <div class="band-intro">
        <h2 id="how-title">How it works</h2>
        <p>One hour to draw the berths, then nothing to install.</p>
      </div>
    </section>
    <section class="sky sky-end" aria-labelledby="last">
      <div>
        <h2 id="last">The season opens in March</h2>
        <p>Draw your berths now, and be ready for the first boat.</p>
        <div class="actions"><a class="btn" href="/start">Start a 30-day trial</a></div>
      </div>
      <img class="sky-cloud" src="../../logos/clouds/cumulus.svg" width="64" height="60" alt="">
    </section>
  </main>
  <footer class="page-footer">
    <div><p>© 2026 Harbor</p></div>
  </footer>
</body>
```

## Contract

| Class or attribute | Role |
|---|---|
| `sky` | Required, on a `<section>` of a [`site`](site.md) named by its title. |
| `<html data-accent="…">` | The [main color](../theming.md), the one of the logo. The sky takes it. |
| First `<div>` | Required. The title, a sentence or two, the [`actions`](actions.md). Its buttons are plain: they turn white. |
| `sky-cloud` | The cloud of the logo, decorative: `alt=""`. |
| `sky-lift` | Required in the opening. What comes out of the mist: a [`frame`](site.md#a-live-screen), and an optional `<p>`. |
| `sky-end` | Added to the `sky` that closes the page: no `sky-lift`, and the footer follows the mist. Its sentence can be a [`snippet`](snippet.md), the command to copy. |
| `<form class="sky-clouds" data-accent-switch hidden>` | Right before the `sky-cloud`, which it replaces. One radio button for each color, twelve at most. |
| `value`, `data-logo` | On each radio button: the name of the color, and the address of its logo, which goes to the header and to the tab. |
| `<img>`, `<span>` | After the radio button: the cloud, then its name, shown on hover and focus. |
| `hint` | On a `<p>` of the first `<div>`: says that the clouds can be chosen. It hides with them. |

## Rules

| Rule | | Check |
|---|---|---|
| **SKY-01** | Two skies at most: the opening and the last call. No `band-accent` beside them. | `check.py`, review |
| **SKY-02** | The text stays on the plain sky, never on the mist, where white is hard to read. | test |
| **SKY-03** | Four lines of text at most before the actions. A longer text reaches the mist. | review |
| **SKY-04** | What moves stops when the device asks for less motion. | test |

## Keyboard and screen readers

The clouds are one stop of the <kbd>Tab</kbd> key. The arrows go from one to the next, and the page takes the color at once. The name of the cloud shows above it.

## Without JavaScript

The form and its hint stay hidden, and the `sky-cloud` takes their place.
