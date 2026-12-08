/* Dark mode toggle. The head snippet sets html.is-dark before first paint
   from localStorage ("inach-theme"); this keeps the nav button(s) in sync,
   flips the theme with a short colour cross-fade and tells modules that
   hard-set colours (gradient wave text) via the "inach:theme" event. */
(function () {
  var html = document.documentElement, KEY = "inach-theme", t;
  function isDark() {
    return html.classList.contains("is-dark");
  }
  function sync() {
    var d = isDark();
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", d ? "true" : "false");
      b.setAttribute("aria-label", d ? "Light mode" : "Dark mode");
      b.setAttribute("title", d ? "Light mode" : "Dark mode");
    });
    document.querySelectorAll("[data-theme-label]").forEach(function (l) {
      l.textContent = d ? "Light mode" : "Dark mode";
    });
  }
  function set(d) {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      html.classList.add("is-theme-anim");
      clearTimeout(t);
      t = setTimeout(function () {
        html.classList.remove("is-theme-anim");
      }, 600);
    }
    html.classList.toggle("is-dark", d);
    try {
      localStorage.setItem(KEY, d ? "dark" : "light");
    } catch (e) {}
    sync();
    document.dispatchEvent(new CustomEvent("inach:theme", { detail: { dark: d } }));
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-theme-toggle]");
    if (!b) return;
    e.preventDefault();
    set(!isDark());
  });
  inachPage(sync);
})();
