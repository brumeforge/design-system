# État vide

Dire pourquoi il n'y a rien à montrer, et proposer une issue.

- **À employer** à la place d'un [tableau](table.md) ou d'une [liste de lignes](rows.md), jamais dedans.
- **Prendre plutôt** un [message](message.md) quand seule une partie de l'écran a échoué et que le reste sert encore, une [page d'erreur](error-page.md) quand toute la page manque.

## Exemple

Rien encore : expliquer à quoi cela sert, et proposer de commencer.

```html demo
<div class="empty">
  <h3>Aucun groupe</h3>
  <p>Un groupe ouvre plusieurs applications d’un coup.</p>
  <button class="btn" type="button">Créer un groupe</button>
</div>
```

## Variantes

**Aucun résultat** : rappeler la recherche, et permettre d'en sortir.

```html demo
<div class="empty">
  <h3>Aucun résultat pour « garnie »</h3>
  <p>Vérifiez l’orthographe ou retirez le filtre Famille.</p>
  <a class="btn" href="?">Retirer les filtres</a>
</div>
```

**Échec** : dire ce qui s'est passé et ce qui est sauf. Avec htmx, il est prêt d'avance dans la page : voir l'[attente](spinner.md#variantes-et-états).

```html demo
<div class="empty">
  <h3>Le journal ne s’affiche pas</h3>
  <p>Le serveur n’a pas répondu. Rien n’est perdu.</p>
  <a class="btn" href="?">Réessayer</a>
</div>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<div class="empty">` | Obligatoire. |
| Un titre | Obligatoire. `<h2>` ou `<h3>` selon la page : l'apparence ne change pas. |
| `<p>` | Obligatoire. Une ou deux phrases. |
| `btn` | Obligatoire. Une seule issue, bouton ou lien. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **TAB-04** | Trois vides différents : rien encore, aucun résultat, échec. Chacun propose une issue. | relecture |
| **VID-01** | Ni illustration, ni icône. | relecture |
| **VID-02** | Pas d'état vide pendant un chargement : on ne sait pas encore s'il n'y a rien. | relecture |
| **VID-03** | Sans résultat, « Retirer les filtres » est dans l'état vide, et les [filtres](filters.md) ne le répètent pas. | relecture |
