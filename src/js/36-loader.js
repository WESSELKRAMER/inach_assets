/* Page loader: the INACH mark assembles on paper (arcs settle, the three
   bars grow from the middle, colour runs from accent orange into ink), waits
   for the page to load, then the paper lifts away and the hero plays.

   A tiny inline script in the site <head> adds html.is-loading before first
   paint, on any page but only on the first page of a visit (sessionStorage
   "inach-visited"; ?noloader skips it), so a plain paper screen covers the page until
   this takes over (no flash of content). It also clears itself after 6s as a
   safety net. The hero collage is a Webflow IX3 interaction on a custom
   trigger "inach-hero", emitted below once the loader is done (and on every
   Barba swap to a page with a hero). */
(function () {
  var root = document.documentElement;
  var MARK =
    '<svg class="page_loader_mark" viewBox="0 0 43.49 37.73" aria-hidden="true">' +
    '<path class="pl-top" d="M8.62,7.57c1.46-1.07,3.13-1.94,4.95-2.59-.04.05-.07.1-.1.15-1.71,2.63-2.76,5.99-3.02,9.59h3.62c.55-6.19,3.84-11.11,7.68-11.11s7.13,4.93,7.68,11.11h3.62c-.26-3.6-1.31-6.95-3.02-9.59-.03-.05-.07-.1-.1-.15,1.81.65,3.49,1.52,4.95,2.59,2.71,1.99,4.42,4.48,4.96,7.15h3.66c-.54-3.83-2.8-7.35-6.49-10.06C32.9,1.65,27.49,0,21.74,0S10.58,1.65,6.49,4.66C2.8,7.37.54,10.89,0,14.72h3.66c.53-2.67,2.25-5.16,4.96-7.15Z"/>' +
    '<path class="pl-bottom" d="M34.87,25.48c-1.46,1.07-3.14,1.94-4.95,2.59.03-.05.07-.1.1-.15,1.71-2.63,2.76-5.99,3.02-9.59h-3.62c-.55,6.19-3.84,11.11-7.68,11.11s-7.13-4.93-7.68-11.11h-3.62c.26,3.6,1.31,6.95,3.02,9.59.04.05.07.1.1.15-1.81-.65-3.49-1.52-4.95-2.59-2.71-1.99-4.43-4.48-4.96-7.15H0c.54,3.83,2.8,7.35,6.49,10.06,4.1,3,9.52,4.66,15.26,4.66v4.68l13.02-7.88h-.05c.8-.44,1.57-.93,2.29-1.46,3.69-2.71,5.95-6.23,6.49-10.06h-3.66c-.53,2.67-2.25,5.16-4.96,7.15h0Z"/>' +
    '<path class="pl-bar" d="M10.44,18.33c-.04-.6-.07-1.2-.07-1.81s.02-1.21.07-1.81H3.66c-.12.59-.18,1.2-.18,1.81s.06,1.21.18,1.81h6.78Z"/>' +
    '<path class="pl-bar" d="M29.42,14.72h-15.36c-.05.59-.08,1.2-.08,1.81s.03,1.22.08,1.81h15.36c.05-.59.08-1.2.08-1.81s-.03-1.22-.08-1.81Z"/>' +
    '<path class="pl-bar" d="M33.04,14.72c.04.6.07,1.2.07,1.81s-.02,1.21-.07,1.81h6.78c.12-.59.18-1.2.18-1.81s-.06-1.21-.18-1.81h-6.78Z"/>' +
    "</svg>";

  /* Hero collage (IX3 custom trigger): fire once the loader is done. */
  inachPage(function (scope) {
    if (!scope.querySelector(".hero")) return;
    var dead = false;
    /* IX3 is only listening once the page has loaded; without the loader
       (e.g. ?noloader) the promise resolves earlier than that. */
    function whenLoaded(fn) {
      document.readyState === "complete" ? fn() : window.addEventListener("load", fn, { once: true });
    }
    window.inachLoaderDone.then(function () {
      whenLoaded(emit);
    });
    function emit() {
      if (dead) return;
      try {
        var ix = window.Webflow && Webflow.require("ix3");
        ix && ix.emit("inach-hero");
        window.__inachHeroEmitted = true;
      } catch (e) {
        console.error("[inach] hero emit", e);
      }
    }
    return function () {
      dead = true;
    };
  });

  if (!root.classList.contains("is-loading")) {
    window.inachLoaderResolve();
    return;
  }

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var el = document.createElement("div");
  el.className = "page_loader";
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = MARK;
  document.body.appendChild(el);
  /* The real loader now covers the page; drop the CSS placeholder. */
  root.classList.remove("is-loading");
  root.classList.add("has-loader");
  window.scrollTo(0, 0);

  var t0 = performance.now(),
    MIN = reduce ? 400 : 1250,
    MAX = 3500;
  var loaded = new Promise(function (r) {
    document.readyState === "complete" ? r() : window.addEventListener("load", r, { once: true });
    setTimeout(r, MAX);
  });

  inachGsap(function () {
    window.lenis && window.lenis.stop();
    var svg = el.querySelector("svg"),
      top = svg.querySelector(".pl-top"),
      bottom = svg.querySelector(".pl-bottom"),
      bars = svg.querySelectorAll(".pl-bar"),
      all = svg.querySelectorAll("path");
    var g = window.gsap;

    if (g && !reduce) {
      g.set(svg, { autoAlpha: 1 });
      g.timeline()
        .from(top, { y: -7, autoAlpha: 0, duration: 0.7, ease: "expo.out" }, 0)
        .from(bottom, { y: 7, autoAlpha: 0, duration: 0.7, ease: "expo.out" }, 0.08)
        .from(bars, {
          scaleX: 0,
          transformOrigin: "50% 50%",
          duration: 0.6,
          ease: "expo.out",
          stagger: { each: 0.07, from: "center" },
        }, 0.22)
        .fromTo(all, { fill: "#f4481e" }, {
          keyframes: [{ fill: "#932f1e", duration: 0.25 }, { fill: "#171412", duration: 0.45 }],
          ease: "power1.inOut",
          stagger: { each: 0.06, from: "center" },
        }, 0.3);
    } else if (g) {
      g.set(svg, { autoAlpha: 1 });
    }

    loaded.then(function () {
      var wait = Math.max(0, MIN - (performance.now() - t0));
      setTimeout(leave, wait);
    });

    function done() {
      el.remove();
      root.classList.remove("has-loader");
      window.lenis && window.lenis.start();
    }
    function leave() {
      if (!g || reduce) {
        el.style.transition = "opacity .3s ease";
        el.style.opacity = "0";
        window.inachLoaderResolve();
        setTimeout(done, 320);
        return;
      }
      g.timeline({ onComplete: done })
        .to(svg, { y: -12, autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 0)
        .to(el, { yPercent: -100, duration: 0.95, ease: "expo.inOut" }, 0.15)
        /* Start the hero while the paper is still lifting. */
        .add(function () {
          window.inachLoaderResolve();
        }, 0.5);
    }
  });
})();
