# Installation

Copy one folder and add two lines to your pages.

## Copy the folder

Download the latest [version](https://github.com/brumeforge/design-system/tags) and copy its `brume/` into the static files of your application.

```sh
cp -r design-system/brume my-app/static/
```

## Load it

```html
<link rel="stylesheet" href="/static/brume/brume.min.css">
<script src="/static/brume/brume.min.js"></script>
```

Both go in `<head>`, with the other [head tags](head.md). The script has no `defer`: a theme chosen earlier then applies before the first paint.

**Mind the cache.** These files keep their names from one version to the next. If their address does not change with their content, browsers keep the old ones after an update. [Production](production.md) says how to write the addresses, set the cache and compress, with Django as an example.

A page with [charts](components/chart.md) also loads `charts.min.js`, after `brume.min.js`:

```html
<script src="/static/brume/charts.min.js"></script>
```

## What is in the folder

| File | Role |
|---|---|
| `brume.min.css` | Colors, base and components |
| `brume.min.js` | Theme, forms, menus, filters, players |
| `charts.min.js` | Charts, drawn from the tables of the page |
| `brume.css`, `brume.js`, `charts.js` | The same code, readable, with its comments |
| `icons.svg`, `drawings.svg` | [Icons](icons.md) and [illustrations](illustrations.md) |
| `mist.svg`, `sky/` | The mist of the [menu on the left](components/page.md#menu-on-the-left) and of a [sky](components/sky.md) |
| `AGENTS.md`, `docs/` | A guide for [AI agents](ai-agents.md), and the page of every component |
| `fonts/`, `licenses/` | Geist and JetBrains Mono, with their licenses |
| `check.py` | A command that [checks your HTML](check-html.md) |
| `accent.py` | A command that gives the shades of [your own color](theming.md#use-a-color-of-your-own) |
| `VERSION`, `SHA256SUMS` | The version, and the checksum of each file |

## Emails

The [emails](templates/emails.md) are not in `brume/`. Take the folder of your logo in `mails/`, and only if your application writes to people.

## Never edit the copy

Override Brume from your own stylesheet instead: it always wins, without `!important`. The next update replaces the whole folder. To find an edit made by mistake:

```sh
cd static/brume && sha256sum -c SHA256SUMS
```

If your application has a security policy, read [Content Security Policy](csp.md) before the first test.
