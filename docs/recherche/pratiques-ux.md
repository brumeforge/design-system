# Pratiques UX, état au 28/12/2026

> Rapport de recherche du 28 décembre 2026, conservé sans les passages propres à une application. Les choix retenus ensuite sont dans [direction-artistique.md](../direction-artistique.md) et priment sur ses recommandations.


Détail et toutes les sources : [pratiques-ux-detail.md](pratiques-ux-detail.md)

**Force :** [N] norme, [T] testé, [C] convention, [M] mesuré par moi (Chrome 159, htmx 2.0.11 et 4.0.2, sans lecteur d'écran), [D] ma déduction. Sans date : page consultée ce jour.

**Trois nouveautés**
- **htmx 4** est sorti le 28/08/2026, mais npm garde la 2.0.11 en `latest`. La version est à choisir avant d'écrire les règles : erreurs, héritage et historique changent.
- **EN 301 549 V4.1.1**, fondée sur WCAG 2.2, est publiée depuis le 02/09/2026. Je n'ai pas trouvé sa citation au Journal officiel de l'UE.
- **RGAA 5** est encore annoncé « fin 2026 » sur le site officiel. Le 4.1.2 reste en vigueur.

## Les règles qui comptent le plus

1. Chaque étape de connexion et de récupération accepte le collage et le remplissage automatique. Le code TOTP tient dans **un seul champ**. [N] [WCAG 3.3.8](https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html)
2. Après une mise à jour partielle, le focus n'est jamais sur `body`. [N] 2.4.3 pour l'ordre du focus ; cible = titre : [T] faible, 5 séances, [Gatsby/Fable, 2019](https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing/)
3. Tout message d'état passe par une zone `role="status"` présente avant le message. [N] 4.1.3, [ARIA22](https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22)
4. Une erreur nomme le champ et dit comment corriger, à côté du champ et dans un récapitulatif qui prend le focus. [N] 3.3.1 et 3.3.3 ; récapitulatif [C] [GOV.UK](https://design-system.service.gov.uk/components/error-summary/)
5. Aucune erreur n'apparaît avant la fin de la saisie. [T] [A List Apart, 2009, 22 personnes](https://alistapart.com/article/inline-validation-in-web-forms/) ; [Baymard, 2024](https://baymard.com/blog/inline-form-validation)
6. La réponse est identique, durée et code HTTP compris, que le compte existe ou non. [C] fort, [OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
7. Supprimer ou modifier des données est réversible, vérifié ou confirmé. [N] 3.3.4
8. Une confirmation nomme l'objet et la conséquence ; elle est réservée au grave ou à l'irréversible. [C] [NN/g, 2018](https://www.nngroup.com/articles/confirmation-dialog/) ; accoutumance [T] [SOUPS 2014](https://usenix.org/conference/soups2014/proceedings/presentation/bravo-lillo)
9. Aucune erreur ni information utile dans un message qui disparaît seul. [C] [Primer](https://primer.style/accessibility/patterns/accessible-notifications-and-messages/), [NN/g, 2024](https://www.nngroup.com/articles/indicators-validations-notifications/)
10. Filtre, tri et page sont dans l'URL, qui s'ouvre seule en page complète. URL complète : exigence d'[htmx](https://four.htmx.org/docs.md) ; le reste [D]
11. Le bouton d'envoi n'est jamais désactivé parce que le formulaire est incomplet. [C] [Primer](https://primer.style/product/ui-patterns/saving/), [GOV.UK](https://design-system.service.gov.uk/components/button/)
12. Les raccourcis à un caractère sont désactivables, modifiables ou limités au focus. Les suites comme `g` puis `a` comptent aussi. [N] [2.1.4](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html)
13. Cibles d'au moins 24 × 24 px CSS, ou espacées. [N] 2.5.8
14. Champs personnels avec `autocomplete` exact ; rien n'est redemandé dans un même processus. [N] 1.3.5 et 3.3.7
15. Une session qui expire avant 20 h prévient et laisse 20 s pour prolonger, sauf limite essentielle. [N] 2.2.1
16. La saisie survit à une erreur ou à une panne, sauf le mot de passe. [C] GOV.UK, Primer
17. Enregistrement explicite ; jamais mêlé à l'automatique dans un formulaire. [C] Primer
18. Bouton = verbe + objet ; jamais « OK », « Oui » ni « Valider » seul. [C] [DSFR](https://github.com/GouvernementFR/dsfr/blob/main/src/dsfr/layout/pattern/forms/_part/doc/index.md)
19. Chaque écran tient à 320 px avec des libellés doublés. Reflow [N] 1.4.10 ; doublement [D], d'après [W3C/IBM](https://www.w3.org/International/articles/article-text-size)

## Guides de décision

**Retour**

| Situation | Forme |
|---|---|
| Résultat visible à l'écran | Rien de plus, annonce si besoin |
| Résultat peu visible | Message en ligne persistant |
| Erreur de saisie | Champ + récapitulatif |
| Panne | Message persistant + « Réessayer » |
| < 1 s | Aucun indicateur |
| 1 à 3 s | Indicateur local |
| 3 à 10 s | Progression si possible |
| > 10 s | Progression ou tâche de fond |

Durées : [Primer](https://primer.style/product/ui-patterns/loading/) ; NN/g dit 2 à 10 s pour l'indicateur.

**Annuler ou confirmer** [D]

| Action | Choix |
|---|---|
| Réversible | Agir, puis « Annuler » |
| Gênante, réparable | Confirmation simple et précise |
| Irréversible et grave | Page, saisie du nom, preuve récente |
| Interdite | Expliquer pourquoi, à côté |

**Dialogue ou page** [D]

| Besoin | Choix |
|---|---|
| Confirmation, 1 à 3 champs | Dialogue, avec page équivalente sans JavaScript |
| URL, récapitulatif d'erreurs, plus de 3 champs | Page |
| Consulter sans perdre la liste | Tiroir non modal |
| Choix court | Popover |

**Moment de validation** (synthèse)

| Champ | Moment |
|---|---|
| Ordinaire | À l'envoi |
| Déjà en erreur | Effacer dès correction |
| Règle difficile à deviner (nom pris, mot de passe) | En quittant le champ |

## Pièges htmx et Alpine

| Piège | Remède |
|---|---|
| Focus perdu si l'élément actif n'a pas d'`id` ou ne revient pas [M] | `id` stable, ou `tabindex="-1" autofocus` sur le titre ou le récapitulatif. Fonctionne aussi en page complète [M] |
| v4 : `hx-disable` sur le bouton actif perd le focus ; pas en v2 [M] | Bloquer le double envoi côté serveur et par `hx-sync` |
| v2 : une réponse 422 n'est pas insérée ; v4 insère aussi les 500 [M] | v2 : `responseHandling` ; v4 : `hx-status` |
| Session expirée : page de connexion insérée dans un fragment [D] | En-tête `HX-Redirect` avec retour |
| Panne réseau muette | Gestionnaire global unique, zone visible |
| Fragment servi depuis le cache | `Vary: HX-Request` |
| `hx-boost` : titre mis à jour, focus non géré | Vraies navigations entre pages [D] |
| Zone d'annonce remplacée | Ne changer que son contenu |
| `hx-confirm` : `window.confirm` par défaut, sans effet hors JavaScript | Page ou dialogue de confirmation |
| v2 : pages gardées dans l'historique local | `hx-history="false"` sur les pages sensibles |
| CSP stricte | Version CSP d'Alpine ; éviter `hx-on` et `js:` |
| Alpine et échanges « morph » en v4 | Extension `hx-alpine-compat` |

## Appliqué à une connexion et à une administration

**Connexion**
- Identifiant et mot de passe sur le même écran, `autocomplete="username webauthn"`. L'auto-remplissage est la voie principale des passkeys : c'est la mieux réussie en test ([FIDO](https://www.passkeycentral.org/design-guidelines/required-patterns/sign-in-with-a-passkey)).
- Ajouter un bouton secondaire « Utiliser une passkey », affiché seulement si le navigateur la gère. FIDO l'admet quand plusieurs méthodes coexistent.
- Échec : « Identifiant ou mot de passe incorrect », suivi des issues possibles. Une erreur de second facteur peut être plus précise [D].
- Lien magique lié au navigateur : dire **avant** l'envoi de l'ouvrir sur le même appareil, et prévoir « Renvoyer ».
- Mot de passe utilisé seul : [NIST 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) (08/2025) exige 15 caractères. Cette norme américaine ne s'impose pas, mais c'est la référence courante.

**Tableaux d'administration**
- `<table>` natif, bouton de tri dans l'en-tête, `aria-sort`, nom lisible en première colonne.
- Filtres dans un `<form method="get">`, étiquettes retirables, nombre de résultats annoncé, pagination.
- Audit : date absolue et fuseau.
- Actions en lot limitées à la page, avec bilan partiel. Modifier une fiche ouvre une page.
- Trois états vides distincts : jamais rempli, aucun résultat, erreur.

## Pratiques répandues que les preuves contredisent

- Six cases pour un code : exemple d'échec cité par le W3C si le collage ne les remplit pas.
- Valider pendant la frappe : plus lent, plus d'erreurs.
- Menu caché sur grand écran : utilisé dans 27 % des cas, contre 48 à 50 % s'il est visible ([NN/g, 2016](https://www.nngroup.com/articles/hamburger-menus/)).
- Confirmer partout : l'attention s'émousse.
- Règles de composition et changement périodique du mot de passe : interdits par NIST.
- « axe est vert, donc c'est accessible » : 57 % du volume de défauts selon [Deque](https://www.deque.com/automated-accessibility-testing-coverage/), éditeur de l'outil ; 37 à 41 % pour le meilleur outil selon [GOV.UK, 2017](https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/).

## Structure proposée

[Environ 1 000 essais d'agents](https://smashingmagazine.com/2026/12/how-make-design-system-documentation-ai-ready/) (zeroheight, 12/2026) : les échecs viennent surtout de réponses absentes ou vagues. [Atlassian](https://www.atlassian.com/blog/how-we-build/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice) (06/2026) : un fichier unique coûte environ 92 % de jetons de plus que l'accès à la demande.

1. **Une règle = une fiche courte** : identifiant (`UX-FORM-03`), DOIT / NE DOIT PAS / DEVRAIT, exceptions, bon et mauvais HTML, source, force, **moyen de vérification** (lint, axe, Playwright, humain).
2. **Les quatre guides de décision** en une page.
3. **Par composant** : états, touches exactes, destination du focus, combinaisons interdites, textes français et anglais.
4. **Des écrans modèles exécutables** : connexion, liste, fiche, suppression. Ils servent aussi de tests.
5. **Un `AGENTS.md` court** qui renvoie aux fiches, et un `llms.txt` généré. Pas de serveur MCP au départ.
6. **En CI** : lint des gabarits et mots bannis ; axe sur chaque état, avec `wcag22aa` activé, car axe-core laisse `target-size` désactivé par défaut ; Playwright pour le focus, le clavier, 320 px et l'absence de JavaScript.
7. **Relecture humaine** : sens des textes, ordre logique, écoute réelle au lecteur d'écran.

**Écriture française :** vouvoiement ; ni « Veuillez » ni « invalide » ; formules épicènes sans point médian (preuves faibles) ; nombres, dates et pluriels confiés à la bibliothèque de langue (« 0 compte », mais « 0 accounts »).

## Droit

Un petit projet libre auto-hébergé n'entre vraisemblablement pas dans l'EAA : la liste des produits et services est fermée, et les microentreprises de services sont exemptées. C'est ma lecture de la [directive](http://publications.europa.eu/resource/celex/32019L0882), qui ne mentionne pas le logiciel libre. En revanche, une collectivité qui déploie l'application [relève du RGAA](https://accessibilite.numerique.gouv.fr/obligations/champ-application/), progiciels web compris.

## Non vérifié et désaccords

- **Citation de la V4.1.1 :** dates annoncées contradictoires (16/12/2026 selon la NDA irlandaise, 22/01/2027 selon Deque).
- **Accès refusés (403), non contournés :** Légifrance, DGCCRF, site du DSFR (lu dans son dépôt GitHub). La transposition française de l'EAA n'est pas lue.
- **Non testé :** lecteurs d'écran, Firefox, Safari.
- **Aucune étude contrôlée trouvée :** palettes de commandes, squelettes, annuler contre confirmer, actions en lot.
- **Validation :** GOV.UK à l'envoi ; Baymard, NN/g et DSFR en ligne.
- **Champs :** GOV.UK et DSFR marquent les facultatifs, NN/g les obligatoires, Baymard les deux. Je propose « (facultatif) ».
- **Toasts :** Primer les déconseille, Carbon les admet.
- **`required` :** GOV.UK contre, DSFR pour. Je propose `required` avec `novalidate` sur le formulaire.
