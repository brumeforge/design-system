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
| [Séparateur « ou »](separator.md) | `separator` | Livré |

## 2. Se repérer

| Composant | Classe | État |
|---|---|---|
| [Mise en page](page.md), lien d'évitement | `page-top`, `page-side`, `skip-link` | Livré |
| [Menu](nav.md) en haut, à gauche, sur téléphone | `nav` | Livré, à corriger |
| [Lien de retour](back.md) | `back` | Livré |
| [Choix segmenté](segmented.md) | `segmented` | Livré, à corriger |

## 3. Lire et agir

| Composant | Classe | État |
|---|---|---|
| [Badge d'état, étiquette](badge.md) | `badge`, `tag` | Livré, à corriger |
| [Liste de lignes avec actions](rows.md) | `rows` | Livré |
| [Tableau : tri, sélection, pagination, groupes](table.md) | `table` | Livré, à corriger |
| Ligne de tableau qui se déplie | `table` | Maquette validée |
| [Filtres : boutons, panneau, barre pour experts](filters.md) | `filters`, `query` | Livré |
| [Période](period.md) | `period` | Livré |
| [État vide](empty.md) | `empty` | Livré |
| [Fenêtre](dialog.md) | `dialog` | Livré |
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
| [Codes à garder](codes.md) | `codes` | Livré |
| [Long texte, venu de Markdown ou d'un éditeur](prose.md) | `prose` | Livré |

Les noms de classe sont indicatifs tant que le composant n'est pas livré.

## À corriger

**Badge d'état**
- Sur une ligne choisie, le fond du badge d'information se confond avec celui de la ligne. Le mot reste lisible.

**Menu sur téléphone**
- Dans WebKit, le moteur de Safari, un menu ouvert au doigt ou à la souris est sauté par la touche Tab. Ouvert au clavier, tout va bien.

**Choix segmenté**
- En couleurs forcées (contraste élevé de Windows), l'option choisie ne se distingue presque pas des autres.
- Dans Safari, le contour de focus disparaît après une flèche du clavier. La pastille suit bien le choix.
- `disabled` n'a pas d'apparence propre.
- Quatre libellés longs débordent à 320 px.
- La piste disparaît sur `ground-muted`, la couleur du menu latéral.
- Une légende visible déborde de la piste.

**Tableau**
- Sur un téléphone, la barre grandit quand on choisit la première ligne, et la ligne descend d'autant sous le doigt.

**Réglage du thème** (`brume.js`)
- Une valeur inconnue dans le stockage du navigateur provoque une erreur et masque le réglage.
- Inséré plus tard par htmx, le réglage reste masqué.
