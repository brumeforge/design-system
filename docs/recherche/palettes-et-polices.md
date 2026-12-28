# Palettes et polices : premières propositions

> Rapport de recherche du 28 décembre 2026, conservé tel quel. Les choix retenus ensuite sont dans [direction-artistique.md](../direction-artistique.md) et priment sur ses recommandations.

Les quatre palettes, les quatre choix typographiques, les trois associations et la planche sont prêts. Les 640 paires contrôlées (80 par thème) passent les seuils AA. J'ai relu le PNG final.

## Palettes
Valeurs : fond / encre / accent.

| Palette | Clair | Sombre | Caractère |
|---|---|---|---|
| **Graphite** | `#ffffff` / `#1a1c20` / `#1e5ebf` | `#131416` / `#e6e8ea` / `#3573d2` | Gris sans teinte, la plus proche de GitHub. Seul sombre à bouton moyen et texte blanc. |
| **Altitude** | `#f7fbfd` / `#071119` / `#025d87` | `#0a0a0a` / `#eeeeee` / `#8ecbf5` | Froide, contraste maximal, reprend Cumulus. En sombre, les lignes font la profondeur. |
| **Sous-bois** | `#edf3ed` / `#24312a` / `#155744` | `#28302c` / `#e5ebe6` / `#96dbc8` | Gris-vert, contraste doux. Le sombre est une « nuit claire », pas un noir. |
| **Bruyère** (le pari) | `#fbf7f9` / `#291d25` / `#7e255a` | `#1e171b` / `#eee8eb` / `#ebafd4` | Gris rosé et prune ; sombre brun-prune chaud. |

- **Rôle ajouté :** `accent-hover`, car un mélange automatique ne garantit pas la lisibilité du bouton survolé.
- **`ink-faint` :** icônes et texte désactivé seulement, jamais un texte à lire.
- **`line` :** purement décorative, donc exemptée de seuil.
- **Voile :** brume de la teinte du fond, sauf Graphite, qui assombrit classiquement.
- **Cumulus :** deux couleurs éclaircies en texte pour tenir 4,5:1 sur une ligne sélectionnée : erreur `#e06c75` → `#e5707b`, lilas `#9d7cd8` → `#af96ec`.
- **Proches du déjà-vu, choix assumés :** le bleu sur gris de Graphite (sobriété demandée) et le noir et bleu ciel d'Altitude (héritage de Cumulus).

## Typographies
Toutes sont sur Google Fonts. Poids : sous-ensemble latin servi par Google, interface + mono.

| Choix | Familles | Poids | À savoir |
|---|---|---|---|
| **Atelier** | IBM Plex Sans + Plex Mono | 45 Ko + ~15 Ko par graisse | Technique et nette. I, l, 1 distincts, chiffres tabulaires. Répandue, associée à IBM. |
| **Fonderie** | Mona Sans + JetBrains Mono | 39 Ko (95 avec la largeur) + 39 Ko | Police de GitHub, la plus affirmée. **I et l presque identiques** via Google Fonts ; variantes correctives en auto-hébergé seulement. `tnum` à activer, ce qui barre les zéros. |
| **Antenne** | Radio Canada + Red Hat Mono | 25 + 22 Ko | Humaniste, dessinée pour CBC/Radio-Canada. I, l, 1 distincts, chiffres tabulaires, rare dans les applications. |
| **Repère** | Atkinson Hyperlegible Next + Mono | 33 + 17 Ko | Braille Institute, pour la basse vision. La plus lisible, zéro barré partout, la plus singulière. `tnum` à activer. |

- **Pas de police de titrage :** aucune ne gagne sa place. Mona élargit ses titres par son axe de largeur.
- **Écartées :** Inter, 3e du catalogue Google Fonts, est devenue l'apparence par défaut, avec I et l proches. Geist (56e) est, à mon avis, trop liée à l'esthétique Vercel/shadcn.
- **Échelle (taille/interligne) :** connexion 30/38, page 24/32, section 18/26, texte et saisie 16/24, écrans denses 14/20 (15/22 pour Repère), minimum 13/18, codes 18/28. Le 14 px sert aux tableaux, à la navigation et aux boutons ; toute la page de connexion est en 16 px.
- **Français :** tous les caractères demandés sont présents, sauf l'espace fine insécable, absente des fichiers servis. Chrome la compose à une demi-espace. En mono, utiliser l'insécable normale.

## Associations, par préférence
1. **Altitude + Antenne** : air froid et voix humaine. Continuité avec Cumulus, contraste le plus fort, aucune confusion entre états. Rayons 4/6 px, lignes fines, rangs de 48 px.
2. **Graphite + Atelier** : l'outil professionnel exact. La moins risquée, la moins reconnaissable. Rayons 3/4 px, en-têtes de tableau teintés, rangs de 44 px.
3. **Bruyère + Fonderie** : une identité immédiate, plus clivante. Rayon 2 px, écarts de ton plutôt que lignes, rangs de 52 px.

Sous-bois n'est pas associée : son accent vert est trop proche du vert de succès, même en vision normale.

## Contrastes les plus serrés
- **Texte :** 4,60:1. Alerte sur sélection (Altitude et Bruyère clairs), danger sur sélection (Graphite sombre).
- **Graphique :** 3,04:1. Accent sur sélection, Graphite sombre.

## Daltonisme
Simulation Brettel 1997 (matrices libDaltonLens), écarts CIEDE2000. Mon repère de 10 n'est pas une norme.
- Succès, alerte et danger restent à 10 ou plus entre eux partout.
- Succès/info descend en tritanopie : 6,3 (Graphite sombre), 7,6 (Graphite clair), 9,8 (Bruyère sombre).
- **L'accent se confond avec le succès en tritanopie** dans Graphite, Altitude et Sous-bois (jusqu'à 1,4). Il se rapproche aussi de l'info dans les quatre palettes, et du danger ou de l'alerte dans Bruyère.
- Règle : l'accent ne dit jamais un état ; chaque état porte une icône de forme propre et un libellé.

## Accent personnalisé dans Pileus (même règle partout)
- **Dérivent :** accent, survol, texte sur accent, liens, sélection.
- **Fixes :** neutres, états, bordures, focus, voile.
- **Saisie :** une couleur par thème, car une même teinte passe rarement dans les deux.
- **Refus** si le texte d'accent passe sous 4,5:1 sur l'un des quatre fonds, ou le texte du bouton sous 4,5:1. La nuance conforme la plus proche est proposée.
- **Simple avertissement** si la couleur ressemble à un état.
- Cinq couleurs d'essai figurent dans `contrast.md`. Le survol dérivé d'un accent personnalisé n'est pas vérifié par le script.

## Licences
Toutes sous SIL OFL 1.1 : auto-hébergement et redistribution permis, licence jointe.
- **Piège :** Plex et Mona ont un nom réservé. Selon la [FAQ OFL](https://openfontlicense.org/ofl-faq/) (2.2 et 2.6), en découper un sous-ensemble est une modification qui interdit normalement de garder le nom. Il faut livrer le fichier complet (Plex Sans 225 Ko, Mona 167 Ko) ou renommer. Pas de nom réservé pour Antenne, Repère et JetBrains Mono.
- **Sources :** [Plex](https://github.com/IBM/plex/blob/master/LICENSE.txt), [Mona](https://github.com/github/mona-sans/blob/main/OFL.txt), [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono/blob/master/OFL.txt), [Radio Canada](https://github.com/google/fonts/blob/main/ofl/radiocanada/OFL.txt), [Red Hat Mono](https://github.com/google/fonts/blob/main/ofl/redhatmono/OFL.txt), [Atkinson Next](https://github.com/googlefonts/atkinson-hyperlegible-next/blob/main/OFL.txt), [Atkinson Mono](https://github.com/googlefonts/atkinson-hyperlegible-next-mono/blob/main/OFL.txt).

## Incertitudes
- Rendu vu seulement dans Chrome sous Linux. Radio Canada m'y paraît un peu espacée à 14 px : à juger sur vos écrans.
- Le contraste est calculé, le confort de lecture n'a pas été testé avec des personnes.
- Le nom réservé mérite une relecture juridique si vous retenez Plex ou Mona.

## Fichiers

Dans [`fondations/`](fondations/) : les valeurs (`tokens.json`, `tokens.css`), le détail des contrastes (`contrast.md`), la planche (`planche.html`) et les scripts qui les produisent (`build.py`, puis `contrast.py`).
