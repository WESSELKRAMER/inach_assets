/* Endless CSS animations (spinning rings, pulses, stripes, typewriter caret)
   pause while their block is out of view. Safari repaints animated SVG on the
   CPU every frame, even off screen. */
inachPage(function (root) {
  if (!("IntersectionObserver" in window)) return;
  const els = (root || document).querySelectorAll(".viz, .content_band, [data-typewriter-marker], [data-orbit]");
  if (!els.length) return;
  const io = new IntersectionObserver((en) => {
    en.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting));
  }, { rootMargin: "100px 0px" });
  els.forEach((el) => io.observe(el));
  return () => io.disconnect();
});
