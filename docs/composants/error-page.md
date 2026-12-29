# Page d'erreur

Dire ce qui se passe et quoi faire ensuite, quand la page demandée ne peut pas s'afficher.

<!-- Autres noms : 404 403 500 503 introuvable accès refusé panne maintenance indisponible -->

- **À employer** quand toute la page manque : adresse inconnue, accès refusé, panne, maintenance.
- **Prendre plutôt** un [état vide](empty.md) ou un [message](message.md) quand le reste de la page sert encore, un [récapitulatif d'erreurs](errors.md) pour un formulaire refusé.

La page n'a ni en-tête, ni menu, ni nom de la personne connectée, même quand l'application fonctionne. Le logo dit où l'on est, le bouton dit où aller.

## Page introuvable

```html page error-missing
<body class="error-page">
  <main>
    <div>
      <p class="brand"><img src="/static/logo.svg" width="32" height="32" alt="">Exemple</p>
      <h1>Cette page n’existe pas, ou plus</h1>
      <p>Elle a pu être déplacée ou supprimée. Si vous avez tapé l’adresse, il y manque peut-être un caractère.</p>
      <div class="actions">
        <a class="btn btn-primary" href="/">Aller à l’accueil</a>
        <a class="btn" href="/recherche">Chercher une page</a>
      </div>
    </div>
    <svg class="error-drawing" width="340" height="320" aria-hidden="true"><use href="/static/brume/drawings.svg#missing"/></svg>
  </main>
</body>
```

Sans recherche dans l'application, garder le premier bouton seul. Pour une fiche supprimée, le bouton mène à sa liste : « Voir les personnes ».

## Accès refusé

Dire à qui la page est réservée, et qui peut donner l'accès.

```html page error-locked
<body class="error-page">
  <main>
    <div>
      <p class="brand"><img src="/static/logo.svg" width="32" height="32" alt="">Exemple</p>
      <h1>Vous n’avez pas accès à cette page</h1>
      <p>Elle est réservée aux personnes qui gèrent les groupes. Anne-Sophie de La Rochefoucauld-Montmorency peut vous y donner accès.</p>
      <div class="actions">
        <a class="btn btn-primary" href="/">Aller à l’accueil</a>
        <a class="btn" href="/connexion">Changer de compte</a>
      </div>
    </div>
    <svg class="error-drawing" width="340" height="320" aria-hidden="true"><use href="/static/brume/drawings.svg#locked"/></svg>
  </main>
</body>
```

Une personne qui n'est pas connectée n'a pas d'accès refusé : la mener à la connexion, puis à la page demandée.

## Panne

```html page error-broken
<body class="error-page">
  <main>
    <div>
      <p class="brand"><img src="/static/logo.svg" width="32" height="32" alt="">Exemple</p>
      <h1>L’application ne répond pas</h1>
      <p>Le problème vient de chez nous. Réessayez dans quelques minutes, puis vérifiez que votre dernier enregistrement y est bien.</p>
      <div class="actions">
        <a class="btn btn-primary" href="">Réessayer</a>
        <a class="btn" href="mailto:aide@exemple.fr">Écrire à aide@exemple.fr</a>
      </div>
    </div>
    <svg class="error-drawing" width="340" height="320" aria-hidden="true"><use href="/static/brume/drawings.svg#broken"/></svg>
  </main>
</body>
```

`href=""` redemande l'adresse en cours, avec ses filtres et sans script.

## Maintenance

L'heure de retour fait le titre. Si elle n'est pas connue : « Exemple est en maintenance », et ne rien promettre.

```html page error-waiting
<body class="error-page">
  <main>
    <div>
      <p class="brand"><img src="/static/logo.svg" width="32" height="32" alt="">Exemple</p>
      <h1>De retour vers 14:30</h1>
      <p>Exemple est en maintenance ce mardi 29 décembre, jusque vers 14:30, heure de Paris. Ce que vous avez enregistré est conservé.</p>
      <div class="actions">
        <a class="btn btn-primary" href="">Réessayer</a>
      </div>
    </div>
    <svg class="error-drawing" width="340" height="320" aria-hidden="true"><use href="/static/brume/drawings.svg#waiting"/></svg>
  </main>
</body>
```

## Quand l'application est en panne

Les pages de panne et de maintenance sont des **fichiers fixes, envoyés par le serveur web** (nginx, Caddy…) à la place de l'application. Le fichier entier :

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>L’application ne répond pas | Exemple</title>
  <link rel="stylesheet" href="/static/brume/brume.css">
</head>
<body class="error-page">
  …
</body>
</html>
```

- Le serveur web envoie aussi `/static/`, sans passer par l'application.
- Les adresses commencent par `/`, car la page s'affiche à n'importe quelle adresse.
- Aucun script. La page suit donc le thème de l'appareil, même si la personne en a choisi un autre dans l'application.
- Si même la feuille de style manque, le texte et les liens restent, et le dessin disparaît.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<body class="error-page">` | Obligatoire. Contient un seul `<main>`, sans `page-header`. |
| `<div>`, premier enfant de `<main>` | Obligatoire. Tout le texte, dans l'ordre : marque, titre, explication, actions. |
| `<p class="brand">` | Obligatoire. Le logo, avec un `alt` vide, et le nom de l'application. Pas de lien : le bouton suffit. |
| `<h1>` | Obligatoire. Le même texte commence le `<title>`. |
| `<p>` | Obligatoire. Deux ou trois phrases. |
| `actions` | Obligatoire. Un `btn-primary`, puis un second bouton au plus. |
| `<svg class="error-drawing" width="340" height="320" aria-hidden="true">` | Obligatoire, après le texte. Sur téléphone, il s'affiche au-dessus, ou reste à côté quand l'écran est tenu à l'horizontale. |

| Situation | Dessin | Code de la réponse |
|---|---|---|
| Page introuvable | `drawings.svg#missing` | 404 |
| Accès refusé | `drawings.svg#locked` | 403 |
| Panne | `drawings.svg#broken` | Celui de la panne : 500, 502, 503 ou 504 |
| Maintenance | `drawings.svg#waiting` | 503, avec `Retry-After` si l'heure de retour est connue |

## Règles

| Règle | | Vérification |
|---|---|---|
| **ERR-01** | Le titre dit ce qui se passe avec des mots de tous les jours. Ni code (« 404 »), ni « Erreur », ni « Oups ». | relecture |
| **ERR-02** | Ne pas accuser : « il y manque peut-être un caractère », pas « vous avez mal tapé l'adresse ». Pour une panne, dire que le problème vient de l'application. | relecture |
| **ERR-03** | Le premier bouton dit où il mène ou ce qu'il fait. Un second seulement s'il aide vraiment. | relecture |
| **ERR-04** | Ne promettre que ce qui est sûr : une heure de retour, des données conservées. | relecture |
| **ERR-05** | Les pages de panne et de maintenance ne dépendent pas de l'application : ni script, ni donnée de la personne. | test pour le script, relecture |
| **ERR-06** | Si l'existence de la page est elle-même confidentielle, répondre « page introuvable » au lieu d'un accès refusé. | relecture |
| **ERR-07** | Pas de nouvel essai automatique : la page changerait pendant la lecture. | relecture |

## Clavier et lecteurs d'écran

Le `<title>`, lu à l'arrivée, dit déjà ce qui se passe. Il n'y a ni zone d'annonce, ni focus à déplacer, ni lien d'évitement : le premier appui sur Tab mène au bouton principal. Le dessin n'est pas annoncé.

## Sans JavaScript, avec htmx

Tout marche sans script.

Cette page ne doit pas arriver dans un morceau d'écran. Quand la requête porte l'en-tête `HX-Request-Type: partial`, répondre par un [message](message.md). Une liste prévoit son échec avec `data-failed` : voir l'[attente](spinner.md#variantes-et-états).
