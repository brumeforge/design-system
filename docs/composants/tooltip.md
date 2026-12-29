# Infobulle

Dire le nom d'un bouton qui ne montre qu'une icône, au survol et au clavier.

<!-- Autres noms : tooltip bulle aide title popover hint -->

- **Rien à écrire** : tout [bouton](btn.md) ou lien qui ne montre qu'une icône en a une. Elle reprend son `aria-label`, déjà obligatoire pour les lecteurs d'écran.
- **Prendre plutôt** un mot à côté de l'icône quand le geste n'est pas connu de tous, une aide sous le [champ](field.md) pour une explication, un [message](message.md) pour ce qu'il faut lire.

## Exemple

Survoler la roue, ou l'atteindre avec Tab.

```html demo
<div class="actions">
  <button class="btn" type="button">Exporter la liste</button>
  <button class="btn btn-icon" type="button" aria-label="Régler l’affichage">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#settings"/></svg>
  </button>
</div>
```

## Place

Au-dessus du bouton, ou dessous quand la place manque. Au bord de l'écran, elle se décale pour rester entière. Un nom long passe à la ligne à 280 px.

Dans la colonne `table-menu` d'un [tableau](table.md) et dans une liste de [fichiers](file.md), elle se place à gauche : au-dessus, elle couvrirait le bouton de la ligne précédente.

```html demo
<div class="table">
  <table>
    <caption class="visually-hidden">Groupes et leurs membres</caption>
    <thead>
      <tr><th scope="col">Nom</th><th scope="col">Créé</th><th scope="col" class="table-menu"><span class="visually-hidden">Actions</span></th></tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">Administration</th>
        <td data-label="Créé le"><time datetime="2025-01-12">12 janv. 2025</time></td>
        <td class="table-menu"><button class="btn btn-quiet btn-icon" type="button" aria-label="Actions sur Administration"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#dots"/></svg></button></td>
      </tr>
      <tr>
        <th scope="row">Médias</th>
        <td data-label="Créé le"><time datetime="2026-06-19">19 juin 2026</time></td>
        <td class="table-menu"><button class="btn btn-quiet btn-icon" type="button" aria-label="Actions sur Médias"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#dots"/></svg></button></td>
      </tr>
    </tbody>
  </table>
</div>
```

Dans un lecteur [audio](audio.md) ou [vidéo](video.md), elle passe sous les boutons, pour laisser le curseur libre. En plein écran, la place manque : elle revient au-dessus.

## Contrat

| Élément ou attribut | Rôle |
|---|---|
| `<button>` ou `<a href>` | Obligatoire. L'infobulle ne se pose sur rien d'autre. |
| `<svg class="icon">` | Obligatoire, enfant direct, seul contenu visible. |
| `aria-label` | Obligatoire : le nom affiché, le même que celui des lecteurs d'écran. S'il change, l'infobulle suit. |
| `title` | Jamais : le navigateur ajouterait sa propre bulle. |

`brume.js` écrit et retire l'élément `tooltip` : il ne se met pas dans le HTML.

## Règles

| Règle | | Vérification |
|---|---|---|
| **INF-01** | L'infobulle répète un nom. Une raison, une limite ou une consigne s'écrit dans la page. | relecture |
| **INF-02** | Une icône seule est réservée à un geste connu : fermer, copier, lire, page suivante, « ⋯ ». Sinon, un mot l'accompagne. | relecture |
| **INF-03** | Dans une liste, le nom dit sur quoi on agit : « Actions sur Médias ». | relecture |
| **INF-04** | Elle vient au clavier comme au survol, et Échap la retire. | test |
| **INF-05** | On peut aller dessus avec le pointeur sans la perdre. Un clic n'y fait rien. | test |
| **INF-06** | Elle reste entière à l'écran, à 320 px aussi. | test |

INF-04 et INF-05 viennent du critère 1.4.13 de WCAG.

## Souris, clavier et toucher

À la souris, elle attend 0,3 seconde, pour ne pas clignoter quand on traverse un tableau. Au clavier, elle vient aussitôt, sauf sur l'icône où une fenêtre pose le focus en s'ouvrant : Échap ferme alors la fenêtre du premier coup.

Un clic la retire. Si le bouton change alors de nom, le nouveau s'affiche : « Couper le son » devient « Remettre le son ».

Échap retire l'infobulle d'abord. Une [fenêtre](dialog.md) ouverte derrière se ferme à l'appui suivant.

Au doigt, rien ne s'affiche : toucher le bouton déclenche déjà l'action. C'est la raison de la règle INF-02.

Un lecteur d'écran lit `aria-label`, une seule fois : l'infobulle lui est cachée.

## Sans JavaScript, avec htmx

Sans script, ou dans un navigateur d'avant 2026, le nom ne s'affiche pas. Il reste lu par les lecteurs d'écran.

Inséré plus tard par htmx, un bouton a son infobulle sans réglage.
