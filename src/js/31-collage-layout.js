inachGsap(function () {
  !(function () {
    function t(t) {
      return t.split(",").map(Number);
    }
    function e() {
      document.querySelectorAll("[data-fx]").forEach(function (e) {
        var a = t(e.dataset.fx),
          n = a[0],
          o = a[1],
          i = [].slice.call(e.querySelectorAll("[data-l]"));
        ((e.style.aspectRatio = n + "/" + o),
          "static" == getComputedStyle(e).position && (e.style.position = "relative"),
          e.dataset.fxClip && (e.style.overflow = "hidden"));
        var s = [];
        (i.forEach(function (e) {
          var a = t(e.dataset.l),
            i = 0,
            l = 0,
            d = n,
            r = o;
          if (e.dataset.clip) {
            var c = t(e.dataset.clip);
            ((i = c[0]), (l = c[1]), (d = c[2]), (r = c[3]));
            var p = document.createElement("div");
            ((p.style.cssText =
              "position:absolute;overflow:hidden;pointer-events:none;left:" +
              (i / n) * 100 +
              "%;top:" +
              (l / o) * 100 +
              "%;width:" +
              (d / n) * 100 +
              "%;height:" +
              (r / o) * 100 +
              "%"),
              e.parentNode.insertBefore(p, e),
              p.appendChild(e));
          }
          ((e.style.cssText +=
            ";position:absolute;max-width:none;height:auto;pointer-events:none;left:" +
            ((a[0] - i) / d) * 100 +
            "%;top:" +
            ((a[1] - l) / r) * 100 +
            "%;width:" +
            (a[2] / d) * 100 +
            "%"),
            e.dataset.s &&
              ((e._s = e.dataset.s.split(";").map(t)),
              s.push(e),
              window.gsap && gsap.set(e, inachS(e, 0))));
        }),
          (e._A = s));
      });
    }
    ((window.inachS = function (t, e) {
      var a = t._s[e];
      return {
        xPercent: a[0],
        yPercent: a[1],
        scaleX: a[2],
        scaleY: a[3],
        rotation: a[4],
        opacity: a[5],
      };
    }),
      "loading" == document.readyState ? document.addEventListener("DOMContentLoaded", e) : e());
  })();
});
