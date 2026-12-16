/* Site search. Webflow's own search needs a search page made in the Designer,
   so this is a small client-side search instead: a search button in the nav
   (and "/" or Cmd/Ctrl+K) opens a dialog. The index holds the main pages
   (listed below) plus the CMS items, read live from the overview pages the
   first time the dialog opens: news, projects, tools, Hub reports and the
   members from the network map data. New CMS items show up by themselves. */
!(function () {
  var PAGES = [
    ["Home", "/", "International Network Against Cyber Hate"],
    ["About INACH", "/about", "Who we are, our story, pillars, team and board"],
    ["Our network", "/network", "Member organisations on four continents, map, become a member"],
    ["Empower & Support", "/empower-and-support", "Legal support, mental health, member empowerment, guides, templates, checklists"],
    ["Monitor & Innovate", "/monitor-and-innovate", "Research, data, technology, monitoring exercises, platforms, DSA"],
    ["Advocate & Raise Awareness", "/advocate-and-raise-awareness", "Policy, campaigns, counter speech, training, events"],
    ["Projects", "/all-projects", "Projects with members and partners across Europe"],
    ["News & publications", "/news-and-publications", "Reports, statements, events, webinars and news"],
    ["Cyber Hate Neutralisation Hub", "/hub", "Monitoring online hate in the Netherlands, monthly updates, quarterly reports, Textgain"],
    ["Hub FAQ: bots and bot networks", "/hub-faq", "Questions and answers about bots"],
    ["Get involved", "/get-involved", "Report hate, become a member, volunteer, lend a hand, support our work"],
    ["Donate", "/donate", "Give a gift, donation, tax deductible, individual supporter"],
    ["Donors and sponsors", "/funding", "Funding, independence, EU, partners"],
    ["Contact", "/contact", "Secretariat Amsterdam, email, address, press"],
    ["Privacy policy", "/privacy", "Personal data, cookies"],
    ["Site notice", "/site-notice", "Publisher, copyright"],
  ];
  var GROUPS = { page: "Pages", news: "News & publications", project: "Projects", hub: "Hub", tool: "Tools", member: "Members" };
  var SOURCES = [
    { url: "/news-and-publications", sel: "a.content_card[data-cms-slug]", kind: "news" },
    { url: "/all-projects", sel: "a.content_card[data-cms-slug]", kind: "project" },
    { url: "/empower-and-support", sel: "a.tools_row[data-cms-slug]", kind: "tool" },
    { url: "/hub", sel: "a[data-hub-slug]", kind: "hub" },
  ];
  var ICON =
    '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M13 13l4.5 4.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="square"/></svg>';

  var index = PAGES.map(function (p) {
    return { kind: "page", title: p[0], url: p[1], text: p[2] };
  });
  var loading = null;

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  }
  function txt(el, sel) {
    var e = el && el.querySelector(sel);
    return e ? e.textContent.trim() : "";
  }
  function loadAll() {
    if (loading) return loading;
    var jobs = SOURCES.map(function (s) {
      return fetch(s.url)
        .then(function (r) { return r.text(); })
        .then(function (h) {
          var doc = new DOMParser().parseFromString(h, "text/html");
          var seen = {};
          [].forEach.call(doc.querySelectorAll(s.sel), function (a) {
            var slug = a.getAttribute("data-cms-slug") || a.getAttribute("data-hub-slug");
            if (!slug || seen[slug]) return;
            seen[slug] = 1;
            var card = s.kind === "hub" ? a.closest("[role=listitem], .hub_feature, .hub_row, .hub_card") || a.parentNode : a;
            var title = txt(card, "h3, h2") || a.textContent.trim();
            var type = txt(card, ".label");
            var sum = txt(card, "p.text-m, .hub_feature_summary, p:not(.label):not(.hub_date)");
            var url = s.kind === "hub" ? "/reports/" + slug : a.getAttribute("data-cms-base") + slug;
            index.push({ kind: s.kind, title: title, url: url, type: type, text: type + " " + sum });
          });
        })
        .catch(function () {});
    });
    if (window.inachWorldData)
      jobs.push(
        window.inachWorldData().then(function (d) {
          d.pins.forEach(function (p) {
            p.o.forEach(function (o) {
              index.push({ kind: "member", title: o[0], url: o[1], type: p.n, text: p.n, ext: true });
            });
          });
        }, function () {}),
      );
    return (loading = Promise.all(jobs));
  }

  function search(q) {
    var terms = norm(q).split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    var out = [];
    index.forEach(function (it) {
      var t = norm(it.title), b = norm(it.text), score = 0;
      for (var i = 0; i < terms.length; i++) {
        var w = terms[i], ti = t.indexOf(w);
        if (ti === 0) score += 6;
        else if (ti > 0) score += /\W/.test(t.charAt(ti - 1)) ? 4 : 2;
        else if (b.indexOf(w) >= 0) score += 1;
        else return;
      }
      if (it.kind === "page") score += 0.5;
      out.push({ it: it, s: score });
    });
    return out.sort(function (a, b) { return b.s - a.s; }).slice(0, 24).map(function (r) { return r.it; });
  }

  /* Dialog */
  var dlg, input, list, status, active = -1, items = [], lastFocus = null;
  function build() {
    dlg = document.createElement("div");
    dlg.className = "search";
    dlg.hidden = true;
    dlg.innerHTML =
      '<div class="search_backdrop" data-close></div>' +
      '<div class="search_panel" role="dialog" aria-modal="true" aria-label="Search the site">' +
      '<div class="search_field">' + ICON +
      '<input class="search_input" type="search" placeholder="Search INACH" autocomplete="off" spellcheck="false" ' +
      'role="combobox" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list">' +
      '<button type="button" class="search_close" data-close aria-label="Close search"><kbd>Esc</kbd></button></div>' +
      '<p class="search_status" aria-live="polite"></p>' +
      '<div class="search_results" id="search-results" role="listbox"></div></div>';
    document.body.appendChild(dlg);
    input = dlg.querySelector(".search_input");
    list = dlg.querySelector(".search_results");
    status = dlg.querySelector(".search_status");
    dlg.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) close();
      else if (e.target.closest(".search_hit")) close(true);
    });
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!items.length) return;
        move(e.key === "ArrowDown" ? 1 : -1);
      } else if (e.key === "Enter" && items[active]) {
        e.preventDefault();
        items[active].click();
      }
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "Tab") {
        var f = [].slice.call(dlg.querySelectorAll("input, button, a"));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  function move(d) {
    if (items[active]) items[active].classList.remove("is-active");
    active = (active + d + items.length) % items.length;
    items[active].classList.add("is-active");
    items[active].scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", items[active].id);
  }
  function esc(s) {
    return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function mark(s, q) {
    var h = esc(s);
    norm(q).split(/\s+/).filter(function (w) { return w.length > 1; }).forEach(function (w) {
      h = h.replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "i"), "<mark>$1</mark>");
    });
    return h;
  }
  function render() {
    var q = input.value.trim();
    list.textContent = "";
    items = [];
    active = -1;
    input.removeAttribute("aria-activedescendant");
    if (!q) {
      status.textContent = "";
      var sug = ["Hub", "Report", "Members", "Donate", "Training"];
      list.innerHTML = '<div class="search_suggest"><span class="label">Try</span>' +
        sug.map(function (s) { return '<button type="button" class="search_chip">' + s + "</button>"; }).join("") + "</div>";
      [].forEach.call(list.querySelectorAll(".search_chip"), function (b) {
        b.addEventListener("click", function () { input.value = b.textContent; render(); input.focus(); });
      });
      return;
    }
    var res = search(q);
    status.textContent = res.length ? res.length + " result" + (res.length > 1 ? "s" : "") : "No results for “" + q + "”";
    var groups = {};
    res.forEach(function (it) { (groups[it.kind] = groups[it.kind] || []).push(it); });
    Object.keys(GROUPS).forEach(function (k) {
      if (!groups[k]) return;
      var g = document.createElement("div");
      g.className = "search_group";
      g.innerHTML = '<p class="label search_group_label">' + GROUPS[k] + "</p>";
      groups[k].slice(0, 6).forEach(function (it) {
        var a = document.createElement("a");
        a.className = "search_hit";
        a.href = it.url;
        a.id = "sr-" + items.length;
        a.setAttribute("role", "option");
        if (it.ext) { a.target = "_blank"; a.rel = "noopener"; }
        a.innerHTML = '<span class="search_hit_title">' + mark(it.title, q) + "</span>" +
          (it.type && it.kind !== "page" ? '<span class="search_hit_meta">' + esc(it.type) + "</span>" : "");
        a.addEventListener("mouseenter", function () {
          if (items[active]) items[active].classList.remove("is-active");
          active = items.indexOf(a);
          a.classList.add("is-active");
        });
        g.appendChild(a);
        items.push(a);
      });
      list.appendChild(g);
    });
    if (items.length) move(1);
  }
  function open() {
    if (!dlg) build();
    if (!dlg.hidden) return;
    lastFocus = document.activeElement;
    dlg.hidden = false;
    document.documentElement.classList.add("is-search-open");
    if (window.lenis && window.lenis.stop) window.lenis.stop();
    requestAnimationFrame(function () { dlg.classList.add("is-open"); input.focus(); input.select(); });
    render();
    loadAll().then(function () { if (!dlg.hidden && input.value.trim()) render(); });
  }
  function close(navigating) {
    if (!dlg || dlg.hidden) return;
    dlg.classList.remove("is-open");
    dlg.hidden = true;
    document.documentElement.classList.remove("is-search-open");
    if (window.lenis && window.lenis.start) window.lenis.start();
    if (!navigating && lastFocus && lastFocus.focus) lastFocus.focus();
  }
  window.inachSearch = { open: open, close: close };

  document.addEventListener("keydown", function (e) {
    var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
    else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); open(); }
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-search-open]")) { e.preventDefault(); open(); }
  });

  /* Nav button: its own round icon next to the Donate CTA (outside the
     nav links), so on mobile it sits in the top bar next to the menu toggle. */
  inachPage(function () {
    var inner = document.querySelector(".nav_inner");
    if (!inner || inner.querySelector(".nav_search")) return;
    var cta = inner.querySelector(":scope > a.button");
    var wrap = document.createElement("div");
    wrap.className = "nav_actions";
    var b = document.createElement("button");
    b.type = "button";
    b.className = "nav_search";
    b.setAttribute("data-search-open", "");
    b.setAttribute("aria-label", "Search");
    b.setAttribute("title", "Search (/)");
    b.innerHTML = ICON;
    wrap.appendChild(b);
    if (cta) {
      inner.insertBefore(wrap, cta);
      wrap.appendChild(cta);
    } else inner.insertBefore(wrap, inner.querySelector(".nav_toggle"));
  });
})();
