# Récapitulatif d'erreurs

Dire qu'un formulaire n'est pas parti, et mener à chaque champ à corriger.

<!-- Autres noms : validation -->

- **À employer** en tête d'un formulaire que le serveur a refusé, même pour une seule erreur.
- **Prendre plutôt** un [message](message.md) quand la cause n'est pas un champ : panne, session expirée, identifiants refusés. Dans une [fenêtre](dialog.md), l'erreur sous le champ suffit.

## Exemple

```html demo
<form class="form" method="post" novalidate>
  <div class="errors" role="group" tabindex="-1" aria-labelledby="errors-title">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
    <div>
      <h2 id="errors-title">L’invitation n’est pas partie</h2>
      <ul>
        <li><a href="#guest">Complétez l’adresse e-mail, par exemple nom@exemple.fr</a></li>
        <li><a href="#teams">Choisissez au moins un groupe</a></li>
      </ul>
    </div>
  </div>
  <div class="fields">
    <div class="field">
      <label for="guest">E-mail</label>
      <input class="input" id="guest" name="guest" type="email" value="anne-sophie@" required aria-invalid="true" aria-describedby="guest-error">
      <p class="error" id="guest-error">
        <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
        Complétez l’adresse e-mail, par exemple nom@exemple.fr
      </p>
    </div>
    <fieldset class="field" aria-describedby="teams-error">
      <legend>Groupes</legend>
      <label class="check"><input type="checkbox" id="teams" name="teams" value="volunteers" aria-invalid="true">Bénévoles</label>
      <label class="check"><input type="checkbox" name="teams" value="treasury" aria-invalid="true">Trésorerie</label>
      <p class="error" id="teams-error">
        <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#alert-circle"/></svg>
        Choisissez au moins un groupe
      </p>
    </fieldset>
  </div>
  <div class="actions">
    <button class="btn btn-primary" type="submit">Envoyer l’invitation</button>
  </div>
</form>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `errors` | Obligatoire. Premier enfant du [formulaire](form.md). |
| `role="group"` et `aria-labelledby` | Obligatoires. Le titre est lu quand le récapitulatif reçoit le focus. |
| `tabindex="-1"` | Obligatoire. Permet de recevoir le focus sans ajouter un arrêt à la touche Tab. |
| `autofocus` | À ajouter dans la réponse du serveur, absent de l'exemple pour ne pas déplacer cette page. Un seul par page. |
| `<a href="#…">` | L'`id` du contrôle, pas celui du message. Pour un groupe, celui de la première option. |

Le niveau du titre suit celui de la page. Son apparence ne change pas.

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHP-21** | Le titre dit ce qui n'a pas eu lieu, pas « Erreur ». | relecture |
| **CHP-22** | Une ligne par champ, dans l'ordre du formulaire, avec le même texte qu'à côté du champ. | relecture |
| **CHP-23** | Le titre de la page (`<title>`) commence par « Erreur : ». | relecture |
| **CHP-24** | La saisie est conservée, sauf les mots de passe et les codes. | relecture |

## Clavier et lecteurs d'écran

Le récapitulatif reçoit le focus, puis Tab passe d'une ligne à l'autre. Entrée mène au champ, dont l'étiquette reste visible. Ne pas ajouter `role="alert"` : le message serait lu deux fois.

## Sans JavaScript, avec htmx

Rien ne dépend d'un script. Le serveur répond 422 avec le formulaire complet, et htmx 4 l'insère. `autofocus` agit dans les deux cas. Une ligne reste affichée après la correction de son champ, jusqu'au prochain envoi.
