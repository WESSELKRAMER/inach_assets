/* Page transitions with Barba. Only <main class="main-wrapper"> is swapped;
   nav and footer (with the newsletter form) stay in place. Transition: side
   by side in 3D (see runSideBySide); the footer is hidden while it runs.

   Webflow pages need no extra attributes: the wrapper and container are
   tagged here, both on this page and on every page Barba fetches. After each
   swap Webflow is re-initialised (forms, IX3 interactions, current-link
   state) and our page modules run again on the new content.

   Opt out per link with data-barba-prevent (or on any ancestor). */
inachGsap(function () {
  if (!window.barba || !window.gsap) return;
  var WRAP = ".page-wrapper",
    MAIN = "main.main-wrapper";
  if (!document.querySelector(WRAP + " > " + MAIN)) return;
  if (window.Webflow && Webflow.env && (Webflow.env("editor") || Webflow.env("design"))) return;

  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function namespace(doc) {
    var p = (doc.documentElement.getAttribute("data-wf-page") || "").trim();
    return p || "page";
  }
  function tag(scope, ns) {
    var w = scope.querySelector(WRAP),
      m = w && w.querySelector(MAIN);
    if (!w || !m) return scope;
    w.setAttribute("data-barba", "wrapper");
    m.setAttribute("data-barba", "container");
    m.setAttribute("data-barba-namespace", ns || "page");
    return scope;
  }
  function nsFromHtml(html) {
    var m = /<html[^>]*\sdata-wf-page="([^"]+)"/i.exec(html || "");
    return m ? m[1] : "page";
  }
  tag(document, namespace(document));
  /* Tag every fetched page before Barba looks for its container (it parses
     pages both as a document and as a detached element). A page without the
     structure has no container, so Barba falls back to a normal page load. */
  var toDoc = barba.dom.toDocument.bind(barba.dom),
    toEl = barba.dom.toElement.bind(barba.dom);
  barba.dom.toDocument = function (html) {
    var d = toDoc(html);
    return tag(d, namespace(d));
  };
  barba.dom.toElement = function (html) {
    return tag(toEl(html), nsFromHtml(html));
  };

  function syncHtmlAttrs(html) {
    var doc = new DOMParser().parseFromString(html, "text/html"),
      root = document.documentElement;
    ["data-wf-page", "data-wf-site", "lang"].forEach(function (a) {
      var v = doc.documentElement.getAttribute(a);
      v ? root.setAttribute(a, v) : root.removeAttribute(a);
    });
    /* Page-level meta that sharing and assistive tech read after the swap. */
    ["description"].forEach(function (n) {
      var src = doc.querySelector('meta[name="' + n + '"]'),
        dst = document.querySelector('meta[name="' + n + '"]');
      if (src && dst) dst.setAttribute("content", src.getAttribute("content"));
    });
  }

  function reinitWebflow() {
    var W = window.Webflow;
    if (!W) return;
    try {
      W.destroy();
      W.ready();
      var ix2 = W.require && W.require("ix2");
      ix2 && ix2.init && ix2.init();
    } catch (e) {
      console.error("[inach] webflow reinit", e);
    }
  }

  function toTop() {
    window.lenis ? window.lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0);
  }

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* Back/forward safety. Registered before barba.init so it runs first.
     - Clicking back while a transition runs: Barba (preventRunning) ignores
       it but the URL has already changed, so content and URL would disagree.
       Do a normal page load of the new URL instead.
     - Hash-only history steps are not page changes: keep them from Barba. */
  var lastUrl = location.href;
  function noHash(u) {
    return u.split("#")[0];
  }
  window.addEventListener("popstate", function (e) {
    var now = location.href,
      prev = lastUrl;
    lastUrl = now;
    if (noHash(now) === noHash(prev)) {
      e.stopImmediatePropagation();
      return;
    }
    if (barba.transitions && barba.transitions.isRunning) {
      e.stopImmediatePropagation();
      location.reload();
    }
  });

  /* Remember the scroll position per URL so back/forward lands where the
     visitor left that page (links still start at the top). */
  var SCROLL_KEY = "inach-scroll";
  function scrollStore() {
    try {
      return JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }
  function saveScroll(url) {
    try {
      var s = scrollStore();
      s[noHash(url)] = window.scrollY;
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(s));
    } catch (e) {}
  }
  function isHistory(data) {
    return data.trigger === "back" || data.trigger === "forward" || data.trigger === "popstate";
  }

  /* Returning from the browser's back/forward cache can leave a page frozen
     mid-transition. Repair it; reload if it was caught mid-swap. */
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    var root = document.documentElement;
    if (root.classList.contains("is-transitioning")) {
      location.reload();
      return;
    }
    var m = document.querySelector(MAIN);
    m && gsap.set(m, { clearProps: "opacity,visibility,transform" });
    window.lenis && window.lenis.start();
  });

  /* If a transition stalls (script error in a hook, hung fetch), finish with
     a normal page load rather than leaving the visitor on a blank screen. */
  var guard;
  barba.hooks.before(function (data) {
    clearTimeout(guard);
    var href = data.next && data.next.url && data.next.url.href;
    if (href) lastUrl = href;
    guard = setTimeout(function () {
      if (barba.transitions && barba.transitions.isRunning && href) location.href = href;
    }, 10000);
  });
  barba.hooks.after(function () {
    clearTimeout(guard);
    lastUrl = location.href;
  });

  /* ---- Side-by-side transition ---- */
  var sideDone = Promise.resolve();
  var EASE = "power3.inOut";
  if (window.CustomEase) {
    gsap.registerPlugin(CustomEase);
    CustomEase.create("osmo", "0.625, 0.05, 0, 1");
    EASE = "osmo";
  }

  function runSideBySide(current, next) {
    var parent = current.parentElement || document.body;
    var scrollY = window.scrollY || 0;

    /* Wrap the current page so it can move without breaking its layout,
       and keep it visually frozen at the scroll position it was left at. */
    var wrapper = document.createElement("div");
    wrapper.className = "page-transition__wrapper";
    parent.insertBefore(wrapper, current);
    wrapper.appendChild(current);
    window.lenis ? window.lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0);

    /* Vanishing point in the middle of the screen, not of the (tall) wrapper. */
    gsap.set(parent, {
      perspective: "100vw",
      perspectiveOrigin: "50% " + window.innerHeight / 2 + "px",
      transformStyle: "preserve-3d",
      overflow: "clip",
    });
    gsap.set(wrapper, {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      width: "100%",
      height: "100vh",
      overflow: "clip",
      zIndex: 2,
      transformStyle: "preserve-3d",
      willChange: "transform",
      clipPath: "rect(0% 100% 100% 0% round 0em)",
    });
    gsap.set(current, {
      position: "absolute",
      top: -scrollY,
      left: 0,
      width: "100%",
      willChange: "transform, opacity",
      backfaceVisibility: "hidden",
    });
    gsap.set(next, {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      width: "100%",
      height: "100vh",
      overflow: "clip",
      zIndex: 1,
      transformStyle: "preserve-3d",
      willChange: "transform, opacity",
      backfaceVisibility: "hidden",
      xPercent: reduce ? 0 : 175,
      z: reduce ? 0 : "-100vw",
      autoAlpha: 1,
      clipPath: reduce ? "none" : "rect(0% 100% 100% 0% round 1.5em)",
    });

    return new Promise(function (resolve) {
      function finish() {
        /* Unwrap and drop the old page (Barba skips it once it is gone). */
        wrapper.remove();
        gsap.set(parent, { clearProps: "perspective,perspectiveOrigin,transformStyle,overflow" });
        gsap.set(next, {
          clearProps:
            "position,top,left,right,inset,width,height,overflow,zIndex,transformStyle,willChange,backfaceVisibility,transform,clipPath,opacity,visibility",
        });
        resolve();
      }
      if (reduce) {
        gsap.set(wrapper, { autoAlpha: 0 });
        finish();
        return;
      }
      gsap
        .timeline({ defaults: { ease: EASE }, onComplete: finish })
        .to(wrapper, { z: "-100vw", duration: 0.9, clipPath: "rect(0% 100% 100% 0% round 1.5em)" }, 0)
        .to(wrapper, { xPercent: -175, duration: 1, overwrite: "auto" }, 0.25)
        .to(next, { xPercent: 0, duration: 1, overwrite: "auto" }, "<")
        .to(next, { z: 0, duration: 0.9, overwrite: "auto", clipPath: "rect(0% 100% 100% 0% round 0em)" }, ">-=0.4");
    });
  }

  /* The new page is in place: tear down the old page's modules, then start
     Webflow and our modules on the new content. */
  function settleNext(data) {
    window.inachPageDestroy && window.inachPageDestroy();
    if (window.ScrollTrigger)
      ScrollTrigger.getAll().forEach(function (t) {
        t.kill();
      });
    syncHtmlAttrs(data.next.html);
    toTop();
    reinitWebflow();
    window.inachPageInit && window.inachPageInit(data.next.container);
    window.ScrollTrigger && ScrollTrigger.refresh();
    if (window.lenis) {
      window.lenis.resize();
      window.lenis.start();
    }
    if (isHistory(data)) {
      var y = scrollStore()[noHash(data.next.url.href)];
      if (y > 0) {
        window.lenis ? window.lenis.scrollTo(y, { immediate: true, force: true }) : window.scrollTo(0, y);
        window.ScrollTrigger && ScrollTrigger.update();
      }
    }
  }

  barba.init({
    preventRunning: true,
    timeout: 8000,
    prevent: function (o) {
      var el = o.el,
        href = o.href || "";
      if (!el) return false;
      if (el.closest("[data-barba-prevent]")) return true;
      if (el.classList.contains("lang_opt")) return true;
      if (/^(mailto|tel):/i.test(href)) return true;
      if (/\.(pdf|zip|docx?|xlsx?|pptx?|csv)(\?|#|$)/i.test(href)) return true;
      /* In-page anchors stay with Lenis. */
      try {
        var u = new URL(href, location.href);
        if (u.hash && u.pathname == location.pathname && u.search == location.search) return true;
      } catch (e) {}
      return false;
    },
    transitions: [
      {
        /* Side by side (after Osmo's "Side by Side Page Transition"): both
           pages are visible at once in 3D space. The current page is pushed
           back and slides off to the left while the new page slides in from
           the right and comes forward; both get rounded corners in motion.
           Barba adds the next container first (sync), the leave timeline
           drives everything, and enter simply waits for it. */
        name: "side-by-side",
        sync: true,
        leave: function (data) {
          saveScroll(data.current.url.href);
          window.inachCloseMenu && window.inachCloseMenu();
          document.querySelectorAll(".nav_dd.is-open").forEach(function (d) {
            d.classList.remove("is-open");
          });
          document.documentElement.classList.add("is-transitioning");
          window.lenis && window.lenis.stop();
          var done = runSideBySide(data.current.container, data.next.container);
          sideDone = done;
          return done;
        },
        enter: function () {
          return sideDone;
        },
        afterEnter: function (data) {
          settleNext(data);
        },
        after: function () {
          document.documentElement.classList.remove("is-transitioning");
          /* Move focus to the new content for keyboard and screen readers. */
          var m = document.querySelector(MAIN);
          if (m) {
            m.setAttribute("tabindex", "-1");
            m.focus({ preventScroll: true });
          }
        },
      },
    ],
  });
});
