/* Network world map. A dot grid of the world (dist/world-dots.json, built by
   tools/world-dots.py) is drawn on a canvas inside .map_visual, with one pin
   per member country. It opens on the whole world; "Europe" zooms in on most members. "Europe" / "World" chips, + / − buttons, dragging,
   double-click and trackpad pinch (ctrl + wheel) move the view; a normal
   wheel keeps scrolling the page. Pins are real buttons, so the tooltip with
   the member organisations works with mouse, touch and keyboard. If the data
   can't load, the old Europe SVG stays. */
!(function () {
  var DATA = null, LOADING = null;
  var SRC = (document.currentScript && document.currentScript.src) || "";
  var STEP = Math.PI / 180, Y_TOP = miller(80);
  var VIEWS = {
    europe: { lon: [-12, 44], lat: [30, 71] },
    /* World opens a little zoomed in and anchored left (Alaska at the edge). */
    world: { lon: [-172, 92], lat: [-56, 80], left: true },
  };

  function miller(lat) {
    return 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * STEP));
  }
  function rowOf(lat) {
    return (Y_TOP - miller(lat)) / STEP;
  }
  function dataUrl() {
    var s = document.querySelector('script[src*="inach_assets@"]');
    var m = (SRC || (s && s.src) || "").match(/^(.*inach_assets@[^/]+)\//);
    return (m ? m[1] : "https://cdn.jsdelivr.net/gh/WESSELKRAMER/inach_assets@main") + "/dist/world-dots.json";
  }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    return (LOADING =
      LOADING ||
      fetch(dataUrl())
        .then(function (r) {
          if (!r.ok) throw r.status;
          return r.json();
        })
        .then(function (d) {
          return members().then(
            function (list) {
              var pins = pinsFrom(d, list);
              if (pins.length) d.pins = pins;
              return (DATA = d);
            },
            function () {
              return (DATA = d);
            },
          );
        }));
  }

  /* Members come from the CMS list on /network (read from this page when it
     is the network page, otherwise fetched), so the map follows the CMS.
     The pins baked into world-dots.json are only a fallback. */
  function readMembers(doc) {
    return [].slice.call(doc.querySelectorAll("[data-members-grid] > [role=listitem]")).map(function (li) {
      var n = li.querySelector(".heading-s"),
        c = li.querySelector(".content_card_meta .label"),
        a = li.querySelector("a[href]");
      return { name: n ? n.textContent.trim() : "", country: c ? c.textContent.trim() : "", url: a ? a.href : "" };
    }).filter(function (m) {
      return m.name && m.country;
    });
  }
  var FETCHED;
  function members() {
    var here = readMembers(document);
    if (here.length) return Promise.resolve(here);
    return (FETCHED = FETCHED || fetch("/network", { credentials: "same-origin" })
      .then(function (r) {
        if (!r.ok) throw r.status;
        return r.text();
      })
      .then(function (h) {
        return readMembers(new DOMParser().parseFromString(h, "text/html"));
      })
      .catch(function (e) {
        FETCHED = null;
        throw e;
      }));
  }
  var ALIAS = { "the netherlands": "Netherlands", czechia: "Czech Republic", macedonia: "North Macedonia", congo: "DR Congo",
    "democratic republic of the congo": "DR Congo", "bosnia and herzegovina": "Bosnia and Herz.", usa: "United States of America",
    "united states": "United States of America", uk: "United Kingdom", "great britain": "United Kingdom" };
  function pinsFrom(D, list) {
    var pos = D.pos;
    if (!pos || !list.length) return [];
    var lower = {};
    Object.keys(pos).forEach(function (k) {
      lower[k.toLowerCase()] = k;
    });
    var by = {}, order = [];
    list.forEach(function (m) {
      var key = m.country.toLowerCase();
      var name = pos[m.country] ? m.country : lower[key] || ALIAS[key];
      if (!name || !pos[name]) {
        console.warn("[inach] map: unknown country", m.country);
        return;
      }
      if (!by[name]) {
        by[name] = [];
        order.push(name);
      }
      by[name].push([m.name, m.url]);
    });
    return order.sort().map(function (name) {
      var p = pos[name];
      /* Tiny countries can fall between grid points: give them one dot. */
      if (!D.runs.some(function (r) { return r[3] == p[2]; }))
        D.runs.push([Math.max(0, Math.round(p[1] - 0.5)), Math.floor(p[0]), 1, p[2]]);
      return { c: p[2], n: name, x: p[0], y: p[1], o: by[name] };
    });
  }

  window.inachWorldData = load;
  /* Member and country totals from the CMS, for the key-number counters. */
  window.inachMemberStats = function () {
    return members().then(function (list) {
      var c = {};
      list.forEach(function (m) {
        var k = m.country.toLowerCase();
        c[(ALIAS[k] || k).toLowerCase()] = 1;
      });
      return { members: list.length, countries: Object.keys(c).length };
    });
  };

  var PLUS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>';
  var MINUS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12" stroke="currentColor" stroke-width="1.6" fill="none"/></svg>';

  function init(root) {
    var box = (root || document).querySelector(".map_visual");
    var tip = box && box.querySelector(".map_tooltip");
    var img = box && box.querySelector(".map_image");
    if (!box || !tip || !window.fetch) return;

    /* Take the SVG out now, so the old intro (23-map-intro.js) skips it. */
    if (img) img.remove();
    box.classList.add("is-world");
    var dead = false, cleanup = [];
    load().then(
      function (d) {
        if (!dead) cleanup.push(build(box, tip, d));
      },
      function () {
        box.classList.remove("is-world");
        if (img && !dead) box.insertBefore(img, box.firstChild);
      },
    );
    return function () {
      dead = true;
      cleanup.forEach(function (f) {
        f && f();
      });
    };
  }

  function build(box, tip, D) {
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var cv = document.createElement("canvas");
    cv.className = "map_world";
    cv.setAttribute("role", "img");
    cv.setAttribute("aria-label", "World map with INACH member countries");
    box.insertBefore(cv, box.firstChild);
    var ctx = cv.getContext("2d");

    var titleEl = tip.querySelector(".map_tooltip_title");
    tip.id = "map-tip";
    [].slice.call(tip.children).forEach(function (c) {
      if (c !== titleEl) c.remove();
    });
    var metaEl = document.createElement("p");
    metaEl.className = "map_tooltip_meta";
    var listEl = document.createElement("div");
    listEl.className = "map_tooltip_list";
    tip.appendChild(metaEl);
    tip.appendChild(listEl);

    /* Controls */
    var ui = document.createElement("div");
    ui.className = "map_controls";
    ui.innerHTML =
      '<div class="map_views" role="group" aria-label="Map view">' +
      '<button type="button" class="map_view" data-view="europe">Europe</button>' +
      '<button type="button" class="map_view" data-view="world">World</button></div>' +
      '<div class="map_zoom"><button type="button" class="map_zoom_btn" data-z="1.6" aria-label="Zoom in">' + PLUS +
      '</button><button type="button" class="map_zoom_btn" data-z="0.625" aria-label="Zoom out">' + MINUS + "</button></div>";
    box.appendChild(ui);
    var chips = [].slice.call(ui.querySelectorAll(".map_view"));
    chips.forEach(function (c) {
      c.setAttribute("aria-pressed", c.dataset.view === "world");
      c.classList.toggle("is-active", c.dataset.view === "world");
    });

    /* Pins */
    var pins = D.pins.map(function (p) {
      var b = document.createElement("button");
      var n = p.o.length;
      b.type = "button";
      b.className = "map_pin";
      b.setAttribute("aria-label", p.n + ": " + n + " member organisation" + (n > 1 ? "s" : ""));
      b.setAttribute("aria-describedby", "map-tip");
      b.addEventListener("mouseenter", function () { show(p); });
      b.addEventListener("focus", function () { show(p); });
      b.addEventListener("click", function (e) { e.stopPropagation(); show(p); });
      b.addEventListener("mouseleave", function () { hide(250); });
      b.addEventListener("blur", function () { hide(250); });
      box.insertBefore(b, tip);
      p.el = b;
      p.t = 0;
      return p;
    });

    /* View state: centre (cx, cy) in grid units, k = pixels per grid unit. */
    var W = 0, H = 0, dpr = 1, cx = 180, cy = D.rows / 2, k = 1;
    var colors = {};
    function readColors() {
      var cs = getComputedStyle(box);
      colors.dot = cs.getPropertyValue("--map-dot").trim() || "#a2948a";
      colors.pin = cs.getPropertyValue("--map-pin").trim() || "#7f6be8";
      colors.ring = cs.getPropertyValue("--map-ring").trim() || "#faf5e7";
    }
    function rectOf(name) {
      var v = VIEWS[name];
      return { x0: v.lon[0] + 180, x1: v.lon[1] + 180, y0: rowOf(v.lat[1]), y1: rowOf(v.lat[0]) };
    }
    function kMin() {
      return Math.min(W / 360, H / D.rows);
    }
    function kMax() {
      return W / 22;
    }
    function fit(name) {
      var r = rectOf(name);
      var kk = Math.min(W / (r.x1 - r.x0), H / (r.y1 - r.y0));
      /* Left-anchored views fill the height and run off the right edge;
         lon[1] is only the minimum that must stay visible (Europe, Africa). */
      var x = VIEWS[name].left ? r.x0 + W / 2 / kk : (r.x0 + r.x1) / 2;
      return clampView(x, (r.y0 + r.y1) / 2, kk);
    }
    function clampView(x, y, kk) {
      kk = Math.max(kMin(), Math.min(kMax(), kk));
      var hw = W / 2 / kk, hh = H / 2 / kk;
      x = 360 <= 2 * hw ? 180 : Math.max(hw, Math.min(360 - hw, x));
      y = D.rows <= 2 * hh ? D.rows / 2 : Math.max(hh, Math.min(D.rows - hh, y));
      return { x: x, y: y, k: kk };
    }
    function set(v) {
      cx = v.x; cy = v.y; k = v.k;
    }

    function size() {
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !h || (w === W && h === H)) return false;
      var first = !W;
      var old = { x: cx, y: cy, k: k, w: W };
      W = w; H = h;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      if (first) set(fit("world"));
      else set(clampView(old.x, old.y, (old.k * W) / old.w));
      return true;
    }

    /* Drawing */
    var introAt = 0, INTRO = reduce ? 0 : 900;
    function draw(now) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!introAt) return;
      var el = now - introAt;
      var stride = k >= 7 ? 1 : k >= 3.2 ? 2 : 3;
      var sp = k * stride;
      var r = Math.max(0.8, Math.min(sp * 0.26, 5.5));
      var x0 = cx - W / 2 / k, y0 = cy - H / 2 / k;
      var ox = W / 2, oy = H / 2, maxD = Math.hypot(ox, oy);
      ctx.fillStyle = colors.dot;
      var intro = el < INTRO + 400;
      if (!intro) ctx.beginPath();
      var runs = D.runs;
      for (var i = 0; i < runs.length; i++) {
        var run = runs[i], row = run[0];
        if (row % stride) continue;
        var sy = (row + 0.5 - y0) * k;
        if (sy < -4 || sy > H + 4) continue;
        var c = run[1] + ((stride - (run[1] % stride)) % stride), end = run[1] + run[2];
        for (; c < end; c += stride) {
          var sx = (c + 0.5 - x0) * k;
          if (sx < -4) continue;
          if (sx > W + 4) break;
          if (intro) {
            var d = Math.hypot(sx - ox, sy - oy) / maxD;
            var a = (el - d * INTRO - ((c * 7 + row * 13) % 9) * 12) / 300;
            if (a <= 0) continue;
            ctx.globalAlpha = a >= 1 ? 1 : a;
            ctx.beginPath();
            ctx.arc(sx, sy, r * (a >= 1 ? 1 : 0.5 + 0.5 * a), 0, 6.2832);
            ctx.fill();
          } else {
            ctx.moveTo(sx + r, sy);
            ctx.arc(sx, sy, r, 0, 6.2832);
          }
        }
      }
      if (!intro) ctx.fill();
      ctx.globalAlpha = 1;

      /* Pins: pop in after the dots, small when zoomed out. */
      /* Pins grow ~2px when zoomed out (world view) so they read against the dots. */
      var kw = fit("world").k;
      /* On narrow maps (phones) pins stay small, or Europe turns into one blob. */
      var wide = Math.max(0, Math.min(1, (W - 480) / 480));
      var pr = Math.max(1.8 + 0.8 * wide, Math.min(k * 0.6, 6)) + 2 * wide * Math.max(0, Math.min(1, (kw * 1.8 - k) / (kw * 0.8)));
      for (var j = 0; j < pins.length; j++) {
        var p = pins[j];
        var px = (p.x - x0) * k, py = (p.y - y0) * k;
        var on = px > -10 && px < W + 10 && py > -10 && py < H + 10;
        p.el.style.left = px + "px";
        p.el.style.top = py + "px";
        p.el.style.visibility = on ? "" : "hidden";
        p.sx = px; p.sy = py;
        if (!on) continue;
        var u = reduce ? 1 : Math.min(1, Math.max(0, (el - INTRO * 0.6 - j * 25) / 420));
        if (!u) continue;
        var s = u >= 1 ? 1 : backOut(u);
        var rr = (pr + Math.min(p.o.length - 1, 2) * (pr / 6)) * s;
        ctx.beginPath();
        ctx.arc(px, py, rr + Math.max(1, pr / 3), 0, 6.2832);
        ctx.fillStyle = colors.ring;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, rr, 0, 6.2832);
        ctx.fillStyle = colors.pin;
        ctx.fill();
      }
      if (tipPin) placeTip();
      return intro || el < INTRO + pins.length * 25 + 500;
    }
    function backOut(t) {
      t -= 1;
      return t * t * (4.2 * t + 3.2) + 1;
    }

    var raf = 0, anim = null;
    function frame(now) {
      raf = 0;
      var more = false;
      if (anim) {
        var t = Math.min(1, (now - anim.t0) / anim.dur);
        var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        set({
          x: anim.a.x + (anim.b.x - anim.a.x) * e,
          y: anim.a.y + (anim.b.y - anim.a.y) * e,
          k: Math.exp(Math.log(anim.a.k) + (Math.log(anim.b.k) - Math.log(anim.a.k)) * e),
        });
        if (t < 1) more = true;
        else anim = null;
      }
      if (draw(now)) more = true;
      if (more) tick();
    }
    function tick() {
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function go(v, dur) {
      if (reduce || !dur) {
        anim = null;
        set(v);
      } else anim = { a: { x: cx, y: cy, k: k }, b: v, t0: performance.now(), dur: dur };
      tick();
    }
    function view(name, dur) {
      cancelAuto();
      hide();
      go(fit(name), dur == null ? 900 : dur);
      chips.forEach(function (c) {
        c.classList.toggle("is-active", c.dataset.view === name);
        c.setAttribute("aria-pressed", c.dataset.view === name);
      });
    }
    function manual() {
      cancelAuto();
      chips.forEach(function (c) {
        c.classList.remove("is-active");
        c.setAttribute("aria-pressed", "false");
      });
    }
    function zoomAt(px, py, f, dur) {
      manual();
      hide();
      var wx = cx + (px - W / 2) / k, wy = cy + (py - H / 2) / k;
      var nk = Math.max(kMin(), Math.min(kMax(), k * f));
      go(clampView(wx - (px - W / 2) / nk, wy - (py - H / 2) / nk, nk), dur);
    }

    /* Tooltip */
    var tipPin = null, hideT = 0;
    function show(p) {
      clearTimeout(hideT);
      if (tipPin && tipPin !== p) tipPin.el.classList.remove("is-active");
      tipPin = p;
      p.el.classList.add("is-active");
      titleEl.textContent = p.n;
      metaEl.textContent = p.o.length + " member organisation" + (p.o.length > 1 ? "s" : "");
      listEl.textContent = "";
      p.o.forEach(function (o) {
        var a = document.createElement("a");
        a.className = "map_tooltip_link";
        a.href = o[1];
        a.target = "_blank";
        a.rel = "noopener";
        a.setAttribute("data-arrow", "");
        a.textContent = o[0];
        listEl.appendChild(a);
      });
      placeTip();
      tip.classList.add("is-visible");
    }
    function placeTip() {
      tip.style.left = tipPin.sx + "px";
      tip.style.top = tipPin.sy + "px";
      tip.classList.toggle("is-left", tip.offsetWidth + 18 > W - tipPin.sx);
    }
    function hide(ms) {
      clearTimeout(hideT);
      hideT = setTimeout(function () {
        tip.classList.remove("is-visible");
        if (tipPin) tipPin.el.classList.remove("is-active");
        tipPin = null;
      }, ms || 0);
    }
    function onTipEnter() { clearTimeout(hideT); }
    function onTipLeave() { hide(250); }
    function onDocClick(e) {
      if (!tip.contains(e.target)) hide();
    }
    function onKey(e) {
      if (e.key === "Escape" && tipPin) {
        var el = tipPin.el;
        hide();
        el.focus();
      }
    }
    tip.addEventListener("mouseenter", onTipEnter);
    tip.addEventListener("mouseleave", onTipLeave);
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);

    /* Input */
    ui.addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (!b) return;
      e.stopPropagation();
      if (b.dataset.view) view(b.dataset.view);
      else zoomAt(W / 2, H / 2, +b.dataset.z, 450);
    });
    var drag = null;
    cv.addEventListener("pointerdown", function (e) {
      if (e.button) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    });
    cv.addEventListener("pointermove", function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        manual();
        hide();
        anim = null;
        try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        box.classList.add("is-dragging");
      }
      drag.x = e.clientX;
      drag.y = e.clientY;
      set(clampView(cx - dx / k, cy - dy / k, k));
      tick();
    });
    function endDrag() {
      drag = null;
      box.classList.remove("is-dragging");
    }
    cv.addEventListener("pointerup", endDrag);
    cv.addEventListener("pointercancel", endDrag);
    cv.addEventListener("dblclick", function (e) {
      var r = cv.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, e.shiftKey ? 0.5 : 2, 450);
    });
    /* Only trackpad pinch (ctrl + wheel) zooms; plain wheel scrolls the page. */
    function onWheel(e) {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      var r = cv.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01), 0);
    }
    cv.addEventListener("wheel", onWheel, { passive: false });

    /* Theme switch → new colours. */
    var mo = new MutationObserver(function () {
      readColors();
      tick();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    var ro = new ResizeObserver(function () {
      if (size()) tick();
    });
    ro.observe(box);

    /* Intro: the dots ripple in on the world view; pins pop after. */
    var autoT = 0;
    function cancelAuto() {
      clearTimeout(autoT);
      autoT = 0;
    }
    readColors();
    size();
    var io = new IntersectionObserver(
      function (en) {
        if (!en[0].isIntersecting || introAt) return;
        io.disconnect();
        introAt = performance.now();

        tick();
      },
      { threshold: 0.35 },
    );
    io.observe(box);

    return function () {
      cancelAuto();
      clearTimeout(hideT);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }

  inachPage(init);
})();
