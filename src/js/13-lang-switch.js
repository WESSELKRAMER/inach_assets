(function () {
  function init() {
    document.querySelectorAll(".lang_switch").forEach(function (s) {
      var o = s.querySelectorAll(".lang_opt");
      o.forEach(function (a, i) {
        a.setAttribute("role", "button");
        a.addEventListener("click", function (e) {
          e.preventDefault();
          e.stopPropagation();
          s.classList.toggle("is-nl", i == 1);
          o.forEach(function (b) {
            var on = b === a;
            b.classList.toggle("is-active", on);
            on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current");
          });
        });
      });
    });
  }
  document.readyState == "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
