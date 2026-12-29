# Filtres

Réduire une liste à ce qu'on cherche.

<!-- Autres noms : tri recherche -->

- **À employer** au-dessus d'un [tableau](table.md), avec une [période](period.md) si la liste est datée. Des boutons pour tout le monde. Une [barre](#barre-pour-experts) pour l'administration et les personnes qui filtrent toute la journée.
- **Prendre plutôt** un [choix segmenté](segmented.md) pour deux à quatre options courtes, seul critère de la liste. Sous dix éléments, ne rien mettre.

## Exemple

Jusqu'à quatre critères : chacun a son bouton, qui dit ce qui est choisi.

```html demo
<form class="filters" method="get" role="search" aria-label="Personnes">
  <div class="filters-search">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
    <input class="input" type="search" name="q" aria-label="Chercher une personne" placeholder="Nom ou adresse mail">
  </div>
  <div class="filter">
    <button type="button" popovertarget="people-group"><span class="filter-name">Groupe</span><span class="filter-value">Amis, Famille</span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre Groupe"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="people-group" role="dialog" aria-label="Groupe">
      <fieldset>
        <legend class="visually-hidden">Groupe</legend>
        <label class="check"><input type="checkbox" name="group" value="friends" checked>Amis<span class="check-count">7</span></label>
        <label class="check"><input type="checkbox" name="group" value="family" checked>Famille<span class="check-count">7</span></label>
        <label class="check"><input type="checkbox" name="group" value="media">Médias<span class="check-count">5</span></label>
        <label class="check"><input type="checkbox" name="group" value="neighbours">Voisins<span class="check-count">4</span></label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="people-group" popovertargetaction="hide">Voir les personnes</button>
    </div>
  </div>
  <div class="filter">
    <button type="button" popovertarget="people-state"><span class="filter-name">État</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre État"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="people-state" role="dialog" aria-label="État">
      <fieldset>
        <legend class="visually-hidden">État</legend>
        <label class="check"><input type="checkbox" name="state" value="active">Active<span class="check-count">15</span></label>
        <label class="check"><input type="checkbox" name="state" value="invited">Invitée<span class="check-count">3</span></label>
        <label class="check"><input type="checkbox" name="state" value="suspended">Suspendue<span class="check-count">3</span></label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="people-state" popovertargetaction="hide">Voir les personnes</button>
    </div>
  </div>
  <button class="btn no-script" type="submit">Filtrer</button>
</form>
```

Le script tient à jour le texte des boutons d'après les cases cochées : deux valeurs au plus, puis « Amis +2 ». L'espace avant les deux-points suit la langue de la page (`<html lang>`) : insécable en français, absente ailleurs.

## Beaucoup de critères

À partir de cinq, les trois plus courants restent visibles et « Tous les filtres » les rassemble tous dans un panneau. Les autres portent `filter-more` : leur bouton n'apparaît que s'ils servent. Chaque critère ne s'écrit qu'une fois, le script déplace ses champs dans le panneau et les remet.

```html demo
<form class="filters" method="get" role="search" aria-label="Dépenses">
  <div class="filters-search">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
    <input class="input" type="search" name="q" aria-label="Chercher une dépense" placeholder="Commerçant ou note">
  </div>
  <div class="filter">
    <button type="button" popovertarget="spending-category"><span class="filter-name">Catégorie</span><span class="filter-value">Courses</span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre Catégorie"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="spending-category" role="dialog" aria-label="Catégorie">
      <fieldset>
        <legend class="visually-hidden">Catégorie</legend>
        <label class="check"><input type="checkbox" name="category" value="groceries" checked>Courses<span class="check-count">103</span></label>
        <label class="check"><input type="checkbox" name="category" value="housing">Logement<span class="check-count">48</span></label>
        <label class="check"><input type="checkbox" name="category" value="health">Santé<span class="check-count">13</span></label>
        <label class="check"><input type="checkbox" name="category" value="transport">Transports<span class="check-count">36</span></label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="spending-category" popovertargetaction="hide">Voir les dépenses</button>
    </div>
  </div>
  <div class="filter">
    <button type="button" popovertarget="spending-payer"><span class="filter-name">Payé par</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre Payé par"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="spending-payer" role="dialog" aria-label="Payé par">
      <fieldset>
        <legend class="visually-hidden">Payé par</legend>
        <label class="check"><input type="checkbox" name="payer" value="camille">Camille<span class="check-count">61</span></label>
        <label class="check"><input type="checkbox" name="payer" value="louis">Louis<span class="check-count">28</span></label>
        <label class="check"><input type="checkbox" name="payer" value="mireille">Mireille<span class="check-count">27</span></label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="spending-payer" popovertargetaction="hide">Voir les dépenses</button>
    </div>
  </div>
  <div class="filter">
    <button type="button" popovertarget="spending-state"><span class="filter-name">État</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre État"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="spending-state" role="dialog" aria-label="État">
      <fieldset>
        <legend class="visually-hidden">État</legend>
        <label class="check"><input type="checkbox" name="state" value="review">À vérifier<span class="check-count">9</span></label>
        <label class="check"><input type="checkbox" name="state" value="refunded">Remboursée<span class="check-count">5</span></label>
        <label class="check"><input type="checkbox" name="state" value="valid">Validée<span class="check-count">102</span></label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="spending-state" popovertargetaction="hide">Voir les dépenses</button>
    </div>
  </div>
  <button class="btn btn-quiet" type="button" data-filters-all>
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#adjustments-horizontal"/></svg>
    <span class="filters-wide">Tous les filtres</span><span class="filters-narrow">Filtres</span>
    <span class="filters-count">1</span>
  </button>
  <div class="filter filter-more">
    <button type="button" popovertarget="spending-shop"><span class="filter-name">Commerçant</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre Commerçant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="spending-shop" role="dialog" aria-label="Commerçant">
      <input class="input" type="search" data-filter-find aria-label="Chercher un commerçant" placeholder="Chercher">
      <fieldset>
        <legend class="visually-hidden">Commerçant</legend>
        <label class="check"><input type="checkbox" name="shop" value="prunier">Boulangerie Prunier<span class="check-count">17</span></label>
        <label class="check"><input type="checkbox" name="shop" value="dentist">Cabinet dentaire<span class="check-count">2</span></label>
        <label class="check"><input type="checkbox" name="shop" value="rex">Cinéma Le Rex<span class="check-count">9</span></label>
        <label class="check"><input type="checkbox" name="shop" value="lenoir">Épicerie Lenoir<span class="check-count">24</span></label>
        <label class="check"><input type="checkbox" name="shop" value="morin">Garage Morin<span class="check-count">2</span></label>
        <label class="check"><input type="checkbox" name="shop" value="bridge">Librairie du Pont<span class="check-count">8</span></label>
        <label class="check"><input type="checkbox" name="shop" value="market">Marché de la gare<span class="check-count">41</span></label>
        <label class="check"><input type="checkbox" name="shop" value="vasseur">Menuiserie Vasseur et fils<span class="check-count">3</span></label>
        <label class="check"><input type="checkbox" name="shop" value="halles">Supermarché des Halles<span class="check-count">38</span></label>
      </fieldset>
      <p class="filter-none" hidden>Aucun commerçant à ce nom</p>
      <button class="btn btn-primary panel-done" type="button" popovertarget="spending-shop" popovertargetaction="hide">Voir les dépenses</button>
    </div>
  </div>
  <div class="filter filter-more" data-between="{min} à {max} €" data-from="à partir de {min} €" data-up-to="jusqu’à {max} €">
    <button type="button" popovertarget="spending-amount"><span class="filter-name">Montant</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre Montant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="spending-amount" role="dialog" aria-label="Montant">
      <div class="filter-range">
        <div class="field"><label for="spending-min">De (€)</label><input class="input" type="number" id="spending-min" name="min" min="0" step="any" inputmode="decimal"></div>
        <div class="field"><label for="spending-max">À (€)</label><input class="input" type="number" id="spending-max" name="max" min="0" step="any" inputmode="decimal" aria-describedby="spending-error"></div>
      </div>
      <p class="error" id="spending-error" role="alert"><span hidden>Le premier montant dépasse le second</span></p>
      <button class="btn btn-primary panel-done" type="button" popovertarget="spending-amount" popovertargetaction="hide">Voir les dépenses</button>
    </div>
  </div>
  <div class="filter filter-more">
    <button type="button" popovertarget="spending-receipt"><span class="filter-name">Justificatif</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre Justificatif"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="spending-receipt" role="dialog" aria-label="Justificatif">
      <fieldset>
        <legend class="visually-hidden">Justificatif</legend>
        <label class="check"><input type="radio" name="receipt" value="with">Avec justificatif<span class="check-count">58</span></label>
        <label class="check"><input type="radio" name="receipt" value="without">Sans justificatif<span class="check-count">60</span></label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="spending-receipt" popovertargetaction="hide">Voir les dépenses</button>
    </div>
  </div>
  <button class="btn no-script" type="submit">Filtrer</button>
  <dialog class="drawer" aria-labelledby="spending-filters-title">
    <header>
      <h2 id="spending-filters-title">Filtrer les dépenses</h2>
      <button class="btn btn-quiet btn-icon" type="button" data-filters-close aria-label="Fermer"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    </header>
    <div class="drawer-body"></div>
    <footer>
      <button class="btn" type="button" data-filters-clear>Tout retirer</button>
      <button class="btn btn-primary" type="button" data-filters-close>Voir 116 dépenses</button>
    </footer>
  </dialog>
</form>
```

Sur un téléphone, un seul bouton « Filtres » ouvre ce même panneau depuis le bas, et seuls les critères employés restent affichés. Avec quatre critères ou moins, ajouter aussi ce bouton et le panneau : sans eux, un téléphone garde tous les boutons.

## Barre pour experts

Les mêmes critères, dans `query`, suivis d'un champ et de sa liste. On tape une valeur, un critère ou un montant, et le filtre se range dans la barre.

```html demo
<form class="filters" method="get" role="search" aria-label="Journal des dépenses">
  <div class="query">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
    <div class="filter">
      <button type="button" popovertarget="log-category"><svg class="icon filter-icon" aria-hidden="true"><use href="/static/brume/icons.svg#category"/></svg><span class="filter-name">Catégorie</span><span class="filter-value">Courses, Santé</span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
      <button type="button" data-filter-clear aria-label="Retirer le filtre Catégorie"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
      <div class="panel" popover id="log-category" role="dialog" aria-label="Catégorie">
        <fieldset>
          <legend class="visually-hidden">Catégorie</legend>
          <label class="check"><input type="checkbox" name="category" value="groceries" checked>Courses<span class="check-count">103</span></label>
          <label class="check"><input type="checkbox" name="category" value="housing">Logement<span class="check-count">48</span></label>
          <label class="check"><input type="checkbox" name="category" value="health" checked>Santé<span class="check-count">13</span></label>
          <label class="check"><input type="checkbox" name="category" value="transport">Transports<span class="check-count">36</span></label>
        </fieldset>
        <button class="btn btn-primary panel-done" type="button" popovertarget="log-category" popovertargetaction="hide">Voir les dépenses</button>
      </div>
    </div>
    <div class="filter">
      <button type="button" popovertarget="log-payer"><svg class="icon filter-icon" aria-hidden="true"><use href="/static/brume/icons.svg#user"/></svg><span class="filter-name">Payé par</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
      <button type="button" data-filter-clear aria-label="Retirer le filtre Payé par"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
      <div class="panel" popover id="log-payer" role="dialog" aria-label="Payé par">
        <fieldset>
          <legend class="visually-hidden">Payé par</legend>
          <label class="check"><input type="checkbox" name="payer" value="camille">Camille<span class="check-count">61</span></label>
          <label class="check"><input type="checkbox" name="payer" value="louis">Louis<span class="check-count">28</span></label>
          <label class="check"><input type="checkbox" name="payer" value="mireille">Mireille<span class="check-count">27</span></label>
        </fieldset>
        <button class="btn btn-primary panel-done" type="button" popovertarget="log-payer" popovertargetaction="hide">Voir les dépenses</button>
      </div>
    </div>
    <div class="filter" data-between="{min} à {max} €" data-from="à partir de {min} €" data-up-to="jusqu’à {max} €" data-hint="50, &gt;50, &lt;50 ou 50-200">
      <button type="button" popovertarget="log-amount"><svg class="icon filter-icon" aria-hidden="true"><use href="/static/brume/icons.svg#currency-euro"/></svg><span class="filter-name">Montant</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
      <button type="button" data-filter-clear aria-label="Retirer le filtre Montant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
      <div class="panel" popover id="log-amount" role="dialog" aria-label="Montant">
        <div class="filter-range">
          <div class="field"><label for="log-min">De (€)</label><input class="input" type="number" id="log-min" name="min" min="0" step="any" inputmode="decimal"></div>
          <div class="field"><label for="log-max">À (€)</label><input class="input" type="number" id="log-max" name="max" min="0" step="any" inputmode="decimal" aria-describedby="log-error"></div>
        </div>
        <p class="error" id="log-error" role="alert"><span hidden>Le premier montant dépasse le second</span></p>
        <button class="btn btn-primary panel-done" type="button" popovertarget="log-amount" popovertargetaction="hide">Voir les dépenses</button>
      </div>
    </div>
    <div class="filter">
      <button type="button" popovertarget="log-text"><svg class="icon filter-icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg><span class="filter-name">Contient</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
      <button type="button" data-filter-clear aria-label="Retirer le filtre Contient"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
      <div class="panel" popover id="log-text" role="dialog" aria-label="Contient">
        <div class="field"><label for="log-q">Commerçant ou note</label><input class="input" id="log-q" name="q"></div>
        <button class="btn btn-primary panel-done" type="button" popovertarget="log-text" popovertargetaction="hide">Voir les dépenses</button>
      </div>
    </div>
    <input type="text" role="combobox" aria-expanded="false" aria-controls="log-options" aria-autocomplete="list" aria-label="Filtrer les dépenses" placeholder="Ajouter un filtre" autocomplete="off">
    <div class="panel" role="listbox" id="log-options" aria-label="Propositions" aria-multiselectable="true" data-title="Filtrer par" hidden></div>
  </div>
  <button class="btn no-script" type="submit">Filtrer</button>
</form>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<form class="filters" method="get" role="search">` | Obligatoire. Les choix passent ainsi dans l'URL (TAB-02). |
| `aria-label` | Obligatoire. Nomme ce que l'on filtre. |
| `<input type="hidden" name="sort">` | Si la liste est triée : garde le tri quand on filtre. |
| `data-submit` | Sur le `<form>` : l'envoie quand un panneau se ferme, si un choix a changé. À retirer quand htmx s'en charge. |
| `filters-search` | La recherche : une icône, puis le champ. |
| `filter` | Un critère : le bouton qui ouvre, celui qui retire, le `panel`. |
| `filter-more` | Avec `filter` : un critère moins courant, à placer après « Tous les filtres ». |
| `popovertarget`, `popover id="…"` | Le bouton et le panneau du critère, avec le même `id`. Le panneau porte aussi `role="dialog"` et un `aria-label`, qui lui sert de titre sur un téléphone. |
| `panel-done` | Ferme le panneau sur un téléphone, seul endroit où il se voit. |
| `filter-name`, `filter-value` | Le nom du critère, et ce qui est choisi. Vide : le critère ne sert pas. Le serveur écrit la même chose que le script. |
| `data-filter-clear` | Le bouton qui retire ce critère. `aria-label` obligatoire. |
| `<label class="check">` | Une valeur : une [case](check.md), ou un bouton radio quand une seule est possible. Le libellé est un texte simple. |
| `check-count` | Facultatif : combien d'éléments resteraient avec cette valeur, les autres critères inchangés. |
| `data-filter-find` | À partir de neuf valeurs : un champ sans `name`, pour chercher parmi elles. `filter-none` est la phrase à montrer quand rien ne correspond. |
| `filter-range` | Deux nombres, le plus petit d'abord. Le `filter` porte alors `data-between`, `data-from` et `data-up-to`, où `{min}` et `{max}` sont remplacés par les nombres, écrits à la française. Un `error` avec un `<span hidden>` suit : le texte à montrer quand l'ordre est inversé. |
| `data-filters-all` | Le bouton du panneau. `filters-wide` et `filters-narrow` sont ses deux libellés, `filters-count` le nombre de critères employés, visible sur un téléphone. |
| `<dialog class="drawer">` | Le panneau : un titre, un `drawer-body` vide que le script remplit, un pied. |
| `data-filters-close`, `data-filters-clear` | Les boutons qui ferment le panneau et retirent tous les critères. |
| `query` | La barre : une icône, les `filter`, le champ `role="combobox"` sans `name`, et la liste `role="listbox"`. `data-title` est le titre de la liste au repos. |
| `filter-icon` | Dans la barre, l'icône du critère. Elle ne se voit que dans la liste. |
| `data-hint` | Dans la barre, sur un critère de nombres : comment les taper, à la place de « Ajouter un filtre ». |
| `no-script` | Obligatoire, sur le bouton d'envoi : il ne se voit que sans script, et fait marcher <kbd>Entrée</kbd> partout. |

Dans la barre, un critère dont le panneau contient un seul champ de texte reçoit ce qui ne correspond à rien d'autre.

## Règles

| Règle | | Vérification |
|---|---|---|
| **FIL-01** | Ce qui est filtré se lit sans rien ouvrir, à toutes les largeurs. | test |
| **FIL-02** | « Retirer les filtres », un lien de `results` dans le [tableau](table.md), n'apparaît que si un filtre est en cours. Il garde la période, le tri et le regroupement. | relecture |
| **FIL-03** | La réponse garde les choix dans les champs. | relecture |
| **FIL-04** | Le compte dit la part gardée : « 116 dépenses sur 318 ». | relecture |
| **FIL-05** | Une recherche porte sur ce que son texte d'exemple annonce, sans tenir compte des accents ni des majuscules. | test pour les valeurs, relecture pour la liste |
| **FIL-06** | Plusieurs valeurs d'un critère s'ajoutent (« Amis ou Famille »), plusieurs critères se croisent. | relecture |
| **FIL-07** | Au-delà de quatre critères, trois boutons et le panneau, jamais plus d'une ligne au repos. | relecture |
| **FIL-08** | La barre est réservée aux écrans d'administration et d'experts. Un même écran n'a pas les deux. | relecture |

## Clavier et lecteurs d'écran

- Un critère s'ouvre avec <kbd>Entrée</kbd>, ses valeurs sont des cases ordinaires, <kbd>Échap</kbd> le ferme et rend le focus à son bouton.
- Retirer un critère laisse le focus sur son bouton, ou sur « Tous les filtres » quand ce bouton disparaît.
- Dans la barre : <kbd>↓</kbd> et <kbd>↑</kbd> parcourent les propositions, <kbd>Entrée</kbd> choisit, ou envoie s'il n'y a rien à choisir, <kbd>Retour arrière</kbd> dans le champ vide retire le dernier filtre, <kbd>Échap</kbd> ferme la liste.
- Dans la barre, un nombre seul propose « à partir de » et « jusqu'à ». `>50`, `<50` et `50-200` vont droit au but.

## Sans JavaScript, avec htmx

Sans script, chaque critère reste un bouton qui ouvre ses cases, y compris ceux de la barre, et « Filtrer » envoie le formulaire. Le panneau, les croix et la recherche parmi les valeurs ne s'affichent pas.

Avec htmx, la liste se met à jour à chaque choix. Trois éléments restent en place, et la réponse n'en change que le contenu : la liste, une zone d'annonce et, s'il existe, le bouton « Voir » du panneau.

```html
<form class="filters" id="spending-filters" method="get" role="search" aria-label="Dépenses"
      hx-get="/spending" hx-trigger="submit, input delay:300ms" hx-sync="this:replace"
      hx-target="#spending" hx-indicator="#spending .table" hx-push-url="true">
  <!-- La recherche, la période, les critères, le panneau -->
</form>
<p class="visually-hidden" role="status" id="spending-count"></p>
<div id="spending"><!-- « results » et le tableau, ou l'état vide --></div>
```

La réponse contient `results` et le tableau, ou l'état vide, puis les deux autres contenus :

```html
<div class="results">
  <p data-busy="Recherche en cours">116 dépenses sur 318</p>
</div>
<div class="table">…</div>
<div class="empty" role="alert" data-failed hidden>
  <h3>Les dépenses ne s’affichent pas</h3>
  <p>Le serveur n’a pas répondu. Vos filtres sont gardés.</p>
  <button class="btn" type="submit" form="spending-filters" data-busy="Nouvel essai">Réessayer</button>
</div>
<p id="spending-count" hx-swap-oob="innerHTML">116 dépenses sur 318</p>
<button id="spending-see" hx-swap-oob="innerHTML">Voir 116 dépenses</button>
```

- Dans `results`, le compte n'est alors qu'un `<p>` : c'est la zone d'annonce qui parle.
- `data-busy` et `data-failed` disent l'[attente et l'échec](spinner.md). Quand rien ne correspond, `data-busy` va sur le `<p>` de l'état vide.
- Ne jamais remplacer le formulaire : un panneau ouvert se fermerait.
- Pour tenir à jour les `check-count`, donner un `id` à chacun et les renvoyer de la même façon.
- Le regroupement et le nombre de lignes par page envoient ce même formulaire grâce à leur attribut `form`.
