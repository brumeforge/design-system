# Graphique

Montrer comment une mesure évolue, se répartit ou se compare dans le temps.

<!-- Autres noms : chart barres courbes lignes histogramme distribution heatmap grille plot dataviz -->

- **À employer** quand la forme compte plus que chaque valeur : une hausse, un pic, un creux, une habitude.
- **Prendre plutôt** un [tableau](table.md) quand on cherche une valeur précise, une phrase pour deux ou trois nombres.

L'application écrit un tableau. `charts.js` le dessine, et « Voir en tableau » le rend. Il est à part de `brume.js`, pour les seules pages qui ont des graphiques :

```html
<script src="/static/brume/charts.js"></script>
```

## Exemple

Des barres : combien, à chaque période. Les parties d'un même total s'empilent.

```html demo
<figure class="chart" data-chart="bars">
  <figcaption>
    <h3>Requêtes par jour</h3>
    <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Requêtes par jour, en tableau">
    <table>
      <thead>
        <tr><th scope="col">Jour</th><th scope="col">Réussies</th><th scope="col" data-series="fail">En échec</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="14 déc."><a href="?day=2026-12-14">lundi 14 décembre</a></th><td data-value="15859">15 859</td><td data-value="31">31</td></tr>
        <tr><th scope="row" data-short="15 déc."><a href="?day=2026-12-15">mardi 15 décembre</a></th><td data-value="16212">16 212</td><td data-value="28">28</td></tr>
        <tr><th scope="row" data-short="16 déc."><a href="?day=2026-12-16">mercredi 16 décembre</a></th><td data-value="14640">14 640</td><td data-value="340">340</td></tr>
        <tr><th scope="row" data-short="17 déc."><a href="?day=2026-12-17">jeudi 17 décembre</a><small>Version 2.4</small></th><td data-value="12093">12 093</td><td data-value="1117">1 117</td></tr>
        <tr><th scope="row" data-short="18 déc."><a href="?day=2026-12-18">vendredi 18 décembre</a></th><td data-value="14425">14 425</td><td data-value="45">45</td></tr>
        <tr><th scope="row" data-short="19 déc."><a href="?day=2026-12-19">samedi 19 décembre</a></th><td data-value="10106">10 106</td><td data-value="14">14</td></tr>
        <tr><th scope="row" data-short="20 déc."><a href="?day=2026-12-20">dimanche 20 décembre</a></th><td data-value="10632">10 632</td><td data-value="18">18</td></tr>
        <tr><th scope="row" data-short="21 déc."><a href="?day=2026-12-21">lundi 21 décembre</a></th><td data-value="15610">15 610</td><td data-value="30">30</td></tr>
        <tr><th scope="row" data-short="22 déc."><a href="?day=2026-12-22">mardi 22 décembre</a></th><td data-value="15894">15 894</td><td data-value="26">26</td></tr>
        <tr><th scope="row" data-short="23 déc."><a href="?day=2026-12-23">mercredi 23 décembre</a></th><td data-value="16777">16 777</td><td data-value="33">33</td></tr>
        <tr><th scope="row" data-short="24 déc."><a href="?day=2026-12-24">jeudi 24 décembre</a></th><td data-value="13019">13 019</td><td data-value="21">21</td></tr>
        <tr><th scope="row" data-short="25 déc."><a href="?day=2026-12-25">vendredi 25 décembre</a></th><td data-value="8101">8 101</td><td data-value="9">9</td></tr>
        <tr><th scope="row" data-short="26 déc."><a href="?day=2026-12-26">samedi 26 décembre</a></th><td data-value="8248">8 248</td><td data-value="12">12</td></tr>
        <tr><th scope="row" data-short="27 déc."><a href="?day=2026-12-27">dimanche 27 décembre</a></th><td data-value="9025">9 025</td><td data-value="15">15</td></tr>
        <tr data-partial><th scope="row" data-short="28 déc."><a href="?day=2026-12-28">lundi 28 décembre (en cours)</a></th><td data-value="6510">6 510</td><td data-value="10">10</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

## Variantes et états

**Courbes.** Comment une ou plusieurs mesures évoluent. Une valeur qui manque interrompt la ligne. `data-limit` trace un objectif, dont le `<caption>` donne le texte.

```html demo
<figure class="chart" data-chart="lines" data-unit="ms" data-limit="400" data-missing="sans mesure">
  <figcaption>
    <h3>Temps de réponse</h3>
    <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Temps de réponse, en tableau">
    <table>
      <caption>Objectif : 400 ms</caption>
      <thead>
        <tr><th scope="col">Jour</th><th scope="col">95 % des requêtes</th><th scope="col">Médiane</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="14 déc.">lundi 14 décembre</th><td data-value="212">212 ms</td><td data-value="92">92 ms</td></tr>
        <tr><th scope="row" data-short="15 déc.">mardi 15 décembre</th><td data-value="208">208 ms</td><td data-value="90">90 ms</td></tr>
        <tr><th scope="row" data-short="16 déc.">mercredi 16 décembre</th><td data-value="236">236 ms</td><td data-value="97">97 ms</td></tr>
        <tr><th scope="row" data-short="17 déc.">jeudi 17 décembre</th><td data-value="431">431 ms</td><td data-value="128">128 ms</td></tr>
        <tr><th scope="row" data-short="18 déc.">vendredi 18 décembre</th><td data-value="284">284 ms</td><td data-value="104">104 ms</td></tr>
        <tr><th scope="row" data-short="19 déc.">samedi 19 décembre</th><td data-value="205">205 ms</td><td data-value="88">88 ms</td></tr>
        <tr><th scope="row" data-short="20 déc.">dimanche 20 décembre</th><td data-value="199">199 ms</td><td data-value="86">86 ms</td></tr>
        <tr><th scope="row" data-short="21 déc.">lundi 21 décembre</th><td data-value="210">210 ms</td><td data-value="91">91 ms</td></tr>
        <tr><th scope="row" data-short="22 déc.">mardi 22 décembre</th><td></td><td></td></tr>
        <tr><th scope="row" data-short="23 déc.">mercredi 23 décembre</th><td></td><td></td></tr>
        <tr><th scope="row" data-short="24 déc.">jeudi 24 décembre</th><td data-value="214">214 ms</td><td data-value="93">93 ms</td></tr>
        <tr><th scope="row" data-short="25 déc.">vendredi 25 décembre</th><td data-value="188">188 ms</td><td data-value="84">84 ms</td></tr>
        <tr><th scope="row" data-short="26 déc.">samedi 26 décembre</th><td data-value="191">191 ms</td><td data-value="85">85 ms</td></tr>
        <tr><th scope="row" data-short="27 déc.">dimanche 27 décembre</th><td data-value="196">196 ms</td><td data-value="87">87 ms</td></tr>
        <tr data-partial><th scope="row" data-short="28 déc.">lundi 28 décembre (en cours)</th><td data-value="204">204 ms</td><td data-value="90">90 ms</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**À côté de la période précédente.** `data-series="previous"` : un trait en travers de chaque barre, ou une courbe en tirets.

```html demo
<figure class="chart" data-chart="bars" data-unit="€">
  <figcaption>
    <h3>Dépenses par mois</h3>
    <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Dépenses par mois, en tableau">
    <table>
      <thead>
        <tr><th scope="col">Mois</th><th scope="col">2026</th><th scope="col" data-series="previous">2025</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="janv.">janvier 2026</th><td data-value="1610">1 610 €</td><td data-value="1580">1 580 €</td></tr>
        <tr><th scope="row" data-short="févr.">février 2026</th><td data-value="1545">1 545 €</td><td data-value="1490">1 490 €</td></tr>
        <tr><th scope="row" data-short="mars">mars 2026</th><td data-value="1390">1 390 €</td><td data-value="1420">1 420 €</td></tr>
        <tr><th scope="row" data-short="avr.">avril 2026</th><td data-value="1322">1 322 €</td><td data-value="1295">1 295 €</td></tr>
        <tr><th scope="row" data-short="mai">mai 2026</th><td data-value="1348">1 348 €</td><td data-value="1410">1 410 €</td></tr>
        <tr><th scope="row" data-short="juin">juin 2026</th><td data-value="1405">1 405 €</td><td data-value="1380">1 380 €</td></tr>
        <tr><th scope="row" data-short="juil.">juillet 2026</th><td data-value="2060">2 060 €</td><td data-value="1870">1 870 €</td></tr>
        <tr><th scope="row" data-short="août">août 2026</th><td data-value="1985">1 985 €</td><td data-value="1905">1 905 €</td></tr>
        <tr><th scope="row" data-short="sept.">septembre 2026</th><td data-value="1475">1 475 €</td><td data-value="1440">1 440 €</td></tr>
        <tr><th scope="row" data-short="oct.">octobre 2026</th><td data-value="1366">1 366 €</td><td data-value="1420">1 420 €</td></tr>
        <tr><th scope="row" data-short="nov.">novembre 2026</th><td data-value="1420">1 420 €</td><td data-value="1455">1 455 €</td></tr>
        <tr data-partial><th scope="row" data-short="déc.">décembre 2026 (en cours)</th><td data-value="1190">1 190 €</td><td data-value="1690">1 690 €</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Valeurs négatives.** Les barres descendent sous zéro. Rien à ajouter.

```html demo
<figure class="chart" data-chart="bars" data-unit="€">
  <figcaption>
    <h3>Ce qu’il reste par mois</h3>
    <p>Versements moins dépenses</p>
    <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Ce qu’il reste par mois, en tableau">
    <table>
      <thead>
        <tr><th scope="col">Mois</th><th scope="col">Reste</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="janv.">janvier 2026</th><td data-value="295">295 €</td></tr>
        <tr><th scope="row" data-short="févr.">février 2026</th><td data-value="360">360 €</td></tr>
        <tr><th scope="row" data-short="mars">mars 2026</th><td data-value="515">515 €</td></tr>
        <tr><th scope="row" data-short="avr.">avril 2026</th><td data-value="583">583 €</td></tr>
        <tr><th scope="row" data-short="mai">mai 2026</th><td data-value="557">557 €</td></tr>
        <tr><th scope="row" data-short="juin">juin 2026</th><td data-value="500">500 €</td></tr>
        <tr><th scope="row" data-short="juil.">juillet 2026</th><td data-value="-155">−155 €</td></tr>
        <tr><th scope="row" data-short="août">août 2026</th><td data-value="-80">−80 €</td></tr>
        <tr><th scope="row" data-short="sept.">septembre 2026</th><td data-value="430">430 €</td></tr>
        <tr><th scope="row" data-short="oct.">octobre 2026</th><td data-value="539">539 €</td></tr>
        <tr><th scope="row" data-short="nov.">novembre 2026</th><td data-value="485">485 €</td></tr>
        <tr data-partial><th scope="row" data-short="déc.">décembre 2026 (en cours)</th><td data-value="715">715 €</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Distribution.** Le cas général, ou quelques exceptions ? Une barre par tranche, sans espace entre elles.

```html demo
<figure class="chart" data-chart="histogram">
  <figcaption>
    <h3>Répartition des temps de réponse</h3>
    <p>Requêtes de la semaine</p>
    <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Répartition des temps de réponse, en tableau">
    <table>
      <thead>
        <tr><th scope="col">Durée</th><th scope="col">Requêtes</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="0">0 à 50 ms</th><td data-value="4120">4 120</td></tr>
        <tr><th scope="row" data-short="50">50 à 100 ms</th><td data-value="21800">21 800</td></tr>
        <tr><th scope="row" data-short="100">100 à 150 ms<small>Médiane</small></th><td data-value="38400">38 400</td></tr>
        <tr><th scope="row" data-short="150">150 à 200 ms</th><td data-value="24100">24 100</td></tr>
        <tr><th scope="row" data-short="200">200 à 250 ms</th><td data-value="11600">11 600</td></tr>
        <tr><th scope="row" data-short="250">250 à 300 ms</th><td data-value="6300">6 300</td></tr>
        <tr><th scope="row" data-short="300">300 à 350 ms<small>95 %</small></th><td data-value="3900">3 900</td></tr>
        <tr><th scope="row" data-short="350">350 à 400 ms</th><td data-value="2100">2 100</td></tr>
        <tr><th scope="row" data-short="400">400 à 450 ms</th><td data-value="1240">1 240</td></tr>
        <tr><th scope="row" data-short="450">450 à 500 ms</th><td data-value="760">760</td></tr>
        <tr><th scope="row" data-short="500">500 à 550 ms</th><td data-value="540">540</td></tr>
        <tr><th scope="row" data-short="550 +">550 ms et plus</th><td data-value="410">410</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Grille.** À quel moment ? Deux entrées, comme les jours et les heures : plus c'est foncé, plus il y en a.

```html demo
<figure class="chart" data-chart="heat" data-unit="requêtes par heure" data-less="Moins" data-more="Plus">
  <figcaption>
    <h3>Quand le service est utilisé</h3>
    <p>Requêtes par heure, en moyenne</p>
    <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Quand le service est utilisé, en tableau">
    <table>
      <thead>
        <tr><th scope="col">Jour</th><th scope="col" data-short="0 h">0 h à 3 h</th><th scope="col" data-short="3 h">3 h à 6 h</th><th scope="col" data-short="6 h">6 h à 9 h</th><th scope="col" data-short="9 h">9 h à 12 h</th><th scope="col" data-short="12 h">12 h à 15 h</th><th scope="col" data-short="15 h">15 h à 18 h</th><th scope="col" data-short="18 h">18 h à 21 h</th><th scope="col" data-short="21 h">21 h à 24 h</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="lun.">lundi</th><td data-value="38">38</td><td data-value="30">30</td><td data-value="410">410</td><td data-value="1180">1 180</td><td data-value="1120">1 120</td><td data-value="940">940</td><td data-value="520">520</td><td data-value="480">480</td></tr>
        <tr><th scope="row" data-short="mar.">mardi</th><td data-value="36">36</td><td data-value="31">31</td><td data-value="420">420</td><td data-value="1210">1 210</td><td data-value="1090">1 090</td><td data-value="960">960</td><td data-value="540">540</td><td data-value="470">470</td></tr>
        <tr><th scope="row" data-short="mer.">mercredi</th><td data-value="40">40</td><td data-value="29">29</td><td data-value="400">400</td><td data-value="1190">1 190</td><td data-value="1130">1 130</td><td data-value="900">900</td><td data-value="610">610</td><td data-value="500">500</td></tr>
        <tr><th scope="row" data-short="jeu.">jeudi</th><td data-value="35">35</td><td data-value="32">32</td><td data-value="430">430</td><td data-value="1160">1 160</td><td data-value="1080">1 080</td><td data-value="930">930</td><td data-value="530">530</td><td data-value="490">490</td></tr>
        <tr><th scope="row" data-short="ven.">vendredi</th><td data-value="41">41</td><td data-value="30">30</td><td data-value="390">390</td><td data-value="1090">1 090</td><td data-value="980">980</td><td data-value="720">720</td><td data-value="480">480</td><td data-value="560">560</td></tr>
        <tr><th scope="row" data-short="sam.">samedi</th><td data-value="52">52</td><td data-value="28">28</td><td data-value="90">90</td><td data-value="380">380</td><td data-value="420">420</td><td data-value="440">440</td><td data-value="620">620</td><td data-value="780">780</td></tr>
        <tr><th scope="row" data-short="dim.">dimanche</th><td data-value="49">49</td><td data-value="27">27</td><td data-value="70">70</td><td data-value="340">340</td><td data-value="450">450</td><td data-value="460">460</td><td data-value="640">640</td><td data-value="700">700</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Rien à montrer, attente, échec.** Un [état vide](empty.md) ou une [attente](spinner.md) prend la place du dessin, à la même hauteur. Le titre du graphique suffit à l'état vide. L'échec le répète : il remplace tout le reste.

```html demo
<figure class="chart">
  <figcaption><h3>Requêtes en échec</h3></figcaption>
  <div class="empty">
    <p>Aucune requête en échec entre le 1<sup>er</sup> et le 28 décembre.</p>
    <a class="btn" href="?days=90">Voir les 90 derniers jours</a>
  </div>
</figure>
```

```html demo
<figure class="chart">
  <figcaption><h3>Trafic par service</h3></figcaption>
  <p class="spinner" role="status">Calcul du trafic en cours</p>
  <div class="empty" role="alert" data-failed hidden>
    <h3>Trafic par service</h3>
    <p>Les mesures n’ont pas pu être lues.</p>
    <a class="btn" href="?">Réessayer</a>
  </div>
  <a class="no-script" href="?traffic">Calculer le trafic</a>
</figure>
```

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<figure class="chart">` | Obligatoire. `chart-tall` en plus pour le graphique principal et ses voisins de la même ligne. |
| `data-chart` | Obligatoire, sauf quand il n'y a rien à dessiner. `bars`, `lines`, `histogram` ou `heat`. |
| `<figcaption>` | Obligatoire. Un titre `<h2>`, `<h3>` ou `<h4>`, qui nomme aussi le dessin. Un `<p>` facultatif précise la mesure. |
| `data-chart-switch`, `hidden` | Obligatoires, sur le bouton « Voir en tableau » : le texte de l'autre état. Le script montre le bouton. |
| `chart-table`, `role="region"`, `tabindex="0"`, `aria-label` | Obligatoires, autour du tableau, qui défile quand il est long. |
| `<thead>` | Une seule ligne. La première case nomme les périodes, chacune des suivantes une série. La légende en est tirée. |
| `data-series` | Sur l'en-tête d'une série, ce qu'elle représente : `fail`, `warning`, `other`, `previous`, ou `1` à `4` pour lui garder sa couleur d'un graphique à l'autre. Sans lui, les couleurs suivent l'ordre. |
| `data-value` | Sur chaque case : le nombre, avec un point. Le texte de la case est écrit par l'application, avec son unité. Une case vide, sans `data-value` : pas de mesure. |
| `data-short` | Sur un en-tête de ligne ou de colonne : le texte court de l'axe. Vide : aucun texte à cet endroit. |
| `<small>` | Dans l'en-tête d'une ligne : un événement, marqué d'un trait vertical. |
| `<a>` | Dans l'en-tête d'une ligne : un clic sur le dessin y mène. |
| `data-partial` | Sur la ligne d'une période incomplète : barre pâle, trait pointillé. L'en-tête l'écrit aussi. |
| `data-unit` | L'unité de l'axe : `ms`, `€`. Pour une grille, le nom de ce que l'on compte. |
| `data-limit`, `<caption>` | Un objectif, et son texte dans la légende du tableau : « Objectif : 400 ms ». |
| `data-missing` | Le mot à lire pour une case vide. Obligatoire s'il peut y en avoir. |
| `data-less`, `data-more` | Pour une grille : les deux bouts de l'échelle. |

## Règles

| Règle | | Vérification |
|---|---|---|
| **GRA-01** | Le titre nomme la mesure, et la période quand c'est un total : « Temps de réponse », « Requêtes par jour ». | relecture |
| **GRA-02** | Quatre séries au plus, puis « Autres », en gris. | relecture |
| **GRA-03** | Une série garde sa couleur partout. Le rouge et l'orange sont réservés aux échecs et aux alertes. | relecture |
| **GRA-04** | L'échelle part toujours de zéro. Une seule échelle par graphique. | test |
| **GRA-05** | Une mesure absente n'est pas un zéro : la case reste vide. | test |
| **GRA-06** | Les barres montrent des totaux, les courbes des moyennes. Le jour en cours ne compte pas dans la moyenne de sa semaine ou de son mois. | relecture |
| **GRA-07** | Pas de camembert : deux parts proches ne s'y comparent pas. Prendre une [répartition](share.md). | relecture |
| **GRA-08** | Le tableau contient tout ce que dit le dessin. | test |

## Clavier et lecteurs d'écran

- Le dessin est un seul arrêt de la touche <kbd>Tab</kbd>. Les flèches vont d'une période à l'autre, <kbd>Début</kbd> et <kbd>Fin</kbd> aux deux bouts, <kbd>Échap</kbd> ferme les valeurs. <kbd>Entrée</kbd> suit le lien de la ligne ; un clic avec <kbd>Ctrl</kbd> l'ouvre dans un autre onglet.
- Dans une grille, les flèches haut et bas changent de jour.
- Il est annoncé comme un curseur, avec son titre et, à chaque place, la période et toutes ses valeurs.
- Au doigt, toucher montre les valeurs, sans suivre le lien, qui est dans le tableau.

## Sans JavaScript, avec htmx

Sans script, le tableau se lit à la place du dessin, à la même hauteur.

Une réponse remplace la `<figure>` entière, ou ce qui la contient. Un graphique qui arrive après la page :

```html
<figure class="chart" hx-get="/charts/traffic" hx-trigger="load" hx-swap="outerHTML">
  <figcaption><h3>Trafic par service</h3></figcaption>
  <p class="spinner" role="status">Calcul du trafic en cours</p>
  <div class="empty" role="alert" data-failed hidden>
    <h3>Trafic par service</h3>
    <p>Les mesures n’ont pas pu être lues.</p>
    <a class="btn" href="?">Réessayer</a>
  </div>
</figure>
```

Pour un graphique qui se met à jour, `data-busy` sur le `<p>` du `<figcaption>` donne la phrase d'[attente](spinner.md), et l'ancien dessin pâlit, au bout d'une seconde. `hx-indicator` vise la `<figure>`.
