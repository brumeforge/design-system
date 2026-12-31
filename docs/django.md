# Django

Draw the forms, the messages and the icons of a Django project with the HTML of Brume, without writing it again.

`brume_django` is a small Django application: a form renderer and a few templates. It needs Django 5.2 or later, and nothing else.

## Install it

Take [`django/brume_django/`](../django/brume_django) from the same [version](https://github.com/brumeforge/design-system/tags) as `brume/`, and put it next to your applications. It is code of the server: never in the static files.

```sh
cp -r design-system/django/brume_django my-project/
```

```python
INSTALLED_APPS = [
    # …
    "brume_django",
]

FORM_RENDERER = "brume_django.forms.BrumeRenderer"
```

The templates read the files of Brume at `{% static 'brume/…' %}`: see [production](production.md#with-django). The administration of Django keeps its own look.

## A form

```html
<form class="form" method="post" novalidate>
  {% csrf_token %}
  {% include "brume/errors.html" with title=_("The invitation was not sent") %}
  {{ form }}
  <div class="actions">
    <button class="btn btn-primary" type="submit">{% translate "Send the invitation" %}</button>
  </div>
</form>
```

| What you write | What it draws |
|---|---|
| `{{ form }}` | The [fields](components/field.md) in a column, each with its label, hint and error. What the form refuses as a whole, such as wrong credentials, is a [message](components/message.md) above them. |
| `{{ form.email.as_field_group }}` | One field, to place it yourself: in a `fields-row`, or in a [section](components/form.md). |
| `{% include "brume/errors.html" with title=… %}` | The [error summary](components/errors.md), only when a field was refused. `title` says what did not happen. |

- A `RadioSelect` or a `CheckboxSelectMultiple` is a [group of options](components/check.md), a `BooleanField` a checkbox alone, a `PasswordInput` a [password](components/password.md) with its button.
- A field with `required=False` is marked "(optional)".
- A refused form with a single field has no summary: the focus goes to the field.
- `max_length` is still checked by the form, but is not sent to the browser, which would cut a pasted text without a word.
- The classes that you give to a widget add to `input`. For a [one-time code](components/code.md): `attrs={"class": "input-code", "autocomplete": "one-time-code", "inputmode": "numeric"}`.

If the form was refused, answer with the status 422 and start the `<title>` with "Error:". Neither can come from a template of the form.

## Icon, message and theme

```html
{% include "brume/icon.html" with name="search" %}

{% for message in messages %}
  {% include "brume/message.html" with level=message.level_tag text=message %}
{% endfor %}

{% include "brume/theme.html" %}
```

| Template | Takes |
|---|---|
| `brume/icon.html` | `name`, one of the [icons](icons.md) of Brume |
| `brume/message.html` | `level`: `success`, `warning`, `danger` or `info`, or a level of Django. `text`, and an optional `title` |
| `brume/theme.html` | `id`, only for a second [theme switch](components/theme.md) in the page |

## A field that needs something else

A [date](components/date.md), a [file](components/file.md) or a [list with suggestions](components/suggest.md) has HTML of its own. Write it from its page, in a template of an application, and name it on the field:

```python
birthday = forms.DateField(template_name="people/birthday.html")
```

The template receives `field`. Give its hint the `id` `{{ field.auto_id }}_helptext`: Django names it in `aria-describedby`. For the error, add `{% include "brume/error.html" %}`.

A widget made of several fields, such as `SplitDateTimeWidget`, is not covered: use two fields, each with its label. The groups inside a list of radio buttons or checkboxes are not drawn either.

For a [table](components/table.md), there is no template: its columns, its cells and its actions are those of your application. Copy the HTML once, and keep it in a template of yours.

## Translate it

The templates have no language: their few words are in English, in translation tags. `makemessages` finds them with those of your project, and writes them in its own catalog:

- "(optional)", "Show", "Hide" and "the password";
- "Theme", "Auto", "Follows your device", "Light" and "Dark".

The error messages come from Django, which translates them. Many only say that a value is not valid: write your own in `error_messages`, to say how to correct it.

## Update it

Replace the whole folder at the same time as `brume/`, and never edit it: the two go together.

```sh
rm -r my-project/brume_django
cp -r design-system/django/brume_django my-project/
```
