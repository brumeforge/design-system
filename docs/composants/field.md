# Champ

Saisir un texte ou choisir dans une liste, avec une étiquette, une aide et une erreur.

<!-- Autres noms : input textarea select formulaire saisie -->

- **À employer** pour un texte court, un texte long, ou un choix parmi cinq options ou plus.
- **Prendre plutôt** le [mot de passe](password.md), le [code à usage unique](code.md), la [date ou l'heure](date.md), des [boutons radio](check.md) jusqu'à quatre options, le [champ avec suggestions](suggest.md) au-delà d'une vingtaine, un [choix segmenté](segmented.md) pour changer une vue.

## Exemple

```html demo
<div class="field">
  <label for="name">Nom affiché</label>
  <input class="input" id="name" name="name" autocomplete="name" required>
</div>
```

## Variantes

Avec une **aide**, courte et sans lien.

```html demo
<div class="field">
  <label for="address">Adresse de l’espace</label>
  <p class="hint" id="address-hint">La changer coupe les liens déjà envoyés.</p>
  <input class="input" id="address" name="address" type="url" aria-describedby="address-hint" required>
</div>
```

Un **texte long**, ici facultatif.

```html demo
<div class="field">
  <label for="welcome">Mot d’accueil <span class="optional">(facultatif)</span></label>
  <textarea class="input" id="welcome" name="welcome"></textarea>
</div>
```

Une **liste**.

```html demo
<div class="field">
  <label for="zone">Fuseau horaire</label>
  <select class="input" id="zone" name="zone">
    <option value="Europe/Paris">Paris (UTC+1)</option>
    <option value="Indian/Reunion">La Réunion (UTC+4)</option>
  </select>
</div>
```

## États

**En erreur.** Le serveur renvoie le champ avec la saisie, `aria-invalid` et le message.

```html demo
<div class="field">
  <label for="email">Adresse e-mail</label>
  <input class="input" id="email" name="email" type="email" value="camille" required aria-invalid="true" aria-describedby="email-error">
  <p class="error" id="email-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Complétez l’adresse e-mail, par exemple nom@exemple.fr
  </p>
</div>
```

**En lecture seule.** La valeur se lit et se copie, mais ne se modifie pas.

```html demo
<div class="field">
  <label for="identifier">Identifiant</label>
  <input class="input" id="identifier" value="esp_7KQF4MRN" readonly>
</div>
```

**Désactivé.** L'aide dit pourquoi.

```html demo
<div class="field">
  <label for="domain">Domaine</label>
  <p class="hint" id="domain-hint">Fixé par la configuration du serveur.</p>
  <input class="input" id="domain" value="associations.example" disabled aria-describedby="domain-hint">
</div>
```

## Contrat

| Classe, élément ou attribut | Rôle |
|---|---|
| `<div class="field">` | Obligatoire. Contient, dans l'ordre : étiquette, aide, contrôle, erreur. Pour un groupe de [cases ou de boutons radio](check.md), c'est un `<fieldset>`. |
| `<label for="…">` | Obligatoire, sans classe. |
| `optional` | La mention « (facultatif) », dans l'étiquette ou la légende. |
| `hint` | L'aide. Son `id` est dans `aria-describedby`. |
| `input` | Obligatoire sur `<input>`, `<textarea>` et `<select>`. |
| `error` | Le message d'erreur. Son `id` est aussi dans `aria-describedby`, après celui de l'aide. L'icône, puis le texte, dans un `<span>` s'il contient un lien. |
| `aria-invalid="true"` | Dessine l'erreur. À ne pas mettre sur un champ juste. |
| `required`, `type`, `minlength`… | Les règles que le navigateur connaît. `brume.js` s'en sert pour savoir si la correction suffit. |
| `novalidate` | Sur le `<form>` : le navigateur n'affiche pas ses propres bulles. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHP-01** | Chaque champ a une étiquette visible. Un texte d'exemple (`placeholder`) ne la remplace pas. | axe, relecture |
| **CHP-02** | Aucune erreur avant l'envoi. Elle s'efface dès la correction. | test |
| **CHP-03** | Une erreur nomme le champ et dit comment corriger, sans « invalide » ni « Veuillez ». À l'envoi, un [récapitulatif](errors.md) reçoit le focus. | relecture |
| **CHP-04** | Les champs facultatifs sont signalés, pas les obligatoires. | relecture |
| **CHP-07** | Un champ sur la personne porte le bon `autocomplete` : `name`, `email`, `username`… | relecture |
| **CHP-08** | Pas de `maxlength` : il coupe un texte collé sans le dire. Le serveur contrôle la longueur. | relecture |
| **CHP-09** | Un champ désactivé dit pourquoi dans son aide. Si la valeur est utile à copier, prendre `readonly`. | relecture |

## Clavier et lecteurs d'écran

Le comportement est celui du navigateur. L'aide et l'erreur sont lues après l'étiquette, grâce à `aria-describedby`. Tab saute un champ désactivé, pas un champ en lecture seule.

## Sans JavaScript, avec htmx

Sans script, l'erreur reste affichée jusqu'au prochain envoi.

Avec `brume.js`, l'erreur disparaît quand la saisie respecte les attributs du champ. Une règle que seul le serveur connaît (un nom déjà pris) s'efface à la première modification, et le serveur la vérifie de nouveau à l'envoi. Rien à régler pour un champ inséré plus tard.
