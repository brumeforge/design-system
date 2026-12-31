# Technique

État au 28 décembre 2026.

## Principes

- **La dépendance va dans un seul sens** : des applications vers le design system. Ce dépôt ne nomme aucune application et ne contient rien qui soit propre à l'une d'elles.
- **Des fichiers à copier.** Aucun paquet et aucune compilation : toute application web peut s'en servir, quel que soit son langage.
- **htmx 4 et Alpine.js.** L'application envoie du HTML, le JavaScript l'améliore.
- **Django** est le premier cas servi, sans être une condition.

## Fonctionnement

### Ce qu'une application copie

Un seul dossier, `brume/`, tenu prêt dans ce dépôt :

| Fichier | Rôle |
|---|---|
| `brume.css` | Couleurs, base et composants |
| `brume.js` | Thème et comportements des [composants](components/README.md) |
| `charts.js` | Les graphiques, dessinés à partir des tableaux de la page. À charger seulement là où il y en a. |
| `brume.min.css`, `brume.min.js`, `charts.min.js` | Les mêmes, minifiés : ce que les applications chargent. Écrits par une version, jamais dans une branche. |
| `icons.svg` | Les icônes Tabler retenues, dans un seul fichier |
| `drawings.svg` | Les dessins des pages d'erreur, aux couleurs du thème |
| `mist.svg`, `sky/` | La brume au pied du menu de gauche, et le ciel d'un site, chargés par `brume.css` |
| `fonts/` | Geist et JetBrains Mono |
| `licenses/` | Licences des polices et des icônes |
| `check.py` | [Vérifie le HTML](check-html.md) d'une application, d'après la feuille de style et les fiches livrées à côté |
| `vendor/` (à venir) | htmx et Alpine.js, dans la version testée avec Brume |
| `AGENTS.md`, `docs/` | Guide pour les agents, et la fiche de chaque composant en Markdown. Écrits par `npm run build`, jamais à la main. |
| `VERSION`, `SHA256SUMS` | Version, et empreinte de chaque fichier. Mises à jour par une version, jamais dans une branche. |

Les [mails](templates/emails.md) sont à part, dans `mails/` : une application ne copie que le dossier de son nuage, et met ses textes dans les modèles.

Le dossier `brume/` **ne se modifie jamais dans une application**. Pour mettre à jour, on le remplace en entier par celui du tag d'une version. L'intégration continue de l'application lance `sha256sum -c SHA256SUMS` et signale toute retouche.

### Le HTML est le contrat

- Un composant est un extrait de HTML documenté, avec ses classes. Chaque application l'écrit dans son propre système de gabarits. Des exemples Django sont fournis, à recopier eux aussi.
- Les classes ont des noms simples (`btn`, `btn-primary`, `field`, `badge`).
- Tout le CSS est dans des couches `@layer brume.*`. Celui de l'application passe donc toujours devant, sans `!important`.
- L'accent est la couleur du logo de l'application, choisie par `data-accent` sur `<html>`. Il reste réglable avec quelques variables, sans toucher au dossier.

### Règles pour le JavaScript

- **Tout marche sans lui**, sauf ce qui l'exige par nature, comme les clés d'accès.
- **Rien dans les pages** : ni script, ni style, ni `hx-on`, ni `js:`. Un composant Alpine un peu complexe est déclaré dans un fichier.
- Alpine.js est pris dans sa version stricte, `@alpinejs/csp`.
- Une erreur de saisie (422) remplace le formulaire. Une panne (5xx) affiche un message sans effacer la page.

### Pour les agents IA

- Un `AGENTS.md` court : comment intégrer Brume, et où trouver chaque règle.
- Une fiche par composant : HTML à copier, règles numérotées, états, clavier, moyen de vérifier.
- Des écrans modèles qui s'ouvrent dans un navigateur : connexion, liste, fiche, suppression. Ils servent aussi de tests.

### Contrôles à chaque modification

Accessibilité avec axe, en clair et en sombre, clavier, largeur de 320 px et fonctionnement sans JavaScript.

## Vérifié

Essai dans Chrome, avec une politique de sécurité (CSP) stricte : `script-src 'self'; style-src 'self'`, le reste interdit par défaut.

| Point | Résultat |
|---|---|
| htmx 4.0.2 : chargement d'un fragment, réponse 422 | Fonctionne |
| Styles d'attente fournis par htmx | Appliqués |
| Alpine.js strict 3.17.6 : `open = !open`, `x-show`, fragment ajouté par htmx | Fonctionne |
| `hx-on` | **Bloqué**, comme prévu |
| Icônes tirées de `icons.svg` | Affichées |
| Police locale | **Bloquée** sans `font-src 'self'`, chargée avec |

Poids compressé : htmx 13 Ko, Alpine.js 24 Ko, Geist (alphabet latin) 30 Ko, soit 67 Ko avant le CSS.

## À savoir

- npm propose encore htmx 2.0.11 par défaut ; la 4.0.2 y porte l'étiquette `next`. La version copiée est donc à fixer nous-mêmes.
- Une application à politique de sécurité stricte doit autoriser `font-src 'self'`, sinon Geist est bloquée.
- Restent à essayer : les lecteurs d'écran, puis htmx et Alpine.js dans Firefox et Safari.

## Ordre proposé

1. Le socle : couleurs, police, icônes, thème. **Fait**, voir [l'écran d'exemple](../examples/foundation.html).
2. Les composants de la page de connexion : bouton, champ, message, fenêtre.
3. La navigation et les tableaux.
4. Le guide pour les agents et les écrans modèles.
5. L'essai dans une première application.

## Sources

[Changements de htmx 4](https://four.htmx.org/docs/whats-new-in-htmx-4), [htmx et la CSP](https://four.htmx.org/extensions/hx-csp), [version stricte d'Alpine.js](https://alpinejs.dev/advanced/csp), [pratiques UX](recherche/pratiques-ux.md).
