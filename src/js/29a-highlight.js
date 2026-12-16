/* Runs before 30-gradient-wave-text.js: the <mark> is in place before SplitText
   cuts the heading into characters, so the marker survives the wave. */
/* Where the VI highlight goes: at most one per page, on a section heading
   (never on hero titles or the footer, which have their own animations).
   HANDOVER: move these into Webflow as data-highlight attributes. */
var INACH_HIGHLIGHTS = {
  "/": ["Everything starts with collaboration.", "collaboration"],
  "/network": ["Three parts, one network.", "one network"],
  "/get-involved": ["Seen hate online? Report it.", "Report it"],
  "/donate": ["Why our work matters.", "matters"],
  "/hub": ["A bot score is a signal, not a verdict", "not a verdict"],
  "/monitor-and-innovate": ["Tracking bots and hate in the Netherlands.", "bots and hate"],
};
inachPage(function (root) {
  var path = location.pathname.replace(/\/$/, "") || "/";
  var hl = INACH_HIGHLIGHTS[path];
  if (!hl) return;
  root.querySelectorAll("h2").forEach(function (h) {
    if (!h.hasAttribute("data-highlight") && h.textContent.replace(/\s+/g, " ").trim() == hl[0]) h.setAttribute("data-highlight", hl[1]);
  });
});

/* Highlight from the visual identity: a lilac marker that draws in behind
   the words named in data-highlight, once the heading scrolls into view. */
inachPage(function (root) {
  var els = root.querySelectorAll("[data-highlight]");
  if (!els.length) return;
  var marks = [];
  els.forEach(function (el) {
    var word = el.getAttribute("data-highlight");
    if (!word || el.querySelector("mark.hl")) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      n;
    while ((n = walker.nextNode())) {
      var i = n.nodeValue.indexOf(word);
      if (i < 0) continue;
      var after = n.splitText(i);
      after.splitText(word.length);
      var m = document.createElement("mark");
      m.className = "hl";
      after.parentNode.replaceChild(m, after);
      m.appendChild(after);
      marks.push(m);
      break;
    }
  });
  if (!marks.length) return;
  if (!("IntersectionObserver" in window)) {
    marks.forEach(function (m) {
      m.classList.add("is-on");
    });
    return;
  }
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-on");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -20% 0px" },
  );
  marks.forEach(function (m) {
    io.observe(m);
  });
  return function () {
    io.disconnect();
  };
});
