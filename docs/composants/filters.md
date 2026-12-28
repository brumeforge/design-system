# Filtres

Réduire une liste à ce qu'on cherche.

- **À employer** au-dessus d'un [tableau](table.md) : une recherche, puis une à trois listes déroulantes.
- **Prendre plutôt** un [choix segmenté](segmented.md) pour deux à quatre options courtes, seul critère de la liste. Sous dix éléments, ne rien mettre.

## Exemple

```html demo
<form class="filters" method="get" role="search" aria-label="Personnes">
  <label class="visually-hidden" for="filter-q">Chercher une personne</label>
  <input class="input" id="filter-q" name="q" type="search" placeholder="Nom ou adresse mail">
  <label class="visually-hidden" for="filter-group">Groupe</label>
  <select class="input" id="filter-group" name="group">
    <option value="">Groupe : tous</option>
    <option>Amis</option>
    <option>Famille</option>
  </select>
  <label class="visually-hidden" for="filter-state">État</label>
  <select class="input" id="filter-state" name="state">
    <option value="">État : tous</option>
    <option>Active</option>
    <option>Suspendue</option>
  </select>
  <button class="btn" type="submit">Filtrer</button>
</form>
```

## Variantes et états

**Filtre en cours.** Un lien vers la page sans filtre s'ajoute à la fin.

```html demo
<form class="filters" method="get" role="search" aria-label="Groupes">
  <label class="visually-hidden" for="filter-name">Chercher un groupe</label>
  <input class="input" id="filter-name" name="q" type="search" placeholder="Nom du groupe" value="méd">
  <button class="btn" type="submit">Filtrer</button>
  <a class="btn btn-quiet" href="?">Retirer les filtres</a>
</form>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<form class="filters" method="get" role="search">` | Obligatoire. Les choix passent ainsi dans l'URL (TAB-02). |
| `<input type="hidden" name="sort">` | Si la liste est triée : garde le tri quand on filtre. |
| `aria-label` | Obligatoire. Nomme ce que l'on filtre. |
| `<label class="visually-hidden">` | Obligatoire, un par champ. |
| `<option value="">` | Première option de chaque liste, avec le nom du filtre : « Groupe : tous ». |
| `<button type="submit">` | Obligatoire. Dans un `<noscript>` si la liste se met à jour sans lui. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **FIL-01** | Les filtres restent visibles, à toutes les largeurs. Aucune étiquette ne répète un choix déjà affiché. | relecture |
| **FIL-02** | « Retirer les filtres » n'apparaît que si un filtre est en cours. | relecture |
| **FIL-03** | La réponse garde les choix dans les champs. | relecture |
| **FIL-04** | La barre du tableau dit la part gardée : « 6 personnes sur 23 ». | relecture |
| **FIL-05** | Une recherche porte sur ce que son texte d'exemple annonce, sans tenir compte des accents ni des majuscules. | relecture |

## Sans JavaScript, avec htmx

Sans script, « Filtrer » envoie le formulaire.

Avec htmx, la liste peut se mettre à jour à chaque choix. Placer alors « Filtrer » dans un `<noscript>`. Trois éléments restent en place, et la réponse n'en change que le contenu : la liste, le lien qui retire les filtres, et une zone d'annonce.

```html
<form class="filters" id="people-filters" method="get" role="search" aria-label="Personnes"
      hx-get="/people" hx-trigger="submit, input delay:300ms" hx-sync="this:replace"
      hx-target="#people" hx-push-url="true">
  <!-- Les champs -->
  <noscript><button class="btn" type="submit">Filtrer</button></noscript>
  <span id="people-reset"></span>
</form>
<p class="visually-hidden" role="status" id="people-count"></p>
<div id="people"><!-- Le tableau, ou l'état vide --></div>
```

La réponse contient le tableau ou l'état vide, puis les deux autres contenus :

```html
<form class="table" method="post">…</form>
<p id="people-count" hx-swap-oob="innerHTML">6 personnes sur 23</p>
<span id="people-reset" hx-swap-oob="innerHTML"><a class="btn btn-quiet" href="/people">Retirer les filtres</a></span>
```

Le choix du nombre de lignes par page, dans le [tableau](table.md), envoie ce même formulaire grâce à son attribut `form`.

Sans filtre en cours, ou quand l'état vide propose déjà l'issue, `people-reset` revient vide.
