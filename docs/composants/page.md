# Mise en page

Le cadre de chaque écran une fois connecté : le menu, le compte et le contenu.

<!-- Autres noms : layout gabarit -->

- **Menu en haut**, `page-top` : jusqu'à cinq entrées courtes. Le contenu est centré sur 1 000 px.
- **Menu à gauche**, `page-side` : au-delà, ou quand le contenu demande toute la largeur. Les entrées sont rangées sous des titres.
- **Ne pas l'employer** pour une page sans menu, comme la connexion, ni pour une [page d'erreur](error-page.md).

Sous 760 px, les deux se ressemblent : le [menu](nav.md) attend derrière un bouton « Menu ».

## Menu en haut

```html page page-top
<body class="page-top">
  <a class="skip-link" href="#content">Aller au contenu</a>
  <header class="page-header">
    <a class="brand" href="#home"><img src="/static/logo.svg" width="26" height="26" alt="">Exemple</a>
    <button class="btn" type="button" popovertarget="menu">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#menu-2"/></svg>
      Menu
    </button>
    <div class="page-menu" id="menu" popover>
      <nav class="nav" aria-label="Principal">
        <ul>
          <li><a href="#applications" aria-current="page">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#apps"/></svg>
            Applications
          </a></li>
          <li><a href="#groups">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>
            Groupes
          </a></li>
          <li><a href="#log">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#file-text"/></svg>
            Journal
          </a></li>
        </ul>
      </nav>
      <div class="theme" data-theme-switch hidden>
        <button class="btn btn-quiet" type="button" popovertarget="theme">
          <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#device-desktop"/></svg>
          <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#sun"/></svg>
          <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#moon"/></svg>
          <span>Thème</span>
        </button>
        <div id="theme" popover>
          <fieldset>
            <legend class="visually-hidden">Thème</legend>
            <label><input type="radio" name="theme" value="auto"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#device-desktop"/></svg><span>Auto<small>Suit votre appareil</small></span></label>
            <label><input type="radio" name="theme" value="light"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#sun"/></svg>Clair</label>
            <label><input type="radio" name="theme" value="dark"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#moon"/></svg>Sombre</label>
          </fieldset>
        </div>
      </div>
      <a class="account" href="#account">
        <span class="avatar" aria-hidden="true">CR</span>
        Camille Roussel
      </a>
    </div>
  </header>
  <main id="content">
    <h1>Applications</h1>
    <p>Huit applications sont ouvertes à <a href="#family">votre groupe</a>.</p>
  </main>
</body>
```

## Menu à gauche

Le même HTML, avec une autre classe et des titres dans le menu.

```html page page-side
<body class="page-side">
  <a class="skip-link" href="#content">Aller au contenu</a>
  <header class="page-header">
    <a class="brand" href="#home"><img src="/static/logo.svg" width="26" height="26" alt="">Exemple</a>
    <button class="btn" type="button" popovertarget="menu">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#menu-2"/></svg>
      Menu
    </button>
    <div class="page-menu" id="menu" popover>
      <nav class="nav" aria-label="Principal">
        <p id="nav-access">Accès</p>
        <ul aria-labelledby="nav-access">
          <li><a href="#people" aria-current="page">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users"/></svg>
            Personnes
            <span class="nav-count">38</span>
          </a></li>
          <li><a href="#groups">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>
            Groupes
            <span class="nav-count">4</span>
          </a></li>
        </ul>
        <p id="nav-system">Système</p>
        <ul aria-labelledby="nav-system">
          <li><a href="#status">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#activity"/></svg>
            État du service
          </a></li>
          <li><a href="#settings">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#settings"/></svg>
            Réglages
          </a></li>
        </ul>
      </nav>
      <div class="theme" data-theme-switch hidden>
        <button class="btn btn-quiet" type="button" popovertarget="theme">
          <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#device-desktop"/></svg>
          <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#sun"/></svg>
          <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#moon"/></svg>
          <span>Thème</span>
        </button>
        <div id="theme" popover>
          <fieldset>
            <legend class="visually-hidden">Thème</legend>
            <label><input type="radio" name="theme" value="auto"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#device-desktop"/></svg><span>Auto<small>Suit votre appareil</small></span></label>
            <label><input type="radio" name="theme" value="light"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#sun"/></svg>Clair</label>
            <label><input type="radio" name="theme" value="dark"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#moon"/></svg>Sombre</label>
          </fieldset>
        </div>
      </div>
      <a class="account" href="#account">
        <span class="avatar" aria-hidden="true">CR</span>
        Camille Roussel
      </a>
    </div>
  </header>
  <main id="content">
    <a class="back" href="#people">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrow-left"/></svg>
      Retour aux personnes
    </a>
    <h1>Anne-Sophie de La Rochefoucauld-Montmorency</h1>
    <p>Dernière connexion le 28 décembre 2026 à 09:12.</p>
  </main>
</body>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `page-top` ou `page-side` | Obligatoire, sur `<body>`. Passer de l'une à l'autre ne change que la place du menu. |
| `<a class="skip-link" href="#content">` | Obligatoire, premier élément de la page. Invisible jusqu'à ce que le clavier l'atteigne. |
| `<header class="page-header">` | Obligatoire, enfant direct de `<body>`. Contient la marque, le bouton et le menu, dans cet ordre. |
| `brand` | Obligatoire. Lien vers l'accueil. Le nom est écrit, l'image a donc un `alt` vide. |
| `<button class="btn" popovertarget="menu">` | Obligatoire. Visible sur téléphone seulement, il ouvre `page-menu`. L'icône est toujours suivie du mot « Menu ». |
| `<div class="page-menu" id="menu" popover>` | Obligatoire. `id` et `popovertarget` ont la même valeur. |
| `theme` | Facultatif, dans `page-menu`, entre le `<nav>` et le compte. Le [réglage du thème](theme.md) : une icône dans la barre du haut, une ligne ailleurs. |
| `account` | Obligatoire. Lien vers le compte de la personne, en dernier dans `page-menu` : son [avatar](avatar.md), puis son nom. Sans avatar, l'icône `user-circle` prend sa place. Sur un site public, un lien « Se connecter », avec l'icône `login-2`. |
| `<main id="content">` | Obligatoire, juste après l'en-tête. Un seul par page. |
| `<footer class="page-footer">` | Facultatif, juste après `<main>`. Le [pied de page](footer.md). |

**Les espaces.** Dans `<main>`, un [message](message.md) et des [chiffres clés](figures.md) gardent 16 px avec ce qui les suit. Un `<h2>` ou un `<h3>` placé juste avant un [tableau](table.md), des [filtres](filters.md) ou des chiffres clés garde 28 px au-dessus de lui et 10 px au-dessous, comme avant un [tableau de bord](board.md). Rien à ajouter dans l'application. C'est aussi vrai dans un `<div>` ou une `<section>` sans classe, enfant direct de `<main>`. Ailleurs (formulaire, case d'un tableau de bord, fenêtre), l'espace vient de ce qui contient le bloc.

## Règles

| Règle | | Vérification |
|---|---|---|
| **PAG-01** | Une application garde la même mise en page sur tous ses écrans. | relecture |
| **PAG-02** | Le lien d'évitement est le premier arrêt du clavier et mène au contenu. | test |
| **PAG-03** | Rien ne se place avant l'en-tête, à part le lien d'évitement : le menu du téléphone s'ouvre juste sous la barre. Un message se met en haut de `<main>`. | relecture |
| **PAG-04** | Le nom de la personne mène à son compte. La déconnexion s'y trouve, pas dans le menu. | relecture |

## Clavier et lecteurs d'écran

Le premier appui sur Tab montre « Aller au contenu ». Entrée y mène, sans traverser le menu.

Sur téléphone, le bouton annonce si le menu est ouvert. Une fois le menu ouvert, au doigt, à la souris ou au clavier, Tab y entre. Échap ou un appui à côté le ferme ; Échap rend aussi le focus au bouton. Tant qu'il est ouvert, le contenu est masqué : le focus ne peut pas passer derrière.

## Sans JavaScript, avec htmx

L'ouverture du menu vient du navigateur (`popover`) : elle marche sans script, et rien n'est à initialiser. `brume.js` ferme seulement le menu dans deux cas : quand on quitte la page, pour ne pas le retrouver ouvert avec le bouton Retour, et quand une entrée mène à un endroit de la même page, qu'il cacherait. Sans script, Échap ou un appui à côté le ferme.
