# Share of a total

Show how a total is divided.

<!-- Also called: pie donut ring part percentage breakdown distribution -->

- **Use it** for two to five parts of the same whole: the traffic by service, the expenses by person.
- **Use something else** when there are more parts, or when they do not make a whole ([ranking](ranking.md)), or for a place that fills up ([quota](quota.md)).

The strip is drawn by `charts.js`, to load as for a [chart](chart.md).

## Example

```html demo
<table class="share">
  <caption class="visually-hidden">Traffic of each service</caption>
  <tbody>
    <tr data-series="1"><th scope="row">Photos</th><td data-value="1293">1,293 GB</td><td>43%</td></tr>
    <tr data-series="2"><th scope="row">Documents</th><td data-value="768">768 GB</td><td>25%</td></tr>
    <tr data-series="3"><th scope="row">Mail</th><td data-value="503">503 GB</td><td>17%</td></tr>
    <tr data-series="4"><th scope="row">Music</th><td data-value="266">266 GB</td><td>9%</td></tr>
    <tr data-series="other"><th scope="row">Other</th><td data-value="209">209 GB</td><td>7%</td></tr>
  </tbody>
</table>
```

## Contract

| Class or attribute | Role |
|---|---|
| `<table class="share">` | Required. |
| `<caption class="visually-hidden">` | Required. Names the table. The visible title and the total are above. |
| `data-series` | Required, on each row: `1` to `4`, or `other`. The same value as in the [charts](chart.md) nearby. |
| `data-value` | Required, on the cell of the amount: the number, with a point for decimals. |
| Third cell | The share, in percent. |

## Rules

| Rule | | Check |
|---|---|---|
| **REP-01** | Four named parts at most, then "Other", in gray and last. | review |
| **REP-02** | From the largest to the smallest, except "Other". | review |
| **REP-03** | The amount and the percentage are written: the color only connects them to the strip. | review |
| **REP-04** | The strip follows the order, the colors and the proportions of the table. | test |

## Without JavaScript, with htmx

Without a script, the table is read without the strip. A response replaces the element that contains the table, not the table alone: the strip is just before it.
