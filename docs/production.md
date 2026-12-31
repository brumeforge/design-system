# Production

Serve Brume small, and never out of date: minified files, an address that changes with each version, compression.

## Load the minified files

| File | Load it |
|---|---|
| `brume.min.css`, `brume.min.js` | On every page |
| `charts.min.js` | Only on pages with [charts](components/chart.md) |

`brume.css`, `brume.js` and `charts.js` are the same code with its comments, to read or to debug.

## Change the address with the version

The files of Brume keep their names from one version to the next. A browser that has `brume.min.css` in its cache can keep the old one after an update, with your new HTML. So the address must change when the content does.

Most frameworks do it for you: they add a fingerprint of the content to the name, such as `brume.min.2bae80995231.css`. Two things to check:

- **Every address goes through the function of your framework**: the stylesheet, the scripts, `icons.svg` in each icon, `drawings.svg` in the error pages, and the font if you [load it early](head.md#when-you-need-them). The examples of this documentation write `/static/brume/…`: copied as they are, they work, but the browser may keep an old file.
- **The addresses inside the CSS follow.** `brume.min.css` calls its fonts by a relative address.

Without such a framework, add the version, from `brume/VERSION`, to each address:

```html
<link rel="stylesheet" href="/static/brume/brume.min.css?v=0.37.0">
<script src="/static/brume/brume.min.js?v=0.37.0"></script>
<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg?v=0.37.0#search"/></svg>
```

## Set the cache

| Address | `Cache-Control` |
|---|---|
| With a fingerprint or a version | `max-age=31536000, immutable`: kept for a year, never asked again |
| Without | `no-cache`: kept, but checked at each use |

Never give a long cache to an address that does not change. Two cases are easy to miss: the fonts, which the CSS calls without a version when you add `?v=` by hand, and the [outage page](components/error-page.md), a static file that no framework writes.

## Leave out what the browser does not load

The folder also holds what serves to write pages: `AGENTS.md`, `docs/` and `check.py`. Nothing in them is secret, but nobody needs to download them. Keep them in your repository, and out of what you put online, for example in `.dockerignore`:

```text
**/brume/AGENTS.md
**/brume/check.py
**/brume/docs/
```

If your tests run in the same image, leave `check.py` and `docs/` in it: the first reads the second.

## Compress

Turn on Brotli or gzip on your server for CSS, JavaScript and SVG. The stylesheet becomes five times lighter. The fonts are already compressed.

## With Django

[WhiteNoise](https://whitenoise.readthedocs.io/en/stable/django.html#add-compression-and-caching-support) adds the fingerprints, gives these files a long cache and compresses. An address without a fingerprint is kept for one minute only. Install it with `pip install "whitenoise[brotli]"`, then:

```python
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    # …
]

STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {"BACKEND": "whitenoise.storage.CompressedManifestStaticFilesStorage"},
}
```

If another server sends your static files, take [`ManifestStaticFilesStorage`](https://docs.djangoproject.com/en/6.1/ref/contrib/staticfiles/#manifeststaticfilesstorage), from Django itself: `"django.contrib.staticfiles.storage.ManifestStaticFilesStorage"`. It adds the fingerprints; the cache and the compression are then up to that server.

In the templates, every address goes through `{% static %}`, the icons too:

```html
{% load static %}
<link rel="stylesheet" href="{% static 'brume/brume.min.css' %}">
<script src="{% static 'brume/brume.min.js' %}"></script>
<svg class="icon" aria-hidden="true"><use href="{% static 'brume/icons.svg' %}#search"/></svg>
```

The fingerprints come from `collectstatic`, and only show with `DEBUG = False`. Your tests do not run it: give them `"django.contrib.staticfiles.storage.StaticFilesStorage"`.

## Check

Ask for the stylesheet at the address that your page gives:

```sh
curl -s -o /dev/null -D - -H "Accept-Encoding: br, gzip" https://example.org/static/brume/brume.min.2bae80995231.css
```

The answer must have a `content-encoding`, and a long `cache-control`.
