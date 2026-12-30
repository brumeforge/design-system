# Aperçus de liens : réseaux sociaux et messageries

> Relevé du 30 décembre 2026, dans les documentations officielles et le code source des services quand il est public. Date de la source entre parenthèses ; « sans date » quand la page n'en donne pas.

Niveau de preuve : **[O]** documentation officielle, **[C]** lu dans le code source du service, **[T]** observé ou rapporté par un tiers, **[D]** déduit ici, non essayé.

## Le jeu de balises qui suffit

```html
<title>Factures en retard – Exemple</title>
<meta name="description" content="Une ou deux phrases propres à la page.">

<meta property="og:title" content="Factures en retard">
<meta property="og:description" content="Une ou deux phrases propres à la page.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://example.com/factures/retard">
<meta property="og:site_name" content="Exemple">
<meta property="og:image" content="https://example.com/partage/factures.v2.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Ce que montre l'image.">
<meta name="twitter:card" content="summary_large_image">
```

- **Au strict minimum** : `og:title`, `og:description`, `og:url`, `og:image` (avec largeur et hauteur) et `twitter:card`. Les quatre premières sont exigées par [LinkedIn](https://www.linkedin.com/help/linkedin/answer/a521928) [O] et figurent dans l'exemple de [WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/) [O].
- **Selon la page** : `og:locale` (`fr_FR`) ; pour un article, `og:type` à `article` et `article:published_time` (ISO 8601), lus par Signal, Mastodon [C] et [Pinterest](https://developers.pinterest.com/docs/web-features/article-rich-pins/) [O].

## Open Graph

Source, sauf mention : [ogp.me](https://ogp.me/) [O] (sans date).

- **Obligatoires** : `og:title`, `og:type`, `og:image`, `og:url`. Facebook prend `website` si `og:type` manque ([source](https://developers.facebook.com/docs/sharing/webmasters/), sans date) [O].
- **Facultatives, « généralement recommandées »** : `og:description`, `og:site_name`, `og:locale` (`langue_TERRITOIRE`, `en_US` par défaut), `og:locale:alternate` (répétable), `og:video`, `og:audio`, `og:determiner`.
- **Image** : `og:image:alt` est attendu dès qu'il y a une `og:image`. `og:image:secure_url` ne sert que si `og:image` est en `http` : inutile avec une adresse `https` [D].
- **Ordre** : les propriétés `og:image:*` suivent l'`og:image` qu'elles décrivent. En cas de conflit, la première balise l'emporte.
- **Titre sans le nom du site** : demandé par [Apple](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages), [Facebook](https://developers.facebook.com/docs/sharing/webmasters/) et WhatsApp [O]. Le nom va dans `og:site_name`.
- **Plusieurs images** : permis par le protocole, mais l'effet varie. Discord en fait une galerie de 4 au plus ([source](https://docs.discord.com/developers/link-previews/overview)) [O], Pinterest en accepte 6 [O]. **Une seule image** est le choix prévisible.
- **Attribut `prefix`** : présent dans l'exemple d'ogp.me. X écrit qu'il n'est pas nécessaire ([archive](https://web.archive.org/web/20260101000233/https://developer.x.com/en/docs/x-for-websites/cards/guides/getting-started), janvier 2026) [O]. Aucun code lu ici ne le regarde [C].

### `property` ou `name`

| Service | `property="og:…"` | `name="og:…"` | Preuve |
|---|---|---|---|
| Signal (Android, ordinateur) | oui | **non** | [C] [Android](https://github.com/signalapp/Signal-Android/blob/main/app/src/main/java/org/thoughtcrime/securesms/linkpreview/LinkPreviewUtil.java), [ordinateur](https://github.com/signalapp/Signal-Desktop/blob/main/ts/linkPreviews/linkPreviewFetch.dom.ts) |
| Mastodon | oui | oui | [C] [extracteur](https://github.com/mastodon/mastodon/blob/main/app/lib/link_details_extractor.rb) |
| Discord | oui | oui, prioritaire | [O] |
| X | oui, en repli | oui | [O] archive |

- **Règle** : `property` pour `og:*` et `article:*`, `name` pour `twitter:*`, `description`, `theme-color` et `fediverse:creator`.
- **Guillemets** : Signal pour Android cherche les balises avec une expression régulière qui exige des guillemets doubles. Un outil qui réduit le HTML en `property=og:title` supprimerait donc l'aperçu [D].

## X (Twitter)

- **Documentation retirée** : les pages des cartes répondent 404 sur `docs.x.com`, et les anciennes adresses mènent à l'accueil (essayé le 30 décembre 2026). Dernière version lue : [archive du 16 janvier 2026](https://web.archive.org/web/20260116124848/https://developer.x.com/en/docs/x-for-websites/cards/overview/markup).

| Balise | Repli [O, archive] | À écrire ? |
|---|---|---|
| `twitter:card` | si elle manque et que `og:type`, `og:title` et `og:description` existent, une carte `summary` **peut** s'afficher | **oui**, seule façon d'avoir la grande image |
| `twitter:title` (70 caractères) | `og:title` | non |
| `twitter:description` (200) | `og:description` | non |
| `twitter:image` | `og:image` | non |
| `twitter:image:alt` (420) | `og:image:alt` | non |
| `twitter:site`, `twitter:creator` | aucun | seulement si un compte X existe |
| `twitter:label1` / `data1` | aucun, absente du tableau de X | voir Slack |

- **`twitter:card` sert ailleurs** : Discord choisit la grande image avec elle [O], Slack aussi (2015) [T].
- **Affichage actuel** : grande image avec le titre posé en bas à gauche, « From domaine » dessous, description le plus souvent absente ([source](https://twittercard.com/guides/what-are-x-cards/), 11 novembre 2026) [T].
- **Validateur** : l'aperçu a été retiré en août 2022, l'outil restant pour le débogage ([source](https://gihyo.jp/article/2022/08/twitter-card-validator-preview-removal), 9 août 2022) [T]. [L'adresse](https://cards-dev.x.com/validator) renvoie à la connexion. Le remplaçant est la fenêtre de rédaction de X.
- **Cache** : 7 jours [O, archive]. Pour forcer : ajouter un paramètre à l'adresse [T].

## L'image

**Recommandation : 1200 × 630 px, PNG ou JPEG, moins de 600 Ko, fond opaque, sujet au centre, adresse `https` absolue.** 600 Ko est la plus basse des limites officielles relevées. Le fond opaque est un choix prudent : aucune source officielle ne parle de transparence ni de thème sombre [D].

| Service | Taille | Poids max. | Formats | Source |
|---|---|---|---|---|
| Facebook | 1200 × 630 conseillé, 600 × 315 pour la grande image, 200 × 200 minimum, 1,91:1 | 8 Mo | `og:image:type` : JPEG, GIF, PNG | [O] [images](https://developers.facebook.com/docs/sharing/webmasters/images/), sans date |
| WhatsApp | 300 px de large au moins, 4:1 au plus | **600 Ko** | non dit | [O] [doc](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/), 21 mai 2026 |
| LinkedIn | 1200 × 627 minimum, 1,91:1 ; moins de 401 px : vignette | 5 Mo | JPG, PNG, GIF (liste des publicités) | [O] [aide](https://www.linkedin.com/help/linkedin/answer/a521928), « il y a 3 ans » |
| X | 2:1, de 300 × 157 à 4096 × 4096 | 5 Mo | JPG, PNG, WebP, GIF ; **SVG refusé** | [O] [archive](https://web.archive.org/web/20260112050218/https://developer.x.com/en/docs/x-for-websites/cards/overview/summary-card-with-large-image), janvier 2026 |
| Messages (Apple) | 900 px de large au moins ; sous 150 px, ignorée ou icône | 10 Mo pour toutes les ressources | non dit | [O] [TN3156](https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages), 30 avril 2024 |
| Discord | non dit | 50 Mo par page, 10 s en tout | PNG, GIF, JPEG, WebP, AVIF | [O] [doc](https://docs.discord.com/developers/link-previews/overview), sans date |
| Mastodon | non dit | 8 Mo | JPEG, PNG, GIF, WebP | [C] [modèle](https://github.com/mastodon/mastodon/blob/main/app/models/preview_card.rb) |
| Signal | non dit | 1 Mo (ordinateur), 2 Mo (Android) | ordinateur : GIF, ICO, JPEG, PNG, WebP | [C] |
| Google Discover | plus de 300 000 px, 16:9 conseillé | non dit | non dit | [O] [doc](https://developers.google.com/search/docs/appearance/google-discover), 1er décembre 2026 |

- **WebP et AVIF** : WebP passe partout, AVIF échoue sur Bluesky, Discord, iMessage, LinkedIn, Mastodon, Slack et X ([essai](https://joost.blog/use-avif-webp-share-images/) de décembre 2024, page revue le 2 mai 2026) [T]. Discord accepte AVIF depuis, d'après sa documentation.
- **SVG** : refusé par X [O], absent des listes de Discord, Mastodon et Signal.
- **Recadrage** : X attend du 2:1 ; une image de 1200 × 630 y perdrait 15 px en haut et en bas. Les vignettes carrées garderaient les 630 px du centre. Garder l'essentiel dans ce carré [D].
- **Texte dans l'image** : Apple le déconseille (tailles variables, illisible pour VoiceOver) [O], Google aussi, ainsi que les logos génériques ([source](https://developers.google.com/search/docs/appearance/google-images), 2 mars 2026) [O]. Sur X, le titre le recouvrirait en bas à gauche.
- **Largeur et hauteur** : sans elles, Facebook peut ne pas montrer l'image au premier partage, car il doit d'abord la télécharger [O]. Discord la télécharge pour la mesurer [O].
- **Changer d'image, c'est changer d'adresse** : Facebook garde l'image selon son URL [O]. D'où un numéro de version dans le nom.

## Les robots

Aucun service documenté n'exécute de JavaScript : dit par Apple et Discord [O]. Signal et Mastodon n'analysent que le HTML reçu [C]. **Les balises doivent être dans le HTML du serveur, au début du `<head>`.**

| Service | User-Agent | Part de la page lue | `robots.txt` | Cache |
|---|---|---|---|---|
| Facebook, Instagram, Messenger | `facebookexternalhit/1.1` [O] | premier Mo [O] ; 512 Ko demandés en 2024 [T] | respecté, sauf contrôles de sécurité [O] | 24 h [O] |
| WhatsApp | `WhatsApp/2.x.x.x A` (`I`, `N`) [O] | `<head>` dans les **300 premiers Ko** [O] | non dit | non dit |
| Signal | **`WhatsApp/2`** [C] | 1000 Kio (ordinateur) ; Android renonce au-delà de 2 Mo [C] | non lu | aucun (Android) [C] |
| Messages (Apple) | non trouvé | 1 Mo [O] | non dit | non trouvé |
| X | `Twitterbot/1.0` [O, archive] | 1 Mo [T] | respecté, page et image [O, archive] | 7 jours |
| Slack | `Slackbot-LinkExpanding 1.0` [O] | « le moins possible » (`Range`) [O] ; **32 Ko** observés en 2024 [T] | **ignoré** [O] | 30 min [O] |
| Discord | `Mozilla/5.0 (compatible; Discordbot/2.0; …)` [O] | 50 Mo, 5 redirections, 10 s [O] | non dit | 30 min [O] |
| Mastodon | `Mastodon/<version> (…) Bot` [C] | 1 Mo [C] | non trouvé | 2 semaines [C] |
| Google Messages | `GoogleMessages` [O] | non dit | en général ignoré [O] | non dit |

Sources : [Meta](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/), [Slack](https://api.slack.com/robots), [Discord](https://docs.discord.com/developers/link-previews/component-embeds), [Google](https://developers.google.com/crawling/docs/crawlers-fetchers/google-user-triggered-fetchers) (27 novembre 2026), [service de Mastodon](https://github.com/mastodon/mastodon/blob/main/app/services/fetch_link_card_service.rb), [observation des tailles](https://blog.daveallie.com/slack-link-unfurling/) (4 août 2024).

- **Chaque instance Mastodon** lit la page pour son compte. Bluesky, lui, enregistre l'aperçu dans le message ([source](https://bsky.network/docs/about-bluesky-content/posts/)) [O].
- **Bloquer `WhatsApp` bloque aussi Signal**, qui se présente sous ce nom [C].

### Outils de contrôle et de rafraîchissement

| Service | Outil | État au 30 décembre 2026 |
|---|---|---|
| Facebook | [Sharing Debugger](https://developers.facebook.com/tools/debug/) | répond ; contenu non essayé |
| LinkedIn | [Post Inspector](https://www.linkedin.com/post-inspector/) | répond ; n'agit que sur les nouveaux messages ([aide](https://www.linkedin.com/help/linkedin/answer/a6233775)) [O] |
| Discord | [Embed Debugger](https://discord.com/developers/embeds) | répond ; dit quelles balises sont lues [O] |
| Slack | [Unfurl Debugger](https://api.slack.com/tools/unfurl-debugger) | renvoie à la connexion ; cité par l'[aide](https://slack.com/help/articles/204399343-Share-links-and-set-preview-preferences) [O] |
| Telegram | [@WebpageBot](https://t.me/WebpageBot) | existe ; aucune documentation trouvée |
| X | aucun | aperçu retiré en 2022 |
| WhatsApp | aucun | écrire le lien sans l'envoyer, attendre 10 s [O] |
| Pinterest | aucun trouvé | l'ancienne adresse renvoie à la documentation |

## Particularités par service

- **Discord, `theme-color`** : colore l'aperçu. `#RRGGBB` ou `#RRGGBBAA` **seulement**, et **la dernière balise l'emporte** [O]. Avec deux `theme-color` (clair puis sombre), c'est donc la sombre qui sort ; une valeur en `oklch()` est ignorée [D].
- **Discord, limites** : titre 70 octets, description 350 octets ; un `og:site_name` de plus de 256 caractères ou une adresse de plus de 2 048 supprime l'aperçu [O].
- **Mastodon, `fediverse:creator`** ([source](https://docs.joinmastodon.org/user/profile/), 15 avril 2026) [O] : `<meta name="fediverse:creator" content="@nom@instance.example">`. L'auteur doit aussi autoriser le domaine dans son profil. Utile à un blog, pas à une application.
- **Mastodon, `rel="me"`** (même source) [O] : `<link rel="me" href="https://instance.example/@nom">` dans le `<head>` suffit à vérifier un lien du profil. Page en `https`, 1 Mo au plus, sans JavaScript.
- **Mastodon lit d'abord le JSON-LD** (`NewsArticle`, `WebPage`) : `headline` et `description` y passent avant `og:*` [C].
- **Bluesky** : `og:title`, `og:description`, `og:image` dans son exemple officiel [O]. Sans elles, son service prend `<title>` et laisse le reste vide (essayé sur example.com).
- **Slack, `twitter:label1` / `twitter:data1`** (et `2`) : deux lignes de plus sous l'aperçu. Décrit par un article de Slack de 2015 ([copie de l'auteur](https://a.wholelottanothing.org/everything-you-ever-wanted-to-know-about-unfurling-but-were-afraid-to-ask-or-how-to-make-your/)), encore vu en [février 2025](https://v5.chriskrycho.com/notes/the-twitter-label-and-twitter-data-meta-tags/) [T] ; absent de la [documentation actuelle](https://docs.slack.dev/messaging/unfurling-links-in-messages/).
- **oEmbed** : `<link rel="alternate" type="application/json+oembed" href="…">` ([source](https://oembed.com/)). Lu par Discord (JSON seul) [O], Slack [O], Mastodon [C] et [WordPress](https://developer.wordpress.org/reference/classes/wp_oembed/discover/) [O]. Utile à un lecteur vidéo ou audio, pas à une page ordinaire.
- **Teams** : fait des aperçus de tout lien, et une carte riche à partir de JSON-LD schema.org ([source](https://learn.microsoft.com/en-us/microsoftteams/platform/messaging-extensions/how-to/link-unfurling), 19 novembre 2026) [O]. Balises `og:*` lues, tailles et robot : non documentés sur cette page.
- **Pinterest** : refuser les épingles enrichies, `<meta name="pinterest-rich-pin" content="false">` ([source](https://developers.pinterest.com/docs/web-features/rich-pins-overview/)) ; refuser l'enregistrement, `<meta name="pinterest" content="nopin">` ([source](https://help.pinterest.com/en/business/article/prevent-saves-to-pinterest-from-your-site)) [O].

## `og:*` ou `<title>` et `description` ?

| Service | Titre sans `og:title` | Description sans `og:description` | Image sans `og:image` |
|---|---|---|---|
| Facebook | deviné [O] | devinée [O] | devinée [O] |
| Messages (Apple) | titre de la page [O] | non dit | `apple-touch-icon` ou favicon [O] |
| Signal, ordinateur | `<title>` | `meta description` | `apple-touch-icon`, puis `icon` [C] |
| Signal, Android | `<title>` | **rien** | favicon [C] |
| Mastodon | `<title>` | `meta description` | rien [C] |
| Discord | `<title>` et `description`, **ensemble seulement** et si aucun titre ni description `og:*` ou `twitter:*` | idem | rien [O] |
| Slack | non dit | `meta description` (2015) [T] | non dit |

- **Écrire les deux.** Avec `og:title` seul, Discord n'affiche aucune description, même si `meta description` existe [O]. La répétition est voulue.
- **Google** cite `og:title` parmi les sources du titre de ses résultats ([source](https://developers.google.com/search/docs/appearance/title-link), 10 décembre 2025) [O] : `og:title` et `<title>` ne doivent pas se contredire.

## `og:url` et `canonical`

- **Même valeur** : l'adresse absolue, sans session, ni identifiant, ni compteur [O, Facebook et WhatsApp].
- **Facebook suit `og:url`** et prend les balises de la page d'arrivée. Depuis le 3 février 2020, un autre domaine est refusé sans autorisation ([source](https://developers.facebook.com/docs/sharing/webmasters/getting-started/versioned-link)) [O].
- **Erreur type** : `og:url` fixé à l'accueil dans le gabarit commun. Toutes les pages partagées montrent alors l'accueil [D].
- **Mastodon** prend `canonical` d'abord, puis `og:url`, et seulement sur le même hôte [C].

## Confidentialité

- **Page derrière une connexion** : le robot n'a pas de session, il voit la page de connexion. Apple demande que la réponse porte les balises de **la page demandée**, sans rien révéler de sensible, pour éviter « Se connecter » comme titre partout [O]. Pour une application interne : un titre et une description génériques, identiques partout ; un titre précis (client, montant) fuiterait, et confirmerait que la page existe [D].
- **Qui lit la page** : l'appareil de l'expéditeur pour iMessage, Signal et WhatsApp ; un serveur du service pour Discord, Slack, LinkedIn et X ([étude](https://mysk.blog/2020/10/25/link-previews/), 25 octobre 2020) [T]. L'adresse entière, jeton compris, part donc chez un tiers.
- **Liens à usage unique** : Discord et WhatsApp lisent la page par un `GET` [O]. Côté courrier, l'analyse des liens consomme les liens de connexion ([Supabase](https://supabase.com/docs/guides/auth/auth-email-templates), qui cite Safe Links) [O]. Règle : le `GET` affiche un bouton, le `POST` consomme le jeton ; ou envoyer un code à saisir.
- **Refuser un aperçu** : aucune balise commune trouvée. `robots.txt` agit sur Facebook et X, pas sur Slack, qui demande de le contacter [O]. Sans `og:*`, l'aperçu se rabat sur `<title>`. Le seul moyen sûr est de ne rien mettre de sensible dans la réponse anonyme [D].

## Erreurs courantes

| Erreur | Conséquence |
|---|---|
| Balises ajoutées en JavaScript | aucun aperçu |
| CSS volumineux en ligne avant les balises | hors des 32 Ko lus par Slack [T] |
| Image relative | **ignorée par Signal pour Android** ([code](https://github.com/signalapp/Signal-Android/blob/main/app/src/main/java/org/thoughtcrime/securesms/util/LinkUtil.kt)) [C] ; Signal sur ordinateur et Mastodon la résolvent [C] ; Discord exige un `/` au début [O] |
| Image en `http` | ignorée par Signal pour Android [C] ; une page en `http` n'y a aucun aperçu ([source](https://signal.org/blog/i-link-therefore-i-am/), 2019) [O] |
| Image ou page bloquée par `robots.txt` | pas d'image ou pas de carte sur X [O, archive] |
| Image derrière une connexion | cause citée par LinkedIn [O] |
| Largeur et hauteur absentes | premier partage sans image sur Facebook [O] |
| Logo SVG en `og:image` | refusé par X [O] |
| Même adresse après un changement d'image | ancienne image en cache [O] |
| `og:image` répétée | galerie sur Discord [O] |

## Contradictions entre sources

- **AVIF sur Discord** : accepté par la documentation, en échec à l'essai de décembre 2024.
- **SVG sur WhatsApp** : l'exemple officiel de Meta donne une `og:image` en `.svg`, alors qu'aucune autre source ne conseille ce format.
- **WebP sur Facebook** : absent de la liste officielle, accepté à l'essai.
- **Poids sur WhatsApp** : 600 Ko pour Meta, 300 Ko pour plusieurs forums et vendeurs (non ouverts). Le chiffre de 300 Ko officiel concerne la position du `<head>`, pas l'image.
- **oEmbed** : prioritaire sur `og:*` pour Slack (2015) et Mastodon [C] ; complète seulement `og:*` pour Discord, sauf le nom du site [O].
- **Texte dans l'image** : déconseillé par Apple et Google, conseillé par des [guides](https://postboost.co/learn/x-link-preview-not-showing) (25 novembre 2026), X n'affichant plus la description.

## Non trouvé / non vérifié

- **Aucun aperçu réel essayé** dans les messageries et réseaux, sauf le service de Bluesky. L'affichage de X vient de tiers.
- **Pages de Meta** (hors WhatsApp) : lues par un outil qui les résume, sans date affichée.
- **Telegram** : aucune documentation des balises, des tailles ni du cache.
- **Teams** : robot, balises lues et tailles. `SkypeUriPreview` n'est attribué qu'à Skype, par un [annuaire tiers](https://knownagents.com/agents/skypeuripreview).
- **LinkedIn** : `LinkedInBot`, respect de `robots.txt` et cache de 7 jours ne viennent que de tiers, non ouverts.
- **iMessage** : User-Agent et durée du cache. **Threads** : lecture de `fediverse:creator`.
- **Fond sombre, transparence, zone sûre** : aucune consigne officielle.
- **`name="og:…"`** sur Facebook, LinkedIn, WhatsApp, Slack et iMessage.
