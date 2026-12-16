/* Links that are still "#" in Webflow get a real target (or are hidden) until
   they are set in the Designer. HANDOVER: set these in Webflow and drop this file.
   - "Report hate" (hero, crowd)        -> /get-involved#report
   - Pillar folders "Read more"          -> the pillar page named in that folder
   - Footer "Read it online" (newsletter) -> hidden: there is no online archive yet
   - Footer "X"                           -> hidden: INACH has no X account listed */
!(function () {
  var PILLARS = [
    [/empower/i, "/empower-and-support"],
    [/monitor/i, "/monitor-and-innovate"],
    [/advocate/i, "/advocate-and-raise-awareness"],
  ];
  function kinds(t) {
    return PILLARS.filter(function (p) { return p[0].test(t); }).length;
  }
  function dead(a) {
    var h = a.getAttribute("href");
    return !h || h == "#";
  }
  function fix(root) {
    var doc = root.ownerDocument || document;
    root.querySelectorAll("a.button").forEach(function (a) {
      if (!dead(a)) return;
      var t = a.textContent.trim().replace(/\s+/g, " ");
      if (/^report hate/i.test(t)) a.setAttribute("href", "/get-involved#report");
      else if (a.closest(".pillars")) {
        /* climb to the largest box that still names only one pillar */
        var el = a;
        while (el.parentElement && el.parentElement !== root && kinds(el.parentElement.textContent) <= 1) el = el.parentElement;
        var txt = el.textContent;
        PILLARS.some(function (p) {
          if (p[0].test(txt)) { a.setAttribute("href", p[1]); return true; }
        });
      }
    });
    doc.querySelectorAll("a.footer_link").forEach(function (a) {
      if (!dead(a)) return;
      var t = a.textContent.trim();
      if (t == "X" || /read it online/i.test(t)) {
        var li = a.closest("li, .footer_item");
        (li || a).style.display = "none";
      }
    });
  }
  inachEarly(fix);
  inachPage(fix);
})();
