inachGsap(function () {
  !(function () {
    if (window.Lenis && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      /* Safari: native wheel/trackpad scrolling. Lenis smoothing on top of
         Safari's own momentum made scrolling feel heavy; the instance stays
         for scrollTo, stop/start and ScrollTrigger sync. */
      var safari = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent);
      var l = new Lenis({ anchors: !0, lerp: 0.1, smoothWheel: !safari });
      window.lenis = l;
      /* The page loader owns the screen until it lifts (36-loader.js starts Lenis again). */
      var h = document.documentElement;
      if (h.classList.contains("is-loading") || h.classList.contains("has-loader")) l.stop();
      if (window.gsap && window.ScrollTrigger) {
        l.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(function (t) {
          l.raf(1e3 * t);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        (function f(t) {
          l.raf(t);
          requestAnimationFrame(f);
        })(performance.now());
      }
      document.addEventListener("click", function (e) {
        var a = e.target.closest && e.target.closest('a[href="#"]');
        if (a && /top/i.test(a.textContent)) {
          e.preventDefault();
          l.scrollTo(0, { duration: 1.4 });
        }
      });
    }
  })();
});
