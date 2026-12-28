# Contrastes et daltonisme

Fichier généré par `python3 contrast.py` à partir de `tokens.json`. Ratios WCAG 2.x sur les hex réels, tronqués à deux décimales.

Seuils : texte 4,5:1 ; bordure de contrôle, focus, icône et bordure d'état 3:1. « Quatre fonds » = ground, surface, surface-2, selection.

## Paires les plus serrées

| Palette | Thème | Paires vérifiées | Échecs | Texte le plus serré | Graphique le plus serré |
|---|---|---:|---:|---|---|
| Graphite | clair | 80 | 0 | warning-text / selection : 4,65 | control-border / selection : 3,15 |
| Graphite | sombre | 80 | 0 | danger-text / selection : 4,60 | accent / selection : 3,04 |
| Altitude | clair | 80 | 0 | warning-text / selection : 4,60 | info-border / selection : 3,20 |
| Altitude | sombre | 80 | 0 | danger-text / selection : 4,65 | info-border / selection : 3,20 |
| Sous-bois | clair | 80 | 0 | warning-text / selection : 4,61 | control-border / selection : 3,15 |
| Sous-bois | sombre | 80 | 0 | danger-text / selection : 4,61 | control-border / selection : 3,11 |
| Bruyère | clair | 80 | 0 | warning-text / selection : 4,60 | success-border / selection : 3,20 |
| Bruyère | sombre | 80 | 0 | danger-text / selection : 4,67 | control-border / selection : 3,15 |

## Détail par palette

### Graphite, clair

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 17,06 | 17,06 | 15,50 | 14,54 | min 15,14 |
| ink-muted | 4,5 | 6,60 | 6,60 | 5,99 | 5,63 | min 5,86 |
| accent-text | 4,5 | 6,24 | 6,24 | 5,67 | 5,32 |  |
| success-text | 4,5 | 7,11 | 7,11 | 6,46 | 6,06 | 6,39 |
| warning-text | 4,5 | 5,45 | 5,45 | 4,95 | 4,65 | 4,84 |
| danger-text | 4,5 | 10,15 | 10,15 | 9,22 | 8,65 | 9,01 |
| info-text | 4,5 | 9,38 | 9,38 | 8,52 | 8,00 | 8,34 |
| ink-faint | 3 | 3,70 | 3,70 | 3,36 | 3,15 |  |
| control-border | 3 | 3,70 | 3,70 | 3,36 | 3,15 |  |
| focus | 3 | 4,93 | 4,93 | 4,48 | 4,20 |  |
| accent | 3 | 6,16 | 6,16 | 5,59 | 5,25 |  |
| success-border | 3 | 3,75 | 3,75 | 3,41 | 3,20 | 3,37 |
| warning-border | 3 | 3,76 | 3,76 | 3,41 | 3,20 | 3,34 |
| danger-border | 3 | 3,75 | 3,75 | 3,41 | 3,20 | 3,33 |
| info-border | 3 | 3,76 | 3,76 | 3,42 | 3,21 | 3,35 |

- on-accent / accent 6,16 ; au survol 7,98
- Voile : le texte principal passe de 17,06 à 4,90 derrière un dialogue ; bord du dialogue sur page voilée 3,32
- `line` (décoratif, exempté, aucun seuil) : 1,37 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,10 ; ground / selection 1,17

### Graphite, sombre

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 15,00 | 13,91 | 12,82 | 11,46 | min 12,07 |
| ink-muted | 4,5 | 7,61 | 7,06 | 6,51 | 5,82 | min 6,12 |
| accent-text | 4,5 | 7,91 | 7,33 | 6,76 | 6,04 |  |
| success-text | 4,5 | 8,45 | 7,83 | 7,22 | 6,45 | 6,79 |
| warning-text | 4,5 | 13,40 | 12,42 | 11,45 | 10,23 | 10,99 |
| danger-text | 4,5 | 6,02 | 5,58 | 5,14 | 4,60 | 4,97 |
| info-text | 4,5 | 6,55 | 6,08 | 5,60 | 5,01 | 5,32 |
| ink-faint | 3 | 4,15 | 3,85 | 3,55 | 3,17 |  |
| control-border | 3 | 4,15 | 3,85 | 3,55 | 3,17 |  |
| focus | 3 | 6,82 | 6,32 | 5,83 | 5,21 |  |
| accent | 3 | 3,97 | 3,69 | 3,40 | 3,04 |  |
| success-border | 3 | 4,19 | 3,88 | 3,58 | 3,20 | 3,37 |
| warning-border | 3 | 4,20 | 3,89 | 3,59 | 3,21 | 3,44 |
| danger-border | 3 | 4,19 | 3,89 | 3,58 | 3,20 | 3,46 |
| info-border | 3 | 4,22 | 3,91 | 3,60 | 3,22 | 3,42 |

- on-accent / accent 4,63 ; au survol 5,39
- Voile : le texte principal passe de 15,00 à 2,39 derrière un dialogue ; bord du dialogue sur page voilée 4,44
- `line` (décoratif, exempté, aucun seuil) : 1,39 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,17 ; ground / selection 1,30

### Altitude, clair

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 18,28 | 19,03 | 16,37 | 15,02 | min 16,81 |
| ink-muted | 4,5 | 7,35 | 7,65 | 6,58 | 6,04 | min 6,76 |
| accent-text | 4,5 | 7,33 | 7,63 | 6,56 | 6,02 |  |
| success-text | 4,5 | 6,10 | 6,35 | 5,46 | 5,01 | 5,70 |
| warning-text | 4,5 | 5,60 | 5,83 | 5,01 | 4,60 | 5,17 |
| danger-text | 4,5 | 10,50 | 10,93 | 9,40 | 8,63 | 9,66 |
| info-text | 4,5 | 9,78 | 10,18 | 8,76 | 8,03 | 9,04 |
| ink-faint | 3 | 3,89 | 4,05 | 3,49 | 3,20 |  |
| control-border | 3 | 3,90 | 4,06 | 3,49 | 3,20 |  |
| focus | 3 | 6,14 | 6,39 | 5,49 | 5,04 |  |
| accent | 3 | 6,91 | 7,19 | 6,18 | 5,67 |  |
| success-border | 3 | 3,90 | 4,06 | 3,49 | 3,20 | 3,64 |
| warning-border | 3 | 3,94 | 4,10 | 3,53 | 3,23 | 3,64 |
| danger-border | 3 | 3,90 | 4,06 | 3,49 | 3,20 | 3,58 |
| info-border | 3 | 3,89 | 4,05 | 3,48 | 3,20 | 3,60 |

- on-accent / accent 7,19 ; au survol 9,28
- Voile : le texte principal passe de 18,28 à 1,58 derrière un dialogue ; bord du dialogue sur page voilée 3,48
- `line` (décoratif, exempté, aucun seuil) : 1,39 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,11 ; ground / selection 1,21

### Altitude, sombre

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 17,06 | 15,87 | 14,36 | 12,14 | min 14,29 |
| ink-muted | 4,5 | 8,72 | 8,11 | 7,34 | 6,20 | min 7,30 |
| accent-text | 4,5 | 11,32 | 10,53 | 9,53 | 8,05 |  |
| success-text | 4,5 | 11,42 | 10,63 | 9,62 | 8,13 | 9,57 |
| warning-text | 4,5 | 9,88 | 9,20 | 8,32 | 7,03 | 8,37 |
| danger-text | 4,5 | 6,53 | 6,08 | 5,50 | 4,65 | 5,57 |
| info-text | 4,5 | 7,91 | 7,36 | 6,66 | 5,63 | 6,71 |
| ink-faint | 3 | 4,54 | 4,23 | 3,82 | 3,23 |  |
| control-border | 3 | 4,54 | 4,23 | 3,82 | 3,23 |  |
| focus | 3 | 11,32 | 10,53 | 9,53 | 8,05 |  |
| accent | 3 | 11,32 | 10,53 | 9,53 | 8,05 |  |
| success-border | 3 | 4,50 | 4,19 | 3,79 | 3,20 | 3,77 |
| warning-border | 3 | 4,53 | 4,22 | 3,82 | 3,22 | 3,84 |
| danger-border | 3 | 4,52 | 4,20 | 3,80 | 3,21 | 3,85 |
| info-border | 3 | 4,50 | 4,19 | 3,79 | 3,20 | 3,82 |

- on-accent / accent 11,32 ; au survol 13,28
- Voile : le texte principal passe de 17,06 à 1,93 derrière un dialogue ; bord du dialogue sur page voilée 4,54
- `line` (décoratif, exempté, aucun seuil) : 1,39 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,18 ; ground / selection 1,40

### Sous-bois, clair

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 12,04 | 13,12 | 10,92 | 10,04 | min 11,48 |
| ink-muted | 4,5 | 5,99 | 6,53 | 5,43 | 5,00 | min 5,71 |
| accent-text | 4,5 | 7,21 | 7,86 | 6,54 | 6,02 |  |
| success-text | 4,5 | 6,00 | 6,54 | 5,44 | 5,01 | 5,81 |
| warning-text | 4,5 | 5,53 | 6,02 | 5,01 | 4,61 | 5,29 |
| danger-text | 4,5 | 10,31 | 11,23 | 9,35 | 8,60 | 9,83 |
| info-text | 4,5 | 9,93 | 10,82 | 9,01 | 8,28 | 9,47 |
| ink-faint | 3 | 3,81 | 4,15 | 3,45 | 3,17 |  |
| control-border | 3 | 3,78 | 4,12 | 3,43 | 3,15 |  |
| focus | 3 | 5,52 | 6,02 | 5,01 | 4,60 |  |
| accent | 3 | 7,52 | 8,19 | 6,82 | 6,27 |  |
| success-border | 3 | 3,87 | 4,22 | 3,51 | 3,23 | 3,75 |
| warning-border | 3 | 3,84 | 4,18 | 3,48 | 3,20 | 3,68 |
| danger-border | 3 | 3,87 | 4,22 | 3,51 | 3,23 | 3,69 |
| info-border | 3 | 3,84 | 4,18 | 3,48 | 3,20 | 3,66 |

- on-accent / accent 8,47 ; au survol 10,87
- Voile : le texte principal passe de 12,04 à 1,47 derrière un dialogue ; bord du dialogue sur page voilée 3,48
- `line` (décoratif, exempté, aucun seuil) : 1,35 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,10 ; ground / selection 1,19

### Sous-bois, sombre

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 11,20 | 9,84 | 12,60 | 8,80 | min 10,28 |
| ink-muted | 4,5 | 6,79 | 5,96 | 7,63 | 5,33 | min 6,23 |
| accent-text | 4,5 | 7,89 | 6,93 | 8,88 | 6,20 |  |
| success-text | 4,5 | 7,14 | 6,28 | 8,04 | 5,61 | 6,56 |
| warning-text | 4,5 | 10,18 | 8,95 | 11,45 | 8,00 | 9,54 |
| danger-text | 4,5 | 5,87 | 5,16 | 6,60 | 4,61 | 5,58 |
| info-text | 4,5 | 6,88 | 6,04 | 7,74 | 5,40 | 6,45 |
| ink-faint | 3 | 3,99 | 3,50 | 4,49 | 3,13 |  |
| control-border | 3 | 3,96 | 3,48 | 4,46 | 3,11 |  |
| focus | 3 | 7,89 | 6,93 | 8,88 | 6,20 |  |
| accent | 3 | 8,56 | 7,52 | 9,63 | 6,72 |  |
| success-border | 3 | 4,10 | 3,61 | 4,62 | 3,22 | 3,77 |
| warning-border | 3 | 4,10 | 3,60 | 4,61 | 3,22 | 3,84 |
| danger-border | 3 | 4,08 | 3,59 | 4,59 | 3,20 | 3,88 |
| info-border | 3 | 4,08 | 3,59 | 4,59 | 3,21 | 3,83 |

- on-accent / accent 10,60 ; au survol 12,48
- Voile : le texte principal passe de 11,20 à 1,77 derrière un dialogue ; bord du dialogue sur page voilée 4,30
- `line` (décoratif, exempté, aucun seuil) : 1,45 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,12 ; ground / selection 1,27

### Bruyère, clair

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 15,24 | 16,19 | 13,83 | 12,60 | min 14,37 |
| ink-muted | 4,5 | 6,86 | 7,28 | 6,22 | 5,67 | min 6,47 |
| accent-text | 4,5 | 8,23 | 8,74 | 7,47 | 6,80 |  |
| success-text | 4,5 | 6,07 | 6,44 | 5,50 | 5,01 | 5,78 |
| warning-text | 4,5 | 5,57 | 5,91 | 5,05 | 4,60 | 5,25 |
| danger-text | 4,5 | 10,66 | 11,32 | 9,67 | 8,81 | 10,05 |
| info-text | 4,5 | 9,19 | 9,76 | 8,34 | 7,60 | 8,70 |
| ink-faint | 3 | 3,87 | 4,11 | 3,51 | 3,20 |  |
| control-border | 3 | 3,90 | 4,14 | 3,54 | 3,22 |  |
| focus | 3 | 6,29 | 6,68 | 5,71 | 5,20 |  |
| accent | 3 | 8,59 | 9,13 | 7,80 | 7,10 |  |
| success-border | 3 | 3,87 | 4,11 | 3,51 | 3,20 | 3,69 |
| warning-border | 3 | 3,91 | 4,16 | 3,55 | 3,23 | 3,69 |
| danger-border | 3 | 3,87 | 4,11 | 3,51 | 3,20 | 3,65 |
| info-border | 3 | 3,91 | 4,15 | 3,54 | 3,23 | 3,70 |

- on-accent / accent 9,13 ; au survol 11,65
- Voile : le texte principal passe de 15,24 à 1,51 derrière un dialogue ; bord du dialogue sur page voilée 3,51
- `line` (décoratif, exempté, aucun seuil) : 1,36 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,10 ; ground / selection 1,20

### Bruyère, sombre

| Rôle | Seuil | ground | surface | surface-2 | selection | fond d'état |
|---|---:|---:|---:|---:|---:|---:|
| ink | 4,5 | 14,55 | 13,30 | 12,08 | 10,60 | min 11,49 |
| ink-muted | 4,5 | 7,84 | 7,16 | 6,51 | 5,71 | min 6,19 |
| accent-text | 4,5 | 9,62 | 8,79 | 7,99 | 7,01 |  |
| success-text | 4,5 | 8,24 | 7,52 | 6,84 | 6,00 | 6,50 |
| warning-text | 4,5 | 13,54 | 12,37 | 11,24 | 9,86 | 10,82 |
| danger-text | 4,5 | 6,42 | 5,86 | 5,32 | 4,67 | 5,21 |
| info-text | 4,5 | 7,42 | 6,77 | 6,16 | 5,40 | 6,00 |
| ink-faint | 3 | 4,37 | 3,99 | 3,62 | 3,18 |  |
| control-border | 3 | 4,33 | 3,95 | 3,59 | 3,15 |  |
| focus | 3 | 9,62 | 8,79 | 7,99 | 7,01 |  |
| accent | 3 | 9,73 | 8,89 | 8,07 | 7,08 |  |
| success-border | 3 | 4,44 | 4,05 | 3,68 | 3,23 | 3,50 |
| warning-border | 3 | 4,42 | 4,04 | 3,67 | 3,22 | 3,54 |
| danger-border | 3 | 4,43 | 4,04 | 3,67 | 3,22 | 3,59 |
| info-border | 3 | 4,42 | 4,04 | 3,67 | 3,22 | 3,57 |

- on-accent / accent 9,86 ; au survol 11,64
- Voile : le texte principal passe de 14,55 à 1,85 derrière un dialogue ; bord du dialogue sur page voilée 4,45
- `line` (décoratif, exempté, aucun seuil) : 1,46 sur ground
- Écart de fond, qui ne porte jamais seul une information : ground / surface-2 1,20 ; ground / selection 1,37

## Daltonisme

Simulation Brettel, Viénot et Mollon 1997, sévérité complète, matrices de [libDaltonLens](https://github.com/DaltonLens/libDaltonLens/blob/master/libDaltonLens.c). Distance CIEDE2000 entre couleurs de texte (accent-text et les quatre états). Repère de lecture, qui n'est pas une norme : sous 10, deux petits textes ou icônes ne se distinguent plus sûrement par la couleur ; ils sont en **gras**.

| Palette | Thème | Vision | accent/succès | accent/alerte | accent/danger | accent/info | succès/alerte | succès/danger | succès/info | alerte/danger | alerte/info | danger/info |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Graphite | clair | normale | 40 | 50 | 44 | 14 | 37 | 56 | 38 | 27 | 48 | 37 |
| Graphite | clair | protanopie | 39 | 54 | 47 | 11 | 13 | 17 | 36 | 21 | 50 | 40 |
| Graphite | clair | deutéranopie | 33 | 55 | 52 | 10 | 21 | 16 | 28 | 13 | 50 | 45 |
| Graphite | clair | tritanopie | **5,8** | 45 | 54 | 13 | 43 | 49 | **7,6** | 17 | 38 | 40 |
| Graphite | sombre | normale | 39 | 49 | 42 | 14 | 34 | 58 | 30 | 35 | 47 | 51 |
| Graphite | sombre | protanopie | 40 | 51 | 41 | **8,6** | 13 | 16 | 33 | 26 | 44 | 32 |
| Graphite | sombre | deutéranopie | 33 | 52 | 45 | **7,9** | 20 | 12 | 29 | 18 | 48 | 39 |
| Graphite | sombre | tritanopie | **1,4** | 45 | 52 | **5,2** | 45 | 53 | **6,3** | 22 | 48 | 55 |
| Altitude | clair | normale | 30 | 47 | 45 | 20 | 33 | 59 | 40 | 35 | 50 | 31 |
| Altitude | clair | protanopie | 31 | 44 | 29 | **9,3** | 13 | 21 | 38 | 25 | 51 | 31 |
| Altitude | clair | deutéranopie | 26 | 46 | 39 | **5,2** | 19 | 14 | 29 | 15 | 49 | 40 |
| Altitude | clair | tritanopie | **3,9** | 43 | 51 | 13 | 42 | 50 | 14 | 18 | 30 | 32 |
| Altitude | sombre | normale | 38 | 47 | 47 | 22 | 40 | 64 | 47 | 34 | 51 | 29 |
| Altitude | sombre | protanopie | 38 | 45 | 29 | 14 | 11 | 27 | 48 | 26 | 53 | 29 |
| Altitude | sombre | deutéranopie | 36 | 47 | 35 | **8,4** | 13 | 10 | 40 | 17 | 52 | 37 |
| Altitude | sombre | tritanopie | **1,8** | 47 | 52 | 18 | 44 | 49 | 16 | 11 | 24 | 26 |
| Sous-bois | clair | normale | **7,9** | 31 | 50 | 35 | 31 | 56 | 41 | 30 | 50 | 37 |
| Sous-bois | clair | protanopie | **8,6** | 17 | 17 | 32 | 10 | 20 | 41 | 21 | 51 | 40 |
| Sous-bois | clair | deutéranopie | **8,2** | 22 | 18 | 24 | 16 | 14 | 33 | 13 | 49 | 44 |
| Sous-bois | clair | tritanopie | **4,3** | 39 | 45 | **7,4** | 40 | 48 | 12 | 18 | 36 | 39 |
| Sous-bois | sombre | normale | 10 | 30 | 47 | 31 | 32 | 56 | 40 | 33 | 50 | 36 |
| Sous-bois | sombre | protanopie | **9,8** | 20 | 16 | 28 | 12 | 12 | 38 | 20 | 49 | 39 |
| Sous-bois | sombre | deutéranopie | **10,0** | 25 | 20 | 20 | 19 | 12 | 31 | 13 | 48 | 43 |
| Sous-bois | sombre | tritanopie | **4,5** | 39 | 46 | **7,2** | 44 | 53 | 10 | 18 | 31 | 36 |
| Bruyère | clair | normale | 61 | 46 | 24 | 21 | 33 | 56 | 39 | 31 | 50 | 36 |
| Bruyère | clair | protanopie | 31 | 43 | 31 | **6,7** | 13 | 20 | 38 | 22 | 51 | 39 |
| Bruyère | clair | deutéranopie | 13 | 31 | 27 | 16 | 19 | 17 | 29 | 14 | 49 | 44 |
| Bruyère | clair | tritanopie | 45 | 11 | **7,5** | 35 | 42 | 50 | 11 | 18 | 34 | 37 |
| Bruyère | sombre | normale | 46 | 44 | 26 | 21 | 32 | 56 | 39 | 34 | 50 | 37 |
| Bruyère | sombre | protanopie | 28 | 38 | 32 | 11 | 13 | 14 | 38 | 24 | 49 | 40 |
| Bruyère | sombre | deutéranopie | 17 | 32 | 30 | 15 | 21 | 13 | 30 | 17 | 48 | 43 |
| Bruyère | sombre | tritanopie | 44 | **7,9** | 15 | 32 | 44 | 53 | **9,8** | 22 | 33 | 36 |

Règle : un état s'affiche toujours avec une icône de forme propre et un libellé. L'accent ne sert jamais à dire un état.

## Accent personnalisé

Une couleur par thème. Dérivent de l'accent : accent, accent-hover, on-accent (blanc ou #0a0a0a, le plus contrasté), accent-text (la même couleur) et selection (clarté de la palette, teinte de l'accent, chroma plafonnée, rapprochée du fond jusqu'à ce que les textes fixes y tiennent 4,5:1). Restent fixes : neutres, états, control-border, focus, veil. Refus si accent-text < 4,5:1 sur l'un des quatre fonds, ou si on-accent < 4,5:1. Le refus propose la clarté conforme la plus proche. « Proche de » : distance < 10 avec un état, avertissement sans refus.

| Couleur demandée | Palette | Thème | Pire contraste | Verdict | Proposition | Proche de |
|---|---|---|---:|---|---|---|
| `#ffd400` | Graphite | clair | 1,22 | refusé | `#806905` |  |
| `#ffd400` | Graphite | sombre | 9,82 | accepté |  | alerte |
| `#ffd400` | Altitude | clair | 1,12 | refusé | `#7a6401` |  |
| `#ffd400` | Altitude | sombre | 9,86 | accepté |  |  |
| `#ffd400` | Sous-bois | clair | 1,04 | refusé | `#745f01` |  |
| `#ffd400` | Sous-bois | sombre | 7,56 | accepté |  | alerte |
| `#ffd400` | Bruyère | clair | 1,13 | refusé | `#7a6501` |  |
| `#ffd400` | Bruyère | sombre | 8,75 | accepté |  |  |
| `#7a3ff2` | Graphite | clair | 4,65 | accepté |  |  |
| `#7a3ff2` | Graphite | sombre | 2,59 | refusé | `#9a7cff` |  |
| `#7a3ff2` | Altitude | clair | 4,28 | refusé | `#773aee` |  |
| `#7a3ff2` | Altitude | sombre | 2,60 | refusé | `#997bfe` |  |
| `#7a3ff2` | Sous-bois | clair | 3,97 | refusé | `#7234e8` |  |
| `#7a3ff2` | Sous-bois | sombre | 1,98 | refusé | `#ab98fe` |  |
| `#7a3ff2` | Bruyère | clair | 4,30 | refusé | `#773bee` |  |
| `#7a3ff2` | Bruyère | sombre | 2,30 | refusé | `#a188fe` |  |
| `#c2185b` | Graphite | clair | 4,95 | accepté |  |  |
| `#c2185b` | Graphite | sombre | 2,43 | refusé | `#f85587` |  |
| `#c2185b` | Altitude | clair | 4,53 | accepté |  |  |
| `#c2185b` | Altitude | sombre | 2,46 | refusé | `#f75486` |  |
| `#c2185b` | Sous-bois | clair | 4,26 | refusé | `#bd0f57` |  |
| `#c2185b` | Sous-bois | sombre | 1,89 | refusé | `#ff7a9d` |  |
| `#c2185b` | Bruyère | clair | 4,58 | accepté |  |  |
| `#c2185b` | Bruyère | sombre | 2,18 | refusé | `#ff628f` |  |
| `#00796b` | Graphite | clair | 4,57 | accepté |  | succès |
| `#00796b` | Graphite | sombre | 2,58 | refusé | `#43a393` |  |
| `#00796b` | Altitude | clair | 4,22 | refusé | `#077467` | succès |
| `#00796b` | Altitude | sombre | 2,62 | refusé | `#42a292` |  |
| `#00796b` | Sous-bois | clair | 3,93 | refusé | `#016e62` |  |
| `#00796b` | Sous-bois | sombre | 2,00 | refusé | `#5bb9a9` |  |
| `#00796b` | Bruyère | clair | 4,24 | refusé | `#077467` | succès |
| `#00796b` | Bruyère | sombre | 2,33 | refusé | `#4dac9c` |  |
| `#1a1a1a` | Graphite | clair | 14,86 | accepté |  |  |
| `#1a1a1a` | Graphite | sombre | 1,01 | refusé | `#929292` |  |
| `#1a1a1a` | Altitude | clair | 13,68 | accepté |  |  |
| `#1a1a1a` | Altitude | sombre | 1,04 | refusé | `#929292` |  |
| `#1a1a1a` | Sous-bois | clair | 12,69 | accepté |  |  |
| `#1a1a1a` | Sous-bois | sombre | 1,14 | refusé | `#a7a7a7` |  |
| `#1a1a1a` | Bruyère | clair | 13,68 | accepté |  |  |
| `#1a1a1a` | Bruyère | sombre | 1,01 | refusé | `#9c9c9c` |  |

Pire contraste d'un texte fixe sur la sélection dérivée, toutes teintes (0 à 359) :

- Graphite clair : 4,59 (teinte 21)
- Graphite sombre : 4,50 (teinte 176)
- Altitude clair : 4,50 (teinte 320)
- Altitude sombre : 4,57 (teinte 153)
- Sous-bois clair : 4,50 (teinte 64)
- Sous-bois sombre : 4,59 (teinte 157)
- Bruyère clair : 4,59 (teinte 336)
- Bruyère sombre : 4,50 (teinte 158)
