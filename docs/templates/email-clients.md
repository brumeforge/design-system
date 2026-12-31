# Email clients

What each application that reads emails shows, and what it drops.

<!-- Also called: gmail outlook apple mail yahoo orange compatibility support -->

| Client | What to expect |
|---|---|
| Apple Mail, Samsung Email | As in this documentation, dark theme included. |
| Gmail | As in this documentation, always light: it does not read our dark theme, and an instruction asks it not to recolor the email. |
| Recent Outlook, Outlook.com | As in this documentation. In a dark theme, it may change the colors. |
| Old Outlook for Windows | Square corners, and bands in place of the mist. |
| Yahoo, SFR, La Poste | As in this documentation, always light. |
| Orange | Square corners. |

This table is deduced from the data of [caniemail.com](https://www.caniemail.com/), read on December 29, 2026, **not from real sends**. Send yourself a test before the first real email.

## What the models do about it

| Limit | Answer |
|---|---|
| No client reads all of modern CSS | Tables and inline styles, no script, no variable, no `flex` |
| The Gmail apps recolor an email in a dark theme | `<meta name="color-scheme" content="light only">`, which only they read |
| The old Outlook ignores the padding of a link | `mso-padding-alt` on the cell of the button |
| The old Outlook sizes an image from its file | The image of the mist is inside a comment that hides it from it |
| A reader blocks the images | Three bands of color wait under the mist. The image lies over them in a block with `max-height: 0`: of the clients tested by caniemail.com, only the Windows ones of Microsoft ignore it |
| Outlook.com, Yahoo and Orange drop `linear-gradient` | The bands are rows of a table, each with its color |
| Orange removes `background-color` | `bgcolor` and `background` on each ground |
| Outlook 2016 does not show SVG | `cloud.png` and `mist.png` |
