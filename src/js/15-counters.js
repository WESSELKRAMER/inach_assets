/* Key numbers count up from 0 when they scroll into view
   (homepage map stats, Hub key figures, bot-score weights, report meta). */
inachPage(function (root) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  var SEL = ".map_number,.hub_figure_value,.hub_signal_weight,.hub_report_metavalue";
  var obs = [];
  root.querySelectorAll(SEL).forEach(function (e) {
    var t = e.textContent.trim().match(/^(\D*?)(\d{1,3}(?:,\d{3})+|\d+)(\D*)$/);
    if (!t) return;
    var sep = t[2].indexOf(",") > -1;
    var n = +t[2].replace(/,/g, "");
    var fmt = function (v) {
      return sep ? v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",") : String(v);
    };
    e.textContent = t[1] + "0" + t[3];
    var a = new IntersectionObserver(
      function (r) {
        if (!r[0].isIntersecting) return;
        a.disconnect();
        var i = performance.now();
        (function f(now) {
          var o = Math.min((now - i) / 2800, 1),
            s = 1 - Math.pow(1 - o, 2);
          e.textContent = t[1] + fmt(Math.round(n * s)) + t[3];
          o < 1 && requestAnimationFrame(f);
        })(i);
      },
      { threshold: 1, rootMargin: "0px 0px -15% 0px" }
    );
    a.observe(e);
    obs.push(a);
  });
  return function () {
    obs.forEach(function (o) { o.disconnect(); });
  };
});
