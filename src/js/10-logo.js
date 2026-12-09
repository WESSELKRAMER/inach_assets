(function () {
  /* The globe's "holes" were shapes painted in the page colour, which show as
     a tint on any other background. Rebuild them as a real SVG mask so the
     gaps are transparent everywhere; logo_mo / logo_mi keep their classes so
     the hover animation still drives them inside the mask. */
  var NS = "http://www.w3.org/2000/svg", n = 0;
  function el(t, a) {
    var e = document.createElementNS(NS, t);
    for (var k in a) e.setAttribute(k, a[k]);
    return e;
  }
  function ell(rx, ry, fill, cls) {
    var a = { cx: "141.95", cy: "106.1", rx: rx, ry: ry, fill: fill };
    if (cls) a["class"] = cls;
    return el("ellipse", a);
  }
  function knockout(root) {
    (root || document).querySelectorAll(".logo_anim .logo_globe:not([data-masked])").forEach(function (g) {
      var svg = g.ownerSVGElement, band = g.querySelector("g[clip-path]"), tail = g.querySelector("path");
      if (!svg || !band || !tail) return;
      var id = "inach-logo-mask-" + ++n,
        defs = svg.querySelector("defs") || svg.insertBefore(el("defs", {}), svg.firstChild),
        m = el("mask", { id: id, maskUnits: "userSpaceOnUse", x: "-20", y: "-20", width: "330", height: "260" });
      m.appendChild(ell("139.8", "106.1", "#fff"));
      m.appendChild(ell("116.75", "83.05", "#000"));
      m.appendChild(ell("72.25", "106.1", "#fff", "logo_mo"));
      m.appendChild(ell("49.55", "83.05", "#000", "logo_mi"));
      var b = el("g", { "clip-path": band.getAttribute("clip-path") });
      b.appendChild(el("rect", { x: "0", y: "94.5", width: "284", height: "23.2", fill: "#000" }));
      b.appendChild(ell("116.75", "83.05", "#fff"));
      b.appendChild(ell("72.25", "106.1", "#000", "logo_mo"));
      b.appendChild(ell("49.55", "83.05", "#fff", "logo_mi"));
      m.appendChild(b);
      defs.appendChild(m);
      while (g.firstChild) g.removeChild(g.firstChild);
      g.appendChild(tail);
      g.appendChild(el("rect", { x: "0", y: "0", width: "284", height: "213", fill: "currentColor", mask: "url(#" + id + ")" }));
      g.setAttribute("data-masked", "1");
    });
  }
  inachPage(knockout);
})();
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function bgOf(e) {
    while (e && e.nodeType == 1) {
      var b = getComputedStyle(e).backgroundColor;
      if (b && b != "transparent" && !/rgba\(.*,\s*0\)$/.test(b)) return b;
      e = e.parentElement;
    }
    return "#faf5e7";
  }
  function init(root) {
    (root || document).querySelectorAll(".logo_anim").forEach(function (s) {
      if (s.dataset.logoInit) return;
      s.dataset.logoInit = "1";
      s.style.setProperty("--logo-bg", bgOf(s.parentElement));
      var h = s.closest("a") || s.parentElement,
        busy = 0;
      function go() {
        if (busy) return;
        busy = 1;
        s.classList.add("is-logo-anim");
        setTimeout(function () {
          s.classList.remove("is-logo-anim");
          busy = 0;
        }, s.closest(".footer_wordmark") ? 1800 : 1250);
      }
      h.addEventListener("mouseenter", go);
      h.addEventListener("focus", go);
      if (s.closest(".nav")) setTimeout(go, 350);
      /* Footer wordmark also plays once when it scrolls into view. */
      if (s.closest(".footer_wordmark") && "IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { io.disconnect(); setTimeout(go, 150); }
        }, { threshold: 0.6 });
        io.observe(s);
      }
    });
  }
  inachPage(init);
})();
