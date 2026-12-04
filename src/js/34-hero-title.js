/* Hero h1: words rise out of their line one by one with a slight paper-like tilt,
   then the closing full stop lands last in accent orange and settles into ink. */
inachGsap(function () {
  var h = document.querySelector(".hero h1");
  if (!h || !window.SplitText || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  gsap.set(h, { autoAlpha: 0 });

  function play() {
    var split = new SplitText(h, { type: "lines,words", mask: "lines", linesClass: "ht-line" });
    var words = split.words;
    var last = words[words.length - 1];
    var dot = null;

    // Wrap a trailing full stop so it can get its own moment.
    var t = last.lastChild;
    if (t && t.nodeType === 3 && /\.$/.test(t.data)) {
      t.data = t.data.slice(0, -1);
      dot = document.createElement("span");
      dot.className = "ht-dot";
      dot.textContent = ".";
      last.appendChild(dot);
    }

    var tl = gsap.timeline({
      delay: 0.15,
      onComplete: function () {
        split.revert();
      },
    });
    tl.set(h, { autoAlpha: 1 })
      .from(words, {
        yPercent: 115,
        rotation: function (i) {
          return i % 2 ? 4 : -3;
        },
        transformOrigin: "0% 100%",
        duration: 1.15,
        ease: "expo.out",
        stagger: 0.075,
      });
    if (dot) {
      tl.from(dot, { scale: 0, transformOrigin: "50% 80%", duration: 0.5, ease: "back.out(3)" }, "-=0.55")
        .from(dot, { color: "#fd622e", duration: 0.9, ease: "power1.inOut" }, "+=0.15");
    }
  }

  document.readyState === "complete" ? play() : window.addEventListener("load", play);
});
