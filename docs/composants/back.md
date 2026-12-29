# Lien de retour

Remonter d'une fiche à la liste d'où elle vient.

- **À employer** en première ligne du contenu, au-dessus du titre, sur une page un niveau sous une entrée du [menu](nav.md).
- **Prendre plutôt** un [fil d'Ariane](breadcrumb.md) à partir de deux niveaux sous le menu, le bouton « Annuler » pour abandonner un formulaire. Sur une page du menu, ne rien mettre : le menu suffit.

## Exemple

```html demo
<a class="back" href="#exemple">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#arrow-left"/></svg>
  Retour aux personnes
</a>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<a class="back">` | Obligatoire. Un lien, pas un bouton : il mène à une adresse. |
| `href` | L'adresse de la liste, avec ses filtres et sa page si l'application les connaît. Pas de `history.back()` : on peut arriver sur la fiche par un lien reçu. |
| Icône `arrow-left` | Obligatoire, avec `aria-hidden="true"`. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **NAV-02** | Une fiche a un lien de retour nommé, pas de second menu. Le libellé dit où il mène : « Retour aux personnes », jamais « Retour » seul. | relecture |
| **NAV-06** | Un seul lien de retour par page, avant le `<h1>`. | relecture |
