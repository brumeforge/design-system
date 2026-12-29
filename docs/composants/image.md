# Image

Montrer une image dans un texte ou une page, avec sa légende, et l'ouvrir en grand.

- **À employer** pour une capture, un schéma ou une photo que l'on regarde pour elle-même.
- **Prendre plutôt** une [galerie](gallery.md) pour plusieurs images à parcourir, un simple `<figure>` dans un [long texte](prose.md) venu de Markdown, un [état vide](empty.md) quand il n'y a rien à montrer.

## Exemple

Un clic ouvre l'image sur toute la fenêtre. La visionneuse n'est écrite qu'une fois par page.

```html demo
<article class="prose">
  <p>Le journal montre chaque connexion des sept derniers jours. Une série d’échecs passe en tête de page.</p>
  <figure class="image" data-viewer="viewer">
    <a href="../../examples/media/journal.webp" data-file="WebP, 38 Ko">
      <img src="../../examples/media/journal.webp" width="1200" height="800" alt="Écran des connexions : un avertissement, quatre chiffres, deux graphiques, puis le journal">
      <span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#zoom-in"/></svg>Agrandir</span>
    </a>
    <figcaption>Les connexions de la semaine</figcaption>
  </figure>
  <p>Chaque échec garde l’adresse d’où il vient.</p>
</article>

<dialog class="viewer" id="viewer" aria-labelledby="viewer-title">
  <header>
    <div aria-live="polite">
      <h2 id="viewer-title"></h2>
      <p data-viewer-count="Image {index} sur {total}"></p>
    </div>
    <div class="actions">
      <a class="btn btn-quiet" download data-viewer-file="Télécharger ({file})"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#download"/></svg>Télécharger</a>
      <button class="btn" type="button" command="close" commandfor="viewer" autofocus>Fermer</button>
    </div>
  </header>
  <footer>
    <button class="btn" type="button" data-viewer-step="-1"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrow-left"/></svg>Précédente</button>
    <button class="btn" type="button" data-viewer-step="1">Suivante<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrow-right"/></svg></button>
  </footer>
</dialog>
```

## Variantes et états

**Plus haute que large.** `image-tall` la limite à 360 px de large : elle tient à l'écran avec le texte qui l'entoure.

```html demo
<figure class="image image-tall" data-viewer="viewer">
  <a href="../../examples/media/journal-telephone.webp" data-file="WebP, 38 Ko">
    <img src="../../examples/media/journal-telephone.webp" width="780" height="1560" alt="Le même écran sur un téléphone : le menu, l’avertissement, puis les chiffres sur deux colonnes">
    <span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#zoom-in"/></svg>Agrandir</span>
  </a>
  <figcaption>Le même écran sur un téléphone</figcaption>
</figure>
```

**Petite image.** Rien à agrandir : pas de lien. Elle n'est jamais étirée.

```html demo
<figure class="image">
  <img src="../../logos/stratus.svg" width="96" height="96" alt="Trois rangées de nuages blancs, basses et régulières, au-dessus de collines">
  <figcaption>Le stratus, un nuage bas et régulier</figcaption>
</figure>
```

**En chargement ou introuvable.** Un fond gris garde la place, la légende reste. Si l'image manque, son `alt` s'écrit sur ce fond.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<figure class="image">` | Obligatoire. |
| `image-tall` | S'ajoute quand l'image est plus haute que large. |
| `<a href="…">` | Le fichier à voir en grand. Absent si l'image est déjà montrée à sa taille. |
| `data-viewer="…"` | L'`id` de la visionneuse, sur le `<figure>`. |
| `data-file` | Obligatoire avec le lien : le format et le poids du fichier. |
| `width`, `height` | Obligatoires sur `<img>` : les dimensions du fichier. Elles gardent la place avant le chargement. |
| `alt` | Obligatoire : ce que l'on voit, pas la légende. |
| `<span>` | Obligatoire dans le lien : l'icône `zoom-in`, puis « Agrandir ». |
| `<figcaption>` | La légende. C'est aussi le titre de l'image en grand ; sans légende, l'`alt` le remplace. |

La visionneuse sert à toutes les images de la page, [galeries](gallery.md) comprises. Elle se place hors du long texte.

| Élément ou attribut | Rôle |
|---|---|
| `<dialog class="viewer" id="…">` | Obligatoire, avec `aria-labelledby` vers son `<h2>`. |
| `<h2>`, `data-viewer-count` | Vides : `brume.js` écrit le titre et la position. `{index}` et `{total}` prennent leur valeur. |
| `data-viewer-file` | Sur le lien de téléchargement. `{file}` devient la valeur de `data-file`. |
| `data-viewer-step` | `-1` pour la précédente, `1` pour la suivante. Le pied disparaît quand l'image est seule. |
| `command="close"` | Sur « Fermer », avec `autofocus`, comme dans une [fenêtre](dialog.md). |

## Règles

| Règle | | Vérification |
|---|---|---|
| **IMG-01** | Rien ne bouge quand l'image arrive. | test |
| **IMG-02** | « Agrandir » se lit au survol et au clavier, et toujours sur un écran tactile. | test |
| **IMG-03** | Une image n'est jamais étirée ni plus large que le texte. | test |
| **IMG-04** | Une image qui porte du texte ou des chiffres utiles les donne aussi dans la page. | relecture |
| **IMG-05** | Le téléchargement annonce le format et le poids (LIE-04). | test |

## Clavier et lecteurs d'écran

Entrée ouvre l'image. Échap ou « Fermer » la referme, et le focus revient à l'image. Un lecteur d'écran lit la description puis « Agrandir ».

## Sans JavaScript, avec htmx

Le lien ouvre le fichier dans l'onglet. Un clic avec Ctrl ou Cmd l'ouvre à côté, avec ou sans script. Insérée plus tard, l'image marche sans réglage, si la page porte déjà la visionneuse.
