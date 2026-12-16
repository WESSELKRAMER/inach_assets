/* Safari flag for rendering-heavy fallbacks (html.is-safari). */
(function () {
  if (/^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent)) document.documentElement.classList.add("is-safari");
})();
/* Page lifecycle. Modules that work on page content register with
   inachPage(fn): fn(root) runs once on the first load (root = document) and
   again after every Barba page swap (root = the new <main> container). It may
   return a cleanup function, which runs before the next swap. Global parts
   (nav, footer, Lenis) live outside the container and init only once. */
/* Resolves when the homepage loader has cleared (or right away when there
   is no loader); hero animations wait for it. */
(function () {
  var r;
  window.inachLoaderDone = new Promise(function (x) {
    r = x;
  });
  window.inachLoaderResolve = function () {
    window.__inachLoaderDone = true;
    r();
  };
})();
(function () {
  var fns = [],
    cleanups = [],
    started = false;
  function run(fn, root) {
    try {
      var c = fn(root);
      if (typeof c == "function") cleanups.push(c);
    } catch (e) {
      console.error("[inach]", e);
    }
  }
  /* Early, visual-only prep: runs on the incoming Barba container before it
     slides in (and before inachPage on a normal load), so content that JS
     rewrites (news thumbs, featured card, logo wall) never flashes its
     original state. fn(root, path) must be idempotent. */
  var early = [];
  window.inachEarly = function (fn) {
    early.push(fn);
  };
  window.inachPagePrep = function (root, path) {
    early.forEach(function (f) {
      try {
        f(root || document, path || location.pathname);
      } catch (e) {
        console.error("[inach]", e);
      }
    });
  };
  window.inachPage = function (fn) {
    fns.push(fn);
    if (started) run(fn, document);
  };
  window.inachPageInit = function (root) {
    started = true;
    fns.forEach(function (f) {
      run(f, root || document);
    });
  };
  window.inachPageDestroy = function () {
    cleanups.splice(0).forEach(function (c) {
      try {
        c();
      } catch (e) {
        console.error("[inach]", e);
      }
    });
  };
})();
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
    window.inachPageInit(document);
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
