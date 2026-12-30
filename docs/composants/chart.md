# Chart

Show how a measure changes, spreads or compares over time.

<!-- Also called: graph plot bars columns lines curves histogram distribution heatmap grid dataviz -->

- **Use it** when the shape matters more than each value: a rise, a peak, a dip, a habit.
- **Use something else** to look up an exact value ([table](table.md)), or for two or three numbers (a sentence).

The application writes a table. `charts.js` draws it, and "View as table" brings it back. It is separate from `brume.js`, so that only the pages with charts load it:

```html
<script src="/static/brume/charts.js"></script>
```

## Example

Bars: how much, in each period. The parts of one total are stacked.

```html demo
<figure class="chart" data-chart="bars">
  <figcaption>
    <h3>Requests per day</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Requests per day, as a table">
    <table>
      <thead>
        <tr><th scope="col">Day</th><th scope="col">Successful</th><th scope="col" data-series="fail">Failed</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="Dec 14"><a href="?day=2026-12-14">Monday, December 14</a></th><td data-value="15859">15,859</td><td data-value="31">31</td></tr>
        <tr><th scope="row" data-short="Dec 15"><a href="?day=2026-12-15">Tuesday, December 15</a></th><td data-value="16212">16,212</td><td data-value="28">28</td></tr>
        <tr><th scope="row" data-short="Dec 16"><a href="?day=2026-12-16">Wednesday, December 16</a></th><td data-value="14640">14,640</td><td data-value="340">340</td></tr>
        <tr><th scope="row" data-short="Dec 17"><a href="?day=2026-12-17">Thursday, December 17</a><small>Version 2.4</small></th><td data-value="12093">12,093</td><td data-value="1117">1,117</td></tr>
        <tr><th scope="row" data-short="Dec 18"><a href="?day=2026-12-18">Friday, December 18</a></th><td data-value="14425">14,425</td><td data-value="45">45</td></tr>
        <tr><th scope="row" data-short="Dec 19"><a href="?day=2026-12-19">Saturday, December 19</a></th><td data-value="10106">10,106</td><td data-value="14">14</td></tr>
        <tr><th scope="row" data-short="Dec 20"><a href="?day=2026-12-20">Sunday, December 20</a></th><td data-value="10632">10,632</td><td data-value="18">18</td></tr>
        <tr><th scope="row" data-short="Dec 21"><a href="?day=2026-12-21">Monday, December 21</a></th><td data-value="15610">15,610</td><td data-value="30">30</td></tr>
        <tr><th scope="row" data-short="Dec 22"><a href="?day=2026-12-22">Tuesday, December 22</a></th><td data-value="15894">15,894</td><td data-value="26">26</td></tr>
        <tr><th scope="row" data-short="Dec 23"><a href="?day=2026-12-23">Wednesday, December 23</a></th><td data-value="16777">16,777</td><td data-value="33">33</td></tr>
        <tr><th scope="row" data-short="Dec 24"><a href="?day=2026-12-24">Thursday, December 24</a></th><td data-value="13019">13,019</td><td data-value="21">21</td></tr>
        <tr><th scope="row" data-short="Dec 25"><a href="?day=2026-12-25">Friday, December 25</a></th><td data-value="8101">8,101</td><td data-value="9">9</td></tr>
        <tr><th scope="row" data-short="Dec 26"><a href="?day=2026-12-26">Saturday, December 26</a></th><td data-value="8248">8,248</td><td data-value="12">12</td></tr>
        <tr><th scope="row" data-short="Dec 27"><a href="?day=2026-12-27">Sunday, December 27</a></th><td data-value="9025">9,025</td><td data-value="15">15</td></tr>
        <tr data-partial><th scope="row" data-short="Dec 28"><a href="?day=2026-12-28">Monday, December 28 (in progress)</a></th><td data-value="6510">6,510</td><td data-value="10">10</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

## Variants and states

**Lines.** How one or more measures change. A missing value breaks the line. `data-limit` draws a target, and the `<caption>` gives its text.

```html demo
<figure class="chart" data-chart="lines" data-unit="ms" data-limit="400" data-missing="not measured">
  <figcaption>
    <h3>Response time</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Response time, as a table">
    <table>
      <caption>Target: 400 ms</caption>
      <thead>
        <tr><th scope="col">Day</th><th scope="col">95% of requests</th><th scope="col">Median</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="Dec 14">Monday, December 14</th><td data-value="212">212 ms</td><td data-value="92">92 ms</td></tr>
        <tr><th scope="row" data-short="Dec 15">Tuesday, December 15</th><td data-value="208">208 ms</td><td data-value="90">90 ms</td></tr>
        <tr><th scope="row" data-short="Dec 16">Wednesday, December 16</th><td data-value="236">236 ms</td><td data-value="97">97 ms</td></tr>
        <tr><th scope="row" data-short="Dec 17">Thursday, December 17</th><td data-value="431">431 ms</td><td data-value="128">128 ms</td></tr>
        <tr><th scope="row" data-short="Dec 18">Friday, December 18</th><td data-value="284">284 ms</td><td data-value="104">104 ms</td></tr>
        <tr><th scope="row" data-short="Dec 19">Saturday, December 19</th><td data-value="205">205 ms</td><td data-value="88">88 ms</td></tr>
        <tr><th scope="row" data-short="Dec 20">Sunday, December 20</th><td data-value="199">199 ms</td><td data-value="86">86 ms</td></tr>
        <tr><th scope="row" data-short="Dec 21">Monday, December 21</th><td data-value="210">210 ms</td><td data-value="91">91 ms</td></tr>
        <tr><th scope="row" data-short="Dec 22">Tuesday, December 22</th><td></td><td></td></tr>
        <tr><th scope="row" data-short="Dec 23">Wednesday, December 23</th><td></td><td></td></tr>
        <tr><th scope="row" data-short="Dec 24">Thursday, December 24</th><td data-value="214">214 ms</td><td data-value="93">93 ms</td></tr>
        <tr><th scope="row" data-short="Dec 25">Friday, December 25</th><td data-value="188">188 ms</td><td data-value="84">84 ms</td></tr>
        <tr><th scope="row" data-short="Dec 26">Saturday, December 26</th><td data-value="191">191 ms</td><td data-value="85">85 ms</td></tr>
        <tr><th scope="row" data-short="Dec 27">Sunday, December 27</th><td data-value="196">196 ms</td><td data-value="87">87 ms</td></tr>
        <tr data-partial><th scope="row" data-short="Dec 28">Monday, December 28 (in progress)</th><td data-value="204">204 ms</td><td data-value="90">90 ms</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Next to the previous period.** `data-series="previous"`: a mark across each bar, or a dashed line.

```html demo
<figure class="chart" data-chart="bars" data-unit="€">
  <figcaption>
    <h3>Spending per month</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Spending per month, as a table">
    <table>
      <thead>
        <tr><th scope="col">Month</th><th scope="col">2026</th><th scope="col" data-series="previous">2025</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="Jan">January 2026</th><td data-value="1610">€1,610</td><td data-value="1580">€1,580</td></tr>
        <tr><th scope="row" data-short="Feb">February 2026</th><td data-value="1545">€1,545</td><td data-value="1490">€1,490</td></tr>
        <tr><th scope="row" data-short="Mar">March 2026</th><td data-value="1390">€1,390</td><td data-value="1420">€1,420</td></tr>
        <tr><th scope="row" data-short="Apr">April 2026</th><td data-value="1322">€1,322</td><td data-value="1295">€1,295</td></tr>
        <tr><th scope="row" data-short="May">May 2026</th><td data-value="1348">€1,348</td><td data-value="1410">€1,410</td></tr>
        <tr><th scope="row" data-short="Jun">June 2026</th><td data-value="1405">€1,405</td><td data-value="1380">€1,380</td></tr>
        <tr><th scope="row" data-short="Jul">July 2026</th><td data-value="2060">€2,060</td><td data-value="1870">€1,870</td></tr>
        <tr><th scope="row" data-short="Aug">August 2026</th><td data-value="1985">€1,985</td><td data-value="1905">€1,905</td></tr>
        <tr><th scope="row" data-short="Sep">September 2026</th><td data-value="1475">€1,475</td><td data-value="1440">€1,440</td></tr>
        <tr><th scope="row" data-short="Oct">October 2026</th><td data-value="1366">€1,366</td><td data-value="1420">€1,420</td></tr>
        <tr><th scope="row" data-short="Nov">November 2026</th><td data-value="1420">€1,420</td><td data-value="1455">€1,455</td></tr>
        <tr data-partial><th scope="row" data-short="Dec">December 2026 (in progress)</th><td data-value="1190">€1,190</td><td data-value="1690">€1,690</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

With lines, the previous period is dashed. Here, an empty `data-short` leaves one label every six hours, and the hours to come have no value yet.

```html demo
<figure class="chart" data-chart="lines" data-unit="ms" data-missing="not yet">
  <figcaption>
    <h3>Response time today</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Response time today, as a table">
    <table>
      <thead>
        <tr><th scope="col">Hour</th><th scope="col">Today</th><th scope="col" data-series="previous">Yesterday</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="12 AM">12 AM to 1 AM</th><td data-value="182">182 ms</td><td data-value="184">184 ms</td></tr>
        <tr><th scope="row" data-short="">1 AM to 2 AM</th><td data-value="176">176 ms</td><td data-value="179">179 ms</td></tr>
        <tr><th scope="row" data-short="">2 AM to 3 AM</th><td data-value="171">171 ms</td><td data-value="173">173 ms</td></tr>
        <tr><th scope="row" data-short="">3 AM to 4 AM</th><td data-value="174">174 ms</td><td data-value="172">172 ms</td></tr>
        <tr><th scope="row" data-short="">4 AM to 5 AM</th><td data-value="180">180 ms</td><td data-value="178">178 ms</td></tr>
        <tr><th scope="row" data-short="">5 AM to 6 AM</th><td data-value="188">188 ms</td><td data-value="190">190 ms</td></tr>
        <tr><th scope="row" data-short="6 AM">6 AM to 7 AM</th><td data-value="205">205 ms</td><td data-value="211">211 ms</td></tr>
        <tr><th scope="row" data-short="">7 AM to 8 AM</th><td data-value="231">231 ms</td><td data-value="228">228 ms</td></tr>
        <tr><th scope="row" data-short="">8 AM to 9 AM</th><td data-value="262">262 ms</td><td data-value="249">249 ms</td></tr>
        <tr><th scope="row" data-short="">9 AM to 10 AM</th><td data-value="284">284 ms</td><td data-value="263">263 ms</td></tr>
        <tr><th scope="row" data-short="">10 AM to 11 AM</th><td data-value="291">291 ms</td><td data-value="270">270 ms</td></tr>
        <tr><th scope="row" data-short="">11 AM to 12 PM</th><td data-value="279">279 ms</td><td data-value="266">266 ms</td></tr>
        <tr><th scope="row" data-short="12 PM">12 PM to 1 PM</th><td data-value="268">268 ms</td><td data-value="251">251 ms</td></tr>
        <tr><th scope="row" data-short="">1 PM to 2 PM</th><td data-value="274">274 ms</td><td data-value="258">258 ms</td></tr>
        <tr data-partial><th scope="row" data-short="">2 PM to 3 PM (in progress)</th><td data-value="266">266 ms</td><td data-value="262">262 ms</td></tr>
        <tr><th scope="row" data-short="">3 PM to 4 PM</th><td></td><td data-value="255">255 ms</td></tr>
        <tr><th scope="row" data-short="">4 PM to 5 PM</th><td></td><td data-value="247">247 ms</td></tr>
        <tr><th scope="row" data-short="">5 PM to 6 PM</th><td></td><td data-value="236">236 ms</td></tr>
        <tr><th scope="row" data-short="6 PM">6 PM to 7 PM</th><td></td><td data-value="229">229 ms</td></tr>
        <tr><th scope="row" data-short="">7 PM to 8 PM</th><td></td><td data-value="224">224 ms</td></tr>
        <tr><th scope="row" data-short="">8 PM to 9 PM</th><td></td><td data-value="218">218 ms</td></tr>
        <tr><th scope="row" data-short="">9 PM to 10 PM</th><td></td><td data-value="207">207 ms</td></tr>
        <tr><th scope="row" data-short="">10 PM to 11 PM</th><td></td><td data-value="196">196 ms</td></tr>
        <tr><th scope="row" data-short="">11 PM to 12 AM</th><td></td><td data-value="188">188 ms</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Negative values.** The bars go below zero. Nothing to add.

```html demo
<figure class="chart" data-chart="bars" data-unit="€">
  <figcaption>
    <h3>Left over per month</h3>
    <p>Deposits minus spending</p>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Left over per month, as a table">
    <table>
      <thead>
        <tr><th scope="col">Month</th><th scope="col">Left over</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="Jan">January 2026</th><td data-value="295">€295</td></tr>
        <tr><th scope="row" data-short="Feb">February 2026</th><td data-value="360">€360</td></tr>
        <tr><th scope="row" data-short="Mar">March 2026</th><td data-value="515">€515</td></tr>
        <tr><th scope="row" data-short="Apr">April 2026</th><td data-value="583">€583</td></tr>
        <tr><th scope="row" data-short="May">May 2026</th><td data-value="557">€557</td></tr>
        <tr><th scope="row" data-short="Jun">June 2026</th><td data-value="500">€500</td></tr>
        <tr><th scope="row" data-short="Jul">July 2026</th><td data-value="-155">−€155</td></tr>
        <tr><th scope="row" data-short="Aug">August 2026</th><td data-value="-80">−€80</td></tr>
        <tr><th scope="row" data-short="Sep">September 2026</th><td data-value="430">€430</td></tr>
        <tr><th scope="row" data-short="Oct">October 2026</th><td data-value="539">€539</td></tr>
        <tr><th scope="row" data-short="Nov">November 2026</th><td data-value="485">€485</td></tr>
        <tr data-partial><th scope="row" data-short="Dec">December 2026 (in progress)</th><td data-value="715">€715</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Series that stand for a state.** `data-series="warning"` for what needs a look, `data-series="fail"` for what failed.

```html demo
<figure class="chart" data-chart="bars">
  <figcaption>
    <h3>Backups per day</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Backups per day, as a table">
    <table>
      <thead>
        <tr><th scope="col">Day</th><th scope="col">Successful</th><th scope="col" data-series="warning">Late</th><th scope="col" data-series="fail">Failed</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="Dec 22">Tuesday, December 22</th><td data-value="14">14</td><td data-value="0">0</td><td data-value="0">0</td></tr>
        <tr><th scope="row" data-short="Dec 23">Wednesday, December 23</th><td data-value="13">13</td><td data-value="1">1</td><td data-value="0">0</td></tr>
        <tr><th scope="row" data-short="Dec 24">Thursday, December 24</th><td data-value="14">14</td><td data-value="0">0</td><td data-value="0">0</td></tr>
        <tr><th scope="row" data-short="Dec 25">Friday, December 25</th><td data-value="11">11</td><td data-value="1">1</td><td data-value="2">2</td></tr>
        <tr><th scope="row" data-short="Dec 26">Saturday, December 26</th><td data-value="12">12</td><td data-value="2">2</td><td data-value="0">0</td></tr>
        <tr><th scope="row" data-short="Dec 27">Sunday, December 27</th><td data-value="14">14</td><td data-value="0">0</td><td data-value="0">0</td></tr>
        <tr data-partial><th scope="row" data-short="Dec 28">Monday, December 28 (in progress)</th><td data-value="9">9</td><td data-value="1">1</td><td data-value="0">0</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Several series, on the main chart.** `data-series="1"` to `"4"` keep the color of a series from one chart to another, `other` groups the rest in gray. `chart-tall` gives the drawing more height.

```html demo
<figure class="chart chart-tall" data-chart="bars" data-unit="GB">
  <figcaption>
    <h3>Storage added per week</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Storage added per week, as a table">
    <table>
      <thead>
        <tr><th scope="col">Week</th><th scope="col" data-series="1">Photos</th><th scope="col" data-series="2">Documents</th><th scope="col" data-series="3">Mail</th><th scope="col" data-series="4">Music</th><th scope="col" data-series="other">Other</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="Nov 2">Week of November 2</th><td data-value="42">42 GB</td><td data-value="18">18 GB</td><td data-value="9">9 GB</td><td data-value="6">6 GB</td><td data-value="4">4 GB</td></tr>
        <tr><th scope="row" data-short="Nov 9">Week of November 9</th><td data-value="38">38 GB</td><td data-value="21">21 GB</td><td data-value="8">8 GB</td><td data-value="5">5 GB</td><td data-value="5">5 GB</td></tr>
        <tr><th scope="row" data-short="Nov 16">Week of November 16</th><td data-value="45">45 GB</td><td data-value="17">17 GB</td><td data-value="10">10 GB</td><td data-value="6">6 GB</td><td data-value="4">4 GB</td></tr>
        <tr><th scope="row" data-short="Nov 23">Week of November 23</th><td data-value="40">40 GB</td><td data-value="19">19 GB</td><td data-value="9">9 GB</td><td data-value="7">7 GB</td><td data-value="3">3 GB</td></tr>
        <tr><th scope="row" data-short="Nov 30">Week of November 30</th><td data-value="47">47 GB</td><td data-value="20">20 GB</td><td data-value="8">8 GB</td><td data-value="5">5 GB</td><td data-value="5">5 GB</td></tr>
        <tr><th scope="row" data-short="Dec 7">Week of December 7</th><td data-value="44">44 GB</td><td data-value="23">23 GB</td><td data-value="11">11 GB</td><td data-value="6">6 GB</td><td data-value="4">4 GB</td></tr>
        <tr><th scope="row" data-short="Dec 14">Week of December 14</th><td data-value="52">52 GB</td><td data-value="16">16 GB</td><td data-value="9">9 GB</td><td data-value="5">5 GB</td><td data-value="3">3 GB</td></tr>
        <tr><th scope="row" data-short="Dec 21">Week of December 21</th><td data-value="78">78 GB</td><td data-value="12">12 GB</td><td data-value="7">7 GB</td><td data-value="9">9 GB</td><td data-value="4">4 GB</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Distribution.** The general case, or a few exceptions? One bar per range, with no space between them.

```html demo
<figure class="chart" data-chart="histogram">
  <figcaption>
    <h3>Distribution of response times</h3>
    <p>Requests this week</p>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Distribution of response times, as a table">
    <table>
      <thead>
        <tr><th scope="col">Duration</th><th scope="col">Requests</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="0">0 to 50 ms</th><td data-value="4120">4,120</td></tr>
        <tr><th scope="row" data-short="50">50 to 100 ms</th><td data-value="21800">21,800</td></tr>
        <tr><th scope="row" data-short="100">100 to 150 ms<small>Median</small></th><td data-value="38400">38,400</td></tr>
        <tr><th scope="row" data-short="150">150 to 200 ms</th><td data-value="24100">24,100</td></tr>
        <tr><th scope="row" data-short="200">200 to 250 ms</th><td data-value="11600">11,600</td></tr>
        <tr><th scope="row" data-short="250">250 to 300 ms</th><td data-value="6300">6,300</td></tr>
        <tr><th scope="row" data-short="300">300 to 350 ms<small>95%</small></th><td data-value="3900">3,900</td></tr>
        <tr><th scope="row" data-short="350">350 to 400 ms</th><td data-value="2100">2,100</td></tr>
        <tr><th scope="row" data-short="400">400 to 450 ms</th><td data-value="1240">1,240</td></tr>
        <tr><th scope="row" data-short="450">450 to 500 ms</th><td data-value="760">760</td></tr>
        <tr><th scope="row" data-short="500">500 to 550 ms</th><td data-value="540">540</td></tr>
        <tr><th scope="row" data-short="550+">550 ms and over</th><td data-value="410">410</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Grid.** At what time? Two entries, such as the days and the hours: the darker, the more there is.

```html demo
<figure class="chart" data-chart="heat" data-unit="requests per hour" data-less="Less" data-more="More">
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
```

A cell with no measure stays empty, with an outline: it does not pass for a zero.

```html demo
<figure class="chart" data-chart="heat" data-unit="slow requests" data-missing="not measured" data-less="Less" data-more="More">
  <figcaption>
    <h3>Slow requests by service</h3>
    <button type="button" data-chart-switch="View as chart" hidden>View as table</button>
  </figcaption>
  <div class="chart-table" role="region" tabindex="0" aria-label="Slow requests by service, as a table">
    <table>
      <thead>
        <tr><th scope="col">Service</th><th scope="col" data-short="Jul">July</th><th scope="col" data-short="Aug">August</th><th scope="col" data-short="Sep">September</th><th scope="col" data-short="Oct">October</th><th scope="col" data-short="Nov">November</th><th scope="col" data-short="Dec">December</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row" data-short="Photos">Photos</th><td data-value="12">12</td><td data-value="9">9</td><td data-value="14">14</td><td data-value="31">31</td><td data-value="18">18</td><td data-value="11">11</td></tr>
        <tr><th scope="row" data-short="Docs">Documents</th><td data-value="4">4</td><td data-value="6">6</td><td data-value="0">0</td><td data-value="8">8</td><td data-value="5">5</td><td data-value="3">3</td></tr>
        <tr><th scope="row" data-short="Mail">Mail</th><td></td><td></td><td></td><td data-value="7">7</td><td data-value="2">2</td><td data-value="0">0</td></tr>
      </tbody>
    </table>
  </div>
</figure>
```

**Nothing to show, waiting, failure.** An [empty state](empty.md) or a [spinner](spinner.md) takes the place of the drawing, at the same height. The title of the chart is enough for the empty state. The failure repeats it: it replaces everything else.

```html demo
<figure class="chart">
  <figcaption><h3>Failed requests</h3></figcaption>
  <div class="empty">
    <p>No failed requests between December 1 and 28.</p>
    <a class="btn" href="?days=90">View the last 90 days</a>
  </div>
</figure>
```

```html demo
<figure class="chart">
  <figcaption><h3>Traffic by service</h3></figcaption>
  <p class="spinner" role="status">Calculating the traffic</p>
  <div class="empty" role="alert" data-failed hidden>
    <h3>Traffic by service</h3>
    <p>The data could not be read.</p>
    <a class="btn" href="?">Try again</a>
  </div>
  <a class="no-script" href="?traffic">Calculate the traffic</a>
</figure>
```

The same failure, once it shows:

```html demo
<figure class="chart">
  <div class="empty" role="alert">
    <h3>Traffic by service</h3>
    <p>The data could not be read.</p>
    <a class="btn" href="?">Try again</a>
  </div>
</figure>
```

## Contract

| Class or attribute | Role |
|---|---|
| `<figure class="chart">` | Required. `chart-tall` as well for the main chart and its neighbors on the same row. |
| `data-chart` | Required, except when there is nothing to draw. `bars`, `lines`, `histogram` or `heat`. |
| `<figcaption>` | Required. A title, `<h2>`, `<h3>` or `<h4>`, which also names the drawing. An optional `<p>` says more about the measure. |
| `data-chart-switch`, `hidden` | Required, on the "View as table" button: the text of the other state. The script shows the button. |
| `chart-table`, `role="region"`, `tabindex="0"`, `aria-label` | Required, around the table, which scrolls when it is long. |
| `<thead>` | One row only. The first cell names the periods, each of the next ones a series. The legend is made from it. |
| `data-series` | On the header of a series, what it stands for: `fail`, `warning`, `other`, `previous`, or `1` to `4` to keep its color from one chart to another. Without it, the colors follow the order. |
| `data-value` | On each cell: the number, with a decimal point. The application writes the text of the cell, with its unit. An empty cell, without `data-value`: no measure. |
| `data-short` | On the header of a row or a column: the short text of the axis. Empty: no text at that place. |
| `<small>` | In the header of a row: an event, marked with a vertical line. |
| `<a>` | In the header of a row: a click on the drawing leads there. |
| `data-partial` | On the row of an incomplete period: pale bar, dotted line. The header says it too. |
| `data-unit` | The unit of the axis: `ms`, `€`. For a grid, the name of what is counted. |
| `data-limit`, `<caption>` | A target, and its text in the caption of the table: "Target: 400 ms". |
| `data-missing` | What to read for an empty cell. Required if there can be some. |
| `data-less`, `data-more` | For a grid: both ends of the scale. |

## Rules

| Rule | | Check |
|---|---|---|
| **GRA-01** | The title names the measure, and the period when it is a total: "Response time", "Requests per day". | review |
| **GRA-02** | Four series at most, then "Other", in gray. | review |
| **GRA-03** | A series keeps its color everywhere. Red and orange are reserved for failures and warnings. | review |
| **GRA-04** | The scale always starts from zero. A single scale per chart. | test |
| **GRA-05** | A missing measure is not a zero: the cell stays empty. | test |
| **GRA-06** | Bars show totals, lines show averages. The current day does not count in the average of its week or its month. | review |
| **GRA-07** | No pie chart: two close shares cannot be compared in it. Use a [share of a total](share.md). | review |
| **GRA-08** | The table holds everything that the drawing says. | test |

## Keyboard and screen readers

- The drawing is a single stop of the <kbd>Tab</kbd> key. The arrows go from one period to another, <kbd>Home</kbd> and <kbd>End</kbd> to both ends, <kbd>Esc</kbd> closes the values. <kbd>Enter</kbd> follows the link of the row; a click with <kbd>Ctrl</kbd> opens it in another tab.
- In a grid, the up and down arrows change the day.
- It is announced as a slider, with its title and, at each place, the period and all its values.
- With a finger, a touch shows the values without following the link, which is in the table.

## Without JavaScript, with htmx

Without a script, the table is read in the place of the drawing, at the same height.

A response replaces the whole `<figure>`, or what holds it. A chart that arrives after the page:

```html
<figure class="chart" hx-get="/charts/traffic" hx-trigger="load" hx-swap="outerHTML">
  <figcaption><h3>Traffic by service</h3></figcaption>
  <p class="spinner" role="status">Calculating the traffic</p>
  <div class="empty" role="alert" data-failed hidden>
    <h3>Traffic by service</h3>
    <p>The data could not be read.</p>
    <a class="btn" href="?">Try again</a>
  </div>
</figure>
```

For a chart that updates, `data-busy` on the `<p>` of the `<figcaption>` gives the sentence of the [wait](spinner.md), and the old drawing fades, after one second. `hx-indicator` targets the `<figure>`.
