# Pratiques UX pour applications web : état au 28 décembre 2026

Rapport détaillé, sujet par sujet. Public : les personnes qui écriront la partie UX du système de design.

**Force de la preuve**

| Marque | Sens |
|---|---|
| **[N]** | Exigence d'une norme (WCAG 2.2 A/AA sauf mention, NIST) |
| **[T]** | Observé en test, avec la taille ou les limites quand elles sont connues |
| **[C]** | Convention, avis d'expert ou choix d'un système de design |
| **[M]** | Mesuré pour ce rapport : Chrome 159, htmx 2.0.11 et 4.0.2, page locale. Aucun lecteur d'écran, aucun autre navigateur |
| **[D]** | Déduction de ce rapport, à valider |

Les pages sans date de publication ont été consultées le 28/12/2026.

## 0. Ce qui a changé récemment

- **htmx 4.0.0 est sorti le 28/08/2026** (4.0.2 le 18/11/2026). npm garde `latest` = 2.0.11 et `next` = 4.0.2, jusqu'à « début 2027 ». La branche 2 est maintenue « indéfiniment ». Trois changements touchent l'UX : les réponses 4xx et 5xx sont insérées par défaut, l'héritage des attributs devient explicite (`:inherited`), l'historique refait une requête au lieu de lire un instantané local. https://four.htmx.org/announcements/2026-08-28-htmx-4.0.0-is-released
- **EN 301 549 V4.1.1** (fondée sur WCAG 2.2 AA) a été publiée le 02/09/2026. Citation au Journal officiel de l'UE non trouvée, voir §9.
- **RGAA 5** : toujours « en cours de rédaction, publication prévue fin 2026 » sur le site officiel au 28/12/2026. La version en vigueur reste la 4.1.2.
- **WCAG 2.2** est aussi la norme ISO/IEC 40500:2025. WCAG 3.0 n'est qu'un brouillon (10/09/2026) : ne rien bâtir dessus.
- **NIST SP 800-63B-4** (août 2025) remplace la version 3 : 15 caractères au moins pour un mot de passe utilisé seul, le mail interdit comme canal « out-of-band ».

## 1. Navigation et orientation

| Règle | Force | Source |
|---|---|---|
| Chaque page a un `<title>` propre à son contenu, mis à jour à chaque changement d'URL. | [N] 2.4.2 | https://www.w3.org/TR/WCAG22/ |
| Les menus répétés gardent le même ordre partout. | [N] 3.2.3 | idem |
| Une page hors processus est atteignable par deux moyens au moins (menu et recherche, par exemple). | [N] 2.4.5 | idem |
| L'élément courant du menu porte `aria-current="page"`. | [T] faible, 5 séances | https://www.gatsbyjs.com/blog/2019-07-11-user-testing-accessible-client-routing/ (2019) |
| Sur grand écran, la navigation principale est visible, pas cachée derrière une icône. | [T] | https://www.nngroup.com/articles/hamburger-menus/ (2016) : menu caché utilisé dans 27 % des cas sur ordinateur, contre 48 à 50 % s'il est visible ou mixte ; sur mobile 57 % contre 86 % pour le mixte |
| Fil d'Ariane : hiérarchie et non historique, dernier élément non cliquable, jamais à la place du menu. GOV.UK s'arrête au parent, sans la page en cours. | [C] NN/g et GOV.UK, en désaccord | https://www.nngroup.com/articles/breadcrumbs/ (2018, revu 09/2026), https://design-system.service.gov.uk/components/breadcrumbs/ (page en cours retirée en 2020) |
| Le bouton Retour ramène à la page précédente dans l'état où elle a été vue. | [C] GOV.UK | https://design-system.service.gov.uk/patterns/question-pages/ |
| Toute URL poussée dans l'historique rend une page complète si on l'ouvre directement. | exigence d'htmx | https://four.htmx.org/docs.md |
| Filtre, tri, page et onglet sont dans l'URL. | [D] conséquence de la précédente | |

**Niveaux.** Aucune source ne donne de maximum prouvé. Proposition [D] : deux niveaux de menu, puis un fil d'Ariane à partir du troisième.

**Palette de commandes.** Aucune étude contrôlée trouvée ; les affirmations sur la découvrabilité viennent d'éditeurs. NN/g (18/10/2024) : un raccourci est un second chemin, sa découverte ne doit jamais être nécessaire. https://www.nngroup.com/articles/ui-accelerators/ — Règle : toute commande de la palette existe aussi à l'écran.

**Portail d'applications.** Un champ de filtre devient utile quand la liste dépasse l'écran [D].

## 2. Formulaires

### Quand valider : les sources divergent

| Source | Position | Preuve |
|---|---|---|
| GOV.UK, https://design-system.service.gov.uk/patterns/validation/ | Pas en quittant le champ. À l'envoi, sauf besoin démontré | Usage long sur des services réels ; demande encore des retours |
| Baymard, 09/01/2024, https://baymard.com/blog/inline-form-validation | Validation en ligne, jamais prématurée ; effacer l'erreur dès correction | Tests e-commerce |
| A List Apart, 01/09/2009, https://alistapart.com/article/inline-validation-in-web-forms/ | Après avoir quitté le champ | 22 personnes, 6 variantes. +22 % de réussite, −42 % de temps. Valider **pendant** la saisie allonge le temps et augmente les erreurs. Utile surtout pour les champs difficiles |
| NN/g, 03/02/2019, https://www.nngroup.com/articles/errors-forms-design-guidelines/ | En ligne, après le champ | Expertise |
| DSFR, https://github.com/GouvernementFR/dsfr/blob/main/src/dsfr/layout/pattern/forms/_part/doc/index.md | Champ par champ, alerte globale en complément | Convention |

**Synthèse proposée.** Validation à l'envoi par défaut. Une fois un champ en erreur, sa correction efface l'erreur. Contrôle en quittant le champ seulement si la règle est difficile à deviner (nom de groupe déjà pris, solidité du mot de passe). Jamais d'erreur avant la première saisie. Le consensus réel : ne pas valider trop tôt.

### Autres règles

| Règle | Force | Source |
|---|---|---|
| Label visible pour chaque champ ; un placeholder ne remplace ni le label ni l'aide. | [N] 3.3.2, [C] | https://www.nngroup.com/articles/form-design-placeholders/ (2014), DSFR |
| Aide courte, reliée par `aria-describedby`, sans lien. | [C] GOV.UK | https://design-system.service.gov.uk/components/text-input/ |
| L'erreur nomme le champ, en texte, et dit comment corriger. | [N] 3.3.1, 3.3.3 | WCAG |
| Récapitulatif en haut, au-dessus du `h1`, qui reçoit le focus ; un lien par champ ; même texte qu'à côté du champ ; titre de page préfixé « Erreur : ». | [C], messages testés en service réel | https://design-system.service.gov.uk/components/error-summary/ |
| La saisie est conservée après une erreur, sauf le mot de passe. | [C] GOV.UK, Primer | https://design-system.service.gov.uk/patterns/passwords/ |
| Ne pas redemander dans un même processus une information déjà donnée. | [N] 3.3.7 (exceptions : essentiel, sécurité, donnée périmée) | WCAG |
| `autocomplete` exact sur tout champ concernant la personne. | [N] 1.3.5 | WCAG |
| Collage permis partout ; pas de `maxlength` silencieux. | [C] GOV.UK ; NIST SHOULD pour le mot de passe | |
| Le bouton d'envoi n'est jamais désactivé parce que le formulaire est incomplet. | [C] GOV.UK, Primer, web.dev | https://primer.style/product/ui-patterns/saving/ |
| Double envoi traité côté serveur ; le client ignore le second clic. | [T] constaté par GOV.UK Notify | https://design-system.service.gov.uk/components/button/ |

**Obligatoire ou facultatif.** Divergence : GOV.UK et DSFR marquent les champs facultatifs (« (optionnel) »), NN/g marque les obligatoires, Baymard (02/10/2018, tests d'achat en ligne) les deux, et observe que la mention générale en haut est souvent ratée. Baymard précise que les formulaires courts sont peu touchés. Proposition : supprimer les champs facultatifs inutiles, puis « (facultatif) » dans le label ; dans un formulaire long et mélangé, marquer les deux. Rien sur l'écran de connexion.

**Attribut `required`.** GOV.UK le déconseille (bulles natives incohérentes) et reconnaît manquer de recherche sur les lecteurs d'écran ; le DSFR le demande. Compromis [D] : `required` sur le champ et `novalidate` sur le formulaire.

**Enregistrement.** Primer : explicite par défaut ; ne jamais mélanger explicite et automatique dans un formulaire ; pas d'automatique sur radios, cases et `<select>` natifs. NN/g (29/07/2018) : un interrupteur agit tout de suite, sinon utiliser une case. https://www.nngroup.com/articles/toggle-switch-guidelines/

**Formulaires longs.** Une question par page aide les usages rares ; GOV.UK admet de regrouper pour des usagers internes qui répètent la tâche. L'administration relève du second cas : une page, des groupes titrés, une seule zone d'enregistrement. Assistant par étapes seulement si une étape dépend de la précédente (relier une application).

**Gestionnaires de mots de passe.** Vrai `<form>`, un par fonction ; `username webauthn`, `current-password`, `new-password`, `one-time-code` ; `/.well-known/change-password`. https://web.dev/articles/sign-in-form-best-practices (2020), https://web.dev/articles/change-password-url (2020)

## 3. Authentification

### Passkeys

- L'auto-remplissage donne le meilleur succès ; beaucoup de gens ne voient pas un bouton dédié ou ont oublié leur passkey. **[T]** FIDO Alliance, tests répétés, dont des personnes aveugles ou malvoyantes en 2023. La même page admet un bouton quand plusieurs méthodes coexistent ou quand l'auto-remplissage manque. https://www.passkeycentral.org/design-guidelines/required-patterns/sign-in-with-a-passkey
- Les chiffres « 200 % plus rapide » et « 400 % de réussite en plus » de cette page viennent d'un membre : ne pas les reprendre comme preuve indépendante.
- Prise en charge de l'auto-remplissage (passkeys.dev, 21/09/2026) : Chrome 108+, Safari 16.1+, Firefox 122+ sur ordinateur. **Firefox Android n'est pas listé avec une version**. Sous Ubuntu, dépend d'extensions. https://passkeys.dev/device-support/
- Gestion : plusieurs passkeys, nom modifiable, dates de création et de dernière utilisation, avertir avant de supprimer la dernière. Supprimer côté serveur ne supprime pas chez le fournisseur ; la Signal API aide quand elle existe. https://web.dev/articles/passkey-management (15/05/2025)
- Proposer d'en créer une juste après une connexion par mot de passe ou depuis un autre appareil. https://passkeys.dev/docs/use-cases/bootstrapping/

### Codes et mots de passe

- **Un seul champ pour le TOTP.** La page Understanding de 3.3.8 prend comme exemple d'échec six cases où coller le code n'en remplit qu'une. **[N]** https://www.w3.org/WAI/WCAG22/Understanding/accessible-authentication-minimum.html
- Chaque étape de l'authentification, récupération comprise, doit avoir un chemin sans mémorisation ni recopie. **[N]** 3.3.8. Exemptés : reconnaissance d'objets, contenu personnel non textuel.
- `inputmode="numeric"`, jamais `type="number"`. Accepter espaces et tirets. https://web.dev/articles/sms-otp-form
- NIST : gestionnaires autorisés (SHALL), affichage du mot de passe (SHOULD), pas de règle de composition ni de changement périodique (SHALL NOT), dire combien de temps attendre en cas de limitation. https://pages.nist.gov/800-63-4/sp800-63b.html
- **Longueur du mot de passe :** NIST exige 15 caractères pour un mot de passe utilisé seul (8 s'il s'accompagne d'un second facteur). NIST ne s'impose pas ici, mais c'est la référence citée partout.

### Lien magique

- NIST interdit le mail comme second canal d'authentification.
- NN/g (25/06/2023) : changer d'application pour lire son mail a un coût ; proposer aussi une autre méthode. https://www.nngroup.com/articles/passwordless-accounts/
- Un lien lié au navigateur échoue si le mail est ouvert sur le téléphone. Le dire **avant** l'envoi et sur la page d'échec, avec un bouton pour renvoyer. [D]

### Erreurs et découverte des comptes

- OWASP : même réponse et même durée que le compte existe, soit désactivé ou soit verrouillé, code HTTP compris. Modèle : « If that email address is in our database, we will send you an email… » https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
- OWASP reconnaît le coût pour l'usager honnête. Compensation : le message générique donne toujours les issues (mot de passe oublié, lien magique, contacter la personne qui administre).
- Une erreur de **second** facteur peut être précise : le premier est déjà prouvé. [D]
- DSFR : pas d'erreur sur le champ, une alerte sur « le couple ». https://github.com/GouvernementFR/dsfr/blob/main/src/dsfr/layout/page/login/_part/doc/index.md

### Preuve récente (« step-up »)

OWASP : redemander un authentificateur déjà lié au compte pour les actions critiques, sans gêner inutilement. Règles proposées [D] : dire pourquoi (« Confirmez que c'est vous pour supprimer ce compte »), proposer d'abord la méthode la plus récente, demander le seul facteur manquant, revenir à l'action avec la saisie intacte.

### Codes de secours

Afficher une fois, avec Copier, Télécharger et Imprimer ; case « J'ai enregistré ces codes » avant de continuer ; afficher ensuite le nombre restant. [C]

## 4. Retour et état du système

| Durée | À faire | Source |
|---|---|---|
| < 1 s | Rien : un indicateur furtif gêne | NN/g, Primer |
| 1 à 3 s | Indicateur près de l'élément concerné | Primer |
| 3 à 10 s | Progression réelle si possible, sinon indicateur et texte | Primer ; NN/g dit 2 à 10 s |
| > 10 s | Progression, possibilité d'interrompre ou tâche de fond avec notification | NN/g, Primer |

Sources : https://www.nngroup.com/articles/response-times-3-important-limits/ (1993, fondé sur des travaux de perception), https://www.nngroup.com/articles/progress-indicators/ (2014), https://primer.style/product/ui-patterns/loading/. Le squelette sert au chargement d'une page entière, pas d'un module (NN/g, 04/06/2023, https://www.nngroup.com/articles/skeleton-screens/). Aucune preuve solide trouvée qu'il fasse paraître l'attente plus courte. En rendu serveur, il a rarement un usage.

**Mise à jour optimiste.** Peu de preuves. Réserver aux actions réversibles et presque toujours réussies ; jamais pour droits, facteurs ou sessions. [D]

**Toasts.** Primer : « not recommended for use » (durée, ordre du DOM, clavier, zoom, message perdu). https://primer.style/accessibility/patterns/accessible-notifications-and-messages/ — Carbon les admet, persistants s'ils portent une action. NN/g (17/01/2024) : mauvais choix pour une erreur ; une personne testée a attendu cinq minutes après avoir raté un message. GOV.UK signale que même ses bannières sont souvent manquées. **[N]** 4.1.3 : un message d'état est annoncé sans prendre le focus.

État de l'art du 31 décembre 2026 : aucune étude trouvée qui compare l'emplacement ou la durée des toasts dans une application web, seulement des conventions, qui se contredisent (Material et GitLab en bas, Carbon et PatternFly en haut à droite). Le document explicatif de WCAG 2.2.1 admet un message qui part seul si l'information se trouve ailleurs. https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html — Primer les déconseille toujours. https://primer.style/accessibility/toasts/

**Expiration de session.** **[N]** 2.2.1 : prévenir et laisser au moins 20 s pour prolonger d'un geste simple, dix fois au moins, sauf limite supérieure à 20 h ou essentielle. HMRC prévient deux minutes avant. https://design.tax.service.gov.uk/hmrc-design-patterns/service-timeout/ — Une session courte d'administration doit donc avertir. L'application aux codes et liens temporaires n'est pas tranchée dans le texte lu.

**Panne réseau.** htmx émet un événement et n'affiche rien (`htmx:sendError` en v2, `htmx:error` en v4). La v2 n'a pas de délai maximal par défaut, la v4 a 60 s (lu dans le code). Prévoir un seul gestionnaire global qui écrit dans une zone visible, garde la saisie et propose « Réessayer ».

## 5. Actions sensibles

- **[N]** 3.3.4 : si une action modifie ou supprime des données de l'usager, elle est réversible, **ou** vérifiée, **ou** confirmée.
- **[T]** SOUPS 2014 (Bravo-Lillo et al.) : l'habitude divise par trois la part des personnes qui remarquent un changement dans un dialogue répété. Seules les variantes qui forcent à **interagir avec le contenu concerné** y résistent. Appui indirect à la saisie du nom. https://usenix.org/conference/soups2014/proceedings/presentation/bravo-lillo
- **[C]** NN/g (18/02/2018, revu 08/2026) : confirmation seulement pour le grave ou l'irréversible, objet nommé, conséquence décrite, pas de « Oui » par défaut, geste inhabituel si très grave. https://www.nngroup.com/articles/confirmation-dialog/
- **[C]** Annuler plutôt qu'avertir : argument classique (https://alistapart.com/article/neveruseawarning), sans comparaison contrôlée trouvée.
- **[C]** APG : dans un dialogue irréversible, focus initial sur l'action la moins destructrice. https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

| Cas | Choix |
|---|---|
| Retirer d'un groupe, fermer une session | Agir, message en ligne, « Annuler » si le retour est vrai ; sinon confirmation simple |
| Désactiver un compte | Confirmation qui nomme la personne et dit : sessions fermées, jetons révoqués. Proposer cette voie avant la suppression |
| Supprimer un compte ou une application, régénérer un secret | Page dédiée, saisie de l'identifiant, preuve récente |
| Retirer sa dernière méthode renforcée | Bloquer ou exiger d'en ajouter une autre, et le dire |
| Dernier administrateur actif | Action impossible, avec l'explication à côté |

## 6. Dialogue, tiroir, popover ou page

- Modale : interruption justifiée, interactions simples et peu nombreuses (NN/g 2017 ; DSFR).
- NN/g (03/04/2022) déconseille la modale pour l'édition poussée depuis un tableau : elle cache les lignes voisines, consultées sans cesse en test. https://www.nngroup.com/articles/data-tables/
- `<dialog>` natif avec `showModal()` : focus géré par le navigateur, `autofocus` pour le choisir. Popover API et commandes d'invocation sont « Baseline 2025, newly available » (MDN) : prévoir un repli. https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog
- **[N]** 1.4.13 : un contenu au survol ou au focus se ferme sans bouger, reste survolable et persiste. Une infobulle ne porte jamais une information indispensable.
- Règle simple [D] : s'il faut une URL, plus de trois champs ou un résumé d'erreurs, c'est une page. Chaque dialogue a une page équivalente, ce qui règle aussi l'usage sans JavaScript.

## 7. Tableaux et listes

| Règle | Force | Source |
|---|---|---|
| `<table>`, `<caption>`, en-têtes `<th scope>` ; pas de rôle `grid` pour de la lecture. | [C] fort | https://adrianroselli.com/2020/11/under-engineered-responsive-tables.html (testé avec des usagers ; mise à jour 10/2026) |
| Tri : bouton dans l'en-tête, `aria-sort` sur la seule colonne triée. | [C] APG | https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/ |
| Première colonne : un nom lisible, jamais un identifiant technique. | [C] NN/g | |
| Filtres visibles, étiquettes retirables, « Tout effacer ». Tri et filtre portent sur toute la liste et ramènent à la page 1. | [C] MOJ, GOV.UK | https://design-patterns.service.justice.gov.uk/components/filter/ , https://design-system.service.gov.uk/components/pagination/ |
| Nombre de résultats annoncé dans une zone `role="status"` présente dès le chargement. | [N] 4.1.3 | technique ARIA22 |
| Pagination, numéro de page dans le `<title>`. Pas de défilement infini automatique. | [C] GOV.UK : gêne au clavier | |
| Petit écran : défilement horizontal dans un conteneur focalisable, ou liste. | [N] 1.4.10 autorise deux dimensions pour les tableaux, pas pour chaque cellule | |

**Pagination ou « Afficher plus ».** NN/g (04/09/2022) : aucune solution toujours supérieure. Pour retrouver un compte ou un événement, la pagination donne position et URL.

**Actions en lot.** Sources minces. Proposition [D] : cases à gauche, barre affichant le nombre, « tout sélectionner » limité à la page et le disant, bilan partiel (« 8 comptes désactivés, 1 refusé : dernier administrateur »).

**États vides.** Trois cas distincts : jamais rempli (expliquer et proposer l'action), aucun résultat (rappeler les filtres, proposer de les effacer), erreur (dire quoi faire). https://primer.style/product/ui-patterns/empty-states/ , https://www.nngroup.com/articles/empty-state-interface-design/ (2021 : ne jamais afficher « aucun résultat » pendant le chargement).

**Cellule vide.** Divergence : DSFR écrit « N/A », Primer n'affiche aucun caractère. Proposition : un mot utile (« Jamais », « Aucun ») plutôt qu'un vide.

## 8. Écriture

- **Vouvoiement**, comme le DSFR. Convention, pas de preuve comparative trouvée.
- Bouton : verbe à l'infinitif et objet (« Désactiver le compte »). DSFR : éviter « Valider » et « Envoyer » seuls. Jamais « Oui / Non » ni « OK ».
- Erreur : GOV.UK bannit « please », « sorry », « valid/invalid », « oops » ; messages testés dans des services réels. Transposition [D] : pas de « Veuillez », « Désolé », « invalide », « Oups ». « Saisissez votre adresse mail », pas « Champ invalide ». https://design-system.service.gov.uk/components/error-message/
- Accents sur les majuscules, pas de texte tout en capitales dans le HTML (mal lu par les synthèses vocales, poster Paris-Saclay 2021).

### Typographie et formats français [M]

Ce que produit la bibliothèque standard (`Intl`, Node 26) :

| Donnée | Français |
|---|---|
| 1234567.8 | `1 234 567,8` avec espace fine insécable (U+202F) |
| 13,7 % | espace insécable (U+00A0) avant `%` |
| Date et heure | `28 décembre 2026 à 14:05` |
| Pluriel de 0 | singulier en français (« 0 compte »), pluriel en anglais (« 0 accounts ») |

- Laisser la bibliothèque de langue formater nombres, dates et pluriels ; ne jamais assembler une phrase par morceaux.
- Espace insécable avant `:` et dans « », espace (fine) insécable avant `;` `!` `?`. L'usage québécois diffère (pas d'espace avant ces trois-là). Aucun texte officiel français trouvé en ligne.
- Date relative : ajouter la date exacte dans `<time datetime>`. Journal d'audit : date absolue et fuseau. [D]

### Écriture inclusive

- Consensus des sources lues : mots épicènes, formulation générique (« les comptes », « la personne »), doublets ; le point médian est mal oralisé et gêne une partie des personnes dyslexiques. Sources faibles : poster de Paris-Saclay (2021, https://www.universite-paris-saclay.fr/sites/default/files/media/2021-05/handiversite-poster-ecritureinclusive.pdf).
- Nuance : selon des psycholinguistes cités par le CNRS, le ralentissement dû au point médian est léger et passager chez les lecteurs étudiés. https://lejournal.cnrs.fr/print/3688 (05/02/2024)
- Règle : reformuler d'abord, pas de point médian dans l'interface.

### Longueur des traductions

W3C, d'après IBM : de l'anglais vers les langues européennes, jusqu'à 10 caractères, 200 à 300 % ; 11 à 20, 180 à 200 % ; plus de 70, 130 %. Moyennes anciennes, à prendre comme ordre de grandeur. https://www.w3.org/International/articles/article-text-size — Règle vérifiable : chaque écran passe avec des libellés doublés, à 320 px, sans texte coupé.

## 9. Accessibilité en usage

### Critères souvent oubliés, vérifiés dans WCAG 2.2

| Critère | Niveau | Pour ces applications |
|---|---|---|
| 2.1.4 Raccourcis à un caractère | A | Désactivables, ou modifiables avec Ctrl/Alt, ou actifs seulement au focus. **Les suites comme `g` puis `a`, et `/` ou `?`, sont concernées** (Understanding) |
| 2.4.11 Focus non masqué | AA | En-tête collant et barre d'actions ne couvrent pas entièrement l'élément au focus |
| 2.5.7 Glisser | AA | Toujours une solution sans glisser |
| 2.5.8 Taille de cible | AA | 24 × 24 px CSS ; exceptions : espacement, équivalent, dans une phrase, navigateur, essentiel |
| 3.2.6 Aide cohérente | A | N'oblige pas à fournir une aide ; si elle est répétée, même ordre |
| 3.3.7 Saisie redondante | A | Voir §2 |
| 3.3.8 Authentification accessible | AA | Voir §3 |
| 4.1.3 Messages d'état | AA | `role="status"` préexistant |
| 2.3.3 Animation | **AAA** | Non exigé en AA ; respecter quand même `prefers-reduced-motion` |

GitHub offre un interrupteur « Character keys » : bon modèle. https://docs.github.com/en/account-and-profile/how-tos/account-settings/managing-accessibility-settings

### Focus après une mise à jour partielle

**Mesures [M], identiques en v2 et v4 sauf mention :**

| Situation | Focus après l'échange |
|---|---|
| L'élément au focus a un `id` et revient avec le même `id` | Conservé |
| Il n'a pas d'`id`, ou ne revient pas | **Perdu (`body`)** |
| Le fragment contient `<h2 tabindex="-1" autofocus>` | Va sur le titre |
| Bouton désactivé pendant la requête | Conservé en v2 (`hx-disabled-elt`), **perdu en v4** (`hx-disable`) |
| Réponse 422 | Non insérée en v2, insérée en v4 |
| `innerMorph` en v4, sans `id` | Conservé |
| `<title>` dans la réponse | Titre de page mis à jour |

`<div tabindex="-1" autofocus>` prend aussi le focus sur une page complète : **le même HTML serveur sert donc avec et sans htmx**. Déclencher un seul `autofocus` par réponse.

**Où envoyer le focus.** Cinq séances de test avec Fable (2019) : un titre fonctionne mieux qu'un conteneur ; revenir en haut est pénible ; une annonce seule ne sert pas les personnes voyantes au clavier ou en zoom. Preuve qualitative, petite, ancienne, mais la seule trouvée. WebAIM (n = 1 539, fin 2023) : 71,6 % des usagers de lecteurs d'écran parcourent d'abord par titres.

### Zones d'annonce

- La zone existe avant le message. Technique ARIA22, https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22 ; ajouter `aria-atomic="true"`.
- Mettre à jour le **contenu** de la zone, jamais remplacer la zone elle-même.
- Pas de zone d'annonce sur un rechargement complet (Access42, https://access42.net/quand-utiliser-live-regions-aria/). Ni zone d'annonce ni déplacement de focus en double pour le même message [D].

### Droit : état au 28/12/2026

| Texte | Situation | Concerne un petit projet libre ? |
|---|---|---|
| Directive (UE) 2019/882 (EAA), applicable depuis le 28/06/2025 | Liste fermée : certains matériels et systèmes d'exploitation ; communications électroniques, accès aux médias audiovisuels, transport de voyageurs, banque de détail, livres numériques, commerce en ligne. Art. 4 §5 : microentreprises de services exemptées (moins de 10 personnes et 2 M€ de chiffre d'affaires ou de bilan) | **Vraisemblablement non** [D] : un logiciel auto-hébergé ne figure pas dans la liste. Le texte ne parle pas de logiciel libre. Un service hébergé payant vendu à des consommateurs changerait l'analyse (commerce en ligne) |
| Art. 47 de la loi du 11/02/2005, RGAA 4.1.2 | Organismes publics et assimilés, entreprises de plus de 250 M€ de chiffre d'affaires en France. Intranets et progiciels web compris. Exclut les organismes privés sans but lucratif hors services essentiels | **Pas l'auteur, mais l'utilisateur** : une collectivité qui déploie l'application doit la rendre conforme |
| EN 301 549 | V3.2.1 (WCAG 2.1 AA) reste citée ; V4.1.1 (WCAG 2.2 AA) publiée, citation non trouvée. Dates annoncées contradictoires : 16/12/2026 (NDA Irlande), 22/01/2027 (Deque) | Viser WCAG 2.2 AA couvre le volet web des deux |
| RGAA 5 | Attendu ; environ 40 critères de plus, notion de défaut bloquant qui rend « non conforme » quel que soit le taux, décret attendu en 2027 (Blog du Modérateur, d'après la DINUM) | Raison de plus de tester les parcours essentiels au clavier |

Sources : http://publications.europa.eu/resource/celex/32019L0882 ; https://accessibilite.numerique.gouv.fr/obligations/champ-application/ ; https://nda.ie/news/en301549-published ; https://www.deque.com/blog/en-301-549-v4-1-1-is-final-what-changed-what-it-means-and-what-you-should-do/ ; https://www.blogdumoderateur.com/accessibilite-numerique-version-5-rgaa/ ; https://entreprendre.service-public.gouv.fr/actualites/A18669 (27/11/2025). Ceci n'est pas un avis juridique.

Conseil : publier une page d'accessibilité honnête (critères testés, limites connues, contact) sans afficher « conforme RGAA » sans audit.

## 10. Documenter pour que ce soit appliqué

### Ce que montrent les essais

- **Smashing Magazine / zeroheight, 12/2026**, environ 1 000 essais d'agents sur des documentations réelles : les échecs viennent plus de l'**écriture** que du format. Écrire la force de chaque règle, les combinaisons interdites, les touches exactes. « Accessible au clavier » ne sert à rien. Un score de lisibilité par machine ne prédit pas la réussite (44 % et tout réussi). Auteur salarié d'un éditeur, un essai par système. https://smashingmagazine.com/2026/12/how-make-design-system-documentation-ai-ready/
- **Atlassian, 02/06/2026** : contenu structuré servi à la demande : +4,9 % de code exact, −11 % d'erreurs, −34 % de temps par rapport à l'absence de serveur MCP. Gains réels mais modestes. https://www.atlassian.com/blog/ai-at-work/teaching-ai-to-speak-our-design-language
- **Atlassian, 15/06/2026** : un fichier unique `DESIGN.md` consomme environ 92 % de jetons de plus que l'accès à la demande et pousse à recréer les composants. Les règles de lint, elles, ne coûtent aucun jeton. « Pas concluant », dit l'article. https://www.atlassian.com/blog/how-we-build/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice
- Exemples : `llms.txt` de htmx 4, Cloudscape, Ant Design, CMS (États-Unis) ; Modern Web Guidance de Chrome (compétences pour agents). GOV.UK et Primer : aucun `llms.txt` à la racine (404 le 28/12/2026).

### Ce que l'automatique voit et ne voit pas

- Deque (2021, éditeur d'axe) : 57 % du **volume** de défauts détectable. GOV.UK (24/02/2017) : sur 143 barrières posées, le meilleur outil en trouve 37 à 41 %, et 29 % échappent aux dix outils. Les deux mesures ne comptent pas la même chose. https://www.deque.com/automated-accessibility-testing-coverage/ , https://accessibility.blog.gov.uk/2017/02/24/what-we-found-when-we-tested-tools-on-the-worlds-least-accessible-webpage/
- **axe-core 4.14 laisse `target-size` désactivé par défaut** : activer l'étiquette `wcag22aa`. https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md

| Vérifiable par | Exemples |
|---|---|
| Lint des gabarits | label, `autocomplete`, `novalidate`, `hx-push-url` sans vraie URL, `hx-confirm` interdit, mots bannis, texte hors fichier de langue |
| axe dans Playwright, sur **chaque état** | contraste, noms, `aria-*`, taille de cible |
| Test Playwright écrit à la main | focus après échange, `Échap`, retour, titre, parcours sans JavaScript, 320 px, libellés doublés |
| Une personne seulement | sens des libellés, clarté d'une erreur, ordre logique, charge mentale, écoute réelle au lecteur d'écran, choix entre dialogue et page |

## 11. Non vérifié et limites

- Citation d'EN 301 549 V4.1.1 au JOUE : aucune trouvée ; EUR-Lex a renvoyé une page vide et n'a pas été consulté directement.
- Légifrance, le site du DSFR, la DGCCRF ont refusé l'accès automatisé (403), sans contournement. Le DSFR a été lu dans son dépôt public GitHub. L'article du code de la consommation transposant l'EAA n'a pas été lu.
- Rien n'a été testé avec un lecteur d'écran, ni dans Firefox ou Safari.
- Page de Baymard sur « Afficher plus » : contenu non accessible, seul un bandeau a été lu.
- Pas d'étude contrôlée trouvée pour : palettes de commandes, squelettes, annuler contre confirmer, actions en lot, saisie du nom pour confirmer.
- Beaucoup de tests publics portent sur l'achat en ligne ou les démarches publiques, pas sur l'administration technique.
