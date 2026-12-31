# Email overview

Write to someone from the application, in the color of its logo.

<!-- Also called: e-mail mail courriel newsletter notification transactional template -->

- **Use them** when the person is not in front of the screen, or to prove that an address is theirs.
- **Use something else** if they are in the application ([message](../components/message.md)), or if there is nothing to do ([badge](../components/badge.md) in a list).

There are four models: a [sign-in code](email-code.md), an [invitation](email-invitation.md), an [alert](email-alert.md) and a [summary](email-summary.md). The sky of the logo carries the name and the title, and the mist closes it. The application is recognized before a word is read, even [without the images](#without-the-images).

## Copy one

1. Download the latest [version](https://github.com/brumeforge/design-system/tags) and take the folder of the cloud of your application in `mails/`: `mails/cirrus/` for the cirrus. Its colors are already the right ones.
2. Serve `cloud.png` and `mist.png` from a public address, in `https`, and put it in place of `https://example.org/static/mail/`.
3. Copy the closest model into the templates of your application. Write your own words, the name of your application in place of Harbor, and the language in `<html lang>`.
4. Send the HTML and the plain text together, as `multipart/alternative`.

There is one folder for each [logo](../logos.md). The sky is the [main color](../theming.md) of the application, a little darker than the logo when white would be hard to read on it.

## Without the images

Many readers block the images of an unknown sender. The same email then shows three bands of color in place of the mist, and the name of the application where the cloud was. Some readers also draw a thin frame around the missing mist. There is nothing to do.

An application without a public address sends the same models without their images: remove the two `<img>` tags, `cloud.png` and `mist.png`, and leave the rest as it is.

## Contract

| Part | Role |
|---|---|
| `<title>` | The subject of the email. It says what it is about without opening it. |
| `Preview` | The sentence shown after the subject in the list of messages. It completes the subject and does not repeat it. |
| `Sky` | The cloud, the name of the application, the title. |
| `Mist` | The mist, over the three bands that replace it when it is missing. Keep the comments around the image: they hide it from the old Outlook. |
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
| Bands instead of the mist, and no cloud | The reader blocks the images, or cannot reach them: `cloud.png` and `mist.png` need an address that anyone can open, without signing in |
| A block stays dark on dark in the dark theme | Its lines are missing in the `<style>` of the head |
| The colors do not follow `data-accent` | An email reads no stylesheet: take the folder of the right cloud |

## Keyboard and screen readers

The tables that only place things have `role="presentation"`: they are not announced. Those that hold data keep the headers of their rows. The cloud and the mist are decorative, with an empty `alt`.
