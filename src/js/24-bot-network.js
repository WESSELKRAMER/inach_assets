/* Bot network visual (Hub). Renders an illustrative network of account
   clusters into [data-bot-network] as SVG: sharp at any size, in the INACH
   palette. Clusters pop in, edges draw, nodes drift, pulses travel along
   edges, and hovering a cluster highlights it. A static <img> inside the
   element stays as fallback until the SVG is ready.
   Options (attributes): data-seed (layout seed, default 7). */
(function () {
  var NS = "http://www.w3.org/2000/svg";
  var W = 800, H = 780;
  var COLORS = ["#fd622e", "#e39a6b", "#5e4b3c", "#313130", "#8a857c", "#b8441a", "#f2b48c"];
  var SIZES = [14, 11, 10, 9, 10, 11, 9];

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function build(seed) {
    var r = rng(seed), nodes = [], edges = [], clusters = [];
    SIZES.forEach(function (n, c) {
      var a = -Math.PI / 2 + (c / SIZES.length) * Math.PI * 2 + (r() - 0.5) * 0.25;
      var cx = W / 2 + Math.cos(a) * 285, cy = H / 2 + Math.sin(a) * 270;
      var ids = [];
      for (var i = 0; i < n; i++) {
        var ang = r() * Math.PI * 2, d = i === 0 ? 0 : 24 + Math.sqrt(r()) * 70;
        nodes.push({
          c: c, bx: cx + Math.cos(ang) * d, by: cy + Math.sin(ang) * d,
          r: i === 0 ? 16 : 6 + r() * 8,
          ph: r() * 6.28, fx: 0.25 + r() * 0.35, fy: 0.25 + r() * 0.35, amp: 2.5 + r() * 4
        });
        ids.push(nodes.length - 1);
      }
      clusters.push({ x: cx, y: cy, ids: ids });
    });
    // relax overlaps
    for (var it = 0; it < 90; it++) {
      for (var i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
        var p = nodes[i], q = nodes[j], dx = q.bx - p.bx, dy = q.by - p.by;
        var d = Math.sqrt(dx * dx + dy * dy) || 0.01, min = p.r + q.r + 6;
        if (d < min) {
          var k = (min - d) / d / 2;
          p.bx -= dx * k; p.by -= dy * k; q.bx += dx * k; q.by += dy * k;
        }
      }
    }
    function edge(a, b) {
      if (a === b) return;
      for (var i = 0; i < edges.length; i++) if ((edges[i].a === a && edges[i].b === b) || (edges[i].a === b && edges[i].b === a)) return;
      edges.push({ a: a, b: b, s: r() < 0.5 ? -1 : 1, bend: 0.08 + r() * 0.16 });
    }
    clusters.forEach(function (cl) {
      cl.ids.forEach(function (id, i) {
        if (i) edge(id, cl.ids[0]);
        var extra = r() < 0.6 ? 1 : 2;
        while (extra--) edge(id, cl.ids[Math.floor(r() * cl.ids.length)]);
      });
    });
    for (var e = 0; e < 52; e++) {
      var c1 = Math.floor(r() * clusters.length), c2 = Math.floor(r() * clusters.length);
      if (c1 === c2) continue;
      var A = clusters[c1].ids, B = clusters[c2].ids;
      edge(r() < 0.45 ? A[0] : A[Math.floor(r() * A.length)], r() < 0.45 ? B[0] : B[Math.floor(r() * B.length)]);
    }
    return { nodes: nodes, edges: edges };
  }

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  var ease = function (t) { return t < 0 ? 0 : t > 1 ? 1 : 1 - Math.pow(1 - t, 3); };

  function mount(host) {
    if (host.__botnet) return host.__botnet;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var data = build(parseInt(host.getAttribute("data-seed"), 10) || 7);
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, class: "botnet_svg", "aria-hidden": "true", focusable: "false" });
    var gE = el("g", { class: "botnet_edges" }, svg), gP = el("g", { class: "botnet_pulses" }, svg), gN = el("g", { class: "botnet_nodes" }, svg);
    data.edges.forEach(function (e) {
      var inter = data.nodes[e.a].c !== data.nodes[e.b].c;
      e.inter = inter;
      e.el = el("path", { fill: "none", stroke: "#313130", "stroke-width": 1, "vector-effect": "non-scaling-stroke", "stroke-opacity": inter ? 0.32 : 0.45, pathLength: 1, "stroke-dasharray": 1, "stroke-dashoffset": reduce ? 0 : 1 }, gE);
    });
    data.nodes.forEach(function (n, i) {
      n.el = el("circle", { r: n.r, fill: COLORS[n.c], stroke: "rgba(23,20,18,.18)", "stroke-width": 1 }, gN);
      n.delay = n.c * 0.11 + (i % 14) * 0.025;
    });
    host.appendChild(svg);
    host.classList.add("is-live");

    var pulses = [], active = -1, t0 = null, raf = 0, running = false, nextPulse = 0;
    function pos(n, t) {
      if (reduce) { n.x = n.bx; n.y = n.by; return; }
      n.x = n.bx + Math.sin(t * n.fx + n.ph) * n.amp;
      n.y = n.by + Math.cos(t * n.fy + n.ph * 1.3) * n.amp;
    }
    function ctrl(e) {
      var a = data.nodes[e.a], b = data.nodes[e.b], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      var dx = b.x - a.x, dy = b.y - a.y;
      return [mx - dy * e.bend * e.s, my + dx * e.bend * e.s];
    }
    function frame(now) {
      if (t0 === null) t0 = now;
      var t = (now - t0) / 1000;
      data.nodes.forEach(function (n) {
        pos(n, t);
        var s = reduce ? 1 : ease((t - n.delay) / 0.55);
        n.el.setAttribute("cx", n.x.toFixed(1));
        n.el.setAttribute("cy", n.y.toFixed(1));
        n.el.setAttribute("r", (n.r * s).toFixed(2));
      });
      data.edges.forEach(function (e) {
        var a = data.nodes[e.a], b = data.nodes[e.b], c = ctrl(e);
        e.el.setAttribute("d", "M" + a.x.toFixed(1) + " " + a.y.toFixed(1) + "Q" + c[0].toFixed(1) + " " + c[1].toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1));
        if (!reduce && !e.drawn) {
          var k = ease((t - Math.max(a.delay, b.delay) - 0.3) / 1.1);
          if (k >= 1) {
            e.drawn = true;
            e.el.removeAttribute("stroke-dasharray");
            e.el.removeAttribute("stroke-dashoffset");
          } else e.el.setAttribute("stroke-dashoffset", (1 - k).toFixed(3));
        }
      });
      if (!reduce && t > 2) {
        if (t > nextPulse && pulses.length < 14) {
          var pool = data.edges.filter(function (e) { return active < 0 || data.nodes[e.a].c === active || data.nodes[e.b].c === active; });
          var e = pool[Math.floor(Math.random() * pool.length)];
          if (e) pulses.push({ e: e, t: t, dur: 1.1 + Math.random() * 1.1, dir: Math.random() < 0.5, el: el("circle", { r: 3.6, fill: "#fd622e", stroke: "#f5f2ec", "stroke-width": 1.2 }, gP) });
          nextPulse = t + (active < 0 ? 0.28 : 0.12);
        }
        pulses = pulses.filter(function (p) {
          var k = (t - p.t) / p.dur;
          if (k >= 1) { p.el.remove(); return false; }
          var a = data.nodes[p.e.a], b = data.nodes[p.e.b], c = ctrl(p.e), u = p.dir ? k : 1 - k, v = 1 - u;
          p.el.setAttribute("cx", (v * v * a.x + 2 * v * u * c[0] + u * u * b.x).toFixed(1));
          p.el.setAttribute("cy", (v * v * a.y + 2 * v * u * c[1] + u * u * b.y).toFixed(1));
          p.el.setAttribute("opacity", Math.sin(k * Math.PI).toFixed(2));
          return true;
        });
      }
      if (running && !reduce) raf = requestAnimationFrame(frame);
    }
    function setActive(c) {
      if (c === active) return;
      active = c;
      data.nodes.forEach(function (n) { n.el.style.opacity = c < 0 || n.c === c ? "" : ".18"; });
      data.edges.forEach(function (e) {
        var on = c < 0 || data.nodes[e.a].c === c || data.nodes[e.b].c === c;
        e.el.style.opacity = c < 0 ? "" : on ? "1" : ".12";
        e.el.style.strokeWidth = c >= 0 && on ? "1.6" : "";
      });
      if (reduce) frame(performance.now());
    }
    function onMove(ev) {
      var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
      var m = svg.getScreenCTM(); if (!m) return;
      var p = pt.matrixTransform(m.inverse()), best = -1, bd = 34 * 34;
      data.nodes.forEach(function (n) {
        var dx = n.x - p.x, dy = n.y - p.y, d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = n.c; }
      });
      setActive(best);
    }
    function onLeave() { setActive(-1); }
    svg.addEventListener("pointermove", onMove);
    svg.addEventListener("pointerleave", onLeave);

    function start() { if (running) return; running = true; if (reduce) frame(performance.now()); else raf = requestAnimationFrame(frame); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    var io = new IntersectionObserver(function (en) { en[0].isIntersecting ? start() : stop(); }, { threshold: 0.15 });
    io.observe(host);

    host.__botnet = function () {
      io.disconnect(); stop();
      svg.removeEventListener("pointermove", onMove);
      svg.removeEventListener("pointerleave", onLeave);
      svg.remove(); host.classList.remove("is-live"); host.__botnet = null;
    };
    return host.__botnet;
  }

  inachPage(function (root) {
    var hosts = root.querySelectorAll("[data-bot-network]");
    if (!hosts.length || !("IntersectionObserver" in window)) return;
    var cleanups = [].map.call(hosts, mount);
    return function () { cleanups.forEach(function (c) { c && c(); }); };
  });
})();
