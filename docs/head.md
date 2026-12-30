# Head tags

What goes in `<head>` before a page goes live: search engines, shared links, icons, loading and security.

## A public page

Copy it whole, then change the texts and the addresses.

```html
<!DOCTYPE html>
<html lang="en" data-accent="cirrus">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>Shared calendars | Harbor</title>
  <link rel="stylesheet" href="/static/brume/brume.min.css">
  <script src="/static/brume/brume.min.js"></script>

  <meta name="description" content="See who is free, and find a time that suits everyone. For families and small teams.">
  <link rel="canonical" href="https://harbor.example/calendars">

  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/static/logo.svg" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="/static/apple-touch-icon.png">

  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Harbor">
  <meta property="og:title" content="Shared calendars">
  <meta property="og:description" content="See who is free, and find a time that suits everyone. For families and small teams.">
  <meta property="og:url" content="https://harbor.example/calendars">
  <meta property="og:image" content="https://harbor.example/static/share/calendars.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="A week shared by three people, with one free evening.">
  <meta name="twitter:card" content="summary_large_image">
</head>
```

## A page behind a sign-in

Nobody finds it in a search engine, so it needs less.

```html
<!DOCTYPE html>
<html lang="en" data-accent="cirrus">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>Devices | Harbor</title>
  <link rel="stylesheet" href="/static/brume/brume.min.css">
  <script src="/static/brume/brume.min.js"></script>

  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/static/logo.svg" type="image/svg+xml" sizes="any">
  <link rel="apple-touch-icon" href="/static/apple-touch-icon.png">
  <link rel="manifest" href="/static/app.webmanifest">
</head>
```

The manifest is only for an application that people install. See [Installed application](#installed-application).

## What each page needs

Every page has the first six lines and the icons. The rest depends on the page:

| Page | Description, canonical | Sharing tags | `robots` |
|---|---|---|---|
| Home, product, article, documentation | Yes | Yes | Nothing to write |
| Page 2 of a public list | Yes, canonical to itself | Yes | Nothing to write |
| Sign-in | Yes | Yes, an image is optional | Nothing to write |
| Behind the sign-in | No | No | Nothing to write: the sign-in protects it |
| Opened by a private link: invitation, new password | No | No | `noindex` |
| Results of a search, filtered or sorted list | No | No | `noindex` |
| Error | No | No | Nothing to write: the 404 or 500 status is enough |
| Any page of a test server | As in production | As in production | Ask for a password. Otherwise, send the header `X-Robots-Tag: noindex` with every response |

## The first lines

| Tag | Why |
|---|---|
| `<html lang="en">` | Screen readers choose their voice from it. Add `dir="rtl"` for a language written from right to left |
| `<meta charset="utf-8">` | First, because browsers only look for it in the first 1,024 bytes |
| `<meta name="viewport">` | Without it, a phone shows the page tiny. Never add `user-scalable=no` or `maximum-scale`: they stop people from zooming |
| `<meta name="color-scheme">` | Gives the right ground before the stylesheet arrives. On a page with a [forced theme](dark-mode.md), write `dark` or `only light` |
| `brume.min.css`, then `brume.min.js` | See [Installation](installation.md). Your own stylesheet comes next, then your scripts, with `defer` |

Only these elements may go in `<head>`: `title`, `meta`, `link`, `script`, `style`, `base`, `noscript` and `template`. Any other one, such as the `<img>` of an analytics tag, closes the head. The tags after it fall into the body, where search engines ignore the canonical address.

## Title

The page first, then the name of the site: `Shared calendars | Harbor`.

- Each page has its own title. On the home page, the name comes first: `Harbor, a calendar for the whole family`.
- Google sets no length, but cuts the end on a small screen. Put the words that matter first.
- In a series of steps, say which one: `Step 2 of 3: Address | Harbor`.
- After a refused form, start with the error: `Error: Profile | Harbor`.
- When htmx changes the main content, send a `<title>` in the response: htmx puts it in the page.

## Description

One or two sentences about this page, not about the site. Search engines show it under the title when it answers better than the text of the page. Without one, they choose a passage themselves. The same description everywhere is worth no more than none.

## Canonical address

The one address to remember when several lead to the same page.

- Write it in full, with `https://`, without `?utm_source` or any other tracking parameter.
- A page usually points to itself. In a list on several pages, each one points to itself, never to the first.
- Write the same address in `og:url`.
- When a page moves for good, redirect it instead.

## Robots

A page can be found by default: `index, follow` adds nothing. Write this tag only to restrict.

```html
<meta name="robots" content="noindex">
```

| Value | Effect |
|---|---|
| `noindex` | The page stays out of the results |
| `nosnippet` | No extract, and no use in the AI answers of Google |
| `max-snippet:160` | An extract of 160 characters at most, for the AI answers of Google too |
| `max-image-preview:large` | Allows a large image, useful for articles |
| `unavailable_after: 2027-06-30` | Leaves the results after this day |

- For a PDF or an image, send the same values in the header `X-Robots-Tag`.
- Never block a `noindex` page in `robots.txt`: a robot that cannot read the page does not see the tag either.
- `noindex` hides nothing. What is confidential goes behind a sign-in.

### AI

To keep your pages out of the training of models, name the robots in `robots.txt`: `GPTBot`, `ClaudeBot`, `Google-Extended`. Bing also reads a tag, from February 2027 on:

```html
<meta name="Bingbot" content="ai-training:disallow">
```

`noai` is in no standard, and no search engine documents it.

## Shared links

Messaging apps and social networks draw a card from the `og:` tags. They do not run scripts: the tags must be in the HTML that the server sends.

| Tag | Content |
|---|---|
| `og:type` | `website`, or `article` with `article:published_time` |
| `og:site_name` | The name of the site |
| `og:title` | The title without the name of the site |
| `og:description` | The description again: Discord shows none without this tag |
| `og:url` | The canonical address |
| `og:image` | Address of the image in full, with `https://` |
| `og:image:width`, `og:image:height` | Without them, the first share on Facebook may have no image |
| `og:image:alt` | What the image shows |
| `og:locale` | The language and the country, `fr_FR`, when it is not American English |
| `twitter:card` | `summary_large_image` for a large image on X. X takes the rest from the `og:` tags |

The attribute is `property` for `og:` and `article:`, and `name` for the others.

**The image:** 1200 × 630 px, PNG or JPEG, less than 600 KB, without transparency. Keep what matters in the middle, because some apps cut a square. Not the SVG logo: X refuses it. The services keep the image for days, so a new image needs a new address.

**A private page:** the robot of the service has no account, so it reads the sign-in page. Never put a name or an amount in what an anonymous visitor receives.

**A link that works once:** the robot opens it before the person does. Show a button, and use up the link only when the form is sent.

## Icons

| File | Used by |
|---|---|
| `/favicon.ico`, with 16, 32 and 48 px | Google, which does not list SVG among its formats, and older versions of Safari |
| `logo.svg` | Chrome, Edge, Firefox, Safari 26 and later |
| `apple-touch-icon.png`, 180 px | The home screen of an iPhone or iPad. A full square: iOS rounds the corners |

Keep `sizes="48x48"` on the ICO file: with `any` or nothing, Chrome takes it instead of the SVG.

Each [logo of Brume](logos.md) has these files ready in `logos/icons/`. From another logo, make them with `rsvg-convert` and ImageMagick, where `square.svg` is the logo on a full square:

```sh
rsvg-convert -w 180 -h 180 square.svg -o apple-touch-icon.png

for size in 16 32 48; do rsvg-convert -w $size -h $size logo.svg -o icon-$size.png; done
magick icon-16.png icon-32.png icon-48.png favicon.ico
```

Start the paths with `/`: an error page shows at any address, and a relative path would break there.

## Installed application

For an application opened every day, a manifest gives its name, its icon and a window of its own. A site or a blog does not need one. On an iPhone or iPad, any site added to the home screen opens without an address bar, so each page needs a [link back](components/back.md) or a menu.

```json
{
  "id": "/",
  "name": "Harbor",
  "short_name": "Harbor",
  "start_url": "/",
  "display": "standalone",
  "theme_color": "#0a7f8c",
  "background_color": "#ffffff",
  "icons": [
    { "src": "/static/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/static/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/static/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

- The `maskable` icon fills the square, without transparency. Android cuts its edges: keep the drawing in a centered circle, 80% as wide as the image. Make it with `rsvg-convert` from the logo on a full square, and the two others from `logo.svg`. For a logo of Brume, `sed 's/ rx="14"//' logo.svg > square.svg` takes the round corners off.
- Serve the file as `application/manifest+json`, without a sign-in: browsers ask for it without cookies. If that is not possible, add `crossorigin="use-credentials"` to its link.
- Add `manifest-src 'self'` to the [security policy](csp.md).

## Structured data

It tells search engines what a page is. It can add a path or a date to a result; it does not raise the page.

| Page | Type |
|---|---|
| Home | `WebSite`, for the name shown in the results, and `Organization`, for the logo |
| Article | `BlogPosting` |
| Page with a [breadcrumb](components/breadcrumb.md) | `BreadcrumbList` |

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Three ways to share a calendar",
  "datePublished": "2027-03-14T09:00:00+01:00",
  "image": "https://harbor.example/static/share/three-ways.png",
  "author": { "@type": "Person", "name": "Camille Moreau", "url": "https://harbor.example/authors/camille" }
}
</script>
```

- It is data, not a script: a strict security policy does not block it.
- Only describe what the page shows.
- When the server writes it, replace each `<` with `\u003c`. A title that holds `</script>` would otherwise close the block.
- `FAQPage`, `HowTo` and the search box of a site (`SearchAction`) no longer change the results of Google.

## Several languages

Each version lists all the versions, itself included, with full addresses. If two pages do not name each other, the link is ignored.

```html
<link rel="alternate" hreflang="en" href="https://harbor.example/en/calendars">
<link rel="alternate" hreflang="fr" href="https://harbor.example/fr/calendars">
<link rel="alternate" hreflang="x-default" href="https://harbor.example/calendars">
```

`x-default` is for everyone else. The canonical address of each version is its own.

## When you need them

| Tag | When |
|---|---|
| `<link rel="alternate" type="application/atom+xml" title="Harbor" href="/feed.xml">` | The site has a feed |
| `<link rel="preload" href="/static/brume/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>` | The change of font shows on a slow connection. This file only, and keep `crossorigin`: without it, the font is downloaded twice |
| `<meta name="theme-color" content="#0a7f8c">` | Color the browser bar of Chrome on Android. Safari ignores it in a tab since version 26 |
| `<meta name="format-detection" content="telephone=no">` | An iPhone takes your reference numbers for phone numbers |
| `<meta name="google-site-verification" content="…">` | Prove to a search engine that the site is yours. Leave it in place; a DNS record does the same without a tag |
| `<link rel="me" href="…">` | Verify the link to your site in a Mastodon profile |

## Send as headers

These protections do nothing, or less, as tags. Send them with every page:

| Header | Value |
|---|---|
| `Content-Type` | `text/html; charset=utf-8` |
| `Content-Security-Policy` | The [policy of Brume](csp.md). In a tag, it slows down Chrome and cannot stop another site from framing the page |
| `Strict-Transport-Security` | `max-age=63072000`, once the whole site is in HTTPS. Start with a few minutes: browsers do not forget it |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin`, or `same-origin` when addresses are confidential |

## What to remove

| Tag | Why |
|---|---|
| `keywords` | Google and Bing ignore it |
| `robots` with `index, follow` | It is the default |
| `X-UA-Compatible`, `msapplication-…`, `browserconfig.xml` | For Internet Explorer and the tiles of Windows |
| `mask-icon`, `apple-touch-icon-precomposed`, ten sizes of icons | Older versions of Safari and iOS. One icon of 180 px is enough |
| `apple-mobile-web-app-capable` | Since version 26, iOS opens every site of the home screen as an application |
| `twitter:title`, `twitter:description`, `twitter:image` | X reads the `og:` tags |
| `rel="next"`, `rel="prev"` | Google no longer uses them |
| `http-equiv` with `Cache-Control`, `Pragma`, `Expires` or `X-Frame-Options` | They only work as headers |
| `<base>` | It breaks the links to a title of the page, `#title` |
| `revisit-after`, `rating`, `copyright`, `generator` | No effect on an ordinary page |

## Before going live

1. Every public page has its own title and its own description.
2. The canonical address, `og:url` and `og:image` start with `https://` and the domain of production, not the one of the test server.
3. No `noindex` is left on a public page, and the test server cannot be found.
4. An address that does not exist answers with a 404 status, not 200.
5. `/favicon.ico` answers, and the icon can be read on a light and on a dark tab.
6. A link pasted in a message shows the title, the description and the image.

| Tool | Checks |
|---|---|
| Lighthouse, in the developer tools of Chrome | Title, description, canonical address, robots, languages |
| [html-validate](https://html-validate.org/) | The HTML, on your machine: an element that does not belong in `<head>` |
| [capo.js](https://capo.rviscomi.dev/) | The order of the tags, and those that are not valid |
| [Rich Results Test](https://search.google.com/test/rich-results), [Schema.org validator](https://validator.schema.org/) | Structured data |
| [Facebook](https://developers.facebook.com/tools/debug/), [LinkedIn](https://www.linkedin.com/post-inspector/), [Discord](https://discord.com/developers/embeds) | The card of a shared link, and a fresh copy of it. X has no such tool any more: paste the link in a draft |
| [Search Console](https://search.google.com/search-console/about) | What Google has really read, once the site is online |
