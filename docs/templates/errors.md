# Error pages

What people read when the page cannot be shown.

<!-- Also called: 404 403 500 503 not found forbidden maintenance offline -->

Six pages for the same application. They follow the [error page](../components/error-page.md) component.

```template
errors/index | 404, signed in
errors/404-visitor | 404, visitor
errors/403 | 403, no access
errors/500 | 500, failure
errors/503 | 503, maintenance
errors/offline | No connection
```

## Make it yours

- 500, 503 and "No connection" are fixed files, without a script or a name: they must show while the application does not answer.
- Once copied, every path starts with `/`: an error page can show at any address.
- The first button leads somewhere useful for this person: their projects when signed in, the home page for a visitor.
