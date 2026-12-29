# Tableau de bord

Réunir les graphiques d'un sujet, du résumé aux détails, sous les mêmes dates.

<!-- Autres noms : dashboard vue d'ensemble métriques statistiques grouper regrouper granularité grille -->

- **À employer** pour suivre une activité ou un service : ce qui se passe, puis pourquoi.
- **Prendre plutôt** une [mise en page](page.md) simple pour un seul graphique, un [tableau](table.md) pour des choses sur lesquelles agir.

## Exemple

Une partie : son titre, son graphique principal, et ce qui l'explique à côté.

```html demo
<h2>Activité</h2>
<div class="board" data-chart-together>
    <figure class="chart board-main" data-chart="bars">
      <figcaption>
        <h3>Requêtes par mois</h3>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Requêtes par mois, en tableau">
        <table>
          <thead>
            <tr><th scope="col">Mois</th><th scope="col">Réussies</th><th scope="col" data-series="fail">En échec</th></tr>
          </thead>
          <tbody>
          <tr><th scope="row" data-short="octobre">octobre 2026</th><td data-value="434545">434 545</td><td data-value="952">952</td></tr>
          <tr><th scope="row" data-short="novembre">novembre 2026</th><td data-value="426110">426 110</td><td data-value="930">930</td></tr>
          <tr data-partial><th scope="row" data-short="décembre">décembre 2026 (en cours)<small>Version 2.4</small></th><td data-value="381263">381 263</td><td data-value="2053">2 053</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <section class="board-side">
      <h3>Part de chaque service</h3>
      <p>3 039 Go, ce trimestre</p>
      <table class="share">
        <caption class="visually-hidden">Part de chaque service</caption>
        <tbody>
          <tr data-series="1"><th scope="row">Photos</th><td data-value="1293">1 293 Go</td><td>43 %</td></tr>
          <tr data-series="2"><th scope="row">Documents</th><td data-value="768">768 Go</td><td>25 %</td></tr>
          <tr data-series="3"><th scope="row">Messagerie</th><td data-value="503">503 Go</td><td>17 %</td></tr>
          <tr data-series="4"><th scope="row">Musique</th><td data-value="266">266 Go</td><td>9 %</td></tr>
          <tr data-series="other"><th scope="row">Autres</th><td data-value="209">209 Go</td><td>7 %</td></tr>
        </tbody>
      </table>
    </section>
    <figure class="chart" data-chart="lines" data-unit="ms">
      <figcaption>
        <h3>Temps de réponse par mois</h3>
        <p>95 % des requêtes, en moyenne</p>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Temps de réponse par mois, en tableau">
        <table>
          <thead>
            <tr><th scope="col">Mois</th><th scope="col">Temps</th></tr>
          </thead>
          <tbody>
          <tr><th scope="row" data-short="octobre">octobre 2026</th><td data-value="205.77">206 ms</td></tr>
          <tr><th scope="row" data-short="novembre">novembre 2026</th><td data-value="204.94">205 ms</td></tr>
          <tr data-partial><th scope="row" data-short="décembre">décembre 2026 (en cours)<small>Version 2.4</small></th><td data-value="239.61">240 ms</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart" data-chart="lines">
      <figcaption>
        <h3>Personnes connectées par mois</h3>
        <p>Chaque jour, en moyenne</p>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Personnes connectées par mois, en tableau">
        <table>
          <thead>
            <tr><th scope="col">Mois</th><th scope="col">Personnes</th></tr>
          </thead>
          <tbody>
          <tr><th scope="row" data-short="octobre">octobre 2026</th><td data-value="52.58">53</td></tr>
          <tr><th scope="row" data-short="novembre">novembre 2026</th><td data-value="52.8">53</td></tr>
          <tr data-partial><th scope="row" data-short="décembre">décembre 2026 (en cours)<small>Version 2.4</small></th><td data-value="53">53</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
</div>
```

## Un écran complet

Les réglages, un résumé en [chiffres clés](figures.md), puis des parties titrées. Tout est visible : rien ne se cache derrière un onglet. Le site n'a pas de serveur : y changer les dates ou le regroupement ne change pas les mesures. Quelqu'un vient d'y choisir « Semaine ».

```html page dashboard
<body class="page-side">
<a class="skip-link" href="#content">Aller au contenu</a>
<header class="page-header">
  <a class="brand" href="#home"><img src="/static/logo.svg" width="26" height="26" alt="">Exemple</a>
  <button class="btn" type="button" popovertarget="menu"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#menu-2"/></svg>Menu</button>
  <div class="page-menu" id="menu" popover>
    <nav class="nav" aria-label="Principal">
      <ul>
        <li><a href="#activity" aria-current="page"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#activity"/></svg>Vue d’ensemble</a></li>
        <li><a href="#apps"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#apps"/></svg>Services</a></li>
        <li><a href="#file-text"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#file-text"/></svg>Journal</a></li>
      </ul>
    </nav>
    <a class="account" href="#account"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#user-circle"/></svg>Camille Roussel</a>
  </div>
</header>
<main id="content">
<form class="board-top" method="get" aria-label="Regroupement et dates">
  <h1>Vue d’ensemble</h1>
  <div class="board-by" role="radiogroup" aria-labelledby="overview-by">
    <span id="overview-by">Grouper par</span>
    <div class="segmented" id="overview-levels">
      <label><input type="radio" name="group" value="day">Jour</label>
      <label><input type="radio" name="group" value="week" checked>Semaine</label>
      <label><input type="radio" name="group" value="month">Mois</label>
    </div>
  </div>
  <div class="period" role="group" aria-label="Période" data-max="2026-12-28">
    <input type="hidden" name="hours" data-period-hours value="">
    <button type="button" data-period-step="-1" aria-label="Période précédente"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
    <button type="button" popovertarget="overview-period">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#calendar"/></svg>
      <span class="period-value">Ce trimestre</span>
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg>
    </button>
    <button type="button" data-period-step="1" aria-label="Période suivante"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
    <div class="panel period-panel" popover id="overview-period" role="dialog" aria-label="Choisir une période">
      <div class="period-presets">
        <button type="button" data-from="2026-12-28" data-to="2026-12-28" data-hours="13:00-14:00">Dernière heure</button>
        <button type="button" data-from="2026-12-28" data-to="2026-12-28">Aujourd’hui</button>
        <button type="button" data-from="2026-12-22" data-to="2026-12-28">7 derniers jours</button>
        <button type="button" data-from="2026-10-01" data-to="2026-12-31">Ce trimestre</button>
        <button type="button" data-from="2026-01-01" data-to="2026-12-31">Cette année</button>
        <button type="button" data-from="2022-01-01" data-to="2026-12-31">5 dernières années</button>
      </div>
      <div class="period-custom">
        <div class="period-dates">
          <div class="field"><label for="overview-from">Du</label><input class="input" type="date" id="overview-from" name="from" value="2026-10-01"></div>
          <div class="field"><label for="overview-to">Au</label><input class="input" type="date" id="overview-to" name="to" value="2026-12-31" aria-describedby="overview-error"></div>
        </div>
        <p class="error" id="overview-error" role="alert"><span hidden>La date de fin précède la date de début</span></p>
        <div class="calendar">
          <button type="button" data-month-step="-1" aria-label="Mois précédent"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
          <button type="button" data-month-step="1" aria-label="Mois suivant"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
        </div>
        <button class="btn btn-primary panel-done" type="button" popovertarget="overview-period" popovertargetaction="hide">Voir les mesures</button>
      </div>
    </div>
  </div>
  <button class="btn no-script" type="submit">Appliquer</button>
</form>
<div id="overview">
  <div class="figures">
    <div><span>Requêtes</span><strong>1 245 853</strong><small data-busy="Calcul en cours"><b>+12 %</b> par rapport au trimestre dernier</small></div>
    <div><span>En échec</span><strong>3 935</strong><small><b>0,32 %</b> des requêtes</small></div>
    <div><span>Temps de réponse</span><strong>216 ms</strong><small><b class="figures-bad">1 jour</b> au-dessus de l’objectif</small></div>
    <div><span>Personnes par jour</span><strong>53</strong><small>sur 93 comptes</small></div>
  </div>
  <h2>Activité</h2>
  <div class="board" data-chart-together>
    <figure class="chart chart-tall board-main" data-chart="bars">
      <figcaption>
        <h3>Requêtes par semaine</h3>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Requêtes par semaine, en tableau">
        <table>
          <thead>
            <tr><th scope="col">Semaine</th><th scope="col">Réussies</th><th scope="col" data-series="fail">En échec</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="28 sept."><a href="?week=2026-09-28">Semaine du 28 septembre (4 jours)</a></th><td data-value="50052">50 052</td><td data-value="108">108</td></tr>
          <tr><th scope="row" data-short="5 oct."><a href="?week=2026-10-05">Semaine du 5 octobre</a></th><td data-value="99089">99 089</td><td data-value="222">222</td></tr>
          <tr><th scope="row" data-short="12 oct."><a href="?week=2026-10-12">Semaine du 12 octobre</a></th><td data-value="97298">97 298</td><td data-value="210">210</td></tr>
          <tr><th scope="row" data-short="19 oct."><a href="?week=2026-10-19">Semaine du 19 octobre</a></th><td data-value="100398">100 398</td><td data-value="225">225</td></tr>
          <tr><th scope="row" data-short="26 oct."><a href="?week=2026-10-26">Semaine du 26 octobre</a></th><td data-value="98005">98 005</td><td data-value="207">207</td></tr>
          <tr><th scope="row" data-short="2 nov."><a href="?week=2026-11-02">Semaine du 2 novembre</a></th><td data-value="100270">100 270</td><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="9 nov."><a href="?week=2026-11-09">Semaine du 9 novembre</a></th><td data-value="98979">98 979</td><td data-value="199">199</td></tr>
          <tr><th scope="row" data-short="16 nov."><a href="?week=2026-11-16">Semaine du 16 novembre</a></th><td data-value="99703">99 703</td><td data-value="230">230</td></tr>
          <tr><th scope="row" data-short="23 nov."><a href="?week=2026-11-23">Semaine du 23 novembre</a></th><td data-value="100010">100 010</td><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="30 nov."><a href="?week=2026-11-30">Semaine du 30 novembre</a></th><td data-value="100338">100 338</td><td data-value="216">216</td></tr>
          <tr><th scope="row" data-short="7 déc."><a href="?week=2026-12-07">Semaine du 7 décembre</a></th><td data-value="104703">104 703</td><td data-value="219">219</td></tr>
          <tr><th scope="row" data-short="14 déc."><a href="?week=2026-12-14">Semaine du 14 décembre</a><small>Version 2.4</small></th><td data-value="96916">96 916</td><td data-value="1457">1 457</td></tr>
          <tr><th scope="row" data-short="21 déc."><a href="?week=2026-12-21">Semaine du 21 décembre</a></th><td data-value="89602">89 602</td><td data-value="190">190</td></tr>
          <tr data-partial><th scope="row" data-short="28 déc."><a href="?week=2026-12-28">Semaine du 28 décembre (1 jour)</a></th><td data-value="6555">6 555</td><td data-value="10">10</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart chart-tall board-side" data-chart="lines" data-missing="pas encore de jour complet">
      <figcaption>
        <h3>Personnes connectées</h3>
        <p>Chaque jour, en moyenne</p>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Personnes connectées, en tableau">
        <table>
          <thead>
            <tr><th scope="col">Semaine</th><th scope="col">Personnes</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="28 sept.">Semaine du 28 septembre (4 jours)</th><td data-value="48.75">49</td></tr>
          <tr><th scope="row" data-short="5 oct.">Semaine du 5 octobre</th><td data-value="51.57">52</td></tr>
          <tr><th scope="row" data-short="12 oct.">Semaine du 12 octobre</th><td data-value="52.57">53</td></tr>
          <tr><th scope="row" data-short="19 oct.">Semaine du 19 octobre</th><td data-value="52.86">53</td></tr>
          <tr><th scope="row" data-short="26 oct.">Semaine du 26 octobre</th><td data-value="53.29">53</td></tr>
          <tr><th scope="row" data-short="2 nov.">Semaine du 2 novembre</th><td data-value="53.43">53</td></tr>
          <tr><th scope="row" data-short="9 nov.">Semaine du 9 novembre</th><td data-value="53.43">53</td></tr>
          <tr><th scope="row" data-short="16 nov.">Semaine du 16 novembre</th><td data-value="53.86">54</td></tr>
          <tr><th scope="row" data-short="23 nov.">Semaine du 23 novembre</th><td data-value="51.71">52</td></tr>
          <tr><th scope="row" data-short="30 nov.">Semaine du 30 novembre</th><td data-value="55.43">55</td></tr>
          <tr><th scope="row" data-short="7 déc.">Semaine du 7 décembre</th><td data-value="54.43">54</td></tr>
          <tr><th scope="row" data-short="14 déc.">Semaine du 14 décembre<small>Version 2.4</small></th><td data-value="53.43">53</td></tr>
          <tr><th scope="row" data-short="21 déc.">Semaine du 21 décembre</th><td data-value="49.71">50</td></tr>
          <tr data-partial><th scope="row" data-short="28 déc.">Semaine du 28 décembre (1 jour)</th><td></td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart chart-tall board-main" data-chart="lines" data-unit="Go" data-missing="pas encore de jour complet">
      <figcaption>
        <h3>Trafic quotidien par service</h3>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Trafic quotidien par service, en tableau">
        <table>
          <thead>
            <tr><th scope="col">Semaine</th><th scope="col">Photos</th><th scope="col">Documents</th><th scope="col">Messagerie</th><th scope="col">Musique</th><th scope="col" data-series="other">Autres</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="28 sept.">Semaine du 28 septembre (4 jours)</th><td data-value="12.25">12,3 Go</td><td data-value="7.63">7,6 Go</td><td data-value="5.12">5,1 Go</td><td data-value="2.67">2,7 Go</td><td data-value="2.09">2,1 Go</td></tr>
          <tr><th scope="row" data-short="5 oct.">Semaine du 5 octobre</th><td data-value="13.63">13,6 Go</td><td data-value="8.7">8,7 Go</td><td data-value="5.8">5,8 Go</td><td data-value="3.01">3 Go</td><td data-value="2.38">2,4 Go</td></tr>
          <tr><th scope="row" data-short="12 oct.">Semaine du 12 octobre</th><td data-value="13.59">13,6 Go</td><td data-value="8.57">8,6 Go</td><td data-value="5.52">5,5 Go</td><td data-value="3">3 Go</td><td data-value="2.34">2,3 Go</td></tr>
          <tr><th scope="row" data-short="19 oct.">Semaine du 19 octobre</th><td data-value="14.04">14 Go</td><td data-value="8.88">8,9 Go</td><td data-value="5.8">5,8 Go</td><td data-value="3.04">3 Go</td><td data-value="2.39">2,4 Go</td></tr>
          <tr><th scope="row" data-short="26 oct.">Semaine du 26 octobre</th><td data-value="13.88">13,9 Go</td><td data-value="8.79">8,8 Go</td><td data-value="5.7">5,7 Go</td><td data-value="3.01">3 Go</td><td data-value="2.36">2,4 Go</td></tr>
          <tr><th scope="row" data-short="2 nov.">Semaine du 2 novembre</th><td data-value="13.97">14 Go</td><td data-value="8.81">8,8 Go</td><td data-value="5.81">5,8 Go</td><td data-value="3.02">3 Go</td><td data-value="2.36">2,4 Go</td></tr>
          <tr><th scope="row" data-short="9 nov.">Semaine du 9 novembre</th><td data-value="13.99">14 Go</td><td data-value="8.77">8,8 Go</td><td data-value="5.76">5,8 Go</td><td data-value="3.03">3 Go</td><td data-value="2.36">2,4 Go</td></tr>
          <tr><th scope="row" data-short="16 nov.">Semaine du 16 novembre</th><td data-value="14.1">14,1 Go</td><td data-value="8.84">8,8 Go</td><td data-value="5.75">5,8 Go</td><td data-value="3.03">3 Go</td><td data-value="2.42">2,4 Go</td></tr>
          <tr><th scope="row" data-short="23 nov.">Semaine du 23 novembre</th><td data-value="13.84">13,8 Go</td><td data-value="8.84">8,8 Go</td><td data-value="5.77">5,8 Go</td><td data-value="3.04">3 Go</td><td data-value="2.37">2,4 Go</td></tr>
          <tr><th scope="row" data-short="30 nov.">Semaine du 30 novembre</th><td data-value="14.05">14,1 Go</td><td data-value="8.86">8,9 Go</td><td data-value="5.75">5,8 Go</td><td data-value="3.03">3 Go</td><td data-value="2.43">2,4 Go</td></tr>
          <tr><th scope="row" data-short="7 déc.">Semaine du 7 décembre</th><td data-value="14.62">14,6 Go</td><td data-value="9.3">9,3 Go</td><td data-value="6.03">6 Go</td><td data-value="3.23">3,2 Go</td><td data-value="2.54">2,5 Go</td></tr>
          <tr><th scope="row" data-short="14 déc.">Semaine du 14 décembre<small>Version 2.4</small></th><td data-value="15.12">15,1 Go</td><td data-value="8.68">8,7 Go</td><td data-value="5.61">5,6 Go</td><td data-value="3.01">3 Go</td><td data-value="2.35">2,4 Go</td></tr>
          <tr><th scope="row" data-short="21 déc.">Semaine du 21 décembre</th><td data-value="22">22 Go</td><td data-value="7.8">7,8 Go</td><td data-value="5.27">5,3 Go</td><td data-value="2.77">2,8 Go</td><td data-value="2.13">2,1 Go</td></tr>
          <tr data-partial><th scope="row" data-short="28 déc.">Semaine du 28 décembre (1 jour)</th><td></td><td></td><td></td><td></td><td></td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <section class="board-side">
      <h3>Part de chaque service</h3>
      <p>3 039 Go, ce trimestre</p>
      <table class="share">
        <caption class="visually-hidden">Part de chaque service</caption>
        <tbody>
          <tr data-series="1"><th scope="row">Photos</th><td data-value="1293">1 293 Go</td><td>43 %</td></tr>
          <tr data-series="2"><th scope="row">Documents</th><td data-value="768">768 Go</td><td>25 %</td></tr>
          <tr data-series="3"><th scope="row">Messagerie</th><td data-value="503">503 Go</td><td>17 %</td></tr>
          <tr data-series="4"><th scope="row">Musique</th><td data-value="266">266 Go</td><td>9 %</td></tr>
          <tr data-series="other"><th scope="row">Autres</th><td data-value="209">209 Go</td><td>7 %</td></tr>
        </tbody>
      </table>
    </section>
  </div>
  <h2>Qualité du service</h2>
  <div class="board" data-chart-together>
    <figure class="chart" data-chart="bars">
      <figcaption>
        <h3>Requêtes en échec par semaine</h3>
        <p>0,32 % de toutes les requêtes</p>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Requêtes en échec par semaine, en tableau">
        <table>
          <thead>
            <tr><th scope="col">Semaine</th><th scope="col" data-series="fail">En échec</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="28 sept.">Semaine du 28 septembre (4 jours)</th><td data-value="108">108</td></tr>
          <tr><th scope="row" data-short="5 oct.">Semaine du 5 octobre</th><td data-value="222">222</td></tr>
          <tr><th scope="row" data-short="12 oct.">Semaine du 12 octobre</th><td data-value="210">210</td></tr>
          <tr><th scope="row" data-short="19 oct.">Semaine du 19 octobre</th><td data-value="225">225</td></tr>
          <tr><th scope="row" data-short="26 oct.">Semaine du 26 octobre</th><td data-value="207">207</td></tr>
          <tr><th scope="row" data-short="2 nov.">Semaine du 2 novembre</th><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="9 nov.">Semaine du 9 novembre</th><td data-value="199">199</td></tr>
          <tr><th scope="row" data-short="16 nov.">Semaine du 16 novembre</th><td data-value="230">230</td></tr>
          <tr><th scope="row" data-short="23 nov.">Semaine du 23 novembre</th><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="30 nov.">Semaine du 30 novembre</th><td data-value="216">216</td></tr>
          <tr><th scope="row" data-short="7 déc.">Semaine du 7 décembre</th><td data-value="219">219</td></tr>
          <tr><th scope="row" data-short="14 déc.">Semaine du 14 décembre<small>Version 2.4</small></th><td data-value="1457">1 457</td></tr>
          <tr><th scope="row" data-short="21 déc.">Semaine du 21 décembre</th><td data-value="190">190</td></tr>
          <tr data-partial><th scope="row" data-short="28 déc.">Semaine du 28 décembre (1 jour)</th><td data-value="10">10</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart" data-chart="lines" data-unit="ms" data-limit="400" data-missing="pas encore de jour complet">
      <figcaption>
        <h3>Temps de réponse</h3>
        <button type="button" data-chart-switch="Voir le graphique" hidden>Voir en tableau</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Temps de réponse, en tableau">
        <table>
          <caption>Objectif : 400 ms</caption>
          <thead>
            <tr><th scope="col">Semaine</th><th scope="col">95 % des requêtes</th><th scope="col">Médiane</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="28 sept.">Semaine du 28 septembre (4 jours)</th><td data-value="207.45">207 ms</td><td data-value="87.81">88 ms</td></tr>
          <tr><th scope="row" data-short="5 oct.">Semaine du 5 octobre</th><td data-value="204.21">204 ms</td><td data-value="88.3">88 ms</td></tr>
          <tr><th scope="row" data-short="12 oct.">Semaine du 12 octobre</th><td data-value="206.39">206 ms</td><td data-value="88.32">88 ms</td></tr>
          <tr><th scope="row" data-short="19 oct.">Semaine du 19 octobre</th><td data-value="206.71">207 ms</td><td data-value="87.73">88 ms</td></tr>
          <tr><th scope="row" data-short="26 oct.">Semaine du 26 octobre</th><td data-value="204.85">205 ms</td><td data-value="88.1">88 ms</td></tr>
          <tr><th scope="row" data-short="2 nov.">Semaine du 2 novembre</th><td data-value="204.24">204 ms</td><td data-value="88.32">88 ms</td></tr>
          <tr><th scope="row" data-short="9 nov.">Semaine du 9 novembre</th><td data-value="204.66">205 ms</td><td data-value="88.33">88 ms</td></tr>
          <tr><th scope="row" data-short="16 nov.">Semaine du 16 novembre</th><td data-value="205.33">205 ms</td><td data-value="87.98">88 ms</td></tr>
          <tr><th scope="row" data-short="23 nov.">Semaine du 23 novembre</th><td data-value="205.05">205 ms</td><td data-value="87.9">88 ms</td></tr>
          <tr><th scope="row" data-short="30 nov.">Semaine du 30 novembre</th><td data-value="205.94">206 ms</td><td data-value="88.18">88 ms</td></tr>
          <tr><th scope="row" data-short="7 déc.">Semaine du 7 décembre</th><td data-value="203.56">204 ms</td><td data-value="88.05">88 ms</td></tr>
          <tr><th scope="row" data-short="14 déc.">Semaine du 14 décembre<small>Version 2.4</small></th><td data-value="307.73">308 ms</td><td data-value="112.59">113 ms</td></tr>
          <tr><th scope="row" data-short="21 déc.">Semaine du 21 décembre</th><td data-value="236.59">237 ms</td><td data-value="104.03">104 ms</td></tr>
          <tr data-partial><th scope="row" data-short="28 déc.">Semaine du 28 décembre (1 jour)</th><td></td><td></td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <section class="board-main">
      <h3>Disponibilité, 90 derniers jours</h3>
      <p>Orange : ralenti. Rouge, trait plus haut : panne.</p>
      <ul class="uptime" aria-label="90 derniers jours" data-from="2026-09-30" data-to="2026-12-28" data-fine="Aucun incident">
        <li>
          <strong>Photos</strong>
          <ol>
            <li data-state="warning"><time datetime="2026-12-17">jeudi 17 décembre</time> : <span>Ralenti pendant 35 minutes</span></li>
            <li data-state="fail"><time datetime="2026-12-18">vendredi 18 décembre</time> : <span>Panne de 42 minutes</span></li>
          </ol>
          <p>99,94 %</p>
        </li>
        <li>
          <strong>Documents</strong>
          <ol>
            <li data-state="fail"><time datetime="2026-10-21">mercredi 21 octobre</time> : <span>Panne de 1 h 50</span></li>
            <li data-state="warning"><time datetime="2026-11-08">dimanche 8 novembre</time> : <span>Ralenti pendant 1 h 10</span></li>
            <li data-state="fail"><time datetime="2026-12-18">vendredi 18 décembre</time> : <span>Panne de 42 minutes</span></li>
          </ol>
          <p>99,81 %</p>
        </li>
        <li>
          <strong>Messagerie</strong>
          <p>100 %</p>
        </li>
      </ul>
    </section>
    <section class="board-side">
      <h3>Les pages les plus lentes</h3>
      <p>Temps de réponse, 95 % des requêtes</p>
      <table class="ranking">
        <caption class="visually-hidden">Les pages les plus lentes</caption>
        <tbody>
          <tr><th scope="row"><a href="?page=search">Recherche dans les albums</a></th><td data-value="1840">1 840 ms</td></tr>
          <tr><th scope="row"><a href="?page=import">Import d’un dossier partagé</a></th><td data-value="1310">1 310 ms</td></tr>
          <tr><th scope="row"><a href="?page=preview">Aperçu d’un document</a></th><td data-value="640">640 ms</td></tr>
          <tr><th scope="row"><a href="?page=messages">Liste des messages</a></th><td data-value="285">285 ms</td></tr>
          <tr><th scope="row"><a href="?page=home">Accueil</a></th><td data-value="120">120 ms</td></tr>
        </tbody>
      </table>
    </section>
  </div>
  <h2>Usage et ressources</h2>
  <div class="board">
    <figure class="chart board-main" data-chart="heat" data-unit="requêtes par heure" data-less="Moins" data-more="Plus">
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
    <section class="board-side">
      <h3>Ressources</h3>
      <p>Au 28 décembre, 14:00</p>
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
    </section>
  </div>
</div>
</main>
</body>
```

## Quel graphique ?

| La question | Le composant |
|---|---|
| Où en est-on ? | [Chiffres clés](figures.md) |
| Combien, à chaque période ? | [Graphique](chart.md) en barres |
| Comment des mesures évoluent-elles ? | [Graphique](chart.md) en courbes |
| Est-ce le cas général, ou quelques exceptions ? | [Graphique](chart.md) de distribution |
| À quel moment ? | [Graphique](chart.md) en grille |
| Qui pèse le plus ? | [Classement](ranking.md) |
| Comment un total se partage-t-il ? | [Répartition](share.md) |
| Est-ce bientôt plein ? | [Quota](quota.md) |
| Est-ce tombé en panne ? | [Disponibilité](uptime.md) |

## Grouper par

Neuf crans, de la minute à l'année, mais deux ou trois à la fois : ceux qui restent lisibles pour les dates choisies. Pour voir plus fin, on resserre les dates. En gras, le cran à l'ouverture.

| Dates | Crans proposés |
|---|---|
| Une heure | **Minute**, 5 minutes |
| Un jour | 15 minutes, **Heure** |
| Une semaine | **Heure**, Jour |
| Un trimestre | **Jour**, Semaine, Mois |
| Une année | **Semaine**, Mois, Trimestre |
| Plusieurs années | **Mois**, Trimestre, Année |

Le serveur regroupe, et réécrit les titres : « Requêtes par semaine ». Les barres sont des totaux. Les courbes sont des moyennes, par heure en dessous d'un jour, par jour au-delà : leur échelle ne dépend pas du cran.

## Contrat

| Classe ou attribut | Rôle |
|---|---|
| `<form class="board-top">`, `aria-label` | Le titre de la page, le regroupement, la [période](period.md), et un bouton `no-script`. |
| `board-by`, `role="radiogroup"`, `aria-labelledby` | Autour du mot « Grouper par » et d'un [choix segmenté](segmented.md). |
| `<h2>` ou `<h3>` | Le titre d'une partie, juste avant son `board`. |
| `<div class="board">` | Obligatoire. Une surface, coupée en cases. Un enfant par case : la `<figure>` d'un [graphique](chart.md), ou une `<section>` avec un titre et un `<p>` facultatif. |
| `board-main`, `board-side` | Sur une case : deux tiers, un tiers. Sans rien : la moitié. |
| `board-wide` | Sur une case : toute la largeur. |
| `data-chart-together` | Sur un `board` dont les graphiques ont les mêmes périodes : ce que l'on lit sur l'un se lit sur tous. |

Quand le `board` fait moins de 700 px, les cases passent les unes sous les autres.

## Règles

| Règle | | Vérification |
|---|---|---|
| **TDB-01** | Un résumé, puis deux à quatre parties titrées. | relecture |
| **TDB-02** | Une partie commence par ce qui compte le plus : un graphique principal, plus grand, ou deux de même poids. | relecture |
| **TDB-03** | Rien n'est caché derrière un onglet. | relecture |
| **TDB-04** | Les dates et le regroupement valent pour tout l'écran. Une case qui ne les suit pas dit ses propres dates : « Disponibilité, 90 derniers jours ». | relecture |
| **TDB-05** | Deux ou trois crans, jamais plus de 160 barres. | relecture |
| **TDB-06** | Changer de dates garde le cran s'il existe encore, sinon prend celui de l'ouverture. | relecture |
| **TDB-07** | Le même total s'affiche à tous les crans. | relecture |

## Clavier et lecteurs d'écran

Les titres de partie permettent de sauter de l'une à l'autre. Chaque graphique est un seul arrêt de la touche <kbd>Tab</kbd>.

## Sans JavaScript, avec htmx

Sans script, « Appliquer » envoie le formulaire, et les tableaux se lisent à la place des dessins.

Avec htmx, chaque choix remplace ce qui suit les réglages. Eux restent en place.

```html
<form class="board-top" id="overview-form" method="get" aria-label="Regroupement et dates"
      hx-get="/overview" hx-trigger="submit, input delay:300ms" hx-sync="this:replace"
      hx-target="#overview" hx-indicator="#overview" hx-push-url="true">
  <!-- Le titre, « Grouper par », la période -->
</form>
<div id="overview"><!-- Les chiffres clés et les parties --></div>
```

La réponse contient les chiffres clés et les parties, puis l'échec et les crans des nouvelles dates :

```html
<div class="figures">…</div>
<h2>Activité</h2>
<div class="board" data-chart-together>…</div>
<div class="empty" role="alert" data-failed hidden>
  <h2>Les mesures ne s’affichent pas</h2>
  <p>Le serveur n’a pas répondu. Vos dates sont gardées.</p>
  <button class="btn" type="submit" form="overview-form" data-busy="Nouvel essai">Réessayer</button>
</div>
<div id="overview-levels" hx-swap-oob="innerMorph">
  <label><input type="radio" name="group" value="hour" checked>Heure</label>
  <label><input type="radio" name="group" value="day">Jour</label>
</div>
```

- `innerMorph` garde le focus sur le cran que l'on vient de choisir.
- `data-busy`, sur le premier `<small>` des chiffres clés, dit l'[attente](spinner.md) ; les nombres et les dessins pâlissent.
