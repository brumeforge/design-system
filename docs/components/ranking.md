# Ranking

Say what weighs the most, in order.

<!-- Also called: top leaderboard horizontal bars podium -->

- **Use it** for the first five to eight of a list: the slowest pages, the largest folders.
- **Use something else** when the parts make a whole ([share of a total](share.md)), or to sort, search or act ([table](table.md)).

The bars are drawn by `charts.js`, to load as for a [chart](chart.md).

## Example

```html demo
<table class="ranking">
  <caption class="visually-hidden">The slowest pages</caption>
  <tbody>
    <tr><th scope="row"><a href="?page=search">Search in the albums</a></th><td data-value="1840">1,840 ms</td></tr>
    <tr><th scope="row"><a href="?page=import">Import of a shared folder</a></th><td data-value="1310">1,310 ms</td></tr>
    <tr><th scope="row"><a href="?page=preview">Preview of a document</a></th><td data-value="640">640 ms</td></tr>
    <tr><th scope="row"><a href="?page=messages">List of messages</a></th><td data-value="285">285 ms</td></tr>
    <tr><th scope="row"><a href="?page=home">Home</a></th><td data-value="120">120 ms</td></tr>
  </tbody>
</table>
```

## Variants

**With a note on each row.** One more column, in gray, with its title. The titles of the two other columns are read without being seen.

```html demo
<table class="ranking">
  <caption class="visually-hidden">Expenses by category</caption>
  <thead>
    <tr>
      <th scope="col"><span class="visually-hidden">Category</span></th>
      <th scope="col"><span class="visually-hidden">Amount</span></th>
      <th scope="col" class="ranking-note">Versus 2025</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Groceries</th><td data-value="6890">€6,890</td><td class="ranking-note">+6%</td></tr>
    <tr><th scope="row">Housing and energy</th><td data-value="5460">€5,460</td><td class="ranking-note">−4%</td></tr>
    <tr><th scope="row">Leisure and vacations</th><td data-value="3120">€3,120</td><td class="ranking-note">+27%</td></tr>
    <tr><th scope="row">Transportation</th><td data-value="2480">€2,480</td><td class="ranking-note">+9%</td></tr>
  </tbody>
</table>
```

## Contract

| Class or attribute | Role |
|---|---|
| `<table class="ranking">` | Required. Alone, or after its title, in an element that takes the full width. |
| `<caption class="visually-hidden">` | Required. Names the table. The visible title is above. |
| `<th scope="row">` | Required. The name, with a link to the detail if there is one. |
| `data-value` | Required, on the cell of the amount: the number, with a point for decimals. The text is written by the application, with its unit, in ten characters at most. |
| `ranking-note` | Optional, on a third column and its title. |

The column of names takes a third of the width, and up to half so that a long name of code is not cut. When room is short, the name goes above its bar.

## Rules

| Rule | | Check |
|---|---|---|
| **CLA-01** | From the largest to the smallest. | review |
| **CLA-02** | Eight rows at most, then a [link](link.md) to the whole list. | review |
| **CLA-03** | The longest bar is the one of the first row; the others are on the same scale, which starts at zero. | test |
| **CLA-04** | A single color: the length is enough. | test |
| **CLA-05** | A negative amount has no bar. If there are several, use a bar [chart](chart.md). | test |

## Common mistakes

```html
<!-- Wrong: with a comma, the value is not a number, and no bar is right -->
<td data-value="1,840">1,840 ms</td>

<!-- Right -->
<td data-value="1840">1,840 ms</td>
```

## Without JavaScript, with htmx

Without a script, the names and the amounts are read without a bar. A response replaces the whole table.
