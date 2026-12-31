"""Draws the forms of Django with the HTML of Brume."""

from django.forms.boundfield import BoundField
from django.forms.renderers import DjangoTemplates

# Their drawing is not the one of a text field.
WITHOUT_INPUT_CLASS = {"checkbox", "file", "hidden", "radio", "range"}


class BrumeBoundField(BoundField):
    def build_widget_attrs(self, attrs, widget=None):
        widget = widget or self.field.widget
        attrs = super().build_widget_attrs(attrs, widget)
        input_type = getattr(widget, "input_type", None)
        if input_type not in WITHOUT_INPUT_CLASS:
            attrs["class"] = f"input {widget.attrs.get('class', '')}".strip()
        if input_type == "password":
            attrs |= {"autocapitalize": "none", "spellcheck": "false"}
        # It would cut a pasted text without a word. The form still checks the length.
        attrs["maxlength"] = False
        # Once refused, the focus goes to what is wrong: the summary, or the only field.
        if self.form.errors:
            attrs["autofocus"] = self.is_alone_and_refused and not self.use_fieldset
        return attrs

    @property
    def is_alone_and_refused(self):
        return bool(self.errors) and len(self.form.visible_fields()) == 1


class BrumeRenderer(DjangoTemplates):
    form_template_name = "brume/form.html"
    field_template_name = "brume/field.html"
    bound_field_class = BrumeBoundField
