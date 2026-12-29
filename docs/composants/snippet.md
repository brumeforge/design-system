# Extrait de code

Montrer du code et le copier d'un geste, seul ou sous le résultat qu'il produit.

<!-- Autres noms : pre exemple bloc -->

- **À employer** dans une documentation ou une aide : un exemple et son code, une commande à lancer, un fichier à recopier.
- **Prendre plutôt** un [code dans le texte](text.md#codes-et-touches) pour un mot ou une valeur, un simple `<pre>` dans un [long texte](prose.md) venu de Markdown, des [codes à garder](codes.md) pour un secret affiché une seule fois.

## Exemple

Le résultat est toujours visible. Le code se déplie à la demande et se copie sans être déplié.

```html demo
<div class="snippets">
  <div class="snippets-result">
    <button class="btn btn-primary" type="button">Enregistrer le profil</button>
  </div>
  <div class="snippet">
    <details>
      <summary><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg>Code HTML</summary>
      <pre tabindex="0" id="save-code"><code>&lt;button class="btn btn-primary" type="button">Enregistrer le profil&lt;/button></code></pre>
    </details>
    <button type="button" data-copy="save-code" data-copied="Copié"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Copier</button>
    <p class="visually-hidden" role="status"></p>
  </div>
</div>
```

## Variantes et états

**Plusieurs fichiers.** Un `snippet` par fichier, dans l'ordre où on les écrit. Leurs noms se rangent sur une seule barre : un clic ouvre un fichier et ferme le précédent, un second clic le referme. Sur un téléphone, chaque fichier a sa ligne.

```html demo
<div class="snippets">
  <div class="snippets-result">
    <div class="field">
      <label for="display-name">Nom affiché</label>
      <input class="input" id="display-name" name="display-name" value="Camille Renaud">
    </div>
  </div>
  <div class="snippet">
    <details name="profile-files">
      <summary id="template-name"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg><code>profil.html</code></summary>
      <pre tabindex="0" id="template-code"><code>&lt;div class="field">
  &lt;label for="display-name">Nom affiché&lt;/label>
  &lt;input class="input" id="display-name" name="display-name" value="{{ user.name }}">
&lt;/div></code></pre>
    </details>
    <button type="button" aria-describedby="template-name" data-copy="template-code" data-copied="Copié"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Copier</button>
    <p class="visually-hidden" role="status"></p>
  </div>
  <div class="snippet">
    <details name="profile-files">
      <summary id="view-name"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg><code>views.py</code></summary>
      <pre tabindex="0" id="view-code"><code>def profile(request):
    return render(request, "profil.html")</code></pre>
    </details>
    <button type="button" aria-describedby="view-name" data-copy="view-code" data-copied="Copié"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Copier</button>
    <p class="visually-hidden" role="status"></p>
  </div>
</div>
```

**Plusieurs fichiers, sans résultat.** Le premier est ouvert : une barre de noms seule ne montrerait rien.

```html demo
<div class="snippets">
  <div class="snippet">
    <details name="backup-files" open>
      <summary id="config-name"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg><code>sauvegarde.toml</code></summary>
      <pre tabindex="0" id="config-code"><code>[sauvegarde]
heure = "03:00"
dossiers = ["/srv/photos", "/srv/documents"]</code></pre>
    </details>
    <button type="button" aria-describedby="config-name" data-copy="config-code" data-copied="Copié"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Copier</button>
    <p class="visually-hidden" role="status"></p>
  </div>
  <div class="snippet">
    <details name="backup-files">
      <summary id="install-name"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg><code>installer.sh</code></summary>
      <pre tabindex="0" id="install-code"><code>sauvegarde verifier
sauvegarde appliquer --maintenant</code></pre>
    </details>
    <button type="button" aria-describedby="install-name" data-copy="install-code" data-copied="Copié"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Copier</button>
    <p class="visually-hidden" role="status"></p>
  </div>
</div>
```

**Une commande.** Le code est le contenu : il reste visible.

```html demo
<div class="snippet">
  <pre tabindex="0" id="check-code"><code>rsync --archive --checksum --dry-run /srv/sauvegardes/2026-12-27/photos/ /srv/restauration/photos/</code></pre>
  <button type="button" data-copy="check-code" data-copied="Copié"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Copier</button>
  <p class="visually-hidden" role="status"></p>
</div>
```

**Un fichier, avec son nom et des couleurs.** Les couleurs sont facultatives : c'est le serveur ou l'outil de génération qui les pose.

```html demo
<figure class="snippet">
  <figcaption id="app-name"><code>static/app.css</code></figcaption>
  <pre tabindex="0" id="app-code"><code><span class="muted">/* Ce que l’application ajoute à Brume. */</span>
<span class="code-name">.invoice-total</span> {
  font-weight<span class="muted">:</span> <span class="code-value">600</span><span class="muted">;</span>
}</code></pre>
  <button type="button" aria-describedby="app-name" data-copy="app-code" data-copied="Copié"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Copier</button>
  <p class="visually-hidden" role="status"></p>
</figure>
```

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `snippet` | Obligatoire. Un seul code et son bouton. Sur un `<figure>` s'il a un titre visible, sinon sur un `<div>`. |
| `snippets` | Réunit un résultat et un ou plusieurs `snippet` dans un même cadre. À partir de deux, les noms partagent une barre : aucune classe à ajouter. |
| `snippets-result` | Le résultat, premier enfant de `snippets`. |
| `<details>` et `<summary>` | Replient le code. Le libellé est « Code HTML », ou le nom du fichier dans un `<code>`. `open` pour l'afficher déplié. |
| `name` | Obligatoire sur les `<details>` de plusieurs fichiers : le même pour tous, unique dans la page. Un seul fichier est ouvert à la fois. |
| `<figcaption>` | Le titre d'un code toujours visible, en premier. |
| `<pre tabindex="0" id="…"><code>` | Obligatoire. L'`id` est unique dans la page. Le code commence juste après `<code>`, sans retour à la ligne, et ses `<` et `&` sont échappés. |
| `code-name`, `code-value`, `muted` | Facultatifs, sur des `<span>` : une balise, un sélecteur ou une commande ; une valeur ; la ponctuation et les commentaires. Le reste garde la couleur du texte. |
| `<button type="button">` | Obligatoire, après le code, sans classe : l'icône `copy`, puis « Copier ». |
| `data-copy`, `data-copied` | L'`id` du `<pre>`, et le libellé affiché deux secondes une fois la copie faite. |
| `aria-describedby` | Sur le bouton, dès que le code a un nom : l'`id` du `<summary>` ou du `<figcaption>`. |
| `<p class="visually-hidden" role="status">` | Obligatoire, vide, juste après le bouton. `brume.js` y annonce la copie. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **EXT-01** | Rien n'est ouvert sous un résultat, même avec plusieurs fichiers. Sans résultat, le code est visible, ou le premier fichier ouvert. | relecture |
| **EXT-02** | Le code affiché est celui qui produit le résultat, complet : copié tel quel, il marche. | relecture |
| **EXT-03** | Une commande s'écrit sans invite (`$`), qui serait copiée avec elle. | relecture |
| **EXT-04** | Avec plusieurs fichiers, chacun porte son nom, extension comprise. | relecture |
| **EXT-05** | « Copié » ne s'affiche que si la copie a réussi. | test |

## Clavier et lecteurs d'écran

Entrée ou Espace déplie le code. Tab mène ensuite au code, que les flèches font défiler, puis au bouton. La copie est annoncée et le focus reste en place.

Avec plusieurs fichiers, « Copier » n'apparaît sur la barre qu'une fois le fichier ouvert.

Sur un téléphone, le bouton d'une commande sans titre se réduit à son icône. Un lecteur d'écran lit toujours « Copier ».

## Sans JavaScript, avec htmx

Sans script, le code se déplie et se sélectionne ; le bouton n'est pas affiché. Inséré plus tard, l'extrait marche sans réglage.

Hors HTTPS, `brume.js` déplie le code, le sélectionne et le copie par l'ancienne méthode. Si elle échoue aussi, le code reste déplié et sélectionné.
