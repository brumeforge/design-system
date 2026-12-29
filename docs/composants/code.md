# Code à usage unique

Saisir ou coller le code court d'une application d'authentification ou d'un message.

<!-- Autres noms : otp 2fa -->

- **À employer** pour un second facteur, ou pour confirmer une adresse.
- **Prendre plutôt** un [champ](field.md) pour un code de secours avec des lettres.

## Exemple

```html demo
<div class="field">
  <label for="code">Code à 6 chiffres</label>
  <p class="hint" id="code-hint">Dans votre application d’authentification.</p>
  <input class="input input-code" id="code" name="code" inputmode="numeric" autocomplete="one-time-code" aria-describedby="code-hint" required>
</div>
```

## En erreur

Le serveur renvoie le champ vide : le code refusé ne servira plus.

```html demo
<div class="field">
  <label for="old-code">Code à 6 chiffres</label>
  <input class="input input-code" id="old-code" name="old-code" inputmode="numeric" autocomplete="one-time-code" required aria-invalid="true" aria-describedby="old-code-error">
  <p class="error" id="old-code-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Ce code a expiré. Saisissez le suivant.
  </p>
</div>
```

## Contrat

Le [champ](field.md) donne l'étiquette, l'aide et l'erreur. S'y ajoutent :

| Classe ou attribut | Rôle |
|---|---|
| `input-code` | Avec `input`. Agrandit les chiffres, leur donne une largeur fixe et les centre. |
| `inputmode="numeric"` | Ouvre le clavier à chiffres d'un téléphone. Jamais `type="number"`, qui perd les zéros du début. |
| `autocomplete="one-time-code"` | Le téléphone propose le code reçu. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHP-05** | Un code tient dans un seul champ, qui accepte le collage. | test |
| **CHP-14** | Le serveur retire les espaces et les tirets avant de vérifier. Pas de `maxlength` : « 204 815 » serait coupé. | relecture |
| **CHP-15** | L'étiquette dit combien de chiffres sont attendus. | relecture |

Pas de case par chiffre : un lecteur d'écran annoncerait autant de champs, et un espacement du texte modifié par la personne décalerait les chiffres.

## Sans JavaScript, avec htmx

Rien à régler : c'est un champ ordinaire.
