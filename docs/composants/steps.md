# Étapes d'un parcours

Dire où l'on en est dans une tâche en plusieurs écrans, et ce qui reste.

- **À employer** quand une étape dépend de la précédente : relier une application, puis l'essayer.
- **Prendre plutôt** un [formulaire à sections](form.md#formulaire-long) quand les réponses ne dépendent pas les unes des autres, même s'il est long.

## Exemple

Un écran complet, avec le menu en haut : les étapes se rangent en colonne, à gauche du formulaire.

```html page steps-page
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
        </ul>
      </nav>
      <a class="account" href="#account">
        <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#user-circle"/></svg>
        Camille Roussel
      </a>
    </div>
  </header>
  <main id="content">
    <h1>Relier une application</h1>
    <div class="steps-layout">
      <nav class="steps" aria-labelledby="steps">
        <p id="steps">Étape 3 sur 4</p>
        <ol>
          <li><a href="#step-1">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg>
            <span><span class="visually-hidden">Terminée : </span>Application</span>
          </a></li>
          <li><a href="#step-2">
            <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg>
            <span><span class="visually-hidden">Terminée : </span>Adresses de retour</span>
          </a></li>
          <li aria-current="step"><span>Groupes</span></li>
          <li><span>Essai</span></li>
        </ol>
      </nav>
      <form class="form" method="post" novalidate>
        <h2>Qui peut ouvrir l’agenda partagé&nbsp;?</h2>
        <div class="fields">
          <fieldset class="field">
            <legend>Groupes autorisés</legend>
            <label class="check"><input type="checkbox" name="group" value="office" checked>Bureau</label>
            <label class="check"><input type="checkbox" name="group" value="saturday">Bénévoles du samedi</label>
          </fieldset>
        </div>
        <div class="actions">
          <button class="btn btn-primary" type="submit">Continuer</button>
          <button class="btn" type="submit" name="to" value="previous">Étape précédente</button>
          <a class="btn btn-quiet" href="#applications">Abandonner</a>
        </div>
      </form>
    </div>
  </main>
</body>
```

La place des étapes suit le menu de la [mise en page](page.md), sans rien changer au HTML :

| Menu de l'application | Étapes |
|---|---|
| En haut, `page-top` | En colonne, à gauche du formulaire. L'étape en cours porte une pastille. |
| À gauche, `page-side`, ou page sans menu | En ligne, au-dessus du formulaire. L'étape en cours porte un trait bleu. |
| Peu de place, sur un téléphone par exemple | « Étape 3 sur 4 » et un trait par étape. Le titre de l'écran dit le nom de l'étape. |

## Variantes et états

**Première étape.** Rien n'est encore fait, il n'y a donc aucun lien.

```html demo
<nav class="steps" aria-labelledby="steps-first">
  <p id="steps-first">Étape 1 sur 3</p>
  <ol>
    <li aria-current="step"><span>Application</span></li>
    <li><span>Groupes</span></li>
    <li><span>Essai</span></li>
  </ol>
</nav>
```

**Étape qui ne se rouvre pas.** La coche reste, le lien devient un `<span>`.

```html demo
<nav class="steps" aria-labelledby="steps-closed">
  <p id="steps-closed">Étape 3 sur 3</p>
  <ol>
    <li><span>
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg>
      <span><span class="visually-hidden">Terminée : </span>Mot de passe</span>
    </span></li>
    <li><span>
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg>
      <span><span class="visually-hidden">Terminée : </span>Codes de secours</span>
    </span></li>
    <li aria-current="step"><span>Clé d’accès</span></li>
  </ol>
</nav>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<div class="steps-layout">` | Obligatoire, enfant direct de `<main>`. Contient les étapes, puis le [formulaire](form.md) ou le contenu de l'étape. |
| `<nav class="steps" aria-labelledby>` | Obligatoire. Son nom est la phrase « Étape 3 sur 4 ». |
| `<p id>` | Obligatoire, premier enfant. Visible en colonne et quand la place manque, toujours lu par un lecteur d'écran. |
| `<ol>`, `<li>` | Une étape par `<li>`, dans l'ordre. Le numéro s'ajoute tout seul. |
| `aria-current="step"` | Sur le `<li>` de l'étape en cours, et lui seul. Il dessine la marque, et tout ce qui le précède devient « fait ». |
| `<a href>` ou `<span>` | Obligatoire, seul enfant du `<li>`. Un lien pour une étape faite que l'on peut rouvrir, un `<span>` sinon. |
| Icône `check` et « Terminée : » | Obligatoires dans chaque étape faite. La coche remplace le numéro. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **ETP-01** | Des étapes seulement si l'une dépend de l'autre. Sinon, un seul formulaire à sections. | relecture |
| **ETP-02** | De trois à cinq étapes, nommées en un à trois mots. Au-delà, raccourcir le parcours. | relecture |
| **ETP-03** | Une seule étape porte `aria-current`, et l'on voit laquelle dans les deux thèmes et en contraste élevé. | test |
| **ETP-04** | Une étape à venir n'est jamais un lien. | relecture |
| **ETP-05** | Le `<h1>` nomme le parcours et ne change pas. Un `<h2>` dit ce que demande l'étape : sur un téléphone, lui seul la nomme. | relecture |
| **ETP-06** | « Étape précédente » est un bouton du formulaire, pour garder ce qui est saisi. Un lien vers une étape faite, lui, quitte l'écran sans rien envoyer. | relecture |
| **ETP-07** | Le nombre d'étapes ne change pas en cours de route. | relecture |
| **ETP-08** | Une fois tout terminé, les étapes disparaissent : l'écran dit le résultat et la suite. | relecture |

## Clavier et lecteurs d'écran

Tab passe par les étapes faites, puis par le formulaire. Quand la place manque, leur nom est masqué à l'écran mais reste lu, et un lien apparaît sous les traits quand le clavier l'atteint.

Le `<title>` de la page commence par l'étape, « Étape 3 sur 4 : Groupes », pour l'entendre dès l'arrivée.

## Sans JavaScript, avec htmx

Tout fonctionne sans script : chaque étape est une page, avec son adresse. Le bouton Retour du navigateur revient alors à l'étape d'avant. Une erreur de saisie renvoie la même étape, avec le [récapitulatif d'erreurs](errors.md).

Avec htmx, une réponse 422 remplace le `<form>` seul. Pour changer d'étape, charger la page entière.
