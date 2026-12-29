# Galerie

Parcourir plusieurs images, les retrouver par leur nom et les ouvrir en grand.

- **À employer** pour un album, des captures, des pièces jointes en images.
- **Prendre plutôt** une [image](image.md) seule dans un texte, une [liste de lignes](rows.md) quand le nom et les actions comptent plus que l'image.

## Exemple

Les vignettes ont toutes la même taille. Les bords d'une image sont coupés : on la voit entière en l'ouvrant.

```html demo
<ul class="gallery" data-viewer="viewer">
  <li><a href="../../examples/media/journal.webp" data-file="WebP, 38 Ko"><img src="../../examples/media/journal.webp" width="1200" height="800" alt="" loading="lazy"><span>Les connexions de la semaine</span></a></li>
  <li><a href="../../examples/media/journal-telephone.webp" data-file="WebP, 38 Ko"><img src="../../examples/media/journal-telephone.webp" width="780" height="1560" alt="" loading="lazy"><span>Le même écran sur un téléphone</span></a></li>
  <li><a href="../../logos/cirrus.svg" data-file="SVG, 2 Ko"><img src="../../logos/cirrus.svg" width="512" height="512" alt="" loading="lazy"><span>Cirrus</span></a></li>
  <li><a href="../../logos/lenticularis.svg" data-file="SVG, 1 Ko"><img src="../../logos/lenticularis.svg" width="512" height="512" alt="" loading="lazy"><span>2026-08-24_lenticularis_version-definitive_retouchee.svg</span></a></li>
  <li><a href="../../logos/cumulonimbus.svg" data-file="SVG, 3 Ko"><img src="../../logos/cumulonimbus.svg" width="512" height="512" alt="" loading="lazy"><span>Cumulonimbus</span></a></li>
</ul>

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

**Une seule image.** Elle garde la taille d'une vignette.

**En chargement ou introuvable.** Un fond gris garde la place, et le nom reste lisible dessous.

**Aucune image.** Un [état vide](empty.md) prend la place de la liste.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<ul class="gallery">` | Obligatoire. |
| `data-viewer="…"` | L'`id` de la visionneuse, écrite une fois par page. Son contrat est dans la fiche de l'[image](image.md#contrat). |
| `<li><a href="…">` | Obligatoire. Le fichier entier, pas la vignette. |
| `data-file` | Obligatoire sur le lien : le format et le poids du fichier entier. |
| `<img>` | Obligatoire, premier enfant du lien : une version réduite, avec `width` et `height`. `loading="lazy"` au-delà du premier écran. |
| `alt` | Vide si le nom suffit. Sinon, ce que l'on voit : il est lu avant le nom, puis en grand. |
| `<span>` | Obligatoire : le nom, sous la vignette. C'est aussi le titre en grand. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **GAL-01** | Chaque image a un nom visible, qui la distingue des autres. | relecture |
| **GAL-02** | Le nom passe à la ligne, il n'est jamais coupé. | test |
| **GAL-03** | Deux vignettes par ligne au moins, même sur 320 px. | test |
| **GAL-04** | En grand, les boutons « Précédente » et « Suivante » ne bougent pas : au bout, ils deviennent indisponibles. | test |
| **GAL-05** | Une longue galerie se découpe en pages ou en groupes. | relecture |

## Clavier et lecteurs d'écran

Tab passe d'une vignette à l'autre, Entrée ouvre. En grand, les flèches gauche et droite changent d'image, et le nouveau titre est annoncé. À la fermeture, le focus va sur la dernière image regardée.

## Sans JavaScript, avec htmx

Chaque lien ouvre son fichier dans l'onglet. Des vignettes ajoutées plus tard comptent dès l'ouverture suivante.
