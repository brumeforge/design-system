# Fil d'Ariane

Situer une page à partir de trois niveaux, et remonter à chacun de ceux du dessus.

<!-- Autres noms : breadcrumb breadcrumbs chemin hiérarchie -->

- **À employer** en première ligne du contenu, au-dessus du titre, à partir de deux niveaux sous une entrée du [menu](nav.md) : la sauvegarde d'un dossier, lui-même dans la liste des dossiers.
- **Prendre plutôt** un [lien de retour](back.md) un seul niveau sous le menu, des [étapes](steps.md) pour une tâche en plusieurs écrans. Sur une page du menu, ne rien mettre.

## Exemple

La page a pour titre « Sauvegarde du 28 décembre 2026 ». Le fil s'arrête à son parent, et le titre, juste dessous, termine le chemin.

```html demo
<nav class="breadcrumb" aria-label="Fil d’Ariane">
  <ol>
    <li><a href="#exemple">Sauvegardes</a></li>
    <li><a href="#exemple">Photos de famille</a></li>
  </ol>
</nav>
```

Sur un téléphone, seul le parent reste, avec la flèche du lien de retour. Le premier niveau est dans le menu, et les autres se remontent un par un.

## Noms très longs

Un nom passe à la ligne en entier, sans « … ». Le chevron commence alors la ligne.

```html demo
<nav class="breadcrumb" aria-label="Fil d’Ariane, noms longs">
  <ol>
    <li><a href="#noms-très-longs">Sauvegardes</a></li>
    <li><a href="#noms-très-longs">Numérisation des diapositives et des films de Marie-Thérèse et Jean-Baptiste Vasseur-Delacroix</a></li>
    <li><a href="#noms-très-longs">Documents de la maison</a></li>
    <li><a href="#noms-très-longs">28 décembre 2026</a></li>
  </ol>
</nav>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<nav class="breadcrumb" aria-label="Fil d’Ariane">` | Obligatoire, juste avant le `<h1>`. Le nom le distingue du menu. |
| `<ol>`, `<li>` | Obligatoires. Un niveau par `<li>`, du plus général au parent. |
| `<a href>` | Obligatoire, seul enfant du `<li>`. L'adresse d'une liste garde ses filtres et sa page si l'application les connaît. |

Les chevrons et la flèche du téléphone viennent du CSS : ni icône ni séparateur à écrire.

## Règles

| Règle | | Vérification |
|---|---|---|
| **ARI-01** | Au moins deux liens. Avec un seul, prendre un lien de retour. | relecture |
| **ARI-02** | Le premier lien est l'entrée du menu, qui reste marquée. Pas d'« Accueil » : la marque y mène déjà. | relecture |
| **ARI-03** | Le dernier lien est le parent. La page en cours n'y figure pas : son titre est juste dessous. | relecture |
| **ARI-04** | Le fil suit le rangement des pages, jamais le trajet de la personne. Une page a toujours le même. | relecture |
| **ARI-05** | Chaque nom est le titre de la page où il mène, sans être raccourci. | relecture |
| **ARI-06** | Un fil ou un lien de retour, jamais les deux. Le fil ne remplace pas le menu. | relecture |

## Clavier et lecteurs d'écran

Tab passe d'un niveau à l'autre, du plus général au parent. Un lecteur d'écran annonce le nom du fil et le nombre de niveaux, pas les chevrons. Sur un téléphone, les niveaux masqués ne sont ni lus ni atteints : il annonce le parent seul.

## Sans JavaScript, avec htmx

Tout fonctionne sans script. Chaque lien charge une vraie page, comme ceux du menu.
