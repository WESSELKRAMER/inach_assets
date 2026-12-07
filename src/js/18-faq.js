/* FAQ: smooth open/close for <details class="hub_faq_item"> instead of the
   instant native toggle. Animates the details height (summary height <->
   full height) with WAAPI; the answer fades/rises in. */
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)");
  var EASE = "cubic-bezier(.22,.61,.36,1)";
  function setup(root) {
    var items = (root || document).querySelectorAll("details.hub_faq_item");
    var offs = [];
    items.forEach(function (d) {
      var q = d.querySelector("summary"), a = d.querySelector(".hub_faq_a"), anim = null, fade = null;
      if (!q || !a) return;
      function finish(open) {
        d.open = open;
        d.classList.remove("is-closing");
        d.style.overflow = "";
        if (fade) fade.cancel();
        anim = fade = null;
      }
      function onClick(e) {
        if (reduce.matches || !d.animate) return;
        e.preventDefault();
        var start = d.offsetHeight + "px", opening = !d.open || d.classList.contains("is-closing");
        if (anim) anim.cancel();
        if (fade) fade.cancel();
        d.style.overflow = "hidden";
        if (opening) {
          d.classList.remove("is-closing");
          d.open = true;
          var end = d.offsetHeight + "px";
          anim = d.animate({ height: [start, end] }, { duration: 420, easing: EASE });
          fade = a.animate({ opacity: [0, 1], transform: ["translateY(-.4rem)", "none"] }, { duration: 420, easing: EASE });
        } else {
          d.classList.add("is-closing");
          d.open = false;
          var shut = d.offsetHeight + "px";
          d.open = true;
          anim = d.animate({ height: [start, shut] }, { duration: 320, easing: EASE });
          fade = a.animate({ opacity: [1, 0] }, { duration: 220, easing: "ease-out", fill: "forwards" });
        }
        var mine = anim;
        anim.onfinish = function () { if (anim === mine) finish(opening); };
      }
      q.addEventListener("click", onClick);
      offs.push(function () { q.removeEventListener("click", onClick); });
    });
    return function () { offs.forEach(function (f) { f(); }); };
  }
  inachPage(setup);
})();
