# Séparateur « ou »

Proposer une autre façon de faire la même chose.

- **À employer** entre deux moyens d'arriver au même résultat : mot de passe ou clé d'accès, code ou code de secours.
- **Prendre plutôt** le filet `<hr>` ([texte](text.md)) entre deux sujets, un titre entre deux sections d'un [formulaire](form.md).

## Exemple

```html demo
<div class="form">
  <button class="btn btn-primary" type="button">Se connecter</button>
  <p class="separator">ou</p>
  <button class="btn" type="button">Utiliser une clé d’accès</button>
</div>
```

## Avec quelques mots

Le texte passe à la ligne si la place manque, et les filets raccourcissent.

```html demo
<p class="separator">ou continuer avec</p>
```

## Contrat

| Classe ou élément | Rôle |
|---|---|
| `<p class="separator">` | Obligatoire. Dessine les deux filets autour du texte. |
| Texte | Obligatoire, sans autre élément. |

L'espace au-dessus et au-dessous vient de la mise en page, par exemple d'un [formulaire](form.md).

## Règles

| Règle | | Vérification |
|---|---|---|
| **SEP-01** | Le mot est un vrai texte, écrit dans la langue de la page, sans capitales. | relecture |
| **SEP-02** | La façon la plus courante vient avant le séparateur, avec le seul bouton principal. | relecture |
| **SEP-03** | Un seul séparateur par écran. Les autres façons se suivent après lui. | relecture |

## Clavier et lecteurs d'écran

Le mot est lu à sa place, entre les deux façons. Les filets ne sont pas annoncés.
