# Recherche rapide

Ouvrir une page ou lancer une action en tapant son nom, depuis n'importe quel écran.

<!-- Autres noms : palette commande command raccourci -->

- **À employer** quand l'application a plus d'une dizaine de pages et d'actions, ou une documentation à parcourir.
- **Prendre plutôt** les [filtres](filters.md) pour réduire la liste affichée, le [menu](nav.md) seul quand toutes ses entrées tiennent sous les yeux.

## Exemple

Le bouton de la page ouvre la fenêtre, comme <kbd>Ctrl K</kbd>, ou <kbd>⌘ K</kbd> sur un Mac.

```html demo
<button class="btn search-open" type="button" command="show-modal" commandfor="quick-search">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
  Rechercher
  <kbd>Ctrl K</kbd>
</button>

<dialog class="dialog search" id="quick-search" closedby="any" aria-label="Recherche rapide">
  <div class="search-field">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
    <input type="text" role="combobox" aria-expanded="false" aria-controls="quick-search-list" aria-autocomplete="list" aria-label="Page, personne ou action" placeholder="Rechercher" autocomplete="off" spellcheck="false" autofocus>
    <button class="btn btn-quiet" type="button" command="close" commandfor="quick-search">Fermer</button>
  </div>
  <div role="listbox" id="quick-search-list" aria-label="Résultats">
    <div role="group" aria-label="Pages">
      <a role="option" href="#exemple" data-words="comptes utilisateurs"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users"/></svg><span><strong>Personnes</strong><small>Comptes, groupes et dernières connexions</small></span></a>
      <a role="option" href="#exemple" data-words="historique logs"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#file-text"/></svg><span><strong>Journal</strong><small>Qui s’est connecté, quand et à quoi</small></span></a>
      <a role="option" href="#exemple" data-words="paramètres préférences"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#settings"/></svg><span><strong>Réglages</strong><small>Sécurité, e-mails et langue</small></span></a>
    </div>
    <div role="group" aria-label="Personnes">
      <a role="option" href="#exemple"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#user"/></svg><span><strong>Anne-Sophie Vandenbroucke-Delacourt</strong><small>anne-sophie.vandenbroucke-delacourt@maison.example</small></span></a>
      <a role="option" href="#exemple"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#user"/></svg><span><strong>Sacha Morel</strong><small>sacha@maison.example</small></span></a>
    </div>
    <div role="group" aria-label="Actions">
      <button role="option" type="button" command="show-modal" commandfor="search-invite" data-words="ajouter créer"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#plus"/></svg><span><strong>Inviter une personne</strong></span></button>
      <button role="option" type="button" data-set-theme="dark" data-words="nuit dark"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#moon"/></svg><span><strong>Passer au thème sombre</strong></span></button>
    </div>
  </div>
  <div class="search-none" role="status"><p hidden><strong>Rien pour « <span></span> »</strong> Essayez un autre mot, ou passez par le menu.</p></div>
</dialog>

<dialog class="dialog" id="search-invite" aria-labelledby="search-invite-title">
  <form method="post" novalidate>
    <h2 id="search-invite-title">Inviter une personne</h2>
    <div class="field">
      <label for="search-invite-email">Adresse e-mail</label>
      <input class="input" id="search-invite-email" name="email" type="email" autocomplete="off" required>
    </div>
    <div class="actions">
      <button class="btn btn-quiet" type="button" command="close" commandfor="search-invite">Annuler</button>
      <button class="btn btn-primary" type="submit" data-busy="Envoi">Envoyer l’invitation</button>
    </div>
  </form>
</dialog>
```

**Avec un repère à droite.** Un `<code>` après le texte montre un nom technique, que l'on peut aussi taper : la recherche de cette documentation montre ainsi la classe de chaque composant.

## Contrat

| Classe, élément ou attribut | Rôle |
|---|---|
| `search-open` | Avec `btn`, sur le bouton qui ouvre. Il prend la largeur de son conteneur, 320 px au plus. `command="show-modal"` et `commandfor` comme pour une [fenêtre](dialog.md). |
| `<kbd>Ctrl K</kbd>` | Obligatoire, à la fin du bouton. Le script écrit <kbd>⌘ K</kbd> sur un Mac. Masqué sur un écran tactile. |
| `<dialog class="dialog search" id="…" closedby="any">` | Obligatoire, une seule par page, hors de tout formulaire et de tout autre panneau. `aria-label` la nomme. |
| `search-field` | Obligatoire. Une icône, le champ, puis le bouton « Fermer ». |
| `<input role="combobox" autofocus>` | Obligatoire, sans `name` : rien ne part au serveur. `aria-controls` porte l'`id` de la liste, `aria-label` dit ce que l'on peut chercher. |
| `role="listbox"` | Obligatoire. Contient seulement des groupes. |
| `role="group"` et `aria-label` | Obligatoire, un par nature de résultat. Le CSS écrit son nom au-dessus. |
| `role="option"` | Un lien `<a>` qui mène à une page, ou un `<button type="button">` qui agit. Le script lui donne un `id` et tient à jour `aria-selected`. |
| `<svg class="icon">` | Obligatoire, premier enfant de chaque entrée. |
| `<span><strong>…</strong><small>…</small></span>` | Le nom, obligatoire, puis à quoi il sert. Du texte seul : le script y marque ce qui est trouvé. |
| `data-words` | Facultatif : d'autres mots qui mènent à cette entrée, séparés par des espaces. Ils ne se voient pas. |
| `search-none` | Obligatoire, à la fin. Le `<span>` vide reçoit ce qui est tapé. |
| `data-set-theme` | `auto`, `light` ou `dark`, sur une action qui change le [thème](theme.md). |

Chaque mot tapé doit commencer un mot du nom, de la description ou de `data-words`, sans tenir compte des accents ni des majuscules. Un nom trouvé passe avant un synonyme, puis avant une description. Le groupe qui contient le meilleur résultat monte en premier.

## Règles

| Règle | | Vérification |
|---|---|---|
| **RCH-01** | Tout ce que la recherche propose existe aussi à l'écran, dans un menu ou une page. | relecture |
| **RCH-02** | Pas d'action définitive : une touche de trop suffirait. Une action qui demande une confirmation ouvre sa fenêtre. | relecture |
| **RCH-03** | Une action se nomme avec un verbe et son objet, une page avec le nom qu'elle a dans le menu. | relecture |
| **RCH-04** | La description dit à quoi sert l'entrée, en une phrase. Ce que les gens tapent et qu'elle ne dit pas va dans `data-words`. | relecture |
| **RCH-05** | La fenêtre est tenue par le haut : le champ ne bouge pas quand la liste change. | test |
| **RCH-06** | Un clic à côté ferme, contrairement aux autres fenêtres (FEN-05) : rien n'est perdu. | test |
| **RCH-07** | Pas de raccourci à une seule touche, comme <kbd>/</kbd> : il gêne la dictée vocale. | relecture |

La liste entière est dans la page : au-delà de quelques centaines d'entrées, elle pèse sur chaque chargement. Pour chercher parmi des milliers de personnes, garder la recherche de leur liste.

## Clavier et lecteurs d'écran

Le focus reste dans le champ. Les flèches haut et bas changent la ligne choisie, qui est annoncée, et passent d'un bout à l'autre de la liste. <kbd>Entrée</kbd> l'ouvre : dès la saisie, la première ligne est choisie. <kbd>Échap</kbd> ferme et rend le focus. Tab ne parcourt pas les résultats, il mène à « Fermer ».

Le raccourci n'ouvre rien quand une autre fenêtre est déjà ouverte. Il remplace celui du navigateur : dans Firefox, <kbd>Ctrl K</kbd> mène sinon à la barre de recherche.

## Sans JavaScript, avec htmx

Sans script, le bouton ne s'affiche pas : le menu mène aux mêmes endroits.

Une entrée peut porter `hx-post` comme n'importe quel bouton. Elle ferme la fenêtre avant d'agir : le résultat s'annonce donc dans la page. Une liste remplacée par htmx sert dès la frappe ou l'ouverture suivante.
