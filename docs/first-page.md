# Your first page

A complete page: a header with its menu, a title, a form.

```html
<!DOCTYPE html>
<html lang="en" data-accent="cirrus">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Profile | Harbor</title>
  <link rel="stylesheet" href="/static/brume/brume.min.css">
  <script src="/static/brume/brume.min.js"></script>
</head>
<body class="page-top">
  <a class="skip-link" href="#content">Skip to content</a>
  <header class="page-header">
    <a class="brand" href="/"><img src="/static/logo.svg" width="26" height="26" alt="">Harbor</a>
    <button class="btn" type="button" popovertarget="menu">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#menu-2"/></svg>
      Menu
    </button>
    <div class="page-menu" id="menu" popover>
      <nav class="nav" aria-label="Main">
        <ul>
          <li><a href="/profile" aria-current="page">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#user"/></svg>
            Profile
          </a></li>
          <li><a href="/devices">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#key"/></svg>
            Devices
          </a></li>
        </ul>
      </nav>
    </div>
  </header>
  <main id="content">
    <h1>Profile</h1>
    <form class="form" method="post" novalidate>
      <div class="field">
        <label for="name">Display name</label>
        <input class="input" id="name" name="name" autocomplete="name">
      </div>
      <div class="actions">
        <button class="btn btn-primary" type="submit">Save profile</button>
      </div>
    </form>
  </main>
</body>
</html>
```

## What each part does

- `data-accent` gives the page the [main color](theming.md) of your logo.
- `page-top` puts the menu in a bar. `page-side` puts it on the left, for longer menus. See [Page layout](components/page.md).
- `skip-link` lets a keyboard jump over the menu.
- `form`, `field` and `actions` place the fields and the buttons. You never write a margin.

## Then

Before the page goes live, complete its `<head>`: [Head tags](head.md) gives the description, the icons and the card of a shared link.

Browse the [components](components/README.md): each page gives the HTML to copy.
