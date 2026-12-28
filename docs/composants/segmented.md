# Choix segmenté

Choisir une option parmi deux à quatre, toutes visibles, avec un effet immédiat.

- **À employer** pour changer une vue ou un filtre : une période, un résultat, le thème.
- **Prendre plutôt** des boutons radio dans un formulaire à enregistrer, une liste déroulante à partir de cinq options ou si les libellés sont longs, un interrupteur pour activer ou couper un réglage, des liens pour changer de page.

## Exemple

```html demo
<fieldset class="segmented">
  <legend class="visually-hidden">Période</legend>
  <label><input type="radio" name="period" value="1" checked>24 heures</label>
  <label><input type="radio" name="period" value="7">7 jours</label>
  <label><input type="radio" name="period" value="30">30 jours</label>
</fieldset>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<fieldset class="segmented">` | Obligatoire. Dessine la piste et regroupe les options. |
| `<legend class="visually-hidden">` | Obligatoire, premier enfant. Nomme le choix pour un lecteur d'écran. Visible, elle déborderait de la piste. |
| `<label>` | Un par option. Il contient le bouton radio, puis le libellé. |
| `<input type="radio">` | Même `name` pour toutes les options du groupe, unique dans la page. |
| `checked` | Sur l'option en cours. C'est lui qui dessine la pastille : aucune classe à ajouter. |
| `data-theme-switch` et `hidden` | Seulement pour le [réglage du thème](../../README.md#thème), que `brume.js` affiche et remplit. |

Le choix segmenté se pose sur `canvas` ou `ground`. Sur `ground-muted`, la piste se confond avec le fond.

L'état désactivé n'est pas dessiné : ne pas employer `disabled`.

## Règles

| Règle | | Vérification |
|---|---|---|
| **SEG-01** | Deux à quatre options, d'un ou deux mots, qui tiennent sur une ligne à 320 px. | relecture |
| **SEG-02** | Une option est cochée dès l'affichage, et c'est celle qui s'applique. | relecture |
| **SEG-03** | La légende nomme ce que l'on choisit : « Période », pas « Choisir ». | relecture |

## Clavier et lecteurs d'écran

Tab mène à l'option cochée. Les flèches changent d'option **et la choisissent aussitôt** : l'effet doit donc être rapide et sans conséquence. Le contour de focus entoure l'option entière.

## Sans JavaScript, avec htmx

Sans script, le choix ne part qu'à l'envoi : placer le groupe dans un `<form method="get">` avec un bouton d'envoi. Le filtre se retrouve ainsi dans l'URL (TAB-02).

Avec htmx, la requête part au changement. Garder le groupe hors du fragment remplacé. S'il doit y être, la réponse coche l'option choisie et chaque `<input>` porte un `id` stable, sinon le focus est perdu.
