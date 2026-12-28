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
