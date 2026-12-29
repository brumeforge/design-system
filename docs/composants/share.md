# Répartition

Montrer comment un total se partage.

<!-- Autres noms : camembert pie donut anneau part pourcentage -->

- **À employer** pour deux à cinq parts d'un même tout : le trafic par service, les dépenses par personne.
- **Prendre plutôt** un [classement](ranking.md) quand il y a plus de parts, ou qu'elles ne font pas un tout, un [quota](quota.md) pour une place qui se remplit.

La bande est dessinée par `charts.js`, à charger comme pour un [graphique](chart.md).

## Exemple

```html demo
<table class="share">
  <caption class="visually-hidden">Trafic de chaque service</caption>
  <tbody>
    <tr data-series="1"><th scope="row">Photos</th><td data-value="1293">1 293 Go</td><td>43 %</td></tr>
    <tr data-series="2"><th scope="row">Documents</th><td data-value="768">768 Go</td><td>25 %</td></tr>
    <tr data-series="3"><th scope="row">Messagerie</th><td data-value="503">503 Go</td><td>17 %</td></tr>
    <tr data-series="4"><th scope="row">Musique</th><td data-value="266">266 Go</td><td>9 %</td></tr>
    <tr data-series="other"><th scope="row">Autres</th><td data-value="209">209 Go</td><td>7 %</td></tr>
  </tbody>
</table>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<table class="share">` | Obligatoire. |
| `<caption class="visually-hidden">` | Obligatoire. Nomme le tableau. Le titre visible et le total sont au-dessus. |
| `data-series` | Obligatoire, sur chaque ligne : `1` à `4`, ou `other`. La même valeur que dans les [graphiques](chart.md) voisins. |
| `data-value` | Obligatoire, sur la case du montant : le nombre, avec un point. |
| Troisième case | La part, en pour cent. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **REP-01** | Quatre parts nommées au plus, puis « Autres », en gris et en dernier. | relecture |
| **REP-02** | Du plus grand au plus petit, « Autres » excepté. | relecture |
| **REP-03** | Le montant et le pourcentage sont écrits : la couleur ne fait que relier. | relecture |
| **REP-04** | La bande suit l'ordre, les couleurs et les proportions du tableau. | test |

## Sans JavaScript, avec htmx

Sans script, le tableau se lit sans la bande. Une réponse remplace l'élément qui contient le tableau, et non le tableau seul : la bande est juste avant lui.
