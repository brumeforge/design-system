# Envoi de fichiers

Choisir ou déposer des fichiers dans un formulaire, les vérifier d'un coup d'œil, puis suivre leur envoi.

<!-- Autres noms : upload dropzone dépôt déposer glisser pièce jointe import téléverser fichier input file -->

- **À employer** pour joindre un ou plusieurs fichiers à un formulaire : justificatifs, photos, relevés.
- **Prendre plutôt** une [galerie](gallery.md) pour regarder des images déjà en ligne, un [lien](link.md#fichier-à-télécharger) pour proposer un fichier à télécharger.

## Exemple

Toute la zone se clique et reçoit les fichiers. Leur liste se dessine à partir du `<template>`.

```html demo
<div class="field">
  <label for="receipts">Justificatifs</label>
  <div class="file" data-max-size="10000000">
    <ul></ul>
    <div class="file-add">
      <input type="file" id="receipts" name="receipts" accept=".pdf,.jpg,.jpeg,.png" aria-describedby="receipts-hint" multiple required>
      <div aria-hidden="true">
        <p class="file-fan"><span class="file-sheet">PDF</span><svg class="icon"><use href="/static/brume/icons.svg#arrow-up"/></svg><span class="file-sheet">PNG</span></p>
        <p class="file-invite"><span>Déposez vos fichiers ici ou <b>choisissez-les</b></span><b>Choisir des fichiers</b></p>
        <p class="file-more"><svg class="icon"><use href="/static/brume/icons.svg#plus"/></svg><b>Ajouter des fichiers</b></p>
        <p class="file-drop">Lâchez pour ajouter</p>
      </div>
      <p class="hint" id="receipts-hint">PDF, JPEG ou PNG, 10&nbsp;Mo au plus par fichier</p>
    </div>
    <p class="file-count" role="status" data-one="{n} fichier, {size}" data-other="{n} fichiers, {size}" data-refused="À envoyer : {n} sur {total}, {size}"></p>
    <div class="file-sending">
      <p data-sending="Envoi : {sent} sur {size}, environ {time}" data-received="Tout est envoyé, enregistrement en cours"></p>
      <button class="btn btn-link" type="button">Arrêter<span class="visually-hidden"> l’envoi</span></button>
    </div>
    <template>
      <li>
        <span class="file-sheet" aria-hidden="true"></span>
        <div>
          <strong></strong>
          <p data-sending="{sent} sur {size}" data-waiting="En attente, {size}"></p>
          <p class="error" data-wrong-format="Ne partira pas : ce n’est ni un PDF, ni un JPEG, ni un PNG" data-too-heavy="Ne partira pas : 10 Mo au plus"></p>
        </div>
        <button class="btn btn-quiet btn-icon" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg><span>Retirer<span class="visually-hidden"></span></span></button>
        <p class="file-sent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg><span class="visually-hidden">Envoyé</span></p>
      </li>
    </template>
  </div>
</div>
```

## Variantes et états

**Petite.** `file-small` prend le tiers de la hauteur : pour un champ parmi d'autres, dans une fenêtre ou une colonne étroite. Le reste du HTML ne change pas.

```html demo
<div class="field">
  <label for="proof">Justificatifs de la dépense</label>
  <div class="file file-small" data-max-size="10000000">
    <ul></ul>
    <div class="file-add">
      <input type="file" id="proof" name="proof" accept=".pdf,.jpg,.jpeg,.png" aria-describedby="proof-hint" multiple required>
      <div aria-hidden="true">
        <p class="file-fan"><span class="file-sheet">PDF</span><svg class="icon"><use href="/static/brume/icons.svg#arrow-up"/></svg><span class="file-sheet">PNG</span></p>
        <p class="file-invite"><span>Déposez vos fichiers ici ou <b>choisissez-les</b></span><b>Choisir des fichiers</b></p>
        <p class="file-more"><svg class="icon"><use href="/static/brume/icons.svg#plus"/></svg><b>Ajouter des fichiers</b></p>
        <p class="file-drop">Lâchez pour ajouter</p>
      </div>
      <p class="hint" id="proof-hint">PDF, JPEG ou PNG, 10&nbsp;Mo au plus par fichier</p>
    </div>
    <p class="file-count" role="status" data-one="{n} fichier, {size}" data-other="{n} fichiers, {size}" data-refused="À envoyer : {n} sur {total}, {size}"></p>
    <div class="file-sending">
      <p data-sending="Envoi : {sent} sur {size}, environ {time}" data-received="Tout est envoyé, enregistrement en cours"></p>
      <button class="btn btn-link" type="button">Arrêter<span class="visually-hidden"> l’envoi</span></button>
    </div>
    <template>
      <li>
        <span class="file-sheet" aria-hidden="true"></span>
        <div>
          <strong></strong>
          <p data-sending="{sent} sur {size}" data-waiting="En attente, {size}"></p>
          <p class="error" data-wrong-format="Ne partira pas : ce n’est ni un PDF, ni un JPEG, ni un PNG" data-too-heavy="Ne partira pas : 10 Mo au plus"></p>
        </div>
        <button class="btn btn-quiet btn-icon" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg><span>Retirer<span class="visually-hidden"></span></span></button>
        <p class="file-sent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg><span class="visually-hidden">Envoyé</span></p>
      </li>
    </template>
  </div>
</div>
```

**Un seul fichier.** Sans `multiple` : un nouveau choix remplace le premier. Les textes passent au singulier.

```html demo
<div class="field">
  <label for="bank">Relevé d’identité bancaire</label>
  <div class="file" data-max-size="2000000">
    <ul></ul>
    <div class="file-add">
      <input type="file" id="bank" name="bank" accept=".pdf" aria-describedby="bank-hint" required>
      <div aria-hidden="true">
        <p class="file-fan"><svg class="icon"><use href="/static/brume/icons.svg#arrow-up"/></svg></p>
        <p class="file-invite"><span>Déposez le fichier ici ou <b>choisissez-le</b></span><b>Choisir un fichier</b></p>
        <p class="file-more"><svg class="icon"><use href="/static/brume/icons.svg#plus"/></svg><b>Choisir un autre fichier</b></p>
        <p class="file-drop">Lâchez pour choisir ce fichier</p>
      </div>
      <p class="hint" id="bank-hint">PDF, 2&nbsp;Mo au plus</p>
    </div>
    <p class="file-count" role="status" data-one="{n} fichier, {size}" data-other="{n} fichiers, {size}" data-refused="Aucun fichier à envoyer"></p>
    <div class="file-sending">
      <p data-sending="Envoi : {sent} sur {size}, environ {time}" data-received="Tout est envoyé, enregistrement en cours"></p>
      <button class="btn btn-link" type="button">Arrêter<span class="visually-hidden"> l’envoi</span></button>
    </div>
    <template>
      <li>
        <span class="file-sheet" aria-hidden="true"></span>
        <div>
          <strong></strong>
          <p data-sending="{sent} sur {size}" data-waiting="En attente, {size}"></p>
          <p class="error" data-wrong-format="Ne partira pas : ce n’est pas un PDF" data-too-heavy="Ne partira pas : 2 Mo au plus"></p>
        </div>
        <button class="btn btn-quiet btn-icon" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg><span>Retirer<span class="visually-hidden"></span></span></button>
        <p class="file-sent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg><span class="visually-hidden">Envoyé</span></p>
      </li>
    </template>
  </div>
</div>
```

**Déjà déposés.** Le serveur écrit une ligne par fichier qu'il garde. Le nom ouvre le fichier. Retirer la ligne retire aussi sa case : à l'enregistrement, le serveur supprime les fichiers dont la case n'est pas revenue.

```html demo
<div class="field">
  <label for="kept">Justificatifs</label>
  <div class="file" data-max-size="10000000">
    <ul>
      <li data-size="38018">
        <span class="file-sheet" aria-hidden="true"><img src="../../examples/media/journal-telephone.webp" alt="" width="780" height="1560" loading="lazy"></span>
        <div>
          <strong><a href="../../examples/media/journal-telephone.webp">IMG_20261212_184502_recu-restaurant-assemblee-generale.webp</a></strong>
          <p>WEBP, 38 Ko, déposé le 14 décembre</p>
        </div>
        <button class="btn btn-quiet btn-icon" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg><span>Retirer<span class="visually-hidden"> IMG_20261212_184502_recu-restaurant-assemblee-generale.webp</span></span></button>
        <label class="check no-script"><input type="checkbox" name="kept_ids" value="12" checked>Garder<span class="visually-hidden"> IMG_20261212_184502_recu-restaurant-assemblee-generale.webp</span></label>
      </li>
      <li data-size="1200000">
        <span class="file-sheet" aria-hidden="true">PDF</span>
        <div>
          <strong><a href="#exemple">Facture hôtel du Port.pdf</a></strong>
          <p>PDF, 1,2 Mo, déposé le 14 décembre</p>
        </div>
        <button class="btn btn-quiet btn-icon" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg><span>Retirer<span class="visually-hidden"> Facture hôtel du Port.pdf</span></span></button>
        <label class="check no-script"><input type="checkbox" name="kept_ids" value="13" checked>Garder<span class="visually-hidden"> Facture hôtel du Port.pdf</span></label>
      </li>
    </ul>
    <div class="file-add">
      <input type="file" id="kept" name="kept" accept=".pdf,.jpg,.jpeg,.png" aria-describedby="kept-hint" multiple>
      <div aria-hidden="true">
        <p class="file-more"><svg class="icon"><use href="/static/brume/icons.svg#plus"/></svg><b>Ajouter des fichiers</b></p>
        <p class="file-drop">Lâchez pour ajouter</p>
      </div>
      <p class="hint" id="kept-hint">PDF, JPEG ou PNG, 10&nbsp;Mo au plus par fichier</p>
    </div>
    <p class="file-count" role="status" data-one="{n} fichier, {size}" data-other="{n} fichiers, {size}" data-refused="À envoyer : {n} sur {total}, {size}">2 fichiers, 1,2 Mo</p>
    <div class="file-sending">
      <p data-sending="Envoi : {sent} sur {size}, environ {time}" data-received="Tout est envoyé, enregistrement en cours"></p>
      <button class="btn btn-link" type="button">Arrêter<span class="visually-hidden"> l’envoi</span></button>
    </div>
    <template>
      <li>
        <span class="file-sheet" aria-hidden="true"></span>
        <div>
          <strong></strong>
          <p data-sending="{sent} sur {size}" data-waiting="En attente, {size}"></p>
          <p class="error" data-wrong-format="Ne partira pas : ce n’est ni un PDF, ni un JPEG, ni un PNG" data-too-heavy="Ne partira pas : 10 Mo au plus"></p>
        </div>
        <button class="btn btn-quiet btn-icon" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg><span>Retirer<span class="visually-hidden"></span></span></button>
        <p class="file-sent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg><span class="visually-hidden">Envoyé</span></p>
      </li>
    </template>
  </div>
</div>
```

**En erreur.** Comme tout [champ](field.md) : `aria-invalid` et le message.

```html demo
<div class="field">
  <label for="missing">Justificatifs</label>
  <div class="file" data-max-size="10000000">
    <ul></ul>
    <div class="file-add">
      <input type="file" id="missing" name="missing" accept=".pdf,.jpg,.jpeg,.png" aria-invalid="true" aria-describedby="missing-hint missing-error" multiple required>
      <div aria-hidden="true">
        <p class="file-fan"><span class="file-sheet">PDF</span><svg class="icon"><use href="/static/brume/icons.svg#arrow-up"/></svg><span class="file-sheet">PNG</span></p>
        <p class="file-invite"><span>Déposez vos fichiers ici ou <b>choisissez-les</b></span><b>Choisir des fichiers</b></p>
        <p class="file-more"><svg class="icon"><use href="/static/brume/icons.svg#plus"/></svg><b>Ajouter des fichiers</b></p>
        <p class="file-drop">Lâchez pour ajouter</p>
      </div>
      <p class="hint" id="missing-hint">PDF, JPEG ou PNG, 10&nbsp;Mo au plus par fichier</p>
    </div>
    <p class="file-count" role="status" data-one="{n} fichier, {size}" data-other="{n} fichiers, {size}" data-refused="À envoyer : {n} sur {total}, {size}"></p>
    <div class="file-sending">
      <p data-sending="Envoi : {sent} sur {size}, environ {time}" data-received="Tout est envoyé, enregistrement en cours"></p>
      <button class="btn btn-link" type="button">Arrêter<span class="visually-hidden"> l’envoi</span></button>
    </div>
    <template>
      <li>
        <span class="file-sheet" aria-hidden="true"></span>
        <div>
          <strong></strong>
          <p data-sending="{sent} sur {size}" data-waiting="En attente, {size}"></p>
          <p class="error" data-wrong-format="Ne partira pas : ce n’est ni un PDF, ni un JPEG, ni un PNG" data-too-heavy="Ne partira pas : 10 Mo au plus"></p>
        </div>
        <button class="btn btn-quiet btn-icon" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg><span>Retirer<span class="visually-hidden"></span></span></button>
        <p class="file-sent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#check"/></svg><span class="visually-hidden">Envoyé</span></p>
      </li>
    </template>
  </div>
  <p class="error" id="missing-error">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    Ajoutez au moins un justificatif
  </p>
</div>
```

**Désactivé.** L'aide dit pourquoi, et l'invitation disparaît.

```html demo
<div class="field">
  <label for="closed">Justificatifs</label>
  <div class="file">
    <ul></ul>
    <div class="file-add">
      <input type="file" id="closed" disabled aria-describedby="closed-hint">
      <div aria-hidden="true">
        <p class="file-fan"><span class="file-sheet">PDF</span><svg class="icon"><use href="/static/brume/icons.svg#arrow-up"/></svg><span class="file-sheet">PNG</span></p>
      </div>
      <p class="hint" id="closed-hint">La demande est déjà remboursée.</p>
    </div>
  </div>
</div>
```

**Envoi coupé.** Le message est à la fin du formulaire dès le départ, avec `hidden` et `data-file-failed`. `brume.js` le montre si la connexion tombe : les fichiers restent choisis.

```html demo
<div class="message message-danger" data-file-failed tabindex="-1">
  <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
  <div>
    <p><strong data-stopped="L’envoi s’est arrêté à {sent} sur {size}">L’envoi s’est arrêté</strong></p>
    <p>La connexion a été coupée. Vos fichiers sont gardés.</p>
  </div>
  <button class="btn" type="submit">Renvoyer</button>
</div>
```

**Envoyé.** La réponse du serveur, souvent un [message](message.md), prend la place du formulaire.

## Contrat

| Élément, classe ou attribut | Rôle |
|---|---|
| `<div class="file">` | Obligatoire, dans un [`field`](field.md). Contient, dans l'ordre : la liste, l'ajout, le compte, l'envoi, le modèle. |
| `file-small` | S'ajoute à `file` : la même zone en moins haut. |
| `data-max-size` | Le poids maximal d'un fichier, en octets. 10 Mo s'écrit `10000000`. |
| `<ul>` | Obligatoire, vide au départ. Une ligne par fichier. |
| `file-add` | Obligatoire. Le champ, ses textes, puis l'aide. |
| `<input type="file">` | Obligatoire, premier enfant de `file-add`. `accept` sert aussi à vérifier un fichier déposé. |
| `<div aria-hidden="true">` | Ce que l'on voit à la place du champ : `file-fan`, `file-invite`, `file-more` une fois la liste remplie, `file-drop` pendant le dépôt. |
| `file-fan` | L'icône `arrow-up` seule, ou entre deux `file-sheet` qui citent des formats acceptés. |
| `file-invite` | Deux enfants : le texte pour la souris, puis celui pour le doigt, qui ne peut rien déposer. |
| `hint` | Obligatoire : les formats et le poids. Relié par `aria-describedby`. |
| `file-count` | Obligatoire, avec `role="status"`. `data-refused` sert quand un fichier est refusé. |
| `file-sending` | Obligatoire : la phrase et le bouton qui arrête l'envoi. |
| `<template>` | Obligatoire. Une ligne : l'aperçu, le nom, le détail, le refus, le bouton, la coche. `data-wrong-format` et `data-too-heavy` disent pourquoi un fichier ne part pas. |
| `<li data-size="…">` | Un fichier déjà déposé, avec son poids en octets, obligatoire pour le total. Une [case](check.md) cochée, `check no-script`, porte son identifiant : elle ne se voit que sans script. |
| `data-file-failed` | Sur le message de l'envoi coupé, une fois par formulaire, après le [groupe d'actions](actions.md) : <kbd>Entrée</kbd> presse le premier bouton d'envoi du formulaire, même masqué. |

`{n}`, `{total}`, `{size}`, `{sent}` et `{time}` prennent leur valeur, écrite dans la langue de la page (`<html lang>`).

## Règles

| Règle | | Vérification |
|---|---|---|
| **FIC-01** | L'aide annonce les formats et le poids avant le choix. | relecture |
| **FIC-02** | Un fichier refusé reste dans la liste avec sa raison, et ne part pas. Les autres partent. | test |
| **FIC-03** | Un nouveau choix s'ajoute aux précédents. Sans `multiple`, il remplace. | test |
| **FIC-04** | Le nom entier se lit, sur plusieurs lignes au besoin. | test |
| **FIC-05** | Un fichier lâché à côté de la zone n'ouvre rien : la saisie n'est pas perdue. | test |
| **FIC-06** | Le serveur vérifie de nouveau le format, le poids et le contenu. | relecture |
| **FIC-07** | Un formulaire refusé ne fait rien choisir de nouveau. | test |
| **FIC-08** | La croix dit « Retirer » dans une [infobulle](tooltip.md), sans couvrir la croix du fichier précédent. | test |

## Clavier et lecteurs d'écran

Tab atteint le champ, Entrée ou Espace ouvre le choix du navigateur. Le nouveau compte est annoncé, avec les refus. Après « Retirer », le focus va au fichier suivant, sinon au champ. Pendant l'envoi il passe du bouton du formulaire à « Arrêter », puis au message si la connexion est coupée. Il ne quitte pas un champ où l'on écrit.

## Sans JavaScript, avec htmx

Sans script, le champ du navigateur prend la place du dessin, une case « Garder » celle de la croix, et le formulaire part normalement. Sans htmx, les fichiers se choisissent et se retirent de la même façon, mais l'envoi montre seulement l'attente du bouton.

Avec htmx, l'avancement s'affiche si l'envoi dure plus d'une seconde. Le formulaire porte `multipart/form-data` :

```html
<form class="form" method="post" enctype="multipart/form-data" hx-post="/demandes" hx-swap="outerMorph" novalidate>
  <div class="fields">…</div>
  <div class="actions">…</div>
  <div class="message message-danger" data-file-failed tabindex="-1" hidden>…</div>
</form>
```

- `outerMorph` garde les fichiers choisis quand le serveur refuse le formulaire (422) : il n'a rien à conserver. Avec un autre échange, ou sans htmx, le navigateur vide le champ : le serveur doit alors garder les fichiers reçus et les écrire comme déjà déposés.
- Une réponse sans erreur (2xx) vide la liste : les fichiers sont arrivés. Si le formulaire reste à l'écran, le serveur les écrit comme déjà déposés.
- Le délai maximal de htmx ne s'applique pas à l'envoi de fichiers, qui dure ce qu'il faut.
- La taille maximale d'une requête, sur le serveur web, doit dépasser le poids de tous les fichiers réunis.
