# Pied de page

Dire à qui appartient le site, et mener à l'aide et aux pages légales depuis n'importe quelle page.

<!-- Autres noms : footer bas de page mentions légales confidentialité cookies langues copyright -->

- **À employer** une fois par page, juste après le contenu d'une [mise en page](page.md), et sur toutes les pages du site.
- **Prendre plutôt** le [menu](nav.md) pour les écrans de l'application, un [message](message.md) ou un texte près du champ pour ce qu'une personne doit lire avant d'agir : peu de gens descendent jusqu'ici.
- **Ne pas l'employer** dans une [page d'erreur](error-page.md), qui occupe tout l'écran.

## Exemple

Sous une application, une ligne : le nom et la version, puis les liens.

```html demo
<footer class="page-footer">
  <div>
    <p>Exemple <a href="#exemple">4.12.0</a></p>
    <ul>
      <li><a href="#exemple">Aide</a></li>
      <li><a href="#exemple">État du service</a></li>
      <li><a href="#exemple">Confidentialité</a></li>
      <li><a href="#exemple">Mentions légales</a></li>
    </ul>
  </div>
</footer>
```

## Variantes et états

**Site public.** Des groupes de liens au-dessus de la même ligne, en colonnes : jusqu'à quatre dans une page, deux sur téléphone. Les langues sont un groupe comme les autres.

```html demo
<footer class="page-footer">
  <nav aria-label="Pied de page">
    <div>
      <p id="footer-product">Le logiciel</p>
      <ul aria-labelledby="footer-product">
        <li><a href="#exemple">Fonctionnalités</a></li>
        <li><a href="#exemple">Tarifs</a></li>
        <li><a href="#exemple">Nouveautés</a></li>
      </ul>
    </div>
    <div>
      <p id="footer-help">Aide</p>
      <ul aria-labelledby="footer-help">
        <li><a href="#exemple">Documentation</a></li>
        <li><a href="#exemple">Poser une question</a></li>
        <li><a href="#exemple">Signaler une faille</a></li>
      </ul>
    </div>
    <div>
      <p id="footer-languages">Langues</p>
      <ul aria-labelledby="footer-languages">
        <li><a href="#exemple" aria-current="true">Français</a></li>
        <li><a href="#exemple" lang="en" hreflang="en">English</a></li>
        <li><a href="#exemple" lang="de" hreflang="de">Deutsch</a></li>
      </ul>
    </div>
  </nav>
  <div>
    <p><img src="/static/logo.svg" width="20" height="20" alt="">© 2026 Association Exemple</p>
    <ul>
      <li><a href="#exemple">Mentions légales</a></li>
      <li><a href="#exemple">Confidentialité</a></li>
      <li><a href="#exemple">Accessibilité : partiellement conforme</a></li>
    </ul>
  </div>
</footer>
```

**Incident en cours.** Un [badge](badge.md) suit le lien, le temps de l'incident. Quand tout va bien, le lien reste seul.

```html demo
<footer class="page-footer">
  <div>
    <p>Exemple <a href="#exemple">4.12.0</a></p>
    <ul>
      <li><a href="#exemple">Aide</a></li>
      <li><a href="#exemple">État du service <span class="badge badge-warning">Incident</span></a></li>
      <li><a href="#exemple">Mentions légales</a></li>
    </ul>
  </div>
</footer>
```

## Dans une page

Une page publique complète, avec les cookies et le [réglage du thème](theme.md). Quand elle est courte, le pied de page reste en bas de l'écran. « Gérer les cookies » ouvre une [fenêtre](dialog.md) : c'est donc un bouton.

```html page page-footer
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
          <li><a href="#tools">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#apps"/></svg>
            Outils
          </a></li>
          <li><a href="#questions" aria-current="page">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#info-circle"/></svg>
            Questions
          </a></li>
        </ul>
      </nav>
      <a class="account" href="#sign-in">
        <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#login-2"/></svg>
        Se connecter
      </a>
    </div>
  </header>
  <main id="content">
    <h1>Questions</h1>
    <p>Un outil se garde quatorze jours. <a href="#extend">Prolonger un prêt</a> reste possible si personne ne l’attend.</p>
  </main>
  <footer class="page-footer">
    <nav aria-label="Pied de page">
      <div>
        <p id="footer-help">Aide</p>
        <ul aria-labelledby="footer-help">
          <li><a href="#documentation">Documentation</a></li>
          <li><a href="#contact">Poser une question</a></li>
          <li><a href="#status">État du service</a></li>
        </ul>
      </div>
      <div>
        <p id="footer-project">Le projet</p>
        <ul aria-labelledby="footer-project">
          <li><a href="#about">Qui sommes-nous</a></li>
          <li><a href="#source">Code source</a></li>
          <li><a href="#contribute">Contribuer</a></li>
        </ul>
      </div>
    </nav>
    <div>
      <p><img src="/static/logo.svg" width="20" height="20" alt="">© 2026 Association Exemple</p>
      <ul>
        <li><a href="#legal">Mentions légales</a></li>
        <li><a href="#privacy">Confidentialité</a></li>
        <li><button class="btn btn-link" type="button" command="show-modal" commandfor="cookies">Gérer les cookies</button></li>
        <li><a href="#accessibility">Accessibilité : partiellement conforme</a></li>
      </ul>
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
    </div>
  </footer>
  <dialog class="dialog" id="cookies" aria-labelledby="cookies-title">
    <form method="post">
      <h2 id="cookies-title">Gérer les cookies</h2>
      <label class="check"><input type="checkbox" name="audience">Mesurer la fréquentation du site</label>
      <div class="actions">
        <button class="btn btn-quiet" type="button" command="close" commandfor="cookies">Annuler</button>
        <button class="btn btn-primary" type="submit">Enregistrer</button>
      </div>
    </form>
  </dialog>
</body>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<footer class="page-footer">` | Obligatoire. Enfant direct de `<body>`, juste après `<main>` et jamais dedans : un lecteur d'écran l'annonce alors comme le pied de page du site. |
| `<nav aria-label="Pied de page">` | Facultatif, premier enfant. Les groupes de liens. |
| `<div>` dans le `<nav>` | Un groupe : un titre `<p id>`, puis sa liste, reliée par `aria-labelledby`. |
| `<div>`, dernier enfant | Obligatoire. La ligne du bas : un `<p>`, puis une liste `<ul>`, puis le réglage du thème s'il est ici. |
| `<p>` de la ligne | Obligatoire. Qui publie le site. Le logo est facultatif, avec un `alt` vide. |
| `<a>` | Sans classe. Gris, souligné au survol. |
| `<button class="btn btn-link">` | Pour ce qui ouvre une fenêtre, comme les cookies. Il a l'air des liens voisins. |
| `aria-current` | `page` sur le lien de la page en cours, `true` sur la langue en cours. |
| `lang` et `hreflang` | Obligatoires sur le lien d'une autre langue : le premier la fait bien prononcer, le second dit la langue de la page. |
| `theme` | Facultatif. Le [réglage du thème](theme.md), sur les pages qui n'ont pas de compte. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **PIE-01** | Le même pied de page sur toutes les pages, avec les liens dans le même ordre. | relecture |
| **PIE-02** | Il suit le contenu, ou reste en bas de l'écran si la page est courte. Il ne flotte jamais par-dessus. | test |
| **PIE-03** | Rien d'indispensable n'est seulement ici : ni action principale, ni consigne. | relecture |
| **PIE-04** | L'état normal se tait : pas de « Tout fonctionne ». Un badge signale l'incident. | relecture |
| **PIE-05** | Une langue s'écrit dans sa langue, « Deutsch » et non « Allemand », sans drapeau : un drapeau désigne un pays. | relecture |
| **PIE-06** | Les liens vers un réseau social ou le code source sont écrits en toutes lettres, dans un groupe. Pas de rangée d'icônes. | relecture |
| **PIE-07** | Quatre groupes au plus, de cinq liens au plus. Au-delà, un lien vers une page qui les range. | relecture |

## Ce que la loi demande en France

Rappel, au 29 décembre 2026, et non avis juridique.

- **Accessibilité.** Un organisme soumis au RGAA affiche sur sa page d'accueil « Accessibilité : totalement conforme », « partiellement conforme » ou « non conforme », sans autre formule. Sans audit valide, c'est « non conforme ». Sa page d'accessibilité s'atteint depuis toutes les pages. Voir [les mentions obligatoires](https://accessibilite.numerique.gouv.fr/obligations/mentions-et-pages-obligatoires/).
- **Cookies.** Si le site demande un accord, le moyen de le retirer est visible sur toutes les pages. Voir [les questions-réponses de la CNIL](https://www.cnil.fr/fr/cookies-et-autres-traceurs/regles/cookies/faq). Sans cookie soumis à accord, pas de bouton.
- **Vente en ligne.** Depuis le 19 juin 2026, se rétracter d'un achat passe par une fonction facile à trouver. Ne pas la mettre seulement ici : la placer aussi près de la commande.

## Clavier et lecteurs d'écran

Le pied de page est un repère : un lecteur d'écran y va directement. Chaque liste annonce son titre et son nombre de liens.

Sur téléphone, il est masqué tant que le menu est ouvert, comme le contenu : le focus ne passe pas derrière.

## Sans JavaScript, avec htmx

Tout marche sans script, sauf le réglage du thème, qui reste alors masqué. Le pied de page ne change pas d'un écran à l'autre : aucun fragment n'a à le renvoyer.
