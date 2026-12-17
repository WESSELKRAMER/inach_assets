/* Support block cards: give the white CTA the same roll/arrow-swap hover as
   .button, but trigger it from hovering the whole card. */
!(function () {
  function prep(root) {
    root.querySelectorAll(".sup2_cta").forEach(function (cta) {
      if (cta.dataset.btn) return;
      cta.dataset.btn = "1";
      var label = cta.querySelector(".sup2_cta_text");
      if (label) label.innerHTML = '<span class="btn_text" data-button-anim-target>' + label.innerHTML + "</span>";
      var icon = cta.querySelector(".sup2_icon"),
        arrow = icon && icon.querySelector(".sup_arrow");
      if (!arrow) return;
      var bg = document.createElement("span"),
        mask = document.createElement("span"),
        list = document.createElement("span"),
        a = document.createElement("span"),
        b = document.createElement("span");
      bg.className = "btn_icon_bg";
      bg.setAttribute("data-button-anim-target", "");
      mask.className = "btn_icon_mask";
      list.className = "btn_icon_list";
      list.setAttribute("data-button-anim-target", "");
      a.appendChild(arrow);
      b.appendChild(arrow.cloneNode(true));
      list.appendChild(a);
      list.appendChild(b);
      mask.appendChild(list);
      icon.appendChild(bg);
      icon.appendChild(mask);
    });
  }
  inachEarly(prep);
  inachPage(prep);
})();
