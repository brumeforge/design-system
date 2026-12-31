# Theming

The main color of an application is the one of its logo. Set it once, on the page.

```html
<html lang="en" data-accent="cirrus">
```

The menu, buttons, links, the selection and charts of one series follow. Without the attribute, the page is blue, like the cumulus.

<!-- accents -->

An email cannot read this attribute: its colors are written in the file. Take the [email](templates/emails.md) of the same cloud.

## Keep the meaning of other colors

Red, amber and green say that something failed, needs care or went well. They never change with the main color, even when it is close to them.

## Use a color of your own

A command gives all the colors that Brume needs, from the one of your logo. It is in the folder that you copied, and needs Python 3 and nothing else.

```sh
python3 static/brume/accent.py 0b6b4f
```

```css
:root {
  --accent: light-dark(#0b6b4f, #308467);
  --on-accent: #ffffff;
  --link: light-dark(#03674c, #6dbe9e);
  --selection: light-dark(#d7ece2, #0c3326);
}
```

Put them in your own stylesheet, loaded after Brume, and leave `data-accent` out. Every text stays readable, in both themes: white on `--accent`, and `--link` on the grounds and on `--selection`. The shades follow the same rule as the ones of the logos above.

White text cannot be read on a light color, such as a yellow. The command then darkens it just enough, keeps its hue, and says so.

To choose the values by hand, set the four roles together, with a value for each theme. Text needs a contrast of at least 4.5:1: `--on-accent` on `--accent`, and `--link` on the three grounds and on `--selection`.

## A color for each installation

When the color is a setting, the application writes the stylesheet itself. Serve it at an address of its own, as `text/css`: a [strict policy](csp.md) refuses a `<style>` in the page.

```html
<link rel="stylesheet" href="/static/brume/brume.min.css">
<link rel="stylesheet" href="/accent.css?v=0b6b4f">
```

With the color in the address, the browser can [keep the file](production.md#set-the-cache) for a year. An application that does not run Python writes the file when it starts or when it is deployed:

```sh
python3 static/brume/accent.py 0b6b4f > static/accent.css
```

In Python, call the functions of the same file:

```python
from runpy import run_path

accent = run_path("static/brume/accent.py")

accent["css"]("#0b6b4f")  # the text of the stylesheet
accent["roles"]("#0b6b4f")["accent"]  # its light shade and its dark one, for an email
```

A text that is not a color raises a `ValueError`: check the setting when the application starts, not at each page.

## Change something else

Your stylesheet always comes after Brume, without `!important`, because Brume lives in cascade layers. Change a [token](colors.md) rather than a component: the next version may move its parts.
