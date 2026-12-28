# L’effet « interface générée par IA »

> Rapport de recherche du 28 décembre 2026, conservé sans les passages propres à une application. Les choix retenus ensuite sont dans [direction-artistique.md](../direction-artistique.md) et priment sur ses recommandations.

## Verdict

- **Les trois versions de la v2 échouent à la grille** : Nappes 25, Horizon 19, Repère 20 sur 42 (interface générique dès 13).
- Seize de ces points leur sont communs. Ils viennent de la structure, des textes et des données : changer de palette n'y fera rien.
- **La plus « IA » à l'image : Nappes. La moins : Repère**, d'assez peu. C'est mon jugement, et je suis un modèle de la même famille que l'auteur.
- **Le look « sobre, filets fins, un accent, texte secondaire gris » est bien le nouveau défaut des écrans d'application.** C'est argumenté, pas mesuré :
  - OpenAI le prescrit à ses modèles : « Default to Linear-style restraint », peu de couleurs, un accent, des filets plutôt que des cartes ([guide GPT-5.4](https://developers.openai.com/blog/designing-delightful-frontends-with-gpt-5-4)).
  - [yage.ai](https://yage.ai/share/llm-ui-smells-two-step-audit-en-20261212.html) (12 déc. 2026) annonce un troisième ordre, le « minimalisme stérile ».

## Les indices, du plus au moins révélateur

1. **La même composition quel que soit le sujet (mesuré).**
   - [Design Creativity Bench](https://arxiv.org/abs/2610.11539) (oct. 2026, 15 modèles, 2 400 écrans, dont tableaux et réglages) : quand le domaine change, les modèles varient de 0,581, les designers de 0,902. Les réglages varient le moins (0,554).
   - [Comparaison avec le web réel](https://arxiv.org/abs/2612.04369) (nov. 2026) : pages générées reconnues à 97-98,5 % par leur structure.
2. **Les blocs shadcn/ui (mesuré, déclaré).** Couleurs par défaut sur 61 % de [120 pages faites par IA](https://buildtolaunch.substack.com/p/fix-ai-slop-website-design) (oct. 2026). L'auteur de shadcn : « all apps started looking the same […] My bad » ([déc. 2025](https://ui.shadcn.com/docs/changelog/2025-12-shadcn-create)).
3. **Les looks de repli (mesuré, mouvant).**
   - Violet en 2024-2025, puis crème, serif et terre cuite.
   - [Test du 22 déc. 2026](https://github.com/funboy322/avoid-ai-design/blob/main/docs/model-defaults.md) : 14 pages vitrines sur 14 sur fond blanc cassé chaud avec Opus 5.5, aucune avec Opus 5.6, qui ouvre 14 fois sur 14 sur un fond coloré. Petit échantillon, un seul testeur.
   - [Anthropic](https://github.com/anthropics/skills/tree/main/skills/frontend-design) nomme aussi le noir à accent unique, le « journal » à filets et angles nets, et les cartes identiques.
4. **Les ornements de gabarit (mesuré, déclaré).** Surtitres en capitales (42 % des 120 pages), « A · B · C », petite chasse fixe décorative, flèches.
5. **La palette d'une seule teinte (déclaré).** Proscrite par [OpenAI](https://developers.openai.com/api/docs/guides/frontend-prompt), avec l'ardoise et le beige.
6. **Bordure colorée à gauche, icône au-dessus de chaque carte (mesuré).** [Krebs](https://www.adriankrebs.ch/blog/design-slop/) (avril 2026) confirme 1 590 pages, 16 motifs et 22 % à quatre motifs ou plus. Il annonce 5 à 10 % de faux positifs.
7. **États et textes (opinion, retours d'usage).** Signe sur ce qui va bien, consigne recopiée à l'écran, erreurs vagues, états vides illustrés.

**Transfert aux applications**
- Se transfèrent : 1, 2, 5, 7 et la bordure colorée.
- Peu ou pas : titre centré, mot accentué, fondu au défilement, bandeau de chiffres.
- Propres aux applications : quatre tuiles « +20,1 % », coque latérale, connexion en deux volets.

**Et ensuite ?** Probablement le minimalisme stérile, puis le faux « fait main ». C'est une prévision.

**Faux positifs à ne pas fuir**
- Connexion courte, « mot de passe oublié » à droite (GitHub et Stripe aussi), tableau à filets, `select` natif.
- Barre sous l'onglet courant, focus épais, Inter bien réglée.
- Le violet : un tiers de [202 sites soignés](https://github.com/hankimis/ai-design-tells) en utilisent.

## La grille

24 contrôles oui/non, avec poids, preuve et faux positif, dans [effet-ia-grille.md](effet-ia-grille.md).

- **Poids 3** : écrans superposables à un bloc de série ; aucune forme propre au produit.
- **Poids 2** : variantes seulement repeintes, boîtes inutiles, connexion à panneau vide, look de repli, teinte unique, police par défaut, ornements, bordure colorée, signe sur l'état normal, modules de série, phrases interchangeables, données trop sages, cas idéal seul, jetons contournés.
- **Poids 1** : dégradés, tout gris, mot accentué, rayon unique ou pilules, icônes de série, illustration littérale, animations, restes de générateur.

**Seuils** : 0-6 correct, 7-12 à reprendre, 13 et plus générique. Refus immédiat si les deux poids 3 sont à « oui ». Poids et seuils sont ma proposition, non validée ; un ou deux points d'écart ne signifient rien.

## Audit de la v2

### Commun aux trois (16 points)

| Constat | Changement exact |
|---|---|
| Portail : même balisage dans les trois. Tableau : identique entre Nappes et Horizon, à 93 % dans Repère. | Redessiner trois compositions, pas trois thèmes. |
| Aucune forme propre au produit, hors logo. | Voir « Décisions ». |
| 36 cellules sur 48 sont grises : tout recule, donc rien ne ressort. | Passer « Second facteur » et « Dernière connexion » en `--ink` ; garder le gris pour l'e-mail et les groupes. |
| Coche et « Active » sur cinq lignes. | Laisser la cellule vide quand tout va bien. |
| Sacha signalé trois fois : bandeau, « Aucun », « À protéger ». | Garder le bandeau et « Aucun » en couleur. « À protéger » n'est pas un état de compte : le retirer de la colonne et en faire un filtre « Sans second facteur ». |
| Le filtre État n'a pas « Active ». | L'ajouter. |
| Adresses en chasse fixe 13 px grise au portail. | Les mettre en police d'interface, ou ne les montrer qu'en cas de doublon. |
| « Un compte pour toutes les applications de la maison. » : slogan. | Supprimer, ou dire l'utile : « Vous allez ouvrir Photos ». |
| « Sans mot de passe ? Recevoir un lien par e-mail » : formule de gabarit. | Un seul lien : « Recevoir un lien de connexion par e-mail ». |
| Descriptions en triades (« Factures, contrats, garanties » ; « Lumières, chauffage, volets »). | N'afficher que ce que l'administrateur a écrit, sinon rien. |
| « Maison » mène à `domotique.maison.example`. | Nommer l'application « Domotique ». |
| Données trop lisses, aucun état d'échec. | Ajouter un nom très long, un compte sans e-mail, 40 lignes, une recherche vide, un mot de passe refusé, une application en panne. |

À garder : « Inviter une personne », « Envoyer un rappel à Sacha », les accords avec « personne », les filtres natifs.

### Nappes : 25, la plus « IA »

- **Connexion** : logo en haut d'un panneau teinté vide, formulaire à droite, comme l'exemple « Authentication » de shadcn. La bande intermédiaire (295-390 px) ressemble à un défaut d'affichage. → Supprimer le panneau, ou y mettre l'application demandée.
- **Clair** : les neuf jetons testés tiennent dans 8° de bleu. → Rendre neutres `ground`, `line` et `ink`.
- **Sombre** : `#0a0a0a` et un accent bleu pâle, soit le noir de série. → Remonter le fond et distinguer les nappes par la clarté.
- Les nappes n'existent que sur la connexion et la barre latérale. → En faire la structure de tous les écrans, ou changer de nom.

### Horizon : 19

- **Connexion** : même ordre, élément par élément, que le bloc `login-01` de shadcn (sous-titre et carte en moins). → Commencer par la clé d'accès, puis un seul champ.
- Blanc, bleu et Plex font plutôt « outil d'entreprise » que « IA » : sûr, mais anonyme. Meilleure base neutre des trois.

### Repère : 20, la moins « IA »

- **Pour** : prune rare, titres larges, connexion asymétrique qui n'est pas un bloc de série.
- **Contre** : le portail (filets, rayon 2 px, grands titres, chasse fixe) reproduit le look « journal » listé par Anthropic. → Retirer les filets et ordonner par usage.
- Les neuf jetons tiennent dans 10° de rose. → Fonds et textes neutres, prune réservée à l'action.
- I et l presque identiques en Mona Sans, d'après votre planche : gênant pour des identifiants. → Prendre Atkinson Hyperlegible ou Radio Canada.

### Les deux premiers objets

- **Première maquette : 22.** Coque arrondie flottante proche du `dashboard-01` de shadcn, pilules, pastille « Actif » partout, nuage et vagues au premier degré. → Abandonner la coque, le bandeau en boîte et l'illustration.
- **Planche : 17.**
  - Retirer la barre gauche de la ligne sélectionnée et les quatre bandeaux teintés.
  - La recherche « garnier » affiche quatre personnes : corriger.
  - Exclure I, l, 1, O et 0 des codes de récupération.
  - Accorder partout avec « personne » (« Suspendue »).

## Décisions pour une identité propre

1. **La brume est une règle, pas un décor** : le normal se tait, l'exception est nette. « À traiter » passe en tête du tableau.
2. **Reculer sans pâlir** : par la place, la taille et la graisse ; jamais sous 4,5:1.
3. **La connexion annonce sa destination** : « Photos demande votre connexion », avec son adresse. Seul un portail SSO peut le dire, et cela aide contre l'hameçonnage.
4. **Clé d'accès d'abord, puis un seul champ.** Mullvad ne demande qu'un numéro de compte : la forme vient du produit.
5. **Gris neutres et deux teintes à rôle fixe** : agir, attention.
6. **Une famille de silhouettes de nuages**, une par application, sur une grille commune, en grand à la connexion. Proton montre ainsi les symboles de ses produits.
7. **Un portail vivant** : ordre d'usage, panne datée (« Films et séries ne répond plus depuis 14:10 »).

## Pour les agents, et pour vous

**À écrire dans le design system**
- Jetons par rôle, composants imposés, et la raison de chaque règle.
- Deux ou trois écrans validés comme références positives.
- Des motifs interdits **nommés**, jamais « évite l'air d'IA ».
- Des données d'essai difficiles et les états obligatoires.
- Un script pour couleurs, teintes, rayons et chasse fixe, puis un audit du rendu dans une session séparée.

**Ce qui est testé**
- Nommer les motifs : 0,95 → 0,38 motif interdit par page ([21 pages par version](https://github.com/anthropics/skills/pull/1806)), gain dû presque entièrement aux pilules. [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-5) précise qu'une consigne générale échange surtout un défaut contre un autre.
- Tirer au sort parmi trois directions : similarité 0,68 → 0,54, mais la structure bouge peu ([Google Labs](https://arxiv.org/abs/2609.15078)). C'est ce qui arrive à la v2.
- Environ 25 % des intentions annoncées par les outils manquent dans le résultat ([Design Theater](https://arxiv.org/abs/2607.22928)) : juger l'écran, pas l'explication.

**Seulement affirmé** : l'effet de DESIGN.md (encore [question ouverte](https://arxiv.org/abs/2611.17713)), des détecteurs et de l'audit séparé.

**Reste humain** : choisir l'idée, accepter une exception, juger si l'écran sert la tâche.

## Non vérifié et désaccords

- Aucune étude trouvée sur la reconnaissance d'écrans **d'application** par le public.
- Fils X de DesignArena illisibles (erreur 402) ; [son article](https://www.designarena.ai/blog/when-does-taste-become-slop) a été lu. Détecteurs non exécutés sur vos maquettes. v2 jugée sur ordinateur, pas sur mobile.
- **Noir à un accent** : indice pour Anthropic, mais en hausse auprès des votants de DesignArena (janvier-octobre).
- **Pilules** : 10 pages sur 21 dans un test, 1 sur 20 dans un autre.
- **Style d'Anthropic** : sombre et violet pour DesignArena, crème dans le test d'Opus 5.5.
- Le détecteur aux 202 sites a été réglé sur ces mêmes sites : son bon score est en partie circulaire.
