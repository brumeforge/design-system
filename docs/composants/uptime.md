# Disponibilité

Montrer, jour après jour, ce qui est tombé en panne.

<!-- Autres noms : uptime statut panne incident status -->

- **À employer** pour comparer des services sur un à trois mois : lequel tombe, quand, combien de fois.
- **Prendre plutôt** une [timeline](timeline.md) pour l'histoire d'un seul service, un [badge](badge.md) pour son état du moment.

Les traits sont dessinés par `charts.js`, à charger comme pour un [graphique](chart.md).

## Exemple

La page ne donne que les incidents : tous les autres jours se sont bien passés.

```html demo
<ul class="uptime" aria-label="90 derniers jours" data-from="2026-09-30" data-to="2026-12-28" data-fine="Aucun incident">
  <li>
    <strong>Photos</strong>
    <ol>
      <li data-state="warning"><time datetime="2026-12-17">jeudi 17 décembre</time> : <span>Ralenti pendant 35 minutes</span></li>
      <li data-state="fail"><time datetime="2026-12-18">vendredi 18 décembre</time> : <span>Panne de 42 minutes</span></li>
    </ol>
    <p>99,94 %</p>
  </li>
  <li>
    <strong>Documents</strong>
    <ol>
      <li data-state="fail"><time datetime="2026-10-21">mercredi 21 octobre</time> : <span>Panne de 1 h 50</span></li>
      <li data-state="warning"><time datetime="2026-11-08">dimanche 8 novembre</time> : <span>Ralenti pendant 1 h 10</span></li>
      <li data-state="fail"><time datetime="2026-12-18">vendredi 18 décembre</time> : <span>Panne de 42 minutes</span></li>
    </ol>
    <p>99,81 %</p>
  </li>
  <li>
    <strong>Messagerie</strong>
    <p>100 %</p>
  </li>
</ul>
```

## Contrat

| Élément ou attribut | Rôle |
|---|---|
| `<ul class="uptime">`, `aria-label` | Obligatoires. Le texte nomme la durée. Un `<li>` par service. |
| `data-from`, `data-to` | Obligatoires. Le premier et le dernier jour, compris, sous la forme `AAAA-MM-JJ`. |
| `data-fine` | Obligatoire. Ce qui se lit un jour sans incident. |
| `<strong>` | Obligatoire. Le nom du service. |
| `<ol>` | Les incidents, du plus ancien au plus récent. Absent s'il n'y en a pas. |
| `data-state` | Obligatoire, sur chaque incident : `warning` pour un ralenti, `fail` pour une panne. |
| `<time datetime="…">`, puis `<span>` | Obligatoires, dans chaque incident. Le jour, puis ce qui s'est passé et pendant combien de temps. |
| `<p>` | Obligatoire. Le temps de bon fonctionnement, en pour cent. |

Quand la place manque, un trait vaut plusieurs jours, et montre le pire d'entre eux.

## Règles

| Règle | | Vérification |
|---|---|---|
| **DIS-01** | Un jour sans incident reste discret : seule l'exception a une couleur. | test |
| **DIS-02** | Une panne est plus haute qu'un ralenti : la couleur ne suffit pas. | test |
| **DIS-03** | Un incident dit sa durée. | relecture |
| **DIS-04** | Si les jours sans mesure existent, une phrase les signale au-dessus : ils passeraient pour de bons jours. | relecture |

## Clavier et lecteurs d'écran

Chaque service est un seul arrêt de la touche <kbd>Tab</kbd>. Les flèches vont d'un trait à l'autre, <kbd>Début</kbd> et <kbd>Fin</kbd> aux deux bouts. Le jour et l'incident sont annoncés.

## Sans JavaScript, avec htmx

Sans script, les incidents se lisent en liste. Une réponse remplace la liste entière.
