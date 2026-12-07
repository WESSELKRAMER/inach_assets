/* Hub audience icons: dotted (dithered) line icons in a square, drawn in when
   they scroll into view. The card picks its icon with data-icon; the CSS
   ::before square with a static icon stays as fallback without JS. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    news: ["M3 5h14v14H3z", "M17 9h4v10h-4", "M6 9h8", "M6 12h8", "M6 15h5"],
    townhall: ["M3 9.5L12 4l9 5.5z", "M3 20h18", "M6 12.5v5", "M10 12.5v5", "M14 12.5v5", "M18 12.5v5"],
    people: ["M8 5.5a3 3 0 1 1 0 6a3 3 0 1 1 0-6", "M16.5 5.5a3 3 0 1 1 0 6a3 3 0 1 1 0-6", "M2.5 19.5v-1a5.5 5.5 0 0 1 11 0v1", "M14.5 14.3a5.5 5.5 0 0 1 7.5 4.7v.5"],
    scales: ["M12 4v15", "M7.5 20h9", "M4.5 7h15", "M4.5 7L2 13h5z", "M19.5 7L17 13h5z", "M2 13a2.5 2.5 0 0 0 5 0", "M17 13a2.5 2.5 0 0 0 5 0"],
  };
  var uid = 0;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    parent && parent.appendChild(e);
    return e;
  }

  function build(card) {
    var paths = ICONS[card.getAttribute("data-icon")];
    if (!paths) return null;
    var id = "hubicon-" + ++uid;
    var box = document.createElement("span");
    box.className = "hub_icon";
    box.setAttribute("aria-hidden", "true");
    var svg = el("svg", { viewBox: "0 0 24 24", fill: "none" }, box);
    // Mask: solid strokes that draw in; the dotted strokes show through it.
    var mask = el("mask", { id: id, maskUnits: "userSpaceOnUse", x: "-2", y: "-2", width: "28", height: "28" }, el("defs", {}, svg));
    var dots = el("g", { class: "hub_icon_dots", mask: "url(#" + id + ")" }, svg);
    paths.forEach(function (d, i) {
      var m = el("path", { d: d, pathLength: "1", class: "hub_icon_reveal" }, mask);
      m.style.transitionDelay = "calc(var(--d, 0s) + " + (0.25 + i * 0.12).toFixed(2) + "s)";
      el("path", { d: d }, dots);
    });
    card.insertBefore(box, card.firstChild);
    card.classList.add("has-hub-icon");
    return box;
  }

  inachPage(function (root) {
    var cards = root.querySelectorAll(".hub_card[data-icon]");
    if (!cards.length) return;
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
    var io = reduce
      ? null
      : new IntersectionObserver(
          function (es) {
            es.forEach(function (e) {
              if (!e.isIntersecting) return;
              e.target.classList.add("is-in");
              io.unobserve(e.target);
            });
          },
          { threshold: 0.4, rootMargin: "0px 0px -8% 0px" }
        );
    [].forEach.call(cards, function (card, i) {
      if (card.querySelector(".hub_icon")) return;
      var box = build(card);
      if (!box) return;
      box.style.setProperty("--d", (i % 2) * 0.12 + "s");
      reduce ? box.classList.add("is-in") : io.observe(box);
    });
    return function () {
      io && io.disconnect();
    };
  });
})();
