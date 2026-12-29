# Menu d'actions

Ranger derrière un bouton les actions peu fréquentes sur une même chose.

<!-- Autres noms : dropdown déroulant contextuel -->

- **À employer** au bout d'une ligne de tableau, ou dans une fiche dont les boutons ne tiennent plus côte à côte.
- **Prendre plutôt** un [groupe d'actions](actions.md) pour une ou deux actions, un [choix segmenté](segmented.md) ou une [liste](field.md) pour choisir une valeur, le [menu de navigation](nav.md) pour aller d'une page à l'autre.

## Exemple

L'action la plus courante garde son bouton. La dernière du menu ouvre une [fenêtre](dialog.md).

```html demo
<div class="actions">
  <button class="btn" type="button">Modifier le profil</button>
  <button class="btn" type="button" popovertarget="more">
    Autres actions
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg>
  </button>
  <div class="menu" id="more" popover>
    <ul>
      <li><button type="button" autofocus><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#mail"/></svg>Envoyer un rappel</button></li>
      <li><a href="#exemple"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>Modifier les groupes</a></li>
      <li><button type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#logout"/></svg>Fermer les sessions</button></li>
    </ul>
    <ul>
      <li><button type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#player-pause"/></svg>Suspendre le compte</button></li>
      <li><button class="menu-danger" type="button" command="show-modal" commandfor="more-delete"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#trash"/></svg>Supprimer le compte</button></li>
    </ul>
  </div>
</div>

<dialog class="dialog" id="more-delete" aria-labelledby="more-delete-title" aria-describedby="more-delete-text">
  <form method="post">
    <h2 id="more-delete-title">Supprimer le compte de Sacha Morel ?</h2>
    <p id="more-delete-text">Ses accès et ses clés seront effacés. Cette suppression est définitive.</p>
    <div class="actions">
      <button class="btn btn-quiet" type="button" command="close" commandfor="more-delete">Garder le compte</button>
      <button class="btn btn-danger" type="submit" data-busy="Suppression">Supprimer le compte</button>
    </div>
  </form>
</dialog>
```

## Variantes et états

**Dans une ligne de tableau.** Un bouton « ⋯ » occupe la dernière cellule, toujours visible. Sur un écran étroit, il passe en haut à droite du bloc.

**Action indisponible.** Elle reste dans le menu, avec sa raison dans un `<small>`, comme sur la première ligne.

```html demo
<div class="table">
  <table>
    <caption class="visually-hidden">Groupes et leurs actions</caption>
    <thead>
      <tr><th scope="col">Nom</th><th scope="col">Créé</th><th scope="col" class="table-menu"><span class="visually-hidden">Actions</span></th></tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row"><a href="#exemple">Administration</a></th>
        <td data-label="Créé le"><time datetime="2025-01-12">12 janv. 2025</time></td>
        <td class="table-menu">
          <button class="btn btn-quiet btn-icon" type="button" id="group-admin-open" popovertarget="group-admin" aria-label="Actions sur Administration"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#dots"/></svg></button>
          <div class="menu" id="group-admin" popover>
            <ul>
              <li><a href="#exemple" autofocus><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>Modifier les membres</a></li>
              <li><button type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Dupliquer le groupe</button></li>
            </ul>
            <ul>
              <li><button class="menu-danger" type="button" aria-disabled="true"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#trash"/></svg>Supprimer le groupe<small>Toujours nécessaire pour gérer cet espace</small></button></li>
            </ul>
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row"><a href="#exemple">Médias</a></th>
        <td data-label="Créé le"><time datetime="2026-06-19">19 juin 2026</time></td>
        <td class="table-menu">
          <button class="btn btn-quiet btn-icon" type="button" id="group-media-open" popovertarget="group-media" aria-label="Actions sur Médias"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#dots"/></svg></button>
          <div class="menu" id="group-media" popover>
            <ul>
              <li><a href="#exemple" autofocus><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>Modifier les membres</a></li>
              <li><button type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Dupliquer le groupe</button></li>
            </ul>
            <ul>
              <li><button class="menu-danger" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#trash"/></svg>Supprimer le groupe</button></li>
            </ul>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

## Contrat

| Classe, élément ou attribut | Rôle |
|---|---|
| `<div class="menu" id="…" popover>` | Obligatoire, juste après son bouton. L'`id` est unique dans la page. |
| `popovertarget="…"` | Obligatoire, sur le [bouton](btn.md) qui ouvre, avec l'`id` du menu. Le navigateur annonce s'il est ouvert : pas d'`aria-expanded` à écrire. |
| Bouton qui ouvre | « Autres actions » suivi de `chevron-down`, ou `btn-quiet btn-icon` avec `dots` et un `aria-label` dans une ligne. |
| `<ul>` | Obligatoire. Une liste par famille d'actions : un filet sépare deux listes. |
| `<li>` | Contient un seul `<button>`, qui agit, ou un seul `<a>`, qui mène à une page. |
| `<svg class="icon">` | Obligatoire, premier enfant de chaque action. |
| `autofocus` | Obligatoire sur la première action, et sur elle seule. Le focus y arrive à l'ouverture. |
| `menu-danger` | Action définitive : texte et icône rouges, ou gris si elle est indisponible. |
| `aria-disabled="true"` | Action indisponible, avec `type="button"` et sa raison dans un `<small>`, après le libellé. |
| `table-menu` | Dernière cellule de chaque ligne du [tableau](table.md), en-tête compris. |
| `command`, `commandfor` | Sur une action qui ouvre une [fenêtre](dialog.md). Le `<dialog>` est hors du menu, sinon il resterait caché avec lui. |

Pas de `role="menu"` : il promettrait des touches que ce menu n'a pas. Pas de `data-busy` sur une action : le menu se ferme aussitôt.

Le menu se place sous son bouton, ou au-dessus si la place manque. Sur un écran trop court pour les deux, il couvre son bouton. Dans un navigateur d'avant 2026, il s'ouvre au milieu de l'écran.

## Règles

| Règle | | Vérification |
|---|---|---|
| **MEN-01** | Deux à sept actions. Une seule action est un bouton. | relecture |
| **MEN-02** | Chaque action a une icône, différente des autres du menu, et la même partout dans l'application. | relecture |
| **MEN-03** | Libellé = verbe + objet, comme un bouton (BTN-02). | relecture |
| **MEN-04** | Dans une fiche, l'action la plus courante reste un bouton, à côté du menu. | relecture |
| **MEN-05** | Les actions gênantes ou définitives viennent en dernier, après un filet. Seule une action définitive est en rouge (`menu-danger`) : une suspension ne l'est pas. | relecture |
| **MEN-06** | Dans un tableau, les mêmes actions dans le même ordre sur toutes les lignes. Une action impossible reste, avec sa raison. | relecture |
| **MEN-07** | Agir ferme le menu. Une action indisponible le laisse ouvert. | test |
| **MEN-08** | Échap ferme, et le focus revient au bouton. | test |

## Clavier et lecteurs d'écran

Entrée ou Espace ouvre le menu, et le focus arrive sur la première action. Tab passe à la suivante ; après la dernière, le menu se ferme et le focus continue dans la page. Les flèches n'ont pas d'effet. La raison d'une action indisponible est lue avec son libellé.

Le résultat d'une action se voit dans la page ou s'annonce dans une zone `role="status"` déjà présente : le menu, lui, a disparu.

## Sans JavaScript, avec htmx

Le navigateur ouvre et ferme le menu sans script. `brume.js` le ferme en plus après une action, quand le focus en sort et quand on quitte la page. Inséré plus tard, tout marche sans réglage.

Pour agir sans script, une action est un `<button type="submit">` relié à un formulaire par `form="…"`, ou un lien. Le serveur refuse une action indisponible.

Le focus revient au bouton du menu. Si la réponse remplace ce bouton, avec tout le tableau par exemple, lui donner un `id` stable, sinon le focus est perdu.

Si la réponse retire la ligne, son bouton disparaît avec elle : mettre le focus sur le titre de la page ou de la section, avec `tabindex="-1" autofocus`.
