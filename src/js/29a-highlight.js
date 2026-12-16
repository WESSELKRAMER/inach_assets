/* Runs before 30-gradient-wave-text.js: the <mark> is in place before SplitText
   cuts the heading into characters, so the marker survives the wave. */
/* Where the VI highlight goes: one phrase of 2-4 words per page, on a section heading
   (never on hero titles or the footer, which have their own animations).
   HANDOVER: move these into Webflow as data-highlight attributes. */
var INACH_HIGHLIGHTS = {
  "/": ["Everything starts with collaboration.", "starts with collaboration"],
  "/about": ["Three pillars against online hate.", "against online hate"],
  "/network": ["Three parts, one network.", "one network"],
  "/get-involved": ["For organisations that fight online hate.", "fight online hate"],
  "/news-and-publications": ["Stay up to date.", "up to date"],
  "/empower-and-support": ["Mental health & well-being.", "Mental health"],
  "/monitor-and-innovate": ["Tracking bots and hate in the Netherlands.", "bots and hate"],
  "/advocate-and-raise-awareness": ["Events & knowledge sharing.", "knowledge sharing"],
  "/hub": ["A bot score is a signal, not a verdict", "not a verdict"],
  "/funding": ["Four sources of income.", "sources of income"],
  "/donate": ["Why our work matters.", "our work matters"],
  "/contact": ["Please don't report hate by email.", "report hate by email"],
  "/all-projects": ["Become an individual supporter of INACH", "individual supporter"],
  "/complaints": ["Hate speech is not free speech.", "not free speech"],
  "/advocacy": ["Three ways we push for change.", "push for change"],
  "/education": ["Free online training, at your own pace.", "at your own pace"],
  "/monitoring": ["The first international cyber hate database.", "cyber hate database"],
};
inachPage(function (root) {
  var path = location.pathname.replace(/\/$/, "") || "/";
  var hl = INACH_HIGHLIGHTS[path];
  if (!hl) return;
  root.querySelectorAll("h2").forEach(function (h) {
    var t = h.textContent.replace(/\s+/g, " ").replace(/[\u2018\u2019]/g, "'").trim();
    if (t == hl[0]) h.setAttribute("data-highlight", hl[1]); // overrides a Webflow value: one phrase per page
    else if (h.hasAttribute("data-highlight")) h.removeAttribute("data-highlight");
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
