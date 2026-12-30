# Accessibility

Brume aims at level AA of WCAG 2.2. The HTML does most of the work, so copy it whole.

## What Brume takes care of

- **Contrast.** 4.5:1 for text, 3:1 for the outline of a field and for charts, in both themes and with every main color.
- **Keyboard.** Every control can be reached and used, with a visible focus.
- **State.** What is seen comes from what is announced: `aria-current`, `aria-invalid` and `aria-busy` draw the state.
- **Small screens.** Pages work at 320 px, and targets grow to 44 px for a finger.
- **Settings of the person.** Reduced motion and forced colors are respected.

## What stays with you

- One `<h1>` per page, and titles in order.
- A label on each field, a name on each button without text.
- An alternative text that says what an image shows, or an empty one when it only decorates.
- Errors in words, next to the field, never with a color alone.

## How it is checked

Every example of this documentation goes through axe in the light and dark themes, and through a test at 320 px, in Chromium, Firefox and WebKit. An automatic tool only finds part of the problems.

**Not checked yet:** screen readers, and the emails in real email clients.
