# Interrupteur

Activer ou couper un réglage, avec un effet immédiat.

<!-- Autres noms : toggle bascule -->

- **À employer** pour un réglage indépendant, appliqué et enregistré dès qu'on le bascule.
- **Prendre plutôt** une [case](check.md) dès qu'il y a un bouton d'enregistrement, un [choix segmenté](segmented.md) pour choisir entre deux options qui ont chacune un nom.

## Exemple

```html demo
<label class="switch"><input type="checkbox" role="switch" name="new-device" checked><span>Connexion depuis un nouvel appareil<span class="hint">Par e-mail, à camille@maison.example</span></span></label>
<label class="switch"><input type="checkbox" role="switch" name="summary"><span>Résumé de la semaine<span class="hint">Le lundi matin</span></span></label>
```

## Désactivé

L'explication dit pourquoi.

```html demo
<label class="switch"><input type="checkbox" role="switch" checked disabled><span>Changement de mot de passe<span class="hint">Toujours envoyé, pour votre sécurité</span></span></label>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<label class="switch">` | Obligatoire. Contient le contrôle, puis le libellé. |
| `role="switch"` | Obligatoire. Dessine l'interrupteur, annoncé « activé » ou « désactivé ». |
| `checked` | Le réglage est actif : aucune classe à ajouter. |
| `<span>` | Obligatoire autour du libellé dès qu'il contient autre chose que du texte. |
| `hint` | L'explication, dans ce `<span>`. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **CHP-06** | L'interrupteur agit tout de suite. Avec un bouton d'enregistrement, prendre une case. | relecture |
| **CHP-19** | Le libellé nomme le réglage et ne change pas avec l'état. Pas de « Activé » ni de « Coupé » à côté. | relecture |
| **CHP-20** | Si l'enregistrement échoue, l'interrupteur revient à sa position et un message dit pourquoi. | relecture |

## Clavier et lecteurs d'écran

Espace bascule. Le résultat s'annonce dans une zone `role="status"` déjà présente dans la page : « Réglage enregistré. »

## Sans JavaScript, avec htmx

Sans script, rien ne part au changement. Placer l'interrupteur dans un `<form>` avec un bouton d'envoi dans un `<noscript>`.

Avec htmx, la requête part au changement (`hx-trigger="change"`). Si la réponse remplace l'interrupteur, lui donner un `id` stable, sinon le focus est perdu.
