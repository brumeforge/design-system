// Charts of Brume, for the pages that have some. Each one is drawn from the table or the list that the page already
// holds: without this file, that is what is read.
(() => {
  const lang = document.documentElement.lang || undefined;
  const full = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const compact = new Intl.NumberFormat(lang, { notation: "compact", maximumFractionDigits: 1 });
  const { ceil, floor, max, min, round } = Math;

  function fill(node, attributes, children) {
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    node.append(...children);
    return node;
  }
  const html = (name, attributes = {}, ...children) => fill(document.createElement(name), attributes, children);
  const svg = (name, attributes = {}, ...children) =>
    fill(document.createElementNS("http://www.w3.org/2000/svg", name), attributes, children);

  const between = (value, low, high) => max(low, min(value, high));

  // ---- Reading a place, with a pointer or with the arrow keys.

  // For each drawing: `draw`, its `tip`, the `place` read last, and `reader`, renewed each time it is drawn:
  // { count, at(x, y), say(i), show(i), hide(), follow(i), up, dated }.
  const plots = new WeakMap();

  function surface(name, draw) {
    const tip = html("div", { class: "plot-tip", hidden: "" });
    const plot = html("div", { class: "plot", tabindex: 0, role: "slider", "aria-label": name, "aria-valuemin": 0 }, tip);
    plots.set(plot, { draw, tip });
    sizes.observe(plot);
    return plot;
  }

  function canvas(plot, height = plot.clientHeight) {
    plot.querySelector("svg")?.remove();
    const root = svg("svg", { width: plot.clientWidth, height, "aria-hidden": "true" });
    plot.prepend(root);
    return root;
  }

  function setReader(plot, reader) {
    const state = plots.get(plot);
    state.reader = reader;
    if (!(state.place < reader.count)) state.place = reader.count - 1;
    plot.setAttribute("aria-valuemax", reader.count - 1);
    tell(plot);
  }

  function tell(plot) {
    const { place, reader } = plots.get(plot);
    plot.setAttribute("aria-valuenow", place);
    plot.setAttribute("aria-valuetext", reader.say(place));
  }

  // Charts of the same moments are read together.
  function mirror(plot, action) {
    const { dated, count } = plots.get(plot).reader;
    if (!dated) return;
    for (const other of plot.closest("[data-chart-together]")?.querySelectorAll(".plot") ?? []) {
      const reader = plots.get(other)?.reader;
      if (other !== plot && other.clientWidth && reader?.dated && reader.count === count) action(reader);
    }
  }

  function go(plot, i) {
    const state = plots.get(plot);
    state.place = i;
    tell(plot);
    state.reader.show(i);
    mirror(plot, (reader) => reader.show(i));
  }

  function leave(plot) {
    plots.get(plot).reader.hide();
    mirror(plot, (reader) => reader.hide());
  }

  const plotOf = ({ target }) => target.closest?.(".plot");
  function under(plot, event) {
    const box = plot.getBoundingClientRect();
    return plots.get(plot).reader.at(event.clientX - box.left, event.clientY - box.top);
  }

  let touched = null; // The drawing that a finger reads: it keeps its values until another place is touched.

  for (const type of ["pointerdown", "pointermove"]) {
    document.addEventListener(type, (event) => {
      const plot = plotOf(event);
      if (type === "pointerdown") {
        if (touched && touched !== plot) leave(touched);
        touched = event.pointerType === "mouse" ? null : plot;
      }
      if (!plot) return;
      const i = under(plot, event);
      if (i === null) leave(plot);
      else go(plot, i);
    });
  }

  document.addEventListener("pointerout", (event) => {
    const plot = plotOf(event);
    if (!plot || plot === touched || plot.contains(event.relatedTarget)) return;
    if (plot.matches(":focus-visible")) go(plot, plots.get(plot).place);
    else leave(plot);
  });

  document.addEventListener("focusin", (event) => {
    const plot = plotOf(event);
    if (plot?.matches(":focus-visible")) go(plot, plots.get(plot).place);
  });

  document.addEventListener("focusout", (event) => {
    const plot = plotOf(event);
    if (plot && plot !== touched) leave(plot);
  });

  document.addEventListener("keydown", (event) => {
    const plot = plotOf(event);
    if (!plot) return;
    const { place, reader } = plots.get(plot);
    const { count, up = 1 } = reader;
    if (event.key === "Escape") return leave(plot);
    if (event.key === "Enter") return reader.follow?.(place);
    const places = {
      ArrowLeft: place - 1,
      ArrowRight: place + 1,
      ArrowUp: place - up,
      ArrowDown: place + up,
      Home: 0,
      End: count - 1,
    };
    if (!(event.key in places)) return;
    event.preventDefault();
    if (places[event.key] >= 0 && places[event.key] < count) go(plot, places[event.key]);
  });

  // The values of a place: beside it, never over it.
  function showTip(plot, title, lines, x) {
    const { tip } = plots.get(plot);
    tip.replaceChildren(
      html("b", {}, title),
      ...lines.map(({ key, value = "", name = "" }) =>
        html("p", key ? { "data-series": key } : {}, html("b", {}, value), html("span", {}, name)),
      ),
    );
    tip.hidden = false;
    const left = x > plot.clientWidth / 2 ? x - tip.offsetWidth - 14 : x + 14;
    tip.style.left = `${between(left, 0, max(0, plot.clientWidth - tip.offsetWidth))}px`;
    return tip;
  }

  // ---- Charts, drawn from their table.

  // The text of a cell, without the note that a <small> adds.
  const words = (cell) =>
    [...cell.childNodes].map((node) => (node.nodeName === "SMALL" ? "" : node.textContent)).join("").trim();

  function read(figure) {
    const { tHead, tBodies } = figure.querySelector("table");
    const { unit = "", missing = "" } = figure.dataset;
    const body = [...tBodies[0].rows];
    let rank = 0;
    const rows = body.map((row) => {
      const [head] = row.cells;
      return {
        label: words(head),
        short: head.dataset.short ?? words(head),
        note: head.querySelector("small")?.textContent,
        partial: "partial" in row.dataset,
        link: head.querySelector("a"),
      };
    });
    const series = [...tHead.rows[0].cells].slice(1).map((head, i) => {
      const cells = body.map((row) => row.cells[i + 1]);
      return {
        name: words(head),
        short: head.dataset.short ?? words(head),
        key: head.dataset.series ?? String((rank += 1)),
        texts: cells.map((cell) => cell.textContent.trim() || missing),
        values: cells.map(({ dataset }) => (dataset.value ? Number(dataset.value) : null)),
      };
    });
    return { rows, series, unit };
  }

  // Round steps, five at most, that hold every value.
  function scale(low, high, whole) {
    const span = high - low || 1;
    const power = 10 ** floor(Math.log10(span / 4));
    let step = [1, 2, 2.5, 5, 10].map((n) => n * power).find((n) => span / n <= 4.4);
    if (whole) step = max(1, ceil(step));
    const from = floor(low / step + 1e-9);
    const to = max(from + 1, ceil(high / step - 1e-9));
    return Array.from({ length: to - from + 1 }, (_, n) => Number(((from + n) * step).toPrecision(12)));
  }

  // The end away from zero is round, "up" or "down"; a part covered by another has none.
  function barPath(x, y, width, height, end) {
    const r = min(4, width / 2, height);
    const side = width - 2 * r;
    if (end === "up") return `M${x} ${y + height}V${y + r}q0 ${-r} ${r} ${-r}h${side}q${r} 0 ${r} ${r}V${y + height}z`;
    if (end === "down") return `M${x} ${y}v${height - r}q0 ${r} ${r} ${r}h${side}q${r} 0 ${r} ${-r}V${y}z`;
    return `M${x} ${y}h${width}v${height}h${-width}z`;
  }

  // Width of a text once drawn.
  function sizeIn(root, text) {
    const node = root.appendChild(svg("text", {}, text));
    const length = node.getComputedTextLength();
    node.remove();
    return length;
  }

  // As many labels as fit, counted from the last one, the most looked at. An empty one is left out.
  function drawLabels(root, rows, { x, left, width, height, size }) {
    const named = rows.map(({ short }, i) => ({ i, text: short, half: size(short) / 2 })).filter(({ text }) => text);
    if (!named.length) return;
    const last = named.at(-1);
    const step = named.length > 1 ? x(last.i) - x(named.at(-2).i) : width;
    const pushed = max(0, x(last.i) + last.half - width);
    const every = max(1, ceil((2 * max(...named.map(({ half }) => half)) + 14 + pushed) / step));
    let next = Infinity;
    for (let n = named.length - 1; n >= 0; n -= every) {
      const { i, text, half } = named[n];
      const middle = min(i ? x(i) : max(x(i), left + half), width - half);
      if (middle - half < left - 8 || middle + half + 8 > next) continue;
      next = middle - half;
      root.append(svg("text", { x: middle, y: height - 6, "text-anchor": "middle" }, text));
    }
  }

  // Each uninterrupted run of a series: a measure that is missing breaks the line, it never drops to zero.
  function runsOf(values) {
    const runs = [];
    values.forEach((value, i) => {
      if (value === null) return;
      if (i && values[i - 1] !== null) runs.at(-1).push(i);
      else runs.push([i]);
    });
    return runs;
  }

  function drawLines(root, { rows, series }, { x, y }) {
    const alone = series.filter(({ key }) => key !== "previous").length === 1;
    const dot = (key, i, value) => svg("circle", { class: "dot", "data-series": key, cx: x(i), cy: y(value), r: 4 });
    // The first series goes on top: it is the one the chart is about.
    for (const { key, values } of series.toReversed()) {
      const path = (list) => list.map((i, n) => `${n ? "L" : "M"}${x(i).toFixed(1)} ${y(values[i]).toFixed(1)}`).join("");
      const runs = runsOf(values);
      for (const run of runs) {
        const last = run.at(-1);
        if (run.length === 1) {
          root.append(dot(key, last, values[last]));
          continue;
        }
        if (alone && key !== "previous") {
          const wash = `${path(run)}L${x(last)} ${y(0)}L${x(run[0])} ${y(0)}z`;
          root.append(svg("path", { class: "wash", "data-series": key, d: wash }));
        }
        const { partial } = rows[last];
        root.append(svg("path", { class: "line", "data-series": key, d: path(partial ? run.slice(0, -1) : run) }));
        if (partial) root.append(svg("path", { class: "line partial", "data-series": key, d: path(run.slice(-2)) }));
      }
      const end = runs.at(-1)?.at(-1);
      if (key !== "previous" && end !== undefined) root.append(dot(key, end, values[end]));
    }
  }

  function drawBars(root, { rows, series }, { x, y, left, width, band, touching, size, sums, tallest }) {
    const stacked = series.filter(({ key }) => key !== "previous");
    const previous = series.find(({ key }) => key === "previous");
    const thick = max(1, touching ? band - 2 : min(rows.length > 12 ? 24 : 40, band * 0.68));
    rows.forEach(({ partial }, i) => {
      const parts = stacked.filter(({ values }) => values[i]);
      // Thinner than a pixel, a part would only blur the top of every bar: the table and the pointer give it.
      const seen = parts.filter(({ values }) => parts.length === 1 || Math.abs(y(values[i]) - y(0)) >= 1);
      let base = 0;
      seen.forEach(({ key, values }, n) => {
        const value = values[i];
        const last = n === seen.length - 1;
        const [head, foot] = value > 0 ? [y(base + value), y(base)] : [y(0), y(value)];
        // Two pixels of ground between the parts, taken from the one below.
        const gap = last || foot - head < 4 ? 0 : 2;
        const end = last ? (value > 0 ? "up" : "down") : null;
        const d = barPath(x(i) - thick / 2, head + gap, thick, max(1, foot - head - gap), end);
        root.append(svg("path", { class: partial ? "bar partial" : "bar", "data-series": key, d }));
        base += max(0, value);
      });
      const before = previous?.values[i] ?? null;
      if (before !== null) {
        const reach = min(band / 2 - 1, thick / 2 + 4);
        root.append(svg("line", { class: "mark", x1: x(i) - reach, x2: x(i) + reach, y1: y(before), y2: y(before) }));
      }
      if (i !== tallest || !sums[i]) return;
      const text = stacked.length === 1 ? stacked[0].texts[i] : full.format(sums[i]);
      const half = size(text) / 2;
      const level = min(y(sums[i]), before === null ? Infinity : y(before)) - 6;
      const middle = between(x(i), left + half, width - half);
      root.append(svg("text", { class: "peak", x: middle, y: level, "text-anchor": "middle" }, text));
    });
  }

  function drawChart(figure, plot) {
    const data = read(figure);
    const { rows, series, unit } = data;
    const { chart, limitName } = figure.dataset;
    const limit = figure.dataset.limit ? Number(figure.dataset.limit) : null;
    const lines = chart === "lines";
    const { clientWidth: width, clientHeight: height } = plot;
    const root = canvas(plot);
    const size = (text) => sizeIn(root, text);

    const known = series.flatMap(({ values }) => values).filter((value) => value !== null);
    const stacked = series.filter(({ key }) => key !== "previous");
    const sums = rows.map((_, i) => stacked.reduce((sum, { values }) => sum + max(0, values[i]), 0));
    const tallest = sums.indexOf(max(...sums));
    const ticks = scale(min(0, ...known), max(0, limit, ...known, ...(lines ? [] : sums)), known.every(Number.isInteger));
    const [from, to] = [ticks[0], ticks.at(-1)];

    // One way of writing on the whole axis.
    const format = to >= 10000 ? compact : full;
    const tick = (value) => `${format.format(value).replace("-", "\u2212")}${value && unit ? `\u00a0${unit}` : ""}`;
    const left = ceil(max(...ticks.map((value) => size(tick(value))))) + 10;
    // A note goes above the drawing, and above the figure of the tallest bar.
    const top = !lines && rows[tallest].note ? 42 : rows.some(({ note }) => note) ? 26 : 20;
    const bottom = height - 26;
    const spare = lines ? max(8, size(rows.at(-1).short) / 2) : 0;
    const band = (width - left - spare) / (lines ? max(1, rows.length - 1) : rows.length);
    const x = (i) => left + (lines ? (rows.length > 1 ? i * band : (width - left) / 2) : (i + 0.5) * band);
    const y = (value) => bottom - ((value - from) / (to - from)) * (bottom - top);
    const across = (name, value) => {
      const at = round(y(value)) + 0.5;
      return svg("line", { class: name, x1: left, x2: width, y1: at, y2: at });
    };

    for (const value of ticks) {
      root.append(across(value ? "grid" : "axis", value));
      root.append(svg("text", { x: left - 10, y: round(y(value)) + 4.5, "text-anchor": "end" }, tick(value)));
    }
    drawLabels(root, rows, { x, left, width, height, size });

    const here = root.appendChild(svg("rect", { class: lines ? "here hair" : "here", y: top, height: bottom - top, width: 0 }));

    rows.forEach(({ note }, i) => {
      if (!note) return;
      const at = round(x(i)) + 0.5;
      const before = at + size(note) + 6 > width;
      root.append(svg("line", { class: "note", x1: at, x2: at, y1: 6, y2: bottom }));
      const place = { x: at + (before ? -6 : 6), y: 14, "text-anchor": before ? "end" : "start" };
      root.append(svg("text", { class: "note", ...place }, note));
    });

    if (limit !== null) {
      root.append(across("limit", limit));
      // At the start, or at the end when the drawing goes that high there.
      const room = size(limitName) + 8;
      const crossed = rows.some((_, i) => x(i) < left + room && series.some(({ values }) => values[i] > limit * 0.95));
      const place = crossed ? { x: width - 4, "text-anchor": "end" } : { x: left + 4 };
      root.append(svg("text", { class: "limit", y: round(y(limit)) - 5.5, ...place }, limitName));
    }

    if (lines) drawLines(root, data, { x, y });
    else drawBars(root, data, { x, y, left, width, band, touching: chart === "histogram", size, sums, tallest });

    const dots = root.appendChild(svg("g"));
    const linked = rows.some(({ link }) => link);
    plot.classList.toggle("plot-links", linked);
    setReader(plot, {
      dated: true,
      count: rows.length,
      at(px) {
        if (px < left - band / 2) return null;
        return between(lines ? round((px - left) / band) : floor((px - left) / band), 0, rows.length - 1);
      },
      say: (i) => [rows[i].label, ...series.map(({ name, texts }) => `${name} ${texts[i]}`)].join(", "),
      show(i) {
        here.setAttribute("x", lines ? round(x(i)) : x(i) - band / 2);
        here.setAttribute("width", lines ? 1 : band);
        const marks = lines ? series.filter(({ values }) => values[i] !== null) : [];
        dots.replaceChildren(
          ...marks.map(({ key, values }) =>
            svg("circle", { class: "dot", "data-series": key, cx: x(i), cy: y(values[i]), r: 4 }),
          ),
        );
        const name = (one) => (series.length > 1 ? one.name : "");
        const values = series.map((one) => ({ key: one.key, value: one.texts[i], name: name(one) }));
        showTip(plot, rows[i].label, values, x(i));
      },
      hide() {
        here.setAttribute("width", 0);
        dots.replaceChildren();
        plots.get(plot).tip.hidden = true;
      },
      follow: linked ? (i) => rows[i].link?.click() : undefined,
    });
  }

  // Two entries, such as the days and the hours: the darker, the more.
  function drawHeat(figure, plot) {
    const { rows, series, unit } = read(figure);
    const { clientWidth: width, clientHeight: height } = plot;
    const root = canvas(plot);
    const left = ceil(max(...rows.map(({ short }) => sizeIn(root, short)))) + 10;
    const wide = (width - left) / series.length;
    const tall = (height - 24) / rows.length;
    const high = max(...series.flatMap(({ values }) => values)) || 1;
    // Steps that suit hours as well as months.
    const every = [1, 3, 6, 12].find((n) => n * wide >= 40) ?? series.length;
    const cells = rows.flatMap((row, r) => {
      root.append(svg("text", { x: left - 10, y: (r + 0.5) * tall + 4.5, "text-anchor": "end" }, row.short));
      return series.map(({ values }, c) => {
        const place = { x: left + c * wide + 1, y: r * tall + 1, width: max(1, wide - 2), height: tall - 2, rx: min(3, wide / 4) };
        return root.appendChild(svg("rect", { class: "cell", "data-level": ceil((values[r] / high) * 5), ...place }));
      });
    });
    series.forEach(({ short }, c) => {
      if (c % every === 0) root.append(svg("text", { x: left + c * wide + 1, y: height - 6 }, short));
    });

    const split = (i) => [floor(i / series.length), i % series.length];
    const name = ([r, c]) => `${rows[r].label}, ${series[c].name}`;
    const text = ([r, c]) => series[c].texts[r];
    setReader(plot, {
      count: cells.length,
      up: series.length,
      at(px, py) {
        const [r, c] = [floor(py / tall), floor((px - left) / wide)];
        return c >= 0 && c < series.length && r >= 0 && r < rows.length ? r * series.length + c : null;
      },
      say: (i) => `${name(split(i))} : ${text(split(i))} ${unit}`,
      show(i) {
        this.hide();
        cells[i].classList.add("lit");
        const [r, c] = split(i);
        const tip = showTip(plot, name([r, c]), [{ value: text([r, c]), name: unit }], left + (c + 0.5) * wide);
        tip.style.top = `${r > 2 ? r * tall - tip.offsetHeight - 6 : (r + 1) * tall + 6}px`;
      },
      hide() {
        root.querySelector(".lit")?.classList.remove("lit");
        plots.get(plot).tip.hidden = true;
      },
    });
  }

  // The names of the series come from the table, so that the drawing and the table cannot diverge.
  function legendOf(figure) {
    const { chart, less, more } = figure.dataset;
    if (chart === "heat") {
      const steps = [0, 1, 2, 3, 4, 5].map((level) => html("i", { class: "cell", "data-level": level }));
      return html("p", { class: "legend legend-scale" }, less, ...steps, more);
    }
    const { series } = read(figure);
    if (series.length < 2) return null;
    const names = series.map(({ key, name }) => html("li", { "data-series": key }, name));
    return html("ul", { class: chart === "lines" ? "legend legend-lines" : "legend" }, ...names);
  }

  function setUpChart(figure) {
    const holder = figure.querySelector(".chart-table");
    const button = figure.querySelector("[data-chart-switch]");
    const title = figure.querySelector("figcaption :is(h2, h3, h4)");
    const heat = figure.dataset.chart === "heat";
    const plot = surface(title.textContent, (target) => (heat ? drawHeat : drawChart)(figure, target));
    const legend = legendOf(figure);
    holder.before(plot);
    if (heat) holder.after(legend);
    else if (legend) figure.querySelector("figcaption").append(legend);
    holder.hidden = true;
    if (button) button.hidden = false;
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest?.("[data-chart-switch]");
    if (button) {
      const figure = button.closest("figure");
      const holder = figure.querySelector(".chart-table");
      holder.hidden = !holder.hidden;
      figure.querySelector(".plot").hidden = !holder.hidden;
      const label = button.textContent;
      button.textContent = button.dataset.chartSwitch;
      button.dataset.chartSwitch = label;
    }
    const plot = plotOf(event);
    // A finger reads the values; the links are in the table.
    if (!plot || plot === touched) return;
    const i = under(plot, event);
    if (i !== null) plots.get(plot).reader.follow?.(i);
  });

  // ---- Rankings: each row gets its bar, on the scale of the longest.

  function drawRanking(table) {
    const cells = [...table.querySelectorAll("td[data-value]")];
    const high = max(...cells.map(({ dataset }) => Number(dataset.value))) || 1;
    for (const cell of cells) {
      const bar = html("i");
      bar.style.inlineSize = `${(100 * Number(cell.dataset.value)) / high}%`;
      cell.prepend(html("span", { class: "ranking-bar" }, bar));
    }
  }

  // ---- Shares: one strip above the table, cut like its rows.

  function drawShare(table) {
    const parts = [...table.tBodies[0].rows].map((row) => {
      const part = html("i", { "data-series": row.dataset.series });
      part.style.flexGrow = row.querySelector("[data-value]").dataset.value;
      return part;
    });
    table.before(html("div", { class: "share-bar", "aria-hidden": "true" }, ...parts));
  }

  // ---- Uptime, day after day. The page lists the incidents only; every other day went well.

  const DAY = 864e5;
  const dayName = new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", timeZone: "UTC" });

  function drawUptime(item, plot) {
    const { from, to, fine } = item.closest(".uptime").dataset;
    const start = Date.parse(from);
    const days = round((Date.parse(to) - start) / DAY) + 1;
    const incidents = [...item.querySelectorAll("ol > li")].map((incident) => {
      const time = incident.querySelector("time");
      return {
        day: floor((Date.parse(time.dateTime.slice(0, 10)) - start) / DAY),
        state: incident.dataset.state,
        when: time.textContent,
        what: incident.querySelector("span").textContent,
      };
    });
    // Short of room, a line stands for several days, and shows the worst of them.
    const group = ceil((days * 5) / plot.clientWidth);
    const count = ceil(days / group);
    const step = plot.clientWidth / count;
    const root = canvas(plot);
    const parts = Array.from({ length: count }, (_, i) => {
      const here = incidents.filter(({ day }) => floor(day / group) === i);
      const { state } = here.find((incident) => incident.state === "fail") ?? here[0] ?? {};
      const [first, last] = [i * group, min(days, (i + 1) * group) - 1].map((day) => dayName.format(start + day * DAY));
      const height = { fail: 26, warning: 18 }[state] ?? 10;
      const place = { x: i * step, y: (26 - height) / 2, width: max(1, step - 2), height, rx: min(2, step / 4) };
      const mark = root.appendChild(svg("rect", { class: "day", ...(state && { "data-state": state }), ...place }));
      return { here, mark, title: here.length === 1 ? here[0].when : first === last ? first : `${first} – ${last}` };
    });
    setReader(plot, {
      count,
      at: (px) => between(floor(px / step), 0, count - 1),
      say: (i) => `${parts[i].title} : ${parts[i].here.map(({ what }) => what).join(", ") || fine}`,
      show(i) {
        this.hide();
        const { here, mark, title } = parts[i];
        mark.classList.add("lit");
        const lines = here.map(({ state, what }) => ({ key: state, value: what }));
        showTip(plot, title, lines.length ? lines : [{ name: fine }], (i + 0.5) * step);
      },
      hide() {
        root.querySelector(".lit")?.classList.remove("lit");
        plots.get(plot).tip.hidden = true;
      },
    });
  }

  function setUpUptime(item) {
    const name = `${item.querySelector("strong").textContent}, ${item.closest(".uptime").ariaLabel}`;
    const plot = surface(name, (target) => drawUptime(item, target));
    plot.classList.add("plot-uptime");
    item.querySelector("strong").after(plot);
    const list = item.querySelector("ol");
    if (list) list.hidden = true;
  }

  // ---- Trends: a line beside a figure that is written anyway.

  function drawTrend(node) {
    const values = node.dataset.trend.split(" ").map(Number);
    const [width, height] = [96, 28];
    const low = min(...values);
    const span = max(...values) - low || 1;
    const x = (i) => 3 + (i * (width - 7)) / max(1, values.length - 1);
    const y = (value) => height - 4 - ((value - low) / span) * (height - 8);
    const points = values.map((value, i) => `${x(i).toFixed(1)} ${y(value).toFixed(1)}`);
    const line = svg("path", { class: "line", d: `M${points.join("L")}` });
    const dot = svg("circle", { class: "dot", cx: x(values.length - 1), cy: y(values.at(-1)), r: 3 });
    node.append(svg("svg", { width, height, "aria-hidden": "true" }, line, dot));
  }

  // ---- Setting up, for what the page holds and for what htmx brings later.

  const sizes = new ResizeObserver((entries) => {
    for (const { target } of entries) if (target.clientWidth) plots.get(target).draw(target);
  });
  // Texts are measured: their font may come after them.
  document.fonts.addEventListener("loadingdone", () => {
    for (const plot of document.querySelectorAll(".plot")) if (plot.clientWidth) plots.get(plot).draw(plot);
  });

  // What to draw, and what shows that it is done.
  const KINDS = [
    ["figure[data-chart]:has(tbody tr):not(:has(.plot))", setUpChart],
    ["table.ranking:has(td[data-value]):not(:has(.ranking-bar))", drawRanking],
    ["table.share:not(.share-bar + *)", drawShare],
    [".uptime > li:not(:has(.plot))", setUpUptime],
    ["[data-trend]:empty", drawTrend],
  ];

  function setUp() {
    for (const [selector, draw] of KINDS) document.querySelectorAll(selector).forEach(draw);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setUp);
  else setUp();
  document.addEventListener("htmx:after:swap", setUp);
})();
