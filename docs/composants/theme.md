# Réglage du thème

Choisir entre le thème de l'appareil, le clair et le sombre.

<!-- Autres noms : sombre clair dark -->

- **À employer** une fois par page, dans la [mise en page](page.md), juste avant le compte. Sur un site public, sans compte, dans le [pied de page](footer.md).
- **Prendre plutôt** un [choix segmenté](segmented.md) dans une page de réglages, où la place ne manque pas : voir plus bas.

## Exemple

```html demo
<div class="theme" data-theme-switch hidden>
  <button class="btn btn-quiet" type="button" popovertarget="theme">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#device-desktop"/></svg>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#sun"/></svg>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#moon"/></svg>
    <span>Thème</span>
  </button>
  <div id="theme" popover>
    <fieldset>
      <legend class="visually-hidden">Thème</legend>
      <label><input type="radio" name="theme" value="auto"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#device-desktop"/></svg><span>Auto<small>Suit votre appareil</small></span></label>
      <label><input type="radio" name="theme" value="light"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#sun"/></svg>Clair</label>
      <label><input type="radio" name="theme" value="dark"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#moon"/></svg>Sombre</label>
    </fieldset>
  </div>
</div>
```

Dans la barre du haut, le bouton ne montre que son icône : [écran avec le menu en haut](page.md#menu-en-haut). Dans le menu à gauche et sur téléphone, c'est une ligne comme les autres : [écran avec le menu à gauche](page.md#menu-à-gauche).

## Variantes et états

**Dans une page de réglages.** Les trois choix restent visibles. Une page peut avoir les deux présentations : elles restent d'accord.

```html demo
<fieldset class="field" data-theme-switch hidden>
  <legend>Thème</legend>
  <div class="segmented">
    <label><input type="radio" name="theme-setting" value="auto">Auto</label>
    <label><input type="radio" name="theme-setting" value="light">Clair</label>
    <label><input type="radio" name="theme-setting" value="dark">Sombre</label>
  </div>
</fieldset>
```

**Une action qui change le thème**, dans la [recherche rapide](search.md) : un bouton avec `data-set-theme`, qui vaut `auto`, `light` ou `dark`. Il s'ajoute au réglage, sans le remplacer.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `data-theme-switch` et `hidden` | Obligatoires, sur l'élément qui contient tout le réglage. `brume.js` retire `hidden` et coche l'option en cours. |
| `<div class="theme">` | Obligatoire pour le bouton et son panneau. |
| `<button class="btn btn-quiet" popovertarget="…">` | Obligatoire, premier enfant. Contient les trois icônes `device-desktop`, `sun`, `moon`, dans cet ordre, puis « Thème » dans un `<span>`. Le CSS ne montre que l'icône du choix en cours. |
| `<div id="…" popover>` | Obligatoire, juste après le bouton. Même valeur que `popovertarget`, unique dans la page. |
| `<legend class="visually-hidden">` | Obligatoire. Nomme le groupe pour un lecteur d'écran. |
| `value` | `auto`, `light` et `dark`, sans autre valeur. |
| `name` | Le même pour les trois options, **différent pour chaque réglage de la page** : sinon le navigateur n'en fait qu'un groupe et ne coche qu'une option pour tous. |

Le choix est retenu dans le navigateur, sous la clé `brume-theme`. Il ne va pas au serveur. Dans un navigateur ancien, le panneau s'ouvre au milieu de l'écran.

## Règles

| Règle | | Vérification |
|---|---|---|
| **THM-01** | Les trois options, dans l'ordre Auto, Clair, Sombre. Auto est le choix par défaut. | relecture |
| **THM-02** | Chaque option est écrite en toutes lettres : une icône seule ne dit pas « Auto ». | relecture |
| **THM-03** | Le thème change aussitôt et le panneau reste ouvert, pour comparer. | test |
| **THM-04** | Pas de bouton qui passe d'un thème à l'autre à chaque clic : les choix ne se voient pas, et le nouveau n'est pas annoncé de façon fiable. | relecture |
| **THM-05** | Un choix vaut aussitôt pour les autres onglets ouverts, et pour une page retrouvée avec le bouton Précédent. | test |

## Clavier et lecteurs d'écran

Entrée ou Espace ouvre le panneau, Tab mène à l'option cochée, les flèches changent le thème aussitôt. Échap ferme le panneau et rend le focus au bouton ; sur téléphone, le menu reste ouvert derrière. Tab après les options ferme aussi le panneau, pour ne pas passer derrière.

Le bouton s'appelle « Thème » et annonce s'il est ouvert. Le choix en cours se lit dans le panneau.

## Sans JavaScript, avec htmx

Sans script, le réglage reste masqué et la page suit l'appareil. Apporté plus tard par htmx, il marche sans rien initialiser. Garder `hidden` dans la réponse.
