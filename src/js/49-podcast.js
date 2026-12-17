/* Podcast "The Web We Deserve": a Spotify player on the project page
   (/projects/the-web-we-deserve), under the article text, so visitors can
   listen on the page or go on to Spotify. HANDOVER: replace with a Webflow
   Embed element in the project's rich text or a CMS embed field. */
function podcast(root) {
  var h1 = root.querySelector(".page_header h1, h1");
  if (!h1 || !/the web we deserve/i.test(h1.textContent)) return;
  var anchor = root.querySelector(".content_article .content_rich");
  if (!anchor || root.querySelector(".podcast_embed")) return;
  var wrap = document.createElement("div");
  wrap.className = "podcast_embed";
  wrap.innerHTML =
    '<iframe title="The Web We Deserve on Spotify" src="https://open.spotify.com/embed/show/033CGpQSHG0ndimXP98BSt?utm_source=generator" ' +
    'width="100%" height="152" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
  anchor.after(wrap);
}
inachEarly(podcast);
inachPage(podcast);
