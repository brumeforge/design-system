# Attente

Dire qu'une chose est en cours, quand on ne sait pas combien de temps elle prendra.

<!-- Autres noms : chargement loader loading anneau patienter -->

- **À employer** pour une partie de l'écran qui arrive ou se met à jour : une liste filtrée, une valeur à calculer.
- **Prendre plutôt** l'attente du [bouton](btn.md#states) après un clic qui envoie quelque chose. Une [silhouette](skeleton.md) en plus, pour tenir la place d'un tableau ou d'un texte qui arrive. La [progression](progress.md) quand l'avancement est connu. Rien du tout quand toute la page change : le navigateur le montre déjà.

## Exemple

```html demo
<p class="spinner" role="status">Chargement des connexions</p>
```

L'anneau et la phrase n'apparaissent qu'au bout d'une seconde. Leur place est prise dès le début.

## Variantes et états

**À la place d'une valeur.** La phrase prend la place de la valeur, sur une seule ligne.

```html demo
<dl class="facts">
  <div><dt>Contenu</dt><dd>18 204 fichiers</dd></div>
  <div>
    <dt>Espace utilisé</dt>
    <dd>
      <p class="spinner" role="status">Calcul en cours</p>
      <a class="no-script" href="?size">Calculer l’espace utilisé</a>
    </dd>
  </div>
</dl>
```

**Une liste qui se met à jour.** Rien à dessiner : `data-busy`, sur le compte, donne la phrase. `brume.js` l'écrit à la place du compte si la réponse tarde plus d'une seconde, pendant que les lignes du [tableau](table.md) passent en gris. L'ancien total ne passe donc pas pour le nouveau.

```html demo
<div id="spending">
  <div class="results">
    <p data-busy="Recherche en cours">318 dépenses <span>Total : <strong>14 907,52 €</strong></span></p>
  </div>
  <div class="table">
    <table>
      <caption class="visually-hidden">Dépenses</caption>
      <thead>
        <tr><th scope="col">Dépense</th><th scope="col">Payé par</th><th scope="col" class="number">Montant</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row"><a href="#exemple">Supermarché des Halles</a></th><td>Louis</td><td class="number">42,24 €</td></tr>
        <tr><th scope="row"><a href="#exemple">Menuiserie Vasseur et fils</a></th><td>Camille</td><td class="number">480,00 €</td></tr>
      </tbody>
    </table>
  </div>
  <div class="empty" role="alert" data-failed hidden>
    <h3>Les dépenses ne s’affichent pas</h3>
    <p>Le serveur n’a pas répondu. Rien n’est perdu.</p>
    <a class="btn" href="?">Réessayer</a>
  </div>
</div>
```

**Un échec.** `data-failed` marque l'[état vide](empty.md) à montrer si le réseau coupe, si le serveur met plus d'une minute ou s'il tombe en panne. `brume.js` le met à la place de toute la partie : les anciennes lignes ne répondraient plus à la demande.

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<p class="spinner" role="status">` | L'attente écrite dans la page. Du texte seul. |
| `data-busy` | Sur le compte d'une liste que htmx remplace : la phrase à montrer. Sur le `<p>` de l'état vide quand la liste n'a rien donné. |
| `data-failed`, `hidden`, `role="alert"` | Sur ce qui se montre en cas d'échec : un [état vide](empty.md) pour une liste, un `<p>` pour une valeur. Enfant direct de la partie que htmx remplit, avec un lien ou un bouton. À renvoyer dans chaque réponse. |
| `no-script` | Un lien vers la même chose, pour qui n'a pas de script. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **ATT-01** | Moins d'une seconde : aucun indicateur. | test |
| **ATT-04** | La phrase nomme ce qui est en cours : « Recherche en cours », « Chargement des connexions ». Ni « Veuillez patienter », ni points de suspension. | relecture |
| **ATT-05** | Une seule phrase d'attente par partie de l'écran, à la place de ce qu'elle annonce. | relecture |
| **ATT-06** | Toute attente a une fin : la réponse, ou l'échec avec un moyen de réessayer. Une tâche de plus de dix secondes continue sans la page, et la personne peut partir. | relecture |

## Clavier et lecteurs d'écran

Rien ne prend le focus. Dans une liste, la phrase est annoncée une fois, au bout d'une seconde, puis le nouveau compte par la zone d'annonce des [filtres](filters.md#sans-javascript-avec-htmx). L'échec est annoncé, et le focus va sur « Réessayer » si ce qui le portait a disparu.

Ne pas poser `aria-busy` sur un élément qui contient la phrase : des lecteurs d'écran se taisent jusqu'à ce qu'il parte.

Si les animations sont réduites, l'anneau tourne cinq fois moins vite.

## Sans JavaScript, avec htmx

Sans script, rien n'arrivera : la phrase est cachée, et le lien `no-script` prend sa place.

Une valeur qui arrive après la page :

```html
<dd hx-get="/storage/size" hx-trigger="load">
  <p class="spinner" role="status">Calcul en cours</p>
  <p role="alert" data-failed hidden>Calcul impossible. <a href="?">Réessayer</a></p>
  <a class="no-script" href="?size">Calculer l’espace utilisé</a>
</dd>
```

Pour une liste, `hx-target` vise la partie qui contient le compte, le tableau et l'échec ; `hx-indicator` vise le tableau, pour griser ses lignes. L'assemblage complet est dans la fiche des [filtres](filters.md#sans-javascript-avec-htmx).

- Une réponse d'erreur (500 et plus) n'est pas affichée quand `data-failed` est là, sauf si elle choisit une autre place avec `HX-Retarget`. Une réponse 422 l'est.
- Une recherche tapée vite annule la précédente avec `hx-sync` : l'attente continue, sans repartir de zéro.
- Pour abandonner avant une minute, régler `hx-config='{"timeout": 10000}'` sur l'élément qui envoie la requête.
