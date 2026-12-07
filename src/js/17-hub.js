/* Hub: report cards and rows carry data-hub-slug (bound to the CMS slug)
   because the Data API can't set a "current item" link. Build the href here.
   In the Designer, linking the card to "Current Hub report" makes this a no-op. */
inachPage(function (root) {
  root.querySelectorAll("a[data-hub-slug]").forEach(function (a) {
    var slug = a.getAttribute("data-hub-slug");
    if (slug) a.setAttribute("href", "/reports/" + slug);
  });
});
