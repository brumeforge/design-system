# Bloc dépliable

Cacher un contenu secondaire sous un titre, seul ou en liste.

<!-- Autres noms : accordéon accordion disclosure details replier plier afficher plus FAQ -->

- **À employer** pour ce que peu de personnes cherchent et dont on peut se passer : des réglages avancés, un détail technique, les réponses d'une page d'aide.
- **Prendre plutôt** le texte affiché tel quel s'il tient en deux lignes ou si presque tout le monde l'ouvrira, un [choix segmenté](segmented.md) pour passer d'une vue à l'autre, un [menu](menu.md) pour des actions, la ligne qui se déplie d'un [tableau](table.md#variantes-et-états) pour le détail d'une ligne, un [extrait de code](snippet.md) pour du code.

**Ne jamais cacher** ce qu'il faut lire pour agir : une conséquence, un prix, une erreur, un champ obligatoire. Un contenu caché derrière ce qui ne ressemble pas à une commande est perdu : garder la flèche et le titre, et ne rien cacher derrière un chiffre, une image ou une icône seule.

## Exemple

```html demo
<form class="form" method="post" novalidate>
  <div class="fields">
    <div class="field">
      <label for="notify">Prévenir à la fin</label>
      <input class="input" id="notify" name="notify" type="email" value="camille.renaud@exemple.fr">
    </div>
    <details class="disclosure">
      <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Réglages avancés</summary>
      <div class="fields">
        <div class="field">
          <label for="folder">Dossier de destination</label>
          <input class="input" id="folder" name="folder" value="/srv/restauration">
        </div>
        <label class="check"><input type="checkbox" name="checksum" checked>Comparer le contenu des fichiers, pas seulement leur date</label>
      </div>
    </details>
  </div>
  <div class="actions">
    <button class="btn btn-primary" type="submit">Restaurer</button>
  </div>
</form>
```

## Variantes et états

**En liste.** Des blocs qui se suivent, sans rien autour : un filet les sépare. Un texte mis en forme va dans un [long texte](prose.md).

```html demo
<details class="disclosure">
  <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Combien de temps une sauvegarde est-elle gardée&nbsp;?</summary>
  <p>Sept jours pour celles de la nuit, six mois pour celles du premier du mois.</p>
</details>
<details class="disclosure">
  <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Que deviennent les fichiers créés depuis la dernière sauvegarde&nbsp;?</summary>
  <div class="prose prose-small">
    <p>Ils restent en place. Une restauration ajoute les fichiers de la date choisie :</p>
    <ul>
      <li>un fichier effacé revient ;</li>
      <li>un fichier modifié est remis à côté, avec sa date dans le nom.</li>
    </ul>
  </div>
</details>
<details class="disclosure">
  <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Pourquoi la taille affichée est-elle plus petite que celle de mes fichiers, alors que rien ne manque à l’arrivée&nbsp;?</summary>
  <p>Les fichiers identiques ne sont gardés qu’une fois.</p>
</details>
```

**Avec ce qui est caché.** Une ligne le dit quand cela compte, par exemple si un réglage a été changé.

```html demo
<details class="disclosure">
  <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg><span>Connexion au serveur <span class="hint">Port changé : 2222</span></span></summary>
  <p>Port 2222, connexion par clé, trois essais espacés d’une minute.</p>
</details>
```

**Avec une erreur dedans.** Le serveur renvoie le bloc ouvert.

```html demo
<details class="disclosure" open>
  <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Options de copie</summary>
  <div class="field">
    <label for="target">Dossier de copie</label>
    <input class="input" id="target" name="target" value="srv/copie" aria-invalid="true" aria-describedby="target-error">
    <p class="error" id="target-error"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>Commencez par une barre oblique : /srv/copie.</p>
  </div>
</details>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<details class="disclosure">` | Obligatoire, un par bloc. |
| `<summary>` | Obligatoire, premier enfant : l'icône `chevron-right`, puis le titre. Ni lien, ni bouton dedans. |
| `<span class="hint">` | Facultatif : ce qui est caché, en quelques mots. Le titre et lui sont alors réunis dans un `<span>`. |
| Un seul élément après `<summary>` | Obligatoire : le contenu, dans un `<p>`, un `<div>`, un `fields` ou un `prose`. |
| `open` | Affiche le bloc ouvert. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **DEP-01** | Le titre dit ce qu'on trouvera : « Réglages avancés », « Détails de la connexion ». Ni « En savoir plus », ni « Cliquez ici ». | relecture |
| **DEP-02** | Un bloc qui contient une erreur arrive ouvert. | relecture |
| **DEP-03** | Aucun champ obligatoire vide dans un bloc fermé. | relecture |
| **DEP-04** | Ouvrir un bloc ne ferme pas les autres : pas d'attribut `name`. On peut comparer deux contenus, et la page ne saute pas. | test |
| **DEP-05** | Pas de bloc dépliable dans un autre. | relecture |

## Clavier et lecteurs d'écran

Entrée ou Espace ouvre et ferme. Tant que le bloc est fermé, Tab saute ce qu'il contient.

Un titre de section se place avant la liste, pas dans `<summary>` : plusieurs lecteurs d'écran n'y voient qu'un bouton.

## Sans JavaScript, avec htmx

Tout marche sans script. Les champs d'un bloc fermé sont envoyés avec le formulaire.

Un bloc remplacé par une réponse reprend l'état écrit par le serveur : le garder hors du fragment, ou renvoyer `open` s'il était ouvert.

À l'impression, un bloc fermé reste fermé.
