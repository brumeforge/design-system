# Liste de faits

Montrer ce que l'on sait d'une chose : des noms et leurs valeurs.

<!-- Autres noms : description définition -->

- **À employer** dans une fiche ou un récapitulatif, pour lire.
- **Prendre plutôt** un [tableau](table.md) pour comparer plusieurs choses, des champs pour modifier.

## Exemple

```html demo
<dl class="facts">
  <div><dt>Application</dt><dd>Photos</dd></div>
  <div><dt>Contenu</dt><dd>18 204 fichiers, 96,4 Go</dd></div>
  <div><dt>Empreinte</dt><dd><code>9f2c41d07be85a3361c0e4d2f7a98b15c6e03d7f24ab9180</code></dd></div>
  <div><dt>Restaurée par</dt><dd class="muted">Personne</dd></div>
</dl>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<dl class="facts">` | Obligatoire. |
| `<div>` | Obligatoire, un par fait. Il contient un `<dt>`, puis un `<dd>`. |
| `<dt>` | Le nom, en gris. Deux ou trois mots. |
| `<dd>` | La valeur. Un [lien](link.md), un [code](text.md#codes-et-touches) ou un [badge](badge.md) peuvent s'y trouver. |
| `muted` | Sur le `<dd>` d'une valeur absente. |

Quand la place manque, la valeur passe sous le nom. Une valeur trop longue passe à la ligne, sans être coupée.

## Règles

| Règle | | Vérification |
|---|---|---|
| **FAI-01** | Une valeur absente s'écrit : « Personne », « Jamais », « Non renseigné ». Ni case vide, ni tiret. | relecture |
| **FAI-02** | L'ordre est le même sur toutes les fiches du même type, le plus consulté d'abord. | relecture |
| **FAI-03** | Le nom ne répète pas le titre de la fiche : « Contenu », pas « Contenu de la sauvegarde ». | relecture |
