inachGsap(function () {
  !(function () {
    if (window.Lenis && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      var l = new Lenis({ anchors: !0, lerp: 0.1 });
      window.lenis = l;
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
