/* Hero h1: words rise out of their line one by one with a slight paper-like tilt.
   Letters run the same colour wave as the section headings (faint → accent orange → ink),
   and the closing full stop lands last with a small stamp, settling from orange into ink. */
inachPage(function (root) {
  var h = root.querySelector(".hero h1");
  if (!h || !window.SplitText || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var ACCENT = "#f4481e";
  var FAINT = document.documentElement.classList.contains("is-dark") ? "rgba(250,245,231,0.15)" : "rgba(23,20,18,0.15)";

  gsap.set(h, { autoAlpha: 0 });

  function play() {
    var ink = getComputedStyle(h).color;
    var split = new SplitText(h, { type: "lines,words,chars", mask: "lines", linesClass: "ht-line" });
    var chars = split.chars.slice();
    var dot = chars[chars.length - 1];
    if (dot && dot.textContent === ".") {
      chars.pop();
      dot.classList.add("ht-dot");
    } else {
      dot = null;
    }

    var tl = gsap.timeline({
      delay: 0.15,
      onComplete: function () {
        split.revert();
      },
    });
    tl.set(h, { autoAlpha: 1 })
      .from(split.words, {
        yPercent: 115,
        rotation: function (i) {
          return i % 2 ? 4 : -3;
        },
        transformOrigin: "0% 100%",
        duration: 1.15,
        ease: "expo.out",
        stagger: 0.075,
      })
      .fromTo(
        chars,
        { color: FAINT },
        {
          keyframes: [
            { color: ACCENT, duration: 0.22, ease: "power2.out" },
            { color: ink, duration: 0.5, ease: "power2.in" },
          ],
          stagger: 0.028,
        },
        0.05
      );
    if (dot) {
      tl.set(dot, { color: ACCENT }, 0)
        .from(dot, { scale: 0, transformOrigin: "50% 80%", duration: 0.5, ease: "back.out(3)" }, 0.75)
        .to(dot, { color: ink, duration: 0.9, ease: "power1.inOut" }, "+=0.15");
    }
  }

  /* Wait for the homepage loader (if any) and for fonts/images. */
  var dead = false;
  function start() {
    if (dead) return;
    document.readyState === "complete" ? play() : window.addEventListener("load", play, { once: true });
  }
  window.inachLoaderDone.then(start);
  return function () {
    dead = true;
    window.removeEventListener("load", play);
  };
});
