# Contributing

Brume is developed on [GitHub](https://github.com/brumeforge/design-system). Issues and pull requests are welcome.

## Run it

```sh
npm ci
npx playwright install
npm test
```

The tests of the [Django templates](django.md) need Django: `pip install -r tests/requirements.txt`, in a virtual environment whose Python you name in `PYTHON`. Without it, they are skipped.

`npm run site` builds this documentation in `_site/`. After changing a component page, adding an icon, changing a color or updating a dependency, run `npm run build`: it refreshes the pages that travel with the kit, the icons, the fonts, the licenses and the emails.

## What a component needs

A component is three things that agree: its look in `brume.css`, its page with the HTML to copy, and its tests, which run on the examples of the page.

## Before you open a pull request

- Open an issue first for a new component or a change of look.
- Keep one subject per pull request, with its tests.
- Leave `brume/VERSION`, `brume/SHA256SUMS` and the `.min` files alone: only a release changes them.
- Add no inline style and no inline script: the tests refuse them.

`AGENTS.md` holds the complete rules, for people as well as for agents.
