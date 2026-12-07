!(function () {
  function e(root) {
    var e = (root || document).querySelector(".map_visual"),
      t = e && e.querySelector(".map_tooltip");
    if (e && t) {
      var n,
        a = t.querySelector(".map_tooltip_title"),
        i = null;
      ((t.id = "map-tip"),
        "Netherlands,30.6,52.0;Germany,41.2,55.0;France,25.8,67.3;Belgium,30.0,56.7;Austria,49.0,65.0;Lithuania,67.1,43.6;Spain,14.0,85.3;Italy,45.2,78.4;Poland,58.5,52.5;United Kingdom,18.1,51.2;Czechia,50.6,58.9;Hungary,58.5,66.2;Romania,69.2,69.8;Greece,63.5,87.3;Sweden,51.0,29.2;Finland,70.2,23.6;Portugal,5.8,87.0;Denmark,39.0,41.4;Slovenia,49.6,69.2;Croatia,52.3,71.2;Slovakia,58.7,62.0;Bulgaria,69.8,78.7;Latvia,68.8,39.2;Ireland,5.8,49.2;Switzerland,36.9,67.3;Norway,38.5,27.2"
          .split(";")
          .forEach(function (n, a) {
            var i = n.split(","),
              l = document.createElement("button");
            ((l.className = "map_pin"),
              (l.dataset.n = i[0]),
              l.setAttribute("aria-label", i[0]),
              l.setAttribute("aria-describedby", "map-tip"),
              (l.style.left = i[1] + "%"),
              (l.style.top = i[2] + "%"),
              l.addEventListener("mouseenter", function () {
                s(l);
              }),
              l.addEventListener("focus", function () {
                s(l);
              }),
              l.addEventListener("click", function (e) {
                (e.stopPropagation(), s(l));
              }),
              l.addEventListener("mouseleave", function () {
                o(250);
              }),
              l.addEventListener("blur", function () {
                o(250);
              }),
              e.insertBefore(l, t));
          }),
        t.addEventListener("mouseenter", function () {
          clearTimeout(n);
        }),
        t.addEventListener("mouseleave", function () {
          o(250);
        }),
        document.addEventListener("click", onDocClick),
        document.addEventListener("keydown", onKey));
      return function () {
        clearTimeout(n);
        document.removeEventListener("click", onDocClick);
        document.removeEventListener("keydown", onKey);
      };
    }
    function onDocClick(e) {
      t.contains(e.target) || o();
    }
    function onKey(e) {
      if ("Escape" == e.key && i) {
        var k = i;
        (o(), k.focus());
      }
    }
    function s(s) {
      (clearTimeout(n),
        i && i.classList.remove("is-active"),
        (i = s),
        s.classList.add("is-active"),
        (a.textContent = s.dataset.n),
        (t.style.left = s.style.left),
        (t.style.top = s.style.top),
        t.classList.toggle(
          "is-left",
          t.offsetWidth + 18 > e.offsetWidth * (1 - parseFloat(s.style.left) / 100),
        ),
        t.classList.add("is-visible"));
    }
    function o(e) {
      (clearTimeout(n),
        (n = setTimeout(function () {
          (t.classList.remove("is-visible"), i && i.classList.remove("is-active"), (i = null));
        }, e || 0)));
    }
  }
  inachPage(e);
})();
