// Brume. Load it in <head> without `defer`: a forced theme must apply before the first paint.
(() => {
  const KEY = "brume-theme";
  const root = document.documentElement;

  // Reading or writing localStorage throws when the browser blocks site data: the choice then lasts for the page only.
  function stored() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }

  function store(theme) {
    try {
      if (theme === "auto") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, theme);
    } catch {}
  }

  function apply(theme) {
    if (theme === "auto") delete root.dataset.theme;
    else root.dataset.theme = theme;
  }

  const initial = stored();
  if (initial) apply(initial);

  document.addEventListener("DOMContentLoaded", () => {
    for (const control of document.querySelectorAll("[data-theme-switch]")) {
      control.querySelector(`[value="${root.dataset.theme ?? "auto"}"]`).checked = true;
      control.hidden = false;
      control.addEventListener("change", ({ target }) => {
        apply(target.value);
        store(target.value);
      });
    }
  });
})();

// Waiting buttons: `data-busy` is the label to show when the answer takes more than a second.
(() => {
  const waits = new WeakMap();

  // The label follows the icon; a button that shows an icon only is named by `aria-label`.
  function relabel(button, from, to) {
    if (button.ariaLabel === from) button.ariaLabel = to;
    else if (button.lastChild?.data === from) button.lastChild.data = to;
  }

  function start(button) {
    if (!button?.matches("[data-busy]") || waits.has(button)) return;
    const label = button.ariaLabel ?? button.lastChild.data;
    const timer = setTimeout(() => {
      button.setAttribute("aria-busy", "true");
      relabel(button, label, button.dataset.busy);
    }, 1000);
    waits.set(button, { label, timer });
  }

  function stop(button) {
    const wait = waits.get(button);
    if (!wait) return;
    clearTimeout(wait.timer);
    waits.delete(button);
    button.removeAttribute("aria-busy");
    relabel(button, button.dataset.busy, wait.label);
  }

  // Capture: before htmx, which would queue the second click and send it afterwards.
  document.addEventListener(
    "click",
    (event) => {
      const button = event.target.closest?.(".btn");
      if (!button) return;
      if (!waits.has(button) && !button.matches('[aria-busy="true"], [aria-disabled="true"]')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );

  // An app or htmx that takes over the form prevents its submission. On `window`, to come after their listeners.
  addEventListener("submit", (event) => {
    if (!event.defaultPrevented) start(event.submitter);
  });

  const htmxButton = ({ ctx }) => ctx.request.submitter ?? ctx.sourceElement;
  document.addEventListener("htmx:before:request", ({ detail }) => start(htmxButton(detail)));
  document.addEventListener("htmx:finally:request", ({ detail }) => {
    const { redirect, refresh } = detail.ctx.hx ?? {};
    // The page is about to leave: the button waits until then.
    if (!redirect && !refresh) stop(htmxButton(detail));
  });

  // The browser may keep the page as it is and show it again with the Back button.
  addEventListener("pagehide", () => document.querySelectorAll("[data-busy]").forEach(stop));
})();

// Tables: the box of the header chooses the rows of the page, and the bar counts them.
(() => {
  const SELECTABLE = ".table:has([data-select-all])";
  const ROWS = "tbody .table-select :enabled";

  function count(table) {
    const rows = [...table.querySelectorAll(ROWS)];
    const chosen = rows.filter((box) => box.checked).length;
    const all = table.querySelector("[data-select-all]");
    all.checked = chosen > 0 && chosen === rows.length;
    all.indeterminate = chosen > 0 && chosen < rows.length;

    const status = table.querySelector("[data-other]");
    status.dataset.rest ??= status.textContent;
    const { rest, one, other } = status.dataset;
    const text = chosen === 0 ? rest : (chosen === 1 ? one : other).replace("{n}", chosen);
    // Writing the same text again would announce it again.
    if (status.textContent !== text) status.textContent = text;
  }

  const countAll = () => document.querySelectorAll(SELECTABLE).forEach(count);

  document.addEventListener("change", ({ target }) => {
    const table = target.closest(SELECTABLE);
    if (!table) return;
    if (target.matches("[data-select-all]")) {
      for (const box of table.querySelectorAll(ROWS)) box.checked = target.checked;
    }
    count(table);
  });

  // Enter would press the first button of the bar, which may be hidden.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.matches?.(".table-select input")) event.preventDefault();
  });

  // Rows may come already chosen: from the browser after a return, or in a response.
  addEventListener("pageshow", countAll);
  document.addEventListener("htmx:after:swap", countAll);
})();

// Forms that go by themselves. `data-submit` on a control sends its form as soon as it changes; on a form, it waits
// until the panel where the choice is made closes.
(() => {
  const changed = new WeakSet();
  const isOpen = (form) => form.querySelector(':popover-open, dialog[open], [role="combobox"][aria-expanded="true"]');

  document.addEventListener("change", ({ target }) => {
    const { form } = target;
    if (target.matches("[data-submit]")) form.requestSubmit();
    if (!form?.matches("[data-submit]") || !target.closest(".filter, .period, .drawer")) return;
    if (isOpen(form)) changed.add(form);
    else form.requestSubmit();
  });

  // Neither event bubbles.
  for (const type of ["toggle", "close"]) {
    document.addEventListener(
      type,
      ({ target }) => {
        const form = target.closest?.("form");
        // Forgotten even if the form is refused: the panel that opens again must be able to close.
        if (!isOpen(form) && changed.delete(form)) form.requestSubmit();
      },
      true,
    );
  }

  document.addEventListener("submit", ({ target }) => changed.delete(target));

  // The browser cannot show what it refuses in a closed panel.
  document.addEventListener(
    "invalid",
    ({ target }) => {
      const part = target.closest(".drawer details");
      if (part) part.open = true;
      else if (!isOpen(target.form)) target.closest(".filter, .period")?.querySelector("[popover]").showPopover();
    },
    true,
  );
})();

// Fields: an error leaves with its cause. A field that its own attributes still refuse keeps it.
document.addEventListener("input", ({ target }) => {
  if (!target.matches('.field [aria-invalid="true"]') || !target.validity.valid) return;
  const field = target.closest(".field");
  for (const input of field.querySelectorAll("[aria-invalid]")) input.removeAttribute("aria-invalid");
  field.querySelector(".error")?.remove();
});

// Passwords: the button shows or hides, and `data-password-toggle` holds the label of the other state.
(() => {
  function toggle(button) {
    const input = button.parentElement.querySelector("input");
    const label = button.firstChild;
    input.type = input.type === "password" ? "text" : "password";
    [label.data, button.dataset.passwordToggle] = [button.dataset.passwordToggle, label.data];
  }

  document.addEventListener("click", ({ target }) => {
    const button = target.closest("[data-password-toggle]");
    if (button) toggle(button);
  });

  // The browser would remember a shown password as ordinary text.
  document.addEventListener("submit", ({ target }) => {
    target.querySelectorAll('.password > [type="text"] ~ [data-password-toggle]').forEach(toggle);
  });
})();

// The browser may keep the page as it is and show it again with the Back button: not with its menu open.
addEventListener("pagehide", () => document.querySelector(":is(.page-menu, .menu):popover-open")?.hidePopover());

// Menus of actions, opened and closed by the browser.
(() => {
  let pressed = false;

  // Before the action itself, so that a window it opens gives the focus back to the button of the menu.
  document.addEventListener(
    "click",
    ({ target, detail }) => {
      pressed = detail > 0;
      const element = target.closest?.("a, button");
      if (element?.matches(".menu :not([aria-disabled])")) element.closest(".menu:popover-open")?.hidePopover();
    },
    true,
  );

  // WebKit draws the ring of the keyboard on the first action, even after a press: focus it again, without.
  document.addEventListener("focusin", ({ target }) => {
    if (!pressed || !target.matches(".menu [autofocus]")) return;
    pressed = false;
    target.blur();
    target.focus({ focusVisible: false });
  });

  // Out with Tab, the focus would go behind the menu. Around it, it comes from a press on something that takes no focus.
  document.addEventListener("focusin", ({ target }) => {
    const menu = document.querySelector(".menu:popover-open");
    if (menu && !menu.contains(target) && !target.contains(menu) && target.popoverTargetElement !== menu) {
      menu.hidePopover();
    }
  });
})();

// Copy: `data-copy` is the id of what to copy, `data-copied` the label once it is done, announced by the next element.
document.addEventListener("click", async ({ target }) => {
  const button = target.closest?.("[data-copy]");
  if (!button) return;
  const source = document.getElementById(button.dataset.copy);
  try {
    await navigator.clipboard.writeText(source.innerText);
  } catch {
    // Refused, or absent outside HTTPS: select the text and copy it the old way.
    getSelection().selectAllChildren(source);
    if (!document.execCommand("copy")) return;
  }
  button.lastChild.data = button.dataset.copied;
  button.nextElementSibling.textContent = button.dataset.copied;
});

// Windows open and close through `command` and `closedby`. The rest is for browsers from before 2026, which ignore them.
if (!("commandForElement" in HTMLButtonElement.prototype)) {
  document.addEventListener("click", ({ target }) => {
    const button = target.closest?.("button[commandfor]");
    if (!button) return;
    const dialog = document.getElementById(button.getAttribute("commandfor"));
    const command = button.getAttribute("command");
    if (command === "show-modal") dialog.showModal();
    if (command === "close") dialog.close();
  });
}

if (!("closedBy" in HTMLDialogElement.prototype)) {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.querySelector('dialog[open][closedby="none"]')) event.preventDefault();
  });
}
// Periods: two dates, set by shortcuts, by arrows, by hand or in a calendar drawn here.
(() => {
  const { min, max } = Math;
  const views = new WeakMap(); // For each period: the last month shown, the day in focus, the first day chosen.

  const at = (year, month, day) => new Date(year, month, day);
  const monthOf = (date) => at(date.getFullYear(), date.getMonth(), 1);
  const endOfMonth = (date) => at(date.getFullYear(), date.getMonth() + 1, 0);
  // One month after the 31st of January is the last day of February.
  function move(date, months, days) {
    const month = at(date.getFullYear(), date.getMonth() + months, 1);
    return at(month.getFullYear(), month.getMonth(), min(date.getDate(), endOfMonth(month).getDate()) + days);
  }
  const read = (text) => (text ? at(...text.split("-").map((part, i) => part - (i === 1))) : null);
  const pad = (number) => String(number).padStart(2, "0");
  const write = (date) => (date ? `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` : "");
  const format = (options) => new Intl.DateTimeFormat(document.documentElement.lang || undefined, options);
  const capital = (text) => text[0].toLocaleUpperCase() + text.slice(1);
  const monthName = (date) => capital(format({ month: "long", year: "numeric" }).format(date));

  const inputs = (period) => period.querySelectorAll('[type="date"]');
  const range = (period) => [...inputs(period)].map((input) => read(input.value));
  const limit = (period) => read(period.dataset.max);
  const isAfter = (date, last) => last !== null && date > last;

  // The number of whole months between two dates, or 0.
  function wholeMonths(from, to) {
    if (from.getDate() !== 1 || +to !== +endOfMonth(to)) return 0;
    return (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth() + 1;
  }

  function name(period) {
    const [from, to] = range(period);
    for (const shortcut of period.querySelectorAll("[data-from]")) {
      if (shortcut.dataset.from === write(from) && shortcut.dataset.to === write(to)) return shortcut.textContent;
    }
    const days = format({ day: "numeric", month: "short", year: "numeric" });
    if (!from || !to) return `${from ? days.format(from) : "…"} – ${to ? days.format(to) : "…"}`;
    const months = wholeMonths(from, to);
    if (months === 1) return monthName(from);
    if (months === 12 && from.getMonth() === 0) return String(from.getFullYear());
    return days.formatRange(from, to);
  }

  function fill(period, from, to) {
    const [first, last] = inputs(period);
    first.value = write(from);
    last.value = write(to);
  }

  function set(period, from, to) {
    fill(period, from, to);
    const [first] = inputs(period);
    for (const type of ["input", "change"]) first.dispatchEvent(new Event(type, { bubbles: true }));
  }

  function shift(period, way) {
    const [from, to] = range(period);
    const months = way * wholeMonths(from, to);
    if (months) return set(period, move(from, months, 0), endOfMonth(move(monthOf(to), months, 0)));
    const days = Math.round((to - from) / 864e5);
    let end = move(to, 0, way * (days + 1));
    if (isAfter(end, limit(period))) end = limit(period);
    set(period, move(end, 0, -days), end);
  }

  function element(tag, attributes, ...children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    node.append(...children);
    return node;
  }

  function monthTable(period, month) {
    const { focus } = views.get(period);
    const last = limit(period);
    const long = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const today = write(new Date());

    const weekdays = [...Array(7).keys()].map((i) => {
      const monday = at(2024, 0, 1 + i);
      const label = { scope: "col", abbr: format({ weekday: "long" }).format(monday) };
      return element("th", label, format({ weekday: "short" }).format(monday).slice(0, 2));
    });
    const days = Array.from({ length: endOfMonth(month).getDate() }, (_, i) => {
      const date = move(month, 0, i);
      const day = element("button", { type: "button", "data-day": write(date), "aria-label": long.format(date) }, i + 1);
      day.tabIndex = +date === +focus ? 0 : -1;
      if (isAfter(date, last)) day.setAttribute("aria-disabled", "true");
      if (write(date) === today) day.setAttribute("aria-current", "date");
      return element("td", {}, day);
    });
    const cells = [...Array.from({ length: (month.getDay() + 6) % 7 }, () => element("td", {})), ...days];
    const weeks = [];
    while (cells.length) weeks.push(element("tr", {}, ...cells.splice(0, 7)));
    return element(
      "table",
      {},
      element("caption", {}, monthName(month)),
      element("thead", {}, element("tr", {}, ...weekdays)),
      element("tbody", {}, ...weeks),
    );
  }

  // The chosen days, or those between the first one and `over` while the second is awaited.
  function paint(period, over) {
    const { pending } = views.get(period);
    let [from, to] = range(period);
    if (pending) [from, to] = [new Date(min(pending, over ?? pending)), new Date(max(pending, over ?? pending))];
    // This month runs to its last day, but the calendar stops with the days that can be chosen.
    if (to && isAfter(to, limit(period))) to = limit(period);
    for (const day of period.querySelectorAll("[data-day]")) {
      const date = read(day.dataset.day);
      const inside = from && to && date >= from && date <= to;
      const ends = inside ? [+date === +from && "first", +date === +to && "last"].filter(Boolean) : [];
      day.setAttribute("aria-pressed", ends.length > 0);
      if (inside) day.parentElement.dataset.in = ends.join(" ");
      else delete day.parentElement.dataset.in;
    }
  }

  function draw(period) {
    const calendar = period.querySelector(".calendar");
    const view = views.get(period);
    const first = move(view.month, -1, 0);
    if (view.focus < first || view.focus > endOfMonth(view.month)) view.focus = view.month;
    for (const table of calendar.querySelectorAll("table")) table.remove();
    calendar.append(monthTable(period, first), monthTable(period, view.month));
    calendar
      .querySelector('[data-month-step="1"]')
      .setAttribute("aria-disabled", isAfter(move(view.month, 1, 0), limit(period)));
    paint(period);
  }

  function open(period) {
    const last = limit(period);
    const [, to] = range(period);
    const now = new Date();
    let focus = to ?? last ?? at(now.getFullYear(), now.getMonth(), now.getDate());
    if (isAfter(focus, last)) focus = last;
    views.set(period, { month: monthOf(focus), focus, pending: null });
    draw(period);
  }

  // The first day shows in the dates but is not a choice yet: nothing hears of it, and closing undoes it.
  function choose(period, date) {
    const view = views.get(period);
    const { pending } = view;
    view.focus = date;
    if (pending) set(period, new Date(min(pending, date)), new Date(max(pending, date)));
    else {
      view.before = range(period);
      view.pending = date;
      fill(period, date, null);
      refresh(period);
    }
    draw(period);
    focusDay(period);
  }

  function undo(period) {
    const { pending, before } = views.get(period);
    if (!pending) return;
    fill(period, ...before);
    refresh(period);
  }

  const focusDay = (period) => period.querySelector('[data-day][tabindex="0"]').focus();

  function refresh(period) {
    const label = name(period);
    const value = period.querySelector(".period-value");
    if (value.textContent !== label) value.textContent = label;
    const [from, to] = range(period);
    for (const shortcut of period.querySelectorAll("[data-from]")) {
      const { dataset } = shortcut;
      shortcut.setAttribute("aria-pressed", dataset.from === write(from) && dataset.to === write(to));
    }
    for (const arrow of period.querySelectorAll("[data-period-step]")) {
      const last = limit(period);
      const stuck = !from || !to || (arrow.dataset.periodStep === "1" && last !== null && to >= last);
      arrow.setAttribute("aria-disabled", stuck);
    }
  }

  // Dates typed by hand: neither the form nor htmx hears of a year half typed or of an end before the start.
  function check(event) {
    const { target } = event;
    const period = target.closest?.(".period");
    if (!period || target.type !== "date") return;
    const [first, last] = inputs(period);
    const wrong = Boolean(first.value && last.value && first.value > last.value);
    if (wrong) last.setAttribute("aria-invalid", "true");
    else last.removeAttribute("aria-invalid");
    const error = period.querySelector(".error > span");
    error.hidden = !wrong;
    last.setCustomValidity(wrong ? error.textContent : "");
    if (wrong || [first, last].some(({ value }) => value && value < "1000")) return event.stopPropagation();
    refresh(period);
    const view = views.get(period);
    if (!view) return;
    view.pending = null;
    paint(period);
  }

  const STEPS = {
    ArrowLeft: () => [0, -1],
    ArrowRight: () => [0, 1],
    ArrowUp: () => [0, -7],
    ArrowDown: () => [0, 7],
    Home: (weekday) => [0, -weekday],
    End: (weekday) => [0, 6 - weekday],
    PageUp: () => [-1, 0],
    PageDown: () => [1, 0],
  };

  document.addEventListener("input", check, true);
  document.addEventListener("change", check, true);

  document.addEventListener("click", ({ target }) => {
    const button = target.closest?.(".period button");
    if (!button || button.ariaDisabled === "true") return;
    const period = button.closest(".period");
    const { periodStep, monthStep, day, from, to } = button.dataset;
    if (periodStep) shift(period, Number(periodStep));
    if (day) choose(period, read(day));
    if (monthStep) {
      const view = views.get(period);
      view.month = move(view.month, Number(monthStep), 0);
      draw(period);
    }
    if (from !== undefined) {
      set(period, read(from), read(to));
      button.closest("[popover]").hidePopover();
    }
  });

  document.addEventListener("keydown", (event) => {
    const day = event.target.closest?.(".calendar [data-day]");
    if (!day || !STEPS[event.key]) return;
    event.preventDefault();
    const period = day.closest(".period");
    const view = views.get(period);
    const date = read(day.dataset.day);
    view.focus = move(date, ...STEPS[event.key]((date.getDay() + 6) % 7));
    if (isAfter(view.focus, limit(period))) view.focus = limit(period);
    // One month only shows on a phone: the one of the day in focus.
    const alone = !period.querySelector(".calendar table").checkVisibility();
    if (alone || view.focus > endOfMonth(view.month) || view.focus < move(view.month, -1, 0)) {
      view.month = monthOf(view.focus);
    }
    draw(period);
    if (view.pending) paint(period, view.focus);
    focusDay(period);
  });

  document.addEventListener("pointerover", ({ target }) => {
    const day = target.closest?.(".calendar [data-day]");
    const period = day?.closest(".period");
    if (day && views.get(period).pending) paint(period, read(day.dataset.day));
  });

  // Before the panel shows, so that the calendar is in it from the first frame.
  document.addEventListener(
    "beforetoggle",
    ({ target, newState }) => {
      if (!target.matches(".period-panel")) return;
      const period = target.closest(".period");
      if (newState === "open") open(period);
      else undo(period);
    },
    true,
  );

  const refreshAll = () => document.querySelectorAll(".period:has(.period-value)").forEach(refresh);
  addEventListener("pageshow", refreshAll);
  document.addEventListener("htmx:after:swap", refreshAll);
})();
