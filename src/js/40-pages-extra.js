/* Projects: "Current" / "Previous" tabs. Cards carry data-status (bound to
   the CMS Status option: Ongoing / Completed), so INACH moves a project to
   Previous by changing its status in the CMS. */
inachPage(function (root) {
  var tabs = root.querySelectorAll(".proj_tab[data-proj-tab]");
  var slot = root.querySelector(".content_projects_slot");
  if (!tabs.length || !slot) return;
  var items = [].slice.call(slot.querySelectorAll(".w-dyn-item"));
  var empty = document.createElement("p");
  empty.className = "proj_empty";
  empty.hidden = true;
  slot.appendChild(empty);
  function status(it) {
    var a = it.querySelector("[data-status]");
    return a ? (a.getAttribute("data-status") || "").trim() : "";
  }
  function show(val) {
    var n = 0;
    items.forEach(function (it) {
      var on = status(it) == val;
      it.classList.toggle("is-hidden", !on);
      if (on) n++;
    });
    tabs.forEach(function (t) {
      t.setAttribute("aria-selected", t.getAttribute("data-proj-tab") == val ? "true" : "false");
    });
    empty.hidden = n > 0;
    empty.textContent = val == "Ongoing" ? "No current projects right now." : "No previous projects yet.";
  }
  tabs.forEach(function (t) {
    var v = t.getAttribute("data-proj-tab"),
      c = items.filter(function (it) {
        return status(it) == v;
      }).length;
    var s = document.createElement("span");
    s.className = "proj_count";
    s.textContent = c;
    t.appendChild(s);
    t.addEventListener("click", function () {
      show(v);
    });
  });
  show("Ongoing");
});

/* News & publications: the newest item is featured (wide, lilac), and chips
   filter the list by type. Chips are built from the types that are present,
   so new tags in the CMS show up without code changes. */
function newsPrep(root) {
  var list = root.querySelector("[data-news-list]");
  if (!list) return null;
  var items = [].slice.call(list.querySelectorAll(".w-dyn-item"));
  if (!items.length) return null;
  if (!list.dataset.prepped) items[0].classList.add("is-featured");
  list.dataset.prepped = "1";
  /* Each card gets a primary-button version of "Read more" (spans, since the
     card itself is the link); CSS shows it only on the featured card. */
  var ARROW = '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 14 14" height="14" width="14"><path stroke-linecap="square" stroke-width="1.8" stroke="currentColor" d="M2 12L11.3 2.7M12 9.5V2H4.5"></path></svg>';
  items.forEach(function (it) {
    var link = it.querySelector(".text-link");
    if (!link || it.querySelector(".news_cta")) return;
    var b = document.createElement("span");
    b.className = "button news_cta";
    b.innerHTML = '<span class="btn_label"><span class="btn_text">' + link.textContent.trim() + '</span></span>' +
      '<span class="button_icon"><span class="btn_icon_mask"><span class="btn_icon_list"><span>' + ARROW + "</span><span>" + ARROW + "</span></span></span></span>";
    link.parentNode.insertBefore(b, link.nextSibling);
  });
  return { list: list, items: items };
}
inachEarly(newsPrep);
inachPage(function (root) {
  var r = newsPrep(root);
  if (!r) return;
  var list = r.list, items = r.items;
  if (list.previousElementSibling && list.previousElementSibling.classList.contains("news_filter")) return;
  function type(it) {
    var l = it.querySelector(".content_card_meta .label");
    return l ? l.textContent.trim() : "";
  }
  var types = [];
  items.forEach(function (it) {
    var t = type(it);
    if (t && types.indexOf(t) < 0) types.push(t);
  });
  if (types.length < 2) return;
  var bar = document.createElement("div");
  bar.className = "news_filter";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Filter by type");
  ["All"].concat(types).forEach(function (t, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "news_chip";
    b.textContent = t;
    b.setAttribute("aria-pressed", i ? "false" : "true");
    b.addEventListener("click", function () {
      bar.querySelectorAll(".news_chip").forEach(function (x) {
        x.setAttribute("aria-pressed", x === b ? "true" : "false");
      });
      items.forEach(function (it, j) {
        it.classList.toggle("is-hidden", i > 0 && type(it) != t);
        it.classList.toggle("is-featured", i == 0 && j == 0);
      });
    });
    bar.appendChild(b);
  });
  list.parentNode.insertBefore(bar, list);
});

/* Where the VI highlight goes: at most one per page, on a section heading
   (never on hero titles or the footer, which have their own animations).
   HANDOVER: move these into Webflow as data-highlight attributes. */
var INACH_HIGHLIGHTS = {
  "/": ["Everything starts with collaboration.", "collaboration"],
  "/network": ["Three parts, one network.", "one network"],
  "/get-involved": ["Seen hate online? Report it.", "Report it"],
  "/donate": ["Why our work matters.", "matters"],
  "/hub": ["A bot score is a signal, not a verdict", "not a verdict"],
  "/monitor-and-innovate": ["Tracking bots and hate in the Netherlands.", "bots and hate"],
};
inachPage(function (root) {
  var path = location.pathname.replace(/\/$/, "") || "/";
  var hl = INACH_HIGHLIGHTS[path];
  if (!hl) return;
  root.querySelectorAll("h2").forEach(function (h) {
    if (!h.hasAttribute("data-highlight") && h.textContent.replace(/\s+/g, " ").trim() == hl[0]) h.setAttribute("data-highlight", hl[1]);
  });
});

/* Highlight from the visual identity: a lilac marker that draws in behind
   the words named in data-highlight, once the heading scrolls into view. */
inachPage(function (root) {
  var els = root.querySelectorAll("[data-highlight]");
  if (!els.length) return;
  var marks = [];
  els.forEach(function (el) {
    var word = el.getAttribute("data-highlight");
    if (!word || el.querySelector("mark.hl")) return;
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
      n;
    while ((n = walker.nextNode())) {
      var i = n.nodeValue.indexOf(word);
      if (i < 0) continue;
      var after = n.splitText(i);
      after.splitText(word.length);
      var m = document.createElement("mark");
      m.className = "hl";
      after.parentNode.replaceChild(m, after);
      m.appendChild(after);
      marks.push(m);
      break;
    }
  });
  if (!marks.length) return;
  if (!("IntersectionObserver" in window)) {
    marks.forEach(function (m) {
      m.classList.add("is-on");
    });
    return;
  }
  var io = new IntersectionObserver(
    function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-on");
          io.unobserve(e.target);
        }
      });
    },
    { rootMargin: "0px 0px -20% 0px" },
  );
  marks.forEach(function (m) {
    io.observe(m);
  });
  return function () {
    io.disconnect();
  };
});

/* Homepage "Latest": CMS news list as a horizontal carousel. Arrow buttons
   page by one card; they hide when everything already fits. */
inachPage(function (root) {
  var sec = root.querySelector("[data-latest-carousel]");
  if (!sec) return;
  var track = sec.querySelector(".w-dyn-items"),
    nav = sec.querySelector(".latest_nav");
  if (!track || !nav) return;
  var svg = '<svg viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2 12L11.3 2.7M12 9.5V2H4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>';
  var target = null,
    tReset;
  var wrap = document.createElement("div");
  wrap.className = "latest_arrows";
  function btn(cls, label, dir) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "latest_arrow " + cls;
    b.setAttribute("aria-label", label);
    b.innerHTML = svg;
    b.addEventListener("click", function () {
      var card = track.querySelector(".w-dyn-item");
      var step = card ? card.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0) : track.clientWidth;
      var max = track.scrollWidth - track.clientWidth;
      var base = target != null ? target : Math.round(track.scrollLeft / step) * step;
      target = Math.max(0, Math.min(max, base + dir * step));
      track.scrollTo({ left: target, behavior: "smooth" });
      clearTimeout(tReset);
      tReset = setTimeout(function () {
        target = null;
      }, 700);
    });
    wrap.appendChild(b);
    return b;
  }
  var prev = btn("is-prev", "Previous", -1),
    next = btn("is-next", "Next", 1);
  nav.insertBefore(wrap, nav.firstChild);
  /* The track spans the full viewport; padding puts the first card on the
     heading column, and scroll-padding snaps cards back to that line. */
  var slot = sec.querySelector(".latest_slot") || track.parentNode;
  function bleed() {
    var r = slot.getBoundingClientRect(),
      vw = document.documentElement.clientWidth;
    track.style.setProperty("--bl", Math.max(0, r.left) + "px");
    track.style.setProperty("--br", Math.max(0, vw - r.right) + "px");
    track.classList.add("is-bleed");
  }
  function update() {
    var max = track.scrollWidth - track.clientWidth;
    wrap.hidden = max <= 2;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= max - 2;
  }
  track.addEventListener("scroll", update, { passive: true });
  function onResize() {
    bleed();
    update();
  }
  window.addEventListener("resize", onResize);
  onResize();
  setTimeout(onResize, 600);
  return function () {
    window.removeEventListener("resize", onResize);
  };
});
