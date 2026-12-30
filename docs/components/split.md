# Side column

Keep what goes with a screen beside it, without a page of its own.

<!-- Also called: aside two columns sidebar rail layout -->

- **Use it** on the page of one thing, or on a home page: the main part on the left, the facts, the next steps or the related items on the right.
- **Use something else** for the menu of a section ([page layout](page.md)), or for the parts of a dashboard, which weigh the same ([dashboard](board.md)).

## Example

```html demo
<div class="split">
  <section aria-labelledby="now">
    <h2 id="now">On loan now</h2>
    <div class="empty">
      <h3>Nothing is out on loan</h3>
      <p>What you lend shows here, with who has it and when it is due back.</p>
      <a class="btn btn-primary" href="#example">Lend an item</a>
    </div>
  </section>
  <section aria-labelledby="left">
    <h2 id="left">Left to set up</h2>
    <ul class="rows">
      <li><div><strong>2 invitations are waiting</strong><p>Sent today</p></div><a class="link" href="#example">View<span class="visually-hidden"> the invitations</span></a></li>
      <li><div><strong>Loans last 2 weeks</strong><p>For every item</p></div><a class="link" href="#example">Change<span class="visually-hidden"> the length of a loan</span></a></li>
    </ul>
  </section>
</div>
```

## Variants

**Narrow.** `split-rail` gives the side 264 px, and the rest to the main column: a table, a long text. Each column can hold several sections.

```html demo
<div class="split split-rail">
  <div>
    <section aria-labelledby="work">
      <h2 id="work">Work to do</h2>
      <p>Plane the boards, cut the housings, then oil them twice. The wood arrives on Monday, which leaves four days.</p>
    </section>
    <section aria-labelledby="note">
      <h2 id="note">Notes</h2>
      <p class="muted">No notes yet.</p>
    </section>
  </div>
  <div>
    <section aria-labelledby="details">
      <h2 id="details">Details</h2>
      <dl class="facts">
        <div><dt>Customer</dt><dd>Théo Kouassi</dd></div>
        <div><dt>Due</dt><dd><time datetime="2027-01-05">Tue, Jan 5</time></dd></div>
      </dl>
    </section>
  </div>
</div>
```

**In three parts.** The side stays beside both parts of the main column. On a narrow screen it comes between them: put first what must be read first.

```html demo
<div class="split">
  <section aria-labelledby="first">
    <h2 id="first">Today</h2>
    <p>Three items come back today.</p>
  </section>
  <section aria-labelledby="second">
    <h2 id="second">To review</h2>
    <p>Two people asked for more time.</p>
  </section>
  <section aria-labelledby="third">
    <h2 id="third">How a loan goes</h2>
    <p class="muted">Lend it, then take it back within two weeks.</p>
  </section>
</div>
```

## Contract

| Class or element | Role |
|---|---|
| `split` | Required. Holds two or three parts, the side second. Under 900 px, they follow each other in this order. |
| `split-rail` | Added for a narrow side of 264 px. Two parts only. |
| `<section aria-labelledby="…">` | A part, or a section of a `<div>` that holds several. It starts with an `<h2>` that names it. |

## Rules

| Rule | | Check |
|---|---|---|
| **COL-01** | What must be read or done is in the main column: on a phone, the side comes after it. | review |
| **COL-02** | The order in the HTML is the order of the keyboard and of a phone. | test |
| **COL-03** | One side column per screen, never a column in a column. | review |

## Common mistakes

- A side column with two lines in it: put them under the title, in the [`page-head`](page.md#title-of-a-screen).
- The main button of the screen in the side column: on a phone, it is at the bottom of the page.
