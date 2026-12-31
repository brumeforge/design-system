# JavaScript

`brume.js` has no function to call. Attributes in the HTML switch each behavior on.

## How it works

The script listens on `document`. HTML inserted later, by htmx or by your own code, works without any setup.

| Attribute or element | What it does |
|---|---|
| `data-theme-switch` | Shows the [theme switch](components/theme.md) and remembers the choice |
| `data-busy` | Shows that a [button](components/btn.md) is waiting, and ignores further clicks |
| `data-filters` | Filters a list already in the page, see [filters](components/filters.md#a-list-already-in-the-page) |
| `data-views` | Shows one view of a content at a time, see the [segmented control](components/segmented.md) |
| `data-submit` | Sends the form as soon as a control changes, for [filters](components/filters.md) |
| `data-copy` | Copies the text of an element or the value of a field, for a [code snippet](components/snippet.md) or a [value to copy](components/copy-value.md) |
| `data-download` | Saves the text of an element in a file, for [codes to keep](components/codes.md) |
| `class="notifications"` | Shows each [notification](components/notification.md) that it receives, and makes the simple ones go |
| `data-notify` | Adds a notification kept in a `<template>` |
| `data-suggest` | Suggests values while typing, for a [field](components/suggest.md) |
| `<data class="number">` | Writes a [number or an amount](components/number.md) for the language and the country of the person |
| `data-chart` | Draws a [chart](components/chart.md) from the table next to it, with `charts.js` |

## Without JavaScript

Menus, windows, disclosures and forms come from the browser and keep working. A control that would do nothing stays hidden until the script shows it.

## With htmx

Brume is tested with htmx 4. Send the same HTML as for a full page, and keep the `id` of what is replaced so that the focus stays in place. A refused form (422) replaces the form; a failure (5xx) shows a message and leaves the page alone.

## With Alpine.js

Keep it for local state that no attribute covers. Under a strict security policy, use its CSP build, `@alpinejs/csp`.
