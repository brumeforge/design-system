# Brume

Le design system des applications web de Brumeforge : du CSS, un peu de JavaScript, des polices et des icônes. Rien à installer ni à compiler, quel que soit le langage de l'application.

La dépendance va dans un seul sens : une application copie Brume, et ce dépôt ne connaît aucune application.

**État.** Le socle est prêt (couleurs, police, icônes, thème). Les composants arrivent un par un, voir [l'inventaire](docs/composants/README.md).

## Intégrer Brume

1. Copier le dossier `brume/` dans les fichiers statiques de l'application.
2. Le charger dans chaque page :

   ```html
   <link rel="stylesheet" href="/static/brume/brume.css">
   <script src="/static/brume/brume.js"></script>
   ```

   Le script se place dans `<head>`, sans `defer` : un thème forcé s'applique ainsi avant l'affichage.

3. Si l'application a une politique de sécurité (CSP), autoriser `style-src`, `script-src`, `font-src` et `img-src` sur `'self'`. Rien d'autre n'est nécessaire.

**Ne jamais modifier le dossier copié.** Pour mettre à jour, le remplacer en entier. Pour détecter une retouche : `cd brume && sha256sum -c SHA256SUMS`.

## Thème

La page suit le système, même sans JavaScript. Pour laisser le choix :

```html
<fieldset class="segmented" data-theme-switch hidden>
  <legend class="visually-hidden">Thème</legend>
  <label><input type="radio" name="theme" value="auto">Auto</label>
  <label><input type="radio" name="theme" value="light">Clair</label>
  <label><input type="radio" name="theme" value="dark">Sombre</label>
</fieldset>
```

`brume.js` affiche ce réglage, coche la bonne option et retient le choix dans le navigateur. Un réglage apporté plus tard par htmx marche aussi.

Une page peut avoir plusieurs réglages, par exemple dans le menu et dans une page de préférences : ils restent d'accord. Donner alors à chacun son propre `name` : avec le même, le navigateur n'en ferait qu'un seul groupe et ne cocherait qu'une option pour tous.

## Icônes

```html
<svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
```

Une icône seule dans un bouton ne suffit pas : le bouton porte aussi un nom (`aria-label`).

## Adapter

Le CSS de l'application passe toujours devant celui de Brume, sans `!important`. Les applications Brumeforge gardent toutes le bleu de Brume. Si quelqu'un doit pourtant changer l'accent chez lui, il redéfinit ensemble `--accent`, `--on-accent`, `--link` et `--selection`, avec une valeur par thème :

```css
:root {
  --accent: light-dark(#0b6b4f, #137a5b);
  --on-accent: #ffffff;
  --link: light-dark(#0a6148, #6fd6b4);
  --selection: light-dark(#d3f1e6, #0c3a2c);
}
```

Le texte doit garder un contraste d'au moins 4,5:1. Les rôles de chaque couleur sont dans [la direction artistique](docs/direction-artistique.md#couleurs).

## Logos

Un nuage par application, à prendre dans [`logos/`](logos/README.md).

## Travailler sur Brume

```sh
npm ci
npx playwright install
npm test
```

`npm run site` construit la documentation dans `_site/`. Elle est tirée des fichiers Markdown et mise en ligne à chaque changement de `main`.

Pour concevoir, ajouter ou réviser un composant avec Claude Code : `/component <nom>`.

Après toute modification dans `brume/`, lancer `npm run build` : il remet à jour les icônes, les polices et `SHA256SUMS`.

## Licence

[MIT](LICENSE). Les polices et les icônes gardent la leur, dans `brume/licenses/`.
