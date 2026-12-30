# Changelog

What an application has to change when it moves to a new version. A version that is not listed asks for nothing.

## Unreleased

**Minified files.** Brume now comes with `brume.min.css`, `brume.min.js` and `charts.min.js`, about a third lighter once compressed. The files that you load today stay, so nothing breaks if you change nothing.

Before:

```html
<link rel="stylesheet" href="/static/brume/brume.css">
<script src="/static/brume/brume.js"></script>
<script src="/static/brume/charts.js"></script>
```

After:

```html
<link rel="stylesheet" href="/static/brume/brume.min.css">
<script src="/static/brume/brume.min.js"></script>
<script src="/static/brume/charts.min.js"></script>
```

## 0.11.0

**Filters.** The row of dropdown lists is replaced by one button for each filter. The old HTML still sends the same data, but has lost its styles. Follow the page of the [filters](docs/components/filters.md).

Before:

```html
<form class="filters" method="get" role="search" aria-label="People">
  <label class="visually-hidden" for="filter-q">Search people</label>
  <input class="input" id="filter-q" name="q" type="search" placeholder="Name or email address">
  <label class="visually-hidden" for="filter-group">Group</label>
  <select class="input" id="filter-group" name="group">
    <option value="">Group: all</option>
    <option>Friends</option>
  </select>
  <button class="btn" type="submit">Filter</button>
</form>
```

After:

```html
<form class="filters" method="get" role="search" aria-label="People" data-submit>
  <div class="filters-search">
    <svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#search"/></svg>
    <input class="input" type="search" name="q" aria-label="Search people" placeholder="Name or email address">
  </div>
  <div class="filter">
    <button type="button" popovertarget="people-group"><span class="filter-name">Group</span><span class="filter-value"></span><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#chevron-down"/></svg></button>
    <button type="button" data-filter-clear aria-label="Remove the filter Group"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#x"/></svg></button>
    <div class="panel" popover id="people-group" role="dialog" aria-label="Group">
      <fieldset>
        <legend class="visually-hidden">Group</legend>
        <label class="check"><input type="checkbox" name="group" value="friends">Friends</label>
      </fieldset>
      <button class="btn btn-primary panel-done" type="button" popovertarget="people-group" popovertargetaction="hide">Show people</button>
    </div>
  </div>
  <button class="btn no-script" type="submit">Filter</button>
</form>
```

One filter can now receive several values: the server reads `group=friends&group=family`.

The link “Remove the filters” leaves the form for the `results` line, above the [table](docs/components/table.md).
