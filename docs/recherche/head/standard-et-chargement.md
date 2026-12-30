# Le `<head>` : standard, navigateurs et chargement

> Relevé du 30 décembre 2026, dans les standards, les documentations des navigateurs et leurs dépôts. Trois mentions : **[N]** normatif, **[M]** mesuré, **[A]** avis ou recommandation d'une source. Sans mention : documentation. Le référencement, les icônes, le manifeste et le partage sont dans d'autres notes.

Sources qui reviennent :

- [HTML] : [HTML Standard](https://html.spec.whatwg.org/multipage/semantics.html), version du 21 décembre 2026.
- [BCD] : [données de compatibilité de MDN](https://github.com/mdn/browser-compat-data/tree/main/html/elements), branche `main` du jour. Versions stables du moment : Chrome 159, Firefox 162, Safari 27.3 ([caniuse](https://caniuse.com/meta-theme-color)).
- [Local] : mesures faites pour cette note, avec Playwright, dans Chromium 161 (version de développement) et Firefox 162.0.1. Serveur local, réponses retardées exprès, un à trois passages. WebKit n'a pas pu être lancé sur cette machine.

## 1. À retenir pour Brume

1. **Safari 27.3 (14 décembre 2026) peut assombrir une page dont on a forcé le thème clair.** Il faut `color-scheme: only light`, pas `light` : voir la section 5.
2. **`brume.js` gagne à passer avant `brume.css`.** Après, il attend toute la feuille de style. L'affichage, lui, arrive au même moment.
3. **Une CSP en balise `<meta>` ralentit Chrome** : elle arrête son préchargement. L'envoyer en en-tête.
4. **`theme-color` ne colore plus Safari 26 et suivants** dans un onglet ordinaire.
5. **`text-scale` ne sert à rien tant que Brume compose en `px`**, et `viewport-fit=cover` gênerait sans `env(safe-area-inset-*)`, absent de `brume.css`.

## 2. Ce que le standard autorise

- **Éléments permis** [N] ([HTML]) : `title`, `base`, `meta`, `link`, `style`, `script`, `noscript`, `template`. Un seul `title`, obligatoire ; un seul `base` au plus.
- **`noscript` dans le `<head>`** [N] : seulement `link`, `style` et `meta`. Un autre élément, comme `<img>`, ferme le `<head>` : les balises suivantes tombent dans le `<body>` ([capo.js](https://capo.rviscomi.dev/user/validation/)).
- **`meta`** [N] : un seul attribut parmi `name`, `http-equiv`, `charset`, `itemprop`. `media` n'a d'effet que sur `theme-color`.

### Noms du standard (`meta name`)

| Nom | Règle [N] | Verdict |
|---|---|---|
| `application-name` | Nom de l'application web ; interdit si la page n'en est pas une ; un par langue | Selon le cas |
| `author` | Texte libre | Facultatif : aucun effet décrit dans un navigateur |
| `description` | Un seul par page | Voir la note sur le référencement |
| `generator` | Interdit sur une page écrite à la main | Inutile |
| `keywords` | Le standard dit lui-même que beaucoup de moteurs l'ignorent | Inutile |
| `referrer` | Politique de provenance par défaut | Plutôt en en-tête (section 9) |
| `theme-color` | Couleur CSS ; `media` unique par balise | Selon le cas (section 5) |
| `color-scheme` | Une seule balise ; même valeur que la propriété CSS | **À mettre** |

Hors de cette liste mais pris en charge : `viewport` ([CSS Viewport](https://drafts.csswg.org/css-viewport/)) et `text-scale` (Chrome 146 et suivants seulement, [BCD]).

### `http-equiv`

Le standard avertit que ces directives n'ont presque aucun rapport avec les en-têtes de même nom [N] ([HTML]).

| Valeur | Conforme [N] | Verdict |
|---|---|---|
| `content-type` | Oui | Remplacé par `<meta charset>` ; jamais les deux |
| `content-security-policy` | Oui | Plutôt en en-tête (section 9) |
| `refresh` | Oui | À éviter : échec WCAG 2.2.1 si le délai n'est ni nul ni supérieur à 20 h ([F41](https://www.w3.org/WAI/WCAG22/Techniques/failures/F41), 16 novembre 2026). Un délai de 0 est admis pour rediriger ([F40](https://www.w3.org/WAI/WCAG22/Techniques/failures/F40)), mais une redirection HTTP vaut mieux |
| `default-style` | Oui | Inutile : seul Firefox garde les feuilles de style au choix ([BCD]) |
| `x-ua-compatible` | Oui, avec `IE=edge` | Obsolète : « User agents are required to ignore this pragma » |
| `content-language` | **Non** | À retirer : utiliser `lang` |
| `set-cookie` | **Non** | À retirer : sans effet |

## 3. `<html>`, `charset`, `viewport`

- **`lang`** : exigé par [WCAG 3.1.1](https://www.w3.org/WAI/WCAG22/Understanding/language-of-page.html), niveau A [N]. Les lecteurs d'écran en tirent la prononciation. L'en-tête `Content-Language` décrit le public visé, il ne remplace pas `lang` ([W3C](https://www.w3.org/International/questions/qa-html-language-declarations)).
- **`dir="rtl"`** : sur `<html>` pour une langue écrite de droite à gauche, et jamais en CSS [A] ([W3C](https://www.w3.org/International/questions/qa-html-dir)). Rien à mettre sinon.
- **`charset`** [N] ([HTML]) : la seule valeur permise est `utf-8` ; la balise tient en entier dans les 1 024 premiers octets.
- **En-tête ou balise** ([W3C](https://www.w3.org/International/questions/qa-html-encoding-declarations)) : `Content-Type: text/html; charset=utf-8` l'emporte sur la balise, et seule la marque d'ordre des octets l'emporte sur lui. Mettre les deux : la balise sert quand la page est enregistrée.

### `viewport`

Valeur à retenir : `width=device-width, initial-scale=1`.

- **`initial-scale=1`** : MDN le dit « usually unnecessary » ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport), 23 septembre 2026). Il empêche le navigateur de réduire une page dont un contenu déborde. WebKit l'écrit encore dans ses exemples ([Safari 27.3](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/)). Le garder ne coûte rien.
- **`user-scalable=no` ou `maximum-scale` sous 2** : échec de la règle [ACT b4f0c3](https://www.w3.org/WAI/standards-guidelines/act/rules/b4f0c3/), liée à WCAG 1.4.4 (texte agrandi à 200 %). iOS les ignore par défaut depuis iOS 10, mais pas tous les navigateurs. À interdire.
- **`viewport-fit=cover`** : la page passe sous l'encoche. À réserver à une page qui utilise `env(safe-area-inset-*)`.
- **`interactive-widget`** : `resizes-visual` (défaut), `resizes-content` ou `overlays-content`. Règle l'effet du clavier à l'écran. Pris en charge par Chrome et Firefox sur Android, et par Safari depuis 27.3 ([caniuse](https://caniuse.com/mdn-html_elements_meta_name_viewport_interactive-widget), [notes de Safari 27.3](https://developer.apple.com/documentation/safari-release-notes/safari-27_3-release-notes)). `resizes-content` sert à un écran avec une barre fixe en bas, comme une messagerie.
- **`text-scale`** : `<meta name="text-scale" content="scale">` fait suivre à `1rem` la taille de texte du système. Chrome 146 et suivants, expérimental ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/text-scale)). Il demande des tailles en `rem` et coupe les aides du navigateur. Les tailles relevées dans `brume.css` sont en `px` : **ne pas l'ajouter aujourd'hui**.

## 4. `<title>`

- **WCAG 2.4.2**, niveau A [N] : le titre décrit le sujet ou le but de la page ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html), 9 mars 2026).
- **Ordre** [A] : le plus précis d'abord, le nom du site ensuite ([WAI](https://www.w3.org/WAI/tips/writing/)). Dans une suite d'étapes, donner l'étape. La technique [G88](https://www.w3.org/WAI/WCAG22/Techniques/general/G88) montre aussi un exemple dans l'ordre inverse : l'ordre n'est donc pas une exigence.
- **Contenu changé sans recharger** : le titre doit changer aussi (page de WCAG 2.4.2 ci-dessus). Cela vaut pour une page dont htmx remplace le contenu principal.
- **Formulaire en erreur** [A] : `<title>3 Errors – Billing Address</title>` ([WAI](https://www.w3.org/WAI/tutorials/forms/notifications/)) ou « Error: » en tête ([GOV.UK](https://design-system.service.gov.uk/components/error-summary/)). Un lecteur d'écran lit le titre en premier.

## 5. Thème : `color-scheme` et `theme-color`

### `color-scheme`

- **Pourquoi la balise en plus du CSS** [N] : elle permet de peindre le fond de la page tout de suite, « rather than waiting for all CSS in the page to load » ([HTML]). La spécification CSS conseille même la balise de préférence à la propriété pour toute la page ([CSS Color Adjustment](https://drafts.csswg.org/css-color-adjust-1/)).
- **Prise en charge** [BCD] : Chrome 81, Firefox 96, Safari 12.1. Partout.
- **Thème forcé** : dès que le CSS est là, `color-scheme` sur `:root` l'emporte sur la balise. [M] [Local] : appareil sombre, balise `light dark`, `data-theme="light"` posé par un script du `<head>` : fond blanc et valeurs claires de `light-dark()` au premier affichage, dans les deux navigateurs.
- **Limite** : avant l'arrivée du CSS, la balise suit l'appareil, pas le choix forcé. Le script peut aussi écrire `document.documentElement.style.colorScheme`, ce que la CSP permet. Gain réel non mesuré.
- **`prefers-color-scheme` ne suit pas `data-theme`** [M] [Local] : la requête reste `dark` sur un appareil sombre. Une image choisie par `<source media>` garde donc le thème de l'appareil.

### Safari 27.3 : « Adaptive Dark Mode »

- Quand la personne l'active, Safari assombrit les pages claires qui ne déclarent pas de thème sombre ([WebKit](https://webkit.org/blog/18541/introducing-adaptive-dark-mode/), 3 novembre 2026).
- `color-scheme: light dark`, en balise ou en CSS, suffit à l'éviter. WebKit demande de ne pas l'ajouter plus tard par script.
- Pour rester clair : `light only` ou `only light` (même sens). **`light` seul n'empêche rien** : la page est assombrie [M] ([essai d'un tiers sur Safari 27.4](https://azukiazusa.dev/en/blog/safari-adaptive-dark-mode)).
- **Conséquence** : `brume.css` écrit `:root[data-theme="light"] { color-scheme: light }`. Une personne qui choisit « Clair » risque une page sombre. Correction à proposer à part : `color-scheme: only light`. `only` : Chrome 98, Firefox 96, Safari 13 [BCD].
- À suivre : le retrait du mot `only` est proposé au CSSWG depuis avril 2026 ([n° 13855](https://github.com/w3c/csswg-drafts/issues/13855), cité par la même source, non lu).

### `theme-color`

```html
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#ffffff">
<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#111111">
```

| Navigateur [BCD] | Effet |
|---|---|
| Chrome sur Android | Oui, depuis 92 (avant, pas sur un appareil réglé en sombre) |
| Chrome sur ordinateur | Application installée seulement |
| Safari 15 à 18 | Oui |
| Safari 26 et suivants | Application installée seulement |
| Firefox | Non |

- Safari 26 prend la couleur du fond de `<body>` ou d'un élément fixe proche du bord, d'après des signalements ([WebKit 301756](https://bugs.webkit.org/show_bug.cgi?id=301756), [302272](https://bugs.webkit.org/show_bug.cgi?id=302272)). Apple ne l'a pas écrit dans ses notes de version ; MDN l'a retenu en mai 2026 après des essais ([BCD 28503](https://github.com/mdn/browser-compat-data/pull/28503)).
- `media` est lu par le code actuel de WebKit et de Chromium. Il suit l'appareil, pas `data-theme` : un thème forcé demande que le script change la balise.

## 6. Ordre des éléments

### Ce qui compte vraiment

1. **`charset` dans les 1 024 premiers octets, avant `title`** [N] pour les octets, [A] pour l'ordre.
2. **`base`, s'il existe, avant toute adresse** [N].
3. **Un script bloquant avant les feuilles de style.** Placé après, il attend qu'elles soient chargées [N] ([HTML, scripts](https://html.spec.whatwg.org/multipage/scripting.html)).
4. **Pas de CSP en `<meta>`** : voir plus bas.
5. **Aucun élément interdit** : il ferme le `<head>`.

[M] [Local], feuille de style retardée de 600 ms, script immédiat :

| Ordre | Script exécuté | Premier affichage |
|---|---|---|
| Script, puis CSS | Chromium 10 ms, Firefox 109 ms | 628 ms, 698 ms (premier passage de Firefox, plus lent) |
| CSS, puis script | Chromium 609 ms, Firefox 620 ms | 616 ms, 638 ms |

Les deux fichiers sont demandés en même temps dans tous les cas : l'analyseur anticipé (« preload scanner ») lit la suite du HTML pendant l'attente ([web.dev](https://web.dev/articles/preload-scanner)). L'ordre avance donc le script, pas l'affichage.

### L'ordre de capo.js [A]

[Règles](https://capo.rviscomi.dev/user/rules/) : directives et `charset`, `viewport`, `color-scheme`, `referrer`, `base` → `title` → `preconnect` et préchargements prioritaires → scripts `async` → scripts bloquants → feuilles de style → `preload` ordinaires → scripts `defer` → `prefetch` et spéculation → tout le reste (description, icônes, partage).

- **Preuves** : [étude d'Unhead](https://unhead.unjs.io/learn/research/capo-performance-research) (2026, éditeur d'un outil qui trie le `<head>`), 120 chargements [M]. Page de 8 à 15 balises : quelques dizaines de millisecondes au plus, dans le bruit. Page de 36 balises en 3G lente : 212 ms (17 %) entre le meilleur et le pire ordre.
- **Conclusion** : sur une page Brume, avec une feuille et un script, l'ordre fin ne se verra pas.

### CSP en `<meta>` et préchargement

- Le code de Chromium arrête l'analyseur anticipé dès qu'il voit une CSP en `<meta>` ([source](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/html/parser/html_preload_scanner.cc)). L'option qui lève cette limite est encore « experimental ».
- [M] [Local], script et feuille retardés de 600 ms : premier affichage à 612–620 ms sans la balise, **1 216–1 224 ms avec**, qu'elle soit avant ou après le script. Firefox : aucun effet.

## 7. Indications de chargement

| Outil | Chrome | Firefox | Safari | Verdict pour Brume |
|---|---|---|---|---|
| `preload` | 50 | 85 | 11.1 | Une police, pas plus |
| `preconnect` | 46 | 39 | 11.1 | Inutile : tout vient de la même origine |
| `dns-prefetch` | 46 | 127 | 5, iOS 26 | Inutile, même raison |
| `prefetch` | 8 | 2 | Désactivé par défaut | Inutile : préférer la spéculation |
| `modulepreload` | 66 | 115 | 17 | Selon le cas : modules avec dépendances |
| `fetchpriority` | 101 | 132 | 17.2 | Sur l'image principale, pas dans le `<head>` |
| `blocking="render"` | 105 | 162 | 18.2 | Inutile : feuille et script classiques bloquent déjà [N] |
| `rel="expect"` | 124 | 162 | 18.2 | Rare : transitions entre pages |
| `103 Early Hints`, `preload` | 103 | 123 | **Non** | Si le serveur met du temps à répondre |
| `103`, `preconnect` | 103 | 120 | 17 | Inutile ici |
| Spéculation, `prefetch` | 110 | En test | **27.3** | Selon le cas |
| Spéculation, `prerender` | 105 | Non | Non | Selon le cas, avec prudence |
| `@view-transition` | 126 | 162 | 18.2 | En CSS, aucune balise |
| Dictionnaires de compression | 130 | 161 | Non | Affaire de serveur ; hors sujet |

Versions : [BCD], et [BCD pour HTTP](https://github.com/mdn/browser-compat-data/tree/main/http). `blocking="render"` et les transitions entre pages sont « Newly available » depuis le 8 décembre 2026 ([web-features](https://web-platform-dx.github.io/web-features-explorer/features/blocking-render/)).

### Précharger une police

La ligne est dans le modèle de la section 12.

- **`crossorigin` est obligatoire, même sur la même origine** ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/preload)). [M] [Local] : sans lui, la police est demandée deux fois dans les deux navigateurs quand elle n'est pas en cache.
- **Ce que cela change** [M] [Local] : la police est demandée avec le CSS au lieu de l'être après lui (6 ms au lieu de 610 ms). Le premier affichage ne bouge pas, car Brume utilise `font-display: swap` : c'est le changement de police qui arrive plus tôt.
- **Quand c'est nuisible** : `preload` ignore `unicode-range` ([web.dev](https://web.dev/articles/font-best-practices), 2022), donc chaque fichier listé est chargé même s'il ne sert pas. Sur une page à 38 polices préchargées, les retirer a gagné plus de 2 s [M] ([DebugBear](https://debugbear.com/blog/preload-web-fonts)).
- **Pour Brume** : `geist-latin.woff2` seul (30 Ko). Ni l'italique, ni `latin-ext`, ni JetBrains Mono. L'adresse doit être exactement celle que le CSS demande.

### Spéculation et CSP stricte

- **En-tête, la bonne voie ici** : `Speculation-Rules: "/static/speculation.json"`, guillemets compris, fichier servi en `application/speculationrules+json` ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Speculation-Rules)). La CSP ne s'applique pas à cet en-tête [N] ([HTML](https://html.spec.whatwg.org/multipage/speculative-loading.html)). Chrome 121, Safari 27.3.
- **En ligne** : `<script type="speculationrules">` demande `'inline-speculation-rules'`, une empreinte ou un nonce dans `script-src`. Mot reconnu par Chrome 110 et Safari 27.3 [BCD].
- [M] [Local], Chromium, CSP de Brume : l'en-tête marche tel quel ; le script en ligne est bloqué ; il marche avec le mot-clé.
- **Danger** [N] : une règle générale peut charger un lien comme `/logout`. Lister les adresses sûres. MDN donne la forme : `{ "where": { "and": [{ "href_matches": "/*" }, { "not": { "href_matches": "/logout" } }] } }` ([MDN](https://developer.mozilla.org/en-US/docs/Web/API/Speculation_Rules_API)). Firefox, en test, ne connaît pas encore `where`.

## 8. Scripts

- **Sans attribut** : bloque l'analyse et l'affichage. **`defer`** : charge en parallèle, s'exécute après l'analyse, dans l'ordre. **`async`** : s'exécute dès l'arrivée, sans ordre. **`type="module"`** : comme `defer`, sans l'écrire.
- **`brume.js`** : bloquant, à dessein. Il pèse 125 Ko non compressés pour un besoin de quelques lignes avant l'affichage. Séparer ce début du reste, chargé en `defer`, est une piste ; elle n'a pas été mesurée.
- **`charts.js` et les scripts de l'application** : `defer`.
- **`integrity`** : utile pour un fichier venu d'une autre origine, avec `crossorigin` obligatoire ([MDN](https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity)). Peu d'intérêt pour un fichier servi par l'application [A].
- **`importmap`** : toujours en ligne, `src` est interdit ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap)). `script-src 'self'` le bloque [M] [Local] : il faut une empreinte ou un nonce. Sinon, importer par des adresses complètes ou relatives.
- **`type="text/javascript"`, `type="text/css"`, `charset` sur un script** : à omettre [N] ([HTML, obsolete](https://html.spec.whatwg.org/multipage/obsolete.html)).

## 9. En-têtes HTTP plutôt que balises

| En-tête | Valeur conseillée | En balise ? |
|---|---|---|
| `Content-Type` | `text/html; charset=utf-8` | Les deux |
| `Content-Security-Policy` | Celle de [csp.md](../../csp.md), plus `frame-ancestors 'none'` | Possible, mais incomplet |
| `Referrer-Policy` | `strict-origin-when-cross-origin` (déjà le défaut) ou `same-origin` | `meta name="referrer"` marche |
| `X-Content-Type-Options` | `nosniff` | Non |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains`, à monter par paliers | Non |
| `Permissions-Policy` | `geolocation=(), camera=(), microphone=()` | Non ; Chrome seulement [BCD] |
| `Cross-Origin-Opener-Policy` | `same-origin` ; `same-origin-allow-popups` avec une connexion par fenêtre | Non |
| `X-Frame-Options` | `DENY`, en secours de `frame-ancestors` | Non : sans effet ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Frame-Options)) |

Valeurs [A] : [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html), sauf `same-origin` pour la provenance.

- **Ce que la CSP en `<meta>` ne sait pas faire** [N] : `frame-ancestors`, `sandbox`, `report-uri`, le mode `Report-Only`. Elle ne couvre pas non plus ce qui la précède, ni l'en-tête `Link` ([CSP 3](https://www.w3.org/TR/CSP3/)).
- **`X-XSS-Protection`, `Expect-CT`, `Public-Key-Pins`** : à ne plus envoyer (OWASP).

## 10. `<base>` et relations de liens

- **`<base>`** : à éviter. Un lien `#titre` part vers l'adresse de base au lieu de rester dans la page ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/base)). Injecté, il détourne toutes les adresses relatives.
- **`base-uri 'none'`** : à garder dans la CSP. `default-src` ne le remplace pas ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/base-uri)).

| `rel` | Statut | Verdict |
|---|---|---|
| `alternate` + `application/atom+xml` | [N] Découverte des flux | Utile si la page a un flux |
| `search` (OpenSearch) | [N] ; Chrome l'enregistre inactif, à activer à la main ([MDN](https://developer.mozilla.org/en-US/docs/Web/XML/Guides/OpenSearch)) | Selon le cas : application où l'on cherche souvent |
| `me` | Hors HTML, lu par des services et non par les navigateurs ([MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/me)) | Site personnel ou profil à vérifier |
| `license` | [N] | Sur un lien visible plutôt que dans le `<head>` [A] |
| `help`, `privacy-policy`, `terms-of-service` | [N], sans effet décrit dans un navigateur | Sur les liens visibles du pied de page [A] |
| `next`, `prev` | [N] ; Google ne s'en sert plus ([Google](https://developers.google.com/search/docs/specialty/ecommerce/pagination-and-incremental-page-loading)) | Inutile dans le `<head>` |
| `prerender` | Hors standard, obsolète [BCD] | À retirer : règles de spéculation |

## 11. À retirer des vieux modèles

| Balise | Raison |
|---|---|
| `X-UA-Compatible` | Ignorée par obligation [N]. Internet Explorer 11 n'est plus maintenu depuis le 15 juin 2022 ([Microsoft](https://learn.microsoft.com/en-us/lifecycle/faq/internet-explorer-microsoft-edge)) |
| `HandheldFriendly`, `MobileOptimized` | Vieux BlackBerry et Windows Mobile ([WHATWG Wiki](https://wiki.whatwg.org/wiki/MetaExtensions)). Chromium les lit encore, comme un `viewport` ([source](https://github.com/chromium/chromium/blob/main/third_party/blink/renderer/core/html/html_meta_element.cc)) : le vrai `viewport` suffit |
| `http-equiv` `Cache-Control`, `Pragma`, `Expires` | Absents de la liste du standard [N]. Envoyer l'en-tête `Cache-Control` ; `Pragma` est obsolète ([RFC 9111](https://www.rfc-editor.org/rfc/rfc9111)) |
| `msapplication-*` | Sites épinglés d'Internet Explorer et de Windows 8 ([Microsoft](https://learn.microsoft.com/en-us/previous-versions/windows/internet-explorer/ie-developer/platform-apis/dn255024(v=vs.85))) |
| `revisit-after` | « nothing more than a good luck charm » (WHATWG Wiki) |
| `copyright` | Hors standard ; `rel="copyright"` est un synonyme interdit de `license` [N]. L'écrire dans la page |
| `rating` | Seulement pour un contenu réservé aux adultes (WHATWG Wiki) |
| `keywords`, `generator`, `content-language`, `set-cookie` | Voir la section 2 |

**`format-detection` : à garder selon le cas.** Safari sur iOS transforme encore en lien ce qui ressemble à un numéro de téléphone. Dans le [code actuel de WebKit](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/dom/Document.cpp), cette balise ne lit que `telephone=no` : `date=no`, `address=no` et `email=no`, souvent copiés, n'y sont pas traités. Utile pour des pages pleines de références chiffrées.

## 12. Modèle proposé

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>Profile | Harbor</title>
  <script src="/static/brume/brume.js"></script>
  <link rel="stylesheet" href="/static/brume/brume.css">
  <link rel="preload" href="/static/brume/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
  <script src="/static/app.js" defer></script>
  <!-- then description, icons, manifest, sharing -->
</head>
```

L'ordre du script et de la feuille est l'inverse de celui des pages actuelles. Dans le `<head>`, `brume.js` ne trouve encore aucun élément du `<body>`, et son seul `getComputedStyle` est dans une fonction : rien n'y dépend du CSS au chargement, d'après une recherche dans le fichier. À confirmer par les tests.

## Contradictions entre sources

- **Règles de spéculation en ligne** : la [page de Chrome](https://developer.chrome.com/docs/web-platform/prerender-pages) (13 novembre 2026) dit que `'inline-speculation-rules'` ne vaut pas pour le HTML initial. MDN ne pose pas cette limite, et l'essai local dans Chromium 161 donne raison à MDN.
- **Préchargement HSTS** : OWASP conseille `preload` ; le [site de la liste](https://hstspreload.org/) écrit « HSTS preloading is not recommended ».
- **`theme-color` dans Safari 26 et suivants, sur iOS** : MDN dit « applications installées seulement », caniuse dit « non pris en charge ».
- **`initial-scale=1`** : inutile en général selon MDN, présent dans les exemples de WebKit.

## Non trouvé / non vérifié

- L'éclair blanc avant l'arrivée du CSS : décrit par le standard, non observé. Les captures d'écran échouent tant que la feuille bloque l'affichage.
- Safari : aucune mesure. L'effet d'une CSP en `<meta>` y est inconnu.
- « Adaptive Dark Mode » avec la balise `light dark` et `color-scheme: light` en CSS à la fois : aucune source ne traite ce cas, qui est celui de Brume.
- La cause exacte de l'abandon de `theme-color` par Apple : aucune note officielle.
- L'effet de `format-detection` sur un iPhone récent : lu dans le code, pas essayé.
- L'usage réel d'OpenSearch dans Firefox et Safari aujourd'hui : MDN les cite, sans date.
- Le gain d'une police préchargée sur une vraie connexion lente avec Brume : à mesurer.
