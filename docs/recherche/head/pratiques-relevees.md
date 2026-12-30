# Le `<head>` en pratique : sites connus, statistiques, autres documentations, outils

> Relevé du 30 décembre 2026. Trois sortes de faits, toujours distinguées : **mesuré** (HTML et en-têtes lus ce jour avec curl), **publié** (source liée, avec sa date), **non vérifié** (liste à la fin).

## Méthode de la mesure

- Une requête par page, trois au plus par site (hors lecture des documentations), avec un User-Agent de Chrome et `Accept-Language: en`. HTML analysé par un analyseur conforme à la norme (html5lib) : un élément interdit dans `<head>` ferme donc le `<head>`, comme dans un navigateur.
- C'est le HTML **reçu**, avant JavaScript. Un site peut répondre autrement à un robot.
- **16 pages de contenu** servent aux comptes « n/16 » : github.com, stripe.com, linear.app, vercel.com, cloudflare.com, sentry.io, une page de MDN, web.dev, docs.github.com, tailwindcss.com, getbootstrap.com, gov.uk, design-system.service.gov.uk, un article des blogs de Cloudflare et de GitHub, un article de la BBC.
- **5 pages particulières**, à part : connexion de GitHub et de Vercel, 404 de GitHub, GOV.UK et MDN.
- Refus (403), non contournés : systeme-de-design.gouv.fr, info.gouv.fr, theguardian.com, connexion de gitlab.com. Aucun site public français n'a donc été mesuré.
- 16 pages choisies ne sont pas un échantillon : elles montrent un usage soigné, pas le web.

## Ce que les 16 pages ont (mesuré)

| Élément | n/16 | Remarque |
|---|---|---|
| `<!doctype html>`, `lang`, `charset`, `viewport`, `title`, `description`, `og:image` | 16 | Le seul socle sans exception |
| `og:title` | 15 | Manque à l'accueil de GOV.UK |
| `canonical` | 14 | Manque à docs.github.com et Tailwind |
| `og:description`, `twitter:card` | 14 | Aucun `twitter:*` chez GOV.UK et son design system |
| `og:url` / `og:type` | 13 / 12 | |
| Icône `.ico` déclarée | 13 | |
| `apple-touch-icon` | 11 | Une seule suffit partout, sauf Vercel : 10 tailles, de 57 à 256 px |
| `theme-color` | 10 | Une valeur par thème (`media`) chez Vercel seulement |
| `manifest` | 10 | |
| `preload` / `preconnect` | 10 / 9 | |
| `twitter:title`, `twitter:image` | 10 | Répètent mot pour mot les `og:*`, sauf l'image de Vercel |
| `og:site_name` | 8 | |
| Icône SVG | 7 | |
| `hreflang` | 7 | Sites traduits ; 89 liens chez Stripe |
| JSON-LD | 7 | Dans le `<body>` chez Stripe et Vercel |
| `og:image:width` / `og:image:alt` | 6 / 4 | |
| `mask-icon` | 6 | Obsolète, voir plus bas |
| Version Markdown annoncée (`rel="alternate" type="text/markdown"`) | 5 | Cloudflare, Sentry, web.dev, docs.github.com, blog GitHub ; Linear le fait par l'en-tête `Link` |
| `robots` | 4 | Jamais pour interdire : valeurs par défaut, ou `max-image-preview:large` |
| `color-scheme` | 2 | GitHub, Vercel |
| `keywords`, CSP en `<meta>` | 0 | |

**En-têtes HTTP** : `Strict-Transport-Security` 15, `X-Content-Type-Options` 14, `charset` dans `Content-Type` 13, `Content-Security-Policy` 12 (toujours par en-tête), `Referrer-Policy` 11, `X-Frame-Options` 9, `Link` 5, `Permissions-Policy` 3, `X-Robots-Tag` 1 (BBC, `bingbot: noarchive`).

## Page par page (mesuré)

Longueurs en caractères. « Éléments » : enfants directs du `<head>`. Icônes : i = ico, s = svg, p = png, a = apple-touch-icon, m = mask-icon.

| Page | Éléments | `title` | `description` | `viewport` au-delà de `width=device-width` | Icônes | Manifest | JSON-LD |
|---|---|---|---|---|---|---|---|
| github.com | 146 | 70 | 186 | rien | s p m | oui | non |
| stripe.com | 172 | 54 | 148 | `initial-scale=1, viewport-fit=cover` | i s p a | non | WebSite, Organization… |
| linear.app | 356 | 41 | 142 | `height=device-height, initial-scale=1, viewport-fit=cover` | i s a | oui | non |
| vercel.com | 107 | 31 | 45 | `initial-scale=1, maximum-scale=1` | i a×10 | oui | Organization, Service, SoftwareApplication |
| cloudflare.com | 70 | 35 | 68 | `initial-scale=1.0, viewport-fit=cover` | i | non | Organization, WebSite, WebPage |
| sentry.io/welcome | 59 | 69 | 155 | rien | i | non | WebPage, Organization, SoftwareApplication |
| MDN, `<head>` | 49 | 59 | 193 | `initial-scale=1.0` | i s a | oui | non |
| web.dev, Metadata | 77 | 20 | 65 | `initial-scale=1` | p a | oui | non |
| docs.github.com | 62 | 29 | 132 | `initial-scale=1` | p | oui | non |
| Tailwind, installation | 58 | 48 | 155 | `initial-scale=1` | i p a m | oui | non |
| Bootstrap, introduction | 29 | 43 | 113 | `initial-scale=1` | i p a m | oui | non |
| gov.uk | 34 | 17 | 68 | `initial-scale=1` | i s a m | non | non |
| GOV.UK Design System | **15** | 29 | 58 | `initial-scale=1, viewport-fit=cover` | i s a m | oui | non |
| Blog Cloudflare | 65 | 67 | 202 | `initial-scale=1.0` | i | non | BlogPosting |
| Blog GitHub | 40 | 46 | 129 | `initial-scale=1` | i s p a | non | BlogPosting, BreadcrumbList… |
| BBC, article | 104 | 67 | 113 | `initial-scale=1` | i p a m | oui | ReportageNewsArticle, VideoObject |

- Médianes : `title` 45 caractères, `description` 131.
- Le plus court et le plus lisible est celui du GOV.UK Design System : 15 éléments, 1,2 Ko. À l'opposé, Linear : 356, dont 265 `modulepreload`.

**Ordre des éléments**

- `charset` est le premier élément sur 13 pages. Exceptions : Cloudflare (après deux scripts), Sentry (après trois `meta`), web.dev (6e). Toujours dans les 1 024 premiers octets : au plus loin l'octet 578 (web.dev).
- `title` avant la première feuille de style : 11 sur 16. Linear le place après 51 feuilles et 265 `modulepreload`.
- Ordre le plus courant : `charset`, `viewport`, `title`, puis soit les ressources, soit la description et le reste. Aucun consensus au-delà des trois premiers.

## Pages particulières (mesuré)

| Page | `robots` | `canonical` | À noter |
|---|---|---|---|
| Connexion GitHub | aucun | oui | `Cache-Control: no-store` ; trois `og:image` |
| Connexion Vercel | aucun | oui, mais dans le `<body>` | `title`, description, `og:*` et icônes sont **tous dans le `<body>`** ; `og:title` dit « Dashboard », `title` dit « Login » |
| 404 GitHub | aucun | vers l'adresse qui n'existe pas | Titre « Page not found · GitHub · GitHub » |
| 404 GOV.UK | aucun | aucun | 19 éléments, ni description ni canonical : le statut 404 suffit |
| 404 MDN | `noindex, nofollow` | vers `/en-US/404` | Balises de partage complètes |

- Les trois 404 répondent bien avec le statut 404.
- Aucune des deux pages de connexion n'interdit l'indexation.
- Le cas de Vercel est documenté : Next.js envoie les métadonnées en flux, à la fin du `<body>`, sauf aux robots connus pour ne pas exécuter JavaScript ([source](https://nextjs.org/docs/app/api-reference/functions/generate-metadata), 1er décembre 2026). Une page rendue par le serveur n'a pas ce problème : c'est un argument pour nous.

## Restes et défauts trouvés chez les meilleurs (mesuré)

| Reste | Où |
|---|---|
| `mask-icon`, abandonné depuis Safari 17 ([HEAD, DEPRECATED.md](https://github.com/joshbuchea/HEAD/blob/master/DEPRECATED.md)) | GitHub, Tailwind, Bootstrap, GOV.UK, son design system, BBC |
| `rel="shortcut icon"` | Stripe, Vercel, Cloudflare, web.dev, Tailwind |
| `msapplication-*` (tuiles de Windows) | Tailwind, BBC |
| `X-UA-Compatible` (Internet Explorer) | web.dev |
| `robots` avec `NOODP, NOYDIR` (annuaires disparus) | BBC |
| `<meta name="title">`, qui n'est pas une balise reconnue | Cloudflare, GOV.UK |
| `maximum-scale=1`, qui peut gêner l'agrandissement | Vercel |
| Nom du site répété dans le titre | GitHub (accueil et 404) |
| `index, follow`, valeur par défaut | Sentry, blog GitHub |

## Statistiques

**Édition** : la dernière est le [Web Almanac 2025](https://almanac.httparchive.org/en/2025/) (chapitres du 15 janvier 2026). `/en/2026/` répond 404 le 30 décembre 2026 (mesuré), bien qu'un billet de blog annonce une édition de mai 2026. L'édition 2025 n'a **ni chapitre Markup ni chapitre Structured Data** : ces chiffres viennent de 2024 (11 novembre 2024).

| Élément | Part des pages mobiles | Source |
|---|---|---|
| `title` | 98,5 % | [SEO 2025](https://almanac.httparchive.org/en/2025/seo) |
| `viewport` | 95,2 % | SEO 2025 |
| `description` | 67,2 % (71 % en 2022) | SEO 2025 |
| `canonical` | 67 % (65 % en 2024) | SEO 2025 |
| `robots` | 47,9 % ; par en-tête 0,7 % | SEO 2025 |
| `hreflang` | 19,7 % | SEO 2025 |
| JSON-LD, page d'accueil / page intérieure | 43 % / 37 % | SEO 2025 |
| Open Graph / `og:image` | 64 % / près de 50 % | [Structured Data 2024](https://almanac.httparchive.org/en/2024/structured-data) |
| `og:image:width` / `og:image:alt` | 23,8 % / 5,8 % | Structured Data 2024 |
| `twitter:card` / `twitter:title` | 44 % / 26 % | Structured Data 2024 |
| Icône : png / ico / svg / aucune | 42 / 27 / 1 / 18 % | [Markup 2024](https://almanac.httparchive.org/en/2024/markup) |
| Sans `lang` | 13 % | Markup 2024 |
| `manifest` | environ 9 % | [PWA 2025](https://almanac.httparchive.org/en/2025/pwa) |
| CSP par en-tête / en `<meta>` | 21,9 % / 0,6 % | [Security 2025](https://almanac.httparchive.org/en/2025/security) |
| `preload` de l'image principale / `fetchpriority="high"` | 2,1 % / 17 % | [Performance 2025](https://almanac.httparchive.org/en/2025/performance) |
| `preload` / `preconnect`, chapitre polices | 16 % / 22 % | Performance 2025 |

**Longueurs** (médianes, mobile, SEO 2025) : `title` 79 caractères, `description` 274. Les pages soignées mesurées plus haut font presque deux fois plus court.

**Erreurs les plus fréquentes** (publié)

1. **Un élément interdit dans `<head>`** : 10,3 % des pages. Il ferme le `<head>` ; tout ce qui suit (canonical, robots, hreflang) passe dans le `<body>` et perd son effet. Les coupables : `<img>`, `<div>`, `<a>`, `<iframe>`. Cas typique, à notre avis : le pixel de mesure dans un `<noscript>`.
2. **Pas de description** : une page sur trois.
3. **`robots` inutile** : `index` et `follow`, valeurs par défaut que Google ignore, sont les règles les plus écrites (59 % et 61 % des pages, sans doute parmi celles qui ont des directives ; une extension de WordPress les met d'office).
4. **Zoom bloqué** : au moins 4 % des pages avec `user-scalable=0`, et d'autres avec `maximum-scale=1` (Markup 2024).
5. **En-têtes de sécurité écrits en `<meta>`**, sans effet : 0,11 %, surtout `X-Frame-Options` (5 564 pages), `X-Content-Type-Options`, `Permissions-Policy`. Plus de 2 % des CSP en `<meta>` contiennent `frame-ancestors`, ignoré lui aussi.
6. **Canonical contradictoire** : 0,7 % ; modifié par JavaScript après coup : 3 %.
7. **85 % des pages mobiles** ont des ressources qui bloquent l'affichage (Performance 2025).

## Comment les autres l'expliquent

| Documentation | Plan | Points forts | Manques |
|---|---|---|---|
| [HEAD](https://htmlhead.dev/) (Josh Buchea ; mai 2026) | Minimum, éléments, ordre, puis un titre par famille | « Minimum recommandé » de 3 lignes en premier ; **obsolètes dans un fichier à part, avec la raison** | Catalogue : ne dit pas quoi prendre pour quelle page |
| [GOV.UK, Page template](https://design-system.service.gov.uk/styles/page-template/) | Exemple minimal, exemple personnalisé, puis options par zone de la page | **Exemple complet d'abord** ; chaque option dit quand la changer (`pageTitleLang`, image de partage en adresse absolue) | Ni description ni canonical dans l'exemple ; garde `mask-icon` |
| DSFR ([README](https://github.com/GouvernementFR/dsfr#le-html), [icône](https://github.com/GouvernementFR/dsfr/blob/main/src/dsfr/core/_part/doc/favicon/index.md) ; v1.15.4, octobre 2026) | Page minimale commentée | Commentaires dans le code (tailles, chemins à changer) ; règle « page - site », 60 caractères au plus | `title` en dernier, script en ligne contre le flash du thème sombre (à autoriser dans la CSP), `shrink-to-fit=no`, `shortcut icon` ; ni description ni partage |
| [Next.js, generateMetadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata) (1er décembre 2026) | Un champ, puis le HTML produit | **Entrée et sortie côte à côte** ; modèle de titre (`%s \| Site`) ; base unique pour les adresses absolues ; ordre et héritage expliqués | Très long ; aucune priorité entre les champs |
| [HTML5 Boilerplate](https://github.com/h5bp/html5-boilerplate/blob/main/docs/html.md) (v9.0.1, avril 2024) | Un fichier, puis une raison par ligne ; le facultatif dans [extend.md](https://github.com/h5bp/html5-boilerplate/blob/main/docs/extend.md) | **Séparation « par défaut » / « à ajouter »** ; un journal des retraits | Raisons parfois datées |
| web.dev, [structure](https://web.dev/learn/html/document-structure) et [métadonnées](https://web.dev/learn/html/metadata) | Obligatoire, puis officiel, puis usages | Dit ce qui ne sert plus (`keywords`) et ce qui est superflu (`index, follow`) | Garde des balises Apple et Twitter datées ; pas d'ordre de chargement |
| [MDN, What's in the head?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/Webpage_metadata) (11 septembre 2026) | Leçon, avec exercices | Montre où apparaît chaque balise (onglet, favori, résultat) | Pour débutants ; presque rien sur la mise en ligne |
| [Shopify](https://shopify.dev/docs/storefronts/themes/seo/metadata) | Titre, description, canonical | Très court ; **titre composé** (page, filtre, numéro de page, boutique) | Partage renvoyé au thème Dawn, qui garde `X-UA-Compatible` |
| [Bootstrap](https://getbootstrap.com/docs/5.3/getting-started/introduction/) | Démarrage rapide | 3 lignes à copier, puis « Important globals » | S'arrête là ; sa propre page met bien plus |
| [Rails, gabarit d'application](https://github.com/rails/rails/blob/main/railties/lib/rails/generators/rails/app/templates/app/views/layouts/application.html.erb.tt) | Du code, sans page dédiée | Titre par page avec valeur de repli, emplacement `:head` pour les ajouts | Pas de `charset` en `<meta>` (l'en-tête le porte), ni description, ni `lang` |

**HTML5 Boilerplate, ce qui a bougé** ([journal](https://github.com/h5bp/html5-boilerplate/blob/main/CHANGELOG.md))

- Gardé : `charset`, `viewport`, `title`, feuille de style, `description`, cinq `og:*` (dont `og:image:alt`, « for accessibility »), `.ico` avec `sizes="any"`, SVG, une `apple-touch-icon`, `manifest`, `theme-color`.
- Retiré en v9 (décembre 2023) : tuiles Windows, tout ce qui servait à Internet Explorer, Modernizr, Normalize.css, Google Analytics, `humans.txt`. En v4.3, six icônes Apple étaient déjà devenues une.
- Absents du fichier : `canonical`, `robots`, `color-scheme` (en annexe), `twitter:*` (nulle part).

**Hors de la liste demandée** : [specification.website/checklist](https://specification.website/checklist/) donne à chaque point un statut, *Required*, *Recommended*, *Optional* ou *Avoid*, et une copie en Markdown. C'est la liste à cocher la plus proche de ce qu'il nous faut.

## Ce qui rendrait notre page plus utile

Proposition, déduite du tableau précédent :

1. **Un `<head>` complet à copier, en premier**, une quinzaine de lignes, sans rien en ligne (contrairement au DSFR), dans l'ordre conseillé.
2. **Une ligne d'explication par balise** : à quoi elle sert, où on la voit, ce qui se passe sans elle. Statut : obligatoire, conseillé, selon le cas.
3. **Un tableau par type de page** : accueil, documentation, article, page d'application, connexion, 404. Aucune des documentations lues n'en a, et c'est là que les grands sites se trompent.
4. **Ce qui va dans les en-têtes HTTP**, pas dans le `<head>` : CSP, `X-Frame-Options`, `Permissions-Policy`.
5. **À ne plus écrire**, avec la raison : `keywords`, `X-UA-Compatible`, `mask-icon`, `msapplication-*`, `shortcut icon`, dix tailles d'icône, `index, follow`, `maximum-scale`.
6. **Erreurs fréquentes**, avec leur chiffre : élément interdit dans `<head>`, titre identique partout, adresse d'image relative.
7. **Vérifier avant la mise en ligne** : une liste courte, puis les outils.

## Outils pour vérifier

État constaté le 30 décembre 2026. Tous gratuits.

| Outil | Sert à | État |
|---|---|---|
| [validator.w3.org](https://validator.w3.org/nu/) | Validité du HTML | **Hors ligne** : intrusion chez le W3C les 19 et 20 décembre 2026, par une faille du validateur ; les autres validateurs du W3C sont suspendus ([état](https://status.w3.org/incidents/rldclvrkyfxb), 28 décembre). Pas de date de retour pour celui-ci |
| [Nu Html Checker](https://github.com/validator/validator), en local (`vnu-jar`) | Le même, sans envoyer la page | Maintenu. Prendre **26.12.22 ou plus** : [faille critique](https://github.com/validator/validator/security/advisories/GHSA-h42g-x9f9-rgvr) du service web, la ligne de commande seule n'est pas touchée |
| [html-validate](https://www.npmjs.com/package/html-validate) | Validité, en intégration continue | 11.30.0, 20 décembre 2026 |
| [Lighthouse](https://github.com/GoogleChrome/lighthouse/releases) (Chrome, ligne de commande, [PageSpeed Insights](https://pagespeed.web.dev/)) | Titre, description, canonical, hreflang, robots | 13.9.1, 19 décembre 2026. La catégorie SEO **existe toujours** : 10 contrôles automatiques ([code](https://github.com/GoogleChrome/lighthouse/blob/main/core/config/default-config.js)). Nouvelle catégorie « Agentic Browsing » depuis mai 2026, expérimentale |
| [capo.js](https://capo.rviscomi.dev/user/rules/) (extension Chrome et Firefox, paquet npm) | **Ordre** du `<head>`, éléments invalides, conflits avec les en-têtes | 2.3.1, 19 septembre 2026. Déconseille la CSP en `<meta>`, pour la performance |
| [Rich Results Test](https://search.google.com/test/rich-results) | Données structurées que Google affiche | En service ; accepte une adresse publique ou du code collé. Les résultats FAQ ont disparu de la recherche ([journal de Google](https://developers.google.com/search/updates), juin 2026) |
| [validator.schema.org](https://validator.schema.org/) | Tout schema.org, au-delà de Google | En service |
| [Search Console](https://search.google.com/search-console/about) | Ce que Google a vraiment lu | En service ; demande un compte et la preuve que le site est à soi |
| [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/), [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) | Aperçu d'un lien partagé | LinkedIn répond ; Facebook refuse curl, à ouvrir dans un navigateur |
| Card Validator de X | Aperçu d'un lien | **N'affiche plus d'aperçu** depuis août 2022 ([source](https://gihyo.jp/article/2022/08/twitter-card-validator-preview-removal)) et renvoie à la page de connexion (mesuré) |
| [HTTP Observatory](https://developer.mozilla.org/en-US/observatory), [CSP Evaluator](https://csp-evaluator.withgoogle.com/) | En-têtes de sécurité | En service |
| [Favicon checker](https://realfavicongenerator.net/favicon-checker) | Icônes | En service |
| [webhint](https://webhint.io/) | Contrôles divers, dont `viewport` et icône Apple | **À éviter** : paquet `hint` figé au 29 août 2024, page du scanner en 404, règle « Highest document mode » du temps d'Internet Explorer |

## Non trouvé / non vérifié

- **Sites publics français** : tous refusés à curl. Le DSFR est lu dans son dépôt, pas sur son site.
- **Django** : non étudié ; seule sa page sur les flux a été ouverte, sans intérêt ici.
- **Détail de l'intrusion au W3C** : le billet qui la raconte refuse curl ; seuls la page d'état et l'avis de sécurité ont été lus.
- **Web Almanac, éléments interdits** : le texte dit 10,3 % des pages, le graphique `<img>` à 23 % « des sites ». Sans doute une part des pages fautives ; non confirmé.
- **`hreflang`** : le chapitre annonce un doublement en un an (9 à 10 %, puis 20 %) sans l'expliquer, et la légende de son graphique inverse HTML et en-tête. Chiffre à prendre avec prudence.
- **Pas de chiffre trouvé** pour `theme-color`, `color-scheme`, `apple-touch-icon` ni l'ordre des éléments sur l'ensemble du web.
- **Outils** : ouverts, pas essayés sur une page. Non vérifié : le besoin d'un compte chez Facebook et LinkedIn ; les types encore acceptés par le Rich Results Test.
- **Rendu réel** des cartes de partage et des résultats de recherche : non testé.
