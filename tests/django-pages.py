"""Prints pages rendered by Django with django/brume_django, as JSON, for django.spec.js."""

import json
import sys
from pathlib import Path

import django
from django.conf import settings

ROOT = Path(__file__).parent.parent
sys.path.insert(0, str(ROOT / "django"))
settings.configure(
    INSTALLED_APPS=[
        "django.contrib.admin",
        "django.contrib.auth",
        "django.contrib.contenttypes",
        "django.contrib.messages",
        "django.contrib.staticfiles",
        "brume_django",
    ],
    TEMPLATES=[{"BACKEND": "django.template.backends.django.DjangoTemplates", "APP_DIRS": True}],
    FORM_RENDERER="brume_django.forms.BrumeRenderer",
    # The test server gives the files of the site.
    STATIC_URL="/_site/",
    USE_I18N=True,
)
django.setup()

from django import forms  # noqa: E402
from django.contrib.admin.helpers import AdminForm  # noqa: E402
from django.contrib.auth.forms import AuthenticationForm, SetPasswordForm  # noqa: E402
from django.contrib.auth.models import User  # noqa: E402
from django.template import engines  # noqa: E402
from django.utils.safestring import mark_safe  # noqa: E402

PAGE = """{% load static i18n %}<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Invite someone</title>
  <link rel="stylesheet" href="{% static 'brume/brume.min.css' %}">
  <script src="{% static 'brume/brume.min.js' %}"></script>
</head>
<body>
<main>
  <h1>Invite someone</h1>
  BODY
</main>
</body>
</html>"""
FORM = """<form class="form" method="post" novalidate>
  {% include "brume/errors.html" with title="The invitation was not sent" %}
  {{ form }}
  <div class="actions"><button class="btn btn-primary" type="submit">Send the invitation</button></div>
</form>"""


def page(body, **context):
    return engines["django"].from_string(PAGE.replace("BODY", body)).render(context)


class Invitation(forms.Form):
    email = forms.EmailField(help_text="They receive a link.", max_length=200)
    zone = forms.ChoiceField(choices=[("paris", "Paris"), ("reunion", "Réunion")])
    welcome = forms.CharField(widget=forms.Textarea, required=False, label="Welcome message")
    code = forms.CharField(
        widget=forms.TextInput(
            attrs={"class": "input-code", "autocomplete": "one-time-code", "inputmode": "numeric"}
        ),
        required=False,
    )
    groups = forms.MultipleChoiceField(
        choices=[("volunteers", "Volunteers"), ("treasury", "Treasury")],
        widget=forms.CheckboxSelectMultiple,
        help_text="They see what these groups see.",
        error_messages={"required": "Choose at least one group"},
    )
    expiry = forms.ChoiceField(
        choices=[("7", "7 days"), ("30", "30 days")], widget=forms.RadioSelect, initial="7", required=False
    )
    charter = forms.BooleanField(
        label=mark_safe('I accept the <a href="/charter">charter</a>'), error_messages={"required": "Accept the charter"}
    )
    token = forms.CharField(widget=forms.HiddenInput, required=False)


class Refused(Invitation):
    def clean(self):
        raise forms.ValidationError("The space is full: <remove> someone first")


class SignIn(AuthenticationForm):
    def clean(self):
        raise self.get_invalid_login_error()


class OneField(forms.Form):
    username = forms.CharField(error_messages={"required": "Choose a username"})


class OneGroup(forms.Form):
    plan = forms.ChoiceField(
        choices=[("a", "Desk"), ("b", "Team")], widget=forms.RadioSelect, error_messages={"required": "Choose a plan"}
    )


ANSWERED = {"email": "anne@example.org", "zone": "paris", "groups": ["treasury"], "charter": "on"}
LEVELS = ["success", "warning", "danger", "info", "error", "debug"]
MESSAGES = "".join(
    f'{{% include "brume/message.html" with level="{level}" title="Title" text="{level}" only %}}\n' for level in LEVELS
)
user_admin = django.contrib.admin.ModelAdmin(User, django.contrib.admin.site)
admin_form = forms.modelform_factory(User, fields=["username", "is_staff"])({})

print(
    json.dumps(
        {
            "empty": page(FORM, form=Invitation()),
            "refused": page(FORM, form=Invitation({"email": "anne@", "zone": "paris"})),
            "refused-whole": page(FORM, form=Refused(ANSWERED)),
            "one-field": page(FORM, form=OneField({})),
            "one-group": page(FORM, form=OneGroup({})),
            "password": page(FORM, form=SetPasswordForm(User(username="anne"), {"new_password1": "abc", "new_password2": "abd"})),
            "sign-in": page(FORM, form=SignIn()),
            "sign-in-refused": page(FORM, form=SignIn(None, {"username": "anne", "password": "abc"})),
            "messages": page(MESSAGES),
            "theme": page('{% include "brume/theme.html" %}{% include "brume/theme.html" with id="theme-footer" %}'),
            "admin": engines["django"]
            .get_template("admin/includes/fieldset.html")
            .render({"fieldset": next(iter(AdminForm(admin_form, [(None, {"fields": ["username", "is_staff"]})], {}, model_admin=user_admin))), "id_suffix": "0"}),
        }
    )
)
