# Transactional email

Write to someone from the application: a code, an invitation, an alert, a summary.

<!-- Also called: e-mail mail courriel newsletter notification template -->

- **Use it** when the person is not in front of the screen, or to prove that an address is theirs.
- **Use something else** if they are in the application ([message](message.md)), or if there is nothing to do ([badge](badge.md) in a list).

The sky of the logo carries the name and the title, and the mist closes it. The application is recognized before a word is read, even when the images are blocked.

## Copy one

1. Download the latest [version](https://github.com/brumeforge/design-system/tags) and take the folder of the cloud of your application in `mails/`: `mails/cirrus/` for the cirrus. Its colors are already the right ones.
2. Serve `cloud.png` and `mist.png` from a public address, in `https`, and put it in place of `https://example.org/static/mail/`.
3. Copy the closest model into the templates of your application. Write your own words, the name of your application in place of Harbor, and the language in `<html lang>`.
4. Send the HTML and the plain text together, as `multipart/alternative`.

## Sign-in code

The code is the only thing that stands out. Nothing to click: a link would teach people to follow the ones of fake messages.

```mail
cumulus/code | Email: your sign-in code | 540
```

## Invitation

The title says who invites. The address of the button is also written out, for those who cannot click.

```mail
cumulus/invitation | Email: an invitation | 600
```

## Alert

The title says what failed, the red message says why, and the sentence before the button says what happens next.

```mail
cumulus/alert | Email: the failure of a backup | 700
```

## Summary

The title gives the conclusion. What needs an action comes before the figures.

```mail
cumulus/digest | Email: the summary of the week | 900
```

## Another color

There is one folder for each [logo](../logos.md). The sky is the [main color](../theming.md) of the application, a little darker than the logo when white would be hard to read on it.

```mail
altostratus/code | Email: the same code, in the colors of the altostratus | 540
```

## Contract

| Part | Role |
|---|---|
| `<title>` | The subject of the email. It says what it is about without opening it. |
| `Preview` | The sentence shown after the subject in the list of messages. It completes the subject and does not repeat it. |
| `Sky` | The cloud, the name of the application, the title. |
| `Mist` | The mist. Keep the comments around it: they hide it from the old Outlook. |
| `Text`, `Section title`, `Code`, `Button`, `Address of the button`, `Danger message`, `Facts`, `Rows`, `Bars` | The blocks of the content. Each starts with a comment that names it, and can be copied from one model to another. |
| `Footer` | Why this email, and how to stop it. |
| `ink`, `on-ground`, `line`… | Classes of the dark theme. A block copied from another model also needs its lines in the `<style>` of the head. |

## Rules

| Rule | | Check |
|---|---|---|
| **MAI-01** | The title says what happened or what to do, with the name of the thing. | review |
| **MAI-02** | One button per email. | review |
| **MAI-03** | A plain text goes with each email, with the same information and the same links. | test |
| **MAI-04** | The footer says why the person receives this email, and leads to the setting that stops it when it is not mandatory. | review |
| **MAI-05** | An alert says what happens if nobody acts. | review |
| **MAI-06** | An email with a code has no link. | review |
| **MAI-07** | No script, no variable, no font to load, no `flex` and no `grid`. | test |
| **MAI-08** | A ground is written twice, as `bgcolor` and as `background`. Never as `background-color`, which Orange removes. | test |
| **MAI-09** | Addresses are complete, in `https`. | test |
| **MAI-10** | No image to measure who opens the email. | review |

## Common mistakes

| What you see | Cause |
|---|---|
| The cloud and the mist are missing | `cloud.png` and `mist.png` need an address that anyone can open, without signing in |
| A block stays dark on dark in the dark theme | Its lines are missing in the `<style>` of the head |
| The colors do not follow `data-accent` | An email reads no stylesheet: take the folder of the right cloud |

## Keyboard and screen readers

The tables that only place things have `role="presentation"`: they are not announced. Those that hold data keep the headers of their rows. The cloud and the mist are decorative, with an empty `alt`.

## Email clients

| Client | What to expect |
|---|---|
| Apple Mail, Samsung Email | As shown here, dark theme included. |
| Gmail | As shown here, always light: it does not read our dark theme, and an instruction asks it not to recolor the email. |
| Recent Outlook, Outlook.com | As shown here. In a dark theme, it may change the colors. |
| Old Outlook for Windows | Square corners, without the mist. |
| Yahoo, SFR, La Poste | As shown here, always light. |
| Orange | Square corners. |

This table is deduced from the data of [caniemail.com](https://www.caniemail.com/), read on December 29, 2026, **not from real sends**. Send yourself a test before the first real email.
