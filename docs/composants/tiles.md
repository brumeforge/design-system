# Vignettes

Choisir dans une collection en voyant chaque chose avant de lire son nom.

<!-- Autres noms : cartes grille cards grid apercu catalogue -->

- **À employer** pour des choses qu'on reconnaît à leur aspect : des modèles, des logos, des couleurs, des icônes.
- **Prendre plutôt** une [galerie](gallery.md) pour des images à ouvrir en grand, une [liste de lignes](rows.md) ou un [tableau](table.md) quand le nom et les données comptent plus que l'aspect.

## Exemple

L'aperçu est décoratif : le nom dit la même chose. Le lien est dans le nom, et toute la vignette se clique.

```html demo
<ul class="tiles">
  <li>
    <div class="tiles-view" aria-hidden="true"><img src="../../logos/cirrus.svg" width="88" height="88" alt=""></div>
    <div><strong><a href="#exemple">Cirrus</a></strong><small>Des filaments de glace, en crochet</small></div>
  </li>
  <li>
    <div class="tiles-view" aria-hidden="true"><img src="../../logos/stratus.svg" width="88" height="88" alt=""></div>
    <div><strong><a href="#exemple">Stratus</a></strong><small>Une couche basse et régulière</small></div>
  </li>
  <li>
    <div class="tiles-view" aria-hidden="true"><img src="../../logos/lenticularis.svg" width="88" height="88" alt=""></div>
    <div><strong><a href="#exemple">Lenticularis</a></strong><small>Une lentille au-dessus d’une montagne</small></div>
  </li>
</ul>
```

## Un composant en aperçu

`inert` retire l'aperçu du clavier : on ne peut pas agir dessus.

```html demo
<ul class="tiles">
  <li>
    <div class="tiles-view" aria-hidden="true" inert><button class="btn btn-primary" type="button">Enregistrer</button></div>
    <div><strong><a href="#un-composant-en-aperçu">Bouton</a></strong><small>Lancer une action</small></div>
  </li>
  <li>
    <div class="tiles-view" aria-hidden="true" inert><span class="badge badge-success">En service</span></div>
    <div><strong><a href="#un-composant-en-aperçu">Badge</a></strong><small>Donner l’état d’une chose</small></div>
  </li>
</ul>
```

## Petites

`tiles-small`, pour une collection nombreuse dont chaque élément tient dans une icône. Sans lien, une vignette ne réagit pas au survol.

```html demo
<ul class="tiles tiles-small">
  <li>
    <div class="tiles-view" aria-hidden="true"><svg class="icon"><use href="/static/brume/icons.svg#search"/></svg></div>
    <div><code>search</code></div>
  </li>
  <li>
    <div class="tiles-view" aria-hidden="true"><svg class="icon"><use href="/static/brume/icons.svg#device-desktop"/></svg></div>
    <div><code>device-desktop</code></div>
  </li>
  <li>
    <div class="tiles-view" aria-hidden="true"><svg class="icon"><use href="/static/brume/icons.svg#users-group"/></svg></div>
    <div><code>users-group</code></div>
  </li>
</ul>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `tiles` | Obligatoire, sur un `<ul>`. La largeur donne le nombre de colonnes. |
| `tiles-small` | Facultatif. Des vignettes étroites, au contenu centré. |
| `<div class="tiles-view" aria-hidden="true">` | Obligatoire, en premier. L'aperçu : une image, une icône, un composant. Ce qui dépasse est coupé. |
| `inert` | Obligatoire sur l'aperçu s'il contient un composant. |
| `<div>` | Obligatoire, après l'aperçu. Le nom, dans un `<strong>` ou un `<code>`, puis au plus deux `<small>`. |
| `<a>` | Facultatif, dans le nom. Un seul par vignette. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **VIG-01** | Le nom suffit à comprendre, sans l'aperçu. | relecture |
| **VIG-02** | Toute la vignette mène à la page, mais le lien ne porte que le nom. | test |
| **VIG-03** | Rien ne s'atteint au clavier dans l'aperçu. | test |

## Clavier et lecteurs d'écran

Tab va d'un nom à l'autre. Le contour du focus entoure la vignette entière. Un lecteur d'écran annonce une liste et le nombre de vignettes, sans les aperçus.
