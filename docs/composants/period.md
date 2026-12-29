# Période

Choisir les dates entre lesquelles une liste ou un graphique regarde.

<!-- Autres noms : date calendrier -->

- **À employer** au-dessus d'une liste datée, d'un journal ou d'un graphique, seule ou parmi les [filtres](filters.md).
- **Prendre plutôt** un [choix segmenté](segmented.md) pour deux à quatre durées fixes, une [date](date.md) pour une valeur à enregistrer dans un formulaire, même avec un début et une fin.

## Exemple

```html demo
<form method="get" aria-label="Période des dépenses">
  <div class="period" role="group" aria-label="Période" data-max="2026-12-28">
    <button type="button" data-period-step="-1" aria-label="Période précédente"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
    <button type="button" popovertarget="spending-period">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#calendar"/></svg>
      <span class="period-value">Cette année</span>
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg>
    </button>
    <button type="button" data-period-step="1" aria-label="Période suivante"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
    <div class="panel period-panel" popover id="spending-period" role="dialog" aria-label="Choisir une période">
      <div class="period-presets">
        <button type="button" data-from="2026-12-28" data-to="2026-12-28">Aujourd’hui</button>
        <button type="button" data-from="2026-12-22" data-to="2026-12-28">7 derniers jours</button>
        <button type="button" data-from="2026-11-29" data-to="2026-12-28">30 derniers jours</button>
        <button type="button" data-from="2026-12-01" data-to="2026-12-31">Ce mois-ci</button>
        <button type="button" data-from="2026-11-01" data-to="2026-11-30">Le mois dernier</button>
        <button type="button" data-from="2026-01-01" data-to="2026-12-31">Cette année</button>
        <button type="button" data-from="2025-01-01" data-to="2025-12-31">L’année dernière</button>
        <button type="button" data-from="" data-to="">Toute la période</button>
      </div>
      <div class="period-custom">
        <div class="period-dates">
          <div class="field"><label for="spending-from">Du</label><input class="input" type="date" id="spending-from" name="from" value="2026-01-01"></div>
          <div class="field"><label for="spending-to">Au</label><input class="input" type="date" id="spending-to" name="to" value="2026-12-31" aria-describedby="spending-error"></div>
        </div>
        <p class="error" id="spending-error" role="alert"><span hidden>La date de fin précède la date de début</span></p>
        <div class="calendar">
          <button type="button" data-month-step="-1" aria-label="Mois précédent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
          <button type="button" data-month-step="1" aria-label="Mois suivant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
        </div>
        <button class="btn btn-primary panel-done" type="button" popovertarget="spending-period" popovertargetaction="hide">Voir les dépenses</button>
      </div>
    </div>
  </div>
  <button class="btn no-script" type="submit">Appliquer</button>
</form>
```

Le script dessine le calendrier et tient à jour le texte du bouton : le nom du raccourci, sinon le mois ou l'année, sinon les deux dates.

Sur un ordinateur, les deux dates s'écrivent dans la langue de la page et pour le pays du navigateur, comme dans le champ de [date](date.md) : « 31/12/2026 » en français, même dans un navigateur en anglais. Le serveur reçoit toujours `2026-12-31`. Un téléphone suit ses propres réglages.

## Variante

**La dernière heure.** Pour des mesures prises chaque minute. Un raccourci porte des heures en plus de ses dates, et un champ caché les envoie. Les flèches passent alors d'une heure à l'autre, même à minuit. Tout autre choix rend des jours entiers.

```html demo
<form method="get" aria-label="Période des mesures">
  <div class="period" role="group" aria-label="Période" data-max="2026-12-28">
    <input type="hidden" name="hours" data-period-hours value="13:00-14:00">
    <button type="button" data-period-step="-1" aria-label="Période précédente"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
    <button type="button" popovertarget="metrics-period">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#calendar"/></svg>
      <span class="period-value">Dernière heure</span>
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg>
    </button>
    <button type="button" data-period-step="1" aria-label="Période suivante"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
    <div class="panel period-panel" popover id="metrics-period" role="dialog" aria-label="Choisir une période">
      <div class="period-presets">
        <button type="button" data-from="2026-12-28" data-to="2026-12-28" data-hours="13:00-14:00">Dernière heure</button>
        <button type="button" data-from="2026-12-28" data-to="2026-12-28">Aujourd’hui</button>
        <button type="button" data-from="2026-12-22" data-to="2026-12-28">7 derniers jours</button>
        <button type="button" data-from="2026-10-01" data-to="2026-12-31">Ce trimestre</button>
      </div>
      <div class="period-custom">
        <div class="period-dates">
          <div class="field"><label for="metrics-from">Du</label><input class="input" type="date" id="metrics-from" name="from" value="2026-12-28"></div>
          <div class="field"><label for="metrics-to">Au</label><input class="input" type="date" id="metrics-to" name="to" value="2026-12-28" aria-describedby="metrics-error"></div>
        </div>
        <p class="error" id="metrics-error" role="alert"><span hidden>La date de fin précède la date de début</span></p>
        <div class="calendar">
          <button type="button" data-month-step="-1" aria-label="Mois précédent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
          <button type="button" data-month-step="1" aria-label="Mois suivant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
        </div>
        <button class="btn btn-primary panel-done" type="button" popovertarget="metrics-period" popovertargetaction="hide">Voir les mesures</button>
      </div>
    </div>
  </div>
  <button class="btn no-script" type="submit">Appliquer</button>
</form>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `period`, `role="group"`, `aria-label` | Obligatoires, autour de l'ensemble. |
| `data-max` | Dernier jour que l'on peut choisir, le plus souvent aujourd'hui. Sans lui, l'avenir est ouvert. |
| `data-period-step="-1"`, `"1"` | Les flèches. Elles passent au mois, à l'année ou à la durée voisine. Facultatives, toujours par deux. |
| `popovertarget`, `popover id="…"` | Le bouton et le panneau qu'il ouvre, avec le même `id`. |
| `period-value` | Ce qui est choisi. Le serveur l'écrit aussi, pour la page sans script. |
| `data-from`, `data-to` | Sur chaque raccourci : ses dates, calculées par le serveur, sous la forme `AAAA-MM-JJ`. Vides : aucune limite. |
| `data-hours` | Facultatif, sur un raccourci : ses heures, sous la forme `13:00-14:00`, la fin non comprise. La première est celle de `data-from`, la seconde celle de `data-to`. |
| `<input type="hidden" data-period-hours>` | Obligatoire avec `data-hours` : les heures choisies, ou rien. Son `name` part au serveur. |
| `<input type="date">`, le premier puis le second | Le début et la fin, compris tous les deux. Leurs `name` partent au serveur. |
| `error`, avec un `<span hidden>` | Le texte à montrer quand la fin précède le début. |
| `calendar` | Les deux boutons de mois. Le script y ajoute le calendrier. |
| `panel-done` | Ferme le panneau sur un téléphone, seul endroit où il se voit. |
| `data-submit` | Facultatif, sur le `<form>` : l'envoie dès que le choix est fait. À retirer quand htmx s'en charge. |
| `no-script` | Un bouton qui ne sert et ne se voit que sans script. |

Un mois ou une année en cours va jusqu'à son dernier jour, même à venir : la flèche recule ainsi d'un mois ou d'un an entier. Une autre durée s'arrête à `data-max`.

## Règles

| Règle | | Vérification |
|---|---|---|
| **PER-01** | Le bouton dit toujours la période regardée. Une liste datée en a une dès l'ouverture. | test |
| **PER-02** | Une période n'est pas un filtre : « Retirer les filtres » n'y touche pas. | relecture |
| **PER-03** | Tout ce que fait le calendrier se fait aussi en saisissant les dates. | test |
| **PER-04** | Les raccourcis vont du plus court au plus long, huit au plus. | relecture |
| **PER-05** | Une fin avant le début n'est jamais envoyée. | test |
| **PER-06** | L'adresse porte les dates, pas le nom du raccourci : le lien partagé montre la même chose demain. | relecture |
| **PER-07** | Une heure s'arrête à la dernière minute entière : une mesure en cours ferait croire à une chute. | relecture |
| **PER-08** | Une date à moitié tapée ne change pas la période. En quittant le champ, ce qui n'est pas une date laisse place à la précédente. | test |

## Clavier et lecteurs d'écran

- Dans le calendrier, les flèches vont d'un jour ou d'une semaine à l'autre, <kbd>Début</kbd> et <kbd>Fin</kbd> aux bouts de la semaine, <kbd>Page haut</kbd> et <kbd>Page bas</kbd> au mois voisin. <kbd>Entrée</kbd> choisit le premier jour, puis le second, dans n'importe quel ordre.
- <kbd>Échap</kbd> ferme le panneau et rend le focus au bouton.
- Chaque jour est lu en entier : « samedi 12 décembre 2026 ».

## Sans JavaScript, avec htmx

Sans script, le panneau s'ouvre sur les deux dates, et « Appliquer » envoie le formulaire. Les flèches, les raccourcis et le calendrier ne s'affichent pas.

Avec htmx, un choix émet `input` depuis le champ du début, comme une saisie : `hx-trigger="submit, input delay:300ms"` sur le `<form>` suffit.
