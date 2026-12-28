# Composants

Un composant est livré quand il a son CSS dans `brume/`, sa fiche ici et ses tests. La fiche fait foi. D'ici là, la [maquette](../maquettes/composants.html) montre l'apparence validée.

L'ordre est celui des familles : chacune permet de construire un écran de plus.

## 1. Se connecter

| Composant | Classe | État |
|---|---|---|
| [Bouton, lien d'action](btn.md) | `btn` | Livré |
| [Groupe d'actions](actions.md) | `actions` | Livré |
| [Champ de texte, zone de texte, liste](field.md) | `field` | Livré |
| [Mot de passe avec « Afficher »](password.md) | `password` | Livré |
| [Code à usage unique](code.md) | `input-code` | Livré |
| [Case, bouton radio](check.md) | `check` | Livré |
| [Récapitulatif d'erreurs](errors.md) | `errors` | Livré |
| [Formulaire](form.md) | `form` | Livré |
| [Message](message.md) | `message` | Livré |
| Séparateur « ou » | `separator` | À concevoir |

## 2. Se repérer

| Composant | Classe | État |
|---|---|---|
| Mise en page | `page` | À concevoir |
| Menu à gauche | `nav` | Maquette validée |
| Menu en haut, pour peu d'entrées | `nav` | À concevoir |
| Menu sur téléphone | `nav` | À concevoir |
| Lien de retour | `back` | À concevoir |
| [Choix segmenté](segmented.md) | `segmented` | Livré, à corriger |

## 3. Lire et agir

| Composant | Classe | État |
|---|---|---|
| [Badge d'état, étiquette](badge.md) | `badge`, `tag` | Livré, à corriger |
| [Liste de lignes avec actions](rows.md) | `rows` | Livré |
| [Tableau : tri, sélection, pagination](table.md) | `table` | Livré, à corriger |
| Ligne de tableau qui se déplie | `table` | Maquette validée |
| [Filtres](filters.md) | `filters` | Livré |
| [État vide](empty.md) | `empty` | Livré |
| Fenêtre | `dialog` | Maquette validée |
| Menu d'actions | `menu` | Maquette validée |
| [Interrupteur](switch.md) | `switch` | Livré |

## 4. Suivre

| Composant | Classe | État |
|---|---|---|
| Indicateur d'attente, progression, silhouette | `spinner`, `progress`, `skeleton` | Maquette validée |
| Graphique en barres | `chart` | Maquette validée |
| Recherche rapide | `search` | Maquette validée |

## 5. Lire un texte

| Composant | Classe | État |
|---|---|---|
| [Texte : titres, codes, touches, filet](text.md) | `muted` | Livré |
| [Lien](link.md) | `link` | Livré |
| [Liste de faits](facts.md) | `facts` | Livré |
| [Long texte, venu de Markdown ou d'un éditeur](prose.md) | `prose` | Livré |

Les noms de classe sont indicatifs tant que le composant n'est pas livré.

## À corriger

**Badge d'état**
- Sur une ligne choisie, le fond du badge d'information se confond avec celui de la ligne. Le mot reste lisible.

**Choix segmenté**
- En couleurs forcées (contraste élevé de Windows), l'option choisie ne se distingue presque pas des autres.
- Dans Safari, le contour de focus disparaît après une flèche du clavier. La pastille suit bien le choix.
- `disabled` n'a pas d'apparence propre.
- Quatre libellés longs débordent à 320 px.
- La piste disparaît sur `ground-muted`, la couleur du menu latéral.
- Une légende visible déborde de la piste.

**Tableau**
- Sur un téléphone, la barre grandit quand on choisit la première ligne, et la ligne descend d'autant sous le doigt.

**Liens au survol**
- Un lien garde sa couleur au survol. `btn-link` et les liens d'un message prennent encore celle du texte.

**Réglage du thème** (`brume.js`)
- Une valeur inconnue dans le stockage du navigateur provoque une erreur et masque le réglage.
- Inséré plus tard par htmx, le réglage reste masqué.
