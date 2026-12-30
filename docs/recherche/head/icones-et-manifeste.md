# Le `<head>` : icônes, manifeste et installation

> Relevé du 30 décembre 2026, dans les standards, les documentations d'Apple, Google, Microsoft et Mozilla, et le code source des navigateurs (branches principales du jour). Mentions : **[O]** officiel, **[C]** lu dans le code source, **[M]** mesuré ici, **[T]** observé par un tiers. Versions stables du moment : Chrome 159, Firefox 162, Safari 27.3.

Mesures [M] : Chrome 159 et Firefox 162 sans fenêtre, sous Linux, avec un serveur local qui note les fichiers demandés. Aucune mesure sur Safari, iOS, Android ou Windows.

## 1. À retenir

1. **Google Search ne cite pas le SVG** parmi les formats de favicon acceptés : BMP, GIF, ICO, PNG, JPEG, PPM, TIFF ([Google](https://developers.google.com/search/docs/appearance/favicon-in-search), 27 octobre 2026) [O]. Un site public qui ne déclare que son SVG n'a rien de conforme à montrer.
2. **Safari lit les favicons SVG depuis la version 26.0** (septembre 2025), mais sans suivre le thème sombre.
3. **L'ICO doit porter une taille unique** (`sizes="48x48"` ou `"32x32"`). Sans `sizes`, avec `any` ou avec la liste complète, Chrome prend l'ICO à la place du SVG [M].
4. **`apple-touch-icon` reste utile** : il passe avant les icônes du manifeste, et c'est un PNG opaque.
5. **Le manifeste a maintenant une clé pour le thème sombre**, `color_scheme_dark`. Elle est dans le standard, pas encore dans Chrome.
6. **Aucun service worker n'est requis** pour installer, ni dans Chrome ni dans Safari.

## 2. Les balises proposées

Application interne :

```html
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/static/logo.svg" type="image/svg+xml" sizes="any">
<link rel="apple-touch-icon" href="/static/apple-touch-icon.png">
<!-- Seulement si l'on veut l'installer -->
<link rel="manifest" href="/static/app.webmanifest">
```

Site public ou blog : les trois premières lignes, sans manifeste.

| Fichier | Contenu | Pour qui |
|---|---|---|
| `/favicon.ico` | 16, 32 et 48 px | Google, Safari avant 26, outils qui demandent cette adresse sans lire la page |
| `logo.svg` | Le logo | Chrome, Edge, Firefox, Safari 26+ |
| `apple-touch-icon.png` | 180 × 180, opaque, coins droits | Écran d'accueil iOS et iPadOS |
| `icon-192.png`, `icon-512.png` | Le logo, coins transparents permis | Manifeste |
| `icon-maskable-512.png` | Plein cadre, opaque | Manifeste, `purpose: maskable` (Android) |

- `sizes` ne doit pas annoncer une taille absente du fichier, mais rien n'oblige à les annoncer toutes ([HTML](https://html.spec.whatwg.org/multipage/links.html#rel-icon)) [O]. `48x48` sur un ICO à trois tailles est donc valide.
- `type` n'est pas obligatoire, mais permet d'écarter un format sans le télécharger. Le serveur doit envoyer le SVG en `image/svg+xml` ([caniuse](https://caniuse.com/link-icon-svg)).

## 3. Quel fichier le navigateur choisit

Le standard : selon `type`, `media` et `sizes` ; à égalité, **la dernière déclarée** ; un format illisible fait passer à la suivante ([HTML](https://html.spec.whatwg.org/multipage/links.html#rel-icon)) [O].

| Déclaration | Chrome 159 [M] | Firefox 162 [M] |
|---|---|---|
| ICO sans `sizes`, puis SVG | télécharge les deux, garde l'**ICO** | SVG |
| SVG, puis ICO sans `sizes` | ICO | SVG |
| ICO `sizes="any"`, puis SVG | les deux, garde l'**ICO** | SVG |
| ICO `sizes="16x16 32x32 48x48"`, puis SVG | les deux, garde l'**ICO** | SVG |
| ICO `sizes="32x32"`, puis SVG (ou l'inverse) | **SVG** seul | SVG |
| ICO `sizes="48x48"`, puis SVG `any` | **SVG** seul, aux densités 1, 1,5, 2 et 3 | SVG, d'après le code [C] |
| Rien | `/favicon.ico` | `/favicon.ico` |

- **Chrome** : une icône sans taille ou `any` reçoit la note maximale, comme une taille exacte. D'où l'astuce ([favicon_handler.cc](https://github.com/chromium/chromium/blob/main/components/favicon/core/favicon_handler.cc)) [C]. Le conseil ancien `sizes="any"` sur l'ICO est périmé : [Evil Martians](https://evilmartians.com/chronicles/how-to-favicon-in-six-files-that-fit-most-needs) (janvier 2026) l'a remplacé par `32x32`.
- **Firefox** : le SVG d'abord, puis la taille idéale, puis l'ICO ; le dernier déclaré gagne ([FaviconLoader](https://github.com/mozilla-firefox/firefox/blob/main/browser/modules/FaviconLoader.sys.mjs)) [C].
- **Safari** : WebKit trie les icônes par taille déclarée, en ne lisant que le premier mot de `sizes` ; `any` compte pour zéro ([LinkIconCollector.cpp](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/LinkIconCollector.cpp)) [C]. Safari, dont le code est fermé, fait le choix final. Un rapport de mai 2026 dit qu'il **préfère l'ICO** au PNG et au SVG, et y prend la plus grande image ([bug 315573](https://bugs.webkit.org/show_bug.cgi?id=315573)) [T]. Même dessin dans les deux fichiers : sans conséquence.
- **`/favicon.ico` reste demandé** en l'absence de `<link rel="icon">` : prévu par le standard [O], mesuré dans Chrome et Firefox [M], lu dans WebKit [C].

## 4. SVG et thème sombre

| Moyen | Chrome 159 | Firefox 162 | Safari 27 |
|---|---|---|---|
| `@media (prefers-color-scheme: dark)` dans le SVG | Oui [M] | Oui [T] | **Non**, toujours la version claire ([bug 309949](https://bugs.webkit.org/show_bug.cgi?id=309949), ouvert) |
| `media` sur `<link rel="icon">` | Oui [M] | **Non** : la dernière déclarée, quel que soit le thème [M] ([bug 1603885](https://bugzilla.mozilla.org/show_bug.cgi?id=1603885), ouvert depuis 2019) | Non vérifié |

- L'icône suit le thème **du système ou du navigateur**, jamais celui forcé dans l'application.
- Le plus sûr : un dessin lisible sur les deux fonds. Les logos de Brume, posés sur leur vignette de couleur, n'ont pas besoin de variante.

## 5. Icône de l'écran d'accueil (Apple)

- **180 × 180** : 60 points × 3. L'exemple d'Apple le montre, mais la page est archivée ([Apple](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html)) [O]. Aucune page maintenue d'Apple ne donne cette taille ([RealFaviconGenerator](https://realfavicongenerator.net/blog/apple-touch-icon-is-180x180-pixels-but-is-that-still-true), 2026) [T].
- **Priorité** : les icônes du manifeste ne servent que sans `apple-touch-icon`, et seulement avec `purpose` absent ou `any` ([données de MDN](https://github.com/mdn/browser-compat-data/blob/main/manifests/webapp/icons.json)). iOS ignore `maskable` et `monochrome` ([firt.dev](https://firt.dev/notes/pwa-ios/), 13 octobre 2026) [T].
- **SVG** : accepté par iOS 26 dans le manifeste, téléchargé mais **pas utilisé** pour l'écran d'accueil s'il vient de `apple-touch-icon` ou de `rel="icon"` ([firt.dev](https://firt.dev/notes/pwa-ios/)) [T].
- **Fond** : iOS arrondit lui-même les coins. La transparence devenait noire sous iOS 15.4 ([firt.dev](https://firt.dev/ios-15.4b), 2022) [T] : fournir un carré opaque.
- **Icônes sombres, teintées, transparentes** (iOS 18 et 26) : aucun moyen documenté pour un site. Les questions posées sur le [forum d'Apple](https://developer.apple.com/forums/thread/787919) n'ont pas de réponse officielle connue.

### Ce qui a changé avec les versions 26 et 27

- **iOS et iPadOS 26** : tout site ajouté à l'écran d'accueil s'ouvre en application web, avec ou sans manifeste. La personne peut décocher « Ouvrir comme app web ». « Il n'y a plus aucune condition d'installation dans Safari » ([WebKit](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/), septembre 2025) [O].
- **macOS** : même règle depuis Safari 17, avec « Ajouter au Dock » [O, même source].
- **Conséquence** : une application interne sera ouverte sans barre d'adresse ni bouton Retour. Chaque page doit donc offrir son propre chemin de retour.
- **Safari 27.0 à 27.3** : les notes de version ne citent aucune nouveauté sur les icônes ou l'installation, hors une correction de flou en haut des applications ([27.3](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/)) [O].

## 6. Manifeste

```json
{
  "id": "/",
  "name": "Example",
  "short_name": "Example",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "theme_color": "#ffffff",
  "background_color": "#ffffff",
  "color_scheme_dark": { "theme_color": "#101418", "background_color": "#101418" },
  "icons": [
    { "src": "/static/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/static/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/static/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

Cet exemple passe le contrôle de Chrome 159 sans erreur, sans service worker ; la clé `color_scheme_dark` n'y provoque pas d'avertissement [M].

| Membre | À savoir |
|---|---|
| `id` | Identité de l'application. Absent, c'est `start_url` : la changer crée alors une autre application. Toujours l'écrire ([MDN](https://developer.mozilla.org/docs/Web/Progressive_web_apps/Manifest/Reference/id)) |
| `start_url` | Même origine que la page. Ne rien y mettre qui identifie la personne ([W3C](https://www.w3.org/TR/appmanifest/)) [O] |
| `scope` | Par défaut, le dossier de `start_url` [O] |
| `display` | `standalone`. Sur iOS, `minimal-ui` devient `browser`, `fullscreen` devient `standalone` [T] |
| `theme_color`, `background_color` | `background_color` est ignoré par iOS [T] |
| `lang`, `dir` | Dans le standard ; ignorés par iOS [T] |
| `screenshots`, `description` | Facultatifs : enrichissent la fenêtre d'installation. De 320 à 3 840 px, rapport de 2,3 au plus, `form_factor` `wide` ou `narrow` ([web.dev](https://web.dev/articles/web-apps/richer-install-ui)) |
| `shortcuts` | Chrome, Edge, Safari sur Mac (17.4) ; ni iOS, ni Firefox |

- **Thème sombre** : `color_scheme_dark` est dans le [brouillon du W3C du 4 décembre 2026](https://www.w3.org/TR/appmanifest/) ; elle remplace `theme_color` et `background_color`, pas les icônes [O]. WebKit l'a ajoutée le 28 mai 2026 ([bug 311727](https://bugs.webkit.org/show_bug.cgi?id=311727)) [O] ; présente dans la branche `safari-7625` [C], donc sans doute dans Safari 27. Absente du code de Chromium ce jour [C]. L'ancien essai `user_preferences` est abandonné.
- **Icône `maskable`** : zone sûre = un cercle centré, de rayon égal à 40 % de la largeur ; pas de transparence ([W3C](https://www.w3.org/TR/appmanifest/#icon-masks)) [O]. Un fichier à part, pas `"any maskable"` : le même dessin aurait trop de marge ailleurs.
- **Nom et type** : `.webmanifest`, `application/manifest+json` ([IANA](https://www.iana.org/assignments/media-types/application/manifest+json)). Tout type JSON est accepté, `.json` aussi [O]. Le fichier `mime.types` de [nginx](https://github.com/nginx/nginx/blob/master/conf/mime.types) ne connaît pas l'extension : l'ajouter.
- **Derrière une connexion** : le manifeste est demandé **sans cookie**, même sur le même domaine. S'il est protégé, écrire `crossorigin="use-credentials"` ([MDN](https://developer.mozilla.org/docs/Web/HTML/Reference/Attributes/crossorigin)) ; confirmé dans Chrome [M]. Plus simple : le servir comme un fichier statique public.
- **Un seul manifeste** : le premier `<link rel="manifest">` compte ([HTML](https://html.spec.whatwg.org/multipage/links.html#link-type-manifest)) [O]. Le mettre sur toutes les pages.

### Installation, navigateur par navigateur

| Navigateur | Conditions |
|---|---|
| Chrome, Edge : proposition d'installer | HTTPS, `name` ou `short_name`, `start_url`, `display`, icônes de 192 et 512 px ([web.dev](https://web.dev/articles/install-criteria), 2024). Le code n'exige qu'**une** icône carrée `any` d'au moins 144 px, ou `sizes="any"` ([installable_evaluator.cc](https://github.com/chromium/chromium/blob/main/components/webapps/browser/installable/installable_evaluator.cc)) [C] |
| Chrome : depuis le menu | N'importe quelle page ([Chrome](https://developer.chrome.com/blog/how_chrome_helps_users_install_the_apps_they_value)) [O] |
| Safari iOS 26+, macOS 14+ | Aucune |
| Firefox Windows | Bouton « Ajouter à la barre des tâches », sans condition écrite ; prend la première icône `any` du manifeste d'au moins 256 px, sinon la plus grande, sinon la favicon ([Mozilla](https://firefox-source-docs.mozilla.org/browser/components/taskbartabs/docs/index.html)) [O, C]. Linux : désactivé ; macOS : absent |

**Service worker** : plus exigé pour installer depuis le menu depuis Chrome 108 (mobile) et 112 (bureau) ([Chrome](https://developer.chrome.com/blog/update-install-criteria)) [O]. Ce billet le disait encore utile pour la proposition automatique ; le code actuel n'en contrôle plus la présence [C].

## 7. Faut-il un manifeste ?

Avis, tiré de ce qui précède :

- **Application utilisée tous les jours** : oui. Nom court, bonne icône, fenêtre propre, adresse de départ fixe.
- **Site public, blog, documentation** : non. Sans manifeste, iOS et Chrome savent déjà installer la page, avec `apple-touch-icon` et `<title>`.
- **Jamais un manifeste de principe** : un nom faux ou une icône floue se voient plus que leur absence.

## 8. Balises voisines : utiles ou non

| Balise | Verdict | Source |
|---|---|---|
| `rel="shortcut icon"` | Accepté « pour des raisons historiques ». Écrire `icon` | [HTML](https://html.spec.whatwg.org/multipage/links.html#rel-icon) [O] |
| `rel="mask-icon"` | Obsolète : WebKit ne le lit plus | [bug 315573](https://bugs.webkit.org/show_bug.cgi?id=315573) [C] ; [doc de 2016](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/pinnedTabs/pinnedTabs.html) |
| `apple-touch-icon-precomposed` | Obsolète depuis iOS 7 | [Chrome](https://developer.chrome.com/docs/lighthouse/pwa/apple-touch-icon) |
| `apple-touch-startup-image` | Fonctionne encore, une image par taille d'écran, et demande `apple-mobile-web-app-capable`. À éviter | [firt.dev](https://firt.dev/notes/pwa-ios/) [T] |
| `msapplication-TileImage`, `browserconfig.xml` | Obsolètes : Internet Explorer et Edge sous Windows 10 | [Microsoft](https://learn.microsoft.com/en-us/previous-versions/windows/internet-explorer/ie-developer/platform-apis/dn255024(v=vs.85)), page archivée ; [RealFaviconGenerator](https://realfavicongenerator.net/blog/windows-metro-and-macbook-touch-bar-icons-discontinued) |
| `apple-mobile-web-app-capable` | Inutile depuis iOS 26, ou avec `display`. Seule, Chrome la dit dépréciée | [WebKit](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/) [O], [code](https://github.com/chromium/chromium/blob/main/components/webapps/renderer/web_page_metadata_agent.cc) [C] |
| `mobile-web-app-capable` | Son équivalent pour Chrome. Inutile avec un manifeste | même code [C] |
| `apple-mobile-web-app-title` | Utile **sans** manifeste, si `<title>` est trop long pour une icône | [Apple](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html), archivé |
| `apple-mobile-web-app-status-bar-style` | À éviter : lue à l'ajout de l'icône seulement, et sujette à des défauts de hauteur sous iOS 26 et 27 | [313800](https://bugs.webkit.org/show_bug.cgi?id=313800), [336512](https://bugs.webkit.org/show_bug.cgi?id=336512) [T] |
| `application-name` | Repli de `name` sans manifeste | [W3C](https://www.w3.org/TR/appmanifest/) [O] |
| `apple-itunes-app` | Seulement avec une application sur l'App Store | [Apple](https://developer.apple.com/documentation/webkit/promoting-apps-with-smart-app-banners) [O] |

## 9. Cache, pages 404 et CSP

- **Cache des favicons** : Chrome recontrôle après 7 jours ([favicon_backend.cc](https://github.com/chromium/chromium/blob/main/components/favicon/core/favicon_backend.cc)), Firefox garde 7 jours au plus [C]. Pour un changement immédiat, changer l'adresse (`logo.svg?v=2`). `/favicon.ico` garde la sienne.
- **Google** demande au contraire une adresse **stable** [O] : ne pas y mettre une empreinte qui change à chaque livraison.
- **Icône d'une application installée** : depuis Chrome 144, une adresse inchangée n'est plus retéléchargée. Changer l'adresse, et la personne doit accepter ; un écart de moins de 10 % passe seul ([Chrome](https://developer.chrome.com/blog/improvements-to-web-app-updates), 21 janvier 2026) [O].
- **Page 404** : elle s'affiche à n'importe quelle adresse. Toujours des chemins depuis la racine (`/static/…`), jamais relatifs. Servir un vrai `/favicon.ico` évite de fabriquer une page 404 à chaque visite.
- **CSP** : la favicon et les icônes du manifeste dépendent de `img-src` ; le manifeste, de `manifest-src`, sinon de `default-src` ([W3C](https://www.w3.org/TR/CSP3/#directive-manifest-src)) [O]. Avec `default-src 'none'`, il faut `img-src 'self'; manifest-src 'self'`. Avec `default-src 'none'` seul, ni Chrome ni Firefox ne demandent l'icône [M].

## 10. Fabriquer les fichiers

Essayé ici avec rsvg-convert 2.63.5 et ImageMagick 7.1.2, sur `cirrus.svg` [M] :

```sh
# Vignette plein cadre : les logos de Brume ont des coins arrondis (rx="14")
sed 's/ rx="14"//' logo.svg > logo-square.svg

rsvg-convert -w 180 -h 180 logo-square.svg -o apple-touch-icon.png
rsvg-convert -w 512 -h 512 logo-square.svg -o icon-maskable-512.png
rsvg-convert -w 192 -h 192 logo.svg -o icon-192.png
rsvg-convert -w 512 -h 512 logo.svg -o icon-512.png

# favicon.ico : 16, 32 et 48 px (15 Ko)
for s in 16 32 48; do rsvg-convert -w $s -h $s logo.svg -o ico-$s.png; done
magick ico-16.png ico-32.png ico-48.png favicon.ico
```

- **Pour altocumulus et cirrocumulus**, partir de la version `-small` pour l'ICO.
- **Ne pas seulement remplir le fond** (`--background-color`) : les coins ronds du dessin restent visibles sur les bandes du bas.
- **Marge du `maskable`** : pour la plupart des logos de Brume, le nuage tient déjà dans la zone sûre. Dépassent : cumulonimbus (4,9 % du dessin, l'éclair et l'enclume), lenticularis (0,8 %), cirrocumulus (0,1 %).
- **Un autre logo, sur fond uni**, se réduit avec `rsvg-convert -w 409 -h 409 --page-width 512 --page-height 512 --left 51 --top 51 --background-color="#0a7f8c" logo.svg -o icon-maskable-512.png`.
- **Inkscape** : `inkscape --export-type=png --export-width=512 --export-filename=icon-512.png logo.svg` ; non essayé, pas installé ici.

## 11. Contradictions entre sources

- **SVG et écran d'accueil** : WebKit écrit que le SVG de la favicon « représente aussi le site » sur l'écran d'accueil ; firt.dev a constaté que non. Le PNG de 180 px évite la question.
- **Fond transparent** : [MDN](https://developer.mozilla.org/docs/Web/Progressive_web_apps/How_to/Define_app_icons) le conseille pour les icônes du manifeste ; il ne convient ni à `maskable`, ni à iOS.
- **Taille prise par iOS** : 180 px selon l'usage ; toujours 120 px sur iPhone selon le bug 315573. Un seul fichier de 180 px convient aux deux.
- **192 et 512 px** exigés par web.dev et MDN, 144 px dans le code de Chromium.
- **Firefox et l'installation** : MDN dit que Firefox n'installe pas à partir d'un manifeste ; Mozilla documente ses « web apps » sous Windows, où le site reste dans une fenêtre de navigateur.

## 12. Non trouvé / non vérifié

- Tout ce qui touche à Safari, iOS, Android et Windows : lu, jamais essayé.
- Version exacte de Safari qui a livré `color_scheme_dark` : déduite de la branche du code, absente des notes de version.
- `media` sur `<link rel="icon">` dans Safari.
- `@media` dans un SVG sous Firefox : d'après des rapports de bugs, pas mesuré.
- Traitement par Google d'un site qui n'a qu'un SVG, et choix de Google entre plusieurs icônes : non documentés.
- Conditions d'installation propres à Edge : aucune page de Microsoft ne les liste clairement ; supposées égales à celles de Chromium.
- Date de fin officielle de `browserconfig.xml` et de `mask-icon` : aucune annonce trouvée.
- Effet des icônes teintées ou transparentes d'iOS 26 sur un PNG opaque.
