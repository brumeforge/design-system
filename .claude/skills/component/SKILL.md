---
name: component
description: Design, revise or add a component of Brume (button, field, table, dialog, menu, badge, message, navigation…) from the need to a tested pull request — visual proposal shown to the user first, then CSS, JavaScript if needed, documentation card and tests. Use for "/component <name>", and whenever the user wants to create, draw, document, fix or change the look, the HTML or the behaviour of a component of this design system, even when they only say "il manque un…", "le bouton devrait…" or "on passe au suivant".
argument-hint: [concevoir|ajouter|réviser] <composant…>
---

# /component — from a need to a component apps can copy

Request: `$ARGUMENTS`

Apps copy `brume/` as is and write the HTML themselves. So a component is three things that must
agree: **the look** (`brume/brume.css`), **the HTML contract** (its card in `docs/components/`),
**the proof** (tests). A person or an AI agent who reads only the card must be able to use it.

Two moments belong to the user: choosing **the look** (step 3) and **merging** (step 7). In
between, work without stopping.

| Mode | When | Path |
|---|---|---|
| `concevoir` | explore the look, build nothing yet | steps 1 to 3, then stop |
| `ajouter` | the component does not exist | all steps |
| `réviser` | it exists and changes, or lacks its card | all steps, with "Revising" below right after step 1 |

No mode: deduce it from the inventory, `docs/components/README.md`. No name: propose the next one
of the inventory, with a one-line reason, and wait.

Related components (field, checkbox, error summary) are better designed together: one proposal,
one pull request, one commit per component.

## 1. Read before drawing

- `docs/direction-artistique.md`: the decisions, the colour roles and **what the user already
  rejected**. Proposing a rejected direction again wastes their time.
- `docs/components/README.md`, then the cards of neighbouring components.
- `docs/maquettes/composants.html`: approved look and numbered rules of the components that have
  no card yet. Once a card exists, the card wins. Its class names (`.sg`, `.ms`…) are throwaway
  shorthand: take the look and the rules, never the names.
- `docs/technique.md`: constraints on JavaScript, htmx and the security policy.
- In `docs/recherche/`, only the part about this component: `pratiques-ux-detail.md` (one section
  per topic, `grep '^#'` lists them) and `pratiques-ux.md` for the decision guides.

## 2. Frame the need

Answer these for yourself, and tell the user only what is surprising:

- **Is it a new component?** Native HTML, an existing component or a combination of both often
  covers the need. A variant that changes neither the HTML nor the role is a modifier class. Say
  so rather than adding one more thing to maintain.
- **What is it for, and when should one take something else?** If you cannot write that sentence,
  the need is not clear yet: ask.
- **Which states exist?** Go through: rest, hover, active, focus, selected, disabled, invalid,
  loading, empty, very long text, text twice as long (translations), many items, 320 px wide,
  touch, dark theme, forced colours, no JavaScript. Keep those that apply.
  In an existing component, a missing or broken state is a defect: fix it when it belongs to the
  request, otherwise list it under "To fix" in the inventory and tell the user. The card never
  passes a defect off as a rule.
- **What do the keyboard and a screen reader get?** Start from the native element, otherwise from
  the matching pattern of the ARIA Authoring Practices Guide.

Brume knows no app. A need that comes from one is restated in general terms: no app name, data or
business rule in the CSS, the card, the tests, the commits or the pull request.

## 3. Propose the look, and wait

Draw in `_design/` (ignored by git): `_design/<name>.html` loads `../brume/brume.css` and a
`<name>.css` with the draft rules, which will move into `brume.css`. No inline style or script:
the test server refuses them, as strict apps do.

- Show the component **in a believable piece of screen**, then its states side by side. Alone on
  a white page, everything looks fine.
- Two variants at most, and only for a real choice of composition or behaviour, never two shades
  of the same thing. Say which one you recommend and why.
- Use realistic English text and data, including an awkward case.

Look at it before showing it:

```bash
node .claude/skills/component/scripts/shots.mjs _design/<name>.html
```

It writes three contact sheets, light, dark and forced colours, each wide and at 320 px, and
prints the paths. Read them, compare
with the approved mockups, and run the grid of `docs/recherche/effet-ia-grille.md` on them.
Correct, then look again.

Show the result as a private artifact when the session can create one, otherwise give the image
paths. Ask one question: which look, or what to change. **Continue only once the user has
approved it.** A mockup already approved in `docs/maquettes/` counts as approval as long as you
reproduce it; what it does not show still needs a yes. When nothing visible changes (a missing
card, an internal fix), skip this step and say so.

## 4. Build

Branch `feat/component-<name>` (or `fix/…`) from an up-to-date `origin/main`, in a worktree.

**Tests first.** Every card is already checked by `tests/site.spec.js`: links, strict policy,
320 px, axe in both themes. Add `tests/<name>.spec.js` only for behaviour of its own (keyboard,
focus, state, no JavaScript, a fragment inserted by htmx), run on the card's own examples. A
native control redrawn in CSS counts: the test proves that the drawing follows the state and the
focus. See each test fail: before writing the code, or, when the code already exists, by breaking
it for a moment. A test that passes either way proves nothing.

**CSS**, in `@layer brume.components` of `brume/brume.css`:
- one block per component, opened by a one-line comment that says what it is;
- simple class names: `badge`, `badge-success`; parts are reached through elements or attributes
  when that is unambiguous, otherwise `<name>-<part>`;
- state lives in HTML attributes (`aria-current`, `aria-invalid`, `:checked`, `disabled`), not in
  classes, so what is seen and what is announced cannot diverge;
- colours only through tokens, `--control-size` and `--radius` for sizes. A missing token is a
  design decision: propose it in step 3, and add it to `docs/direction-artistique.md`, the example
  page and the contrast test.

**JavaScript**, the first that suffices:
1. none: `<dialog>`, `popover`, `<details>`, form controls;
2. a few lines in `brume/brume.js`, switched on by a `data-…` attribute and listening on
   `document`, so that HTML inserted later by htmx works without setup;
3. Alpine.js, strict build, for real local state only.

Without JavaScript the content stays reachable and the action possible. A control that would do
nothing stays `hidden` until the script shows it.

**Icons**: add the Tabler name to `ICONS` in `tools/build.mjs`. A new card also needs an icon for the menu
of the site, in `CARD_ICONS` of `tools/site.mjs`; its family comes from the inventory.

**Card**: `docs/components/<name>.md`, from [card.md](card.md). `segmented.md` shows the expected
length and tone. In the inventory, link the name to the card and set the state to `Delivered`, or to
`Delivered, to fix` when a defect remains listed.
Numbered rules keep the identifiers of the mockup (`BTN-02`); a new family takes three letters,
and a retired number is never used again, because reviews and agents quote them.
What the HTML is enough to judge, in the contract or in the rules, also gets a line in `CHECKS` of
`brume/check.py` and a wrong HTML in `tests/check-html.cases.mjs`; the rule then says `check.py` under "Check".

**Version**: leave `brume/VERSION`, `brume/SHA256SUMS` and the `.min` files alone, only a release changes them. After adding
an icon, a card or changing a colour, run `npm run build`.

## 5. Check

```bash
npm test -- --project=chromium --project=firefox
node .claude/skills/component/scripts/shots.mjs _site/docs/components/<name>.html
```

One after the other: both use the same port. When other worktrees work at the same time, set a
`PORT` of your own on both commands. On a card, the sheets show the examples only.

WebKit, the engine of Safari, runs in CI. Where it cannot run locally, reproduce its failures in the
Playwright container, with the version of `package.json`:

```bash
docker run --rm --init -u $(id -u):$(id -g) -e HOME=/tmp -v "$PWD":/w -w /w \
  mcr.microsoft.com/playwright:v<version>-noble npx playwright test --project=webkit
```

A browser difference is a finding, not noise: understand it before touching the test. If the fix
has to wait, mark that one browser with `test.fail` and list the defect in the inventory.

Then, yourself, because no tool sees it:
- compare the images with what the user approved;
- go through the component with the keyboard only;
- reread the card as an agent who knows nothing: is there one obvious way to write the HTML?
- `grep` the diff for app names.

Say what was not checked, screen readers in particular.

## 6. Review and pull request

For a component with JavaScript or a composite one (table, dialog, menu), ask for one independent
review if the session has review agents (`review-bugs`, `review-quality`, `ux-ui-designer`): give
them the diff, the card and the approved image. Fix what is real, answer the rest in one line.

Commit CSS, JavaScript, card and tests together, push, and open a pull request in French: what the
component is for, the light and dark sheets of step 5, what apps must do if anything, what was not
checked. Git ignores the sheets, so `gh` uploads them: write
`![<name>, thème clair](<absolute path of the png>)` in the body file and attach each image.

```bash
gh pr create --draft --title "<title>" --body-file <file> --attach <light.png> --attach <dark.png>
gh pr view --json body --jq .body    # the images are there, and no local path is left
```

On the sheets, what opens (window, menu, panel) is closed: photograph it open. When the look changes
after that, take the images again and replace them with `gh pr edit`, which takes the same options.
Start any later edit from the published body, or the images are lost.

Wait for CI in the three browsers, and mark the pull request ready only when green.

## 7. Merge and clean up, on the user's go

Approving the look is not approving the merge. On an explicit go: fold the `fixup!` commits
(`git rebase --autosquash --keep-base origin/main`), check that the tree is unchanged, wait for CI,
then `gh pr merge <n> --rebase`. A pull request behind `main` but without conflict is merged as it
is: rebase only to solve a conflict. Then check that the tests of `main` pass, and that the card is
online once the `pages` workflow is done.

The go covers the cleaning too, once everything is merged. Stop the servers you started, leave the
worktree (`ExitWorktree`, action `keep`), then, from the main checkout:

```bash
git fetch origin
gh pr view <n> --json state,headRefOid  # MERGED, and the SHA of <branch>: everything landed
git worktree remove <worktree>
git branch -D <branch>
git push origin --delete <branch>
```

- Several pull requests from one worktree: keep it until the last one is merged.
- The other branches you created (`worktree-…`, copies, landing) go too, once
  `git cherry origin/main <branch>` shows no `+` line.
- A pull request not merged, another SHA, a `+` line, or a worktree that git refuses to remove: show what is left and ask. Never `--force`.
- `_design/` goes with the worktree: the images that matter are in the pull request.
- The artifact of the proposal goes too, once its images are in the pull request: delete it by its
  title, the user confirms each one. Keep those that cover more than this component.

Say what was deleted, then propose the next component of the inventory.

## Revising

Establish what the change costs the apps that already copied the component:

| Change | Consequence |
|---|---|
| card or tests only | nothing to do |
| look only, same HTML | nothing to do; patch at the next release |
| something added, old HTML still valid | nothing to do; minor at the next release |
| old HTML breaks or loses something | minor at the next release before 1.0, major after; an entry in `CHANGELOG.md`, under `## Unreleased`, with the HTML before and after |

Prefer the first three. When the last is justified, say it to the user in step 3, together with the
look: it is part of the choice. Show **before and after side by side**, on the same content.

A correction starts with a test that fails. A component without a card gets one in the same pull
request.
