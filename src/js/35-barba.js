/* Page transitions with Barba. Only <main class="main-wrapper"> is swapped;
   nav and footer (with the newsletter form) stay in place. The content fades
   out and lifts a little, the new page fades in from just below.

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
        name: "fade",
        leave: function (data) {
          window.inachCloseMenu && window.inachCloseMenu();
          document.querySelectorAll(".nav_dd.is-open").forEach(function (d) {
            d.classList.remove("is-open");
          });
          document.documentElement.classList.add("is-transitioning");
          return gsap.to(data.current.container, {
            autoAlpha: 0,
            y: -10,
            duration: reduce ? 0 : 0.35,
            ease: "power2.in",
          });
        },
        beforeEnter: function (data) {
          /* Tear down the old page: our modules, then any leftover triggers. */
          window.inachPageDestroy && window.inachPageDestroy();
          if (window.ScrollTrigger)
            ScrollTrigger.getAll().forEach(function (t) {
              t.kill();
            });
          syncHtmlAttrs(data.next.html);
          gsap.set(data.next.container, { autoAlpha: 0, y: reduce ? 0 : 14 });
          toTop();
        },
        enter: function (data) {
          reinitWebflow();
          window.inachPageInit && window.inachPageInit(data.next.container);
          window.ScrollTrigger && ScrollTrigger.refresh();
          window.lenis && window.lenis.resize();
          return gsap.to(data.next.container, {
            autoAlpha: 1,
            y: 0,
            duration: reduce ? 0 : 0.55,
            ease: "power2.out",
            clearProps: "opacity,visibility,transform",
          });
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
