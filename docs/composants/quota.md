# Quota

Dire si une place est bientôt pleine.

<!-- Autres noms : jauge meter gauge remplissage capacité budget -->

- **À employer** pour ce qui a une limite : un disque, un budget, un nombre de comptes.
- **Prendre plutôt** une [progression](progress.md) pour une tâche qui avance vers sa fin, une [répartition](share.md) pour voir ce qui occupe la place.

## Exemple

```html demo
<div class="quota">
  <label for="quota-memory">Mémoire</label>
  <p><strong>11,2</strong> sur 32 Go</p>
  <meter id="quota-memory" min="0" max="32" low="24" high="28.8" optimum="0" value="11.2">11,2 sur 32 Go</meter>
</div>
<div class="quota">
  <label for="quota-storage">Stockage</label>
  <p><strong>964</strong> sur 1 200 Go</p>
  <meter id="quota-storage" min="0" max="1200" low="900" high="1080" optimum="0" value="964">964 sur 1 200 Go</meter>
</div>
<div class="quota">
  <label for="quota-backups">Sauvegardes distantes</label>
  <p><strong>471,6</strong> sur 500 Go</p>
  <meter id="quota-backups" min="0" max="500" low="375" high="450" optimum="0" value="471.6">471,6 sur 500 Go</meter>
  <small>Plein dans 9 jours environ</small>
</div>
```

Le navigateur choisit la couleur : bleu quelle que soit la couleur de l'application, orange à partir de `low`, rouge à partir de `high`.

## Variante

**Une limite dépassée.** Un budget peut l'être. `max` vaut alors ce qui est pris, et `high` reste la limite.

```html demo
<div class="quota">
  <label for="quota-leisure">Loisirs</label>
  <p><strong>284</strong> sur 250 €</p>
  <meter id="quota-leisure" min="0" max="284" low="225" high="250" optimum="0" value="284">284 sur 250 €</meter>
  <small>34 € de trop en décembre</small>
</div>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<div class="quota">` | Obligatoire. Un par limite, les uns sous les autres. |
| `<label for="…">` | Obligatoire. Nomme la jauge. |
| `<p>` | Obligatoire. Ce qui est pris, dans un `<strong>`, puis la limite et l'unité. |
| `<meter>` | Obligatoire, avec `min`, `max`, `value`, `optimum="0"`, et le même texte que le `<p>`. |
| `low`, `high` | Obligatoires. À partir d'où s'inquiéter, puis agir. |
| `<small>` | Obligatoire au-delà de `high` : ce qui va arriver, ou quoi faire. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **QUO-01** | Les nombres sont écrits : la jauge ne se lit pas seule. | relecture |
| **QUO-02** | Au rouge, une phrase dit la suite : « Plein dans 9 jours environ ». La couleur ne suffit pas. | relecture |
| **QUO-03** | L'orange commence assez tôt pour agir. `low` et `high` à 75 et 90 % conviennent à un disque, à 90 et 100 % à un budget. | relecture |
| **QUO-04** | La jauge montre la valeur et son état dans tous les navigateurs. | test |

## Clavier et lecteurs d'écran

La jauge ne prend pas le focus. Elle est lue avec son nom et sa valeur.
