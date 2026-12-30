# État de l'art des interfaces web, 28 déc. 2026

> Rapport de recherche du 28 décembre 2026, conservé sans les passages propres à une application. Les choix retenus ensuite sont dans [direction-artistique.md](../direction-artistique.md) et priment sur ses recommandations.

Les noms de fichiers cités désignent des captures qui ne sont pas dans le dépôt ; les adresses capturées sont listées [à la fin](#adresses-capturées). Valeurs lues dans les styles calculés, en visiteur non connecté. **[O]** observé ou lu à la source, **[D]** déduit.

## 1. Constats

**La navigation s'efface, le contenu reste net. C'est déjà Brume.**
- [O] Linear, 12 mars 2026 : barre latérale assombrie de « a few notches », moins de séparateurs, moins d'icônes, gris plus chauds. Principe : « Structure should be felt not seen » (linear.app/now/behind-the-latest-design-refresh).
- [O] GitLab, 26 août 2026 : « quieter application chrome », contrôles neutres mais plus contrastés, couleur réservée au sens (about.gitlab.com/blog/making-room-for-whats-next-in-the-gitlab-ui).

**Le rond n'est pas démodé en soi : les sources divergent.**
- [O] Moins rond : macOS 27 réduit ses coins et ramène les barres latérales bord à bord (MacRumors, 9 juin 2026).
- [O] Plus rond : Firefox Nova (The Next Web, mai 2026), shadcn Luma (mars 2026). La connexion Linear garde des boutons pilule.
- [O] GitLab utilise encore un panneau sur fond gris, à 12 px de rayon.
- [D] La maquette est datée par l'ampleur et le cumul, pas par le principe du panneau.

**Mesures**

| | Rayon des contrôles | Hauteur de ligne |
|---|---|---|
| GitHub | 6 | 40 |
| Stripe docs | 4 à 8 | 53 |
| Grafana | 8 | 36 |
| shadcn Tasks | 8 | 49 |
| daisyUI `light` | 4 | 46 |
| Mantine (docs) | 8 | 37 |

- Texte d'interface : 14 px presque partout. Titres de page : 20 à 32 px, graisse 600 le plus souvent.
- Polices maison chez GitHub, GitLab, Atlassian et Qonto. Inter chez Linear, Proton, Grafana et Umami.

**Connexion** [O]
- Tailscale et GitHub posent le formulaire sans carte. Proton (24 px) et Stripe (12 px) gardent la carte.
- Sous préférence sombre, Tailscale, Stripe et Infomaniak restent clairs ; Proton et Bitwarden s'adaptent. Un vrai thème sombre vous distinguerait.

**Look « généré par IA »**
- [O] Sur 1 590 pages Show HN, 22 % cumulent au moins 4 motifs sur 16, dont : Inter partout, violet, bordure colorée à gauche des cartes, badge au-dessus du titre, cartes identiques à icône, petites capitales, shadcn/ui (adriankrebs.ch, 20 avr. 2026 ; 5 à 10 % de faux positifs selon l'auteur).
- [O] Une fois le violet banni, les modèles glissent vers crème, terracotta et grand serif (yage.ai, 12 déc. 2026, source secondaire).

## 2. Les quatre références du client

### GitHub : la bonne base, sauf la navigation
- **Clair** : texte `#1f2328`, secondaire `#59636e` (6,1:1), filets `#d1d9e0`, fond secondaire `#f6f8fa`.
- **Sombre** : fond `#0d1117`, retrait `#010409`, secondaire `#9198a1` (6,5:1).

**Niveaux affichés** [O]

| Page | Niveaux |
|---|---|
| Profil | 2 : barre globale, 5 onglets |
| Dépôt, détail d'une issue | 3 : barre, fil propriétaire/dépôt, 8 onglets |
| Liste d'issues | 4, plus les filtres d'état : les mêmes et 9 liens latéraux |
| Fichiers d'une PR | 5 : barre, fil, onglets, 4 sous-onglets, arborescence |

- L'en-tête occupe environ 175 px avant le contenu.
- La barre latérale des issues disparaît sur le détail : le repère change selon la page.
- À 390 px, 2 onglets sur 8 restent visibles, le reste passe dans « More » ; la barre latérale devient un menu sur le titre (`github-issues-mobile.png`).

**Trois coques pour 5 à 8 sections**
1. **Barre latérale unique, réglages en bas** (Home Assistant). Les réglages sont une page-index ; le détail remplace la page, avec une flèche retour (`ha-settings.png`, `ha-settings-users.png`). Sur mobile, l'index devient une liste pleine largeur.
2. **Une seule ligne en haut**, comme les 6 sections de GOV.UK Design System, sans sa liste latérale. Convient au portail.
3. **Barre latérale à portée changeante** : Vercel a remplacé ses onglets par une barre latérale, avec le projet comme filtre et une barre basse sur mobile (26 fév. 2026). Sentry sépare ses réglages en trois portées (3 déc. 2026). Lu, pas vu.

**Ma recommandation : la 1 pour l'admin, la 2 pour le portail.** Primer dit la même chose pour le détail : lien retour à un niveau de profondeur, fil d'Ariane seulement au-delà.

### shadcn/ui
- [O] Son auteur l'écrit (12 déc. 2025) : « all apps started looking the same. I guess the defaults were a little too good. »
- [O] L'accueil actuel montre des cartes à 24 px et des contrôles à 18 px : la direction que le client a refusée.
- **Garder** : palette neutre, une seule action noire, tableau à filets de Tasks.
- **Éviter** : grille de cartes de chiffres, styles Luma, Rhea et Maia. Sera est à angles droits, mais son serif et ses capitales rejoignent d'autres tics d'IA.
- Lyra (« boxy and sharp ») est le style le plus compatible sur le papier ; je ne l'ai pas capturé.

### daisyUI (apparence, v5.8.3)
Échantillon que j'ai composé avec son CSS : `daisy-9-themes.png`.
- **`light` et `dark`** : champs 4 px, boîtes et badges 8 px, bordure 1 px, léger relief, contrôles 40 px, texte 14 px, boutons en 600, primaire indigo.
- **Compatible** : champs à 4 px, tableau à filets, élément de menu actif très contrasté, hauteur de 40 px.
- **Incompatible** : composant `card`, alertes en aplat saturé, relief, badges très ronds, indigo (tic d'IA). 24 des 35 thèmes ont des boîtes à 16 px.
- **Les plus proches de GitHub** : `corporate` en clair et `business` en sombre (4 px, sans relief), puis `lofi` en monochrome.
- Contour de champ à environ 1,5:1 : à renforcer.

### Mantine : inventaire de couverture (module core)
- **Structure** : AppShell, Container, Grid, Stack, Group, Splitter, ScrollArea, Divider
- **Navigation** : NavLink, Tabs, Breadcrumbs, Pagination, Stepper, Menu, Tree, TableOfContents, Burger
- **Saisie** : texte, mot de passe, nombre, code PIN, masque, téléphone, fichier, couleur, case, radio, interrupteur, segment, curseur, Fieldset
- **Choix** : Select, natif, multiple, Autocomplete, Tags, TreeSelect, Cascader
- **Actions** : Button, ActionIcon, CopyButton, Toggle, Toolbar, ActionBar (actions groupées)
- **Retour** : Alert, Notification, Loader, Progress, Skeleton, EmptyState
- **Surcouches** : Modal, Drawer, Dialog, Popover, HoverCard, Tooltip, Tour
- **Données** : Table, DataList, Timeline, Stat, Badge, Avatar, Persona, Accordion, Code, Kbd, QRCode
- **Hors core** : dates, dépôt de fichiers, carrousel

**Ce qui le vieillit** : [O] bleu `#228be6`, bouton en dégradé, icônes d'en-tête multicolores, bordures partout, gris `#868e96` à 3,3:1. [D] Tout a le même poids, rien ne recule.

### Points communs et contradictions
- **En commun** : fond blanc, gris neutres, sans-serif, 14 px, bordures de 1 px, un accent dominant.
- **Face à Brume** : tous séparent surtout par la bordure, Brume par le ton et le contraste.
- **Entre eux** : GitHub est plat et dense ; l'accueil shadcn est rond et aéré ; daisyUI ajoute relief et aplats.

## 3. Références à montrer

| Interface | Capture | Prendre | Laisser |
|---|---|---|---|
| github.com/primer/react/issues | `github-issues.png`, `-dark` | Densité, titre net et méta estompée | Empilement de navigation, liste encadrée |
| gitlab.com (work items) | `gitlab-issues.png` | Navigation grise, actions neutres | Panneau à 12 px, étiquettes criardes |
| plausible.io/plausible.io | `plausible-demo.png`, `-dark` | Chiffres séparés par des filets | Blocs en cartes |
| demo.home-assistant.io | `ha-settings.png` | Coque à un niveau | Pastilles colorées, tuiles |
| login.tailscale.com | `tailscale-login.png` | Connexion sans carte | Champ sans étiquette visible, contour pâle |
| github.com/login | `github-login.png` | Sobriété, clé d'accès visible | Contour à 1,43:1 |
| design-system.service.gov.uk | `govuk-summary.png` | Listes clé/valeur, lisibilité familiale | Bandeau bleu massif |
| docs.stripe.com/keys | `stripe-docs.png` | Hiérarchie typographique, tableau léger | Trois zones de navigation |
| chat.zulip.org | `zulip.png` | Densité open source, sélection claire | Contrôles hétérogènes |
| demo.pocket-id.org | `pocketid-demo.png` | Composition calme | **Montagne dans la brume : même imagerie, sur un autre SSO auto-hébergé** |

## 4. Diagnostic de la maquette

- **Panneau à 24 px flottant** : première cause, il transforme la page en carte géante.
- **Quatre rayons cumulés** (24, 22, 16, 12) : tout devient une bulle.
- **Bannière pêche avec pilule blanche** : une carte dans la carte, et elle crie plus fort que le titre. En faire une ligne : icône, texte, lien.
- **Ligne et menu bleu ciel arrondis** : même traitement pour deux sens différents. Le menu actif n'a que 1,03:1 avec son fond, la ligne 1,21:1.
- **Recherche pleine largeur, 48 px, grise** : trop lourde. 32 à 36 px, largeur limitée.
- **Lignes de 64 px sans filet** : l'œil perd la ligne.
- **Nuage de connexion** : illustratif, et proche de l'accueil de Bluesky (`bluesky-settings-mobile.png`).
- **Hanken Grotesk** : pas la cause principale. À garder ou changer pour l'identité.

**À garder** : contour de champ à 3,7:1, texte secondaire à 7:1, états avec forme et texte, encre bleu nuit, bleu rare, vocabulaire simple.

## 5. Trois expressions de Brume

**Base commune** (contrastes calculés)
- Clair : texte `#142026` (16,6:1), secondaire `#56646c` (6,1:1), contour de champ `#7a878e` (3,7:1), accent `#0f5f88` (7:1), filet `#dfe4e7`.
- Sombre : fond `#0e1417`, texte `#e8eef0`, secondaire `#94a3ab` (7,2:1), champ `#65757d` (3,9:1), accent `#7cc4ee` (9,7:1).

**A. Horizon (recommandée)** : une surface blanche bord à bord.
- Rayons : 0 pour les régions, 4 px contrôles, 6 px surcouches. Ombre réservée aux surcouches.
- Filets de 1 px entre les lignes ; un seul filet pour la barre latérale.
- Type : 14/20 courant, 13 méta, 24/600 titre. Lignes de 44 px.
- Accent : lien, focus, sélection (barre de 2 px et graisse 600).
- Risque : ressembler à GitHub. La brume doit se voir dans les écarts de contraste du texte.

**B. Nappes** : deux tons pleine hauteur, presque aucun filet.
- Navigation `#eef1f3`, contenu blanc, aucun arrondi entre les deux. Contrôles à 6 px.
- Type : 15/22 courant, 26/600 titre. Lignes de 48 px.
- Risque : l'écart de ton n'est que de 1,13:1. Il ne doit jamais porter seul une information.

**C. Repère** : typographique, pour les familles.
- Navigation en haut, colonne de 720 px (tableaux plus larges), rayon de 0 à 2 px.
- Type : 16/24 courant, 32/600 titre. Filets plus marqués.
- Risque : austère, moins dense pour l'administration.

A pour l'admin et C pour la connexion et le portail peuvent partager les mêmes jetons.

## 6. WCAG 2.2 AA

- **Estomper a un plancher** : 4,5:1 pour le texte, même secondaire. Contre-exemple : un gris de la connexion Notion, `#a19e99`, à 2,7:1.
- **Champs** : selon le W3C, 3:1 si la bordure ou le fond est ce qui identifie le champ. Mesuré : GitHub 1,43, Stripe 1,36, Tailscale 1,44, Mantine 1,49. Ne pas les copier sur ce point.
- **Sélection** : l'indice d'état doit atteindre 3:1, d'où la barre d'accent.
- **Cibles** : 24 × 24 px minimum, ou espacement équivalent.

**Navigateurs** : les transitions entre pages sont disponibles dans tous les grands navigateurs depuis le 8 déc. 2026 (données web-features), donc un fondu liste → détail est possible sans framework. `corner-shape` manque encore à Firefox.

## 7. Limites

- **Non vus** : interfaces connectées de Linear, Vercel, Sentry, Stripe et GitHub. La barre globale de GitHub connecté diffère peut-être. Les images produit de Linear sont du marketing.
- **Bloqués ou vides** : connexion Vercel, Système de design de l'État, comptes Firefox. GOV.UK One Login n'affichait qu'une page d'erreur.
- **Peu couverts** : mouvement, chargement et états vides, faute d'accès aux applications. Pas de recommandation étayée.
- **Mantine** : thème sombre non regardé.
- **Polices** : les captures GitHub semblent rendues avec une police de repli. Se fier aux tailles, pas au dessin des lettres.
- **À confirmer** : un extrait de recherche attribue à Primer une règle de 3:1 pour les champs ; je ne l'ai pas retrouvée sur la page.
- **Aucune étude trouvée** ne mesure ce qui « fait daté ». Ce jugement croise des refontes publiées et mon analyse.

## Adresses capturées

| Capture | Adresse |
|---|---|
| `actual-demo` | https://demo.actualbudget.org |
| `arena` | https://www.are.na/explore |
| `atlassian-login` | https://id.atlassian.com/login |
| `bitwarden-login-dark` | https://vault.bitwarden.com/#/login |
| `bitwarden-login` | https://vault.bitwarden.com/#/login |
| `bluesky-settings-mobile` | https://bsky.app |
| `bluesky` | https://bsky.app |
| `calcom-booking` | https://cal.com/peer |
| `codeberg-issues` | https://codeberg.org/forgejo/forgejo/issues |
| `daisy-home` | https://daisyui.com/components/ |
| `daisy-table` | https://daisyui.com/components/table/ |
| `daisy-themes` | https://daisyui.com/theme-generator/ |
| `dsfr-table` | https://www.systeme-de-design.gouv.fr/version-courante/fr/components/tableau |
| `firefox-accounts` | https://accounts.firefox.com/ |
| `geist` | https://vercel.com/geist/introduction |
| `github-issue-detail` | https://github.com/primer/react/issues/9405 |
| `github-issues-768` | https://github.com/primer/react/issues |
| `github-issues-dark` | https://github.com/primer/react/issues |
| `github-issues-mobile` | https://github.com/primer/react/issues |
| `github-issues` | https://github.com/primer/react/issues |
| `github-login` | https://github.com/login |
| `github-pr-files` | https://github.com/primer/react/pull/9202/files |
| `github-profile` | https://github.com/gaearon |
| `github-repo-dark` | https://github.com/primer/react |
| `github-repo-mobile` | https://github.com/primer/react |
| `github-repo` | https://github.com/primer/react |
| `gitlab-issues` | https://gitlab.com/gitlab-org/gitlab/-/issues |
| `govuk-signin` | https://signin.account.gov.uk/sign-in-or-create |
| `govuk-summary` | https://design-system.service.gov.uk/components/summary-list/ |
| `govuk-task` | https://design-system.service.gov.uk/patterns/task-list-pages/ |
| `grafana-play` | https://play.grafana.org/dashboards |
| `ha-mobile` | https://demo.home-assistant.io/#/config |
| `ha-settings-users` | https://demo.home-assistant.io/#/config/person |
| `ha-settings` | https://demo.home-assistant.io/#/config |
| `homeassistant-demo` | https://demo.home-assistant.io/ |
| `homepage-demo` | https://demo.uptime.kuma.pet |
| `immich-demo` | https://demo.immich.app |
| `infomaniak-login-dark` | https://login.infomaniak.com |
| `infomaniak-login` | https://login.infomaniak.com |
| `linear-home` | https://linear.app |
| `linear-login` | https://linear.app/login |
| `mantine-home` | https://mantine.dev |
| `mantine-input` | https://mantine.dev/core/text-input/ |
| `mantine-table` | https://mantine.dev/core/table/ |
| `mastodon-mobile` | https://mastodon.social/explore |
| `mastodon` | https://mastodon.social/explore |
| `mullvad-login` | https://mullvad.net/en/account/login |
| `notion-login` | https://www.notion.com/login |
| `plausible-dark` | https://plausible.io/plausible.io |
| `plausible-demo` | https://plausible.io/plausible.io |
| `plausible-mobile` | https://plausible.io/plausible.io |
| `pocketid-demo` | https://demo.pocket-id.org |
| `posthog` | https://posthog.com |
| `primer-dark` | https://primer.style/product |
| `primer` | https://primer.style/product |
| `proton-login-dark` | https://account.proton.me/login |
| `proton-login` | https://account.proton.me/login |
| `qonto-login` | https://app.qonto.com/signin |
| `raycast` | https://www.raycast.com |
| `shadcn-auth` | https://ui.shadcn.com/examples/authentication |
| `shadcn-create` | https://ui.shadcn.com/create |
| `shadcn-dashboard` | https://ui.shadcn.com/examples/dashboard |
| `shadcn-home` | https://ui.shadcn.com |
| `shadcn-tasks` | https://ui.shadcn.com/examples/tasks |
| `stripe-docs` | https://docs.stripe.com/keys |
| `stripe-login` | https://dashboard.stripe.com/login |
| `tailscale-login-dark` | https://login.tailscale.com/login |
| `tailscale-login` | https://login.tailscale.com/login |
| `umami-dark` | https://eu.umami.is/share/LGazGOecbDtaIwDr/umami.is |
| `umami-demo` | https://eu.umami.is/share/LGazGOecbDtaIwDr/umami.is |
| `umami-measure` | https://eu.umami.is/share/LGazGOecbDtaIwDr/umami.is |
| `umami-mobile-nav` | https://eu.umami.is/share/LGazGOecbDtaIwDr/umami.is |
| `wise-design` | https://wise.design |
| `zulip` | https://chat.zulip.org/ |
