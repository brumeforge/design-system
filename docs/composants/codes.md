# Codes à garder

Montrer des codes à mettre en lieu sûr, et les copier d'un geste.

- **À employer** pour des codes de secours, une clé d'API, un secret affiché une seule fois.
- **Prendre plutôt** un [code dans le texte](text.md#codes-et-touches) pour une valeur que l'on peut relire à tout moment.

## Exemple

```html demo
<ul class="codes" id="spare-codes">
  <li><code>7KQF-4MRN</code></li>
  <li><code>X2PD-9HTW</code></li>
  <li><code>B6VC-3JLG</code></li>
  <li><code>N8RY-5SKE</code></li>
</ul>
<div class="actions">
  <button class="btn" type="button" data-copy="spare-codes" data-copied="Codes copiés">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>
    Copier les codes
  </button>
  <p class="visually-hidden" role="status"></p>
</div>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<ul class="codes">` | Obligatoire. Un `<li>` par code, sur deux colonnes au plus. Un code trop long passe à la ligne. |
| `<code>` | Obligatoire. Distingue le I, le l et le 1. |
| `data-copy` | Sur le bouton : l'`id` de ce qu'il faut copier. Un code par ligne arrive dans le presse-papiers. |
| `data-copied` | Obligatoire avec `data-copy`. Le libellé du bouton une fois la copie faite. |
| `<p class="visually-hidden" role="status">` | Obligatoire, vide, juste après le bouton. `brume.js` y écrit le même libellé pour les lecteurs d'écran. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **COD-01** | Dire à quoi servent les codes et s'ils seront encore affichés. | relecture |
| **COD-02** | Des codes affichés une seule fois sont dans une [fenêtre](dialog.md) que seul un bouton ferme, ou sur une page qui demande de confirmer. | relecture |
| **COD-03** | Le libellé ne change que si la copie a réussi. | test |

## Clavier et lecteurs d'écran

Tab mène au bouton. La copie faite est annoncée, et le focus reste en place.

## Sans JavaScript, avec htmx

Sans script, le bouton n'est pas affiché : les codes se sélectionnent. Inséré plus tard, il marche sans réglage.

Hors HTTPS, le navigateur ferme son presse-papiers aux pages : `brume.js` passe alors par l'ancienne méthode. Si elle échoue aussi, les codes restent sélectionnés et le libellé ne change pas.
