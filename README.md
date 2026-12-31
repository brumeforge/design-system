<div align="center">

<img src="logos/cumulus.svg" width="88" height="88" alt="">

# Brume

**The design system for web apps written in plain HTML.**<br>One folder to copy. No package, no build step, no framework.

[![Tests](https://github.com/brumeforge/design-system/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/brumeforge/design-system/actions/workflows/test.yml) [![Version](https://img.shields.io/github/v/tag/brumeforge/design-system?label=version&color=005ce9)](https://github.com/brumeforge/design-system/tags) [![License: MIT](https://img.shields.io/badge/license-MIT-005ce9)](LICENSE)

[Documentation](https://brumeforge.github.io/design-system/) · [Components](https://brumeforge.github.io/design-system/docs/components/) · [Templates](https://brumeforge.github.io/design-system/docs/templates/) · [Changelog](https://brumeforge.github.io/design-system/docs/changelog.html)

<p>
<a href="https://brumeforge.github.io/design-system/docs/templates/dashboard.html">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/dashboard-dark.png">
    <img src="docs/images/dashboard-light.png" alt="A monitoring dashboard made with Brume: a teal menu on the left, a warning about a slow service, four key figures, a bar chart of the requests per day and their share by service.">
  </picture>
</a>
</p>

</div>

Brume (French for *mist*) gives an app its look and its behavior: a stylesheet, a little JavaScript, two typefaces and a set of icons. You write the HTML in the templates of your own language, Django, Rails, Go, PHP or any other.

- **More than 70 components**, from the button to the calendar, each with its HTML to copy, its rules and its common mistakes.
- **Whole screens to start from**: dashboard, mail, calendar, records, settings, sign-in, error pages and more.
- **Light and dark**, following the device or the choice of the person.
- **One main color per app**, taken from its logo, for menus, buttons, links and charts.
- **Works without JavaScript** wherever the browser allows it. Scripts only improve what is already there.
- **Strict security policy**: no inline script, no inline style, no request to another server.
- **Accessibility**: Brume aims at WCAG 2.2 AA, and every example is tested with axe in both themes.
- **Emails** in the same colors, in HTML and plain text.
- **Ready for AI agents**: the folder carries its own guide and the page of every component.

## A look of its own for each app

One kit, and one attribute for the color: `data-accent`. Select a screen to try it live, in any color and at any size.

<table>
  <tr>
    <td width="50%">
      <a href="https://brumeforge.github.io/design-system/docs/templates/calendar.html">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/images/calendar-dark.png">
          <img src="docs/images/calendar-light.png" alt="A calendar in indigo: a week with its events, and the list of calendars on the left.">
        </picture>
      </a>
      <p align="center"><b>Calendar</b> · <code>cumulonimbus</code></p>
    </td>
    <td width="50%">
      <a href="https://brumeforge.github.io/design-system/docs/templates/records.html">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/images/records-dark.png">
          <img src="docs/images/records-light.png" alt="A list of orders in raspberry: a menu at the top, filters, and a table with statuses, dates and amounts.">
        </picture>
      </a>
      <p align="center"><b>List and record</b> · <code>cirrostratus</code></p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="https://brumeforge.github.io/design-system/docs/templates/first-steps.html">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/images/first-steps-dark.png">
          <img src="docs/images/first-steps-light.png" alt="The last of three first steps, in terracotta: a file being checked, beside a sheet that sums up what is already set.">
        </picture>
      </a>
      <p align="center"><b>First steps</b> · <code>lenticularis</code></p>
    </td>
    <td width="50%">
      <a href="https://brumeforge.github.io/design-system/docs/templates/settings.html">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="docs/images/settings-dark.png">
          <img src="docs/images/settings-light.png" alt="Security settings in purple: password, passkeys and second step, with a menu on the left.">
        </picture>
      </a>
      <p align="center"><b>Settings</b> · <code>stratocumulus</code></p>
    </td>
  </tr>
</table>

## Quick start

**1. Copy the folder.** Download the latest [version](https://github.com/brumeforge/design-system/tags) and put its `brume/` in the static files of your app.

```sh
cp -r design-system/brume my-app/static/
```

**2. Load it** in the `<head>` of each page. The script has no `defer`, so that a theme chosen earlier applies before the first paint.

```html
<link rel="stylesheet" href="/static/brume/brume.min.css">
<script src="/static/brume/brume.min.js"></script>
```

A page with [charts](https://brumeforge.github.io/design-system/docs/components/chart.html) also loads `charts.min.js`.

**3. Write HTML.**

```html
<form class="form" method="post">
  <div class="field">
    <label for="name">Display name</label>
    <input class="input" id="name" name="name" autocomplete="name">
  </div>
  <div class="actions">
    <button class="btn btn-primary" type="submit">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg>
      Save profile
    </button>
  </div>
</form>
```

Next: [a complete first page](https://brumeforge.github.io/design-system/docs/first-page.html), then [Production](https://brumeforge.github.io/design-system/docs/production.html) for the cache and the compression.

## Make it yours

Choose one of the [twelve clouds](https://brumeforge.github.io/design-system/docs/logos.html): each is a logo, and the color that goes with it.

```html
<html lang="en" data-accent="cirrus">
```

For a color of your own, set four variables. Your stylesheet always wins over Brume, without `!important`:

```css
:root {
  --accent: light-dark(#0b6b4f, #137a5b);
  --on-accent: #ffffff;
  --link: light-dark(#0a6148, #6fd6b4);
  --selection: light-dark(#d3f1e6, #0c3a2c);
}
```

[Theming](https://brumeforge.github.io/design-system/docs/theming.html) gives the contrasts to keep.

**Never edit the copied folder**: an update replaces it whole. To find an edit made by mistake, run `sha256sum -c SHA256SUMS` in it.

## Work with an AI agent

Add this to the `AGENTS.md` or the `CLAUDE.md` of your project. The agent then reads the rules of the version that you have, even offline.

```md
The interface uses Brume. Read static/brume/AGENTS.md before writing HTML,
then the page of each component you use. Never edit static/brume/.
```

The documentation also comes as [`llms.txt`](https://brumeforge.github.io/design-system/llms.txt). See [AI agents](https://brumeforge.github.io/design-system/docs/ai-agents.html).

## Check your HTML

```sh
python3 static/brume/check.py pages/
```

It lists the classes and the icons that Brume does not have, and what departs from the contract of the components or from their rules. It needs Python, and nothing else. See [Check your HTML](https://brumeforge.github.io/design-system/docs/check-html.html).

## Browser support

| Chrome, Edge | Firefox | Safari |
|---|---|---|
| 123 | 125 | 17.5 |

These are the first versions with the features that Brume needs. The tests run in the latest Chromium, Firefox and WebKit. [More about browsers](https://brumeforge.github.io/design-system/docs/browser-support.html).

## Status

Brume is in version 0: a new minor version may ask you to change some HTML. The [changelog](CHANGELOG.md) then shows it before and after. Screen readers are [not tested yet](https://brumeforge.github.io/design-system/docs/accessibility.html).

It draws working screens: lists, forms, settings, dashboards. It has no components for React or Vue.

## What is in this repository

| Folder | Content |
|---|---|
| [`brume/`](brume) | The kit: the only folder that an app needs |
| [`templates/`](templates) | Whole screens to copy |
| [`mails/`](mails) | Emails to copy, in one folder per logo |
| [`logos/`](logos) | The twelve clouds, and their icons for the browser tab and the home screen |
| [`docs/`](docs) | The source of the documentation, in Markdown |
| [`tests/`](tests) | Playwright tests, run on the examples of the documentation |

## Contributing

Issues and pull requests are welcome. For a new component or a change of look, open an issue first.

```sh
npm ci
npx playwright install
npm run site   # builds the documentation in _site/
npm test       # runs the tests in Chromium, Firefox and WebKit
```

[Contributing](https://brumeforge.github.io/design-system/docs/contributing.html) says what a component needs, and [`AGENTS.md`](AGENTS.md) holds the complete rules, for people as well as for agents.

## License

[MIT](LICENSE). The typefaces, [Geist](https://github.com/vercel/geist-font) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), and the [Tabler](https://tabler.io/icons) icons keep [their own licenses](brume/licenses).
