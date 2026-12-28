# GitHub, Cloudflare, Sentry : ce que disent leurs sources

> Relevé du 28 décembre 2026, dans les documentations et dépôts officiels. Les choix retenus sont dans [direction-artistique.md](../direction-artistique.md).

## GitHub (Primer)

- **Couleurs, thème clair** ([source](https://primer.style/product/primitives/color/)) : fond `#ffffff`, fond secondaire `#f6f8fa`, bordure `#d1d9e0`, texte `#1f2328`, texte secondaire `#59636e`, accent `#0969da`, succès `#1f883d`, danger `#cf222e`.
- **Boutons** ([source](https://primer.style/product/primitives/color/)) : le bouton courant a un fond `#f6f8fa` et une bordure `#d1d9e0` ; le bouton principal est vert, `#1f883d`.
- **Tailles** ([source](https://primer.style/product/primitives/size/)) : contrôles de 28, 32 et 40 px ; arrondis de 3, 6 et 12 px ; bordure de 1 px.
- **Navigation** ([source](https://primer.style/product/components/nav-list/)) : jusqu'à 4 niveaux, `aria-current="page"` sur l'élément courant.
- **Non trouvé** : densité des tableaux, dimensions des badges. Valeurs sombres non relevées ici ; quelques-unes figurent dans [interfaces-web.md](interfaces-web.md).

## Cloudflare (Kumo)

- **Surfaces** ([source](https://raw.githubusercontent.com/cloudflare/kumo/main/packages/kumo/src/styles/theme-kumo.css)), en `oklch`, clair puis sombre :

| Rôle | Clair | Sombre |
|---|---|---|
| Page | 98,75 % | 10 % |
| Surélevé | 98 % | 12 % |
| En retrait | 96 % | 15 % |
| Panneaux et contrôles | blanc | 17 % |

- **Marque** : `oklch(0.5772 0.2324 260)`, un bleu franc.
- **Texte** : 14 px, puis 13 et 12 px.
- **Boutons** ([source](https://raw.githubusercontent.com/cloudflare/kumo/main/packages/kumo/src/components/button/button.tsx)) : taille courante `h-9`, `rounded-lg`, texte de base ; le bouton principal porte un léger dégradé et un liseré. Avec les valeurs par défaut de Tailwind, cela donne 36 px de haut et 8 px d'arrondi : déduit, non vérifié.
- **Navigation** ([source](https://developers.cloudflare.com/changelog/post/2026-10-12-unified-dashboard-navigation/)) : menus Zero Trust et principal réunis en un seul. Aucune valeur visuelle donnée.

## Sentry (S.C.R.A.P.S.)

- **Principe** ([source](https://blog.sentry.io/sentry-has-a-bold-new-look/), 17 novembre 2025) : les boutons dépassent et s'enfoncent au clic, les champs se creusent dans la page. Cet aspect a été essayé puis écarté pour Brume.
- **Non trouvé** : aucune valeur de couleur, de taille ou d'arrondi. Les fichiers de thème cherchés dans le dépôt étaient introuvables.

## En commun

- Des gris neutres, désignés par leur rôle.
- Un fond de page distinct des panneaux.
- Un bleu saturé pour l'accent ou le focus (GitHub et Cloudflare ; non vérifié chez Sentry).
