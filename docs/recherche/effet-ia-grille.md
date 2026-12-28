# Grille « air d'IA » pour Brume

Version du 28 décembre 2026.

## Mode d'emploi

- Juger des **rendus** (clair, sombre, 1280 px et mobile), logo et nom masqués, puis le code. Ne jamais juger d'après l'explication de l'agent qui a produit l'écran.
- Répondre oui ou non. « Oui » = l'indice est présent sur au moins un écran, sauf mention contraire. « Sans objet » compte zéro.
- Un indice prouve un choix par défaut, pas l'usage d'une IA. Une exception est admise si sa raison, propre au produit, est écrite dans le design system.
- Preuve : **M** mesuré, **A** argumenté ou déclaré par un éditeur de modèle, **O** opinion ou jugement propre à cette grille.

## Les contrôles

| N° | Question (oui = indice présent) | Poids | Où | Preuve | Faux positif à écarter |
|---|---|---|---|---|---|
| 1 | Flouté et sans logo, au moins la moitié des écrans se superposent-ils à un bloc de série (shadcn login, dashboard, tasks) : mêmes éléments, même ordre ? | 3 | image | M | GitHub et Stripe ont aussi « mot de passe oublié » à droite du libellé. La convention seule ne compte pas, l'écran entier oui. |
| 2 | Manque-t-il une décision de forme propre au produit, visible sans logo ni texte, et tenue sur tous les écrans ? | 3 | image | A | Un formulaire de réglages isolé peut rester neutre. |
| 3 | Les « variantes » proposées ont-elles la même structure et seulement une autre peinture ? | 2 | code | M | Normal pour comparer des palettes ou pour les thèmes d'un même produit. |
| 4 | Le contenu est-il découpé en boîtes arrondies (cartes, bandeaux, coque flottante, boîte dans une boîte) sans que la boîte soit l'objet manipulé ? | 2 | image | A | Dialogue, objet déplaçable, élément sélectionnable. |
| 5 | La connexion est-elle coupée en deux avec un panneau vide, une photo ou un slogan ? | 2 | image | O | Panneau utile : application demandée, incident, aide. |
| 6 | Reconnaît-on un look de repli nommé : violet-indigo ; crème, serif et terre cuite ; noir de série (#0a0a0a, zinc) et un accent ; ardoise ou bleu nuit ; journal à filets, angles nets et grands titres ; aplat vif en ouverture ? | 2 | image, code | M/A | Couleur de marque antérieure et documentée. Le violet seul n'est pas un indice. |
| 7 | Cinq jetons ou plus, fond compris, tiennent-ils dans 30° de teinte, sans seconde teinte ayant un rôle ? | 2 | code | A | Gris réellement neutres et un accent : ne compte pas. |
| 8 | Y a-t-il dégradé, halo, verre dépoli ou forme floue sans fonction ? | 1 | image, code | M | Voile de dialogue, barre au-dessus d'un contenu qui défile. |
| 9 | La police est-elle le défaut (Inter, Geist, système) ou le « bon goût gratuit » (Space Grotesk, Instrument Serif) sans échelle ni raison écrite ? | 2 | code | M | Inter avec une vraie échelle ; pile système choisie pour la légèreté. |
| 10 | Trouve-t-on des ornements de gabarit : surtitre en capitales, « A · B · C », 01/02/03 sans ordre, flèche collée aux liens, petite chasse fixe décorative ? | 2 | image, code | M/A | Chasse fixe pour un code à comparer ou recopier ; numéros d'une vraie suite. |
| 11 | Tout le contenu est-il gris sauf la première colonne ou le titre (plus de 60 % des cellules atténuées) ? | 1 | code | O | Colonne réellement secondaire. |
| 12 | Un mot du titre est-il coloré, en italique ou en dégradé ? | 1 | image | M | Rare en application ; terme recherché surligné. |
| 13 | Une barre colorée borde-t-elle une carte, une alerte ou une ligne ? | 2 | image, code | M | Repère de la page courante dans une navigation : ne compte pas. |
| 14 | Un même rayon partout, ou des pilules par réflexe ? | 1 | code | M, contradictoire | Marque ronde partout ; étiquettes et filtres. |
| 15 | L'état normal porte-t-il un signe (pastille, coche, « Actif » sur chaque ligne) ? | 2 | image | A | État qui change sous les yeux, ou écran dont c'est le sujet. |
| 16 | Les icônes sont-elles un jeu de série non retouché, en pastille teintée, ou des emojis ? | 1 | image, code | M | Jeu de série choisi, limité et redimensionné avec soin. |
| 17 | Une illustration dit-elle le thème au premier degré (nuage, vagues, montagne) sans rien apprendre ? | 1 | image | O | Symbole de marque ; illustration qui explique un geste. |
| 18 | Y a-t-il des modules de série : quatre tuiles de chiffres avec variation, « Bon retour », visite en trois diapos, état vide illustré, erreur vague ? | 2 | image | A | Un chiffre suivi d'une décision réelle. |
| 19 | Une phrase pourrait-elle servir à un concurrent, ou raconte-t-elle la consigne plutôt que l'action (slogan, triades, « Question ? Action ») ? | 2 | texte | A | Libellés standards attendus : « Se connecter ». |
| 20 | Les données sont-elles trop sages ou fausses : longueurs égales, aucun cas limite, chiffres inventés, total ou filtre incohérent ? | 2 | image | M | Exemples déclarés dans une documentation. |
| 21 | Ne montre-t-on que le cas idéal (ni erreur, ni vide, ni chargement, ni refus) ? | 2 | image, code | M | Première esquisse, si c'est écrit. |
| 22 | Apparitions en fondu, cartes qui se soulèvent, compteurs animés ? | 1 | code | M | Mouvement qui montre un changement demandé. |
| 23 | Valeurs hors jetons, ou police, rayon, couleur qui dérivent d'un écran à l'autre ? | 2 | code | A | Exception commentée. |
| 24 | Restes de générateur : balises, commentaires de section, « Acme », police déclarée mais non chargée ? | 1 | code | A | Bibliothèque assumée et personnalisée. |

Total possible : 42. Les contrôles 8, 12 et 22 visent surtout les pages vitrines.

## Conclure

- **Refus immédiat** : contrôles 1 et 2 à « oui » ensemble.
- **0 à 6** : pas d'air d'IA notable.
- **7 à 12** : à reprendre, en commençant par les poids 3 puis 2.
- **13 et plus** : interface générique, revoir la composition avant la peinture.

Les poids et les seuils sont une proposition raisonnée, **non validée** par un test auprès de personnes. Un écart de un ou deux points n'est pas significatif.

## Résultats au 28 décembre 2026

| Objet | Contrôles à « oui » | Score |
|---|---|---|
| Première maquette | 1, 4, 6, 7, 14, 15, 16, 17, 19, 20, 21, 23 | 22 |
| Planche de palettes | 1, 2, 6, 7, 13, 15, 16, 20 | 17 |
| Nappes | 1, 2, 3, 5, 6, 7, 10, 11, 15, 19, 20, 21 | 25 |
| Horizon | 1, 2, 3, 10, 11, 15, 19, 20, 21 | 19 |
| Repère | 2, 3, 6, 7, 10, 11, 15, 19, 20, 21 | 20 |

Vérifiable par script : 6 (codes couleur), 7, 8, 9, 10 (en partie), 11, 13, 14, 23, 24. Les autres demandent un regard sur le rendu.
