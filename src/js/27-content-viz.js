/* Content visuals: small animated infographics on text-only pages.
   Markup in Webflow is just <div class="viz" data-viz="TYPE"></div>; this
   module renders the rest and plays it when it scrolls into view.
   Every visual only shows facts from the page text (or is marked as an
   illustration). Optional data-title overrides the caption.
   Types: cap, gap, fee, rings, summit, modules, report, cases, network, safenet. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function h(tag, cls, html, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  }
  function s(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function eur(n) {
    return "€" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function caption(root, text, note) {
    var c = h("div", "viz_caption", null, root);
    h("span", "viz_title", text, c);
    if (note) h("span", "viz_note", note, c);
  }

  var CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"/></svg>';

  var R = {};

  /* Funding: no single social media company may give more than 20%. */
  R.cap = function (v) {
    caption(v, v.dataset.title || "Our annual income, in tenths");
    var row = h("div", "viz_cap_row", null, v);
    for (var i = 0; i < 10; i++) {
      var b = h("span", "viz_cap_cell" + (i < 2 ? " is-platform" : ""), null, row);
      b.style.setProperty("--d", (i < 2 ? i * 0.25 : 0.7 + (i - 2) * 0.08) + "s");
    }
    var lim = h("div", "viz_cap_limit", "<span>20% cap</span>", row);
    lim.style.left = "20%";
    var lg = h("div", "viz_legend", null, v);
    h("span", "viz_key is-orange", "Most any one social media company may give", lg);
    h("span", "viz_key is-sand", "Grants, foundations, members and partners", lg);
  };

  /* Grants need 10–20% matching funds; donations close that gap. */
  R.gap = function (v) {
    caption(v, v.dataset.title || "How a project grant is funded", "Example: a €100,000 project");
    var bar = h("div", "viz_gap_bar", null, v);
    h("div", "viz_gap_grant", "<strong class='viz_gap_amt'>€<span class='viz_count' data-to='85000'>0</span></strong><span>Grant covers 80–90%</span>", bar);
    h("div", "viz_gap_match", "<strong class='viz_gap_amt'>€<span class='viz_count' data-to='15000'>0</span></strong><span>We raise 10–20%</span>", bar);
    var lg = h("div", "viz_legend", null, v);
    h("span", "viz_key is-sand", "Covered by the grant", lg);
    h("span", "viz_key is-orange", "Matching funds we must raise ourselves: your gift closes this gap", lg);
    var box = h("div", "viz_gap_uses", null, v);
    h("p", "viz_gap_sub", "Your gift keeps going", box);
    var ul = h("ul", "viz_gap_list", null, box);
    ["Monitoring online hate", "Our yearly summit", "Tools like the Cyber Hate Hub", "Education and advocacy"].forEach(function (t, i) {
      var li = h("li", null, "<span class='viz_gap_check'>" + CHECK + "</span>" + t, ul);
      li.style.setProperty("--d", (1.5 + i * 0.12) + "s");
    });
    h("p", "viz_gap_foot", "<strong>ANBI status</strong>Gifts are tax deductible in the Netherlands.", v);
  };

  /* Membership fee: 0.40% of budget, min €200, max €5,500. With a slider. */
  R.fee = function (v) {
    caption(v, v.dataset.title || "Your yearly membership fee", "0.40% of your budget");
    var W = 560, H = 240, L = 56, B = 32, T = 16, Rm = 12;
    var X = 1600000, Y = 6000;
    var px = function (x) { return L + (x / X) * (W - L - Rm); };
    var py = function (y) { return H - B - (y / Y) * (H - B - T); };
    var fee = function (b) { return Math.min(5500, Math.max(200, b * 0.004)); };
    var svg = s("svg", { viewBox: "0 0 " + W + " " + H, class: "viz_svg viz_fee_svg", role: "img", "aria-label": "Fee is 0.40% of budget, minimum 200 euro, maximum 5,500 euro" }, v);
    [0, 2000, 4000, 6000].forEach(function (y) {
      s("line", { x1: L, x2: W - Rm, y1: py(y), y2: py(y), class: "viz_grid" }, svg);
      s("text", { x: L - 10, y: py(y) + 4, "text-anchor": "end", class: "viz_tick" }, svg).textContent = y ? "€" + y / 1000 + "k" : "€0";
    });
    [0, 500000, 1000000, 1500000].forEach(function (x) {
      s("text", { x: px(x), y: H - 8, "text-anchor": "middle", class: "viz_tick" }, svg).textContent = x ? "€" + (x >= 1e6 ? x / 1e6 + "M" : x / 1000 + "k") : "€0";
    });
    var pts = [[0, 200], [50000, 200], [1375000, 5500], [X, 5500]];
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + px(p[0]).toFixed(1) + " " + py(p[1]).toFixed(1); }).join(" ");
    s("path", { d: d + " L" + px(X) + " " + py(0) + " L" + px(0) + " " + py(0) + "Z", class: "viz_fee_area" }, svg);
    var line = s("path", { d: d, class: "viz_fee_line", pathLength: 1 }, svg);
    [["Min. €200", 50000, 200, "start", -4, -30], ["Max. €5,500", 1375000, 5500, "end", -8, -10]].forEach(function (a) {
      if (a[5] < -20) s("line", { x1: px(a[1]), x2: px(a[1]), y1: py(a[2]) - 6, y2: py(a[2]) + a[5] + 6, class: "viz_fee_lead" }, svg);
      s("circle", { cx: px(a[1]), cy: py(a[2]), r: 4, class: "viz_fee_pin" }, svg);
      s("text", { x: px(a[1]) + a[4], y: py(a[2]) + a[5], "text-anchor": a[3], class: "viz_fee_note" }, svg).textContent = a[0];
    });
    var guide = s("line", { class: "viz_fee_guide" }, svg);
    var dot = s("circle", { r: 6, class: "viz_fee_dot" }, svg);
    var ctl = h("label", "viz_fee_ctl", null, v);
    var out = h("span", "viz_fee_out", null, ctl);
    var input = h("input", "viz_fee_range", null, ctl);
    input.type = "range"; input.min = 10000; input.max = 1600000; input.step = 10000; input.value = 250000;
    input.setAttribute("aria-label", "Your organisation's yearly budget");
    function set() {
      var b = +input.value, f = fee(b);
      dot.setAttribute("cx", px(b)); dot.setAttribute("cy", py(f));
      guide.setAttribute("x1", px(b)); guide.setAttribute("x2", px(b));
      guide.setAttribute("y1", py(0)); guide.setAttribute("y2", py(f));
      out.innerHTML = "Budget <strong>" + eur(b) + "</strong><span class='viz_fee_sep'></span>Yearly fee <strong>" + eur(f) + "</strong>";
      input.style.setProperty("--p", ((b - input.min) / (input.max - input.min)) * 100 + "%");
    }
    input.addEventListener("input", set);
    set();
    line.style.strokeDasharray = 1;
  };

  /* Legislation: international, European and national layers. One dot per
     text named on the page; the legend lists them. */
  R.rings = function (v) {
    caption(v, v.dataset.title || "Three layers of law");
    var wrap = h("div", "viz_rings", null, v);
    var svg = s("svg", { viewBox: "0 0 420 420", class: "viz_svg viz_rings_svg", role: "img", "aria-label": "International, European and national law, nested" }, wrap);
    var layers = [
      { r: 200, name: "International", n: ["Universal Declaration of Human Rights", "ICCPR", "Convention on Racial Discrimination", "IHRA definition of antisemitism"], cls: "is-1" },
      { r: 140, name: "European", n: ["European Convention on Human Rights", "Council of Europe Protocol", "EU Code of Conduct", "Recommendation on illegal content", "Digital Services Act"], cls: "is-2" },
      { r: 80, name: "National", n: ["Germany: NetzDG", "Other countries: member profiles"], cls: "is-3" }
    ];
    var lg = h("div", "viz_rings_legend", null, wrap);
    layers.forEach(function (l, i) {
      var g = s("g", { class: "viz_ring " + l.cls }, svg);
      g.style.setProperty("--d", i * 0.25 + "s");
      s("circle", { cx: 210, cy: 210, r: l.r, class: "viz_ring_disc" }, g);
      s("text", { x: 210, y: 210 - l.r + (i === 2 ? l.r + 5 : 26), "text-anchor": "middle", class: "viz_ring_name" }, g).textContent = l.name;
      var spin = s("g", { class: "viz_ring_spin" }, g);
      spin.style.animationDuration = 70 + i * 40 + "s";
      if (i % 2) spin.style.animationDirection = "reverse";
      var rr = i < 2 ? (l.r + layers[i + 1].r) / 2 : l.r * 0.55;
      l.n.forEach(function (name, k) {
        var a = (i === 2 ? 60 + k * 60 : 30 + k * (300 / (l.n.length - 1 || 1))) * Math.PI / 180;
        var dot = s("circle", { cx: (210 + Math.cos(a - Math.PI / 2) * rr).toFixed(1), cy: (210 + Math.sin(a - Math.PI / 2) * rr).toFixed(1), r: 5, class: "viz_ring_dot" }, spin);
        dot.style.setProperty("--d", 0.6 + i * 0.25 + k * 0.08 + "s");
        s("title", {}, dot).textContent = name;
      });
      var col = h("div", "viz_rings_col " + l.cls, null, lg);
      h("span", "viz_rings_head", l.name, col);
      h("ul", null, l.n.map(function (n) { return "<li>" + n + "</li>"; }).join(""), col);
    });
  };

  /* Summit: four groups meet at one table. */
  R.summit = function (v) {
    caption(v, v.dataset.title || "Who meets at the summit");
    var svg = s("svg", { viewBox: "0 25 480 250", class: "viz_svg viz_summit_svg", role: "img", "aria-label": "Civil society, platforms, regulators and researchers meet at the summit" }, v);
    var C = [240, 150];
    var nodes = [["Civil society", 78, 58], ["Platforms", 402, 58], ["Regulators", 78, 242], ["Researchers", 402, 242]];
    nodes.forEach(function (n, i) {
      var p = s("path", { d: "M" + n[1] + " " + n[2] + " L" + C[0] + " " + C[1], class: "viz_summit_line", pathLength: 1, id: "" }, svg);
      p.style.setProperty("--d", i * 0.15 + "s");
      var pulse = s("circle", { r: 4, class: "viz_summit_pulse" }, svg);
      pulse.style.offsetPath = "path('M" + n[1] + " " + n[2] + " L" + C[0] + " " + C[1] + "')";
      pulse.style.setProperty("--d", 1 + i * 0.6 + "s");
    });
    var hub = s("g", { class: "viz_summit_hub" }, svg);
    s("circle", { cx: C[0], cy: C[1], r: 58, class: "viz_summit_halo" }, hub);
    s("circle", { cx: C[0], cy: C[1], r: 44, class: "viz_summit_core" }, hub);
    s("text", { x: C[0], y: C[1] - 3, "text-anchor": "middle", class: "viz_summit_t1" }, hub).textContent = "Annual";
    s("text", { x: C[0], y: C[1] + 14, "text-anchor": "middle", class: "viz_summit_t1" }, hub).textContent = "Summit";
    nodes.forEach(function (n, i) {
      var g = s("g", { class: "viz_summit_node", transform: "translate(" + n[1] + " " + n[2] + ")" }, svg);
      g.style.setProperty("--d", 0.3 + i * 0.15 + "s");
      var w = n[0].length * 7.4 + 28;
      s("rect", { x: -w / 2, y: -17, width: w, height: 34, rx: 17, class: "viz_summit_pill" }, g);
      s("text", { y: 5, "text-anchor": "middle", class: "viz_summit_label" }, g).textContent = n[0];
    });
  };

  /* Counter Speech training: four topics, at your own pace. */
  R.modules = function (v) {
    caption(v, v.dataset.title || "Counter Speech training", "Free · Online · Self-paced");
    var list = h("ol", "viz_mod_list", null, v);
    ["Media literacy", "Fake news", "Cyber hate", "Counter-speech methods"].forEach(function (m, i) {
      var li = h("li", "viz_mod", null, list);
      li.style.setProperty("--d", i * 0.55 + "s");
      h("span", "viz_mod_num", String(i + 1).padStart(2, "0"), li);
      h("span", "viz_mod_name", m, li);
      h("span", "viz_mod_check", CHECK, li);
      h("span", "viz_mod_bar", "<i></i>", li);
    });
  };

  /* Complaints: confidential handling, then routed to the right member. */
  R.report = function (v) {
    caption(v, v.dataset.title || "What happens to your report");
    var card = h("div", "viz_rep_card", null, v);
    [["Name", "Your name", 1], ["Email", "you@example.com", 1], ["Link to post", "https://…/post/48213", 0], ["Country", "Your country", 0]].forEach(function (f, i) {
      var r = h("div", "viz_rep_field", null, card);
      h("span", "viz_rep_label", f[0], r);
      var val = h("span", "viz_rep_val" + (f[2] ? " is-private" : ""), "<span>" + f[1] + "</span>", r);
      val.style.setProperty("--d", 0.5 + i * 0.25 + "s");
    });
    h("span", "viz_rep_stamp", "Confidential", card);
    var steps = h("ol", "viz_rep_steps", null, v);
    ["You report", "Your details stay with us", "The member in your country acts", "The platform is asked to remove it"].forEach(function (t, i) {
      var li = h("li", null, "<span class='viz_rep_dot'></span><span>" + t + "</span>", steps);
      li.style.setProperty("--d", 1.4 + i * 0.35 + "s");
    });
  };

  /* Monitoring database: a log of reported cases (illustration). */
  R.cases = function (v) {
    caption(v, v.dataset.title || "How we log each case", "Illustration");
    var head = h("div", "viz_case is-head", null, v);
    ["Case", "Ground", "Platform response time", "Outcome"].forEach(function (t) { h("span", null, t, head); });
    var rows = [["NL", "Religion", 0.25, "Removed", "is-ok"], ["DE", "Ethnicity", 0.55, "Removed", "is-ok"], ["FR", "Sexual orientation", 0.9, "Kept online", "is-bad"], ["HU", "Gender", 0.4, "Removed", "is-ok"], ["GR", "Disability", 1, "No response", "is-none"]];
    rows.forEach(function (r, i) {
      var row = h("div", "viz_case", null, v);
      row.style.setProperty("--d", i * 0.3 + "s");
      h("span", "viz_case_id", "<b>" + r[0] + "</b>", row);
      h("span", "viz_case_ground", r[1], row);
      var bar = h("span", "viz_case_time", "<i></i>", row);
      bar.style.setProperty("--w", r[2] * 100 + "%");
      h("span", "viz_case_out " + r[4], r[3], row);
    });
    var foot = h("div", "viz_case_foot", null, v);
    h("span", null, "Per country, per platform: response time, feedback and removal rate.", foot);
  };

  /* Network: members around one secretariat, held together by the board. */
  R.network = function (v) {
    caption(v, v.dataset.title || "How our network works");
    var N = +(v.dataset.count || 39);
    var svg = s("svg", { viewBox: "0 0 480 330", class: "viz_svg viz_net_svg", role: "img", "aria-label": N + " member organisations connected through one secretariat, guided by the board" }, v);
    var C = [240, 165], Rr = 128;
    s("circle", { cx: C[0], cy: C[1], r: Rr + 18, class: "viz_net_board" }, svg);
    var dots = s("g", { class: "viz_net_dots" }, svg);
    for (var i = 0; i < N; i++) {
      var a = (i / N) * Math.PI * 2 - Math.PI / 2;
      var r = Rr - (i % 3) * 16;
      var x = C[0] + Math.cos(a) * r, y = C[1] + Math.sin(a) * r;
      var ln = s("line", { x1: C[0], y1: C[1], x2: x.toFixed(1), y2: y.toFixed(1), class: "viz_net_line" }, dots);
      ln.style.setProperty("--d", (0.4 + i * 0.03).toFixed(2) + "s");
      var c = s("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 6, class: "viz_net_dot" + (i % 7 === 0 ? " is-lilac" : "") }, dots);
      c.style.setProperty("--d", (0.2 + i * 0.03).toFixed(2) + "s");
    }
    for (var k = 0; k < 5; k++) {
      var t = Math.floor((k * N) / 5) + 2;
      var aa = (t / N) * Math.PI * 2 - Math.PI / 2, rr = Rr - (t % 3) * 16;
      var pl = s("circle", { r: 3.5, class: "viz_net_pulse" }, svg);
      pl.style.offsetPath = "path('M" + (C[0] + Math.cos(aa) * rr).toFixed(1) + " " + (C[1] + Math.sin(aa) * rr).toFixed(1) + " L" + C[0] + " " + C[1] + "')";
      pl.style.setProperty("--d", 2 + k * 0.7 + "s");
    }
    s("circle", { cx: C[0], cy: C[1], r: 46, class: "viz_net_core" }, svg);
    s("text", { x: C[0], y: C[1] + 5, "text-anchor": "middle", class: "viz_net_t" }, svg).textContent = "Secretariat";
    var lg = h("div", "viz_legend", null, v);
    h("span", "viz_key is-deep", "<b class='viz_count' data-to='" + N + "'>0</b> member organisations", lg);
    h("span", "viz_key is-ink", "Secretariat: the connector", lg);
    h("span", "viz_key is-ring", "Board: guards the mission", lg);
  };

  /* SafeNet project results: 21 partners, 14,899 cases, 32% removed. */
  R.safenet = function (v) {
    caption(v, v.dataset.title || "SafeNet in numbers", "2023–2024");
    var nums = h("div", "viz_sn_nums", null, v);
    [["21", "partners"], ["14899", "cases reported"], ["32", "removed", "%"]].forEach(function (n) {
      var d = h("div", "viz_sn_num", null, nums);
      var b = h("b", null, null, d);
      h("span", "viz_count", "0", b).dataset.to = n[0];
      if (n[2]) b.appendChild(document.createTextNode(n[2]));
      h("span", null, n[1], d);
    });
    var grid = h("div", "viz_sn_grid", null, v);
    for (var i = 0; i < 100; i++) {
      var c = h("span", i < 32 ? "is-on" : null, null, grid);
      c.style.setProperty("--d", (i < 32 ? 0.6 + i * 0.035 : 0.2 + (i % 10) * 0.02) + "s");
    }
    var lg = h("div", "viz_legend", null, v);
    h("span", "viz_key is-orange", "Removed after our report", lg);
    h("span", "viz_key is-sand", "Still online", lg);
  };

  function countUp(v) {
    v.querySelectorAll(".viz_count[data-to]").forEach(function (b) {
      var to = +b.dataset.to, t0 = null, dur = 1400;
      var fmt = function (n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
      if (reduce) { b.textContent = fmt(to); return; }
      requestAnimationFrame(function step(t) {
        if (t0 == null) t0 = t;
        var p = Math.min(1, (t - t0) / dur);
        b.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      });
    });
  }

  /* Bands, statements and photo bands: add .is-in when they enter. */
  inachPage(function (root) {
    var els = root.querySelectorAll(".content_band, .content_statement, .content_photo_fig");
    if (!els.length) return;
    if (reduce || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    els.forEach(function (e) { io.observe(e); });
    return function () { io.disconnect(); };
  });

  /* Build the markup before the page slides in (Barba beforeEnter), so the
     block already has its final size; only the in-animation runs later. */
  function build(root) {
    (root || document).querySelectorAll(".viz[data-viz]").forEach(function (v) {
      var fn = R[v.dataset.viz];
      if (!fn || v.dataset.vizReady) return;
      v.dataset.vizReady = "1";
      v.innerHTML = "";
      v.classList.add("viz-" + v.dataset.viz);
      try { fn(v); } catch (e) { console.error("[inach viz]", e); v.dataset.vizReady = "err"; }
    });
  }
  window.inachEarly && inachEarly(build);
  inachPage(function (root) {
    var vs = root.querySelectorAll(".viz[data-viz]");
    if (!vs.length) return;
    var io = "IntersectionObserver" in window && !reduce
      ? new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (!e.isIntersecting) return;
            e.target.classList.add("is-in");
            countUp(e.target);
            io.unobserve(e.target);
          });
        }, { threshold: 0.35 })
      : null;
    build(root);
    vs.forEach(function (v) {
      if (v.dataset.vizReady != "1" || v.dataset.vizSeen) return;
      v.dataset.vizSeen = "1";
      if (io) io.observe(v); else { v.classList.add("is-in"); countUp(v); }
    });
    return function () { if (io) io.disconnect(); };
  });
})();
