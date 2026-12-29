# Groupe d'actions

Ranger ensemble les boutons qui portent sur la même chose.

- **À employer** à la fin d'un formulaire, dans l'en-tête d'une fiche, sous une section.
- **Prendre plutôt** un [bouton](btn.md) seul quand il n'y a qu'une action sans explication, un [choix segmenté](segmented.md) quand une seule option s'applique à la fois, un [menu d'actions](menu.md) pour les actions peu fréquentes.

## Exemple

```html demo
<div class="actions">
  <button class="btn btn-primary" type="submit">Enregistrer le profil</button>
  <button class="btn btn-quiet" type="button">Annuler</button>
</div>
```

## Variantes et états

Avec un bouton icône, qui garde sa taille sur un téléphone.

```html demo
<div class="actions">
  <button class="btn" type="button">Exporter la liste</button>
  <button class="btn btn-icon" type="button" aria-label="Régler l’affichage">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#settings"/></svg>
  </button>
</div>
```

Avec une action indisponible et sa raison.

```html demo
<div class="actions">
  <button class="btn" type="button">Suspendre le compte</button>
  <button class="btn" type="button" aria-disabled="true" aria-describedby="group-why">Supprimer le compte</button>
  <p id="group-why">C’est la seule personne à administrer cet espace. Donnez d’abord ce rôle à quelqu’un d’autre.</p>
</div>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<div class="actions">` | Obligatoire. Aligne les boutons et les fait passer à la ligne. |
| `btn` | Les [boutons](btn.md), enfants directs du groupe. |
| `<p>` | Facultatif. La raison d'une action indisponible, ou un résultat (`role="status"`). |

Jusqu'à 760 px de large, les boutons se partagent la ligne et un libellé long prend la sienne.

## Règles

| Règle | | Vérification |
|---|---|---|
| **ACT-01** | Le bouton principal vient en premier. Dans une fenêtre, il vient en dernier. | relecture |
| **ACT-02** | Une action indisponible vient en dernier, et sa raison juste après elle. | relecture |
| **ACT-03** | Un groupe n'a qu'une action indisponible expliquée. S'il y en a deux, faire deux groupes. | relecture |
| **ACT-04** | Un bouton icône accompagne un seul bouton texte. Après deux, il se retrouve seul sur sa ligne sur un téléphone. | relecture |

## Clavier et lecteurs d'écran

Tab passe d'un bouton à l'autre, dans l'ordre affiché. Le groupe n'est pas annoncé : le titre de la section dit déjà sur quoi portent les actions.
