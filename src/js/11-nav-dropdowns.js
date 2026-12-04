(function () {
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
