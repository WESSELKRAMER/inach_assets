!(function () {
  function t(root) {
    root = root || document;
    /* The diagonal of the 14x14 arrow ran into the corner, so its square cap
       poked out past the chevron (visible in Safari). End it just short. */
    root.querySelectorAll('path[d^="M2 12L12 2M"]').forEach(function (p) {
      p.setAttribute("d", p.getAttribute("d").replace("M2 12L12 2M", "M2 12L11.3 2.7M"));
    });
    root.querySelectorAll("a.button").forEach(function (t) {
      if (!t.dataset.btn) {
        t.dataset.btn = "1";
        /* Back to top uses an upward arrow: swap it vertically (CSS .is-up). */
        if (/back to top/i.test(t.textContent)) t.classList.add("is-up");
        var e = t.querySelector(".button_icon"),
          n = [].filter.call(t.children, function (t) {
            return t !== e && "SPAN" == t.tagName;
          })[0];
        if (
          (n &&
            (n.classList.add("btn_label"),
            (n.innerHTML =
              '<span class="btn_text" data-button-anim-target>' + n.innerHTML + "</span>")),
          e)
        ) {
          var a = e.querySelector("svg"),
            d = document.createElement("span"),
            o = document.createElement("span"),
            l = document.createElement("span");
          if (
            ((d.className = "btn_icon_bg"),
            d.setAttribute("data-button-anim-target", ""),
            (d.style.backgroundColor = getComputedStyle(e).backgroundColor),
            (e.style.backgroundColor = "transparent"),
            (o.className = "btn_icon_mask"),
            (l.className = "btn_icon_list"),
            l.setAttribute("data-button-anim-target", ""),
            a)
          ) {
            var c = document.createElement("span"),
              r = document.createElement("span");
            (c.appendChild(a), r.appendChild(a.cloneNode(!0)), l.appendChild(c), l.appendChild(r));
          }
          (o.appendChild(l), e.appendChild(d), e.appendChild(o));
        }
      }
    });
  }
  inachEarly(t);
  inachPage(t);
  /* Theme switch: re-read each icon square's colour (the class colour
     changes with dark mode) and move it onto the animated bg span again. */
  document.addEventListener("inach:theme", function () {
    document.querySelectorAll(".btn_icon_bg").forEach(function (d) {
      var e = d.parentElement;
      e.style.backgroundColor = "";
      d.style.backgroundColor = getComputedStyle(e).backgroundColor;
      e.style.backgroundColor = "transparent";
    });
  });
})();
