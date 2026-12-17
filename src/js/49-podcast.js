/* Podcast "The Web We Deserve": a Spotify player under the campaign cards
   (Advocate & Raise Awareness), so visitors can listen on the page or go on
   to Spotify. HANDOVER: replace with a Webflow Embed element. */
inachPage(function (root) {
  root.querySelectorAll(".content_card").forEach(function (card) {
    var h = card.querySelector("h3");
    if (!h || !/the web we deserve/i.test(h.textContent)) return;
    var cards = card.closest(".content_cards");
    if (!cards || cards.parentNode.querySelector(".podcast_embed")) return;
    var wrap = document.createElement("div");
    wrap.className = "podcast_embed";
    wrap.innerHTML =
      '<iframe title="The Web We Deserve on Spotify" src="https://open.spotify.com/embed/show/033CGpQSHG0ndimXP98BSt?utm_source=generator" ' +
      'width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
    cards.after(wrap);
  });
});
