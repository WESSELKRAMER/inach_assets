/* CMS detail pages (news, tools): the button label comes from the item's
   "Link text" field (bound to data-link-text in Webflow), and a button whose
   link field is empty (Webflow renders href="#") is hidden. Runs early so
   the page never slides in with the placeholder label. */
!(function () {
  function fix(root, path) {
    if (!/^\/(news|tools)\//.test(path || "")) return;
    root.querySelectorAll("a.button").forEach(function (a) {
      if (a.getAttribute("href") == "#") {
        a.hidden = true;
        a.style.display = "none";
        return;
      }
      var t = (a.getAttribute("data-link-text") || "").trim();
      if (!t) return;
      var lbl = a.querySelector(".btn_text") || a.querySelector(".button_label");
      if (lbl && lbl.textContent.trim() != t) lbl.textContent = t;
    });
  }
  inachEarly(fix);
  inachPage(function (root) {
    fix(root, location.pathname);
  });
})();
