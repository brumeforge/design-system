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

Add `media-src 'self'` for [audio](composants/audio.md) and [video](composants/video.md).

## Common problems

| What you see | Cause |
|---|---|
| The text is in a system font | `font-src 'self'` is missing |
| Icons are missing | `icons.svg` comes from another host. Serve it from the same origin as the page. |
| htmx requests fail | `connect-src 'self'` is missing |
| An `hx-on` attribute does nothing | It is an inline script. Listen in a file instead. |

## With htmx and Alpine.js

htmx 4 runs under this policy as it is, its waiting styles included. Alpine.js needs its CSP build, `@alpinejs/csp`.
