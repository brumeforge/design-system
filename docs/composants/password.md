# Mot de passe

Saisir un mot de passe, avec la possibilité de le relire.

<!-- Autres noms : mdp -->

- **À employer** pour se connecter, choisir ou changer un mot de passe.
- **Prendre plutôt** un [code à usage unique](code.md) pour un second facteur, un [champ](field.md) pour une clé que l'on doit pouvoir relire à tout moment.

## Exemple

```html demo
<div class="field">
  <label for="password">Mot de passe</label>
  <div class="password">
    <input class="input" id="password" name="password" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required>
    <button type="button" data-password-toggle="Masquer">Afficher<span class="visually-hidden"> le mot de passe</span></button>
  </div>
</div>
```

## Nouveau mot de passe, en erreur

```html demo
<div class="field">
  <label for="new-password">Nouveau mot de passe</label>
  <p class="hint" id="new-password-hint">15 caractères au moins. Une phrase convient.</p>
  <div class="password">
    <input class="input" id="new-password" name="new-password" type="password" autocomplete="new-password" autocapitalize="none" spellcheck="false" minlength="15" required aria-invalid="true" aria-describedby="new-password-hint new-password-error">
    <button type="button" data-password-toggle="Masquer">Afficher<span class="visually-hidden"> le mot de passe</span></button>
  </div>
  <p class="error" id="new-password-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Choisissez un mot de passe de 15 caractères au moins
  </p>
</div>
```

## Contrat

Le [champ](field.md) donne l'étiquette, l'aide et l'erreur. S'y ajoutent :

| Classe ou attribut | Rôle |
|---|---|
| `<div class="password">` | Obligatoire. Dessine le cadre autour du champ et du bouton. |
| `data-password-toggle` | Obligatoire sur le bouton. Sa valeur est le libellé de l'autre état ; `brume.js` les échange. |
| Libellé du bouton | Le texte visible, posé directement au début du bouton et sur une seule ligne, puis la suite dans un `visually-hidden`. |
| `disabled` | Sur le champ seulement : le bouton disparaît avec lui. |
| `autocomplete` | `current-password` pour se connecter, `new-password` pour en choisir un. |
| `autocapitalize`, `spellcheck` | Sans eux, le navigateur corrige un mot de passe affiché, ou l'envoie à un correcteur en ligne. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHP-10** | Le mot de passe est masqué à l'affichage de la page et de nouveau à l'envoi. | test |
| **CHP-11** | Le collage et les gestionnaires de mots de passe ne sont jamais bloqués. | relecture |
| **CHP-12** | La seule règle demandée est une longueur, annoncée avant la saisie. Pas de deuxième champ de confirmation : « Afficher » le remplace. | relecture |
| **CHP-13** | Après une erreur, le serveur renvoie le champ vide. | relecture |

## Clavier et lecteurs d'écran

Tab passe du champ au bouton. Entrée ou Espace affiche ou masque, et le focus reste sur le bouton, dont le nom devient « Masquer le mot de passe ».

## Sans JavaScript, avec htmx

Sans script, le bouton n'est pas affiché et le champ fonctionne. Inséré plus tard, le bouton marche sans réglage.
