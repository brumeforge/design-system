# Introduction

Brume is a design system for web applications: one stylesheet, a little JavaScript, two typefaces and a set of icons. You copy a folder into your project and write HTML.

## What you get

- **Components in plain HTML.** {{count}} of them, from the button to the dashboard. Each one is a documented piece of HTML that you write in the templates of your own language.
- **A light and a dark theme.** Pages follow the device, or the choice of the person.
- **One main color for each app**, taken from its logo.
- **Emails ready to send**, in the same color: [a code, an invitation, an alert, a summary](templates/emails.md).
- **Rules, not only looks.** Each page says when to use a component, when to take another one, and how to check the result.

## How it differs

| | |
|---|---|
| No package, no build | Nothing to install or compile. Django, Rails, Go, PHP: all serve the same files. |
| Works without JavaScript | Scripts improve what the browser already does. Without them, the page still reads and the forms still post. |
| Strict security policy | No inline script and no inline style, anywhere. |
| Yours to keep | The folder in your project is the whole system. No request leaves for another server. |

## When to choose something else

Brume draws working screens: lists, forms, settings, dashboards. It is not a kit for a brand site with its own art direction, and it has no components for React or Vue.

## Next

[Install Brume](installation.md), then write [your first page](first-page.md).
