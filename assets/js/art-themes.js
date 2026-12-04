/*
 * Art themes for the personal site.
 *   fusion   融 — a scrolling hand-scroll: starry sky -> moonlit ink -> blue-green peaks
 *   night    星 — deep blue-violet starfield
 *   ink      墨 — ink wash on rice paper
 *   shanshui 青 — mineral blue-green landscape on silk
 * All artwork is generated here (SVG + canvas); no image files.
 */
(function () {
  "use strict";

  var THEMES = ["fusion", "night", "ink", "shanshui"];
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";

  /* ---------- seeded randomness so the painting is the same on every visit ---------- */
  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function el(name, attrs, parent) {
    var n = document.createElementNS(SVGNS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  /* Rolling ridge by midpoint displacement. */
  function softRidge(seed, base, amp, rough) {
    var r = rng(seed), n = 64, pts = new Array(n + 1);
    pts[0] = base - r() * amp; pts[n] = base - r() * amp;
    (function split(a, b, d) {
      if (b - a < 2) return;
      var m = (a + b) >> 1;
      pts[m] = (pts[a] + pts[b]) / 2 + (r() - 0.5) * d;
      split(a, m, d * rough); split(m, b, d * rough);
    })(0, n, amp * 2);
    return pts.map(function (y, i) { return [(i / n) * 1700 - 50, y]; });
  }

  /* Steep peaks in the 青绿 manner: sum of sharp cones. */
  function peakRidge(seed, base, amp, count) {
    var r = rng(seed), peaks = [], pts = [];
    for (var i = 0; i < count; i++) {
      peaks.push({ x: r() * 1700 - 50, h: amp * (0.45 + r() * 0.55), w: 90 + r() * 170 });
    }
    for (var x = -50; x <= 1650; x += 10) {
      var y = 0;
      for (var j = 0; j < peaks.length; j++) {
        var p = peaks[j], d = Math.abs(x - p.x) / p.w;
        if (d < 1) y = Math.max(y, p.h * Math.pow(1 - d, 1.6));
      }
      y += Math.sin(x * 0.05 + seed) * 4 + (r() - 0.5) * 5;
      pts.push([x, base - y]);
    }
    return pts;
  }

  function line(pts) {
    return pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join(" ");
  }
  function area(pts) { return line(pts) + " L1650 950 L-50 950 Z"; }

  function buildMountains(svg) {
    var defs = el("defs", {}, svg);

    // Brushy, bleeding edge for ink mountains.
    var f = el("filter", { id: "ink-edge", x: "-5%", y: "-20%", width: "110%", height: "140%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.012 0.05", numOctaves: "3", seed: "7", result: "n" }, f);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "18", xChannelSelector: "R", yChannelSelector: "G" }, f);
    var fb = el("filter", { id: "ink-far", x: "-5%", y: "-20%", width: "110%", height: "140%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.01 0.04", numOctaves: "2", seed: "3", result: "n" }, fb);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "26", result: "d" }, fb);
    el("feGaussianBlur", { in: "d", stdDeviation: "3" }, fb);
    var fm = el("filter", { id: "mist", x: "-20%", y: "-200%", width: "140%", height: "500%" }, defs);
    el("feGaussianBlur", { stdDeviation: "18" }, fm);

    function grad(id, stops) {
      var g = el("linearGradient", { id: id, x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
      stops.forEach(function (s) { el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] == null ? 1 : s[2] }, g); });
    }
    // Ink: dense at the ridge, fading into paper (留白).
    grad("g-ink-1", [["0", "#111", 0.92], ["0.35", "#2a2a2a", 0.55], ["1", "#444", 0]]);
    grad("g-ink-2", [["0", "#333", 0.6], ["0.5", "#555", 0.25], ["1", "#777", 0]]);
    grad("g-ink-3", [["0", "#666", 0.4], ["0.6", "#888", 0.1], ["1", "#999", 0]]);
    // 青绿: azurite peaks, malachite slopes, ochre feet.
    grad("g-qing-1", [["0", "#16506b"], ["0.3", "#1f7a68"], ["0.75", "#4f9a6c"], ["1", "#b89356"]]);
    grad("g-qing-2", [["0", "#2b6f8a"], ["0.45", "#3f9a83"], ["1", "#c9ab72"]]);
    grad("g-qing-3", [["0", "#6fa7b0"], ["0.6", "#8fbfa8"], ["1", "#d9c79a", 0.2]]);
    // Night silhouettes.
    grad("g-night-1", [["0", "#1d1650"], ["1", "#0a0822"]]);
    grad("g-night-2", [["0", "#2b2366"], ["1", "#120e35"]]);

    var night = el("g", { class: "m-night" }, svg);
    el("path", { d: area(softRidge(11, 690, 110, 0.55)), fill: "url(#g-night-2)", class: "layer far" }, night);
    el("path", { d: area(softRidge(5, 790, 90, 0.5)), fill: "url(#g-night-1)", class: "layer near" }, night);

    var ink = el("g", { class: "m-ink" }, svg);
    el("path", { d: area(softRidge(21, 560, 170, 0.58)), fill: "url(#g-ink-3)", filter: "url(#ink-far)", class: "layer far" }, ink);
    el("ellipse", { cx: "500", cy: "650", rx: "700", ry: "40", filter: "url(#mist)", class: "mist" }, ink);
    el("path", { d: area(softRidge(8, 680, 200, 0.6)), fill: "url(#g-ink-2)", filter: "url(#ink-edge)", class: "layer mid" }, ink);
    el("ellipse", { cx: "1100", cy: "760", rx: "650", ry: "36", filter: "url(#mist)", class: "mist" }, ink);
    el("path", { d: area(softRidge(42, 840, 160, 0.62)), fill: "url(#g-ink-1)", filter: "url(#ink-edge)", class: "layer near" }, ink);

    var qing = el("g", { class: "m-qing" }, svg);
    var q3 = peakRidge(3, 600, 260, 9), q2 = peakRidge(17, 720, 300, 7), q1 = peakRidge(29, 860, 260, 6);
    el("path", { d: area(q3), fill: "url(#g-qing-3)", class: "layer far" }, qing);
    el("ellipse", { cx: "800", cy: "640", rx: "900", ry: "45", filter: "url(#mist)", class: "mist" }, qing);
    el("path", { d: area(q2), fill: "url(#g-qing-2)", class: "layer mid" }, qing);
    el("path", { d: line(q2), fill: "none", stroke: "#c9a24a", "stroke-width": "1.4", "stroke-opacity": "0.8", class: "layer mid gold" }, qing);
    el("ellipse", { cx: "400", cy: "790", rx: "700", ry: "40", filter: "url(#mist)", class: "mist" }, qing);
    el("path", { d: area(q1), fill: "url(#g-qing-1)", class: "layer near" }, qing);
    el("path", { d: line(q1), fill: "none", stroke: "#d8b45a", "stroke-width": "1.8", class: "layer near gold" }, qing);
  }

  /* ---------- particles: stars (星), ink motes (墨), gold flecks (泥金) ---------- */
  var canvas = document.getElementById("art-particles");
  var ctx = canvas && canvas.getContext("2d");
  var W = 0, H = 0, DPR = 1, parts = [], effects = [], shooting = null, nextShoot = 0;
  var scrollP = 0, theme = root.dataset.art || "fusion", running = false;

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * DPR; canvas.height = H * DPR;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var n = Math.min(260, Math.round((W * H) / 7000));
    var r = rng(99);
    parts = [];
    for (var i = 0; i < n; i++) {
      parts.push({
        x: r() * W, y: r() * H,
        star: r() < 0.62,
        size: Math.pow(r(), 3) * 1.8 + 0.35,
        phase: r() * Math.PI * 2,
        tw: 0.6 + r() * 1.8,
        vx: (r() - 0.5) * 0.12, vy: (r() - 0.3) * 0.12,
        rot: r() * Math.PI,
        hue: r()
      });
    }
    if (reduceMotion) draw(0);
  }

  // How strongly each element shows in the current theme.
  function weights() {
    switch (theme) {
      case "night": return { star: 1, fleck: 0, mote: 0 };
      case "ink": return { star: 0, fleck: 0, mote: 1 };
      case "shanshui": return { star: 0, fleck: 1, mote: 0 };
      default: { // fusion follows the scroll: stars give way to gold
        var p = scrollP;
        return { star: Math.max(0, 1 - p * 1.4), fleck: Math.min(1, Math.max(0, p * 1.6 - 0.3)), mote: 0 };
      }
    }
  }

  function draw(t) {
    var w = weights();
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (!reduceMotion) {
        p.x += p.vx * (p.star ? 0.15 : 1); p.y += p.vy * (p.star ? 0.15 : 1) + (p.star ? 0 : 0.05);
        if (p.x < -5) p.x = W + 5; else if (p.x > W + 5) p.x = -5;
        if (p.y < -5) p.y = H + 5; else if (p.y > H + 5) p.y = -5;
      }
      var tw = 0.55 + 0.45 * Math.sin(t / 1000 * p.tw + p.phase);
      if (p.star && w.star > 0) {
        var a = w.star * tw * (p.y < H * 0.75 ? 1 : 0.4);
        var c = p.hue < 0.6 ? "236,232,255" : p.hue < 0.85 ? "196,182,255" : "255,226,160";
        ctx.fillStyle = "rgba(" + c + "," + a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill();
        if (p.size > 1.4) { // a soft cross glint on the brightest stars
          ctx.strokeStyle = "rgba(" + c + "," + (a * 0.35).toFixed(3) + ")";
          ctx.lineWidth = 0.6; ctx.beginPath();
          ctx.moveTo(p.x - p.size * 4, p.y); ctx.lineTo(p.x + p.size * 4, p.y);
          ctx.moveTo(p.x, p.y - p.size * 4); ctx.lineTo(p.x, p.y + p.size * 4); ctx.stroke();
        }
      }
      if (!p.star && w.fleck > 0) {
        var g = w.fleck * (0.35 + 0.65 * tw);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + t / 4000 * p.tw);
        ctx.fillStyle = "rgba(214,176,86," + (g * 0.85).toFixed(3) + ")";
        ctx.fillRect(-p.size * 1.4, -p.size * 0.5, p.size * 2.8, p.size);
        ctx.restore();
      }
      if (!p.star && w.mote > 0) {
        var r = p.size * 5 + 2;
        var grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
        grd.addColorStop(0, "rgba(30,30,30," + (0.16 * w.mote * (0.6 + 0.4 * tw)).toFixed(3) + ")");
        grd.addColorStop(1, "rgba(30,30,30,0)");
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 6.283); ctx.fill();
      }
    }

    // Shooting star, now and then, when the sky is dark.
    if (!reduceMotion && w.star > 0.5) {
      if (!shooting && t > nextShoot) {
        shooting = { x: Math.random() * W * 0.7 + W * 0.2, y: Math.random() * H * 0.3, life: 0 };
        nextShoot = t + 5000 + Math.random() * 9000;
      }
      if (shooting) {
        var s = shooting, len = 120, k = s.life / 60;
        var hx = s.x - k * 420, hy = s.y + k * 180;
        var gl = ctx.createLinearGradient(hx, hy, hx + len, hy - len * 0.43);
        gl.addColorStop(0, "rgba(255,255,255," + (0.9 * (1 - k)).toFixed(3) + ")");
        gl.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = gl; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + len, hy - len * 0.43); ctx.stroke();
        if (++s.life > 60) shooting = null;
      }
    }

    // Click effects: ink bloom / starburst / gold ripple.
    for (var e = effects.length - 1; e >= 0; e--) {
      var fx = effects[e], k2 = fx.life / fx.max;
      if (fx.kind === "ink") {
        for (var b = 0; b < fx.blobs.length; b++) {
          var bl = fx.blobs[b], rr = bl.r * (0.3 + Math.sqrt(k2) * 1.2);
          var gi = ctx.createRadialGradient(fx.x + bl.dx * k2, fx.y + bl.dy * k2, 0, fx.x + bl.dx * k2, fx.y + bl.dy * k2, rr);
          gi.addColorStop(0, "rgba(20,20,20," + (0.28 * (1 - k2)).toFixed(3) + ")");
          gi.addColorStop(0.7, "rgba(20,20,20," + (0.12 * (1 - k2)).toFixed(3) + ")");
          gi.addColorStop(1, "rgba(20,20,20,0)");
          ctx.fillStyle = gi; ctx.beginPath(); ctx.arc(fx.x + bl.dx * k2, fx.y + bl.dy * k2, rr, 0, 6.283); ctx.fill();
        }
      } else if (fx.kind === "star") {
        for (var q = 0; q < 10; q++) {
          var ang = q / 10 * 6.283 + fx.spin, d = k2 * 46;
          ctx.fillStyle = "rgba(220,210,255," + (1 - k2).toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(fx.x + Math.cos(ang) * d, fx.y + Math.sin(ang) * d, 1.4 * (1 - k2) + 0.3, 0, 6.283); ctx.fill();
        }
      } else {
        for (var ring = 0; ring < 3; ring++) {
          var kr = k2 - ring * 0.15; if (kr <= 0) continue;
          ctx.strokeStyle = "rgba(201,162,74," + (0.7 * (1 - kr)).toFixed(3) + ")";
          ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(fx.x, fx.y, kr * 70, kr * 26, 0, 0, 6.283); ctx.stroke();
        }
      }
      if (++fx.life > fx.max) effects.splice(e, 1);
    }
  }

  function loop(t) {
    if (!running) return;
    draw(t);
    requestAnimationFrame(loop);
  }
  function start() { if (!running && !reduceMotion && !document.hidden) { running = true; requestAnimationFrame(loop); } }
  function stop() { running = false; }

  /* ---------- scroll -> --p (drives the fusion hand-scroll and parallax) ---------- */
  function onScroll() {
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollP = Math.min(1, Math.max(0, window.scrollY / max));
    root.style.setProperty("--p", scrollP.toFixed(4));
    if (reduceMotion) draw(0);
  }

  /* ---------- theme switching ---------- */
  var buttons = document.querySelectorAll("#art-switcher button");

  function apply(t) {
    theme = t;
    root.dataset.art = t;
    var dark = t === "night" || t === "fusion";
    if (window.hbb) { dark ? window.hbb.setDarkTheme() : window.hbb.setLightTheme(); }
    else { root.classList.toggle("dark", dark); root.style.colorScheme = dark ? "dark" : "light"; }
    try {
      localStorage.setItem("art-theme", t);
      localStorage.setItem("wc-color-theme", dark ? "dark" : "light");
    } catch (e) {}
    buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.theme === t)); });
    if (reduceMotion) draw(0);
  }

  // Ink-bleed reveal from the seal that was pressed.
  function switchTo(t, x, y) {
    if (t === theme) return;
    if (!document.startViewTransition || reduceMotion) { apply(t); return; }
    var r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 120;
    root.style.setProperty("--vx", x + "px");
    root.style.setProperty("--vy", y + "px");
    var vt = document.startViewTransition(function () { apply(t); });
    vt.ready.then(function () {
      root.animate({ "--vr": ["0px", r + "px"] }, {
        duration: 1100, easing: "cubic-bezier(.55,0,.25,1)", pseudoElement: "::view-transition-new(root)"
      });
    }).catch(function () {});
  }

  buttons.forEach(function (b) {
    b.addEventListener("click", function () {
      var rect = b.getBoundingClientRect();
      switchTo(b.dataset.theme, rect.left + rect.width / 2, rect.top + rect.height / 2);
    });
  });

  // Keyboard: Alt+1..4 cycles styles.
  document.addEventListener("keydown", function (e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    var i = ["1", "2", "3", "4"].indexOf(e.key);
    if (i >= 0) { switchTo(THEMES[i], W - 40, H - 40); e.preventDefault(); }
  });

  // Click on empty space leaves a mark in the current medium.
  document.addEventListener("pointerdown", function (e) {
    if (reduceMotion || e.button !== 0) return;
    if (e.target.closest("a,button,input,textarea,select,label,summary,[role=button],img,svg,pre,code,p,li,h1,h2,h3,h4,td")) return;
    var kind = theme === "ink" ? "ink" : theme === "night" ? "star" : theme === "shanshui" ? "gold" : (scrollP < 0.5 ? "star" : "gold");
    var fx = { x: e.clientX, y: e.clientY, life: 0, max: kind === "ink" ? 110 : 55, kind: kind, spin: Math.random() * 6 };
    if (kind === "ink") {
      fx.blobs = [];
      for (var i = 0; i < 7; i++) fx.blobs.push({ r: 14 + Math.random() * 26, dx: (Math.random() - 0.5) * 50, dy: (Math.random() - 0.5) * 50 });
    }
    effects.push(fx);
  });

  /* ---------- hero inscription (题跋) ---------- */
  function addInscription() {
    var hero = document.querySelector(".blox-resume-biography-3");
    if (!hero || hero.querySelector(".art-inscription")) return;
    var d = document.createElement("div");
    d.className = "art-inscription";
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = '<span class="art-poem"></span><span class="art-seal"></span>';
    hero.appendChild(d);
  }

  /* ---------- go ---------- */
  var svg = document.getElementById("art-mountains");
  if (svg) buildMountains(svg);
  addInscription();
  apply(THEMES.indexOf(theme) >= 0 ? theme : "fusion");
  if (canvas && ctx) {
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    start();
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
