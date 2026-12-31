# Logos des nuages

Douze nuages, chacun dans son ciel. Les deux bandes du bas sont la brume, signature commune de la famille.

| Logo | Nuage | | Logo | Nuage |
|---|---|---|---|---|
| <img src="altocumulus.svg" width="48" alt=""> | altocumulus | | <img src="altostratus.svg" width="48" alt=""> | altostratus |
| <img src="cirrocumulus.svg" width="48" alt=""> | cirrocumulus | | <img src="cirrostratus.svg" width="48" alt=""> | cirrostratus |
| <img src="cirrus.svg" width="48" alt=""> | cirrus | | <img src="cumulonimbus.svg" width="48" alt=""> | cumulonimbus |
| <img src="cumulus.svg" width="48" alt=""> | cumulus | | <img src="lenticularis.svg" width="48" alt=""> | lenticularis |
| <img src="nimbostratus.svg" width="48" alt=""> | nimbostratus | | <img src="pileus.svg" width="48" alt=""> | pileus |
| <img src="stratocumulus.svg" width="48" alt=""> | stratocumulus | | <img src="stratus.svg" width="48" alt=""> | stratus |

## Emploi

- **Copier le fichier SVG** du nuage choisi, sans changer ses couleurs ni ses proportions. Seule exception, l'en-tête des [mails](../docs/templates/emails.md) : le nuage y est posé dans son ciel, sans la vignette.
- **Jusqu'à 24 px**, prendre la version `-small` d'altocumulus et de cirrocumulus. Les autres nuages n'ont qu'un dessin.
- **La couleur du ciel devient celle de l'application** : `<html data-accent="cirrus">` la donne aux boutons, aux liens et à la sélection.
- **Sans la vignette**, le nuage seul est dans [`clouds/`](clouds/) : il se pose dans le [ciel](../docs/components/sky.md) d'un site.
- À côté du nom de l'application, le logo est décoratif : `alt=""`. Seul, il porte ce nom.

## Modifier un dessin

`build.py` dessine tous les fichiers. Après une modification : `python3 logos/build.py`, puis `python3 logos/icons.py` pour les icônes d'onglet et d'écran d'accueil (`icons/`), `python3 logos/share.py` pour l'image des liens partagés vers la documentation (`share.png`), et `python3 mails/images.py` pour les images des mails.

## Non vérifié

- Ressemblance avec des marques déposées : à faire avant un usage public.
- Rendu contrôlé seulement dans Chrome.
