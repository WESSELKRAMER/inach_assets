!(function () {
  /* Network orbit, drawn as a tilted ring in 3D: items at the back (top) are
     smaller and fainter and pass behind the text; items at the front (bottom)
     are larger and pass in front of it. Below 992px the ring is zoomed in, so
     the sides run off screen and not every item is visible at once. */
  var SIZES = [128, 113, 121, 103, 121, 120, 141, 120, 165, 141];
  var NS = "http://www.w3.org/2000/svg";
  function init(root) {
    var el = (root || document).querySelector("[data-orbit]");
    if (!el) return;
    /* The Network card is a flat PNG; wrap it so a strip of marching dashes
       can sit exactly over the dotted line between the two computers. */
    var net = el.querySelector('img.orbit_item[src*="orbit-network"]');
    if (net && !net.parentElement.classList.contains("orbit_net")) {
      var wrap = document.createElement("span"),
        flow = document.createElement("span");
      wrap.className = "orbit_item orbit_net";
      flow.className = "orbit_net_flow";
      flow.innerHTML = "<span></span>";
      net.classList.remove("orbit_item");
      net.parentElement.insertBefore(wrap, net);
      wrap.appendChild(net);
      wrap.appendChild(flow);
    }
    var items = [].slice.call(el.querySelectorAll(".orbit_item")),
      reduce = matchMedia("(prefers-reduced-motion: reduce)").matches,
      tablet = matchMedia("(max-width: 991px)"),
      mobile = matchMedia("(max-width: 479px)"),
      angle = 0,
      running = !1,
      last = 0,
      g = {};

    /* Vector ring instead of the flat track image, so it can tilt and fade
       towards the back. */
    var svg = document.createElementNS(NS, "svg"),
      defs = document.createElementNS(NS, "defs"),
      grad = document.createElementNS(NS, "linearGradient"),
      ring = document.createElementNS(NS, "ellipse");
    svg.setAttribute("class", "orbit_track");
    svg.setAttribute("aria-hidden", "true");
    grad.id = "orbit-track-fade";
    grad.setAttribute("x1", "0");
    grad.setAttribute("y1", "0");
    grad.setAttribute("x2", "0");
    grad.setAttribute("y2", "1");
    [["0", ".05"], ["0.5", ".14"], ["1", ".3"]].forEach(function (s) {
      var st = document.createElementNS(NS, "stop");
      st.setAttribute("offset", s[0]);
      st.setAttribute("stop-color", "#171412");
      st.setAttribute("stop-opacity", s[1]);
      grad.appendChild(st);
    });
    defs.appendChild(grad);
    svg.appendChild(defs);
    ring.setAttribute("fill", "none");
    ring.setAttribute("stroke", "url(#orbit-track-fade)");
    ring.setAttribute("stroke-width", "1");
    ring.setAttribute("vector-effect", "non-scaling-stroke");
    svg.appendChild(ring);
    el.insertBefore(svg, el.firstChild);
    el.classList.add("is-3d");

    function measure() {
      var W = el.clientWidth,
        zoom = mobile.matches ? 2.15 : tablet.matches ? 1.55 : 1,
        s = (W / 1440) * zoom,
        rx = 590 * s,
        ry = rx * (tablet.matches ? 0.3 : 0.56),
        grow = tablet.matches ? 1.3 : 1,
        H;
      if (tablet.matches) {
        H = Math.round(2 * ry + 300 * s);
        el.style.height = H + "px";
      } else {
        el.style.height = "";
        H = el.clientHeight;
      }
      g = { W: W, H: H, s: s, rx: rx, ry: ry, cx: W / 2, cy: H / 2 };
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      ring.setAttribute("cx", g.cx);
      ring.setAttribute("cy", g.cy);
      ring.setAttribute("rx", rx);
      ring.setAttribute("ry", ry);
      items.forEach(function (it, i) {
        it.style.width = (SIZES[i] || 120) * s * grow + "px";
      });
      place();
    }

    /* Position with transform only (no left/top layout per frame) and touch
       z-index only when it changes: both were heavy in Safari. */
    function place() {
      items.forEach(function (it, i) {
        var a = ((angle + 36 * i) * Math.PI) / 180,
          depth = -Math.cos(a), // -1 back (top), 1 front (bottom)
          t = (depth + 1) / 2,
          k = 0.62 + 0.5 * t,
          x = g.cx + g.rx * Math.sin(a),
          y = g.cy + g.ry * depth;
        if (!it._pos) { it.style.left = "0px"; it.style.top = "0px"; it._pos = 1; }
        it.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) translate(-50%,-50%) scale(" + k.toFixed(3) + ")";
        var o = (0.45 + 0.55 * Math.min(1, t * 1.6)).toFixed(2);
        if (it._o !== o) { it.style.opacity = o; it._o = o; }
        /* Back half stays under the text layer, front half goes over it. */
        var z = depth < 0 ? 0 : 1 + Math.round(t * 20);
        if (it._z !== z) { it.style.zIndex = z; it._z = z; }
      });
    }

    /* Speed follows scroll velocity: idle it drifts at BASE deg/ms, scrolling
       adds a push in the scroll direction that eases back to idle. */
    var BASE = 0.00375,
      v = BASE,
      lastY = window.scrollY;
    function tick(now) {
      if (!running) return;
      var dt = last ? Math.min(now - last, 64) : 16,
        y = window.scrollY,
        push = dt ? (y - lastY) / dt : 0;
      lastY = y;
      var target = BASE + Math.max(-0.12, Math.min(0.12, push * 0.045));
      v += (target - v) * Math.min(1, dt / (target === BASE ? 260 : 90));
      last && (angle = (angle + v * dt + 360) % 360);
      last = now;
      place();
      requestAnimationFrame(tick);
    }

    measure();
    var ro = null,
      io = null;
    "ResizeObserver" in window ? (ro = new ResizeObserver(measure)).observe(el.parentElement) : addEventListener("resize", measure);
    if (!reduce && "IntersectionObserver" in window)
      (io = new IntersectionObserver(function (e) {
        var on = e[0].isIntersecting;
        if (on && !running) {
          running = !0;
          last = 0;
          lastY = window.scrollY;
          requestAnimationFrame(tick);
        } else if (!on) running = !1;
      })).observe(el);
    return function () {
      running = !1;
      ro ? ro.disconnect() : removeEventListener("resize", measure);
      io && io.disconnect();
    };
  }
  inachPage(init);
})();
