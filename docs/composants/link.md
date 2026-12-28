# Lien

Mener à une page, à un fichier ou à un autre site.

- **À employer** pour aller quelque part.
- **Prendre plutôt** un [bouton](btn.md) pour agir : enregistrer, supprimer, renvoyer un code. `btn-link` en fait un bouton qui a l'air d'un lien.

## Dans une phrase

Aucune classe. Le lien est souligné, car la couleur seule ne le distingue pas assez du texte.

```html demo
<p>Trois fichiers n’ont pas été copiés. Ils le seront <a href="#dans-une-phrase">la nuit prochaine</a>.</p>
```

## Seul

Sur sa propre ligne, sous un bloc ou dans une liste de liens. Il est un peu plus gras, et souligné au survol seulement.

```html demo
<a class="link" href="#dans-une-phrase">Voir les 214 fichiers modifiés</a>
```

## Fichier à télécharger

Le texte donne le format et le poids.

```html demo
<a class="link" href="../../logos/stratus.svg" download><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#download"/></svg>Télécharger le logo (SVG, 4 Ko)</a>
```

## Autre site

Le lien s'ouvre dans le même onglet, sans icône : son texte dit où il mène.

```html demo
<p>Les options sont dans <a href="https://rsync.samba.org/">le manuel de rsync</a>.</p>
```

Il s'ouvre dans un nouvel onglet seulement si la personne perdrait sa saisie en quittant la page. L'icône et un texte masqué le disent alors.

```html demo
<p>Les options sont dans <a href="https://rsync.samba.org/" target="_blank" rel="noopener">le manuel de rsync<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#external-link"/></svg><span class="visually-hidden"> (nouvel onglet)</span></a>.</p>
<a class="link" href="https://rsync.samba.org/" target="_blank" rel="noopener">Manuel de rsync<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#external-link"/></svg><span class="visually-hidden"> (nouvel onglet)</span></a>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<a href>` | Obligatoire. Dans une phrase, il ne porte aucune classe. |
| `link` | Pour un lien seul. Jamais dans une phrase. |
| `icon` | Facultatif. `download` avant le texte, `external-link` après. Dans une phrase (un `<p>` ou un long texte), l'icône vient toujours en dernier : elle prend la taille du texte et reste avec le dernier mot. |
| `target="_blank"` | Seulement avec `rel="noopener"`, l'icône et le texte masqué « (nouvel onglet) ». |
| `download` | Le navigateur enregistre le fichier au lieu de l'ouvrir. |

Un lien déjà visité ne change de couleur que dans un [long texte](prose.md), où cela aide à savoir ce qui est lu.

## Règles

| Règle | | Vérification |
|---|---|---|
| **LIE-01** | Le texte dit où mène le lien, même lu hors de sa phrase. Jamais « cliquez ici » ni « en savoir plus ». | relecture |
| **LIE-02** | Dans une phrase, un lien est toujours souligné. | axe |
| **LIE-03** | Un lien vers un autre site le nomme. | relecture |
| **LIE-04** | Un fichier à télécharger annonce son format et son poids. | relecture |
| **LIE-05** | Un lien mène quelque part. Un `<a>` sans `href`, ou vers `#`, est un bouton mal écrit. | relecture |
