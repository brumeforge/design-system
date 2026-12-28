# Texte

Les titres, le texte courant, les codes et les touches. Tout vient des éléments HTML, sauf le texte secondaire.

- **À employer** partout dans l'interface.
- **Prendre plutôt** un [long texte](prose.md) pour un article, un commentaire ou tout contenu venu de Markdown, une [liste de faits](facts.md) pour des noms et leurs valeurs, un [message](message.md) pour ce qui vient de se passer.

## Titres

```html demo
<h2>Titre de section</h2>
<h3>Titre de bloc</h3>
```

Le titre de la page est un `<h1>` de 24 px. Une section a un `<h2>` de 18 px. Les niveaux suivants ont la taille du texte, 14 px, en gras.

## Texte courant

```html demo
<p>La restauration est <strong>définitive</strong> : seuls les <em>fichiers</em> reviennent en arrière.</p>
<p class="muted">Terminée à 03:14, en 14 minutes</p>
<p><small class="muted">Au moins douze caractères.</small></p>
```

## Codes et touches

```html demo
<p>L’adresse <code>203.0.113.77</code> est bloquée.</p>
<p>Chercher : <kbd>Ctrl</kbd> <kbd>K</kbd></p>
```

Un bloc de code garde ses lignes. Trop longues, elles défilent, et le bord droit s'estompe tant qu'il reste quelque chose à voir.

```html demo
<pre tabindex="0"><code>rsync --archive --checksum --dry-run /srv/sauvegardes/2026-12-27/photos/ /srv/restauration/photos/</code></pre>
```

## Séparation

Un filet sépare deux sujets sans titre. Entre deux façons de faire la même chose, prendre le [séparateur « ou »](separator.md).

```html demo
<p>Dernière sauvegarde cette nuit.</p>
<hr>
<p>Prochaine sauvegarde demain à 03:00.</p>
```

## Contrat

| Élément ou classe | Rôle |
|---|---|
| `<h1>` à `<h6>` | Le niveau suit le plan de la page, jamais la taille voulue. |
| `<strong>` | Un mot important, en graisse 600. |
| `<em>` | Une insistance, en italique. |
| `<small>` | Petit texte, 13 px : l'aide d'un champ, une légende. |
| `muted` | Texte secondaire, en gris. S'ajoute à n'importe quel élément de texte. |
| `<code>` | Code, identifiant, adresse IP. |
| `<kbd>` | Une touche. Un élément par touche, séparés par une espace. |
| `<pre tabindex="0"><code>` | Bloc de code. `tabindex` permet de le faire défiler au clavier. |
| `<hr>` | Filet, avec 16 px de part et d'autre. |

Les autres éléments n'ont aucune marge : l'espace entre eux vient de la mise en page.

## Règles

| Règle | | Vérification |
|---|---|---|
| **TYP-01** | Codes, identifiants et adresses IP sont en chasse fixe, pour ne pas confondre I, l et 1, ni O et 0. | relecture |
| **TYP-02** | Graisse 400 pour lire, 500 pour repérer (nom, bouton, menu actif), 600 pour les titres. Pas de 700. | relecture |
| **TYP-03** | Rien sous 13 px. | test |
| **TYP-04** | Un seul `<h1>` par page, et aucun niveau sauté. | relecture |
| **TYP-05** | Le texte en gris reste utile mais secondaire : une consigne ou une erreur n'est jamais en gris. | relecture |
| **TYP-06** | Les mots sont écrits en minuscules avec leurs accents, jamais tout en capitales. | relecture |
