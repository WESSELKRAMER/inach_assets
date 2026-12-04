(function () {
  var dq = matchMedia("(min-width: 992px)"),
    rm = matchMedia("(prefers-reduced-motion: reduce)");
  function init() {
    document.querySelectorAll(".pillars_stack").forEach(function (st) {
      var maps = [].slice.call(st.querySelectorAll(".pillars_map"));
      function num(m) {
        var r = m.className.match(/is-0(\d)/);
        return r ? +r[1] : 0;
      }
      function open(n) {
        var d = dq.matches;
        maps.forEach(function (m) {
          var k = num(m),
            s = m.querySelector(".pillars_sheet"),
            v = m.querySelector(".pillars_toggle_v"),
            t = m.querySelector(".pillars_tab");
          m.style.transform = d && k < n ? "translateY(30.5rem)" : "";
          if (s)
            s.style.transform =
              k == n ? "translate(0,0) rotate(-2deg)" : "translate(0,7rem) rotate(0deg)";
          if (v) v.style.transform = k == n || !d ? "scale(1,0)" : "scale(1,1)";
          if (t) t.setAttribute("aria-expanded", k == n || !d ? "true" : "false");
        });
      }
      maps.forEach(function (m) {
        var k = num(m),
          t = m.querySelector(".pillars_tab"),
          s = m.querySelector(".pillars_sheet"),
          v = m.querySelector(".pillars_toggle_v");
        if (!t) return;
        if (!rm.matches) {
          m.style.transition = "transform .6s cubic-bezier(.65,0,.35,1)";
          if (s) s.style.transition = "transform .45s cubic-bezier(.22,1,.36,1) .2s";
          if (v) v.style.transition = "transform .3s ease";
        }
        t.addEventListener("click", function () {
          open(k);
        });
        t.addEventListener("keydown", function (e) {
          if (e.key == "Enter" || e.key == " ") {
            e.preventDefault();
            open(k);
          }
        });
      });
      open(1);
      dq.addEventListener("change", function () {
        open(1);
      });
    });
  }
  document.readyState == "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
