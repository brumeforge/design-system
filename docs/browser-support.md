# Browser support

Brume uses what current browsers share. It needs at least:

| Browser | Version | Since |
|---|---|---|
| Chrome, Edge | 123 | March 2024 |
| Firefox | 125 | April 2024 |
| Safari | 17.5 | May 2024 |

These numbers come from the features that Brume cannot do without, `light-dark()` and `popover`. The tests run in the latest Chromium, Firefox and WebKit, not in these older versions.

## Newer features

Some details show only where the browser knows them, and nothing breaks elsewhere: panels attached to their button, an edge that fades while there is more to scroll, a calendar that starts the week on the first day of the country. Firefox knows that day from version 153 on; before, the week starts on Monday. The [reduced preview of a wide component](components/tiles.md#a-component-as-a-preview) starts at Firefox 126; before, it keeps its full size and is cut.

## Email clients

They follow other rules, and each has its own. See [what to expect in each](components/mail.md#email-clients).

## Old browsers

In a browser that is too old, the text and the forms remain, without colors.
