/* Digest panel: tag the section that holds the "Request the digest" button
   so inach.css can paint it lilac with a white button. (The soft dither
   corners from v1.9.105 were removed in v1.9.106.) */
!(function () {
  function tag(root) {
    root.querySelectorAll('a[href*="Digest%20Bulletin"], a[href*="Digest Bulletin"]').forEach(function (a) {
      var s = a.closest(".content_section");
      s && s.classList.add("is-digest");
    });
  }
  inachEarly(tag);
  inachPage(tag);
})();
