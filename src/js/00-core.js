/* Runs GSAP-dependent modules once Webflow's GSAP (+ ScrollTrigger, SplitText) is available.
   Modules wrapped in inachGsap() run in order; at window load they run regardless. */
(function () {
  var queue = [],
    done = false;
  function flush() {
    if (done) return;
    done = true;
    queue.forEach(function (f) {
      try {
        f();
      } catch (e) {
        console.error("[inach]", e);
      }
    });
    queue = null;
  }
  window.inachGsap = function (f) {
    done ? f() : queue.push(f);
  };
  window.inachGsapCheck = function () {
    if (window.gsap && window.ScrollTrigger) flush();
  };
  document.addEventListener("DOMContentLoaded", window.inachGsapCheck);
  window.addEventListener("load", flush);
})();
