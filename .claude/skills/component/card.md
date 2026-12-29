# Card template

Copy what follows the line into `docs/composants/<name>.md`, in French. Drop a section that would
say nothing. The site turns every `html demo` block into a live example with its code folded under it, and
the tests run on those examples: they are the reference HTML, so keep them minimal and complete.
A whole screen goes in an `html page <name>` block instead, from `<body>` to `</body>`: the site
gives it a page of its own, `<name>.html`, next to the card.
In a block, write asset paths as an app would (`/static/brume/icons.svg#check`); the site adapts
them. Give each `id` and each radio `name` a value unique to the page; `site-theme` is taken by the
site's own switch. Link to another card only if it exists, otherwise name the component without a link. An
example uses delivered components only; what needs another one is described in words until then.

---

# Nom

Une phrase : à quoi il sert. La recherche de la documentation la montre sous le nom.

<!-- Autres noms : ce que les gens tapent sans connaître le nom, séparé par des espaces -->

- **À employer** pour…
- **Prendre plutôt** un autre composant quand…

## Exemple

```html demo
<button class="btn btn-primary" type="submit">Enregistrer le profil</button>
```

## Variantes et états

Un exemple `html demo` par variante ou état qui change le HTML, chacun précédé d'une phrase qui
dit quand l'employer. Les états de survol et de focus n'en ont pas besoin.

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `btn` | Obligatoire. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **XXX-01** | Une phrase, à l'impératif ou au présent, qui se vérifie. | test, axe ou relecture |

## Clavier et lecteurs d'écran

Touches, destination du focus, ce qui est annoncé. Seulement ce qui s'ajoute au comportement
natif.

## Sans JavaScript, avec htmx

Ce qui reste possible sans script. Ce qu'un fragment inséré doit contenir.
