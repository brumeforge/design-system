# Logos des nuages

> Première série, **écartée le 28 décembre 2026** : trop simpliste et abstraite. La suite est dans [`figuratifs/`](figuratifs/index.html).

| Logo | Nom |
|---|---|
| <img src="svg/altocumulus.svg" width="40" alt=""> | altocumulus |
| <img src="svg/altostratus.svg" width="40" alt=""> | altostratus |
| <img src="svg/brumeforge.svg" width="40" alt=""> | brumeforge |
| <img src="svg/brumeforge-b.svg" width="40" alt=""> | brumeforge-b |
| <img src="svg/cirrocumulus.svg" width="40" alt=""> | cirrocumulus |
| <img src="svg/cirrostratus.svg" width="40" alt=""> | cirrostratus |
| <img src="svg/cirrus.svg" width="40" alt=""> | cirrus |
| <img src="svg/cumulonimbus.svg" width="40" alt=""> | cumulonimbus |
| <img src="svg/cumulus.svg" width="40" alt=""> | cumulus |
| <img src="svg/lenticularis.svg" width="40" alt=""> | lenticularis |
| <img src="svg/nimbostratus.svg" width="40" alt=""> | nimbostratus |
| <img src="svg/pileus.svg" width="40" alt=""> | pileus |
| <img src="svg/stratocumulus.svg" width="40" alt=""> | stratocumulus |
| <img src="svg/stratus.svg" width="40" alt=""> | stratus |

## Systèmes explorés (cumulus, pileus, stratus, cirrus)
1. **Plans, recommandé** : masses pleines. Celle de devant est entière, celle de derrière est coupée par un vide constant, « la brume ». La profondeur se lit en une seule couleur, et les silhouettes tiennent à 16 px.
2. **Fil** : trait unique, suite du premier brouillon. Il ressemble aux icônes d'interface, et cumulus redevient l'icône « cloud » courante.
3. **Lames** : bandes carrées, suite du nuage en blocs de Cumulus. Très net, mais stratus devient l'icône « texte » et cirrus un escalier.

Les trois restent visibles pour le choix final.

## Règles en bref
- Grille de 32, zone vive de 2 à 30, 26 à 28 unités en largeur ou en hauteur.
- Formes : dôme, nappe, filament, lentille, grain. L'astre est réservé aux voiles. Une forme libre au plus.
- Plein, une couleur (`currentColor`), sans transparence ni dégradé.
- Jamais moins de 2 unités entre deux masses ; masse arrière coupée parallèlement à celle de devant.
- Bases plates, à angles vifs, sur coordonnées paires (2 unités = 1 px à 16 px).
- Un seul dessin dès 16 px. Marge libre : un quart de la largeur.

## Les nuages (usages = idées, sauf les deux premiers)
- **Cumulus** : deux dômes, base plate. Client de base de données (existe).
- **Pileus** : capuchon sur un dôme. Portail SSO (existe).
- **Cirrus** : deux virgules à crochet. Journaux, traces.
- **Cirrocumulus** : 16 grains. Tâches planifiées, mesures.
- **Cirrostratus** : halo et filament. Supervision, alertes.
- **Altocumulus** : 6 éléments séparés. Tableau de tâches.
- **Altostratus** : Soleil décalé en bandes, comme à travers un verre dépoli. Secrets, données masquées.
- **Nimbostratus** : couche épaisse, pluie jusqu'au sol. Sauvegardes, files d'attente.
- **Stratocumulus** : 3 grands rouleaux. Chaînes d'intégration.
- **Stratus** : deux nappes basses. Documentation, fichiers.
- **Cumulonimbus** : enclume sur un dôme. Gros calculs, orchestration.
- **Lenticularis** : deux lentilles empilées. Cache, proxy.

L'Atlas distingue cirro-, alto- et stratocumulus par la taille apparente des éléments, d'où les 16, 6 et 3.

**Brumeforge** (proposition non demandée) : A, une enclume dont le pied se défait en nappes, recommandée ; B, un monogramme B fait de deux dômes redressés.

## Cumulus et Pileus : ce qui change
- **Cumulus** : le dôme sur une ligne devient deux masses pleines, une haute et une basse à droite, comme sur l'écran d'accueil. La ligne de base disparaît.
- **Pileus** : même idée, mais le capuchon est plein et épouse le dôme.
- Les maquettes Atlas, Brume et Forge gardent l'ancien glyphe Pileus, puisque je ne devais pas y toucher.

## Les plus faibles
- **Cirrus** : à 16 px, il peut encore évoquer un « 3 » ou un oiseau.
- **Cirrocumulus** : à 16 px, il devient une trame grise, proche d'une poignée de déplacement.
- **Nimbostratus** : peut évoquer une méduse ou une brosse.
- **Altostratus** : le plus abstrait, il demande une explication.
- **Brumeforge A et Cumulonimbus** : parents par l'enclume, à ne pas placer côte à côte en très petit.

## Droits d'usage
Source : cloudatlas.wmo.int (définitions des dix genres, de pileus et de lenticularis, tableaux de symboles 3 et 14). L'OMM n'autorise que l'usage personnel non commercial, sans œuvre dérivée. J'ai lu les définitions et regardé les symboles ; aucun dessin n'est repris. Cumulonimbus partage avec le symbole officiel l'idée « enclume sur dôme », redessinée.

## Non vérifié
- Rendu contrôlé seulement dans Chrome.
- Ressemblance avec des marques déposées : jugée à l'œil, sans recherche d'antériorité. À faire avant un usage public.
- Favicons dans de vrais onglets, icônes sur téléphone, écrans à haute densité.
- Lisibilité auprès d'autres personnes : le jugement à 16 px est le mien.

## Fichiers

- `svg/` : les logos, une couleur, avec un nom accessible.
- `favicon/` : versions qui s’adaptent au thème clair ou sombre.
- `app-icon/` : tuiles de 512 px.
- `marks.py` : générateur. `check.py` : contrôle de la zone vive et des vides.
