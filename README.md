# Brume

Le design system des applications web de Brumeforge : du CSS, un peu de JavaScript, des polices et des icônes. Rien à installer ni à compiler, quel que soit le langage de l'application.

La dépendance va dans un seul sens : une application copie Brume, et ce dépôt ne connaît aucune application.

**État.** Le socle est prêt (couleurs, police, icônes, thème). Les composants arrivent un par un, voir [l'inventaire](docs/components/README.md).

## Intégrer Brume

1. Copier le dossier `brume/` de la dernière [version](https://github.com/brumeforge/design-system/tags) dans les fichiers statiques de l'application.
2. Le charger dans chaque page :

   ```html
   <link rel="stylesheet" href="/static/brume/brume.min.css">
   <script src="/static/brume/brume.min.js"></script>
   ```

   Le script se place dans `<head>`, sans `defer` : un thème forcé s'applique ainsi avant l'affichage. Une page qui a des [graphiques](docs/components/chart.md) charge aussi `charts.min.js`. Les mêmes fichiers sans `.min` sont là pour être lus.

3. Si l'application a une politique de sécurité (CSP), autoriser `style-src`, `script-src`, `font-src` et `img-src` sur `'self'`. Ajouter `media-src` pour l'[audio](docs/components/audio.md) et la [vidéo](docs/components/video.md).

**Attention au cache.** L'adresse d'un fichier doit changer avec son contenu, sinon les navigateurs gardent l'ancienne version : voir [la mise en production](docs/production.md).

**Ne jamais modifier le dossier copié.** Pour mettre à jour, le remplacer en entier. Pour détecter une retouche : `cd brume && sha256sum -c SHA256SUMS`. Les empreintes ne sont justes que dans une version : entre deux, celles de `main` ne correspondent pas aux fichiers.

## Thème

La page suit le système, même sans JavaScript. Pour laisser le choix entre Auto, Clair et Sombre, copier le [réglage du thème](docs/components/theme.md). `brume.js` l'affiche, coche la bonne option et retient le choix dans le navigateur.

## Icônes

```html
<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
```

Une icône seule dans un bouton ne suffit pas : le bouton porte aussi un nom (`aria-label`).

## Adapter

La couleur principale d'une application est celle de son logo. Elle se choisit une fois, sur la page :

```html
<html lang="fr" data-accent="cirrus">
```

La valeur est le nom d'un des [douze nuages](logos/README.md). Boutons, liens, sélection et graphiques à une seule série suivent. Sans cet attribut, l'accent est bleu.

Le CSS de l'application passe toujours devant celui de Brume, sans `!important`. Pour une autre couleur, redéfinir ensemble `--accent`, `--on-accent`, `--link` et `--selection`, avec une valeur par thème :

```css
:root {
  --accent: light-dark(#0b6b4f, #137a5b);
  --on-accent: #ffffff;
  --link: light-dark(#0a6148, #6fd6b4);
  --selection: light-dark(#d3f1e6, #0c3a2c);
}
```

Le texte doit garder un contraste d'au moins 4,5:1. Les rôles de chaque couleur sont dans [la direction artistique](docs/direction-artistique.md#couleurs).

## Vérifier le HTML

```sh
python3 static/brume/check.py pages/
```

La commande signale les classes et les icônes que Brume n'a pas, et les écarts avec le contrat des composants et les règles des fiches : voir [la page qui la décrit](docs/check-html.md).

## Logos

Un nuage par application, à prendre dans [`logos/`](logos/README.md).

## Mails

Des mails prêts à reprendre, aux couleurs de chaque nuage, dans `mails/`. Copier le dossier du nuage de l'application, et lui seul : voir [la page des mails](docs/templates/emails.md).

## Travailler sur Brume

```sh
npm ci
npx playwright install
npm test
```

`npm run site` construit la documentation dans `_site/`. Elle est tirée des fichiers Markdown et mise en ligne à chaque changement de `main`.

Pour concevoir, ajouter ou réviser un composant avec Claude Code : `/component <nom>`.

Après avoir changé une fiche, ajouté une icône, changé une couleur ou mis à jour une dépendance, lancer `npm run build` : il remet à jour les fiches livrées avec le kit, les icônes, les polices, les licences et les mails.

`brume/VERSION`, `brume/SHA256SUMS` et les fichiers `.min` ne changent que lors d'une version, jamais dans une branche. Depuis un `main` à jour, `npm run release -- <patch|minor|major>` les met à jour, crée le commit et son tag, puis affiche la commande qui les publie.

## Licence

[MIT](LICENSE). Les polices et les icônes gardent la leur, dans `brume/licenses/`.
