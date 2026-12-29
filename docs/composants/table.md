# Tableau

Comparer des éléments de même nature, les trier, en choisir plusieurs pour agir.

<!-- Autres noms : grille liste datagrid -->

- **À employer** quand on cherche dans une liste ou qu'on compare ses colonnes : personnes, groupes, connexions.
- **Prendre plutôt** une [liste de lignes](rows.md) pour quelques éléments qui ont chacun leurs actions, un [état vide](empty.md) quand il n'y a rien à montrer. Les [filtres](filters.md) se placent au-dessus.

## Exemple

```html demo
<form id="people-filters" method="get"></form>
<form class="table" method="post">
  <div class="table-bar">
    <p role="status" data-one="1 personne choisie" data-other="{n} personnes choisies">93 personnes</p>
    <div class="actions">
      <button class="btn" type="submit" name="action" value="groups">Modifier les groupes</button>
      <button class="btn" type="submit" name="action" value="suspend">Suspendre</button>
    </div>
  </div>
  <table>
    <caption class="visually-hidden">Personnes</caption>
    <thead>
      <tr>
        <th scope="col" class="table-select"><label class="check"><input type="checkbox" data-select-all><span class="visually-hidden">Tout sélectionner sur cette page</span></label></th>
        <th scope="col"><a id="sort-name" href="?sort=name">Nom<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrows-sort"/></svg></a></th>
        <th scope="col">Groupes</th>
        <th scope="col" aria-sort="descending"><a id="sort-seen" href="?sort=seen">Dernière connexion<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrow-down"/></svg></a></th>
        <th scope="col">État</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td class="table-select"><label class="check"><input type="checkbox" name="person" value="camille"><span class="visually-hidden">Choisir Camille Roussel</span></label></td>
        <th scope="row"><a href="#exemple">Camille Roussel</a><small>camille@maison.example</small></th>
        <td><span class="tag">Famille</span> <span class="tag">Administration</span></td>
        <td data-label="Vue :"><time datetime="2026-12-28T09:12">Aujourd’hui, 09:12</time></td>
        <td>Active</td>
      </tr>
      <tr>
        <td class="table-select"><label class="check"><input type="checkbox" name="person" value="sacha"><span class="visually-hidden">Choisir Sacha Morel</span></label></td>
        <th scope="row"><a href="#exemple">Sacha Morel</a><small>sacha@maison.example</small></th>
        <td><span class="tag">Amis</span></td>
        <td data-label="Vue :"><time datetime="2026-12-12">12 déc. 2026</time></td>
        <td><span class="badge badge-warning">Sans second facteur</span></td>
      </tr>
      <tr>
        <td class="table-select"><label class="check"><input type="checkbox" name="person" value="anne-sophie"><span class="visually-hidden">Choisir Anne-Sophie Vandenbroucke-Delacourt</span></label></td>
        <th scope="row"><a href="#exemple">Anne-Sophie Vandenbroucke-Delacourt</a><small>anne-sophie@maison.example</small></th>
        <td><span class="tag">Famille</span> <span class="tag">Médias</span></td>
        <td data-label="Vue :"><time datetime="2026-12-10">10 déc. 2026</time></td>
        <td>Active</td>
      </tr>
      <tr>
        <td class="table-select"><label class="check"><input type="checkbox" name="person" value="jeanne"><span class="visually-hidden">Choisir Jeanne Petit</span></label></td>
        <th scope="row"><a href="#exemple">Jeanne Petit</a><small>jeanne@maison.example</small></th>
        <td><span class="tag">Amis</span></td>
        <td data-label="Vue :">Jamais</td>
        <td><span class="badge badge-info">Invitée</span></td>
      </tr>
    </tbody>
  </table>
  <nav class="table-pages" aria-label="Pages">
    <p>1 à 20 sur 93</p>
    <select class="input" id="people-size" name="size" form="people-filters" data-submit aria-label="Lignes par page">
      <option value="20">20 par page</option>
      <option value="50">50 par page</option>
      <option value="100">100 par page</option>
    </select>
    <div class="pages">
      <button type="button" id="page-previous" aria-disabled="true" aria-label="Page précédente"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
      <a id="page-1" href="?page=1" aria-current="page" aria-label="Page 1">1</a>
      <a id="page-2" href="?page=2" aria-label="Page 2">2</a>
      <a id="page-3" href="?page=3" aria-label="Page 3">3</a>
      <a id="page-4" href="?page=4" aria-label="Page 4">4</a>
      <a id="page-5" href="?page=5" aria-label="Page 5">5</a>
      <a id="page-next" href="?page=2" rel="next" aria-label="Page suivante"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></a>
    </div>
  </nav>
</form>
```

L'exemple ne montre que quatre des vingt lignes de la page.

## Variantes et états

**Simple.** Sans sélection ni pages, le tableau suffit, dans un `<div>`. Une colonne de nombres porte `number`, sur l'en-tête et sur chaque cellule.

```html demo
<div class="table">
  <table>
    <caption class="visually-hidden">Groupes</caption>
    <thead>
      <tr><th scope="col">Nom</th><th scope="col" class="number">Personnes</th><th scope="col">Créé</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"><a href="#exemple">Amis</a></th><td class="number" data-label="Personnes :">11</td><td data-label="Créé le"><time datetime="2025-01-12">12 janv. 2025</time></td></tr>
      <tr><th scope="row"><a href="#exemple">Médias</a></th><td class="number" data-label="Personnes :">8</td><td data-label="Créé le"><time datetime="2026-06-19">19 juin 2026</time></td></tr>
    </tbody>
  </table>
</div>
```

**Sans cadre.** `table-plain` retire le cadre et le fond de l'en-tête, et aligne le texte sur le titre de la page. Pour lire dans une fiche, surtout quand plusieurs tableaux se suivent.

```html demo
<div class="table table-plain">
  <table>
    <caption class="visually-hidden">Dernières connexions</caption>
    <thead>
      <tr><th scope="col">Application</th><th scope="col">Appareil</th><th scope="col">Date</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"><a href="#exemple">Photos</a></th><td>Ordinateur du bureau</td><td><time datetime="2026-12-28T09:12">Aujourd’hui, 09:12</time></td></tr>
      <tr><th scope="row"><a href="#exemple">Documents partagés</a></th><td>Téléphone</td><td><time datetime="2026-12-27T21:03">Hier, 21:03</time></td></tr>
    </tbody>
  </table>
</div>
```

**Groupé.** Un `<tbody>` par groupe, ouvert par une ligne qui le nomme, dit combien il contient et, si la colonne s'additionne, son sous-total. La ligne reste en haut de l'écran tant que le groupe défile. Au-dessus du tableau, `results` porte le compte, le total et le choix du regroupement.

```html demo
<form id="spending-filters" method="get"></form>
<div class="results">
  <p role="status">41 dépenses <span>Total : <strong>1 284,30 €</strong></span></p>
  <label class="results-group">Grouper par
    <select class="input" id="spending-group" name="group" form="spending-filters" data-submit>
      <option value="">Aucun</option>
      <optgroup label="Par date">
        <option value="day">Jour</option>
        <option value="week">Semaine</option>
        <option value="month" selected>Mois</option>
        <option value="quarter">Trimestre</option>
        <option value="year">Année</option>
      </optgroup>
      <optgroup label="Par critère">
        <option value="category">Catégorie</option>
        <option value="payer">Payé par</option>
      </optgroup>
    </select>
  </label>
</div>
<div class="table">
  <table>
    <caption class="visually-hidden">Dépenses par mois</caption>
    <thead>
      <tr><th scope="col">Dépense</th><th scope="col">Payé par</th><th scope="col">Date</th><th scope="col" class="number">Montant</th></tr>
    </thead>
    <tbody>
      <tr class="table-group"><th scope="rowgroup" colspan="3">Décembre 2026 <span>2 dépenses</span></th><td class="number">71,88 €</td></tr>
      <tr><th scope="row"><a href="#exemple">Épicerie Lenoir</a><small>Courses</small></th><td>Théo</td><td><time datetime="2026-12-26">26 déc. 2026</time></td><td class="number">29,64 €</td></tr>
      <tr><th scope="row"><a href="#exemple">Supermarché des Halles</a><small>Courses</small></th><td>Louis</td><td><time datetime="2026-12-26">26 déc. 2026</time></td><td class="number">42,24 €</td></tr>
    </tbody>
    <tbody>
      <tr class="table-group"><th scope="rowgroup" colspan="3">Novembre 2026 <span>39 dépenses</span></th><td class="number">1 212,42 €</td></tr>
      <tr><th scope="row"><a href="#exemple">Menuiserie Vasseur et fils</a><small>Travaux</small></th><td>Camille</td><td><time datetime="2026-11-29">29 nov. 2026</time></td><td class="number">480,00 €</td></tr>
    </tbody>
  </table>
</div>
```

L'exemple ne montre qu'une des 39 lignes de novembre.

**En attente.** Les lignes passent en gris et l'en-tête reste net. Quand l'attente démarre sur une page déjà affichée, le gris n'apparaît qu'après une seconde, ou aussitôt si les animations sont réduites. Le gris seul ne suffit pas : une phrase prend la place du compte, voir l'[attente](spinner.md).

```html demo
<div class="table" aria-busy="true">
  <table>
    <caption class="visually-hidden">Albums</caption>
    <thead>
      <tr><th scope="col">Nom</th><th scope="col">Ajouté</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"><a href="#exemple">Vacances</a></th><td data-label="Ajouté le"><time datetime="2026-08-24">24 août 2026</time></td></tr>
    </tbody>
  </table>
</div>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `table` | Obligatoire, autour du tableau. Sur le `<form>` qui envoie la sélection, sinon sur un `<div>`. |
| `table-plain` | Facultatif, avec `table`. Sans cadre. Jamais avec une sélection. |
| `<caption class="visually-hidden">` | Obligatoire. Nomme le tableau. |
| `<th scope="col">`, `<th scope="row">` | Obligatoires. Le second est la cellule qui nomme la ligne. |
| `avatar` | Facultatif, premier enfant de la cellule qui nomme la ligne. Voir l'[avatar](avatar.md). |
| `<small>` | Facultatif, après le nom : un second niveau de texte. |
| `data-label` | Sur une cellule qui ne se comprend pas sans son en-tête. Le texte s'affiche tel quel devant la valeur sur un écran étroit, ponctuation comprise : « Vue : », « Créé le ». |
| `number` | Colonne de nombres, alignée à droite. |
| `table-bar` | Barre du haut : le compte, puis les actions. Obligatoire avec une sélection. |
| `<tbody>` et `table-group` | Un `<tbody>` par groupe, et sa première ligne. Elle contient un `<th scope="rowgroup" colspan="…">`, avec le nombre dans un `<span>`, puis la cellule du sous-total s'il y en a un. |
| `results` | Facultatif, au-dessus du tableau : le compte dans un `role="status"`, le lien qui retire les filtres, le choix du regroupement. Avec une sélection, le compte reste dans la barre du tableau. |
| `results-group` | Le `<label>` du choix du regroupement. Sa liste porte `form` et `data-submit`, comme celle du nombre de lignes. |
| `role="status"`, `data-one`, `data-other` | Le compte au repos, puis ses deux formes quand des lignes sont choisies. `{n}` y est remplacé par le nombre. Le serveur écrit toujours le compte au repos, même s'il renvoie des lignes déjà choisies. |
| `actions` | [Groupe d'actions](actions.md). Dans la barre, il reste caché tant qu'aucune ligne n'est choisie. |
| `table-select` | Première cellule de chaque ligne, en-tête compris. Elle contient la case et son libellé, rien d'autre. |
| `table-menu` | Facultatif. Dernière cellule de chaque ligne, en-tête compris. Elle contient le bouton « ⋯ » et son [menu d'actions](menu.md). |
| `data-select-all` | Obligatoire avec une sélection, sur la case de l'en-tête. `brume.js` coche les lignes et tient le compte. |
| `aria-sort` | Sur l'en-tête de la colonne triée, et sur lui seul : `ascending` ou `descending`. |
| `table-pages` | Barre du bas : la position, le nombre de lignes par page s'il se choisit, puis les pages. |
| `<select class="input" name="size">` | Facultatif. `form` porte l'`id` du formulaire des [filtres](filters.md), pour les garder ; sans filtres, celui d'un formulaire vide, placé hors du tableau comme dans l'exemple. |
| `data-submit` | Obligatoire sur ce `<select>`. `brume.js` envoie le formulaire au changement. |
| `pages` | Flèche, numéros, flèche. Chaque numéro est un lien, avec `aria-label="Page 5"`. Un `<span>…</span>` remplace les pages sautées : 1 … 5 6 7 … 19. |
| `rel="prev"`, `rel="next"` | Obligatoires sur les flèches. Une flèche qui ne mène nulle part devient un `<button type="button" aria-disabled="true">`, avec le même `id`. |
| `aria-current="page"` | Sur le numéro de la page affichée. |
| `aria-busy="true"` | Dessine l'attente. Avec htmx, `hx-indicator` le remplace. |

L'icône du tri dit l'état présent : `arrows-sort` pour une colonne à trier, `arrow-up` ou `arrow-down` pour la colonne triée. Le lien de la colonne triée inverse l'ordre.

## Sur un écran étroit

Sous 660 px de large, mesurés sur le tableau et non sur l'écran, chaque ligne devient un bloc : le nom, puis les autres cellules à la suite. L'en-tête ne montre plus que la case et les colonnes qui se trient, et le bas que les flèches et la page en cours. Sous 480 px, le choix du nombre de lignes disparaît : la place manque. Il n'y a rien à ajouter au HTML, sauf `data-label`.

Quand une ligne est choisie, le compte reste en haut et les actions s'affichent en bas de l'écran, sous le pouce.

## Règles

| Règle | | Vérification |
|---|---|---|
| **TAB-01** | La première colonne nomme la ligne et mène à sa fiche. | relecture |
| **TAB-02** | Tri, filtres et page sont dans l'URL. Les liens de tri et de page reprennent donc les filtres en cours et le nombre de lignes. | relecture |
| **TAB-03** | « Tout sélectionner » porte sur la page affichée, et le nombre choisi est toujours visible. | test |
| **TAB-05** | Lignes de 48 px, ou de 56 px quand la cellule porte deux niveaux de texte : le nom, puis le détail en gris. | relecture |
| **TAB-06** | Changer de page, de tri ou de filtre vide la sélection. | relecture |
| **TAB-07** | Trier ou filtrer ramène à la première page, et porte sur toute la liste. | relecture |
| **TAB-08** | L'état normal s'écrit en texte simple. Seule une exception porte un [badge](badge.md). | relecture |
| **TAB-09** | Une cellule sans valeur dit un mot : « Jamais », « Aucun ». | relecture |
| **TAB-10** | Cinq colonnes au plus, case et menu non compris. Le reste est dans la fiche. | relecture |
| **TAB-11** | Deux actions au plus dans la barre. Sur un téléphone, elles restent en bas de l'écran et ne doivent pas le remplir. | relecture |
| **TAB-12** | Sept places au plus entre les flèches : la première page, la dernière, celle en cours et ses voisines, les sauts. Au-delà de sept pages, toujours sept places, pour que les flèches ne bougent pas. | relecture |
| **TAB-13** | Une seule page : pas de barre du bas. | relecture |
| **TAB-14** | Lignes par page : trois choix, 20, 50 et 100, 20 par défaut. Le changer ramène à la première page. Ne le proposer que si la liste dépasse 20 lignes. | relecture |
| **TAB-15** | Avec cadre pour la liste qui occupe l'écran, sans cadre pour lire dans une fiche. | relecture |
| **TAB-16** | Le nombre et le sous-total d'un groupe portent sur tout le groupe, même s'il continue sur une autre page. Son titre y est alors répété, suivi de « (suite) ». | relecture |
| **TAB-17** | Regrouper trie d'abord par groupe, puis selon le tri choisi. Le choix est dans l'URL et ramène à la première page. | relecture |
| **TAB-18** | Le premier choix est « Aucun ». Les dates viennent ensuite, de la plus courte à la plus longue, puis les critères. | relecture |
| **TAB-19** | Choisir une ligne ne déplace rien : elle reste sous le doigt. | test |

## Clavier et lecteurs d'écran

Tab passe par les cases et les liens. Espace coche, Entrée ne fait rien sur une case. Le compte et les actions restent à l'écran tant que des lignes sont choisies, sans couvrir l'élément qui a le focus. Sur un écran étroit, les actions s'affichent sous les lignes, mais Tab les atteint avant. Le compte est annoncé à chaque changement. `aria-sort` annonce la colonne triée et son sens.

## Sans JavaScript, avec htmx

Sans script, le tri et les pages sont des liens, les cases et les actions marchent. « Tout sélectionner » et le nombre de lignes par page sont cachés, et le compte ne change pas. Le serveur vérifie toujours la liste reçue : elle peut être vide.

Entrée sur une case envoie alors la première action : une action gênante passe toujours par une confirmation.

Avec htmx, remplacer tout l'élément `table`, jamais les lignes seules : le compte serait faux. Garder les `id` des liens de tri et de page, sinon le focus est perdu. Pour montrer l'attente, viser l'élément `table` avec `hx-indicator`, et poser `data-busy` sur le compte. Le compte et l'échec sont dans la partie visée par `hx-target` : voir l'[attente](spinner.md#sans-javascript-avec-htmx). L'assemblage complet, avec les filtres et l'état vide, est dans la fiche des [filtres](filters.md#sans-javascript-avec-htmx).
