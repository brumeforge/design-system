# Le `<head>` d'une page : synthèse

> Recherche du 30 décembre 2026, menée en cinq notes. Le résultat pour les lecteurs est la page [Head tags](../../head.md). Ce document dit ce qui a été retenu, pourquoi, et ce qui reste ouvert.

| Note | Contenu |
|---|---|
| [moteurs-de-recherche.md](moteurs-de-recherche.md) | Ce que Google et Bing lisent, `canonical`, `robots`, données structurées, IA |
| [partage.md](partage.md) | Open Graph, X, image, robots des messageries, confidentialité |
| [icones-et-manifeste.md](icones-et-manifeste.md) | Fichiers d'icônes, choix des navigateurs, manifeste, installation |
| [standard-et-chargement.md](standard-et-chargement.md) | Le standard HTML, l'ordre, le préchargement, les en-têtes HTTP |
| [pratiques-relevees.md](pratiques-relevees.md) | 21 pages lues, statistiques, autres documentations, outils |

## Ce qui a été retenu

| Choix | Raison |
|---|---|
| Un exemple complet en premier, puis un tableau par type de page | Aucune documentation lue n'a ce tableau, et les grands sites se trompent là : `canonical` sur une page 404, connexion sans titre propre |
| Un ICO à côté du SVG, avec `sizes="48x48"` | Google ne cite pas le SVG parmi ses formats. Sans taille unique, Chrome prend l'ICO à la place du SVG |
| `og:title` et `og:description` répétés | Discord n'affiche pas de description s'il ne trouve que `og:title` |
| Une seule balise `twitter:` | X se rabat sur `og:*` pour tout le reste |
| Image de moins de 600 Ko | La plus basse des limites officielles, celle de WhatsApp |
| `color-scheme` en balise | Le navigateur connaît le fond avant l'arrivée du CSS |
| La CSP en en-tête | En balise, elle arrête le préchargement de Chrome et ne connaît pas `frame-ancestors` |
| `html-validate` plutôt que le validateur du W3C | Le service en ligne est arrêté depuis l'intrusion de décembre 2026, sans date de retour |

## Relu à la source

Relus une seconde fois, hors des notes : les formats d'icône, l'élément invalide qui ferme le `<head>`, le `canonical` absolu, l'absence de limite du titre, `noarchive` et la fin des résultats FAQ (Google), les balises de Bing pour l'IA, l'ouverture des sites en application (WebKit), l'arrêt du validateur (W3C).

Prouvé par `tests/head.spec.js` : les exemples de la page, JSON-LD compris, ne déclenchent aucun refus sous la politique de [csp.md](../../csp.md).

## Écarté

- **`brume.js` avant `brume.css`.** Le script s'exécute plus tôt, mais le premier affichage ne bouge pas : pas de quoi changer toutes les pages des applications.
- **`noai`** : dans aucune norme, documentée par aucun moteur. **`llms.txt`** : ne concerne pas le `<head>`, et Google dit l'ignorer.
- **`color_scheme_dark` dans le manifeste** : encore un brouillon, absent de Chrome.
- **Règles de spéculation, `103 Early Hints`** : réglages de serveur, sans gain mesuré avec Brume.

## Reste ouvert

- **Safari 27.3 et le thème clair forcé.** Avec « Adaptive Dark Mode », `color-scheme: light` ne suffirait pas à garder une page claire ; `brume.css` l'écrit pour `data-theme="light"`. À essayer sur un vrai Safari, puis corriger en `only light` si le défaut se confirme.
- **Les gabarits de `templates/`** n'ont pas encore ce `<head>` complet.
- **Le site de la documentation** n'a ni image de partage ni icône ICO.
- **Aucun aperçu réel** n'a été essayé dans les messageries.
