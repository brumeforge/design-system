# Page à lire

Lire une page longue, voir ce qu'elle contient et passer à la suivante.

<!-- Autres noms : sommaire table des matières toc article documentation -->

- **À employer** pour une documentation, une aide, un article long.
- **Prendre plutôt** le [long texte](prose.md) seul pour quelques paragraphes dans un écran de l'application.

## Exemple

Le texte garde une largeur qui se lit bien. À partir de 1 280 px, la liste des titres reste à droite. En dessous, elle disparaît : le texte passe avant.

```html page page-reading
<body class="page-top">
  <a class="skip-link" href="#content">Aller au contenu</a>
  <header class="page-header">
    <a class="brand" href="#home"><img src="/static/logo.svg" width="26" height="26" alt="">Exemple</a>
  </header>
  <main id="content">
    <div class="reading">
      <article>
        <div class="prose">
          <h1>Premier prêt</h1>
          <p>Un outil se garde quatorze jours. Il se réserve en ligne et se retire à l’atelier.</p>
          <h2 id="book">Réserver</h2>
          <p>Choisissez l’outil, puis le jour du retrait. La réservation est gardée deux jours.</p>
        </div>
        <div class="message message-info">
          <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#info-circle"/></svg>
          <div>
            <p><strong>L’atelier est fermé le lundi</strong></p>
            <p>Un retrait prévu ce jour-là passe au mardi.</p>
          </div>
        </div>
        <div class="prose">
          <h2 id="return">Rendre</h2>
          <p>Rendez l’outil propre, avec ses accessoires. Un retard bloque la réservation suivante.</p>
        </div>
        <nav class="reading-next" aria-label="Pages voisines">
          <a class="link" href="#account"><small>Précédent</small>Ouvrir un compte</a>
          <a class="link" href="#group"><small>Suivant</small>Partager un prêt</a>
        </nav>
      </article>
      <nav class="contents" aria-labelledby="contents">
        <p id="contents">Sur cette page</p>
        <ul>
          <li><a href="#book">Réserver</a></li>
          <li><a href="#return">Rendre</a></li>
        </ul>
      </nav>
    </div>
  </main>
</body>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `reading` | Obligatoire, dans `<main>`. Contient l'article, puis le sommaire. |
| `<article>` | Obligatoire. Ses blocs se suivent à 16 px. Le texte va dans des `prose`, les autres composants entre eux. |
| `reading-next` | Facultatif, à la fin de l'article. Un ou deux [liens](link.md) seuls, avec leur sens dans un `<small>`. La page suivante est toujours à droite. |
| `contents` | Facultatif, sur un `<nav>`, dès deux titres. Un lien par `<h2>`, dans l'ordre de la page. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **LIR-01** | Le sommaire reprend les titres mot pour mot. | relecture |
| **LIR-02** | Rien ne se trouve seulement dans le sommaire : il n'est pas affiché sur un écran étroit. | relecture |
| **LIR-03** | Une ligne de texte ne dépasse pas 720 px. | test |

## Sans JavaScript, avec htmx

Tout marche sans script. Le sommaire est écrit dans le HTML, il ne se construit pas dans la page.
