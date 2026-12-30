# First steps

From a new account to an application ready to use, in three steps.

<!-- Also called: onboarding setup wizard welcome import invite -->

They follow the [first steps page](../components/setup.md) component. The sheet on the side fills as the steps go.

```template
first-steps/index | Name the space
first-steps/team | Invite the team
first-steps/import | Bring the items in
first-steps/import-check | File being checked
first-steps/import-review | Lines to review
first-steps/ready | Ready to use
first-steps/skipped | Last step skipped
first-steps/later | Left before the end
```

These files follow one path, where everything is sent. The server writes on each screen what was really done: after a skip, no invitation is shown as sent.

## Make it yours

- Keep the questions without which the application is useless. The others go to the settings.
- Each step can be skipped or left. The home page then says what is left to set up.
- The check of the file goes on when one leaves the page. The server writes its [progress](../components/progress.md), and htmx can ask for it again every few seconds.
- The [example file](../../templates/first-steps/example.csv) that people download has the columns that yours expects.
