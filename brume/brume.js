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

// Lists that apply at once: `data-submit` sends the form of a control as soon as it changes.
document.addEventListener("change", ({ target }) => {
  if (target.matches("[data-submit]")) target.form.requestSubmit();
});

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
