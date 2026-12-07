/* Map numbers count up from 0 when they scroll into view. */
inachPage(function (root) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var obs = [];
  root.querySelectorAll(".map_number").forEach(function (e) {
    var t = e.textContent.trim().match(/^(\D*)(\d+)(.*)$/);
    if (!t) return;
    var n = +t[2];
    e.textContent = t[1] + "0" + t[3];
    var a = new IntersectionObserver(
      function (r) {
        if (!r[0].isIntersecting) return;
        a.disconnect();
        var i = performance.now();
        (function f(now) {
          var o = Math.min((now - i) / 1400, 1),
            s = 1 - Math.pow(1 - o, 3);
          e.textContent = t[1] + Math.round(n * s) + t[3];
          o < 1 && requestAnimationFrame(f);
        })(i);
      },
      { threshold: 0.6 }
    );
    a.observe(e);
    obs.push(a);
  });
  return function () {
    obs.forEach(function (o) { o.disconnect(); });
  };
});
