# Timeline

Raconter ce qui est arrivé à une seule chose, dans l'ordre.

- **À employer** dans la fiche d'une sauvegarde, d'un accès, d'une demande : ce qui s'est passé, quand, par qui.
- **Prendre plutôt** un [tableau](table.md) pour un journal où l'on cherche, trie ou compare, une [liste de lignes](rows.md) quand chaque élément a ses actions.

## Exemple

L'événement le plus récent est en haut. Chaque jour a son titre et sa liste.

```html demo
<div class="timeline">
  <h3>Aujourd’hui</h3>
  <ol>
    <li>
      <time datetime="2026-12-29T09:12">09:12</time>
      <div>
        <p><strong>Sauvegarde relancée</strong> <span class="badge badge-info">En cours</span></p>
        <p>Par Camille Roussel</p>
      </div>
    </li>
    <li>
      <time datetime="2026-12-29T03:12">03:12</time>
      <div>
        <p><strong>Sauvegarde</strong> <span class="badge badge-danger">Échouée</span></p>
        <p>Il manquait 6,2 Go sur le disque distant. <a href="#exemple">Lire le rapport</a></p>
      </div>
    </li>
  </ol>
  <h3>Hier</h3>
  <ol>
    <li>
      <time datetime="2026-12-28T18:40">18:40</time>
      <div>
        <p><strong>Conservation portée de 30 à 90 jours</strong></p>
        <p>Par Anne-Sophie Vandenbroucke-Delacourt</p>
      </div>
    </li>
    <li>
      <time datetime="2026-12-28T03:08">03:08</time>
      <div>
        <p><strong>Sauvegarde terminée</strong></p>
        <p>18 190 fichiers, 96,4 Go</p>
      </div>
    </li>
  </ol>
</div>
```

## Variantes et états

**Événements espacés.** Quand il y a rarement deux événements le même jour, une seule liste, sans titre. La date prend la place de l'heure, qui passe dessous.

```html demo
<div class="timeline">
  <ol>
    <li>
      <time datetime="2026-12-12T14:05">12 déc. 2026<small>14:05</small></time>
      <div>
        <p><strong>Accès rendu à Noé Lambert</strong></p>
        <p>Par Camille Roussel</p>
      </div>
    </li>
    <li>
      <time datetime="2026-10-03T09:41">3 oct. 2026<small>09:41</small></time>
      <div>
        <p><strong>Accès retiré à Noé Lambert</strong></p>
        <p>Par Camille Roussel</p>
      </div>
    </li>
  </ol>
</div>
```

**Avec un état.** Le point prend la couleur du [badge](badge.md). Sans badge, il est gris.

```html demo
<div class="timeline">
  <ol>
    <li>
      <time datetime="2026-12-29T09:12">09:12</time>
      <div><p><strong>Vérification des fichiers</strong> <span class="badge badge-info">En cours</span></p></div>
    </li>
    <li>
      <time datetime="2026-12-29T08:55">08:55</time>
      <div><p><strong>Disque distant</strong> <span class="badge badge-success">Rétabli</span></p></div>
    </li>
    <li>
      <time datetime="2026-12-29T03:15">03:15</time>
      <div><p><strong>Disque distant</strong> <span class="badge badge-danger">Injoignable</span></p></div>
    </li>
    <li>
      <time datetime="2026-12-29T03:02">03:02</time>
      <div><p><strong>Disque distant</strong> <span class="badge badge-warning">Presque plein</span></p></div>
    </li>
    <li>
      <time datetime="2026-12-29T03:00">03:00</time>
      <div><p><strong>Sauvegarde commencée</strong></p></div>
    </li>
  </ol>
</div>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<div class="timeline">` | Obligatoire. |
| Un titre | Un par jour, avant sa liste. `<h2>`, `<h3>` ou `<h4>` selon la page : l'apparence ne change pas. Aucun quand les événements sont espacés. |
| `<ol>` | Obligatoire. Un `<li>` par événement. |
| `<time datetime="…">` | Obligatoire, premier enfant du `<li>`. L'heure sous un titre de jour, sinon la date. |
| `<small>` | Dans le `<time>` d'une date : l'heure. |
| `<div>` | Obligatoire, après le `<time>`. Un ou plusieurs `<p>`. |
| `<strong>` | Obligatoire, dans le premier `<p>`. Ce qui s'est passé. Il peut contenir un [lien](link.md). |
| `badge` | Facultatif, après le `<strong>`. L'état, qui donne aussi sa couleur au point : aucune classe à ajouter. |
| Les `<p>` suivants | Facultatifs. Qui, combien, pourquoi, en gris. |

La colonne des heures prend la largeur de la plus longue. Un texte trop long passe à la ligne, sans être coupé.

## Règles

| Règle | | Vérification |
|---|---|---|
| **TIM-01** | Une timeline parle d'une seule chose, celle de la fiche. Les événements de plusieurs choses vont dans un tableau. | relecture |
| **TIM-02** | Le plus récent en haut, les jours comme les heures. | relecture |
| **TIM-03** | Seule une exception, ou ce qui est en cours, porte un badge. L'ordinaire s'écrit en toutes lettres : « Sauvegarde terminée ». | relecture |
| **TIM-04** | Avec un badge, le titre nomme la chose et le badge dit son état, sans le répéter : « Sauvegarde », puis « Échouée ». | relecture |
| **TIM-05** | Un badge au plus par événement. | relecture |
| **TIM-06** | Le point a la même taille pour tous les événements, et la couleur du badge. | test |
| **TIM-07** | « Aujourd'hui » et « Hier », puis la date : « Dimanche 27 décembre ». L'année s'ajoute si ce n'est pas celle en cours. | relecture |
| **TIM-08** | Une heure exacte, jamais « il y a 2 heures » : elle resterait fausse sur une page ouverte. | relecture |
| **TIM-09** | Vingt événements au plus, puis un [lien](link.md) « Afficher les événements précédents » sous la timeline. | relecture |
| **TIM-10** | Sans aucun événement, un [état vide](empty.md) prend la place. | relecture |

## Clavier et lecteurs d'écran

Les titres de jour permettent de sauter d'un jour à l'autre. L'heure est lue avant l'événement. Le fil et les points ne sont pas annoncés : le badge dit déjà l'état.

Un événement ajouté sous les yeux n'est pas annoncé. Si la personne l'attend, le dire avec un [message](message.md).

## Sans JavaScript, avec htmx

Rien ne demande de script. « Afficher les événements précédents » est un lien vers une page qui les montre. Avec htmx, la réponse ajoute des `<li>` à la dernière liste si elle continue le même jour, sinon un titre et une liste. Le lien reste alors à sa place, pour garder le focus. Au dernier envoi, il disparaît : mettre le focus sur le premier événement ajouté, avec `tabindex="-1" autofocus`.
