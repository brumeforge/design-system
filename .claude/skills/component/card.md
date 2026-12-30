# Card template

Copy what follows the line into `docs/composants/<name>.md`, in American English. Drop a section that would
say nothing. The site turns every `html demo` block into a live example with its code folded under it, and
the tests run on those examples: they are the reference HTML, so keep them minimal and complete.
A `html view` block shows its result without its code: a table that compares the variants, when they
combine with states. A whole screen goes in an `html page <name>` block instead, from `<body>` to `</body>`:
the site gives it a page of its own, `<name>.html`, next to the card.
In a block, write asset paths as an app would (`/static/brume/icons.svg#check`); the site adapts
them. Give each `id` and each radio `name` a value unique to the page; `site-theme` is taken by the
site's own switch. Link to another card only if it exists, otherwise name the component without a link. An
example uses delivered components only; what needs another one is described in words until then.

Every class, attribute and state that the component has is shown live at least once.

---

# Name

One sentence: what it is for. The search of the documentation shows it under the name.

<!-- Also called: what people type without knowing the name, separated by spaces -->

- **Use it** to…
- **Use something else** when…

## Example

```html demo
<button class="btn btn-primary" type="submit">Save profile</button>
```

## Variants and states

One `html demo` for each variant or state that changes the HTML, each after a sentence that says when to
use it. Hover and focus need none.

## Contract

| Class or attribute | Role |
|---|---|
| `btn` | Required. |

## Rules

| Rule | | Check |
|---|---|---|
| **XXX-01** | One sentence, in the imperative or the present, that can be checked. | test, axe or review |

## Common mistakes

The one or two errors that a reader makes most, wrong then right. Only when the rules do not make them obvious.

## Keyboard and screen readers

Keys, where the focus goes, what is announced. Only what adds to the native behavior.

## Without JavaScript, with htmx

What still works without a script. What an inserted fragment must hold.
