# Classement

Dire ce qui pèse le plus, dans l'ordre.

<!-- Autres noms : ranking top palmarès barres horizontales podium -->

- **À employer** pour les cinq à huit premiers d'une liste : les pages les plus lentes, les plus gros dossiers.
- **Prendre plutôt** une [répartition](share.md) quand les parts font un tout, un [tableau](table.md) pour trier, chercher ou agir.

Les barres sont dessinées par `charts.js`, à charger comme pour un [graphique](chart.md).

## Exemple

```html demo
<table class="ranking">
  <caption class="visually-hidden">Les pages les plus lentes</caption>
  <tbody>
    <tr><th scope="row"><a href="?page=search">Recherche dans les albums</a></th><td data-value="1840">1 840 ms</td></tr>
    <tr><th scope="row"><a href="?page=import">Import d’un dossier partagé</a></th><td data-value="1310">1 310 ms</td></tr>
    <tr><th scope="row"><a href="?page=preview">Aperçu d’un document</a></th><td data-value="640">640 ms</td></tr>
    <tr><th scope="row"><a href="?page=messages">Liste des messages</a></th><td data-value="285">285 ms</td></tr>
    <tr><th scope="row"><a href="?page=home">Accueil</a></th><td data-value="120">120 ms</td></tr>
  </tbody>
</table>
```

## Variantes

**Avec une précision par ligne.** Une colonne de plus, en gris, avec son titre. Ceux des deux autres colonnes sont lus sans être vus.

```html demo
<table class="ranking">
  <caption class="visually-hidden">Dépenses par catégorie</caption>
  <thead>
    <tr>
      <th scope="col"><span class="visually-hidden">Catégorie</span></th>
      <th scope="col"><span class="visually-hidden">Montant</span></th>
      <th scope="col" class="ranking-note">Contre 2025</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Courses</th><td data-value="6890">6 890 €</td><td class="ranking-note">+6 %</td></tr>
    <tr><th scope="row">Logement et énergie</th><td data-value="5460">5 460 €</td><td class="ranking-note">−4 %</td></tr>
    <tr><th scope="row">Loisirs et vacances</th><td data-value="3120">3 120 €</td><td class="ranking-note">+27 %</td></tr>
    <tr><th scope="row">Transports</th><td data-value="2480">2 480 €</td><td class="ranking-note">+9 %</td></tr>
  </tbody>
</table>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<table class="ranking">` | Obligatoire. Seul, ou après son titre, dans un élément qui prend toute la largeur. |
| `<caption class="visually-hidden">` | Obligatoire. Nomme le tableau. Le titre visible est au-dessus. |
| `<th scope="row">` | Obligatoire. Le nom, avec un lien vers le détail s'il existe. |
| `data-value` | Obligatoire, sur la case du montant : le nombre, avec un point. Le texte est écrit par l'application, avec son unité, en dix caractères au plus. |
| `ranking-note` | Facultatif, sur une troisième colonne et son titre. |

La colonne des noms prend un tiers de la largeur, et jusqu'à la moitié pour qu'un long nom de code ne soit pas coupé. Quand la place manque, le nom passe au-dessus de sa barre.

## Règles

| Règle | | Vérification |
|---|---|---|
| **CLA-01** | Du plus grand au plus petit. | relecture |
| **CLA-02** | Huit lignes au plus, puis un [lien](link.md) vers la liste entière. | relecture |
| **CLA-03** | La plus longue barre est celle du premier ; les autres sont à la même échelle, qui part de zéro. | test |
| **CLA-04** | Une seule couleur : la longueur suffit. | test |
| **CLA-05** | Un montant négatif n'a pas de barre. S'il y en a plusieurs, prendre un [graphique](chart.md) en barres. | test |

## Sans JavaScript, avec htmx

Sans script, les noms et les montants se lisent sans barre. Une réponse remplace le tableau entier.
