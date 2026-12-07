(function () {
  var dq = matchMedia("(min-width: 992px)"),
    rm = matchMedia("(prefers-reduced-motion: reduce)");
  /* Variant switch: ?pillars=scroll|click for quick comparison, otherwise
     the Webflow component variant "Scroll" sets counter-reset: pillars-scroll
     on .pillars_stack (Webflow refuses custom properties in variant styles),
     or a data-pillars-mode="scroll" attribute anywhere above the stack. */
  function isScroll(st) {
    var q = location.search.match(/[?&]pillars=(scroll|click)/);
    if (q) return q[1] == "scroll";
    if (st.closest('[data-pillars-mode="scroll"]')) return true;
    return /pillars-scroll/.test(getComputedStyle(st).counterReset);
  }
  function init(root) {
    var cleanups = [];
    (root || document).querySelectorAll(".pillars_stack").forEach(function (st) {
      var maps = [].slice.call(st.querySelectorAll(".pillars_map"));
      function num(m) {
        var r = m.className.match(/is-0(\d)/);
        return r ? +r[1] : 0;
      }
      var cur = 1,
        hov = matchMedia("(hover: hover) and (pointer: fine)");
      function open(n) {
        var d = dq.matches;
        cur = n;
        maps.forEach(function (m) {
          var k = num(m),
            s = m.querySelector(".pillars_sheet"),
            v = m.querySelector(".pillars_toggle_v"),
            t = m.querySelector(".pillars_tab");
          if (!rm.matches) m.style.transition = "transform .6s cubic-bezier(.65,0,.35,1)";
          m.style.transform = d && k < n ? "translateY(30.5rem)" : "";
          if (s) {
            if (!rm.matches) s.style.transition = "transform .45s cubic-bezier(.22,1,.36,1) .2s";
            s.style.transform =
              k == n ? "translate(0,0) rotate(-2deg)" : "translate(0,7rem) rotate(0deg)";
          }
          if (v) v.style.transform = k == n || !d ? "scale(1,0)" : "scale(1,1)";
          if (t) t.setAttribute("aria-expanded", k == n || !d ? "true" : "false");
        });
      }
      maps.forEach(function (m) {
        var k = num(m),
          t = m.querySelector(".pillars_tab"),
          s = m.querySelector(".pillars_sheet"),
          v = m.querySelector(".pillars_toggle_v");
        if (!t) return;
        if (!rm.matches) {
          m.style.transition = "transform .6s cubic-bezier(.65,0,.35,1)";
          if (s) s.style.transition = "transform .45s cubic-bezier(.22,1,.36,1) .2s";
          if (v) v.style.transition = "transform .3s ease";
        }
        t.addEventListener("click", function () {
          go(k);
        });
        /* Hover: a closed folder rises a little out of the stack, like
           pulling a file out of the drawer. The open folder stays put. */
        var HOVER = "transform .35s cubic-bezier(.22,1,.36,1)";
        function base() {
          return k < cur ? "translateY(30.5rem)" : "";
        }
        m.addEventListener("pointerenter", function () {
          if (!dq.matches || !hov.matches || k == cur) return;
          if (!rm.matches) m.style.transition = HOVER;
          m.style.transform = (base() + " translateY(-.75rem)").trim();
        });
        m.addEventListener("pointerleave", function () {
          if (!dq.matches || k == cur) return;
          if (!rm.matches) m.style.transition = HOVER;
          m.style.transform = base();
        });
        t.addEventListener("keydown", function (e) {
          if (e.key == "Enter" || e.key == " ") {
            e.preventDefault();
            go(k);
          }
        });
      });
      open(1);
      function reset() {
        open(1);
      }
      dq.addEventListener("change", reset);
      cleanups.push(function () {
        dq.removeEventListener("change", reset);
      });

      /* Mobile: folders are sticky and pile up; a tab tap scrolls to the
         spot where that folder lies on top (its natural position). */
      function scrollToFolder(k) {
        var y = st.getBoundingClientRect().top + window.scrollY,
          gap = parseFloat(getComputedStyle(st).rowGap) || 0;
        maps.forEach(function (m) {
          if (num(m) < k) y += m.offsetHeight + gap;
        });
        var target = maps.filter(function (m) { return num(m) == k; })[0];
        y -= target ? parseFloat(getComputedStyle(target).top) || 0 : 0;
        window.lenis ? window.lenis.scrollTo(y, { duration: 1 }) : window.scrollTo({ top: y, behavior: "smooth" });
      }

      /* Mobile pile: once the next folder slides over a folder, fade that
         folder's content so no text peeks out beside the tabs above. */
      var byNum = {};
      maps.forEach(function (m) { byNum[num(m)] = m; });
      function covered() {
        if (dq.matches) return;
        maps.forEach(function (m) {
          var k = num(m), next = byNum[k + 1];
          var on = !!next && next.getBoundingClientRect().top < m.getBoundingClientRect().top + m.querySelector(".pillars_tab").offsetHeight * 2;
          m.classList.toggle("is-covered", on);
        });
      }
      window.addEventListener("scroll", covered, { passive: true });
      covered();
      cleanups.push(function () {
        window.removeEventListener("scroll", covered);
      });

      /* Scroll variant: the stack pins and the folders open one by one with
         vertical scroll. A tab click then scrolls to that folder's step. */
      var trig = null,
        cur = 1;
      function go(k) {
        if (!dq.matches) return scrollToFolder(k);
        if (!trig) return open(k);
        var y = trig.start + ((k - 1 + 0.5) / maps.length) * (trig.end - trig.start);
        window.lenis ? window.lenis.scrollTo(y, { duration: 1 }) : window.scrollTo({ top: y, behavior: "smooth" });
      }
      if (isScroll(st) && !rm.matches) {
        inachGsap(function () {
          if (!window.gsap || !window.ScrollTrigger) return;
          gsap.registerPlugin(ScrollTrigger);
          st.classList.add("is-scroll-mode");
          var mm = gsap.matchMedia();
          cleanups.push(function () {
            mm.revert();
          });
          mm.add("(min-width: 992px)", function () {
            trig = ScrollTrigger.create({
              trigger: st,
              pin: true,
              start: function () {
                return "top top+=" + Math.max(16, (innerHeight - st.offsetHeight) / 2);
              },
              end: function () {
                return "+=" + Math.round(innerHeight * 0.7 * (maps.length - 1));
              },
              invalidateOnRefresh: true,
              onUpdate: function (self) {
                var n = 1 + Math.min(maps.length - 1, Math.floor(self.progress * maps.length));
                if (n != cur) open((cur = n));
              },
            });
            return function () {
              trig = null;
              cur = 1;
              open(1);
            };
          });
        });
      }
    });
    return function () {
      cleanups.forEach(function (c) {
        c();
      });
    };
  }
  inachPage(init);
})();
