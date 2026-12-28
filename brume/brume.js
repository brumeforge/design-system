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
