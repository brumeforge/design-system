# Message

Dire ce qui s'est passé, ou ce qui ne va pas, puis quoi faire.

<!-- Autres noms : alerte notification toast bandeau -->

- **À employer** pour le résultat d'une action qui ne se voit pas à l'écran, une panne, une situation qui demande une décision.
- **Prendre plutôt** un [badge](badge.md) pour l'état d'une ligne, le texte d'erreur du champ pour une erreur de saisie, une [fenêtre](dialog.md) pour confirmer une action. Rien du tout quand le résultat se voit déjà.

## Exemple

```html demo
<div class="message message-success">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#circle-check"/></svg>
  <div>
    <p><strong>Clé d’accès ajoutée</strong></p>
    <p>Vous pouvez maintenant vous connecter avec ce téléphone.</p>
  </div>
</div>
```

## Variantes et états

**Information** : une nouvelle qui ne presse pas.

```html demo
<div class="message message-info">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#info-circle"/></svg>
  <div>
    <p><strong>Une mise à jour est prête</strong></p>
    <p>L’application sera indisponible environ une minute. <a href="#exemple">Choisir quand l’installer</a></p>
  </div>
</div>
```

**Avertissement** : quelque chose ne marchera pas si l'on ne fait rien.

```html demo
<div class="message message-warning">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-triangle"/></svg>
  <div>
    <p><strong>L’envoi d’e-mails n’est pas réglé</strong></p>
    <p>Les invitations ne partiront pas. <a href="#exemple">Régler l’envoi d’e-mails</a></p>
  </div>
</div>
```

**Erreur** : quelque chose a échoué.

```html demo
<div class="message message-danger">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
  <div>
    <p><strong>Les photos ne répondent plus depuis 14:10</strong></p>
    <p>Les autres applications fonctionnent. <a href="#exemple">Voir le journal</a></p>
  </div>
</div>
```

**Une seule phrase**, quand elle dit tout.

```html demo
<div class="message message-success">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#circle-check"/></svg>
  <div><p>Votre mot de passe est changé.</p></div>
</div>
```

**Avec un [bouton](btn.md)**, pour agir sans quitter la page. Il se place après le texte, seul ou dans son formulaire. Il s'affiche à droite, ou sous le texte si la place manque.

```html demo
<div class="message message-danger">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
  <div>
    <p><strong>La sauvegarde de cette nuit a échoué</strong></p>
    <p>Le disque est plein. Les sauvegardes précédentes restent lisibles.</p>
  </div>
  <button class="btn" type="button">Relancer la sauvegarde</button>
</div>
```

## Contrat

| Élément ou classe | Rôle |
|---|---|
| `message` | Obligatoire. |
| `message-info`, `message-success`, `message-warning`, `message-danger` | Obligatoire, une seule à la fois. |
| `<svg class="icon" aria-hidden="true">` | Obligatoire, en premier. Dans l'ordre des classes ci-dessus : `info-circle`, `circle-check`, `alert-triangle`, `alert-circle`. |
| `<div>` | Obligatoire, juste après l'icône. Contient tout le texte. |
| `<p><strong>` | Le titre. Facultatif si une phrase suffit. |
| `<button>`, `<a class="btn">` ou `<form>` | Facultatif, juste après le `<div>`. Un seul. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **MSG-01** | Un message dit ce qui s'est passé, puis quoi faire. | relecture |
| **MSG-02** | Aucune erreur ni information utile dans un message qui disparaît seul. | relecture |
| **MSG-03** | Résultat déjà visible à l'écran : pas de message en plus. | relecture |
| **MSG-04** | Le texte suffit pour comprendre, sans la couleur ni l'icône. | relecture |
| **MSG-05** | Un bouton agit, et il n'y en a qu'un. Un lien mène ailleurs. | relecture |
| **MSG-06** | Pas de croix pour fermer : le message part quand la situation change. | relecture |
| **MSG-07** | Un message est annoncé une seule fois : par la zone, par le focus ou par le titre de la page. | relecture |

## Clavier et lecteurs d'écran

L'annonce dépend de la façon dont le message arrive.

| Situation | À faire |
|---|---|
| Il arrive sans changer de page | L'insérer dans une zone `role="status"` déjà présente. Il est lu sans déplacer la personne. |
| Il remplace le bouton que l'on vient d'activer | Lui donner le focus, avec `tabindex="-1"` et `autofocus`, hors d'une zone d'annonce. Sinon, la personne au clavier repart du début de la page. |
| Une nouvelle page s'affiche | Commencer le titre de la page par le message : `<title>Clé d’accès ajoutée \| Sécurité</title>`. Le placer en haut du contenu, sans zone ni focus. |
| Il décrit une situation qui dure | Ne rien ajouter. Il est lu à sa place. |
| Attendre ferait perdre du travail | Employer une zone `role="alert"`, qui coupe la lecture. Par exemple, une session qui va expirer. |

La zone est vide au chargement et reste dans la page :

```html
<div id="messages" role="status" aria-atomic="true"></div>
```

- Ne changer que son contenu, jamais la zone elle-même.
- Ne pas la masquer quand elle est vide, ni avec `hidden` ni avec `display: none` : le premier message ne serait pas annoncé.
- Un seul message à la fois : le nouveau remplace l'ancien.

## Sans JavaScript, avec htmx

Sans script, la page suivante contient le message, et son titre l'annonce.

Avec htmx, la réponse remplit la zone, en plus de son contenu habituel :

```html
<div id="messages" hx-swap-oob="innerHTML">
  <div class="message message-success">…</div>
</div>
```

Sans htmx, un script qui remplace le bouton activé appelle lui-même `focus()` sur le message : `autofocus` ne suffit pas toujours après le chargement.
