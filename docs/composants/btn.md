# Bouton

Déclencher une action, ou mener à une page avec le même poids visuel.

<!-- Autres noms : button cta -->

- **À employer** pour enregistrer, créer, exporter, supprimer, et pour le lien principal d'un écran.
- **Prendre plutôt** un lien ordinaire dans une phrase ou une liste, un [choix segmenté](segmented.md) pour changer une vue. Pour dire qu'une partie de l'écran se charge, l'[attente](spinner.md). Plusieurs boutons ensemble forment un [groupe d'actions](actions.md).

## Exemple

```html demo
<button class="btn btn-primary" type="submit">Enregistrer le profil</button>
```

## Variantes

Le bouton **normal** sert à toutes les autres actions, y compris celle qui ouvre une suppression.

```html demo
<button class="btn" type="button">Exporter la liste</button>
```

Le bouton **discret** accompagne un autre bouton : annuler, garder, passer.

```html demo
<button class="btn btn-quiet" type="button">Annuler</button>
```

Le bouton **dangereux** n'apparaît qu'à la dernière étape, celle qui détruit.

```html demo
<button class="btn btn-danger" type="submit">Supprimer le groupe</button>
```

Une **icône** précède le libellé.

```html demo
<button class="btn" type="button">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#plus"/></svg>
  Ajouter une clé d’accès
</button>
```

Une **icône seule** demande `btn-icon` et un nom. L'[infobulle](tooltip.md) l'affiche au survol et au clavier, mais pas au doigt : la réserver à un geste connu, comme copier ou fermer.

```html demo
<button class="btn btn-icon" type="button" aria-label="Copier l’adresse">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>
</button>
```

L'**action en ligne** suit un texte court, sans prendre la hauteur d'un bouton.

```html demo
<span>Code envoyé à 14:05.</span>
<button class="btn btn-link" type="button">Renvoyer le code</button>
```

Un **lien** qui mène à une page prend les mêmes classes.

```html demo
<a class="btn" href="#exemple">Voir le journal</a>
```

## États

**En cours.** `data-busy` donne le libellé d'attente. `brume.js` l'affiche avec un anneau si la réponse tarde plus d'une seconde, et ignore les clics suivants dès le premier.

```html demo
<button class="btn btn-primary" type="submit" data-busy="Création">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#plus"/></svg>
  Créer le groupe
</button>
```

Le même état, déjà posé :

```html demo
<button class="btn" type="button" aria-busy="true">Export</button>
```

**Indisponible.** Le bouton reste atteignable au clavier, et la raison est écrite à côté.

```html demo
<button class="btn" type="button" aria-disabled="true" aria-describedby="delete-why">Supprimer le compte</button>
<span id="delete-why">C’est la seule personne à administrer cet espace.</span>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `btn` | Obligatoire. Seul, il dessine le bouton normal. |
| `btn-primary`, `btn-quiet`, `btn-danger`, `btn-link` | Une seule à la fois. |
| `btn-icon` | Bouton carré, pour une icône seule. Se combine avec `btn-quiet`. Toujours avec `aria-label`, jamais avec `title`. |
| `aria-label` | Obligatoire avec `btn-icon` : le nom lu par les lecteurs d'écran et affiché par l'infobulle. |
| `type` | Obligatoire sur `<button>` : `submit` pour envoyer le formulaire, sinon `button`. |
| Libellé | Du texte posé directement dans le bouton, après l'icône. `brume.js` remplace ce texte pendant l'attente, ou `aria-label` s'il existe. |
| `data-busy` | Libellé d'attente. Sur un bouton qui envoie un formulaire, ou qui lance une requête htmx. |
| `aria-busy="true"` | Dessine l'anneau, à la place de l'icône. `brume.js` le pose et le retire. Une application qui envoie elle-même sa requête fait de même. |
| `aria-disabled="true"` | Dessine l'état indisponible. Toujours avec `type="button"` et `aria-describedby`. |

`disabled` a la même apparence, mais le clavier saute le bouton et sa raison n'est pas lue : préférer `aria-disabled`.

## Règles

| Règle | | Vérification |
|---|---|---|
| **BTN-01** | Un seul bouton principal par écran, hors fenêtre ouverte. | relecture |
| **BTN-02** | Libellé = verbe + objet. Jamais « OK », « Oui » ni « Valider » seul. Le verbe seul suffit pour « Annuler ». | relecture |
| **BTN-03** | Un formulaire incomplet ne désactive pas l'envoi. Une action interdite dit pourquoi, à côté. | relecture |
| **BTN-04** | Le rouge plein n'apparaît que dans l'étape qui supprime vraiment. Le bouton qui y mène est normal. | relecture |
| **BTN-05** | Aucune ombre. Le survol et le clic changent seulement le fond, ou soulignent une action en ligne. | relecture |
| **BTN-06** | Un bouton sans texte visible porte un `aria-label` qui nomme l'action et son objet. | axe |
| **BTN-07** | `<button>` agit, `<a>` mène à une adresse. Jamais de `<a>` sans `href`. | relecture |
| **BTN-08** | Une action en ligne se place après la phrase, jamais dedans : rien ne la souligne. | relecture |
| **BTN-09** | Le libellé d'attente nomme l'action en un mot : « Enregistrement », sans points de suspension. | relecture |
| **BTN-10** | Pas de `data-busy` sur un envoi natif qui laisse la page en place : téléchargement, nouvel onglet, `method="dialog"`. Rien n'y signale la fin, et le bouton resterait bloqué. | relecture |
| **BTN-11** | Une icône seule est réservée à un geste connu (INF-02). | relecture |

## Clavier et lecteurs d'écran

Entrée et Espace déclenchent un `<button>`, Entrée seule suit un `<a>`. Pendant l'attente, le bouton garde le focus et change de nom. Le résultat s'annonce ailleurs, dans une zone `role="status"` déjà présente dans la page.

## Sans JavaScript, avec htmx

Sans script, le formulaire part normalement, sans libellé d'attente, et un double clic peut l'envoyer deux fois. Le serveur doit donc toujours refuser un doublon, comme il refuse une action indisponible.

Si la personne arrête le chargement pendant un envoi natif, le bouton reste en attente jusqu'au rechargement de la page.

Avec htmx 4, rien à régler, même pour un bouton inséré plus tard. Ne pas ajouter `hx-disable` : il fait perdre le focus. Si la réponse remplace le bouton, lui donner un `id` stable pour garder le focus.
