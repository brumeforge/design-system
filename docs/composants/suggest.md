# Champ avec suggestions

Choisir une valeur dans une longue liste en tapant quelques lettres.

<!-- Autres noms : autocomplete autocomplétion combobox datalist select liste pays ville recherche -->

- **À employer** pour choisir une seule valeur, dans un formulaire, parmi une vingtaine d'options ou plus : pays, fuseau horaire, personne, service.
- **Prendre plutôt** une [liste native](field.md) jusqu'à une vingtaine d'options, des [boutons radio](check.md) jusqu'à quatre, les [filtres](filters.md) pour réduire une liste affichée, la [recherche rapide](search.md) pour ouvrir une page ou lancer une action.

Ne pas employer `<datalist>` : ses propositions ne suivent pas le zoom de la page, certains lecteurs d'écran ne les lisent pas, et il accepte un texte absent de la liste.

## Exemple

Une liste native, et `data-suggest`. Le script en fait un champ où l'on tape.

```html demo
<div class="field">
  <label for="country">Pays</label>
  <select class="input" id="country" name="country" data-suggest="Aucun pays pour « {text} »" required>
    <option value="">Choisir un pays</option>
    <option value="ZA">Afrique du Sud</option>
    <option value="DE">Allemagne</option>
    <option value="BE">Belgique</option>
    <option value="CA">Canada</option>
    <option value="KR">Corée du Sud</option>
    <option value="CI">Côte d’Ivoire</option>
    <option value="ES">Espagne</option>
    <option value="US" data-words="USA Amérique">États-Unis</option>
    <option value="FR">France</option>
    <option value="GS">Géorgie du Sud-et-les Îles Sandwich du Sud</option>
    <option value="GR">Grèce</option>
    <option value="GP">Guadeloupe</option>
    <option value="GN">Guinée</option>
    <option value="GQ">Guinée équatoriale</option>
    <option value="GW">Guinée-Bissau</option>
    <option value="IT">Italie</option>
    <option value="JP">Japon</option>
    <option value="LU">Luxembourg</option>
    <option value="MA">Maroc</option>
    <option value="PG">Papouasie-Nouvelle-Guinée</option>
    <option value="NL" data-words="Hollande">Pays-Bas</option>
    <option value="GB" data-words="Angleterre Écosse Grande-Bretagne">Royaume-Uni</option>
    <option value="SN">Sénégal</option>
    <option value="CH">Suisse</option>
  </select>
</div>
```

## Variantes

**Options rangées sous des titres**, avec `<optgroup>`. La valeur en cours est cochée à l'ouverture.

```html demo
<div class="field">
  <label for="timezone">Fuseau horaire</label>
  <select class="input" id="timezone" name="timezone" data-suggest="Aucun fuseau pour « {text} »" required>
    <optgroup label="Europe">
      <option value="Europe/Athens">Athènes (UTC+2)</option>
      <option value="Europe/Brussels">Bruxelles (UTC+1)</option>
      <option value="Europe/Lisbon">Lisbonne (UTC)</option>
      <option value="Europe/Paris">Paris (UTC+1)</option>
    </optgroup>
    <optgroup label="Amérique">
      <option value="America/Cayenne">Cayenne (UTC−3)</option>
      <option value="America/Martinique">Fort-de-France (UTC−4)</option>
      <option value="America/Montreal" data-words="Québec Toronto">Montréal (UTC−5)</option>
      <option value="America/Miquelon">Saint-Pierre (UTC−3)</option>
    </optgroup>
    <optgroup label="Océan Indien">
      <option value="Indian/Reunion" selected>La Réunion (UTC+4)</option>
      <option value="Indian/Mayotte">Mayotte (UTC+3)</option>
    </optgroup>
  </select>
</div>
```

**Facultatif.** Sans `required`, l'option sans valeur se choisit comme les autres. Vider le champ revient au même.

```html demo
<div class="field">
  <label for="referent">Personne référente <span class="optional">(facultatif)</span></label>
  <p class="hint" id="referent-hint">Elle reçoit les demandes d’accès.</p>
  <select class="input" id="referent" name="referent" data-suggest="Personne ne correspond à « {text} »" aria-describedby="referent-hint">
    <option value="">Aucune</option>
    <option value="12">Anne-Sophie Vandenbroucke-Delacourt</option>
    <option value="7">Camille Roussel</option>
    <option value="31">Inès Carpentier</option>
    <option value="4" selected>Noé Lambert</option>
    <option value="9">Sacha Morel</option>
  </select>
</div>
```

## États

**En erreur.** Comme tout [champ](field.md) : le serveur renvoie `aria-invalid` et le message. Les deux disparaissent dès qu'une valeur est choisie.

```html demo
<div class="field">
  <label for="service">Service</label>
  <select class="input" id="service" name="service" data-suggest="Aucun service pour « {text} »" required aria-invalid="true" aria-describedby="service-error">
    <option value="">Choisir un service</option>
    <option value="1">Accueil</option>
    <option value="2">Comptabilité</option>
    <option value="3">Entretien des bâtiments</option>
    <option value="4">Vie associative</option>
  </select>
  <p class="error" id="service-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Choisissez un service dans la liste
  </p>
</div>
```

**Désactivé.** L'aide dit pourquoi.

```html demo
<div class="field">
  <label for="delivery">Pays de livraison</label>
  <p class="hint" id="delivery-hint">Fixé par le contrat de livraison.</p>
  <select class="input" id="delivery" name="delivery" data-suggest="Aucun pays pour « {text} »" disabled aria-describedby="delivery-hint">
    <option value="FR">France</option>
  </select>
</div>
```

## Contrat

Tout ce qui vaut pour une liste dans un [champ](field.md), et :

| Élément ou attribut | Rôle |
|---|---|
| `data-suggest` | Obligatoire, sur le `<select class="input">`. La phrase à montrer quand rien ne correspond ; `{text}` y est remplacé par ce qui est tapé. |
| `id` | Obligatoire. Le script le donne au champ qu'il crée : l'étiquette et le [récapitulatif d'erreurs](errors.md) y mènent. Dans le code de l'application, viser la liste par son `name`. |
| `<option value="">` | À placer en premier, à omettre si une valeur est toujours choisie. Son texte se lit dans le champ vide. Avec `required`, elle n'est pas proposée. |
| `data-words` | Facultatif, sur une `<option>` : d'autres mots qui mènent à elle, séparés par des espaces. Ils ne se voient pas. |
| `<optgroup label="…">` | Facultatif : un titre au-dessus de ses options. |
| `disabled` ou `hidden` sur une option | Elle n'est pas proposée. |

Le script crée le reste, dont la classe `suggest` : ne pas l'écrire. La liste native reste dans la page, masquée. C'est elle qui est envoyée, et elle émet `input` et `change` à chaque changement de valeur.

Chaque mot tapé doit commencer un mot du nom ou de `data-words`, sans tenir compte des accents ni des majuscules. Les noms qui commencent par ce qui est tapé passent en premier, et le titre qui les contient aussi.

## Règles

| Règle | | Vérification |
|---|---|---|
| **SUG-01** | Ce qui est écrit dans le champ au repos est ce qui sera envoyé. Un texte qui ne correspond à rien laisse la place au choix précédent. | test |
| **SUG-02** | Quitter le champ choisit la ligne en surbrillance, comme dans une liste native. | test |
| **SUG-03** | Le survol ne change pas la ligne en surbrillance : sortir du champ ne doit pas choisir ce que la souris a croisé. | test |
| **SUG-04** | Deux options ne portent pas le même texte : « Saint-Denis (Réunion) », pas « Saint-Denis » deux fois. | relecture |
| **SUG-05** | Ce que les gens tapent et que le nom ne dit pas va dans `data-words`. | relecture |
| **SUG-06** | Au-delà d'un millier d'options, la liste pèse sur chaque chargement : faire d'abord choisir une région, une équipe ou une initiale. | relecture |

## Clavier et lecteurs d'écran

Le focus reste dans le champ. La liste s'ouvre dès la saisie, avec <kbd>↓</kbd>, <kbd>↑</kbd> ou un clic, pas à la seule arrivée du focus. Les flèches passent d'une ligne à l'autre et font le tour de la liste ; la ligne est annoncée avec son rang. <kbd>Entrée</kbd> et <kbd>Tab</kbd> la choisissent, <kbd>Échap</kbd> ferme et rend le choix précédent. Dans une [fenêtre](dialog.md), un premier <kbd>Échap</kbd> ferme la liste seule.

À l'arrivée dans le champ, son texte est sélectionné : taper le remplace. La phrase de `data-suggest` est annoncée.

## Sans JavaScript, avec htmx

Sans script, c'est une liste native, qui envoie la même chose.

Un champ inséré par htmx sert aussitôt. Les attributs `hx-…` se mettent sur la liste. Une réponse peut remplacer une liste déjà en place ou ses options, par exemple les villes d'un pays : la viser par son `name`, puisque son `id` est passé au champ. Le champ suit aussi les attributs que l'application change sur la liste, comme `disabled`.
