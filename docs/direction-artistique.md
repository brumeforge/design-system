# Direction artistique : Brume

État au 31 décembre 2026. Ce document fait foi ; les rapports de [`recherche/`](recherche/) expliquent d'où viennent les choix.

**L'idée.** La profondeur par la brume : ce qui compte est net, le reste recule. Le normal se tait, l'exception se voit.

**Une identité.** On reconnaît l'application avant de lire son nom. Entre une proposition neutre et une qui a du caractère, prendre la seconde, tant que le texte se lit bien. Le caractère va au cadre de la page, les données restent calmes.

**Le ton visé.** Fin, aéré, moyennement dense et complet : une interface de travail, pas une vitrine.

## Décidé

| Sujet | Choix |
|---|---|
| Couleur | Celle du logo de l'application, à peine foncée quand le texte blanc le demande. Emploi sobre. Sans logo choisi, un bleu franc, entre les essais « Ciel » et « Azur » (60 %). |
| États | Badges et messages teintés, toujours avec un mot. Leurs couleurs ne changent pas avec le logo : « information » reste bleue, car un logo rose ou corail la ferait passer pour une erreur. |
| Relief | Plat : un fond et un contour, aucune ombre, même sur une fenêtre |
| Arrondi | 8 px |
| Police | [Geist](https://github.com/vercel/geist-font), licence SIL OFL 1.1 sans nom réservé. I, l et 1 y sont distincts. L'italique est celle de la police, chargée seulement par les pages qui en contiennent. JetBrains Mono pour les codes, identifiants et adresses IP. |
| Densité | Boutons et champs de 38 px, texte de 14 px, lignes de tableau de 48 px, ou de 56 px avec deux niveaux de texte |
| Confirmer une action | Rien si le résultat se voit. À la place de la ligne si elle disparaît : un contour en tirets, et « Annuler » dedans. Sinon, une notification. |
| Notification | Une feuille unie, avec une icône teintée, en haut au centre du contenu, 12 px sous la barre. Trois au plus, dans la même feuille, la dernière en premier. Sans action, elle part après 8 secondes ; avec une action, un échec ou un travail en cours, elle reste. |
| Fenêtre | Au centre, même sur un téléphone. Derrière, la page se voile : `canvas` à 78 %, sans couleur à part. Seule la recherche rapide est tenue par le haut, et se ferme d’un clic à côté. |
| Thème | Suit le système, avec un réglage Auto (par défaut), Clair, Sombre. Il tient dans un bouton, qui ouvre les trois choix écrits en toutes lettres. |
| Langue avant la connexion | Un bouton à côté du thème, aussi discret que lui, qui porte le nom de la langue en cours. Il ouvre la liste, chaque langue écrite dans la sienne, sans drapeau. Des liens toujours visibles ont été écartés. Sur un site public, les langues restent des liens dans le pied de page. |
| Navigation | Un seul niveau de menu, deux au maximum. Peu d'entrées : menu en haut, contenu centré. Davantage : menu à gauche, rangé sous des titres. Sur téléphone, les deux s'ouvrent avec un bouton « Menu ». Un niveau sous le menu, un lien de retour ; plus bas, un fil d'Ariane, qui s'arrête au parent. |
| Menu actif | Texte en encre, icône à la couleur de l'application. Dans la barre du haut, texte, icône et trait blancs ; dans le menu à gauche et sur téléphone, une pastille claire. En sombre, celle du menu à gauche est plus claire que la colonne, avec un texte et une icône blancs. |
| Barre du haut | À la couleur du logo, texte blanc, dans les deux thèmes. Ce qui s'ouvre depuis la barre garde les couleurs de la page. |
| Menu à gauche d'une application | Toute la colonne est un ciel à la couleur du logo, texte blanc. Il est plus profond que la couleur vive (76 %), et deux bandes de brume l'éclaircissent en bas : sur la couleur vive, le texte blanc ne s'y lirait plus. En sombre, la même teinte à mi-chemin du fond de la page (45 %) : vive, elle éblouirait à côté des données. |
| Barre du haut et menu de section ensemble | Le menu en `ground-muted`, la page blanche en clair, `canvas` en sombre : le menu et la page ne se confondent pas. |
| Nom de la personne | Un lien vers son compte, où se trouve la déconnexion. S'il mène à plusieurs endroits, un bouton avec un chevron, qui ouvre un menu : les pages d'abord, « Se déconnecter » en dernier, sous un trait. |
| Titres du menu | Graisse 600, sans icône ; les entrées ont une icône. Sur un fond gris, les titres sont en encre et les entrées en gris. Sur la couleur du logo, tout est blanc : c'est la seule couleur lisible. |
| Étapes d'un parcours | Avec un menu en haut : en colonne, à gauche du formulaire. Avec un menu à gauche : en ligne, au-dessus. Sur téléphone : « Étape 3 sur 4 » et un trait par étape. |
| Pied de page | Une ligne sous une application, sans fond à part. Sur un site public, des groupes de liens au-dessus, en colonnes. Liens gris, soulignés au survol. En bas de l'écran si la page est courte, jamais flottant. |
| Page d'erreur | Une page à elle, sans en-tête ni menu : le texte à gauche, un dessin à droite, au-dessus sur un téléphone tenu droit. Un dessin par situation, fait de feuilles : une manque, une est verrouillée, une est déchirée, une attend. Seul endroit où le bleu plein sert aussi à dessiner. |
| Tableau de bord | Quatre chiffres, puis des parties titrées : un graphique principal, et ce qui l'explique à côté. Tout est visible, sans onglet. « Grouper par » offre deux ou trois crans, de la minute à l'année selon les dates. |
| Graphiques | La couleur de l'application quand il n'y a qu'une série. À partir de deux, ou à côté d'un échec, une palette fixe qui commence par le bleu : un logo corail passerait pour un échec, un logo vert pour la deuxième série. Quatre couleurs au plus, puis « Autres » en gris. Rouge et orange pour les échecs et les alertes seulement. Chacun se lit aussi en tableau. |
| Avatars | Ronds pour une personne, carrés arrondis pour un groupe. Sans image, des initiales grises : aucune teinte tirée du nom. |
| Date et heure | Deux champs, chacun avec son étiquette. Le jour s'écrit aussi en lettres, dans le champ. L'ordre et les 24 heures suivent la langue de la page et le pays, jamais la langue des menus du navigateur. |
| Nombres et montants | Écrits selon la langue et le pays de la personne, la monnaie étant celle du montant. Monnaie et unité ont le même aspect que le chiffre. Un montant négatif garde la couleur du texte. |
| Champ actif | Contour à l'encre, sur les champs, les cases et les interrupteurs, pour tous les logos : à la couleur d'un logo rouge, un champ actif passerait pour une erreur. Boutons, liens et choix segmentés gardent la couleur du logo. |
| Liens | Soulignés dans une phrase. Seuls : graisse 500, soulignés au survol. Au survol, la couleur ne change pas. |
| Contenu caché | Une flèche avant le titre, qui tourne d'un quart de tour. Seul ou en liste dans la page : titre en bleu, sans cadre, contenu en retrait. Dans un tableau : flèche bleue, nom en encre, détail sous la ligne, aligné sur le nom. |
| Envoi de fichiers | Une zone dessinée, avec des feuilles qui citent les formats. Une image montre son aperçu, un document son format. L'avancement se lit sur la ligne de chaque fichier. |
| Logos | [Vignettes](../logos/README.md) : un nuage dans son ciel, une couleur par nuage |
| Page d'un site | Elle s'ouvre et se ferme sur un ciel à la couleur du logo. Le nuage y est seul, sans sa vignette, net ; les autres, s'il y en a, restent gris et lointains. La brume passe devant, et un écran vivant en sort, jamais une image. La nuit, des étoiles, et le ton du menu à gauche (45 %), que prend aussi la barre du haut. |
| Mails | Le ciel du logo porte le nom et le titre, deux bandes de brume le ferment. Le nuage y est posé seul, sans sa vignette. Dessous, le texte sur fond uni, sans cadre. Police de l'appareil. |
| Infobulle | Fond clair et contour, comme un menu, en 13 px. Elle nomme une icône seule, jamais plus. |
| Icônes | [Tabler](https://tabler.io/icons), version contour, licence MIT |

## Proposé, à valider

- **Graisses.** 400 pour lire, 500 pour repérer, 600 pour les titres.
- **Taille des icônes.** 18 px, trait de 1,5.

## Gardé de côté

- **Notification « Le ciel ».** Elle sort de la barre ou du menu, à la couleur du logo, avec la brume. Trop de caractère pour le moment, mais l'idée plaît.

## Références

- **GitHub, Cloudflare, Sentry**, pour la densité, la navigation, les couleurs et les graphiques. Voir [la fiche](recherche/github-cloudflare-sentry.md).
- **Un outil de support interne**, pour sa finesse : graisses légères, filets presque invisibles, menu gris à pastille blanche, lignes à deux niveaux de texte, recherche globale en haut. Sa capture n'est pas conservée ici, car elle contient des données réelles.

## Essayé et écarté

| Essai | Pourquoi |
|---|---|
| Directions « Atlas » et « Forge » | Brume leur a été préférée |
| Première maquette de Brume | Trop d'arrondis, effet « carte », aspect vieilli |
| « Nappes », « Horizon », « Repère » | Fades, carrés, trop aérés. « Horizon » était le moins mauvais. |
| Couleurs pastel | Pas assez percutantes |
| Boutons en relief, champs creusés | Trop de relief |
| Menu actif en bleu plein | Pas convaincant |
| Pastille claire dans la barre du haut | Le trait lui a été préféré |
| Barre du haut grise, ou trois gris qui descendent de la barre à la page | Trop neutre : la couleur du logo lui a été préférée |
| Menu à gauche gris, ou coloré en tête seulement | Moins reconnaissable : la colonne entière lui a été préférée |
| Menu à gauche tout uni, à la couleur vive du logo | La brume, signature des logos et des mails, y manquait |
| Menu à gauche presque noir en sombre (34 %) | Le brun et le vert ne se reconnaissent plus |
| Trait bleu dans le menu à gauche | La pastille lui a été préférée |
| Titres du menu gris, comme les entrées | On ne les distinguait pas |
| Entrées du menu en encre, petits titres gris, filets | Les titres nets leur ont été préférés |
| Entrées toujours visibles sur téléphone | Beaucoup trop de place : 117 px de haut, contre 61 |
| Filtres en listes déroulantes côte à côte | Trop basiques : un bouton par critère, un panneau, une barre pour les experts |
| Trois mots pour le thème, toujours visibles dans la barre | 197 px, plus que le compte, pour un choix rare. Le bouton en prend 38. |
| Thème qui change à chaque clic, sans panneau | Moins accessible : les choix ne se voient pas, et passer d'Auto à Clair peut sembler sans effet |
| Infobulle en encre, texte clair sur fond noir | Plus forte que le bouton qu'elle nomme |
| Tableau de bord : chiffres clés servant d'onglets | Pas reconnus comme des onglets : on passait à côté de la plupart des graphiques |
| Tableau de bord : grille plate de deux colonnes | Trop simple, pas assez structurée. Des parties titrées, avec un graphique principal, la remplacent. |
| Timeline : heure après le titre, ou grosse pastille pour un échec | Heures mal alignées, fil irrégulier. Le badge suffit à signaler l'échec. |
| Bloc dépliable dans un cadre, titre en noir | Dans la page, le titre bleu dit mieux qu'il se clique, et un formulaire n'a pas de boîte en plus |
| Ligne qui se déplie avec une flèche à part, le nom gardant son lien | Deux cibles voisines, une colonne de plus, et une flèche sans texte |
| Tableau sur téléphone : place gardée en haut pour les actions | Un vide de 27 px au repos. Les actions s'affichent en bas de l'écran. |
| Avatars carrés pour tous | Rond et carré distinguent une personne d'un groupe sans lire |
| Envoi de fichiers avec un bouton et un texte gris, en champ ou en cadre | Très simple, un peu vieillot |
| Date et heure dans un seul cadre, avec les heures à côté du calendrier | Les étiquettes « Jour » et « Heure » disparaissent, et une erreur ne désigne plus l'un des deux |
| Mails en « Lettre » : petit logo, titre noir, texte sur fond uni | « Ciel » lui a été préféré : on y reconnaît l'application avant de lire |
| Monnaie et unité en gris, à côté du chiffre | Le même aspect leur a été préféré : rendu identique sans script, et deux monnaies voisines se distinguent |
| Notification sur le fond de la page, avec un contour gris et un seul mot | On dirait un bouton, et on ne sait pas de quoi elle parle |
| Notification en bas, ou dans un coin de l'écran | Mesuré sur 23 pages modèles : en bas au centre, elle couvre un contrôle dans 69 % des vues à 1280 px, contre 36 % en haut au centre. Sur un écran très large, le coin est trois fois plus loin du clic. |
| Notifications en pile de feuilles | Celles de derrière cachent leur action. Une liste les montre toutes. |
| Mona Sans, Public Sans | Geist leur a été préférée |
| Logos en masses pleines | Trop simplistes et abstraits |
| Logos en volumes bleus, logos au trait | Les vignettes leur ont été préférées |
| Page d'erreur dans la mise en page habituelle : un titre, une phrase, un bouton | Beaucoup trop dépouillée, et un en-tête de trop |
| Page d'erreur centrée, au-dessus d'un nuage et de bandes de brume | Un dessin par situation lui a été préféré |
| Pied de page avec une ligne par groupe de liens | Les liens ne s'alignent pas d'un groupe à l'autre, et c'est plus long sur téléphone |

## Couleurs

Une couleur se choisit par son rôle, jamais par sa valeur.

| Rôle | Clair | Sombre | Usage |
|---|---|---|---|
| `canvas` | `#fafbfc` | `#0b0e14` | Fond de page |
| `ground` | `#ffffff` | `#11151c` | Zones de travail, champs, fenêtres |
| `ground-muted` | `#f3f5f7` | `#171c25` | Menu latéral, piste, survol |
| `pill` | `#ffffff` | `#262f3b` | Menu actif, choix en cours |
| `line` | `#e5e9ee` | `#232b36` | Filets décoratifs, badge neutre |
| `edge` | `#cfd6de` | `#37414e` | Contour des boutons, de la piste |
| `control` | `#848e9b` | `#677384` | Contour des champs |
| `ink` | `#0c121b` | `#f1f4f9` | Texte |
| `ink-muted` | `#57616e` | `#aab5c4` | Texte secondaire |
| `accent` | `#005ce9` | `#1c6cf0` | Action principale |
| `on-accent` | `#ffffff` | `#ffffff` | Texte sur accent |
| `link` | `#0051cc` | `#7eb3ff` | Liens, focus d'un bouton ou d'un lien, marque de sélection |
| `visited` | `#6f35a8` | `#c9a9ff` | Lien déjà visité, dans un long texte |
| `selection` | `#dce9ff` | `#122c56` | Ligne choisie |
| `code-value` | `#0a665c` | `#74d3c6` | Valeur dans un extrait de code |
| `info-bg` | `#dce9ff` | `#122c56` | Fond information |
| `info` | `#0051cc` | `#7eb3ff` | Texte information |
| `success-bg` | `#c4f5d5` | `#073e21` | Fond succès |
| `success` | `#045424` | `#73eea2` | Texte succès |
| `warning-bg` | `#ffe198` | `#4c3502` | Fond attention |
| `warning` | `#5a3b00` | `#ffd261` | Texte attention |
| `danger-bg` | `#ffcfd5` | `#570e1a` | Fond danger |
| `danger` | `#950b23` | `#ffa7b4` | Texte danger, erreur de champ |
| `danger-solid` | `#d41a35` | `#d41a35` | Bouton destructif |
| `chart` | `#005ce9` | `#3d83ff` | Barres et courbes |
| `chart-fail` | `#d41a35` | `#f0465e` | Échecs dans un graphique, point d'un échec dans une timeline |
| `chart-warning` | `#c27800` | `#f5a524` | Alerte dans un graphique |
| `chart-second` | `#098c6f` | `#219b81` | Deuxième série |
| `chart-third` | `#a27cea` | `#8c3cd3` | Troisième série |
| `chart-fourth` | `#a8119a` | `#d659c5` | Quatrième série |

`accent`, `link` et `selection` prennent une autre valeur avec chaque logo (`data-accent`). Ces valeurs sont celles de [`brume/brume.css`](../brume/brume.css), qui fait foi. Un test vérifie leurs contrastes.

## Règles d'usage

Les règles numérotées (`BTN-02`, `CHP-03`…) sont écrites à côté de chaque composant dans [`maquettes/composants.html`](maquettes/composants.html).

## Accessibilité

- Cible : WCAG 2.2 AA. Texte à 4,5:1, contour de champ et graphique à 3:1.
- Les deux maquettes ne relèvent aucun défaut avec axe-core 4.10, en clair, en sombre et en 500 px de large. Un outil automatique ne voit qu'une partie des défauts.
- Le socle est testé dans Chromium, Firefox et WebKit (le moteur de Safari), à 320 px et sans JavaScript. Reste à faire : les lecteurs d'écran.
