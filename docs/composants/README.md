# Composants

Un composant est livré quand il a son CSS dans `brume/`, sa fiche ici et ses tests. La fiche fait foi. D'ici là, la [maquette](../maquettes/composants.html) montre l'apparence validée.

L'ordre est celui des familles : chacune permet de construire un écran de plus.

## 1. Se connecter

| Composant | Classe | État |
|---|---|---|
| [Bouton, lien d'action](btn.md) | `btn` | Livré |
| [Groupe d'actions](actions.md) | `actions` | Livré |
| [Champ de texte, zone de texte, liste](field.md) | `field` | Livré |
| [Champ avec suggestions](suggest.md) | `data-suggest` | Livré |
| [Mot de passe avec « Afficher »](password.md) | `password` | Livré |
| [Code à usage unique](code.md) | `input-code` | Livré |
| [Case, bouton radio](check.md) | `check` | Livré |
| [Date et heure](date.md) | `date`, `date-parts`, `input-time` | Livré |
| [Envoi de fichiers](file.md) | `file` | Livré |
| [Récapitulatif d'erreurs](errors.md) | `errors` | Livré |
| [Formulaire](form.md) | `form` | Livré |
| [Message](message.md) | `message` | Livré |
| [Séparateur « ou »](separator.md) | `separator` | Livré |

## 2. Se repérer

| Composant | Classe | État |
|---|---|---|
| [Mise en page](page.md), lien d'évitement | `page-top`, `page-side`, `skip-link` | Livré |
| [Menu](nav.md) en haut, à gauche, sur téléphone | `nav` | Livré |
| [Lien de retour](back.md) | `back` | Livré |
| [Fil d'Ariane](breadcrumb.md) | `breadcrumb` | Livré |
| [Étapes d'un parcours](steps.md) | `steps` | Livré |
| [Page d'erreur](error-page.md) : introuvable, accès refusé, panne, maintenance | `error-page` | Livré |
| [Réglage du thème](theme.md) | `theme` | Livré |
| [Choix segmenté](segmented.md) | `segmented` | Livré |
| [Recherche rapide, ou palette de commandes](search.md) | `search` | Livré |

## 3. Lire et agir

| Composant | Classe | État |
|---|---|---|
| [Badge d'état, étiquette](badge.md) | `badge`, `tag` | Livré |
| [Avatar](avatar.md) d'une personne ou d'un groupe | `avatar` | Livré |
| [Liste de lignes avec actions](rows.md) | `rows` | Livré |
| [Tableau : tri, sélection, pagination, groupes](table.md) | `table` | Livré |
| Ligne de tableau qui se déplie | `table` | Maquette validée |
| [Bloc dépliable](disclosure.md) | `disclosure` | Livré |
| [Filtres : boutons, panneau, barre pour experts](filters.md) | `filters`, `query` | Livré |
| [Période](period.md) | `period` | Livré, à corriger |
| [État vide](empty.md) | `empty` | Livré |
| [Fenêtre](dialog.md) | `dialog` | Livré |
| [Menu d'actions](menu.md) | `menu` | Livré |
| [Infobulle](tooltip.md), le nom d'une icône seule | `tooltip` | Livré |
| [Interrupteur](switch.md) | `switch` | Livré |

## 4. Suivre

| Composant | Classe | État |
|---|---|---|
| [Attente](spinner.md) | `spinner` | Livré |
| [Progression](progress.md) | `progress` | Livré |
| [Silhouette](skeleton.md) | `skeleton` | Livré |
| [Timeline](timeline.md) | `timeline` | Livré |
| [Graphique](chart.md) : barres, courbes, distribution, grille | `chart` | Livré |
| [Classement](ranking.md) | `ranking` | Livré |
| [Répartition](share.md) | `share` | Livré |
| [Quota](quota.md) | `quota` | Livré |
| [Disponibilité](uptime.md) | `uptime` | Livré |
| [Chiffres clés](figures.md), avec une tendance | `figures`, `data-trend` | Livré |
| [Tableau de bord](board.md) : parties titrées, « Grouper par » | `board` | Livré |

## 5. Lire un texte

| Composant | Classe | État |
|---|---|---|
| [Texte : titres, codes, touches, filet](text.md) | `muted` | Livré |
| [Lien](link.md) | `link` | Livré |
| [Liste de faits](facts.md) | `facts` | Livré |
| [Codes à garder](codes.md) | `codes` | Livré |
| [Extrait de code](snippet.md), avec son résultat ou en plusieurs fichiers | `snippet`, `snippets` | Livré |
| [Long texte, venu de Markdown ou d'un éditeur](prose.md) | `prose` | Livré |

## 6. Regarder et écouter

| Composant | Classe | État |
|---|---|---|
| [Image](image.md), et son affichage en grand | `image`, `viewer` | Livré |
| [Galerie](gallery.md) | `gallery` | Livré |
| [Audio](audio.md) | `player` | Livré |
| [Vidéo](video.md) | `player`, `player-screen` | Livré |

Les noms de classe sont indicatifs tant que le composant n'est pas livré.

## À corriger

**Période**
- Ses deux dates suivent la langue des menus du navigateur : « 01/15/2027 » sur une page en français, dans un Chrome en anglais. Le champ de [date](date.md) n'a pas ce défaut.
