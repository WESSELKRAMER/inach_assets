/* Typewriter on section labels ("Our expertise", "What we do", …), based on
   Osmo's Typewriter Effect (linear, solid marker while typing, blink after).
   Plays once when the label scrolls into view. Card, stat and footer labels
   are skipped. Screen readers get the full text from a hidden copy. */
(function () {
  var SKIP = ".content_person,.sup_soon,.latest_card,.pillars_sheet,.map_stat,.support_card,.support_action,.sup2_card,.hero_scroll,footer";
  var SPEED = 26; // characters per second
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);

  function targets(root) {
    return [].slice.call(root.querySelectorAll("p.label:not(.is-accent)")).filter(function (e) {
      return !e.closest(SKIP) && (e.__tw || (!e.children.length && e.textContent.trim()));
    });
  }

  /* Empties the label (keeping its height) and leaves a solid marker. */
  function prep(el) {
    if (el.__tw) return el.__tw;
    var text = el.textContent.trim();
    el.style.minHeight = el.getBoundingClientRect().height + "px";
    var sr = document.createElement("span");
    sr.className = "tw_sr";
    sr.textContent = text;
    var typed = document.createElement("span");
    typed.setAttribute("aria-hidden", "true");
    var marker = document.createElement("span");
    marker.setAttribute("data-typewriter-marker", "");
    marker.setAttribute("aria-hidden", "true");
    el.textContent = "";
    el.append(sr, typed, marker);
    return (el.__tw = { text: text, typed: typed, marker: marker, el: el });
  }

  function play(tw, timers) {
    var i = 0;
    (function step() {
      tw.typed.textContent = tw.text.slice(0, ++i);
      if (i < tw.text.length) return timers.push(setTimeout(step, 1000 / SPEED));
      tw.el.style.minHeight = "";
      tw.marker.setAttribute("data-typewriter-marker", "blink");
      /* Blink a few times, then step out of the way. */
      timers.push(setTimeout(function () { tw.marker.setAttribute("data-typewriter-marker", "done"); }, 3000));
    })();
  }

  /* Called by Barba before the next page slides in, so labels in view
     never flash full text before typing. */
  window.inachTypewriterPrep = function (root) {
    if (!reduce) targets(root).forEach(prep);
  };

  inachPage(function (root) {
    if (reduce) return;
    var timers = [];
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          play(en.target.__tw, timers);
        });
      },
      { threshold: 0.2 }
    );
    targets(root).forEach(function (el) {
      prep(el);
      io.observe(el);
    });
    return function () {
      io.disconnect();
      timers.forEach(clearTimeout);
    };
  });
})();
