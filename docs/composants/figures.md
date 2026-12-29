# Chiffres clés

Dire où l'on en est, en quelques nombres, avant tout graphique.

<!-- Autres noms : kpi statistique indicateur stat tendance sparkline -->

- **À employer** en tête d’un [tableau de bord](board.md) ou d'une fiche : deux à cinq nombres, chacun avec ce qui permet de le juger.
- **Prendre plutôt** une [liste de faits](facts.md) pour décrire une chose, un [graphique](chart.md) pour montrer une évolution.

## Exemple

```html demo
<div class="figures">
  <div>
    <span>Requêtes</span>
    <strong>1 245 853</strong>
    <small><b>+12 %</b> par rapport au trimestre dernier</small>
  </div>
  <div>
    <span>En échec</span>
    <strong>3 935</strong>
    <small><b>0,32 %</b> des requêtes</small>
  </div>
  <div>
    <span>Temps de réponse</span>
    <strong>216 ms</strong>
    <small><b class="figures-bad">1 jour</b> au-dessus de l’objectif</small>
  </div>
  <div>
    <span>Personnes par jour</span>
    <strong>53</strong>
    <small>sur 93 comptes</small>
  </div>
</div>
```

## Variantes

**Avec une tendance.** Une ligne dans la place d'un mot, dessinée par `charts.js`, à charger comme pour un [graphique](chart.md). Quand la place manque, elle disparaît et le nombre reste.

```html demo
<div class="figures">
  <div>
    <span>Dépensé en décembre</span>
    <strong>1 190 €</strong>
    <span data-trend="1610 1545 1390 1322 1348 1405 2060 1985 1475 1366 1420 1190"></span>
    <small>le mois n’est pas fini</small>
  </div>
  <div>
    <span>Reste en décembre</span>
    <strong>715 €</strong>
    <span data-trend="295 360 515 583 557 500 -155 -80 430 539 485 715"></span>
    <small><b>+230 €</b> par rapport à novembre</small>
  </div>
</div>
```

**Une tendance dans un tableau.** Dans quel sens va chaque ligne.

```html demo
<div class="table">
  <table>
    <caption class="visually-hidden">Dépenses par catégorie</caption>
    <thead>
      <tr><th scope="col">Catégorie</th><th scope="col">Sur l’année</th><th scope="col" class="number">Décembre</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row">Courses</th><td data-label="Sur l’année :"><span data-trend="540 565 552 571 590 560 548 530 575 588 601 512"></span></td><td class="number" data-label="Décembre :">512 €</td></tr>
      <tr><th scope="row">Énergie</th><td data-label="Sur l’année :"><span data-trend="310 295 240 180 120 90 85 88 110 160 230 290"></span></td><td class="number" data-label="Décembre :">290 €</td></tr>
    </tbody>
  </table>
</div>
```

**Un nombre qui mène à son détail.** Un `<a>` à la place du `<div>`.

```html demo
<div class="figures">
  <a href="?state=failed"><span>Sauvegardes échouées</span><strong>2</strong><small>depuis hier</small></a>
  <a href="?state=late"><span>Sauvegardes en retard</span><strong>0</strong><small>sur 14 prévues</small></a>
</div>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<div class="figures">` | Obligatoire. Un `<div>`, ou un `<a>`, par nombre. |
| `<span>`, premier enfant | Obligatoire. Le nom du nombre. |
| `<strong>` | Obligatoire. Le nombre, avec son unité. |
| `<small>` | Obligatoire. Ce qui permet de juger : une comparaison, une part, un objectif. `<b>` pour ce qui compte. |
| `figures-bad` | Sur le `<b>` d'un nombre qui demande d'agir. |
| `data-trend` | Facultatif, sur un `<span>` vide, après le `<strong>` ou dans une case de tableau : des nombres séparés par des espaces, avec un point, du plus ancien au plus récent. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHI-01** | Un nombre ne vient jamais seul : dessous, de quoi le juger. | relecture |
| **CHI-02** | La comparaison dit avec quoi : « par rapport au trimestre dernier ». | relecture |
| **CHI-03** | Une hausse n'est ni verte ni rouge : seule une anomalie prend une couleur. | relecture |
| **CHI-04** | Ces nombres ne sont pas des onglets : ils ne changent pas ce que montre la page. | relecture |
| **CHI-05** | Une tendance accompagne un nombre écrit. Son échelle ne part pas de zéro : elle dit le sens, pas l'ampleur. | relecture |

## Sans JavaScript, avec htmx

Tout se lit sans script, sauf la tendance. Pendant une mise à jour, les nombres pâlissent au bout d'une seconde si `hx-indicator` vise ce qui les contient. `data-busy`, sur le premier `<small>`, donne la phrase d'[attente](spinner.md).
