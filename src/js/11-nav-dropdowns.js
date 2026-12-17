(function () {
  /* Cyber Hate Hub becomes a dropdown like About / Our work, so the reports
     are one click from the menu. HANDOVER: build this in the Webflow nav. */
  var ARROW = '<svg aria-hidden="true" fill="none" viewBox="0 0 14 14" class="nav_dd_arrow"><path stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4" stroke="currentColor" d="M2 7h10M8 3l4 4-4 4"></path></svg>';
  var CHEV = '<svg aria-hidden="true" fill="none" viewBox="0 0 16 16" class="nav_chev"><path stroke-linejoin="round" stroke-linecap="round" stroke-width="1.4" stroke="currentColor" d="M4.5 6.5 8 10l3.5-3.5"></path></svg>';
  document.querySelectorAll('.nav_menu > a.nav_link[href="/hub"]').forEach(function (hub) {
    var dd = document.createElement("div");
    dd.className = "nav_dd";
    dd.innerHTML =
      '<a href="#" aria-haspopup="true" aria-expanded="false" role="button" class="nav_link nav_dd_toggle w-inline-block">' + hub.textContent.trim() + CHEV + "</a>" +
      '<div class="nav_dd_panel">' +
      [["/hub", "About the Hub"], ["/hub#reports", "Reports & analyses"], ["/hub-faq", "Questions & answers"]]
        .map(function (x) { return '<a href="' + x[0] + '" class="nav_dd_item w-inline-block"><span>' + x[1].replace("&", "&amp;") + "</span>" + ARROW + "</a>"; })
        .join("") +
      "</div>";
    hub.replaceWith(dd);
  });
  var dds = [].slice.call(document.querySelectorAll(".nav_dd"));
  if (!dds.length) return;
  var mq = matchMedia("(min-width: 992px) and (hover: hover)");
  function set(d, o) {
    d.classList.toggle("is-open", o);
    var t = d.querySelector(".nav_dd_toggle");
    if (t) t.setAttribute("aria-expanded", o ? "true" : "false");
  }
  function closeAll(x) {
    dds.forEach(function (d) {
      if (d !== x) set(d, false);
    });
  }
  dds.forEach(function (d, i) {
    var t = d.querySelector(".nav_dd_toggle"),
      p = d.querySelector(".nav_dd_panel"),
      timer;
    if (!t || !p) return;
    p.id = "nav-dd-" + i;
    t.setAttribute("aria-controls", p.id);
    t.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var o = !d.classList.contains("is-open");
      closeAll(d);
      set(d, o);
    });
    t.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        closeAll(d);
        set(d, true);
        var f = p.querySelector("a");
        if (f) f.focus();
      }
    });
    d.addEventListener("mouseenter", function () {
      if (!mq.matches) return;
      clearTimeout(timer);
      closeAll(d);
      set(d, true);
    });
    d.addEventListener("mouseleave", function () {
      if (!mq.matches) return;
      timer = setTimeout(function () {
        set(d, false);
      }, 160);
    });
    d.addEventListener("focusout", function (e) {
      if (mq.matches && !d.contains(e.relatedTarget)) set(d, false);
    });
    p.addEventListener("keydown", function (e) {
      var a = [].slice.call(p.querySelectorAll("a")),
        k = a.indexOf(document.activeElement);
      if (e.key === "ArrowDown" && k < a.length - 1) {
        e.preventDefault();
        a[k + 1].focus();
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        k > 0 ? a[k - 1].focus() : t.focus();
      }
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    dds.forEach(function (d) {
      if (d.classList.contains("is-open")) {
        set(d, false);
        var t = d.querySelector(".nav_dd_toggle");
        if (t && d.contains(document.activeElement)) t.focus();
      }
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav_dd")) closeAll(null);
  });
  mq.addEventListener("change", function () {
    closeAll(null);
  });
})();
