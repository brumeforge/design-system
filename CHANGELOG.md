# Changements

Ce qu'une application doit reprendre en changeant de version. Une version absente ne demande rien.

## 0.11.0

**Filtres.** Les listes déroulantes en rangée laissent place à un bouton par critère. L'ancien HTML envoie toujours les mêmes données, mais n'a plus sa mise en forme. À reprendre d'après la [fiche](docs/composants/filters.md).

Avant :

```html
<form class="filters" method="get" role="search" aria-label="Personnes">
  <label class="visually-hidden" for="filter-q">Chercher une personne</label>
  <input class="input" id="filter-q" name="q" type="search" placeholder="Nom ou adresse mail">
  <label class="visually-hidden" for="filter-group">Groupe</label>
  <select class="input" id="filter-group" name="group">
    <option value="">Groupe : tous</option>
    <option>Amis</option>
  </select>
  <button class="btn" type="submit">Filtrer</button>
</form>
```

Après :

```html
<form class="filters" method="get" role="search" aria-label="Personnes" data-submit>
  <div class="filters-search">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
    <input class="input" type="search" name="q" aria-label="Chercher une personne" placeholder="Nom ou adresse mail">
  </div>
  <div class="filter">
    <button type="button" popovertarget="people-group"><span class="filter-name">Groupe</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Retirer le filtre Groupe"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="people-group" role="dialog" aria-label="Groupe">
      <fieldset>
        <legend class="visually-hidden">Groupe</legend>
        <label class="check"><input type="checkbox" name="group" value="Amis">Amis</label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="people-group" popovertargetaction="hide">Voir les personnes</button>
    </div>
  </div>
  <button class="btn no-script" type="submit">Filtrer</button>
</form>
```

Un critère peut maintenant recevoir plusieurs valeurs : le serveur lit `group=Amis&group=Famille`.

Le lien « Retirer les filtres » quitte le formulaire pour la ligne `results`, au-dessus du [tableau](docs/composants/table.md).
