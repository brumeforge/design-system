# Check your HTML

A command finds the classes that Brume does not have, and the HTML that breaks a rule of a component.

It is in the folder that you copied, so it always knows your version of Brume. It needs Python 3 and nothing else, whatever the language of your application.

```sh
python3 static/brume/check.py pages/
```

```text
pages/orders.html:42  BTN-06  A button without visible text has an `aria-label` that names the action and its object.
pages/orders.html:57  class  unknown class "btn-blue"
pages/orders.html:63  icon  "rocket" is not in icons.svg
pages/orders.html:80  dialog  `.dialog` must be `[aria-labelledby], [aria-label]`
```

Each line gives the file, the line, a code and what is wrong. The code is the number of a rule, such as `BTN-06` on the page of the [button](components/btn.md), the name of the component whose contract is not respected, or one of `class`, `icon`, `accent` and `id`. A contract is written with CSS selectors, where `&` is the element of that line.

## What to give it

The HTML that your application sends, not its templates: a file, a folder, or the answer of a server. In a folder, it reads the `.html` files.

Not the page of a browser after its scripts ran, such as `document.documentElement.outerHTML` or `page.content()` in Playwright: the scripts of Brume change some attributes, such as the `hidden` of a [theme switch](components/theme.md), and what is right would be reported.

```sh
curl -sSf http://localhost:8000/orders | python3 static/brume/check.py -
```

The easiest way is to let your tests write the pages that they receive in a folder. A fragment for htmx works too: the rules about a whole page do not apply to it.

## In the tests of a Django application

A middleware of the tests checks every page that they ask for: a page breaks a rule, its test fails.

```python
import runpy

from django.conf import settings

problems = runpy.run_path(str(settings.BASE_DIR / "static/brume/check.py"))["problems"]


class CheckHtml:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        if response.headers.get("Content-Type", "").startswith("text/html") and response.content:
            found = problems(response.content.decode())
            assert not found, f"{request.path}: {found}"
        return response
```

Add it first in the `MIDDLEWARE` of the settings of your tests, and only there. `problems` returns a list of lines, codes and sentences, empty when all is well.

## What it checks

- **Names.** An icon, a drawing or a main color must exist in your version. So must a class that starts like a component with variants, such as `btn-` or `badge-`. Give your own classes another first word: `invoice-page`, not `page-invoice`.
- **Links between elements.** In a whole page, one with a `<body>` tag, each `id` is unique, and each `for`, `popovertarget` or `aria-describedby` finds its element.
- **Contracts.** What a component requires is there: the name of a dialog, the caption of a table, a single variant at a time.
- **Rules.** Those that the HTML is enough to judge. On the page of a component, their "Check" column says `check.py`.

What is inside an element with `aria-hidden="true"` is a picture of a component: it is not checked as one. Its links do not have to find their element, but its classes, icons, drawings and main colors must exist, and its `id`s be unique. An attribute that Alpine writes later, such as `:aria-current`, never makes a problem.

The other rules need a person: the words of a button, the choice of a component. For contrast and names in general, use [axe](https://github.com/dequelabs/axe-core).

## Ignore a problem

A comment before an element ignores one or more codes in it, and gives the reason. Without a reason, the comment is a problem too.

```html
<!-- brume-ignore BTN-01: both ways to pay have the same weight -->
<div class="actions">…</div>

<!-- brume-ignore LIE-05, menu: the old menu, until March -->
<nav>…</nav>
```

## Templates

With `--templates`, it reads the templates themselves, from Django, Jinja, Twig, ERB, PHP or Blade. The line is then the one to correct.

```sh
python3 static/brume/check.py --templates templates/
```

It only checks the names written in full: `btn-{{ kind }}` is left alone, and no contract and no rule is checked. In a folder, it reads the files in `.html`, in `.html.` and something, such as `.html.erb` or `.html.twig`, and in `.php`.

## In continuous integration

| Exit code | Meaning |
|---|---|
| 0 | Nothing to correct |
| 1 | At least one problem |
| 2 | Nothing to read: a path that does not exist, a folder without HTML, an empty answer |
