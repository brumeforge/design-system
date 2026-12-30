# Content Security Policy

Brume runs under a strict policy: it has no inline script and no inline style.

## The policy

```
default-src 'none';
script-src 'self';
style-src 'self';
font-src 'self';
img-src 'self';
connect-src 'self';
form-action 'self';
base-uri 'none'
```

Add `media-src 'self'` for [audio](components/audio.md) and [video](components/video.md), and `manifest-src 'self'` for an [application that people install](head.md#installed-application).

Add `frame-ancestors 'none'` to keep other sites from showing your pages in a frame. This one does not follow `default-src`, and only works in the header.

## Common problems

| What you see | Cause |
|---|---|
| The text is in a system font | `font-src 'self'` is missing |
| Icons are missing | `icons.svg` comes from another host. Serve it from the same origin as the page. |
| htmx requests fail | `connect-src 'self'` is missing |
| An `hx-on` attribute does nothing | It is an inline script. Listen in a file instead. |

## Emails

An [email](templates/emails.md) has inline styles, because its readers trust nothing else. This policy does not concern the emails that you send. If your application also shows one, serve it at an address of its own, with `style-src 'unsafe-inline'` there only, and put it in an `<iframe>`: the page around it then needs `frame-src 'self'`.

## With htmx and Alpine.js

htmx 4 runs under this policy as it is, its waiting styles included. Alpine.js needs its CSP build, `@alpinejs/csp`.
