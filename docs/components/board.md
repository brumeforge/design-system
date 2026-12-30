# Dashboard

Gather the charts of a subject, from summary to detail, under the same dates.

<!-- Also called: overview metrics statistics analytics monitoring group granularity grid -->

- **Use it** to follow an activity or a service: what is happening, then why.
- **Use something else** for a single chart (a simple [page layout](page.md)), or for things to act on ([table](table.md)).

## Example

One part: its title, its main chart and, beside it, what explains it.

```html demo
<h2>Activity</h2>
<div class="board" data-chart-together>
    <figure class="chart board-main" data-chart="bars">
      <figcaption>
        <h3>Requests per month</h3>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Requests per month, as a table">
        <table>
          <thead>
            <tr><th scope="col">Month</th><th scope="col">Successful</th><th scope="col" data-series="fail">Failed</th></tr>
          </thead>
          <tbody>
          <tr><th scope="row" data-short="October">October 2026</th><td data-value="434545">434,545</td><td data-value="952">952</td></tr>
          <tr><th scope="row" data-short="November">November 2026</th><td data-value="426110">426,110</td><td data-value="930">930</td></tr>
          <tr data-partial><th scope="row" data-short="December">December 2026 (in progress)<small>Version 2.4</small></th><td data-value="381263">381,263</td><td data-value="2053">2,053</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <section class="board-side">
      <h3>Share of each service</h3>
      <p>3,039 GB, this quarter</p>
      <table class="share">
        <caption class="visually-hidden">Share of each service</caption>
        <tbody>
          <tr data-series="1"><th scope="row">Photos</th><td data-value="1293">1,293 GB</td><td>43%</td></tr>
          <tr data-series="2"><th scope="row">Documents</th><td data-value="768">768 GB</td><td>25%</td></tr>
          <tr data-series="3"><th scope="row">Mail</th><td data-value="503">503 GB</td><td>17%</td></tr>
          <tr data-series="4"><th scope="row">Music</th><td data-value="266">266 GB</td><td>9%</td></tr>
          <tr data-series="other"><th scope="row">Other</th><td data-value="209">209 GB</td><td>7%</td></tr>
        </tbody>
      </table>
    </section>
    <figure class="chart" data-chart="lines" data-unit="ms">
      <figcaption>
        <h3>Response time per month</h3>
        <p>95% of requests, on average</p>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Response time per month, as a table">
        <table>
          <thead>
            <tr><th scope="col">Month</th><th scope="col">Time</th></tr>
          </thead>
          <tbody>
          <tr><th scope="row" data-short="October">October 2026</th><td data-value="205.77">206 ms</td></tr>
          <tr><th scope="row" data-short="November">November 2026</th><td data-value="204.94">205 ms</td></tr>
          <tr data-partial><th scope="row" data-short="December">December 2026 (in progress)<small>Version 2.4</small></th><td data-value="239.61">240 ms</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart" data-chart="lines">
      <figcaption>
        <h3>People signed in per month</h3>
        <p>Each day, on average</p>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="People signed in per month, as a table">
        <table>
          <thead>
            <tr><th scope="col">Month</th><th scope="col">People</th></tr>
          </thead>
          <tbody>
          <tr><th scope="row" data-short="October">October 2026</th><td data-value="52.58">53</td></tr>
          <tr><th scope="row" data-short="November">November 2026</th><td data-value="52.8">53</td></tr>
          <tr data-partial><th scope="row" data-short="December">December 2026 (in progress)<small>Version 2.4</small></th><td data-value="53">53</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
</div>
```

## Variants

**The whole width.** `board-wide`, for a chart that covers many periods, or that is alone on its row.

```html demo
<h2>Storage</h2>
<div class="board">
  <figure class="chart board-wide" data-chart="lines" data-unit="GB">
    <figcaption>
      <h3>Storage used per month</h3>
      <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
    </figcaption>
    <div class="chart-table" role="region" tabindex="0" aria-label="Storage used per month, as a table">
      <table>
        <thead>
          <tr><th scope="col">Month</th><th scope="col">Storage</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row" data-short="Jan">January 2026</th><td data-value="702">702 GB</td></tr>
          <tr><th scope="row" data-short="Feb">February 2026</th><td data-value="718">718 GB</td></tr>
          <tr><th scope="row" data-short="Mar">March 2026</th><td data-value="731">731 GB</td></tr>
          <tr><th scope="row" data-short="Apr">April 2026</th><td data-value="749">749 GB</td></tr>
          <tr><th scope="row" data-short="May">May 2026</th><td data-value="768">768 GB</td></tr>
          <tr><th scope="row" data-short="Jun">June 2026</th><td data-value="781">781 GB</td></tr>
          <tr><th scope="row" data-short="Jul">July 2026</th><td data-value="826">826 GB</td></tr>
          <tr><th scope="row" data-short="Aug">August 2026</th><td data-value="861">861 GB</td></tr>
          <tr><th scope="row" data-short="Sep">September 2026</th><td data-value="884">884 GB</td></tr>
          <tr><th scope="row" data-short="Oct">October 2026</th><td data-value="903">903 GB</td></tr>
          <tr><th scope="row" data-short="Nov">November 2026</th><td data-value="927">927 GB</td></tr>
          <tr data-partial><th scope="row" data-short="Dec">December 2026 (in progress)</th><td data-value="964">964 GB</td></tr>
        </tbody>
      </table>
    </div>
  </figure>
  <section>
    <h3>Largest groups</h3>
    <p>Storage used, in December</p>
    <table class="ranking">
      <caption class="visually-hidden">Largest groups</caption>
      <tbody>
        <tr><th scope="row">Family</th><td data-value="402">402 GB</td></tr>
        <tr><th scope="row">Harbor Association</th><td data-value="231">231 GB</td></tr>
        <tr><th scope="row">Morin Garage</th><td data-value="118">118 GB</td></tr>
      </tbody>
    </table>
  </section>
  <section>
    <h3>What takes up space</h3>
    <p>964 GB, in December</p>
    <table class="share">
      <caption class="visually-hidden">What takes up space</caption>
      <tbody>
        <tr data-series="1"><th scope="row">Photos</th><td data-value="511">511 GB</td><td>53%</td></tr>
        <tr data-series="2"><th scope="row">Documents</th><td data-value="280">280 GB</td><td>29%</td></tr>
        <tr data-series="3"><th scope="row">Mail</th><td data-value="125">125 GB</td><td>13%</td></tr>
        <tr data-series="other"><th scope="row">Other</th><td data-value="48">48 GB</td><td>5%</td></tr>
      </tbody>
    </table>
  </section>
</div>
```

## A whole screen

The settings, a summary in [key figures](figures.md), then titled parts. Everything is visible: nothing hides behind a tab. The site has no server: changing the dates or the grouping there does not change the data. Someone has just chosen "Week".

```html page dashboard
<body class="page-side">
<a class="skip-link" href="#content">Skip to content</a>
<header class="page-header">
  <a class="brand" href="#home"><img src="/static/logo.svg" width="26" height="26" alt="">Harbor</a>
  <button class="btn" type="button" popovertarget="menu"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#menu-2"/></svg>Menu</button>
  <div class="page-menu" id="menu" popover>
    <nav class="nav" aria-label="Main">
      <ul>
        <li><a href="#activity" aria-current="page"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#activity"/></svg>Overview</a></li>
        <li><a href="#apps"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#apps"/></svg>Services</a></li>
        <li><a href="#file-text"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#file-text"/></svg>Log</a></li>
      </ul>
    </nav>
    <a class="account" href="#account"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#user-circle"/></svg>Camille Roussel</a>
  </div>
</header>
<main id="content">
<form class="board-top" method="get" aria-label="Grouping and dates">
  <h1>Overview</h1>
  <div class="board-by" role="radiogroup" aria-labelledby="overview-by">
    <span id="overview-by">Group by</span>
    <div class="segmented" id="overview-levels">
      <label><input type="radio" name="group" value="day">Day</label>
      <label><input type="radio" name="group" value="week" checked>Week</label>
      <label><input type="radio" name="group" value="month">Month</label>
    </div>
  </div>
  <div class="period" role="group" aria-label="Period" data-max="2026-12-28">
    <input type="hidden" name="hours" data-period-hours value="">
    <button type="button" data-period-step="-1" aria-label="Previous period"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
    <button type="button" popovertarget="overview-period">
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#calendar"/></svg>
      <span class="period-value">This quarter</span>
      <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg>
    </button>
    <button type="button" data-period-step="1" aria-label="Next period"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
    <div class="panel period-panel" popover id="overview-period" role="dialog" aria-label="Choose a period">
      <div class="period-presets">
        <button type="button" data-from="2026-12-28" data-to="2026-12-28" data-hours="13:00-14:00">Last hour</button>
        <button type="button" data-from="2026-12-28" data-to="2026-12-28">Today</button>
        <button type="button" data-from="2026-12-22" data-to="2026-12-28">Last 7 days</button>
        <button type="button" data-from="2026-10-01" data-to="2026-12-31">This quarter</button>
        <button type="button" data-from="2026-01-01" data-to="2026-12-31">This year</button>
        <button type="button" data-from="2022-01-01" data-to="2026-12-31">Last 5 years</button>
      </div>
      <div class="period-custom">
        <div class="period-dates">
          <div class="field"><label for="overview-from">From</label><input class="input" type="date" id="overview-from" name="from" value="2026-10-01"></div>
          <div class="field"><label for="overview-to">To</label><input class="input" type="date" id="overview-to" name="to" value="2026-12-31" aria-describedby="overview-error"></div>
        </div>
        <p class="error" id="overview-error" role="alert"><span hidden>The end date is before the start date</span></p>
        <div class="calendar">
          <button type="button" data-month-step="-1" aria-label="Previous month"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-left"/></svg></button>
          <button type="button" data-month-step="1" aria-label="Next month"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-right"/></svg></button>
        </div>
        <button class="btn btn-primary panel-done" type="button" popovertarget="overview-period" popovertargetaction="hide">View the data</button>
      </div>
    </div>
  </div>
  <button class="btn no-script" type="submit">Apply</button>
</form>
<div id="overview">
  <div class="figures">
    <div><span>Requests</span><strong>1,245,853</strong><small data-busy="Calculating"><b>+12%</b> compared with last quarter</small></div>
    <div><span>Failed</span><strong>3,935</strong><small><b>0.32%</b> of requests</small></div>
    <div><span>Response time</span><strong>216 ms</strong><small><b class="figures-bad">1 day</b> above the target</small></div>
    <div><span>People per day</span><strong>53</strong><small>of 93 accounts</small></div>
  </div>
  <h2>Activity</h2>
  <div class="board" data-chart-together>
    <figure class="chart chart-tall board-main" data-chart="bars">
      <figcaption>
        <h3>Requests per week</h3>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Requests per week, as a table">
        <table>
          <thead>
            <tr><th scope="col">Week</th><th scope="col">Successful</th><th scope="col" data-series="fail">Failed</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="Sep 28"><a href="?week=2026-09-28">Week of September 28 (4 days)</a></th><td data-value="50052">50,052</td><td data-value="108">108</td></tr>
          <tr><th scope="row" data-short="Oct 5"><a href="?week=2026-10-05">Week of October 5</a></th><td data-value="99089">99,089</td><td data-value="222">222</td></tr>
          <tr><th scope="row" data-short="Oct 12"><a href="?week=2026-10-12">Week of October 12</a></th><td data-value="97298">97,298</td><td data-value="210">210</td></tr>
          <tr><th scope="row" data-short="Oct 19"><a href="?week=2026-10-19">Week of October 19</a></th><td data-value="100398">100,398</td><td data-value="225">225</td></tr>
          <tr><th scope="row" data-short="Oct 26"><a href="?week=2026-10-26">Week of October 26</a></th><td data-value="98005">98,005</td><td data-value="207">207</td></tr>
          <tr><th scope="row" data-short="Nov 2"><a href="?week=2026-11-02">Week of November 2</a></th><td data-value="100270">100,270</td><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="Nov 9"><a href="?week=2026-11-09">Week of November 9</a></th><td data-value="98979">98,979</td><td data-value="199">199</td></tr>
          <tr><th scope="row" data-short="Nov 16"><a href="?week=2026-11-16">Week of November 16</a></th><td data-value="99703">99,703</td><td data-value="230">230</td></tr>
          <tr><th scope="row" data-short="Nov 23"><a href="?week=2026-11-23">Week of November 23</a></th><td data-value="100010">100,010</td><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="Nov 30"><a href="?week=2026-11-30">Week of November 30</a></th><td data-value="100338">100,338</td><td data-value="216">216</td></tr>
          <tr><th scope="row" data-short="Dec 7"><a href="?week=2026-12-07">Week of December 7</a></th><td data-value="104703">104,703</td><td data-value="219">219</td></tr>
          <tr><th scope="row" data-short="Dec 14"><a href="?week=2026-12-14">Week of December 14</a><small>Version 2.4</small></th><td data-value="96916">96,916</td><td data-value="1457">1,457</td></tr>
          <tr><th scope="row" data-short="Dec 21"><a href="?week=2026-12-21">Week of December 21</a></th><td data-value="89602">89,602</td><td data-value="190">190</td></tr>
          <tr data-partial><th scope="row" data-short="Dec 28"><a href="?week=2026-12-28">Week of December 28 (1 day)</a></th><td data-value="6555">6,555</td><td data-value="10">10</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart chart-tall board-side" data-chart="lines" data-missing="no full day yet">
      <figcaption>
        <h3>People signed in</h3>
        <p>Each day, on average</p>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="People signed in, as a table">
        <table>
          <thead>
            <tr><th scope="col">Week</th><th scope="col">People</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="Sep 28">Week of September 28 (4 days)</th><td data-value="48.75">49</td></tr>
          <tr><th scope="row" data-short="Oct 5">Week of October 5</th><td data-value="51.57">52</td></tr>
          <tr><th scope="row" data-short="Oct 12">Week of October 12</th><td data-value="52.57">53</td></tr>
          <tr><th scope="row" data-short="Oct 19">Week of October 19</th><td data-value="52.86">53</td></tr>
          <tr><th scope="row" data-short="Oct 26">Week of October 26</th><td data-value="53.29">53</td></tr>
          <tr><th scope="row" data-short="Nov 2">Week of November 2</th><td data-value="53.43">53</td></tr>
          <tr><th scope="row" data-short="Nov 9">Week of November 9</th><td data-value="53.43">53</td></tr>
          <tr><th scope="row" data-short="Nov 16">Week of November 16</th><td data-value="53.86">54</td></tr>
          <tr><th scope="row" data-short="Nov 23">Week of November 23</th><td data-value="51.71">52</td></tr>
          <tr><th scope="row" data-short="Nov 30">Week of November 30</th><td data-value="55.43">55</td></tr>
          <tr><th scope="row" data-short="Dec 7">Week of December 7</th><td data-value="54.43">54</td></tr>
          <tr><th scope="row" data-short="Dec 14">Week of December 14<small>Version 2.4</small></th><td data-value="53.43">53</td></tr>
          <tr><th scope="row" data-short="Dec 21">Week of December 21</th><td data-value="49.71">50</td></tr>
          <tr data-partial><th scope="row" data-short="Dec 28">Week of December 28 (1 day)</th><td></td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart chart-tall board-main" data-chart="lines" data-unit="GB" data-missing="no full day yet">
      <figcaption>
        <h3>Daily traffic by service</h3>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Daily traffic by service, as a table">
        <table>
          <thead>
            <tr><th scope="col">Week</th><th scope="col">Photos</th><th scope="col">Documents</th><th scope="col">Mail</th><th scope="col">Music</th><th scope="col" data-series="other">Other</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="Sep 28">Week of September 28 (4 days)</th><td data-value="12.25">12.3 GB</td><td data-value="7.63">7.6 GB</td><td data-value="5.12">5.1 GB</td><td data-value="2.67">2.7 GB</td><td data-value="2.09">2.1 GB</td></tr>
          <tr><th scope="row" data-short="Oct 5">Week of October 5</th><td data-value="13.63">13.6 GB</td><td data-value="8.7">8.7 GB</td><td data-value="5.8">5.8 GB</td><td data-value="3.01">3 GB</td><td data-value="2.38">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Oct 12">Week of October 12</th><td data-value="13.59">13.6 GB</td><td data-value="8.57">8.6 GB</td><td data-value="5.52">5.5 GB</td><td data-value="3">3 GB</td><td data-value="2.34">2.3 GB</td></tr>
          <tr><th scope="row" data-short="Oct 19">Week of October 19</th><td data-value="14.04">14 GB</td><td data-value="8.88">8.9 GB</td><td data-value="5.8">5.8 GB</td><td data-value="3.04">3 GB</td><td data-value="2.39">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Oct 26">Week of October 26</th><td data-value="13.88">13.9 GB</td><td data-value="8.79">8.8 GB</td><td data-value="5.7">5.7 GB</td><td data-value="3.01">3 GB</td><td data-value="2.36">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Nov 2">Week of November 2</th><td data-value="13.97">14 GB</td><td data-value="8.81">8.8 GB</td><td data-value="5.81">5.8 GB</td><td data-value="3.02">3 GB</td><td data-value="2.36">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Nov 9">Week of November 9</th><td data-value="13.99">14 GB</td><td data-value="8.77">8.8 GB</td><td data-value="5.76">5.8 GB</td><td data-value="3.03">3 GB</td><td data-value="2.36">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Nov 16">Week of November 16</th><td data-value="14.1">14.1 GB</td><td data-value="8.84">8.8 GB</td><td data-value="5.75">5.8 GB</td><td data-value="3.03">3 GB</td><td data-value="2.42">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Nov 23">Week of November 23</th><td data-value="13.84">13.8 GB</td><td data-value="8.84">8.8 GB</td><td data-value="5.77">5.8 GB</td><td data-value="3.04">3 GB</td><td data-value="2.37">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Nov 30">Week of November 30</th><td data-value="14.05">14.1 GB</td><td data-value="8.86">8.9 GB</td><td data-value="5.75">5.8 GB</td><td data-value="3.03">3 GB</td><td data-value="2.43">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Dec 7">Week of December 7</th><td data-value="14.62">14.6 GB</td><td data-value="9.3">9.3 GB</td><td data-value="6.03">6 GB</td><td data-value="3.23">3.2 GB</td><td data-value="2.54">2.5 GB</td></tr>
          <tr><th scope="row" data-short="Dec 14">Week of December 14<small>Version 2.4</small></th><td data-value="15.12">15.1 GB</td><td data-value="8.68">8.7 GB</td><td data-value="5.61">5.6 GB</td><td data-value="3.01">3 GB</td><td data-value="2.35">2.4 GB</td></tr>
          <tr><th scope="row" data-short="Dec 21">Week of December 21</th><td data-value="22">22 GB</td><td data-value="7.8">7.8 GB</td><td data-value="5.27">5.3 GB</td><td data-value="2.77">2.8 GB</td><td data-value="2.13">2.1 GB</td></tr>
          <tr data-partial><th scope="row" data-short="Dec 28">Week of December 28 (1 day)</th><td></td><td></td><td></td><td></td><td></td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <section class="board-side">
      <h3>Share of each service</h3>
      <p>3,039 GB, this quarter</p>
      <table class="share">
        <caption class="visually-hidden">Share of each service</caption>
        <tbody>
          <tr data-series="1"><th scope="row">Photos</th><td data-value="1293">1,293 GB</td><td>43%</td></tr>
          <tr data-series="2"><th scope="row">Documents</th><td data-value="768">768 GB</td><td>25%</td></tr>
          <tr data-series="3"><th scope="row">Mail</th><td data-value="503">503 GB</td><td>17%</td></tr>
          <tr data-series="4"><th scope="row">Music</th><td data-value="266">266 GB</td><td>9%</td></tr>
          <tr data-series="other"><th scope="row">Other</th><td data-value="209">209 GB</td><td>7%</td></tr>
        </tbody>
      </table>
    </section>
  </div>
  <h2>Quality of service</h2>
  <div class="board" data-chart-together>
    <figure class="chart" data-chart="bars">
      <figcaption>
        <h3>Failed requests per week</h3>
        <p>0.32% of all requests</p>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Failed requests per week, as a table">
        <table>
          <thead>
            <tr><th scope="col">Week</th><th scope="col" data-series="fail">Failed</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="Sep 28">Week of September 28 (4 days)</th><td data-value="108">108</td></tr>
          <tr><th scope="row" data-short="Oct 5">Week of October 5</th><td data-value="222">222</td></tr>
          <tr><th scope="row" data-short="Oct 12">Week of October 12</th><td data-value="210">210</td></tr>
          <tr><th scope="row" data-short="Oct 19">Week of October 19</th><td data-value="225">225</td></tr>
          <tr><th scope="row" data-short="Oct 26">Week of October 26</th><td data-value="207">207</td></tr>
          <tr><th scope="row" data-short="Nov 2">Week of November 2</th><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="Nov 9">Week of November 9</th><td data-value="199">199</td></tr>
          <tr><th scope="row" data-short="Nov 16">Week of November 16</th><td data-value="230">230</td></tr>
          <tr><th scope="row" data-short="Nov 23">Week of November 23</th><td data-value="221">221</td></tr>
          <tr><th scope="row" data-short="Nov 30">Week of November 30</th><td data-value="216">216</td></tr>
          <tr><th scope="row" data-short="Dec 7">Week of December 7</th><td data-value="219">219</td></tr>
          <tr><th scope="row" data-short="Dec 14">Week of December 14<small>Version 2.4</small></th><td data-value="1457">1,457</td></tr>
          <tr><th scope="row" data-short="Dec 21">Week of December 21</th><td data-value="190">190</td></tr>
          <tr data-partial><th scope="row" data-short="Dec 28">Week of December 28 (1 day)</th><td data-value="10">10</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <figure class="chart" data-chart="lines" data-unit="ms" data-limit="400" data-missing="no full day yet">
      <figcaption>
        <h3>Response time</h3>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="Response time, as a table">
        <table>
          <caption>Target: 400 ms</caption>
          <thead>
            <tr><th scope="col">Week</th><th scope="col">95% of requests</th><th scope="col">Median</th></tr>
          </thead>
          <tbody>
          <tr data-partial><th scope="row" data-short="Sep 28">Week of September 28 (4 days)</th><td data-value="207.45">207 ms</td><td data-value="87.81">88 ms</td></tr>
          <tr><th scope="row" data-short="Oct 5">Week of October 5</th><td data-value="204.21">204 ms</td><td data-value="88.3">88 ms</td></tr>
          <tr><th scope="row" data-short="Oct 12">Week of October 12</th><td data-value="206.39">206 ms</td><td data-value="88.32">88 ms</td></tr>
          <tr><th scope="row" data-short="Oct 19">Week of October 19</th><td data-value="206.71">207 ms</td><td data-value="87.73">88 ms</td></tr>
          <tr><th scope="row" data-short="Oct 26">Week of October 26</th><td data-value="204.85">205 ms</td><td data-value="88.1">88 ms</td></tr>
          <tr><th scope="row" data-short="Nov 2">Week of November 2</th><td data-value="204.24">204 ms</td><td data-value="88.32">88 ms</td></tr>
          <tr><th scope="row" data-short="Nov 9">Week of November 9</th><td data-value="204.66">205 ms</td><td data-value="88.33">88 ms</td></tr>
          <tr><th scope="row" data-short="Nov 16">Week of November 16</th><td data-value="205.33">205 ms</td><td data-value="87.98">88 ms</td></tr>
          <tr><th scope="row" data-short="Nov 23">Week of November 23</th><td data-value="205.05">205 ms</td><td data-value="87.9">88 ms</td></tr>
          <tr><th scope="row" data-short="Nov 30">Week of November 30</th><td data-value="205.94">206 ms</td><td data-value="88.18">88 ms</td></tr>
          <tr><th scope="row" data-short="Dec 7">Week of December 7</th><td data-value="203.56">204 ms</td><td data-value="88.05">88 ms</td></tr>
          <tr><th scope="row" data-short="Dec 14">Week of December 14<small>Version 2.4</small></th><td data-value="307.73">308 ms</td><td data-value="112.59">113 ms</td></tr>
          <tr><th scope="row" data-short="Dec 21">Week of December 21</th><td data-value="236.59">237 ms</td><td data-value="104.03">104 ms</td></tr>
          <tr data-partial><th scope="row" data-short="Dec 28">Week of December 28 (1 day)</th><td></td><td></td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <section class="board-main">
      <h3>Uptime, last 90 days</h3>
      <p>Orange: slow. Red, taller line: down.</p>
      <ul class="uptime" aria-label="Last 90 days" data-from="2026-09-30" data-to="2026-12-28" data-fine="No incident">
        <li>
          <strong>Photos</strong>
          <ol>
            <li data-state="warning"><time datetime="2026-12-17">Thursday, December 17</time>: <span>Slow for 35 minutes</span></li>
            <li data-state="fail"><time datetime="2026-12-18">Friday, December 18</time>: <span>Down for 42 minutes</span></li>
          </ol>
          <p>99.94%</p>
        </li>
        <li>
          <strong>Documents</strong>
          <ol>
            <li data-state="fail"><time datetime="2026-10-21">Wednesday, October 21</time>: <span>Down for 1 hour 50 minutes</span></li>
            <li data-state="warning"><time datetime="2026-11-08">Sunday, November 8</time>: <span>Slow for 1 hour 10 minutes</span></li>
            <li data-state="fail"><time datetime="2026-12-18">Friday, December 18</time>: <span>Down for 42 minutes</span></li>
          </ol>
          <p>99.81%</p>
        </li>
        <li>
          <strong>Mail</strong>
          <p>100%</p>
        </li>
      </ul>
    </section>
    <section class="board-side">
      <h3>Slowest pages</h3>
      <p>Response time, 95% of requests</p>
      <table class="ranking">
        <caption class="visually-hidden">Slowest pages</caption>
        <tbody>
          <tr><th scope="row"><a href="?page=search">Search in the albums</a></th><td data-value="1840">1,840 ms</td></tr>
          <tr><th scope="row"><a href="?page=import">Import of a shared folder</a></th><td data-value="1310">1,310 ms</td></tr>
          <tr><th scope="row"><a href="?page=preview">Preview of a document</a></th><td data-value="640">640 ms</td></tr>
          <tr><th scope="row"><a href="?page=messages">List of messages</a></th><td data-value="285">285 ms</td></tr>
          <tr><th scope="row"><a href="?page=home">Home</a></th><td data-value="120">120 ms</td></tr>
        </tbody>
      </table>
    </section>
  </div>
  <h2>Usage and resources</h2>
  <div class="board">
    <figure class="chart board-main" data-chart="heat" data-unit="requests per hour" data-less="Less" data-more="More">
      <figcaption>
        <h3>When the service is used</h3>
        <p>Requests per hour, on average</p>
        <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
      </figcaption>
      <div class="chart-table" role="region" tabindex="0" aria-label="When the service is used, as a table">
        <table>
          <thead>
            <tr><th scope="col">Day</th><th scope="col" data-short="12 AM">12 AM to 3 AM</th><th scope="col" data-short="3 AM">3 AM to 6 AM</th><th scope="col" data-short="6 AM">6 AM to 9 AM</th><th scope="col" data-short="9 AM">9 AM to 12 PM</th><th scope="col" data-short="12 PM">12 PM to 3 PM</th><th scope="col" data-short="3 PM">3 PM to 6 PM</th><th scope="col" data-short="6 PM">6 PM to 9 PM</th><th scope="col" data-short="9 PM">9 PM to 12 AM</th></tr>
          </thead>
          <tbody>
            <tr><th scope="row" data-short="Mon">Monday</th><td data-value="38">38</td><td data-value="30">30</td><td data-value="410">410</td><td data-value="1180">1,180</td><td data-value="1120">1,120</td><td data-value="940">940</td><td data-value="520">520</td><td data-value="480">480</td></tr>
            <tr><th scope="row" data-short="Tue">Tuesday</th><td data-value="36">36</td><td data-value="31">31</td><td data-value="420">420</td><td data-value="1210">1,210</td><td data-value="1090">1,090</td><td data-value="960">960</td><td data-value="540">540</td><td data-value="470">470</td></tr>
            <tr><th scope="row" data-short="Wed">Wednesday</th><td data-value="40">40</td><td data-value="29">29</td><td data-value="400">400</td><td data-value="1190">1,190</td><td data-value="1130">1,130</td><td data-value="900">900</td><td data-value="610">610</td><td data-value="500">500</td></tr>
            <tr><th scope="row" data-short="Thu">Thursday</th><td data-value="35">35</td><td data-value="32">32</td><td data-value="430">430</td><td data-value="1160">1,160</td><td data-value="1080">1,080</td><td data-value="930">930</td><td data-value="530">530</td><td data-value="490">490</td></tr>
            <tr><th scope="row" data-short="Fri">Friday</th><td data-value="41">41</td><td data-value="30">30</td><td data-value="390">390</td><td data-value="1090">1,090</td><td data-value="980">980</td><td data-value="720">720</td><td data-value="480">480</td><td data-value="560">560</td></tr>
            <tr><th scope="row" data-short="Sat">Saturday</th><td data-value="52">52</td><td data-value="28">28</td><td data-value="90">90</td><td data-value="380">380</td><td data-value="420">420</td><td data-value="440">440</td><td data-value="620">620</td><td data-value="780">780</td></tr>
            <tr><th scope="row" data-short="Sun">Sunday</th><td data-value="49">49</td><td data-value="27">27</td><td data-value="70">70</td><td data-value="340">340</td><td data-value="450">450</td><td data-value="460">460</td><td data-value="640">640</td><td data-value="700">700</td></tr>
          </tbody>
        </table>
      </div>
    </figure>
    <section class="board-side">
      <h3>Resources</h3>
      <p>As of December 28, 2:00 PM</p>
      <div class="quota">
        <label for="quota-memory">Memory</label>
        <p><strong>11.2</strong> of 32 GB</p>
        <meter id="quota-memory" min="0" max="32" low="24" high="28.8" optimum="0" value="11.2">11.2 of 32 GB</meter>
      </div>
      <div class="quota">
        <label for="quota-storage">Storage</label>
        <p><strong>964</strong> of 1,200 GB</p>
        <meter id="quota-storage" min="0" max="1200" low="900" high="1080" optimum="0" value="964">964 of 1,200 GB</meter>
      </div>
      <div class="quota">
        <label for="quota-backups">Remote backups</label>
        <p><strong>471.6</strong> of 500 GB</p>
        <meter id="quota-backups" min="0" max="500" low="375" high="450" optimum="0" value="471.6">471.6 of 500 GB</meter>
        <small>Full in about 9 days</small>
      </div>
    </section>
  </div>
</div>
</main>
</body>
```

## Which chart?

| The question | The component |
|---|---|
| Where do things stand? | [Key figures](figures.md) |
| How much, in each period? | [Chart](chart.md) in bars |
| How do measures change? | [Chart](chart.md) in lines |
| Is it the general case, or a few exceptions? | [Chart](chart.md) of a distribution |
| At what time? | [Chart](chart.md) in a grid |
| What weighs the most? | [Ranking](ranking.md) |
| How is a total divided? | [Share of a total](share.md) |
| Is it nearly full? | [Quota](quota.md) |
| Did it go down? | [Uptime](uptime.md) |

## Group by

Nine levels, from the minute to the year, but two or three at a time: those that stay readable for the chosen dates. To see finer, narrow the dates. In bold, the level on opening.

| Dates | Levels offered |
|---|---|
| One hour | **Minute**, 5 minutes |
| One day | 15 minutes, **Hour** |
| One week | **Hour**, Day |
| One quarter | **Day**, Week, Month |
| One year | **Week**, Month, Quarter |
| Several years | **Month**, Quarter, Year |

The server groups, and writes the titles again: "Requests per week". Bars are totals. Lines are averages, per hour below one day, per day beyond: their scale does not depend on the level.

## Contract

| Class or attribute | Role |
|---|---|
| `<form class="board-top">`, `aria-label` | The title of the page, the grouping, the [period](period.md), and a `no-script` button. |
| `board-by`, `role="radiogroup"`, `aria-labelledby` | Around the words "Group by" and a [segmented control](segmented.md). |
| `<h2>` or `<h3>` | The title of a part, right before its `board`. |
| `<div class="board">` | Required. One surface, cut into cells. One child per cell: the `<figure>` of a [chart](chart.md), or a `<section>` with a title and an optional `<p>`. |
| `board-main`, `board-side` | On a cell: two thirds, one third. With neither: half. |
| `board-wide` | On a cell: the whole width. |
| `data-chart-together` | On a `board` whose charts have the same periods: what is read on one is read on all. |

When the `board` is less than 700 px wide, the cells go one under the other.

## Rules

| Rule | | Check |
|---|---|---|
| **TDB-01** | A summary, then two to four titled parts. | review |
| **TDB-02** | A part starts with what matters most: one main chart, larger, or two of the same weight. | review |
| **TDB-03** | Nothing is hidden behind a tab. | review |
| **TDB-04** | The dates and the grouping apply to the whole screen. A cell that does not follow them says its own dates: "Uptime, last 90 days". | review |
| **TDB-05** | Two or three levels, never more than 160 bars. | review |
| **TDB-06** | Changing the dates keeps the level if it still exists, otherwise takes the one on opening. | review |
| **TDB-07** | The same total shows at every level. | review |

## Keyboard and screen readers

The titles of the parts make it possible to jump from one to another. Each chart is a single stop of the <kbd>Tab</kbd> key.

## Without JavaScript, with htmx

Without a script, "Apply" sends the form, and the tables are read in the place of the drawings.

With htmx, each choice replaces what follows the settings. The settings stay in place.

```html
<form class="board-top" id="overview-form" method="get" aria-label="Grouping and dates"
      hx-get="/overview" hx-trigger="submit, input delay:300ms" hx-sync="this:replace"
      hx-target="#overview" hx-indicator="#overview" hx-push-url="true">
  <!-- The title, "Group by", the period -->
</form>
<div id="overview"><!-- The key figures and the parts --></div>
```

The response holds the key figures and the parts, then the failure and the levels of the new dates:

```html
<div class="figures">…</div>
<h2>Activity</h2>
<div class="board" data-chart-together>…</div>
<div class="empty" role="alert" data-failed hidden>
  <h2>The data cannot be shown</h2>
  <p>The server did not answer. Your dates are kept.</p>
  <button class="btn" type="submit" form="overview-form" data-busy="Trying again">Try again</button>
</div>
<div id="overview-levels" hx-swap-oob="innerMorph">
  <label><input type="radio" name="group" value="hour" checked>Hour</label>
  <label><input type="radio" name="group" value="day">Day</label>
</div>
```

- `innerMorph` keeps the focus on the level that was just chosen.
- `data-busy`, on the first `<small>` of the key figures, says the [wait](spinner.md); the numbers and the drawings fade.
