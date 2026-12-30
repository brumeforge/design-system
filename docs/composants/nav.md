# Menu

Aller d'un écran à l'autre de l'application, et voir où l'on est.

<!-- Autres noms : navigation sidebar -->

- **À employer** une fois par page, dans l'en-tête de la [mise en page](page.md), qui décide s'il se place en haut ou à gauche.
- **Prendre plutôt** un [choix segmenté](segmented.md) pour changer une vue dans la page, un [lien de retour](back.md) pour remonter d'une fiche à sa liste, un [fil d'Ariane](breadcrumb.md) plus bas encore.

## Exemple

Une entrée est un lien, avec son icône. `aria-current="page"` désigne la page en cours.

```html
<nav class="nav" aria-label="Principal">
  <ul>
    <li><a href="/applications" aria-current="page">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#apps"/></svg>
      Applications
    </a></li>
    <li><a href="/groupes">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>
      Groupes
    </a></li>
  </ul>
</nav>
```

Pour le voir en place : [menu en haut](page.md#menu-en-haut), [menu à gauche](page.md#menu-à-gauche).

## Variantes et états

Dans le menu à gauche, des **titres** rangent les entrées. Chaque titre nomme sa liste. Il est en encre et en gras, sans icône ; les entrées restent grises.

```html
<p id="nav-access">Accès</p>
<ul aria-labelledby="nav-access">…</ul>
```

Un **nombre** à droite dit combien d'éléments contient l'écran. Il n'annonce pas une nouveauté.

```html
<a href="/personnes">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users"/></svg>
  Personnes
  <span class="nav-count">38</span>
</a>
```

La **page en cours** porte un trait blanc dans la barre du haut, une pastille claire dans le menu à gauche et dans le menu ouvert sur téléphone. Le HTML est le même.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<nav class="nav" aria-label="Principal">` | Obligatoire, dans `page-menu`. Le nom le distingue d'une autre navigation, une pagination par exemple. |
| `<ul>`, `<li>`, `<a>` | Une liste de liens. Un lecteur d'écran annonce ainsi le nombre d'entrées. |
| `<svg class="icon">` | Obligatoire, avant le libellé. La barre du haut la masque entre 760 et 960 px, pour que cinq entrées tiennent. |
| `aria-current="page"` | Sur l'entrée de la page en cours, ou de la liste dont vient la fiche. C'est lui qui dessine la marque : aucune classe à ajouter. |
| `<p id>` et `aria-labelledby` | Titre d'un groupe. Menu à gauche seulement. |
| `nav-count` | Nombre à droite. Menu à gauche seulement. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **NAV-01** | Un seul niveau de menu, toujours visible sur grand écran. En haut : cinq entrées courtes au plus, sans titre. À gauche : huit entrées au plus, sous trois titres au maximum. Seul un site de plusieurs dizaines de pages, comme une documentation, en a deux : les [rubriques en haut, leurs pages à gauche](page.md#menu-en-haut-et-rubrique-à-gauche). | relecture |
| **NAV-03** | Une seule entrée porte `aria-current`, et l'on voit laquelle dans les deux thèmes et en contraste élevé. | test |
| **NAV-04** | Un libellé est un nom, d'un ou deux mots, le même que le titre de l'écran. | relecture |
| **NAV-05** | Les entrées gardent le même ordre sur toutes les pages. | relecture |
| **NAV-06** | Un titre ne ressemble pas à une entrée : ni la même couleur, ni la même graisse. | test |

## Clavier et lecteurs d'écran

Tab passe d'une entrée à l'autre, dans l'ordre de la page. Ce sont des liens, pas un `role="menu"` : les flèches n'y font rien.

## Sans JavaScript, avec htmx

Tout fonctionne sans script. Une entrée charge une vraie page : titre, focus et menu fermé sont alors corrects d'eux-mêmes. Ne pas remplacer seulement le contenu avec htmx.
