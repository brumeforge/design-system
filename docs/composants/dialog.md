# Fenêtre

Demander une décision ou une courte saisie sans quitter la page.

<!-- Autres noms : modale popup popin confirmation dialogue -->

- **À employer** pour confirmer une action, poser une à trois questions, donner une information à garder.
- **Prendre plutôt** une page au-delà de trois questions ou s'il faut une adresse à partager, un [message](message.md) pour dire qu'une action a réussi, rien du tout quand l'action peut s'annuler.

## Exemple

Une suppression définitive. Le bouton de la page ouvre la fenêtre, qui demande de saisir le nom.

```html demo
<button class="btn" type="button" command="show-modal" commandfor="delete">Supprimer le groupe</button>

<dialog class="dialog" id="delete" aria-labelledby="delete-title" aria-describedby="delete-text">
  <form method="post" novalidate>
    <h2 id="delete-title">Supprimer le groupe Médias ?</h2>
    <p id="delete-text">6 personnes perdront l’accès à Films et séries et à Photos. Leurs comptes restent en place. Cette suppression est définitive.</p>
    <div class="field">
      <label for="delete-name">Saisissez « Médias » pour confirmer</label>
      <input class="input" id="delete-name" name="name" autocomplete="off" required>
    </div>
    <div class="actions">
      <button class="btn btn-quiet" type="button" command="close" commandfor="delete">Garder le groupe</button>
      <button class="btn btn-danger" type="submit" data-busy="Suppression">Supprimer le groupe</button>
    </div>
  </form>
</dialog>
```

## Variantes et états

**Confirmation simple**, pour une action gênante que l'on peut refaire. Sans champ, le focus arrive sur le premier bouton, celui qui ne change rien.

```html demo
<button class="btn" type="button" command="show-modal" commandfor="remove">Retirer la clé</button>

<dialog class="dialog" id="remove" aria-labelledby="remove-title" aria-describedby="remove-text">
  <form method="post">
    <h2 id="remove-title">Retirer « Clé de secours rangée dans le tiroir de l’entrée » ?</h2>
    <p id="remove-text">Cette clé ne permettra plus de se connecter. Il vous restera une clé d’accès, « Ordinateur du bureau ».</p>
    <div class="actions">
      <button class="btn btn-quiet" type="button" command="close" commandfor="remove">Garder la clé</button>
      <button class="btn btn-danger" type="submit" data-busy="Retrait">Retirer la clé</button>
    </div>
  </form>
</dialog>
```

**Courte saisie**, d'une à trois questions. Le titre suffit : pas de phrase d'introduction.

```html demo
<button class="btn" type="button" command="show-modal" commandfor="invite">Inviter une personne</button>

<dialog class="dialog" id="invite" aria-labelledby="invite-title">
  <form method="post" novalidate>
    <h2 id="invite-title">Inviter une personne dans Médias</h2>
    <div class="field">
      <label for="invite-email">Adresse e-mail</label>
      <input class="input" id="invite-email" name="email" type="email" autocomplete="off" required>
    </div>
    <div class="field">
      <label for="invite-role">Rôle</label>
      <select class="input" id="invite-role" name="role">
        <option value="member">Membre</option>
        <option value="manager">Administre le groupe</option>
      </select>
    </div>
    <div class="field">
      <label for="invite-note">Mot d’accueil <span class="optional">(facultatif)</span></label>
      <textarea class="input" id="invite-note" name="note"></textarea>
    </div>
    <div class="actions">
      <button class="btn btn-quiet" type="button" command="close" commandfor="invite">Annuler</button>
      <button class="btn btn-primary" type="submit" data-busy="Envoi">Envoyer l’invitation</button>
    </div>
  </form>
</dialog>
```

**Information à garder**, affichée une seule fois. `closedby="none"` empêche la touche Échap de la fermer. Les [codes](codes.md) ont leur fiche.

```html demo
<button class="btn" type="button" command="show-modal" commandfor="backup">Voir les nouveaux codes</button>

<dialog class="dialog" id="backup" closedby="none" aria-labelledby="backup-title" aria-describedby="backup-text">
  <form method="dialog">
    <h2 id="backup-title">Vos codes de secours</h2>
    <p id="backup-text">Ils remplacent votre second facteur si vous perdez votre téléphone. Chaque code sert une seule fois. Ils ne seront plus affichés.</p>
    <ul class="codes" id="backup-codes">
      <li><code>7KQF-4MRN</code></li>
      <li><code>X2PD-9HTW</code></li>
      <li><code>B6VC-3JLG</code></li>
      <li><code>N8RY-5SKE</code></li>
      <li><code>4TZM-QW7A</code></li>
      <li><code>H9FL-2XDP</code></li>
    </ul>
    <div class="actions">
      <button class="btn" type="button" data-copy="backup-codes" data-copied="Codes copiés">
        <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>
        Copier les codes
      </button>
      <p class="visually-hidden" role="status"></p>
      <button class="btn btn-primary" type="submit">J’ai rangé ces codes</button>
    </div>
  </form>
</dialog>
```

**Saisie refusée.** Le serveur renvoie le `<form>` avec l'erreur sous le [champ](field.md), sans récapitulatif : avec trois questions au plus, tout est sous les yeux. Ajouter `autofocus` au premier champ en erreur, absent de l'exemple.

```html demo
<button class="btn" type="button" command="show-modal" commandfor="refused">Supprimer le groupe, nom refusé</button>

<dialog class="dialog" id="refused" aria-labelledby="refused-title" aria-describedby="refused-text">
  <form method="post" novalidate>
    <h2 id="refused-title">Supprimer le groupe Médias ?</h2>
    <p id="refused-text">6 personnes perdront l’accès à Films et séries et à Photos. Cette suppression est définitive.</p>
    <div class="field">
      <label for="refused-name">Saisissez « Médias » pour confirmer</label>
      <input class="input" id="refused-name" name="name" value="Medias" autocomplete="off" required aria-invalid="true" aria-describedby="refused-error">
      <p class="error" id="refused-error">
        <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
        Le nom ne correspond pas : saisissez Médias, avec l’accent
      </p>
    </div>
    <div class="actions">
      <button class="btn btn-quiet" type="button" command="close" commandfor="refused">Garder le groupe</button>
      <button class="btn btn-danger" type="submit" data-busy="Suppression">Supprimer le groupe</button>
    </div>
  </form>
</dialog>
```

## Contrat

| Élément ou attribut | Rôle |
|---|---|
| `<dialog class="dialog" id="…">` | Obligatoire. Pas d'attribut `open` : la page resterait active derrière. |
| `aria-labelledby` | Obligatoire. L'`id` du titre. |
| `aria-describedby` | L'`id` de la phrase qui dit la conséquence, pour qu'elle soit lue à l'ouverture. |
| `<form>` | Obligatoire, seul enfant de la fenêtre, sans classe. `method="dialog"` quand rien ne part au serveur : l'envoi ferme la fenêtre, et le bouton ne porte pas `data-busy`. |
| `<h2>` | Obligatoire, premier enfant du formulaire. |
| `command="show-modal"`, `commandfor="…"` | Sur le bouton qui ouvre, avec l'`id` de la fenêtre. |
| `command="close"`, `commandfor="…"` | Sur le bouton qui renonce. Toujours `type="button"`. |
| `closedby="none"` | Seulement pour une information qui ne sera plus affichée. |
| `actions` | Obligatoire, à la fin. Le [groupe d'actions](actions.md), avec le bouton principal en dernier. |

La fenêtre est au centre de l'écran, sur 480 px au plus, même sur un téléphone. Plus haute que l'écran, elle défile en entier.

## Règles

| Règle | | Vérification |
|---|---|---|
| **FEN-01** | Derrière une fenêtre, la page se voile de brume, elle ne noircit pas. | relecture |
| **FEN-02** | Une à trois questions : fenêtre. Au-delà, ou s'il faut une adresse à partager : page. | relecture |
| **FEN-03** | Action réversible : agir, puis proposer « Annuler ». Irréversible : nommer l'objet, dire la conséquence, faire saisir le nom. Le serveur vérifie le nom. | relecture |
| **FEN-04** | Échap ferme, et le focus revient au bouton d'ouverture. Seule exception : une information affichée une seule fois. | test |
| **FEN-05** | Un clic à côté ne ferme rien : une saisie serait perdue. Seule exception : la [recherche rapide](search.md). | test |
| **FEN-06** | Pas de croix. Un bouton dit comment sortir : « Garder le groupe » plutôt que « Non », « Annuler » pour une saisie. | relecture |
| **FEN-07** | Le bouton principal reprend le verbe du titre, et reste actif même si la saisie est fausse. | relecture |
| **FEN-08** | Une fenêtre n'en ouvre pas une autre. | relecture |

## Clavier et lecteurs d'écran

Le focus entre dans la fenêtre, sur le premier champ ou le premier bouton, et la page derrière n'est plus atteignable. Le titre puis la conséquence sont lus à l'ouverture. Entrée dans un champ envoie le formulaire.

## Sans JavaScript, avec htmx

L'ouverture et la fermeture sont celles du navigateur, sans script. Pour les navigateurs d'avant 2026, `brume.js` prend le relais. Inséré plus tard, tout marche sans réglage.

Avec htmx, le `<form>` porte `hx-post` et `hx-swap="outerHTML"` : une réponse 422 le remplace, et la fenêtre reste ouverte. Après un succès, le serveur répond avec l'en-tête `HX-Redirect`. Une redirection ordinaire (303) mettrait la page d'arrivée dans la fenêtre.

Sans htmx, une saisie refusée revient dans une page ordinaire, qui porte le même formulaire hors de toute fenêtre : renvoyée dans un `<dialog>`, l'erreur resterait cachée.

Fermer la fenêtre n'annule pas un envoi déjà parti.
