# Badge d'état, étiquette

Le badge dit dans quel état est une chose. L'étiquette dit à quel groupe elle appartient.

<!-- Autres noms : statut pastille chip -->

- **À employer** à côté d'un nom, dans une ligne de liste ou de tableau, dans l'en-tête d'une fiche.
- **Prendre plutôt** du texte simple pour l'état normal, un [message](message.md) quand il faut expliquer ou faire agir.

## Badge d'état

```html demo
<span class="badge badge-danger">Échouée</span>
```

La couleur suit la gravité.

```html demo
<span class="badge badge-danger">Suspendue</span>
<span class="badge badge-warning">Sans second facteur</span>
<span class="badge badge-success">Vérifiée</span>
<span class="badge badge-info">En cours</span>
<span class="badge">Annulée</span>
```

## Étiquette

Un groupe ou une catégorie, toujours neutre.

```html demo
<span class="tag">Famille</span>
<span class="tag">Archives de l’association</span>
```

## Contrat

| Classe | Rôle |
|---|---|
| `badge` | Obligatoire. Seule, elle dessine un état sans gravité : annulé, archivé, désactivé. |
| `badge-danger` | Échec, blocage, accès retiré. |
| `badge-warning` | À surveiller, incomplet. |
| `badge-success` | Résultat attendu, quand il mérite d'être signalé. |
| `badge-info` | En cours, à venir. |
| `tag` | Étiquette. Ne se combine pas avec `badge`. |

Un texte trop long passe à la ligne, sans être coupé. Dans une colonne de [tableau](table.md), le badge garde une seule ligne jusqu'à 200 px de large, soit une petite trentaine de caractères : les autres cellules lui laissent la place. Sur la ligne choisie, le bleu de `badge-info` devient plus soutenu, pour rester visible.

## Règles

| Règle | | Vérification |
|---|---|---|
| **ETA-01** | Le badge est réservé aux états. Un groupe ou une catégorie reste une étiquette neutre. | relecture |
| **ETA-02** | Le mot suffit pour comprendre, sans la couleur. | relecture |
| **ETA-03** | Dans une liste, l'état normal reste en texte simple : seules les exceptions portent un badge. | relecture |
| **ETA-04** | Un à trois mots. | relecture |
| **ETA-05** | Un même état a le même mot et la même couleur dans toute l'application. | relecture |
| **ETA-06** | Ni l'un ni l'autre ne se clique. | relecture |

## Clavier et lecteurs d'écran

Le mot est lu à sa place, dans la phrase, la ligne ou la colonne. Là où rien ne dit de quoi on parle, ajouter le contexte : `<span class="visually-hidden">État : </span>` avant le badge.

Un badge qui change sous les yeux n'est pas annoncé. Si la personne attend ce changement, l'annoncer avec un [message](message.md).
