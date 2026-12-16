/* Key numbers count up from 0 when they scroll into view
   (homepage map stats, Hub key figures, bot-score weights, report meta). */
/* "Members" and "Countries" stats (and the members intro line) follow the
   Members CMS collection, so a new member updates them without an edit. */
function inachMemberKind(e) {
  var l = e.parentNode && e.parentNode.querySelector(".label");
  var t = l ? l.textContent.trim().toLowerCase() : "";
  return /^members?$/.test(t) ? "members" : /^countr(y|ies)$/.test(t) ? "countries" : "";
}
inachPage(function (root) {
  if (!window.inachMemberStats) return;
  var nums = [].filter.call(root.querySelectorAll(".map_number"), inachMemberKind);
  var intro = [].filter.call(root.querySelectorAll(".content_head .text-l, .content_head p"), function (p) {
    return /\d+ organisations in \d+ countries/.test(p.textContent);
  });
  if (!nums.length && !intro.length) return;
  var alive = true;
  inachMemberStats().then(function (st) {
    if (!alive || !st.members) return;
    nums.forEach(function (e) {
      var v = st[inachMemberKind(e)];
      e.dataset.count = v;
      if (!e.dataset.pending || e.dataset.done) e.textContent = e.textContent.replace(/\d+/, v);
    });
    intro.forEach(function (p) {
      p.textContent = p.textContent.replace(/\d+ organisations in \d+ countries/, st.members + " organisations in " + st.countries + " countries");
    });
  }, function () {});
  return function () { alive = false; };
});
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
    e.dataset.pending = 1;
    var a = new IntersectionObserver(
      function (r) {
        if (!r[0].isIntersecting) return;
        a.disconnect();
        if (e.dataset.count) n = +e.dataset.count;
        var i = performance.now();
        (function f(now) {
          var o = Math.min((now - i) / 2800, 1),
            s = 1 - Math.pow(1 - o, 2);
          e.textContent = t[1] + fmt(Math.round(n * s)) + t[3];
          if (o < 1) return requestAnimationFrame(f);
          e.dataset.done = 1;
          if (e.dataset.count) e.textContent = t[1] + fmt(+e.dataset.count) + t[3];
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
