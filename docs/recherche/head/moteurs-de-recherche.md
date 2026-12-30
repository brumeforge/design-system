# Le `<head>` et les moteurs de recherche

> Relevé du 30 décembre 2026. Les pages citées ont été lues, pas seulement trouvées. La date entre parenthèses est celle de la dernière mise à jour affichée par la source.
>
> **[O]** officiel : écrit par le moteur, l'éditeur du robot ou la norme. **[D]** déclaration d'un employé, rapportée par la presse. **[C]** constaté : mesure ou essai. **[N]** non vérifié.

## Verdict par balise

| Balise | Verdict | Pourquoi |
|---|---|---|
| `<title>` | Indispensable | Première source du titre affiché |
| `<meta charset>`, `<meta name="viewport">` | Indispensable | Lues par Google ; surtout nécessaires au navigateur |
| `<link rel="canonical">` | Utile, recommandée sur chaque page indexable | Signal fort, jamais obligatoire |
| `<meta name="description">` | Utile sur les pages publiques | Facultative, parfois reprise dans l'extrait |
| `<meta name="robots">` | Selon le cas | Seulement pour restreindre : `index, follow` est la valeur par défaut |
| `<link rel="alternate" hreflang>` | Selon le cas | Site en plusieurs langues ou régions |
| `<link rel="icon">` | Utile | Affichée dans les résultats, sous conditions de format |
| JSON-LD `WebSite`, `Organization` | Utile, page d'accueil seulement | Nom du site, logo |
| JSON-LD `BreadcrumbList`, `Article` | Utile selon la page | Résultats enrichis encore actifs |
| `google-site-verification`, `msvalidate.01` | Selon le cas | Page d'accueil ; le DNS les remplace |
| `ai-training`, `ai-grounding` (Bing) | Selon le cas | Nouveau, appliqué à partir du 1er février 2027 |
| `noarchive`, `nocache` | En fin de vie | Ignorées par Google ; Bing ne les lira plus pour l'IA après le 1er mars 2027 |
| `keywords`, `rel="next"` / `rel="prev"`, `nositelinkssearchbox` | Inutile | Ignorées par Google |
| `noai`, `noimageai` | Inutile | Ni norme, ni moteur qui les documente |
| JSON-LD `FAQPage`, `HowTo`, `SearchAction` | Inutile pour l'affichage Google | Résultats retirés |

## 1. Ce que les moteurs lisent

**Google [O]** ([balises prises en charge](https://developers.google.com/search/docs/crawling-indexing/special-tags), 10 décembre 2025) :

- lues : `description`, `robots`, `googlebot`, `google` (`nopagereadaloud`), `google-site-verification`, `charset`, `refresh` (une redirection 301 est préférée), `viewport`, `rating` ;
- ignorées : `keywords` (« no effect on indexing and ranking at all »), `rel="next"` et `rel="prev"`, `nositelinkssearchbox`, et l'attribut `lang` : la langue est déduite du texte ;
- toute autre balise `meta` est ignorée. La casse ne compte pas, sauf pour `google-site-verification`.

`lang` reste nécessaire pour l'accessibilité et le navigateur.

**Bing** :

- [O] un titre ou une description absents, en double ou trop courts « may reduce indexing reliability, ranking, and eligibility for grounding results » ([règles pour webmestres](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a), §13, sans date). Aucune longueur n'est donnée.
- [O] `keywords` : « dead in terms of SEO value » ([blog Bing](https://blogs.bing.com/webmaster/2014/10/Blame-The-Meta-Keyword-Tag/), octobre 2014). Rien de plus récent trouvé.

### Un élément invalide ferme le `<head>`

- **[O]** Seuls `title`, `meta`, `link`, `script`, `style`, `base`, `noscript` et `template` sont permis. Dès qu'un autre élément apparaît (`img`, `iframe`, `div`…), Google « assumes the end of the `<head>` element and stops reading any further elements » ([source](https://developers.google.com/search/docs/crawling-indexing/valid-page-metadata), 10 décembre 2025).
- **[O]** `canonical` n'est accepté **que** dans le `<head>` ([source](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), 10 juillet 2026). `robots` est aussi respecté dans le `<body>` ([source](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag), 24 mars 2026).
- **[O]** Googlebot lit les 2 premiers Mo d'un fichier HTML décompressé ([source](https://developers.google.com/search/docs/crawling-indexing/googlebot), 3 février 2026). Google déconseille d'ajouter ou de changer les `meta` en JavaScript.

## 2. `<title>` et nom du site

**Titre [O]** ([source](https://developers.google.com/search/docs/appearance/title-link), 10 décembre 2025) :

- **aucune limite de longueur** : le titre affiché est coupé selon la largeur de l'appareil ;
- un titre distinct par page. Exception : les pages d'une même liste paginée peuvent partager titre et description ([source](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading), 10 décembre 2025) ;
- le nom du site va au début ou à la fin, après un tiret, un deux-points ou une barre verticale. Aucun séparateur n'est préféré ;
- même langue et même écriture que le contenu.

Google réécrit le titre quand il est : à moitié vide (`| Nom du site`), périmé, inexact, répété d'une page à l'autre, dans une autre langue que la page, ou quand la page a plusieurs grands titres de même poids. Il peut aussi retirer un nom de site déjà affiché au-dessus. Sources utilisées : `<title>`, titre visible, `<h1>`, `og:title`, autres textes, ancres des liens, données `WebSite`.

**Nom du site [O]** ([source](https://developers.google.com/search/docs/appearance/site-names), 10 décembre 2025) : les données `WebSite` comptent le plus, puis viennent `og:site_name`, `<title>` et les titres de l'accueil. À placer **sur la page d'accueil seulement**, à la racine du domaine ou du sous-domaine : un sous-dossier n'a pas de nom propre.

```html
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "WebSite", "name": "Example",
  "alternateName": ["EX", "example.com"], "url": "https://example.com/" }
</script>
```

`name` et `url` sont obligatoires. Le test des résultats enrichis ne vérifie pas ce type.

## 3. `<meta name="description">`

- **[O]** Google compose l'extrait d'abord avec le contenu de la page. Il prend la description quand elle décrit mieux la page ([source](https://developers.google.com/search/docs/appearance/snippet), 20 avril 2026).
- **[O]** **Aucune limite de longueur** ; coupée selon l'appareil. Une suite de mots-clés a moins de chances d'être affichée.
- **[O]** Une par page. Faute de temps : l'accueil et les pages les plus vues. Une description identique partout « n'aide pas ». La générer depuis les données est encouragé.
- **[D]** « Definitely not a requirement » ([30 juin 2026](https://www.seroundtable.com/google-meta-descriptions-41590.html)) ; les longueurs qui circulent sont « all made up » ([13 septembre 2023](https://www.seroundtable.com/google-meta-description-length-seo-36031.html)).

## 4. `rel="canonical"`

**[O]** Sauf mention contraire : [source](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls) (10 juillet 2026).

```html
<link rel="canonical" href="https://www.example.com/produits/robe-verte">
```

| Question | Réponse de Google |
|---|---|
| Force | Signal fort, comme une redirection ; le sitemap est un signal faible. Google peut choisir une autre page |
| Obligatoire ? | Non |
| Absolue ou relative | Relative acceptée mais **déconseillée** (un site de test exploré par erreur). La [RFC 6596](https://www.rfc-editor.org/rfc/rfc6596.txt) (2012) permet les deux |
| Vers soi-même | Recommandé |
| Paramètres (`?utm_…`, `?gclid=…`) | Pointer vers l'adresse sans paramètre |
| Fragment (`#…`) | Jamais |
| Pagination | Chaque page vers elle-même, **pas** vers la page 1 ([source](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)) |
| Avec `hreflang` | Page canonique dans la même langue |
| Avec `noindex` | `noindex` déconseillé pour choisir entre des doublons : il retire la page de la recherche |
| Avec `hreflang`, `lang`, `media` ou `type` sur la même balise | Le `canonical` est ignoré |
| En-tête HTTP | `Link: <https://…>; rel="canonical"`, utile pour un PDF. Choisir l'en-tête **ou** la balise |
| JavaScript | À éviter. Sinon, ne jamais changer la valeur du HTML d'origine ([source](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), 4 mars 2026) |

- **[D]** Google ne publie pas d'ordre de priorité entre des métadonnées contradictoires : « you should fix it » ([29 juillet 2026](https://www.seroundtable.com/google-precedence-metadata-conflicts-41778.html)).
- **[O]** Bing recommande `canonical` pour les variantes, mais une redirection quand la page a déménagé ([règles](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a), §6 et 7).

## 5. `robots` et `X-Robots-Tag`

La balise et l'en-tête acceptent les mêmes valeurs. `name="robots"` vise tous les moteurs, `googlebot` ou `bingbot` un seul. En cas de conflit, la règle la plus restrictive l'emporte.

| Valeur | Google [O] ([source](https://developers.google.com/search/docs/crawling-indexing/robots-meta-tag), 24 mars 2026) | Bing [O] ([source](https://www.bing.com/webmasters/help/robots-meta-tags-and-attributes-that-bing-supports-5198d240), sans date) |
|---|---|---|
| `noindex` | Hors des résultats | Oui ; exclut aussi de l'entraînement |
| `nofollow` | Ne pas suivre les liens | Non listé |
| `none` | `noindex, nofollow` | Non listé |
| `nosnippet` | Ni extrait ni vidéo ; exclut aussi de AI Overviews et AI Mode comme source directe | Oui |
| `max-snippet:[n]` | Caractères ; `0` = `nosnippet`, `-1` = sans limite ; limite aussi l'IA | Oui |
| `max-image-preview:[none\|standard\|large]` | Oui ; `large` conseillé pour Discover ([source](https://developers.google.com/search/docs/appearance/google-discover), 1er décembre 2026) | Oui |
| `max-video-preview:[n]` | Secondes | Oui |
| `notranslate`, `noimageindex` | Oui | Non listés |
| `unavailable_after:[date]` | Oui, date ISO 8601 par exemple | Non listé |
| `indexifembedded` | Seulement avec `noindex`, pour une page intégrée en `iframe` | Non listé |
| `noarchive`, `nocache` | **Ignorées** (plus de version en cache) | Cache et IA ; remplacées pour l'IA en 2027 |
| `nositelinkssearchbox` | **Ignorée** | Non listé |
| Attribut `data-nosnippet` | Sur `div`, `span`, `section` | Oui, depuis [octobre 2025](https://blogs.bing.com/webmaster/2025/10/Bing-Introduces-Support-for-the-data-nosnippet-HTML-Attribute/) |

### `robots.txt` n'est pas `noindex`

- **[O]** `robots.txt` interdit l'exploration, pas l'indexation : une adresse bloquée mais liée ailleurs peut apparaître, sans description ([source](https://developers.google.com/search/docs/crawling-indexing/robots/intro), 10 décembre 2025).
- **[O]** Une page bloquée par `robots.txt` ne peut pas faire lire son `noindex` : **ne jamais combiner les deux** ([source](https://developers.google.com/search/docs/crawling-indexing/block-indexing), 10 décembre 2025). `noindex` écrit dans `robots.txt` n'est pas pris en charge.

### Que doit envoyer chaque page

| Page | À envoyer | Fondement |
|---|---|---|
| Publique | Rien, ou `max-image-preview:large` | Valeurs par défaut |
| Application privée | Connexion obligatoire (401, ou redirection) ; `noindex` sur les pages ouvertes sans intérêt | [O] Mot de passe pour le confidentiel ([source](https://developers.google.com/search/docs/crawling-indexing/control-what-you-share), 21 octobre 2026) |
| Préproduction | Mot de passe. À défaut, `X-Robots-Tag: noindex` sur **toutes** les réponses, sans `Disallow` | Déduit des deux règles ci-dessus |
| Erreur | Le vrai statut, 404, 410 ou 5xx. `noindex` y est superflu (déduit) | [O] Un 4xx sort de l'index ([source](https://developers.google.com/crawling/docs/troubleshooting/http-status-codes), 4 février 2026) |
| Erreur servie en 200 (page rendue par JavaScript) | `noindex` | [O] ([source](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)) |
| Résultats de la recherche interne | `noindex`, ou `Disallow` si le volume d'adresses pèse sur le serveur | [D] Ce n'est plus une règle, mais reste conseillé ([31 juillet 2026](https://ppc.land/google-drops-2007-rule-requiring-blocked-internal-search-pages/)) |
| Liste filtrée ou triée | `noindex`, ou motif dans `robots.txt` | [O] ([source](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)) |

Un `noindex` présent dans le HTML ne doit pas être retiré en JavaScript : Google peut s'arrêter avant de l'exécuter ([source](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)).

## 6. `hreflang`

**[O]** ([source](https://developers.google.com/search/docs/specialty/international/localized-versions), 21 septembre 2026)

```html
<link rel="alternate" hreflang="fr" href="https://example.com/fr/">
<link rel="alternate" hreflang="en-GB" href="https://example.com/en-gb/">
<link rel="alternate" hreflang="x-default" href="https://example.com/">
```

- Chaque version liste **toutes** les versions, elle comprise. Adresses complètes, avec `https://`.
- **Réciprocité** : si deux pages ne se citent pas l'une l'autre, le lien est ignoré.
- Langue ISO 639-1, puis région ISO 3166-1 alpha-2 facultative. Écriture possible : `zh-Hant`. Jamais la région seule. `es-419` n'est pas pris en charge ; `UK` et `EU`, codes réservés, sont ignorés (écrire `en-GB`).
- `x-default` : page de repli, pensée pour un choix de langue.
- Trois moyens équivalents : balises, en-tête `Link`, sitemap. En choisir un seul.
- Bing : **[O]** le recommande contre les doublons entre langues ([blog](https://blogs.bing.com/webmaster/2025/12/Does-Duplicate-Content-Hurt-SEO-and-AI-Search-Visibility/), décembre 2025) ; **[D]** « a far weaker signal than content-language » ([septembre 2020](https://www.seroundtable.com/bing-hreflang-weak-signal-30099.html)).

## 7. Données structurées

### Encore affichées par Google

**[O]** [Galerie officielle](https://developers.google.com/search/docs/appearance/structured-data/search-gallery) (16 octobre 2026) : Article, Breadcrumb, Carousel, Course list, Dataset (Dataset Search seulement), Discussion forum, Education Q&A, Employer aggregate rating, Event, Image metadata, Job posting, Local business, Math solver, Movie, Organization, Product, Profile page, Q&A, Recipe, Review snippet, Software app, Speakable, contenu payant, Vacation rental, Video. `WebSite` n'y figure pas mais sert au nom du site.

### Retirées [O]

- `HowTo` : septembre 2023 ([blog](https://developers.google.com/search/blog/2023/08/howto-faq-changes)). `SearchAction`, le champ de recherche du site : 21 novembre 2024 ([blog](https://developers.google.com/search/blog/2024/10/sitelinks-search-box)).
- Course info, ClaimReview, Estimated salary, Learning video, Special announcement, Vehicle listing : annonce en juin 2025, retrait des outils en septembre 2025 ([blog](https://developers.google.com/search/blog/2025/06/simplifying-search-results)).
- Practice problem : janvier 2026. **`FAQPage` : 7 mai 2026**, documentation supprimée le 15 juin 2026 ([journal](https://developers.google.com/search/updates)).

Book actions, annoncé dans la liste de juin 2025, a été **maintenu** en novembre 2025 ([journal](https://developers.google.com/search/updates)). Laisser un ancien balisage ne nuit pas ([blog](https://developers.google.com/search/blog/2024/10/sitelinks-search-box)). [`FAQPage`](https://schema.org/FAQPage) existe toujours dans schema.org : c'est l'affichage de Google qui a disparu.

### Lesquelles choisir

| Page | Type | À savoir [O] |
|---|---|---|
| Accueil | `WebSite` | `name`, `url` |
| Accueil ou « À propos » | [`Organization`](https://developers.google.com/search/docs/appearance/structured-data/organization) | Rien d'obligatoire. `logo` : 112 × 112 px au moins, lisible sur fond blanc. Inutile sur les autres pages |
| Article de blog | [`BlogPosting`](https://developers.google.com/search/docs/appearance/structured-data/article) | Rien d'obligatoire. `headline`, `image`, `datePublished`, `dateModified`, `author` |
| Page dans une hiérarchie | [`BreadcrumbList`](https://developers.google.com/search/docs/appearance/structured-data/breadcrumb) | Au moins 2 éléments ; affiché **sur ordinateur seulement** depuis janvier 2025 |
| Logiciel | [`SoftwareApplication`](https://developers.google.com/search/docs/appearance/structured-data/software-app) | `name`, `offers.price` (0 si gratuit) **et** une note ou un avis réels : sans avis, pas de résultat enrichi |

- **[O]** Le contenu balisé doit être visible dans la page ([source](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), 10 juillet 2026).
- **[O]** JSON-LD est recommandé par Google, dans le `<head>` ou le `<body>` ([source](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data), 10 décembre 2025). Bing lit aussi JSON-LD, microdonnées, RDFa et Open Graph, sans préférence ([source](https://www.bing.com/webmasters/help/marking-up-your-site-with-structured-data-3a93e731), sans date).
- **[O]** Image préférée pour la recherche et Discover : `primaryImageOfPage` ou `og:image` ([source](https://developers.google.com/search/docs/appearance/google-images), 2 mars 2026).

### JSON-LD et politique de sécurité stricte

**`script-src 'self'` ne bloque pas `<script type="application/ld+json">`.** Ni nonce ni hash nécessaire.

1. **[O]** Tout `type` autre que JavaScript, `module`, `importmap` ou `speculationrules` est un bloc de données, « not processed by the user agent » ([HTML, élément `script`](https://html.spec.whatwg.org/multipage/scripting.html#attr-script-type)).
2. **[O]** L'algorithme [« prepare the script element »](https://html.spec.whatwg.org/multipage/scripting.html#prepare-the-script-element) s'arrête à ce type : « No script is executed ». La CSP n'est consultée que pendant cet algorithme ([CSP 3, §4.2.3](https://w3c.github.io/webappsec-csp/#should-block-inline)). L'arrêt vient avant : c'est notre lecture des deux textes, aucun ne cite JSON-LD.
3. **[C]** Essai du 30 décembre 2026 avec `default-src 'none'; script-src 'self'` : aucune violation pour JSON-LD dans Chromium 161 et Firefox 162 ; un script ordinaire en ligne est bien bloqué dans les deux.
4. **[C]** WebKit n'a pas pu être lancé. Son [code](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/dom/ScriptElement.cpp) suit le même ordre : type inconnu, arrêt, puis seulement la CSP.

Attention : `<script type="speculationrules">` en ligne, lui, **est bloqué** dans Chromium (même essai). Dans un JSON-LD produit par le serveur, échapper `<` en `\u003c` : un `</script>` dans une donnée fermerait le bloc.

## 8. IA : recherche et robots

### Ce qui est documenté

| Acteur | Contrôle | Où | Effet [O] |
|---|---|---|---|
| Google, réponses IA de la recherche | Réglage « Search generative AI » | Search Console, pas dans la page | Inclus par défaut. Permet de sortir de AI Overviews, AI Mode et Discover IA, sans effet sur le classement. Ouvert à tous depuis le 31 août 2026 ([source](https://support.google.com/webmasters/answer/16908024)) |
| Google, réponses IA, par page | `nosnippet`, `max-snippet`, `data-nosnippet` | `<head>`, en-tête, HTML | Limite aussi l'extrait classique ([source](https://developers.google.com/search/docs/fundamentals/gen-ai-controls), 24 novembre 2026) |
| Google, entraînement et Gemini | `Google-Extended` | `robots.txt` | Aucun effet sur la recherche (même source) |
| Bing et Copilot, jusqu'en 2027 | `noarchive`, `nocache` | `<head>`, en-tête | Hors de Copilot ; ou titre, adresse et extrait seuls ([source](https://www.bing.com/webmasters/help/robots-meta-tags-and-attributes-that-bing-supports-5198d240)) |
| Bing et Copilot, à partir du 1er février 2027 | `ai-training`, `ai-grounding` | `<head>`, en-tête | Voir ci-dessous |
| OpenAI | `OAI-SearchBot` (recherche), `GPTBot` (entraînement) | `robots.txt` | `ChatGPT-User` peut ne pas suivre `robots.txt` ([source](https://developers.openai.com/api/docs/bots)) |
| Anthropic | `Claude-SearchBot`, `ClaudeBot`, `Claude-User` | `robots.txt` | ([source](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)) |
| Perplexity | `PerplexityBot` | `robots.txt` | `Perplexity-User` ignore en général `robots.txt` ([source](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)) |

**Nouvelles valeurs de Bing [O]** ([annonce](https://blogs.bing.com/search/2026/10/your-content-your-choice-clearer-preferences-for-training-and-grounding/), 30 octobre 2026 ; [FAQ](https://www.bing.com/webmasters/help/new-ai-pref-2t1cc16d)). Tout est permis par défaut ; après le 1er mars 2027, `noarchive` et `nocache` ne valent plus pour l'IA.

```html
<meta name="Bingbot" content="ai-training:disallow">
<meta name="Bingbot" content="ai-grounding:disallow"> <!-- ou disallowextended -->
```

**Signal commun contre l'entraînement [O]**, dans `robots.txt` et non dans le `<head>` : `User-Agent: __usage_ai-training`, puis `Disallow: /`. Il vient d'un [brouillon individuel](https://www.ietf.org/archive/id/draft-kelley-aipref-training-preference-signal-00.txt) du 30 octobre 2026. Anthropic dit avoir commencé à le reconnaître ce jour-là, Microsoft l'applique dès février 2027, [Google](https://developers.google.com/search/blog/2026/10/ai-training-control) vise 2027, [OpenAI](https://openai.com/index/helping-websites-express-ai-training-preferences/) « les prochains mois ».

**IETF AI Preferences [O]** : toujours des brouillons. [Vocabulaire](https://datatracker.ietf.org/doc/draft-ietf-aipref-vocab/) `-09` du 14 décembre 2026, marqué comme sans consensus ; [rattachement](https://datatracker.ietf.org/doc/draft-ietf-aipref-attach/) `-05` du 19 août 2026, par `robots.txt` et l'en-tête `Content-Usage`. **Aucune balise `meta` n'est prévue.**

### Prouvé ou folklore

| Affirmation | Statut |
|---|---|
| Il faut un balisage spécial pour AI Overviews | **Faux [O]** : ni fichier, ni schéma, ni Markdown ([guide Google](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), 2 décembre 2026) |
| `llms.txt` aide dans Google | **Faux [O]** : « Google Search ignores them », ni gain ni perte (même guide) |
| `llms.txt` est lu par les IA | **Presque jamais [C]** : 97 % des fichiers sans aucune requête en mai 2026, sur environ 38 000 domaines ([Ahrefs](https://ahrefs.com/blog/llmstxt-study/), 15 juin 2026). Ni OpenAI, ni Anthropic, ni Perplexity ne disent que leurs robots le lisent ; OpenAI et Perplexity en publient un pour leur propre documentation |
| `llms.txt` est inutile | **Trop fort** : Lighthouse le vérifie s'il existe, et le dit facultatif ([source](https://developer.chrome.com/docs/lighthouse/agentic-browsing/llms-txt), 5 mai 2026). Il peut servir à des agents qu'on y envoie |
| `noai` et `noimageai` protègent une page | **Non prouvé** : lancées par DeviantArt en 2022, absentes des listes de Google et de Bing, 3 éditeurs sur 735 ([IPTC](https://metawatch.iptc.org/ai-policy/noai-meta/)) |

## 9. Vérification, icône, mobile, expérience de page

- **`google-site-verification` [O]** : dans le `<head>` de l'accueil, accessible sans connexion. Contrôlée régulièrement, donc **à laisser en place**. Le DNS couvre tout le domaine ([source](https://support.google.com/webmasters/answer/9008080)).
- **Bing [O]** : balise `meta` dans l'accueil, fichier XML, CNAME, ou import depuis Search Console ([source](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b)). Le nom `msvalidate.01` n'est pas écrit dans l'aide **[N]**.
- **Icône [O]** ([source](https://developers.google.com/search/docs/appearance/favicon-in-search), 27 octobre 2026) : `rel="icon"`, `shortcut icon` ou `apple-touch-icon` sur l'accueil ; carrée, 8 × 8 px au moins, plus de 48 × 48 conseillé ; adresse stable ; une par nom d'hôte ; ni l'accueil ni l'icône bloqués par `robots.txt`. Formats : BMP, GIF, ICO, PNG, JPEG, PPM, TIFF. **SVG et WebP n'y sont pas** : garder un PNG ou un ICO à côté d'un SVG.
- **Open Graph [O]** : `og:title` est une source du titre, `og:site_name` du nom de site, `og:image` de la vignette (liens plus haut).
- **Mobile [O]** : Google indexe la version mobile. Titre, description, `robots` et données structurées y sont les mêmes ; c'est acquis avec une page adaptative ([source](https://developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing), 10 décembre 2025).
- **Expérience de page [O]** : les Core Web Vitals comptent dans le classement, les autres aspects « don't directly help » ([source](https://developers.google.com/search/docs/appearance/page-experience), 22 septembre 2026). Le `<head>` n'agit donc que par la vitesse et la stabilité.

## 10. Idées reçues à éviter

- « Un titre fait 60 caractères, une description 155 » : aucune limite chez Google.
- « `Disallow` cache une page » : non, et il empêche de lire `noindex`.
- « `canonical` est un ordre » : c'est un signal. « Toute la liste pointe vers la page 1 » : non, chaque page vers elle-même.
- « `lang` ou `hreflang` indiquent la langue à Google » : il lit le texte.
- « Les données structurées améliorent le classement ou les réponses d'IA » : Google ne leur attribue que l'affichage enrichi et la compréhension de la page.
- « `noarchive` protège de l'IA » : sans effet chez Google, et plus chez Bing après le 1er mars 2027.
- « Il faut un HTML parfaitement valide » : non pour la page ([guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)), oui pour le `<head>`.

## Contradictions entre sources

- **`data-nosnippet` et l'IA de Google** : la même [page](https://developers.google.com/search/docs/fundamentals/gen-ai-controls) ne cite que `nosnippet` et `max-snippet` contre l'usage direct, puis conseille `data-nosnippet` pour exclure un passage.
- **`noarchive`** : [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/robots) la dit utilisée par Google ; Google dit l'ignorer. Les règles de Bing la présentent encore sans annoncer sa fin.
- **Description** : facultative pour Google ; Bing dit que son absence peut nuire.
- **FAQ de Bing** : l'exemple d'autorisation de l'entraînement affiche `ai-grounding:allow`, sans doute une erreur de copie.

## Non trouvé / non vérifié

- Bing : longueur conseillée, effet d'un élément invalide dans le `<head>`, règles pour l'icône et le nom du site, `canonical` relatif.
- OpenAI : la FAQ des éditeurs, qui dirait que `noindex` est respecté par la recherche de ChatGPT, renvoie aujourd'hui vers une autre page. Seul un extrait de recherche l'affirme.
- Perplexity et Anthropic : rien sur les balises `meta`.
- `noindex` et `canonical` ensemble : pas de texte officiel sur le résultat exact.
- JSON-LD sous CSP stricte dans Safari : lu dans le code, pas essayé.
- Autres moteurs (Yandex, Baidu, Brave, DuckDuckGo) : non étudiés.
- Les pages d'aide de Bing et des robots d'IA n'affichent pas de date : lues le 30 décembre 2026.
