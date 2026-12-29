# Case et bouton radio

Cocher une ou plusieurs options, ou en choisir une seule, dans un formulaire à enregistrer.

<!-- Autres noms : checkbox coche -->

- **À employer** : la case pour accepter ou choisir plusieurs options, le bouton radio pour une seule parmi deux à quatre.
- **Prendre plutôt** un [interrupteur](switch.md) quand l'effet est immédiat, une liste ([champ](field.md)) à partir de cinq options, un [choix segmenté](segmented.md) pour changer une vue.

## Exemple

```html demo
<fieldset class="field">
  <legend>Applications</legend>
  <label class="check"><input type="checkbox" name="apps" value="photos" checked>Photos</label>
  <label class="check"><input type="checkbox" name="apps" value="documents">Documents partagés</label>
</fieldset>
```

## Variantes et états

**Boutons radio**, avec une explication sous le libellé.

```html demo
<fieldset class="field">
  <legend>L’invitation expire</legend>
  <label class="check"><input type="radio" name="expiry" value="7" checked><span>7 jours<span class="hint">Un rappel part la veille.</span></span></label>
  <label class="check"><input type="radio" name="expiry" value="30"><span>30 jours<span class="hint">Pour une personne absente en ce moment.</span></span></label>
</fieldset>
```

**Seule**, une case n'a pas besoin de `<fieldset>`.

```html demo
<label class="check"><input type="checkbox" name="remember">Rester connecté sur cet appareil</label>
```

**En erreur**, dans un groupe. Chaque case du groupe porte `aria-invalid`.

```html demo
<fieldset class="field" aria-describedby="groups-error">
  <legend>Groupes</legend>
  <label class="check"><input type="checkbox" id="groups" name="groups" value="volunteers" aria-invalid="true">Bénévoles</label>
  <label class="check"><input type="checkbox" name="groups" value="treasury" aria-invalid="true">Trésorerie</label>
  <p class="error" id="groups-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Choisissez au moins un groupe
  </p>
</fieldset>
```

**Seule et en erreur**, elle est dans un `field`, qui place le message.

```html demo
<div class="field">
  <label class="check"><input type="checkbox" name="charter" required aria-invalid="true" aria-describedby="charter-error"><span>J’accepte la <a href="#exemple">charte</a> de l’espace</span></label>
  <p class="error" id="charter-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Acceptez la charte pour continuer
  </p>
</div>
```

**Désactivée.** L'explication dit pourquoi.

```html demo
<label class="check"><input type="checkbox" checked disabled><span>Compte rendu mensuel<span class="hint">Obligatoire pour les personnes qui administrent l’espace.</span></span></label>
```

## Contrat

| Classe, élément ou attribut | Rôle |
|---|---|
| `<label class="check">` | Obligatoire, un par option. Il contient le contrôle, puis le libellé. |
| `<span>` | Obligatoire autour du libellé dès qu'il contient autre chose que du texte : une explication, un lien. |
| `hint` | L'explication, dans ce `<span>`. |
| `<fieldset class="field">` et `<legend>` | Obligatoires pour un groupe. La légende est la question. |
| `name` | Le même pour toutes les options d'un groupe. |
| `checked` | Dessine la coche ou le point : aucune classe à ajouter. |
| `<div class="field">` | Obligatoire autour d'une case seule qui peut être refusée. |
| `aria-invalid="true"` | Sur chaque contrôle du groupe. `aria-describedby` désigne le message : sur le `<fieldset>`, ou sur la case seule. |

L'état partiel, « une partie des lignes est choisie », se pose en JavaScript avec `indeterminate = true`. Le HTML ne peut pas l'écrire.

Dans un tableau, le libellé d'une case est en `visually-hidden` : « Choisir Camille Roussel ».

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHP-16** | Le libellé d'une case est affirmatif : cocher veut dire oui. | relecture |
| **CHP-17** | Un groupe de boutons radio a une option cochée dès l'affichage, sauf si aucune ne peut être supposée. | relecture |
| **CHP-18** | Une case qui engage la personne (accepter, consentir) n'est jamais cochée d'avance. | relecture |

## Clavier et lecteurs d'écran

Espace coche une case. Dans un groupe de boutons radio, Tab mène à l'option cochée et les flèches changent d'option. Le contour de focus d'un bouton radio reste visible après un clic, pour ne pas disparaître dans Safari après une flèche. Le libellé entier est cliquable.

## Sans JavaScript, avec htmx

Tout fonctionne sans script. Avec `brume.js`, l'erreur d'un groupe s'efface au premier choix.
