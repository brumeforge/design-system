# Date et heure

Saisir une date, une heure, ou les deux, dans un formulaire.

<!-- Autres noms : calendrier datepicker jour naissance anniversaire échéance horaire time -->

- **À employer** pour une valeur que le formulaire enregistre : une échéance, un rendez-vous, une naissance.
- **Prendre plutôt** une [période](period.md) pour choisir ce qu'une liste ou un graphique montre, une [liste](field.md) pour des créneaux fixes, des [boutons radio](check.md) pour quelques durées, « 7 jours » ou « 30 jours ».

Tout part d'une question : la personne **cherche-t-elle** la date, ou la **connaît-elle** déjà ?

| La date | Exemples | Ce qu'il faut |
|---|---|---|
| Proche, on la choisit | échéance, rendez-vous, rappel | `date`, avec un calendrier |
| Connue, on la tape | naissance, date sur un papier | `date-parts`, trois champs |

Un début et une fin à enregistrer sont deux champs `date`, pas une période.

## Exemple

```html demo
<div class="field">
  <label for="closing">Fin des inscriptions</label>
  <p class="hint" id="closing-hint">Au plus tard le 29 décembre 2027.</p>
  <div class="date">
    <input class="input" type="date" id="closing" name="closing" value="2027-01-15" min="2026-12-29" max="2027-12-29" aria-describedby="closing-hint closing-words" required>
    <span class="date-words" id="closing-words"></span>
    <button type="button" popovertarget="closing-calendar" aria-label="Ouvrir le calendrier"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#calendar"/></svg></button>
    <div class="panel date-panel" popover id="closing-calendar" role="dialog" aria-label="Fin des inscriptions">
      <div class="calendar">
        <button type="button" data-month-step="-1" aria-label="Mois précédent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
        <button type="button" data-month-step="1" aria-label="Mois suivant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
      </div>
    </div>
  </div>
</div>
```

Le script dessine le calendrier et écrit le jour en lettres : une date mal comprise se voit tout de suite.

## Variantes

**Une date et une heure.** Deux champs, chacun avec son étiquette, dans un `<fieldset>`.

```html demo
<fieldset class="field">
  <legend>Début de l’atelier</legend>
  <div class="date-time">
    <div>
      <label for="start-day">Jour</label>
      <div class="date">
        <input class="input" type="date" id="start-day" name="start-day" value="2027-01-23" aria-describedby="start-words" required>
        <span class="date-words" id="start-words"></span>
        <button type="button" popovertarget="start-calendar" aria-label="Ouvrir le calendrier"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#calendar"/></svg></button>
        <div class="panel date-panel" popover id="start-calendar" role="dialog" aria-label="Début de l’atelier">
          <div class="calendar">
            <button type="button" data-month-step="-1" aria-label="Mois précédent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
            <button type="button" data-month-step="1" aria-label="Mois suivant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
          </div>
        </div>
      </div>
    </div>
    <div>
      <label for="start-hour">Heure</label>
      <input class="input input-time" type="time" id="start-hour" name="start-hour" value="14:30" required>
    </div>
  </div>
</fieldset>
```

**Une heure seule.**

```html demo
<div class="field">
  <label for="reminder">Heure du rappel</label>
  <input class="input input-time" type="time" id="reminder" name="reminder" value="18:45" required>
</div>
```

**Une date connue.** Trois champs de texte, sans calendrier ni script : remonter soixante ans mois par mois n'a pas de sens.

```html demo
<fieldset class="field" aria-describedby="birth-hint">
  <legend>Date de naissance</legend>
  <p class="hint" id="birth-hint">Par exemple 27 3 1958.</p>
  <div class="date-parts">
    <div><label for="birth-day">Jour</label><input class="input" id="birth-day" name="birth-day" inputmode="numeric" autocomplete="bday-day" required></div>
    <div><label for="birth-month">Mois</label><input class="input" id="birth-month" name="birth-month" inputmode="numeric" autocomplete="bday-month" required></div>
    <div><label for="birth-year">Année</label><input class="input" id="birth-year" name="birth-year" inputmode="numeric" autocomplete="bday-year" required></div>
  </div>
</fieldset>
```

## États

**En erreur.** Seule la partie fausse porte `aria-invalid`, et le message la nomme.

```html demo
<fieldset class="field" aria-describedby="member-hint">
  <legend>Date de naissance</legend>
  <p class="hint" id="member-hint">Par exemple 27 3 1958.</p>
  <div class="date-parts">
    <div><label for="member-day">Jour</label><input class="input" id="member-day" name="member-day" inputmode="numeric" autocomplete="bday-day" value="31" required aria-invalid="true" aria-describedby="member-error"></div>
    <div><label for="member-month">Mois</label><input class="input" id="member-month" name="member-month" inputmode="numeric" autocomplete="bday-month" value="2" required></div>
    <div><label for="member-year">Année</label><input class="input" id="member-year" name="member-year" inputmode="numeric" autocomplete="bday-year" value="1958" required></div>
  </div>
  <p class="error" id="member-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Corrigez le jour : février 1958 a 28 jours
  </p>
</fieldset>
```

**Hors des bornes.** L'erreur redonne la borne.

```html demo
<div class="field">
  <label for="renewal">Fin de l’adhésion</label>
  <p class="hint" id="renewal-hint">Au plus tard le 31 décembre 2027.</p>
  <div class="date">
    <input class="input" type="date" id="renewal" name="renewal" value="2028-01-15" min="2026-12-29" max="2027-12-31" required aria-invalid="true" aria-describedby="renewal-hint renewal-words renewal-error">
    <span class="date-words" id="renewal-words"></span>
    <button type="button" popovertarget="renewal-calendar" aria-label="Ouvrir le calendrier"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#calendar"/></svg></button>
    <div class="panel date-panel" popover id="renewal-calendar" role="dialog" aria-label="Fin de l’adhésion">
      <div class="calendar">
        <button type="button" data-month-step="-1" aria-label="Mois précédent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
        <button type="button" data-month-step="1" aria-label="Mois suivant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
      </div>
    </div>
  </div>
  <p class="error" id="renewal-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Choisissez une date jusqu’au 31 décembre 2027
  </p>
</div>
```

`disabled` et `readonly` se posent sur l'`<input>` : le bouton du calendrier disparaît.

## Contrat

Le [champ](field.md) donne l'étiquette, l'aide et l'erreur. S'y ajoutent :

| Classe ou attribut | Rôle |
|---|---|
| `<div class="date">` | Obligatoire autour d'une date à choisir. Contient, dans l'ordre : l'`<input type="date">`, `date-words`, le bouton et son panneau. |
| `value`, `min`, `max` | Sous la forme `AAAA-MM-JJ`, ou `HH:MM` pour une heure. Hors des bornes, les jours du calendrier sont grisés. |
| `date-words` | Vide : le script y écrit le jour. Son `id` est dans `aria-describedby`, après celui de l'aide. |
| `popovertarget`, `popover id="…"` | Le bouton et le panneau qu'il ouvre, avec le même `id`. Le panneau porte `role="dialog"` et le nom du champ. |
| `calendar` | Les deux boutons de mois. Le script y ajoute le mois. |
| `input-time` | Obligatoire sur un `<input type="time">`, avec `input`. Sa largeur suit ce que le navigateur écrit : « 02:30 PM » tient en entier. |
| `date-time` | Un `<div>` pour le jour, un pour l'heure. Ils s'empilent quand la place manque. |
| `date-parts` | Un `<div>` par partie, dans l'ordre jour, mois, année. |
| `autocomplete="bday-day"`, `bday-month`, `bday-year` | Pour la naissance de la personne qui remplit, et elle seule. |

### Ce que la personne voit, ce que le serveur reçoit

Le navigateur écrit une date dans la langue de ses menus : une page en français y montrerait `01/15/2027` et `02:30 PM`. Sur un ordinateur, le script suit donc la langue de la page (`<html lang>`), précisée par le pays réglé dans le navigateur.

| Page | Navigateur | Date | Heure |
|---|---|---|---|
| `fr` | en anglais | `15/01/2027` | `14:30` |
| `en` | `en-GB` | `15/01/2027` | `14:30` |
| `en` | `en-US` | `01/15/2027` | celle du navigateur, le plus souvent `02:30 PM` |

Un `lang` qui dit le pays, comme `en-GB`, l'emporte sur le navigateur. Un téléphone garde son calendrier et ses propres réglages.

Le formulaire envoie toujours `2027-01-15` et `14:30`. Pour cela, le script garde l'`<input>` de la page, masqué, et pose par-dessus un champ de texte qui n'a pas de `name`. Une application lit et change donc son `<input>` comme d'habitude, avec son `id`, et émet `change` après l'avoir changé.

Une saisie incomplète ou impossible, comme `31/02/2027`, part telle quelle avec le formulaire : le serveur la refuse, et la renvoie dans `value` pour qu'elle soit corrigée.

## Règles

| Règle | | Vérification |
|---|---|---|
| **DAT-01** | Une date que la personne connaît se tape, sans calendrier. | relecture |
| **DAT-02** | Tout ce que fait le calendrier se fait aussi en tapant. | test |
| **DAT-03** | Une borne est écrite dans l'aide, pas seulement dans `min` ou `max`. | relecture |
| **DAT-04** | La date et l'heure ont chacune leur champ et leur étiquette. | relecture |
| **DAT-05** | Sur une page en français, l'ordre est jour, mois, année, et l'heure va jusqu'à 24, quel que soit le navigateur. Le serveur reçoit toujours la même forme. | test |
| **DAT-06** | Le serveur accepte « 3 », « 03 » et « mars » pour un mois connu. | relecture |
| **DAT-07** | Le focus ne saute pas seul d'une partie à la suivante. | relecture |
| **DAT-08** | Si les personnes ne vivent pas toutes au même endroit, l'aide dit le fuseau : « Heure de Paris ». | relecture |

## Clavier et lecteurs d'écran

- On tape `15/01/2027`, `15 1 27` ou `15012027`, `14:30`, `14h30` ou `1430`. Le champ remet en forme quand on le quitte. Le collage marche.
- Le bouton ouvre le calendrier et y place le focus, sur le jour choisi, sinon aujourd'hui. Les flèches vont d'un jour ou d'une semaine à l'autre, <kbd>Début</kbd> et <kbd>Fin</kbd> aux bouts de la semaine, <kbd>Page haut</kbd> et <kbd>Page bas</kbd> au mois voisin.
- <kbd>Entrée</kbd> choisit le jour et ferme. <kbd>Échap</kbd> ferme sans rien changer. Le focus revient au bouton.
- Chaque jour est lu en entier : « vendredi 15 janvier 2027 ». Le jour en lettres est lu avec le champ.

## Sans JavaScript, avec htmx

Sans script, le champ est celui du navigateur, avec son propre calendrier. Le bouton et le jour en lettres ne s'affichent pas.

Rien à régler pour un champ inséré plus tard, ni pour une réponse qui modifie le formulaire en place. Les attributs `hx-…` se mettent sur le `<form>` ou sur l'`<input>` : il émet `input` et `change` quand la date est complète, pas à chaque chiffre.
