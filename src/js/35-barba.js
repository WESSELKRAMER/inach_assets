/* Page transitions with Barba. Only <main class="main-wrapper"> is swapped;
   nav and footer (with the newsletter form) stay in place. Transition:
   overlapping parallax (new page slides up over the old one).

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

  /* ---- Overlapping parallax transition ----
     (after Osmo's "Overlapping Parallax Page Transition"): the new page
     slides up from the bottom over the current one, which drifts up 25vh
     more slowly while a dark overlay fades in over it. */
  var EASE = "power3.inOut";
  if (window.CustomEase) {
    gsap.registerPlugin(CustomEase);
    CustomEase.create("parallax", "0.7, 0.05, 0.13, 1");
    EASE = "parallax";
  }
  var transitionWrap = document.createElement("div");
  transitionWrap.className = "transition";
  transitionWrap.setAttribute("data-transition-wrap", "");
  transitionWrap.setAttribute("aria-hidden", "true");
  transitionWrap.innerHTML = '<div data-transition-dark class="transition__dark"></div>';
  document.body.appendChild(transitionWrap);
  var transitionDark = transitionWrap.querySelector("[data-transition-dark]");

  function runPageLeaveAnimation(current) {
    var tl = gsap.timeline({
      onComplete: function () {
        current.remove();
      },
    });
    if (reduce) return tl.set(current, { autoAlpha: 0 });
    tl.set(transitionWrap, { zIndex: 2 });
    tl.fromTo(transitionDark, { autoAlpha: 0 }, { autoAlpha: 0.8, duration: 1.2, ease: EASE }, 0);
    tl.fromTo(current, { y: "0vh" }, { y: "-25vh", duration: 1.2, ease: EASE }, 0);
    tl.set(transitionDark, { autoAlpha: 0 });
    return tl;
  }

  function runPageEnterAnimation(next) {
    return new Promise(function (resolve) {
      var tl = gsap.timeline({ onComplete: resolve });
      if (reduce) {
        tl.set(next, { autoAlpha: 1 });
        return;
      }
      tl.set(next, { zIndex: 3 });
      tl.fromTo(next, { y: "100vh" }, { y: "0vh", duration: 1.2, clearProps: "all", ease: EASE }, 0);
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
    /* ScrollTrigger caches the scroll position and restores it after a
       refresh: that cached value still belongs to the old (longer) page and
       would throw the new page down to its bottom. Forget it and re-pin top. */
    if (window.ScrollTrigger) {
      ScrollTrigger.clearScrollMemory && ScrollTrigger.clearScrollMemory("manual");
      ScrollTrigger.update();
      ScrollTrigger.refresh();
      toTop();
      ScrollTrigger.update();
    }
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
        name: "parallax",
        sync: true,
        leave: function (data) {
          saveScroll(data.current.url.href);
          window.inachCloseMenu && window.inachCloseMenu();
          document.querySelectorAll(".nav_dd.is-open").forEach(function (d) {
            d.classList.remove("is-open");
          });
          document.documentElement.classList.add("is-transitioning");
          return runPageLeaveAnimation(data.current.container);
        },
        beforeEnter: function (data) {
          /* New page waits fixed on top, just below the viewport. */
          gsap.set(data.next.container, {
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            y: reduce ? 0 : "100vh",
          });
          window.inachTypewriterPrep && window.inachTypewriterPrep(data.next.container);
          window.inachPagePrep && window.inachPagePrep(data.next.container, data.next.url && data.next.url.path);
          window.lenis && window.lenis.stop();
        },
        enter: function (data) {
          return runPageEnterAnimation(data.next.container);
        },
        afterEnter: function (data) {
          gsap.set(data.next.container, { clearProps: "position,top,left,right,zIndex,transform,opacity,visibility" });
          settleNext(data);
        },
        after: function () {
          /* The nav logo eases back to its normal colour (CSS transition). */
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
