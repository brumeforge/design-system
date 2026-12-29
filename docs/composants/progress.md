# Progression

Dire où en est une tâche dont on connaît l'avancement.

<!-- Autres noms : avancement barre pourcentage jauge -->

- **À employer** pour une tâche de plus de trois secondes qui se compte : un import, une copie, une sauvegarde.
- **Prendre plutôt** l'[envoi de fichiers](file.md) pour ce qui part d'un formulaire, l'[attente](spinner.md) quand on ne sait pas ce qu'il reste. Une place occupée ou un quota ne sont pas une progression : rien n'avance.

## Exemple

```html demo
<div class="progress">
  <label for="import-accounts">Import des comptes</label>
  <progress id="import-accounts" value="24" max="38"></progress>
  <p>24 comptes sur 38</p>
</div>
```

## Variantes et états

**Avec de quoi arrêter**, dès que la tâche dépasse dix secondes.

```html demo
<div class="progress">
  <label for="import-photos">Import des photos de vacances</label>
  <progress id="import-photos" value="1204" max="18204"></progress>
  <p>1 204 photos sur 18 204, environ 6 minutes</p>
  <form class="actions" method="post">
    <button class="btn" id="stop-photos" type="submit" data-busy="Arrêt">Arrêter l’import</button>
  </form>
</div>
```

**Pas encore commencée.** La barre est vide, et le texte dit pourquoi.

```html demo
<div class="progress">
  <label for="import-documents">Import des documents</label>
  <progress id="import-documents" value="0" max="1"></progress>
  <p>Lecture du fichier</p>
</div>
```

**Terminée**, un [message](message.md) prend la place de la barre.

```html demo
<div class="message message-success">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#circle-check"/></svg>
  <div>
    <p><strong>38 comptes importés</strong></p>
    <p><a href="#exemple">Voir les comptes</a></p>
  </div>
</div>
```

**Interrompue**, le message dit ce qui est fait, et comment reprendre.

```html demo
<div class="message message-danger">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
  <div>
    <p><strong>L’import s’est arrêté à 24 comptes sur 38</strong></p>
    <p>Le fichier n’est plus lisible. Les 24 comptes sont gardés.</p>
  </div>
  <button class="btn" type="button">Reprendre l’import</button>
</div>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<div class="progress">` | Obligatoire. |
| `<label for="…">` | Obligatoire. Nomme la tâche. |
| `<progress id="…" value="…" max="…">` | Obligatoire, avec ses trois attributs. La valeur est un attribut : aucun style à écrire dans la page. |
| `<p>` | Obligatoire. L'avancement en toutes lettres. |
| `<form class="actions">` | Facultatif. Un seul bouton, pour arrêter. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **ATT-02** | Plus de trois secondes : une progression chiffrée quand elle est connue. | relecture |
| **ATT-10** | Le texte compte des choses, pas seulement des pour cent : « 24 comptes sur 38 ». | relecture |
| **ATT-11** | La barre ne recule pas. Plusieurs étapes, une seule barre. L'[envoi de fichiers](file.md) a la sienne : un trait par fichier, et le total écrit. | relecture |
| **ATT-12** | La fin et l'échec sont des messages, à la place de la barre. | relecture |
| **ATT-13** | La tâche continue si la personne quitte la page, qui montre l'avancement au retour. | relecture |

## Clavier et lecteurs d'écran

Un lecteur d'écran lit seul le nom et la valeur de `<progress>`. Ne pas mettre le compte dans une zone d'annonce : il serait lu à chaque pas. Seule la fin s'annonce, ou l'échec.

## Sans JavaScript, avec htmx

Sans script, la page montre l'avancement au moment où elle s'affiche. Prévoir un lien `<a class="no-script" href="?">Actualiser</a>`.

Avec htmx, la partie se redemande toutes les deux secondes. `outerMorph` ne change que ce qui diffère : le bouton garde le focus, et la lecture n'est pas coupée. La zone d'annonce est là dès le début, vide.

```html
<div id="import" hx-get="/imports/12" hx-trigger="every 2s" hx-swap="outerMorph" hx-status:5xx="swap:none">
  <div role="status"></div>
  <div class="progress">…</div>
</div>
```

La dernière réponse n'a plus de `hx-get`, ce qui arrête les demandes, et remplit la zone :

```html
<div id="import">
  <div role="status">
    <div class="message message-success">…</div>
  </div>
</div>
```

- `hx-status:5xx` ignore une erreur du serveur, qui remplacerait la barre et arrêterait les demandes. Une demande perdue ne change donc rien à l'écran : la suivante rattrape le retard.
- Le formulaire qui arrête la tâche porte `hx-morph-skip`. Sans lui, la réponse suivante effacerait l'attente de son bouton.
- Une réponse 204 dit que rien n'a changé.
