inachPage(function (root) {
  /* Every page H1 plays the wave on load by default (the homepage hero H1 has
     its own animation in 34-hero-title.js). Opt out with data-wave-off. */
  root.querySelectorAll("h1").forEach((h) => {
    if (h.closest(".hero") || h.hasAttribute("data-wave-off") || h.hasAttribute("data-gradient-wave-text")) return;
    h.setAttribute("data-gradient-wave-text", "");
    h.setAttribute("data-gradient-wave-load", "0.3");
    h.setAttribute("data-gradient-wave-color-wave", "#c2b8ed");
    h.setAttribute("data-gradient-wave-color-start", "rgba(23, 20, 18, 0.15)");
  });
  /* Balance: the scroll wave is kept for statement headings (7+ words). Short
     section titles stay still, and a heading with the VI highlight gets only
     the highlight: one effect per heading. */
  root.querySelectorAll("h2[data-gradient-wave-text]:not([data-gradient-wave-load])").forEach((h) => {
    if (h.closest("footer")) return;
    if (h.hasAttribute("data-highlight") || h.textContent.trim().split(/\s+/).length < 7) h.removeAttribute("data-gradient-wave-text");
  });
  if (!window.gsap || !window.ScrollTrigger || !window.SplitText) {
    root.querySelectorAll("[data-gradient-wave-load]").forEach((h) => h.classList.add("is-wave-ready"));
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText);
  const splits = [], offs = [];
  /* Dark mode: the default ink start colour flips to paper. */
  const dark = () => document.documentElement.classList.contains("is-dark");
  /* Headings on a light surface (paper collage, peach pillar) keep the ink
     start colour in dark mode too. */
  const LIGHT = ".crowd_content, .pillars_body.is-empowerment, [data-light-surface]";
  const startColor = (a, h) => (dark() && !(h && h.closest(LIGHT)) && /23,\s*20,\s*18/.test(a) ? a.replace(/23,\s*20,\s*18/, "245, 242, 236") : a);
  function initGradientWaveText() {
    root.querySelectorAll("[data-gradient-wave-text]").forEach((h) => {
      const sS = h.getAttribute("data-gradient-wave-scroll-start") || "top 90%";
      /* Default end: the wave is done once the heading's top reaches 45% of the
         viewport, or its bottom reaches 85% (tall headings), whichever comes
         first, and never past the end of the page. With "center 40%" tall
         headings stayed half faded while fully in view. */
      const sE = h.getAttribute("data-gradient-wave-scroll-end") || (() => {
        const r = h.getBoundingClientRect(), y = window.scrollY + r.top, vh = window.innerHeight;
        const start = y - vh * 0.9;
        const end = Math.min(y - vh * 0.45, y + r.height - vh * 0.85, ScrollTrigger.maxScroll(window) - 2);
        return Math.max(end, start + 40);
      });
      const cA = h.getAttribute("data-gradient-wave-color-start") || "rgba(255,255,255,0.2)";
      let cS = startColor(cA, h);
      /* Wave colour follows the palette: old orange/peach attributes in
         Webflow map to lilac (on dark panels: light lilac). */
      const WAVE = { "#fd622e": "#c2b8ed", "#f4481e": "#c2b8ed", "#f84131": "#c2b8ed", "#f2c29f": "#e3ddf7", "#e9b48d": "#e3ddf7", "#b4a1ff": "#c2b8ed", "#dcd3ff": "#e3ddf7" };
      const cWa = (h.getAttribute("data-gradient-wave-color-wave") || "#F84131").toLowerCase();
      const cW = WAVE[cWa] || cWa;
      const wD = parseFloat(h.getAttribute("data-gradient-wave-duration")) || 0.4;
      const sV = parseFloat(h.getAttribute("data-gradient-wave-scrub")) || 0.1;
      /* Played chars end without an inline colour so they inherit the
         heading's colour and follow a theme switch by themselves. */
      const ink = () => getComputedStyle(h).color;
      const played = (c) =>
        gsap
          .timeline()
          .to(c, { color: cW, duration: wD * 0.3, ease: "power2.out" })
          .to(c, { color: ink(), duration: wD * 0.7, ease: "power2.in" })
          .set(c, { clearProps: "color" });
      const sp = new SplitText(h, {
        type: "words,chars",
        autoSplit: true,
        onSplit(self) {
          const chars = self.chars;
          const aC = new Set();
          const pr = { value: 0 };
          let rdy = false;
          /* Theme switch: played chars inherit (no inline colour); chars
             still waiting move to the new start colour. */
          const onTheme = () => {
            cS = startColor(cA, h);
            chars.forEach((c) => {
              gsap.killTweensOf(c);
              if (aC.has(c)) gsap.set(c, { clearProps: "color" });
              else gsap.to(c, { color: cS, duration: 0.45, ease: "power1.out" });
            });
          };
          document.addEventListener("inach:theme", onTheme);
          offs.push(() => document.removeEventListener("inach:theme", onTheme));
          const sync = (p) => {
            const n = Math.round((p == null ? pr.value : p) * chars.length);
            /* One-way: chars that have played stay inked. A refresh can move
               the trigger's end (layout shifts, late images), which used to
               run the wave in reverse on the last lines. */
            chars.forEach((c, i) => {
              if (aC.has(c)) return;
              gsap.killTweensOf(c);
              if (i < n) {
                aC.add(c);
                gsap.set(c, { clearProps: "color" });
              } else gsap.set(c, { color: cS });
            });
          };
          const wave = () => {
            const n = Math.round(pr.value * chars.length);
            chars.forEach((c, i) => {
              if (i < n && !aC.has(c)) {
                aC.add(c);
                gsap.killTweensOf(c);
                played(c);
              }
            });
          };
          /* data-gradient-wave-load: play once on page load instead of on scroll
             (for headings that are already in view, like a page H1). */
          if (h.hasAttribute("data-gradient-wave-load")) {
            return gsap.context(() => {
              gsap.set(chars, { color: cS });
              h.classList.add("is-wave-ready");
              gsap.to(pr, {
                value: 1,
                ease: "none",
                delay: parseFloat(h.getAttribute("data-gradient-wave-load")) || 0.3,
                duration: Math.min(Math.max(chars.length * 0.028, 0.9), 2),
                onUpdate: wave,
              });
            }, h);
          }
          const ctx = gsap.context(() => {
            gsap.set(chars, { color: cS });
            gsap.to(pr, {
              value: 1,
              ease: "none",
              scrollTrigger: {
                trigger: h,
                start: sS,
                end: sE,
                scrub: sV,
                /* After a refresh or re-split, colours follow the scroll
                   position at once (no wave), so a finished heading never
                   falls back to the start colour. */
                onRefresh: (st) => {
                  rdy = false;
                  sync(st.progress);
                  requestAnimationFrame(() => {
                    rdy = true;
                  });
                },
              },
              onUpdate: () => {
                if (!rdy) return sync();
                const n = Math.round(pr.value * chars.length);
                chars.forEach((c, i) => {
                  const on = i < n;
                  if (on && !aC.has(c)) {
                    aC.add(c);
                    gsap.killTweensOf(c);
                    played(c);
                  }
                });
              },
            });
          }, h);
          return ctx;
        },
      });
      splits.push(sp);
    });
  }
  initGradientWaveText();
  return () => {
    offs.forEach((f) => f());
    splits.forEach((sp) => sp.revert());
  };
});
