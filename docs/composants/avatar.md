# Avatar

Reconnaître une personne ou un groupe d'un coup d'œil, par une image ou par ses initiales.

<!-- Autres noms : photo portrait profil initiales persona -->

- **À employer** devant le nom d'une personne ou d'un groupe, là où l'on en cherche un parmi d'autres, et pour le compte dans le menu.
- **Prendre plutôt** une [image](image.md) pour une photo que l'on regarde, une [étiquette](badge.md) pour nommer un groupe dans une cellule. Pas d'avatar dans un journal : il répéterait les mêmes visages à chaque ligne.

## Exemple

Rond pour une personne, carré arrondi avec `avatar-group` pour un groupe. Les initiales sont toujours écrites ; l'image, s'il y en a une, les recouvre.

```html demo
<ul class="rows">
  <li>
    <div>
      <span class="avatar" aria-hidden="true">CR<img src="../../examples/media/portrait.svg" alt=""></span>
      <strong>Camille Roussel</strong>
      <p>Peut modifier, depuis le 3 octobre 2026</p>
    </div>
    <div class="actions">
      <button class="btn" type="button">Retirer<span class="visually-hidden"> Camille Roussel</span></button>
    </div>
  </li>
  <li>
    <div>
      <span class="avatar avatar-group" aria-hidden="true">F</span>
      <strong>Famille</strong>
      <p>Groupe de 6 personnes, peut voir</p>
    </div>
    <div class="actions">
      <button class="btn" type="button">Retirer<span class="visually-hidden"> Famille</span></button>
    </div>
  </li>
  <li>
    <div>
      <span class="avatar" aria-hidden="true">AV</span>
      <strong>Anne-Sophie Vandenbroucke-Delacourt</strong>
      <p>Peut modifier, depuis le 8 mars 2025</p>
    </div>
    <div class="actions">
      <button class="btn" type="button">Retirer<span class="visually-hidden"> Anne-Sophie Vandenbroucke-Delacourt</span></button>
    </div>
  </li>
</ul>
```

## Variantes et états

**Dans un tableau.** Avant le nom, dans la cellule qui nomme la ligne.

```html demo
<div class="table">
  <table>
    <caption class="visually-hidden">Personnes</caption>
    <thead>
      <tr><th scope="col">Nom</th><th scope="col">Dernière connexion</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"><span class="avatar" aria-hidden="true">CR<img src="../../examples/media/portrait.svg" alt=""></span><a href="#exemple">Camille Roussel</a><small>camille@maison.example</small></th><td data-label="Vue :"><time datetime="2026-12-28T09:12">Aujourd’hui, 09:12</time></td></tr>
      <tr><th scope="row"><span class="avatar" aria-hidden="true">TK<img src="../../examples/media/portrait-haut.svg" alt=""></span><a href="#exemple">Théo Kouassi</a><small>theo@maison.example</small></th><td data-label="Vue :"><time datetime="2026-12-27T21:03">Hier, 21:03</time></td></tr>
      <tr><th scope="row"><span class="avatar" aria-hidden="true">AV</span><a href="#exemple">Anne-Sophie Vandenbroucke-Delacourt</a><small>anne-sophie@maison.example</small></th><td data-label="Vue :"><time datetime="2026-12-10">10 déc. 2026</time></td></tr>
    </tbody>
  </table>
</div>
```

Dans un tableau sans cadre, il s'aligne sur le texte de la page.

```html demo
<div class="table table-plain">
  <table>
    <caption class="visually-hidden">Groupes de Camille Roussel</caption>
    <thead>
      <tr><th scope="col">Groupe</th><th scope="col" class="number">Personnes</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"><span class="avatar avatar-group" aria-hidden="true">N<img src="../../logos/cirrus.svg" alt=""></span><a href="#exemple">Nuages</a></th><td class="number" data-label="Personnes :">24</td></tr>
      <tr><th scope="row"><span class="avatar avatar-group" aria-hidden="true">ÉN</span><a href="#exemple">Équipe de nuit</a></th><td class="number" data-label="Personnes :">4</td></tr>
    </tbody>
  </table>
</div>
```

**Pour le compte.** Dans le lien `account` de la [mise en page](page.md), il est plus petit, sans rien ajouter.

```html
<a class="account" href="/compte">
  <span class="avatar" aria-hidden="true">CR</span>
  Camille Roussel
</a>
```

**Sans nom à côté.** Quand la place manque vraiment, l'avatar porte le nom entier. Il est lu, et montré au survol, mais pas sous un doigt : ce nom doit se trouver ailleurs dans la page.

```html demo
<span class="avatar" role="img" title="Sacha Morel">SM</span>
```

**Image en chargement.** Un fond uni garde la place, et le nom se lit à côté.

**Image introuvable.** Les initiales reviennent.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<span class="avatar">` | Obligatoire. Premier enfant de ce qui porte le nom : le `<div>` d'une [ligne](rows.md), la cellule `<th scope="row">` d'un [tableau](table.md), le lien `account`. |
| Texte | Obligatoire, même avec une image : une ou deux lettres. |
| `avatar-group` | S'ajoute pour un groupe. |
| `<img src="…" alt="">` | Facultatif, après les initiales. `alt` est toujours vide. |
| `aria-hidden="true"` | Obligatoire à côté du nom écrit. |
| `role="img"` et `title` | À la place d'`aria-hidden`, seulement sans nom à côté. `title` est le nom entier. |

La taille dépend de l'endroit : 24 px pour le compte, 32 px ailleurs.

## Règles

| Règle | | Vérification |
|---|---|---|
| **AVA-01** | Rond pour une personne, carré pour un groupe, dans toute l'application. | relecture |
| **AVA-02** | Initiales : la première lettre du premier et du dernier mot, en capitales, accents gardés. Un seul mot donne une seule lettre. | relecture |
| **AVA-03** | Aucune couleur tirée du nom : elle passerait pour un état. | relecture |
| **AVA-04** | Le nom est écrit à côté, et l'avatar se tait. Seul, il dit le nom entier. | test |
| **AVA-05** | Une image introuvable laisse voir les initiales. | test |
| **AVA-06** | L'image est recadrée au centre, jamais étirée. En fournir une version carrée d'au moins 96 px, pas la photo entière. | test, relecture |
| **AVA-07** | L'image vient de l'application. Un service extérieur saurait qui regarde qui. | relecture |
| **AVA-08** | Dans une liste, toutes les lignes ont un avatar, ou aucune. | relecture |

## Clavier et lecteurs d'écran

L'avatar ne reçoit pas le focus : c'est le nom qui porte le lien. Un lecteur d'écran lit « Camille Roussel », sans les initiales.

## Sans JavaScript, avec htmx

Tout s'affiche sans script, sauf une image introuvable : elle cache alors les initiales, et le nom reste à côté. `brume.js` la retire, aussi dans un fragment ajouté plus tard. Quand il n'y a pas d'image, ne pas écrire de `<img>`.
