# Formulaire

Ranger des champs, du plus court formulaire à une page de réglages.

- **À employer** pour tout ce qui s'enregistre avec un bouton.
- **Prendre plutôt** des [interrupteurs](switch.md) seuls quand chaque réglage s'applique tout de suite.

## Exemple

Un formulaire court tient en une colonne.

```html demo
<form class="form" method="post" novalidate>
  <div class="fields">
    <div class="field">
      <label for="group">Nom du groupe</label>
      <input class="input" id="group" name="group" required>
    </div>
    <div class="field">
      <label for="purpose">À quoi sert-il ? <span class="optional">(facultatif)</span></label>
      <textarea class="input" id="purpose" name="purpose"></textarea>
    </div>
  </div>
  <div class="actions">
    <button class="btn btn-primary" type="submit">Créer le groupe</button>
    <a class="btn btn-quiet" href="#exemple">Annuler</a>
  </div>
</form>
```

## Formulaire long

Des **sections** titrées. Quand la place suffit, les titres se mettent à côté des champs, et les boutons s'alignent sous les champs.

```html demo
<form class="form" method="post" novalidate>
  <section class="form-section">
    <header>
      <h2>Présentation</h2>
      <p>Ce que voit une personne avant d’accepter son invitation.</p>
    </header>
    <div class="fields">
      <div class="field">
        <label for="space">Nom de l’espace</label>
        <input class="input" id="space" name="space" value="Maison des associations de Saint-Barthélemy" required>
      </div>
    </div>
  </section>
  <section class="form-section">
    <header>
      <h2>Connexion</h2>
      <p>S’applique à la prochaine connexion.</p>
    </header>
    <div class="fields">
      <fieldset class="field">
        <legend>Demander un second facteur</legend>
        <label class="check"><input type="radio" name="factor" value="all">À tout le monde</label>
        <label class="check"><input type="radio" name="factor" value="admins" checked>À l’administration seulement</label>
      </fieldset>
      <div class="fields-row">
        <div class="field">
          <label for="session">Rester connecté</label>
          <select class="input" id="session" name="session">
            <option>30 jours</option>
            <option>7 jours</option>
          </select>
        </div>
        <div class="field">
          <label for="timezone">Fuseau horaire</label>
          <select class="input" id="timezone" name="timezone">
            <option>Paris (UTC+1)</option>
            <option>La Réunion (UTC+4)</option>
          </select>
        </div>
      </div>
    </div>
  </section>
  <div class="actions">
    <button class="btn btn-primary" type="submit">Enregistrer les réglages</button>
    <a class="btn btn-quiet" href="#exemple">Annuler</a>
  </div>
</form>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<form class="form" novalidate>` | Obligatoire. Contient, dans l'ordre : [récapitulatif d'erreurs](errors.md), champs ou sections, [groupe d'actions](actions.md). |
| `fields` | Obligatoire autour des [champs](field.md). Une colonne de 480 px au plus. |
| `fields-row` | Deux champs courts sur une ligne. Ils s'empilent quand la place manque. |
| `<section class="form-section">` | Une section : un `<header>` avec un titre et une phrase facultative, puis un `fields`. |

La disposition dépend de la largeur du formulaire, pas de celle de l'écran : dans une fenêtre, les titres restent au-dessus.

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHP-25** | Une seule colonne de champs. `fields-row` est réservé à deux champs courts qui se lisent ensemble. | relecture |
| **CHP-26** | Des sections à partir de trois sujets ou d'une dizaine de champs. Avant, une simple colonne. | relecture |
| **CHP-27** | Un seul enregistrement par formulaire, à la fin. Ne pas y mêler de réglage qui s'applique tout de suite. | relecture |
| **CHP-28** | Un champ demandé doit servir. Supprimer un champ facultatif vaut mieux que le signaler. | relecture |

## Clavier et lecteurs d'écran

Tab suit l'ordre du HTML, le même que l'ordre affiché. Les titres de section permettent de passer de l'une à l'autre avec un lecteur d'écran.

## Sans JavaScript, avec htmx

Le formulaire part normalement. Avec htmx, une réponse 422 remplace le `<form>` entier, avec les mêmes `id`.
