/* Report charts: rebuild Textgain SVG charts (word cloud, stacked bar chart)
   inside .hub_report_body in house style, animated on scroll, left-aligned.
   The original <img> stays as fallback until the rebuild succeeds. */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function num(e, a) { return parseFloat(e.getAttribute(a)) || 0; }

  /* ---------- Word cloud ---------- */
  function wordcloud(src, host) {
    var W = num(src.documentElement, "width") || 500, H = num(src.documentElement, "height") || 380;
    var words = [].map.call(src.querySelectorAll("text"), function (t) {
      return {
        text: t.textContent,
        x: num(t, "x") + 10, y: num(t, "y") + 10,
        size: parseFloat(t.getAttribute("font-size")) || 12,
        bold: t.getAttribute("font-weight") === "bold"
      };
    });
    if (!words.length) return null;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "rchart_svg rchart_cloud" });
    host.appendChild(svg);
    var g = el("g", {}, svg);
    // Measure the original (Helvetica/Arial) width, then fit the house font into it.
    var probe = el("text", { "font-family": "Helvetica Neue, Arial, sans-serif", visibility: "hidden" }, svg);
    var nodes = words.map(function (w) {
      probe.setAttribute("font-size", w.size);
      probe.textContent = w.text;
      var w0 = probe.getComputedTextLength();
      var t = el("text", {
        x: w.x, y: w.y, "text-anchor": "middle", "font-size": w.size,
        class: "rchart_word" + (w.bold ? " is-threat" : "")
      }, g);
      t.textContent = w.text;
      var w1 = t.getComputedTextLength();
      if (w0 && w1 > w0) t.setAttribute("font-size", (w.size * w0 / w1).toFixed(2));
      t.style.transformOrigin = w.x + "px " + (w.y - w.size * 0.35) + "px";
      return { node: t, size: w.size };
    });
    svg.removeChild(probe);
    // Crop the viewBox to the words so the cloud sits flush left.
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    nodes.forEach(function (n) {
      var b = n.node.getBBox();
      x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
      x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
    });
    if (isFinite(x0)) {
      var p = 4;
      svg.setAttribute("viewBox", [x0 - p, y0 - p, x1 - x0 + 2 * p, y1 - y0 + 2 * p].map(function (v) { return v.toFixed(1); }).join(" "));
    }
    // Largest words first.
    var order = nodes.slice().sort(function (a, b) { return b.size - a.size; });
    order.forEach(function (n, i) { n.node.style.transitionDelay = (i * 28) + "ms"; });
    // Hover: dim the rest.
    nodes.forEach(function (n) {
      n.node.addEventListener("pointerenter", function () { svg.classList.add("is-hovering"); n.node.classList.add("is-active"); });
      n.node.addEventListener("pointerleave", function () { svg.classList.remove("is-hovering"); n.node.classList.remove("is-active"); });
    });
    return svg;
  }

  /* ---------- Stacked horizontal bar chart ---------- */
  function barchart(src, host) {
    var first = [].filter.call(src.querySelectorAll("rect"), function (r) { return /^#/.test(r.getAttribute("fill") || ""); })[0];
    if (!first) return null;
    var root = first.parentNode;
    var kids = function (sel) { return [].filter.call(root.children, function (c) { return c.matches(sel); }); };
    var rects = kids("rect");
    var labels = kids("text[text-anchor='end']");
    var ticks = kids("text[text-anchor='middle']");
    var legend = [].slice.call(root.querySelectorAll("g > text[text-anchor='start']"));
    var lcols = [].slice.call(root.querySelectorAll("g > ellipse")).map(function (e) { return e.getAttribute("fill"); });
    if (!rects.length || !labels.length) return null;
    // Group rects into rows by y.
    var rows = [];
    rects.forEach(function (r) {
      var y = num(r, "y"), row = rows[rows.length - 1];
      if (!row || Math.abs(row.y - y) > 1) rows.push(row = { y: y, segs: [] });
      row.segs.push({ x: num(r, "x"), w: num(r, "width"), fill: r.getAttribute("fill") });
    });
    rows.forEach(function (row, i) { row.label = labels[i] ? labels[i].textContent : ""; });
    var tickData = ticks.map(function (t) { return { x: num(t, "x"), text: t.textContent }; });
    var maxX = Math.max.apply(null, tickData.map(function (t) { return t.x; }).concat(rows.map(function (r) {
      var s = r.segs[r.segs.length - 1]; return s.x + s.w;
    })));

    var LW = 112, PW = 520, RH = 30, GAP = 10, top = 4;
    var plotH = rows.length * (RH + GAP) - GAP;
    var scale = PW / maxX;
    var H = top + plotH + 28 + 36;
    var svg = el("svg", { viewBox: "0 0 " + (LW + PW + 8) + " " + H, class: "rchart_svg rchart_bars" });
    host.appendChild(svg);
    var plot = el("g", { transform: "translate(" + LW + "," + top + ")" }, svg);
    tickData.forEach(function (t) {
      var x = t.x * scale;
      el("line", { x1: x, x2: x, y1: -4, y2: plotH + 4, class: "rchart_grid" + (t.x === 0 ? " is-axis" : "") }, plot);
      var tx = el("text", { x: x, y: plotH + 22, "text-anchor": t.x === 0 ? "start" : "middle", class: "rchart_tick" }, plot);
      tx.textContent = t.text;
    });
    rows.forEach(function (row, i) {
      var y = i * (RH + GAP);
      var lt = el("text", { x: -14, y: y + RH / 2 + 4, "text-anchor": "end", class: "rchart_label" }, plot);
      lt.textContent = row.label;
      var g = el("g", { class: "rchart_row" }, plot);
      row.segs.forEach(function (s, j) {
        var r = el("rect", { x: s.x * scale, y: y, width: Math.max(s.w * scale, 0), height: RH, fill: s.fill, class: "rchart_seg" }, g);
        r.style.transformOrigin = "0px " + y + "px";
        r.style.transitionDelay = (i * 70 + j * 0) + "ms";
      });
      g.addEventListener("pointerenter", function () { svg.classList.add("is-hovering"); g.classList.add("is-active"); });
      g.addEventListener("pointerleave", function () { svg.classList.remove("is-hovering"); g.classList.remove("is-active"); });
    });
    // Legend
    var lg = el("g", { transform: "translate(" + LW + "," + (top + plotH + 50) + ")", class: "rchart_legend" }, svg);
    var lx = 0;
    legend.forEach(function (t, i) {
      el("rect", { x: lx, y: -9, width: 10, height: 10, fill: lcols[i] || "#313130" }, lg);
      var tt = el("text", { x: lx + 16, y: 0, class: "rchart_tick" }, lg);
      tt.textContent = t.textContent;
      lx += 16 + tt.getComputedTextLength() + 24;
    });
    return svg;
  }

  var BUILDERS = { wordcloud: wordcloud, barchart: barchart };

  inachPage(function (root) {
    var imgs = root.querySelectorAll(".hub_report_body img[src$='.svg']");
    if (!imgs.length || !window.fetch) return;
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.3 }) : null;
    var alive = true;
    [].forEach.call(imgs, function (img) {
      fetch(img.src).then(function (r) { return r.ok ? r.text() : ""; }).then(function (txt) {
        if (!alive || !txt) return;
        var doc = new DOMParser().parseFromString(txt, "image/svg+xml");
        var kind = (doc.querySelector("desc") || {}).textContent;
        var build = BUILDERS[kind && kind.trim()];
        if (!build) return;
        var fig = img.closest("figure") || img.parentNode;
        var host = document.createElement("div");
        host.className = "rchart rchart--" + kind.trim();
        host.setAttribute("role", "img");
        host.setAttribute("aria-label", img.alt || "");
        img.parentNode.insertBefore(host, img);
        var svg;
        try { svg = build(doc, host); } catch (err) { svg = null; }
        if (!svg) { host.remove(); return; }
        svg.setAttribute("aria-hidden", "true");
        img.style.display = "none";
        fig.classList.add("has-rchart");
        if (reduce || !io) host.classList.add("is-in");
        else io.observe(host);
      }).catch(function () {});
    });
    return function () { alive = false; if (io) io.disconnect(); };
  });
})();
