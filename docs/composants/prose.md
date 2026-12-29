# Long texte

Mettre en forme un texte venu de Markdown ou d'un éditeur, avec une seule classe sur le bloc qui le contient.

<!-- Autres noms : markdown article -->

- **À employer** pour un article, une aide, des notes de version, un commentaire.
- **Prendre plutôt** les éléments de [texte](text.md) pour l'interface. Un bouton, un tableau de données ou un message se placent avant ou après le bloc, pas dedans.

## Exemple

```html demo
<article class="prose">
  <h2>Avant de commencer</h2>
  <p>Une restauration remplace les fichiers actuels par ceux d’une date passée. Les réglages ne changent pas : seuls les <em>fichiers</em> reviennent en arrière.</p>
  <ul>
    <li>Prévenez les personnes concernées.</li>
    <li>Pour un seul fichier effacé, regardez d’abord dans la corbeille. Elle le garde :
      <ul>
        <li>30 jours dans Photos ;</li>
        <li>90 jours dans Documents.</li>
      </ul>
    </li>
  </ul>
  <h2>En ligne de commande</h2>
  <ol>
    <li>Copiez la sauvegarde dans <code>/srv/restauration</code>. Les options sont dans <a href="https://rsync.samba.org/">le manuel de rsync</a>.</li>
    <li>Vérifiez la liste affichée, puis retirez <code>--dry-run</code> :
      <pre tabindex="0"><code>rsync --archive --checksum --dry-run /srv/sauvegardes/2026-12-27/photos/ /srv/restauration/photos/</code></pre>
    </li>
  </ol>
  <blockquote><p>Ce qui a été créé dans la journée n’est pas encore dans la sauvegarde.</p></blockquote>
</article>
```

## Commentaire

`prose-small` garde la taille de l'interface, 14 px.

```html demo
<div class="prose prose-small">
  <p>Restauration de <strong>Photos</strong> faite ce soir. Reste à faire :</p>
  <ul>
    <li><input type="checkbox" checked disabled aria-label="Fait"> rouvrir l’application</li>
    <li><input type="checkbox" disabled aria-label="À faire"> prévenir le groupe Famille</li>
  </ul>
</div>
```

## Tableau, image, définitions

```html demo
<div class="prose">
  <table tabindex="0">
    <thead><tr><th>Sauvegarde</th><th>Gardée</th><th>Copie hors du site</th><th align="right">Taille</th></tr></thead>
    <tbody>
      <tr><td>Chaque nuit</td><td>7 jours</td><td>Non</td><td align="right">1,2 Go</td></tr>
      <tr><td>Chaque mois</td><td>6 mois</td><td>Oui, dans un autre pays</td><td align="right">91,8 Go</td></tr>
    </tbody>
  </table>
  <figure>
    <img src="../../logos/stratus.svg" width="96" height="96" alt="Trois rangées de nuages blancs, basses et régulières, au-dessus de collines">
    <figcaption>Le stratus, un nuage bas et régulier</figcaption>
  </figure>
  <dl>
    <dt><code>--checksum</code></dt>
    <dd>Compare le contenu des fichiers, pas seulement leur date.</dd>
    <dt><code>--dry-run</code></dt>
    <dd>Affiche la liste des copies sans toucher au disque.</dd>
  </dl>
</div>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `prose` | Obligatoire, sur le bloc qui contient le texte. 16 px, 640 px de large au plus. |
| `prose-small` | S'ajoute à `prose`. 14 px, pour un commentaire ou une note dans un écran. |
| `tabindex="0"` | Sur chaque `<pre>` et chaque `<table>`, à ajouter en convertissant le texte : trop larges, ils défilent, et le clavier doit les atteindre. |
| `align` | Sur `<th>` et `<td>`, l'alignement venu de Markdown. Un attribut `style` serait refusé par une politique de sécurité stricte. |
| `aria-label` | Sur la case d'une liste de tâches, à ajouter en convertissant le texte. |

Les éléments ne portent aucune classe : titres, paragraphes, listes, citations, codes, tableaux, images, définitions et filets ont tous leur dessin. La source d'une citation va dans un `<figure>`, avec `<figcaption>` après `<blockquote>`.

Pour qu'une image s'ouvre en grand, employer le composant [image](image.md), qui a sa place dans ce bloc.

Un lien déjà visité devient violet.

## Règles

| Règle | | Vérification |
|---|---|---|
| **PRO-01** | Le texte d'une personne est nettoyé par le serveur avant l'affichage : ni script, ni style, ni classe. | relecture |
| **PRO-02** | Aucun composant de l'interface dans le bloc : les marges du texte s'y appliqueraient. | relecture |
| **PRO-03** | Les titres du texte commencent sous celui de la page. Si elle a déjà un `<h1>`, le convertisseur les descend d'un niveau. | relecture |
| **PRO-04** | Une image a un `alt`, ainsi que `width` et `height` pour que le texte ne saute pas au chargement. | axe, relecture |

## Clavier et lecteurs d'écran

Tab atteint les liens, puis chaque bloc de code et chaque tableau, que les flèches font défiler. Le bord droit s'estompe tant qu'il reste quelque chose à voir. Dans un navigateur qui ne connaît pas cet effet, le bloc défile de la même façon.
