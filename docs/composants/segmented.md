# Choix segmenté

Choisir une option parmi deux à quatre, toutes visibles, avec un effet immédiat.

<!-- Autres noms : onglets tabs -->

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

## Variantes et états

**Titre visible.** Le groupe est alors un [champ](field.md), et la piste un `<div>`.

```html demo
<fieldset class="field">
  <legend>Résultat</legend>
  <div class="segmented">
    <label><input type="radio" name="result" value="" checked>Tous</label>
    <label><input type="radio" name="result" value="ok">Réussis</label>
    <label><input type="radio" name="result" value="failed">Échoués</label>
  </div>
</fieldset>
```

**Désactivé.** Une phrase dit pourquoi, et `aria-describedby` la relie au groupe.

```html demo
<fieldset class="field" disabled aria-describedby="frequency-why">
  <legend>Fréquence du résumé</legend>
  <p class="hint" id="frequency-why">Activez d’abord les e-mails.</p>
  <div class="segmented">
    <label><input type="radio" name="frequency" value="day" checked>Chaque jour</label>
    <label><input type="radio" name="frequency" value="week">Chaque semaine</label>
  </div>
</fieldset>
```

**Une seule option désactivée.**

```html demo
<fieldset class="field" aria-describedby="history-why">
  <legend>Historique</legend>
  <p class="hint" id="history-why">Il commence il y a quatre mois.</p>
  <div class="segmented">
    <label><input type="radio" name="history" value="1" checked>1 mois</label>
    <label><input type="radio" name="history" value="3">3 mois</label>
    <label><input type="radio" name="history" value="12" disabled>1 an</label>
  </div>
</fieldset>
```

**Libellés longs.** Les options passent à la ligne quand la place manque.

```html demo
<fieldset class="segmented">
  <legend class="visually-hidden">Demandes</legend>
  <label><input type="radio" name="requests" value="" checked>Toutes les demandes</label>
  <label><input type="radio" name="requests" value="waiting">En attente de réponse</label>
  <label><input type="radio" name="requests" value="accepted">Acceptées récemment</label>
  <label><input type="radio" name="requests" value="refused">Refusées</label>
</fieldset>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `segmented` | Obligatoire. Dessine la piste, sur tous les fonds. Sur un `<fieldset>`, ou sur un `<div>` dans un `<fieldset class="field">` si le titre est visible. |
| `<legend class="visually-hidden">` | Obligatoire, premier enfant. Nomme le choix pour un lecteur d'écran. Toujours masquée dans la piste : un titre visible va dans un `field`. |
| `<label>` | Un par option. Il contient le bouton radio, puis le libellé. |
| `<input type="radio">` | Même `name` pour toutes les options du groupe, unique dans la page. |
| `checked` | Sur l'option en cours. C'est lui qui dessine la pastille : aucune classe à ajouter. |
| `disabled` | Sur le `<fieldset>` pour tout le groupe, ou sur un `<input>` pour une option. |
| `data-theme-switch` et `hidden` | Seulement pour le [réglage du thème](theme.md), que `brume.js` affiche et remplit. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **SEG-01** | Deux à quatre options, d'un ou deux mots si possible. Le passage à la ligne est un secours, pas une mise en page. | relecture |
| **SEG-02** | Une option est cochée dès l'affichage, et c'est celle qui s'applique. | relecture |
| **SEG-03** | La légende nomme ce que l'on choisit : « Période », pas « Choisir ». | relecture |
| **SEG-04** | Un choix désactivé garde son option cochée, et une phrase dit pourquoi il l'est. | relecture |

## Clavier et lecteurs d'écran

Tab mène à l'option cochée. Les flèches changent d'option **et la choisissent aussitôt** : l'effet doit donc être rapide et sans conséquence. Le contour de focus entoure l'option entière, y compris après un clic : dans Safari, le CSS ne distingue plus le clavier de la souris après une flèche.

## Sans JavaScript, avec htmx

Sans script, le choix ne part qu'à l'envoi : placer le groupe dans un `<form method="get">` avec un bouton d'envoi. Le filtre se retrouve ainsi dans l'URL (TAB-02).

Avec htmx, la requête part au changement. Garder le groupe hors du fragment remplacé. S'il doit y être, la réponse coche l'option choisie et chaque `<input>` porte un `id` stable, sinon le focus est perdu.
