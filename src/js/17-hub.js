/* Hub: report cards and rows carry data-hub-slug (bound to the CMS slug)
   because the Data API can't set a "current item" link. Build the href here.
   In the Designer, linking the card to "Current Hub report" makes this a no-op. */
inachPage(function (root) {
  root.querySelectorAll("a[data-hub-slug]").forEach(function (a) {
    var slug = a.getAttribute("data-hub-slug");
    if (slug) a.setAttribute("href", "/reports/" + slug);
  });
});

/* Audience card icons: soft fade-in when they scroll into view. */
inachPage(function (root) {
  var cards = root.querySelectorAll(".hub_card[data-icon]");
  if (!cards.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.35 }
  );
  [].forEach.call(cards, function (c, i) {
    c.style.setProperty("--fd", (i % 2) * 0.12 + "s");
    c.classList.add("is-fade");
    io.observe(c);
  });
  return function () {
    io.disconnect();
  };
});
