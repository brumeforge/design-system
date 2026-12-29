# Liste de lignes

Montrer quelques éléments, chacun avec ses actions.

<!-- Autres noms : list éléments -->

- **À employer** pour ce qu'une personne possède ou règle : clés d'accès, appareils, adresses.
- **Prendre plutôt** un [tableau](table.md) dès qu'il faut comparer, trier, choisir plusieurs éléments ou changer de page.

## Exemple

```html demo
<ul class="rows">
  <li>
    <div>
      <strong>Ordinateur du bureau</strong>
      <p>Ajoutée le 3 octobre 2026, utilisée aujourd’hui à 09:12</p>
    </div>
    <div class="actions">
      <button class="btn" type="button">Renommer<span class="visually-hidden"> Ordinateur du bureau</span></button>
      <button class="btn" type="button">Retirer<span class="visually-hidden"> Ordinateur du bureau</span></button>
    </div>
  </li>
  <li>
    <div>
      <strong>Clé de secours rangée dans le tiroir de l’entrée</strong> <span class="badge badge-warning">À vérifier</span>
      <p>Ajoutée le 8 mars 2025, jamais utilisée</p>
    </div>
    <div class="actions">
      <button class="btn" type="button">Renommer<span class="visually-hidden"> Clé de secours rangée dans le tiroir de l’entrée</span></button>
      <button class="btn" type="button">Retirer<span class="visually-hidden"> Clé de secours rangée dans le tiroir de l’entrée</span></button>
    </div>
  </li>
</ul>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<ul class="rows">` | Obligatoire. Un `<li>` par élément. |
| `<div>`, premier enfant | Obligatoire. Le texte de la ligne. |
| `avatar` | Facultatif, avant le nom. L'[avatar](avatar.md) d'une personne ou d'un groupe. |
| `<strong>` | Obligatoire. Le nom, qui peut contenir un lien vers la fiche. Un [badge](badge.md) peut le suivre. |
| `<p>` | Facultatif. Le détail, en gris. |
| `actions` | Facultatif. Le [groupe d'actions](actions.md) de la ligne. Il passe sous le texte quand la place manque. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **LIS-01** | Deux actions au plus par ligne. Les autres sont dans la fiche. | relecture |
| **LIS-02** | Mêmes actions, dans le même ordre, sur toutes les lignes. | relecture |
| **LIS-03** | Chaque bouton reprend le nom entier de son élément dans un texte masqué, pour un lecteur d'écran. | relecture |
| **LIS-04** | Une action qui retire ou supprime est un bouton normal. La confirmation dit la conséquence. | relecture |
| **LIS-05** | Pas de liste sans ligne : montrer un [état vide](empty.md). | relecture |

## Sans JavaScript, avec htmx

Chaque action est un formulaire ou un lien. Quand une réponse retire une ligne, son bouton disparaît avec elle : mettre le focus sur le titre de la section, avec `tabindex="-1" autofocus`.
