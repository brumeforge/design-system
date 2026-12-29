# Silhouette

Prendre la place de ce qui va arriver, pour que la page ne bouge pas.

<!-- Autres noms : squelette placeholder chargement -->

- **À employer** quand une partie de la page arrive après le reste, au premier affichage : un tableau, une liste, un texte.
- **Prendre plutôt** l'[attente](spinner.md) seule pour une valeur ou une ligne. Quand la partie a déjà un contenu, garder l'ancien : un [tableau](table.md) grise ses lignes.

## Exemple

La phrase dit ce qui arrive, la silhouette en montre la forme. Les deux n'apparaissent qu'au bout d'une seconde, mais leur place est prise dès le début.

```html demo
<div class="results"><p class="spinner" role="status">Chargement des connexions</p></div>
<div class="table table-plain skeleton" aria-hidden="true">
  <table>
    <thead>
      <tr><th scope="col">Application</th><th scope="col">Appareil</th><th scope="col">Date</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"></th><td></td><td></td></tr>
      <tr><th scope="row"></th><td></td><td></td></tr>
      <tr><th scope="row"></th><td></td><td></td></tr>
    </tbody>
  </table>
</div>
<a class="no-script" href="?visits">Voir les connexions</a>
```

## Variantes

C'est toujours le HTML de ce qui va arriver, vidé de son texte : chaque élément vide dessine une ligne.

**Deux niveaux de texte.**

```html demo
<div class="results"><p class="spinner" role="status">Chargement des personnes</p></div>
<div class="table skeleton" aria-hidden="true">
  <table>
    <thead>
      <tr><th scope="col">Nom</th><th scope="col">Dernière connexion</th></tr>
    </thead>
    <tbody>
      <tr><th scope="row"><a></a><small></small></th><td></td></tr>
      <tr><th scope="row"><a></a><small></small></th><td></td></tr>
    </tbody>
  </table>
</div>
<a class="no-script" href="?people">Voir les personnes</a>
```

**Un texte.**

```html demo
<div class="results"><p class="spinner" role="status">Chargement du résumé</p></div>
<div class="skeleton" aria-hidden="true"><p></p><p></p><p></p></div>
<a class="no-script" href="?summary">Lire le résumé</a>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `skeleton` | Obligatoire, sur l'élément qui sera remplacé, avec ses propres classes. |
| `aria-hidden="true"` | Obligatoire. La silhouette ne dit rien à un lecteur d'écran. |
| Éléments vides | `<td></td>`, sans espace ni retour à la ligne : un élément qui contient une espace ne dessine rien. |
| `<p class="spinner" role="status">` | Obligatoire, juste avant, dans un `<div class="results">` : l'[attente](spinner.md), à la place du compte. |
| `no-script` | Un lien vers la même chose, pour qui n'a pas de script. |

La silhouette ne contient ni lien avec une adresse, ni champ, ni bouton : le clavier s'y arrêterait. L'en-tête d'un tableau y est donc en texte simple, même si ses colonnes se trient.

## Règles

| Règle | | Vérification |
|---|---|---|
| **ATT-03** | La silhouette ne sert qu'au premier affichage. | relecture |
| **ATT-07** | Autant de lignes que ce qui va arriver, si on le sait. Sinon trois, et cette partie se place en bas de la page, où elle ne pousse rien. | relecture |
| **ATT-08** | Elle est immobile : c'est l'anneau qui dit que cela avance. | relecture |
| **ATT-09** | Jamais sans sa phrase : le gris est trop pâle pour porter seul l'information. | relecture |

## Sans JavaScript, avec htmx

Sans script, la phrase et la silhouette sont cachées, et le lien prend leur place.

Avec htmx, la partie se charge après la page. L'échec y est prêt d'avance, comme pour l'[attente](spinner.md#variantes-et-états).

```html
<div id="visits" hx-get="/people/camille/visits" hx-trigger="load">
  <div class="results"><p class="spinner" role="status">Chargement des connexions</p></div>
  <div class="table table-plain skeleton" aria-hidden="true">…</div>
  <div class="empty" role="alert" data-failed hidden>
    <h3>Les connexions ne s’affichent pas</h3>
    <p>Le serveur n’a pas répondu. Le reste de la fiche est à jour.</p>
    <a class="btn" href="?">Réessayer</a>
  </div>
  <a class="no-script" href="?visits">Voir les connexions</a>
</div>
```

La réponse contient le compte et le tableau, ou l'état vide.
