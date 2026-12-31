# AI agents

Let a language model write pages with Brume, from the rules of the version that you have.

## In your project

The folder that you copy holds a guide for agents, and the page of every component:

| File | Role |
|---|---|
| `static/brume/AGENTS.md` | The rules, and which component for which need |
| `static/brume/docs/btn.md` | One page for each component: HTML, contract, rules |
| `static/brume/docs/btn-variants.md` | The variants of a component that has many. Its page says what they are, so that an agent opens this file only when it needs one |

Point the instructions of your project, `AGENTS.md` or `CLAUDE.md`, to it:

```md
The interface uses Brume. Read static/brume/AGENTS.md before writing HTML,
then the page of each component you use. Never edit static/brume/.
```

The agent then reads the rules of your version, even offline.

## On this site

| Address | Content |
|---|---|
| [`llms.txt`](https://brumeforge.github.io/design-system/llms.txt) | Every page, with one line each |
| [`llms-full.txt`](https://brumeforge.github.io/design-system/llms-full.txt) | The whole documentation in one file. It is long: prefer the pages one by one |
| `<page>.md` | Any page in Markdown: replace `.html` with `.md` in its address |

**Copy page**, at the top of each page, copies the same Markdown, to paste in a conversation. These files follow the site: they may describe something newer than your copy.

## Ask for a screen

Name the [template](templates/README.md) to start from, the data to show and what comes first:

```text
Write the page that lists our backups, with Brume.
Start from the Dashboard template and keep its left menu.
Columns: name, last run, size, state. Failed ones first.
```

Then check the page as you would check your own: with the keyboard, at 320 px wide, in both themes. See [Accessibility](accessibility.md).
