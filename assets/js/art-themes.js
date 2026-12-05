/*
 * Art styles for the personal site. Every picture here is drawn in code.
 *
 *   ink      墨  ink wash on rice paper
 *   night    星  starry night, composed like Ma Yuan's "one corner": a cliff and an old pine
 *               in the lower left, the rest of the picture left to the sky
 *   shanshui 青  blue-green landscape built from grains of mineral pigment: azurite on
 *               the peaks, malachite on the slopes, a glint of gold, on silk
 *   snow     雪  snow, drawn only with particles: far ridges stippled out of settled snow,
 *               flakes falling at three depths, a few plum petals in the wind
 *   fusion   融  one hand-scroll that unrolls as you scroll: night -> moonlit ink -> blue-green (default)
 */
(function () {
  "use strict";

  var THEMES = ["ink", "night", "shanshui", "snow", "fusion"];
  var DARK = { night: true, fusion: true };
  var root = document.documentElement;
  var isZh = /^zh/i.test(root.lang || "");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SVGNS = "http://www.w3.org/2000/svg";

  var LABELS = {
    ink: { glyph: "墨", en: "Ink wash", zh: "水墨" },
    night: { glyph: "星", en: "Starry night", zh: "星空" },
    shanshui: { glyph: "青", en: "Blue-green landscape", zh: "青绿山水" },
    snow: { glyph: "雪", en: "Snow scene", zh: "雪景" },
    fusion: { glyph: "融", en: "Fusion: night to ink to blue-green", zh: "融：星空入墨，化作青山" }
  };

  /* ---------- helpers ---------- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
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
  function f1(n) { return Math.round(n * 10) / 10; }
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
  function line(pts) { return pts.map(function (p, i) { return (i ? "L" : "M") + f1(p[0]) + " " + f1(p[1]); }).join(" "); }
  function area(pts) { return line(pts) + " L1650 950 L-50 950 Z"; }
  // Jittered outline through waypoints, for rocks and cliffs.
  function crag(points, seed, jitter) {
    var r = rng(seed), out = [];
    for (var i = 0; i < points.length - 1; i++) {
      var a = points[i], b = points[i + 1];
      var steps = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 18));
      for (var s = 0; s < steps; s++) {
        var t = s / steps;
        out.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * jitter, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * jitter]);
      }
    }
    out.push(points[points.length - 1]);
    return line(out) + " Z";
  }
  function grad(defs, id, stops) {
    var g = el("linearGradient", { id: id, x1: "0", y1: "0", x2: "0", y2: "1" }, defs);
    stops.forEach(function (s) { el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] == null ? 1 : s[2] }, g); });
  }
  function inside(pts, x, y) {
    var c = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      if ((pts[i][1] > y) !== (pts[j][1] > y) && x < (pts[j][0] - pts[i][0]) * (y - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c;
    }
    return c;
  }

  /* ---------- shared defs ---------- */
  function buildDefs(svg) {
    var defs = el("defs", {}, svg);
    var f = el("filter", { id: "ink-edge", x: "-5%", y: "-20%", width: "110%", height: "140%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.012 0.05", numOctaves: "3", seed: "7", result: "n" }, f);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "18", xChannelSelector: "R", yChannelSelector: "G" }, f);
    var fb = el("filter", { id: "ink-far", x: "-5%", y: "-20%", width: "110%", height: "140%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.01 0.04", numOctaves: "2", seed: "3", result: "n" }, fb);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "26", result: "d" }, fb);
    el("feGaussianBlur", { in: "d", stdDeviation: "3" }, fb);
    var fr = el("filter", { id: "brush", x: "-10%", y: "-10%", width: "120%", height: "120%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.08", numOctaves: "2", seed: "4", result: "n" }, fr);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "3" }, fr);
    var fm = el("filter", { id: "mist", x: "-20%", y: "-200%", width: "140%", height: "500%" }, defs);
    el("feGaussianBlur", { stdDeviation: "18" }, fm);
    return defs;
  }

  /* ---------- 墨 ink wash ---------- */
  function buildInk(svg, defs) {
    grad(defs, "g-ink-1", [["0", "#111", 0.92], ["0.35", "#2a2a2a", 0.55], ["1", "#444", 0]]);
    grad(defs, "g-ink-2", [["0", "#333", 0.6], ["0.5", "#555", 0.25], ["1", "#777", 0]]);
    grad(defs, "g-ink-3", [["0", "#666", 0.4], ["0.6", "#888", 0.1], ["1", "#999", 0]]);
    var g = el("g", { class: "m-ink" }, svg);
    el("path", { d: area(softRidge(21, 560, 170, 0.58)), fill: "url(#g-ink-3)", filter: "url(#ink-far)", class: "layer far" }, g);
    el("ellipse", { cx: "500", cy: "650", rx: "700", ry: "40", filter: "url(#mist)", class: "mist" }, g);
    el("path", { d: area(softRidge(8, 680, 200, 0.6)), fill: "url(#g-ink-2)", filter: "url(#ink-edge)", class: "layer mid" }, g);
    el("ellipse", { cx: "1100", cy: "760", rx: "650", ry: "36", filter: "url(#mist)", class: "mist" }, g);
    el("path", { d: area(softRidge(42, 840, 160, 0.62)), fill: "url(#g-ink-1)", filter: "url(#ink-edge)", class: "layer near" }, g);
  }

  /* ---------- 星 starry night ---------- */
  function pineCluster(g, cx, cy, w, r, color) {
    el("ellipse", { cx: f1(cx), cy: f1(cy + 2), rx: f1(w / 2), ry: f1(w / 7), fill: color, opacity: "0.95" }, g);
    var d = "";
    for (var i = 0; i < 22; i++) {
      var a = Math.PI + (i / 21) * Math.PI, len = w * (0.42 + r() * 0.18);
      var ox = cx + (r() - 0.5) * w * 0.3;
      d += "M" + f1(ox) + " " + f1(cy) + " L" + f1(ox + Math.cos(a) * len) + " " + f1(cy + Math.sin(a) * len * 0.42);
    }
    el("path", { d: d, stroke: color, "stroke-width": "1.3", "stroke-linecap": "round", fill: "none" }, g);
  }
  function buildNight(svg, defs) {
    grad(defs, "g-night-far", [["0", "#0a1830"], ["1", "#040b18"]]);
    grad(defs, "g-night-far2", [["0", "#1a3358"], ["0.6", "#10223f"], ["1", "#0a1830"]]);
    grad(defs, "g-cliff", [["0", "#0d1a33"], ["0.5", "#07101f"], ["1", "#030810"]]);
    var g = el("g", { class: "m-night" }, svg);
    // two ranges of distant mountains under the sky: the far one paler, the near one darker
    el("path", { d: area(peakRidge(23, 760, 230, 9)), fill: "url(#g-night-far2)", class: "layer far" }, g);
    el("path", { d: area(peakRidge(41, 840, 170, 7)), fill: "url(#g-night-far)", class: "layer mid" }, g);
    // the corner group sits low and to the left; the sky gets the rest of the picture
    var corner = el("g", { transform: "translate(-70 250) scale(0.78)" }, g);
    var cliff = el("g", { class: "layer near" }, corner);
    el("path", {
      d: crag([[-60, 950], [-60, 430], [30, 392], [110, 402], [180, 356], [250, 372], [330, 352], [410, 392], [470, 430],
        [455, 462], [405, 470], [420, 540], [470, 620], [520, 740], [610, 950]], 3, 9),
      fill: "url(#g-cliff)", filter: "url(#ink-edge)"
    }, cliff);
    var r = rng(8), tex = "";
    for (var i = 0; i < 26; i++) {
      var x = 20 + r() * 380, y = 420 + r() * 360;
      if (x > 330 + (y - 420) * 0.35) continue;
      tex += "M" + f1(x) + " " + f1(y) + " q" + f1(8 + r() * 10) + " " + f1(14 + r() * 18) + " " + f1(2 + r() * 6) + " " + f1(34 + r() * 30);
    }
    el("path", { d: tex, stroke: "#2c4870", "stroke-width": "1.4", fill: "none", opacity: "0.25", "stroke-linecap": "round", filter: "url(#brush)" }, cliff);

    // an old pine leaning out over the drop
    var pine = el("g", { class: "layer near" }, corner);
    var bark = "#030810";
    el("path", { d: "M318 360 C 330 318, 352 300, 392 292 C 440 282, 470 262, 520 232 C 560 210, 600 205, 640 214", stroke: bark, "stroke-width": "11", fill: "none", "stroke-linecap": "round" }, pine);
    el("path", { d: "M392 292 C 420 300, 452 318, 490 318", stroke: bark, "stroke-width": "5", fill: "none", "stroke-linecap": "round" }, pine);
    el("path", { d: "M470 262 C 470 240, 456 222, 440 208", stroke: bark, "stroke-width": "4.5", fill: "none", "stroke-linecap": "round" }, pine);
    el("path", { d: "M560 212 C 590 236, 620 250, 660 252", stroke: bark, "stroke-width": "4", fill: "none", "stroke-linecap": "round" }, pine);
    var pr = rng(15);
    [[640, 206, 120], [600, 196, 90], [520, 222, 96], [660, 246, 84], [492, 312, 92], [440, 200, 80], [395, 284, 70]]
      .forEach(function (c) { pineCluster(pine, c[0], c[1], c[2], pr, bark); });

    // a small figure under the pine, looking up
    var fig = el("g", { class: "layer near", fill: bark }, corner);
    el("circle", { cx: "262", cy: "353", r: "4.2" }, fig);
    el("path", { d: "M256 359 Q262 356 268 359 L276 374 Q262 378 248 374 Z" }, fig);
  }

  /* ---------- 青 blue-green landscape ----------
     Painted the same way as the ink wash (soft, bleeding ridges that dissolve into the paper),
     but in mineral pigments: azurite on the peaks, malachite on the slopes, a little ochre. */
  function peakRidge(seed, base, amp, count) {
    var r = rng(seed), peaks = [], pts = [];
    for (var i = 0; i < count; i++) peaks.push({ x: r() * 1700 - 50, h: amp * (0.4 + r() * 0.6), w: 70 + r() * 150 });
    for (var x = -50; x <= 1650; x += 8) {
      var y = 0;
      for (var j = 0; j < peaks.length; j++) {
        var p = peaks[j], d = Math.abs(x - p.x) / p.w;
        if (d < 1) y = Math.max(y, p.h * Math.pow(Math.cos(d * Math.PI / 2), 1.3));
      }
      y += Math.sin(x * 0.045 + seed) * 5 + (r() - 0.5) * 6;
      pts.push([x, base - y]);
    }
    return pts;
  }
  function buildShanshui(svg, defs) {
    // 青绿 dyeing: each range is washed azurite (石青) at the peaks, malachite (石绿) on the
    // slopes, and ochre (赭石) at the foot, the way blue-green landscapes are layered.
    function dye(id, top, bottom, stops) {
      var g = el("linearGradient", { id: id, gradientUnits: "userSpaceOnUse", x1: "0", y1: top, x2: "0", y2: bottom }, defs);
      stops.forEach(function (s) { el("stop", { offset: s[0], "stop-color": s[1], "stop-opacity": s[2] }, g); });
    }
    dye("g-qing-3", 300, 640, [["0", "#7fa9b8", 0.55], ["0.5", "#9fc1b5", 0.32], ["1", "#e2d3a6", 0]]);
    dye("g-qing-2", 330, 760, [["0", "#1f5f7e", 0.92], ["0.3", "#2f7f86", 0.85], ["0.62", "#5c9f7c", 0.7], ["0.88", "#c2a062", 0.35], ["1", "#d9bf82", 0]]);
    dye("g-qing-1", 560, 920, [["0", "#164c69", 0.96], ["0.35", "#22766f", 0.92], ["0.7", "#4f8f5e", 0.8], ["1", "#a8803f", 0.75]]);
    // mottled silk: pigment pools a little unevenly
    var f = el("filter", { id: "qing-dye", x: "-5%", y: "-20%", width: "110%", height: "140%" }, defs);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.012 0.05", numOctaves: "3", seed: "11", result: "n" }, f);
    el("feDisplacementMap", { in: "SourceGraphic", in2: "n", scale: "12", xChannelSelector: "R", yChannelSelector: "G", result: "d" }, f);
    el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.006 0.03", numOctaves: "4", seed: "5", result: "m" }, f);
    el("feColorMatrix", { in: "m", values: "0.5 0 0 0 0.62  0.5 0 0 0 0.62  0.5 0 0 0 0.62  0 0 0 0 1", result: "mm" }, f);
    el("feComposite", { in: "d", in2: "mm", operator: "arithmetic", k1: "1", k2: "0", k3: "0", k4: "0" }, f);

    var g = el("g", { class: "m-qing" }, svg);

    // a flight of wild geese, far off
    var geese = el("g", { class: "qing-geese" }, g);
    [[0, 0], [16, 7], [31, 12], [-15, 8], [-28, 15], [45, 19]].forEach(function (p, i) {
      var s = 0.8 + (i % 3) * 0.12;
      el("path", { d: "M" + (1120 + p[0]) + " " + (170 + p[1]) + " q" + 4 * s + " " + -3 * s + " " + 7 * s + " 0 q" + 3 * s + " " + -3 * s + " " + 7 * s + " -1",
        fill: "none", stroke: "#2c3d3a", "stroke-width": "1.3", "stroke-linecap": "round", opacity: "0.55", class: "goose", style: "animation-delay:-" + (i * 0.37).toFixed(2) + "s" }, geese);
    });

    var far = peakRidge(5, 600, 290, 12);
    el("path", { d: area(far), fill: "url(#g-qing-3)", filter: "url(#ink-far)", class: "layer far" }, g);
    el("ellipse", { cx: "560", cy: "600", rx: "820", ry: "46", filter: "url(#mist)", class: "mist" }, g);

    var mid = peakRidge(53, 745, 380, 13);
    var lm = el("g", { class: "layer mid" }, g);
    el("path", { d: area(mid), fill: "url(#g-qing-2)", filter: "url(#qing-dye)" }, lm);
    el("path", { d: line(mid), fill: "none", stroke: "#1d3a3c", "stroke-width": "1.1", opacity: "0.32", filter: "url(#brush)" }, lm);
    moss(lm, mid, 23, 0.5);
    el("ellipse", { cx: "1080", cy: "760", rx: "760", ry: "40", filter: "url(#mist)", class: "mist" }, g);

    // the river opens in the middle; the near hills stand only at the two sides
    var near = sideRidge(29, 900, 330);
    var ln = el("g", { class: "layer near" }, g);
    // water: pale silk with a few gold ripple lines, and one sail far out
    var water = el("g", { class: "qing-water" }, ln);
    dye("g-qing-w", 760, 900, [["0", "#a9c9bd", 0], ["0.45", "#93bbb0", 0.32], ["1", "#6f9f98", 0.45]]);
    el("rect", { x: "-50", y: "760", width: "1700", height: "200", fill: "url(#g-qing-w)" }, water);
    var rr = rng(41);
    for (var i = 0; i < 9; i++) {
      var y = 806 + i * 10 + rr() * 5, x0 = 360 + rr() * 820, len = 80 + rr() * 220;
      el("path", { d: "M" + x0 + " " + y + " q" + len / 2 + " " + (rr() * 2 - 1) * 3 + " " + len + " 0", fill: "none", stroke: "#b8892f", "stroke-width": "1", opacity: (0.3 + rr() * 0.3).toFixed(2) }, water);
    }
    var boat = el("g", { class: "qing-boat" }, water);
    el("path", { d: "M1186 846 l0 -34 l14 30 z", fill: "#f3ead2", stroke: "#3a3a30", "stroke-width": "0.8", opacity: "0.9" }, boat);
    el("path", { d: "M1170 848 q20 6 40 0", fill: "none", stroke: "#2e2b24", "stroke-width": "2.2", "stroke-linecap": "round" }, boat);
    el("path", { d: "M1164 856 q26 4 52 0", fill: "none", stroke: "#b8892f", "stroke-width": "0.8", opacity: "0.45" }, boat);
    el("path", { d: area(near), fill: "url(#g-qing-1)", filter: "url(#qing-dye)" }, ln);
    el("path", { d: line(near), fill: "none", stroke: "#173332", "stroke-width": "1.3", opacity: "0.4", filter: "url(#brush)" }, ln);
    moss(ln, near, 37, 0.9);
  }
  // near hills only at the edges, low in the middle so the river shows
  function sideRidge(seed, base, amp) {
    var r = rng(seed), pts = [];
    var peaks = [{ x: 60, h: amp, w: 300 }, { x: 250, h: amp * 0.62, w: 200 }, { x: 1460, h: amp * 0.95, w: 280 }, { x: 1300, h: amp * 0.55, w: 190 }];
    for (var x = -50; x <= 1650; x += 8) {
      var y = 0;
      for (var j = 0; j < peaks.length; j++) {
        var p = peaks[j], d = Math.abs(x - p.x) / p.w;
        if (d < 1) y = Math.max(y, p.h * Math.pow(Math.cos(d * Math.PI / 2), 1.25));
      }
      y += Math.sin(x * 0.05 + seed) * 4 + (r() - 0.5) * 5;
      pts.push([x, base - Math.max(-60, y - 40)]);
    }
    return pts;
  }
  // 苔点: clusters of short horizontal dots along the ridge, densest on the crests
  function moss(parent, pts, seed, density) {
    var r = rng(seed), g = el("g", { fill: "#1a3c36" }, parent);
    for (var i = 2; i < pts.length - 2; i++) {
      var p = pts[i], crest = p[1] <= pts[i - 2][1] && p[1] <= pts[i + 2][1];
      if (r() > (crest ? 0.9 : 0.16) * density) continue;
      var n = crest ? 3 + Math.floor(r() * 3) : 1;
      for (var k = 0; k < n; k++) {
        el("ellipse", { cx: (p[0] + (r() - 0.5) * 14).toFixed(1), cy: (p[1] + 1 + r() * 7).toFixed(1),
          rx: (1.4 + r() * 1.8).toFixed(1), ry: (0.8 + r() * 0.7).toFixed(1), opacity: (0.35 + r() * 0.4).toFixed(2) }, g);
      }
    }
  }

  /* ---------- 雪 snow: drawn entirely with particles (see the canvas below) ---------- */
  function ridgeAt(seed, base, amp, rough) { return sampler(softRidge(seed, base, amp, rough)); }
  function sampler(pts) { // a ridge line sampled across the viewport, 0..1 in x
    return function (u) {
      var x = u * 1700 - 50, i = Math.max(0, Math.min(pts.length - 2, Math.floor((x + 50) / 1700 * (pts.length - 1))));
      var a = pts[i], b = pts[i + 1], t = (x - a[0]) / (b[0] - a[0]);
      return a[1] + (b[1] - a[1]) * t;
    };
  }

  /* ---------- particles ---------- */
  var canvas = document.getElementById("art-particles");
  var ctx = canvas && canvas.getContext("2d");
  var W = 0, H = 0, parts = [], effects = [], shooting = null, nextShoot = 0;
  var scrollP = 0, theme = root.dataset.art || "fusion", running = false;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (fx) { buildPlum(); fxc.width = W * dpr; fxc.height = H * dpr; fxc.style.width = W + "px"; fxc.style.height = H + "px"; fx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    var n = Math.min(280, Math.round((W * H) / 6500)), r = rng(99);
    parts = [];
    for (var i = 0; i < n; i++) {
      parts.push({
        x: r() * W, y: r() * H, star: r() < 0.62,
        size: Math.pow(r(), 3) * 1.8 + 0.35, phase: r() * Math.PI * 2, tw: 0.6 + r() * 1.8,
        vx: (r() - 0.5) * 0.12, vy: (r() - 0.3) * 0.12, rot: r() * Math.PI, hue: r(),
        fall: 0.35 + r() * 0.9, sway: r() * 6.28
      });
    }
    // a dense river of faint stars along the Milky Way, rising from behind the pine (lower left) to the upper right
    var band = Math.min(900, Math.round((W * H) / 2200));
    var len = Math.hypot(W, H * 0.95), nx = H * 0.95 / len, ny = W / len;
    for (var m = 0; m < band; m++) {
      var u = r(), off = (r() + r() + r() - 1.5) * 0.11 * len;
      var bx = u * W, by = H * (0.95 - 0.95 * u);
      parts.push({ x: bx + off * nx, y: by + off * ny, star: true, dust: true, size: 0.35 + Math.pow(r(), 4) * 1.0,
        phase: r() * 6.28, tw: 0.4 + r(), vx: 0, vy: 0, rot: 0, hue: r(), fall: 0.35 + r() * 0.9, sway: r() * 6.28 });
    }
    // snow: three depths of flakes, mountains made of settled snow-points, a few plum petals
    snow = [];
    var sn = Math.min(420, Math.round((W * H) / 3200));
    for (var q = 0; q < sn; q++) {
      var depth = r() < 0.6 ? 0 : r() < 0.75 ? 1 : 2; // far, mid, near
      snow.push({ x: r() * W, y: r() * H, d: depth, s: [0.7, 1.5, 3.2][depth] * (0.7 + r() * 0.6),
        v: [0.35, 0.75, 1.5][depth] * (0.7 + r() * 0.6), sw: r() * 6.28, a: [0.55, 0.75, 0.5][depth] });
    }
    ridges = [];
    [[31, 0.52, 0.22, 0.55, "84,100,118", 0.5], [8, 0.66, 0.24, 0.6, "58,72,88", 0.7], [52, 0.82, 0.18, 0.62, "34,44,56", 0.85]]
      .forEach(function (cfg, li) {
        var f = ridgeAt(cfg[0], cfg[1] * 900, cfg[2] * 900, cfg[3]), count = Math.round(W * (3.2 + li * 1.0));
        ridgeFns[li] = f;
        for (var k = 0; k < count; k++) {
          var x = r() * W;
          var dy = -Math.log(1 - r() * 0.98) * H * 0.05; // dense at the ridge, thinning downward
          ridges.push({ x: x, dy: dy, c: cfg[4], a: cfg[5] * Math.max(0.15, 1 - dy / (H * 0.22)), s: 0.5 + r() * 0.9, ph: r() * 6.28, l: li,
            v: (0.06 + r() * 0.1) * (li + 1), ox: 0, oy: 0 });
        }
      });
    // blue-green: mountains built from grains of mineral pigment (azurite, malachite) and a little gold
    qing = [];
    [[5, 0.62, 0.26, 12, [[130, 176, 186], [168, 198, 188]], 0.5, 1.3],
     [17, 0.76, 0.36, 8, [[42, 106, 134], [74, 154, 131], [120, 170, 150]], 0.75, 1.8],
     [29, 0.92, 0.32, 6, [[22, 80, 110], [31, 111, 116], [61, 143, 106], [184, 154, 94]], 0.9, 2.4]]
      .forEach(function (cfg, li) {
        var f = sampler(peakRidge(cfg[0], cfg[1] * 900, cfg[2] * 900, cfg[3])), count = Math.min(9000, Math.round(W * cfg[6] * 6));
        qingFns[li] = f;
        for (var k = 0; k < count; k++) {
          var x = r() * W;
          var depth = -Math.log(1 - r() * 0.985) * H * 0.1;
          var band = Math.min(cfg[4].length - 1, Math.floor(depth / (H * 0.1) * cfg[4].length * 0.6));
          var col = cfg[4][band];
          qing.push({ x: x, dy: depth, c: col[0] + "," + col[1] + "," + col[2], a: cfg[5] * Math.max(0.15, 1 - depth / (H * 0.4)),
            s: 0.6 + r() * (1 + li * 0.5), ph: r() * 6.28, l: li, gold: r() < 0.025, v: (0.04 + r() * 0.07) * (li + 1), ox: 0, oy: 0 });
        }
      });
    petals = [];
    for (var pe = 0; pe < 9; pe++) petals.push({ x: r() * W, y: r() * H, v: 0.4 + r() * 0.5, rot: r() * 6.28, spin: (r() - 0.5) * 0.04, sw: r() * 6.28, s: 3 + r() * 2.5 });
    if (reduceMotion) draw(0);
  }
  var snow = [], ridges = [], petals = [], qing = [], ridgeFns = [], qingFns = [];
  var pointer = { x: -9999, y: -9999 };
  window.addEventListener("pointermove", function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", function () { pointer.x = pointer.y = -9999; });
  // Move a grain along its ridge like drifting snow or pigment in water, swell it with a slow wave,
  // and let the pointer brush it aside; it settles back on its own.
  function flow(m, f, t, amp) {
    // The ridge line itself stays put (no travelling wave); grains glide along the slope,
    // breathe a little inside the body, and part like a ripple where the pointer passes.
    if (!reduceMotion) {
      m.x += m.v; if (m.x > W + 4) m.x = -4;
      var dx = m.x - pointer.x, dy = m.baseY - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { var k = (1 - d2 / 9000) * 2.2, d = Math.sqrt(d2) || 1; m.ox += dx / d * k; m.oy += dy / d * k; }
      m.ox *= 0.94; m.oy *= 0.94;
    }
    var top = f((m.x / W) * 0.94 + 0.03) / 900 * H;
    var wave = reduceMotion ? 0 : Math.sin(t / 2400 + m.ph) * amp * 0.35 * (1 - Math.exp(-m.dy / (H * 0.03)));
    m.baseY = top + m.dy + wave + scrollP * (m.l + 1) * -14;
    return [m.x + m.ox, m.baseY + m.oy];
  }
  function drawQing(t) {
    for (var i = 0; i < qing.length; i++) {
      var q = qing[i], tw = 0.7 + 0.3 * Math.sin(t / 1800 + q.ph), pos = flow(q, qingFns[q.l], t, 5), y = pos[1];
      if (q.gold) {
        ctx.fillStyle = "rgba(214,178,92," + (0.9 * (0.4 + 0.6 * Math.sin(t / 900 + q.ph) * Math.sin(t / 900 + q.ph))).toFixed(3) + ")";
        ctx.fillRect(pos[0], y, q.s * 1.3, q.s * 1.3);
      } else {
        ctx.fillStyle = "rgba(" + q.c + "," + (q.a * tw).toFixed(3) + ")";
        ctx.fillRect(pos[0], y, q.s, q.s);
      }
    }
  }
  function drawSnow(t) {
    var drift = Math.sin(t / 5000) * 0.4;
    // the mountains, stippled out of snow-points
    for (var i = 0; i < ridges.length; i++) {
      var m = ridges[i], tw = 0.75 + 0.25 * Math.sin(t / 1600 + m.ph), pos = flow(m, ridgeFns[m.l], t, 7);
      ctx.fillStyle = "rgba(" + m.c + "," + (m.a * tw).toFixed(3) + ")";
      ctx.fillRect(pos[0], pos[1], m.s, m.s);
    }
    // falling snow, far to near; the near flakes are soft and out of focus
    for (var j = 0; j < snow.length; j++) {
      var f = snow[j];
      if (!reduceMotion) {
        f.y += f.v; f.x += Math.sin(t / 1800 + f.sw) * 0.25 * (f.d + 1) + drift * (f.d + 1) * 0.4;
        // flakes near the pointer are caught in a slow eddy around it
        var ex = f.x - pointer.x, ey = f.y - pointer.y, ed = ex * ex + ey * ey;
        if (ed < 16900 && ed > 1) { var ek = (1 - ed / 16900) * (0.9 + f.d * 0.5), el = Math.sqrt(ed); f.x += -ey / el * ek; f.y += ex / el * ek * 0.8 - ek * 0.15; }
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        if (f.x < -8) f.x = W + 8; else if (f.x > W + 8) f.x = -8;
      }
      if (f.d === 2) {
        var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.s * 1.8);
        g.addColorStop(0, "rgba(255,255,255," + f.a + ")"); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.s * 1.8, 0, 6.283); ctx.fill();
      } else {
        ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
        ctx.beginPath(); ctx.arc(f.x, f.y, f.s, 0, 6.283); ctx.fill();
        if (f.d === 1) { ctx.strokeStyle = "rgba(120,135,150,0.18)"; ctx.lineWidth = 0.5; ctx.stroke(); }
      }
    }
    // a few plum petals in the wind
    for (var k = 0; k < petals.length; k++) {
      var pt = petals[k];
      if (!reduceMotion) {
        pt.y += pt.v; pt.x += Math.sin(t / 1500 + pt.sw) * 0.7 + 0.25; pt.rot += pt.spin;
        if (pt.y > H + 10) { pt.y = -10; pt.x = Math.random() * W; }
        if (pt.x > W + 10) pt.x = -10;
      }
      ctx.save(); ctx.translate(pt.x, pt.y); ctx.rotate(pt.rot);
      ctx.fillStyle = "rgba(190,52,44,0.75)";
      ctx.beginPath(); ctx.ellipse(0, 0, pt.s, pt.s * 0.55, 0, 0, 6.283); ctx.fill();
      ctx.restore();
    }
  }
  function weights() {
    switch (theme) {
      case "night": return { star: 1 };
      case "ink": return { mote: 1 };
      case "shanshui": return { fleck: 0.35 };
      case "snow": return { snow: 1 };
      default: return { star: Math.max(0, 1 - scrollP * 1.4), fleck: Math.min(1, Math.max(0, scrollP * 1.6 - 0.3)) };
    }
  }
  function draw(t) {
    var w = weights();
    ctx.clearRect(0, 0, W, H);
    if (w.snow) drawSnow(t);
    if (w.qing) drawQing(t);
    for (var i = 0; i < parts.length && !w.snow; i++) {
      var p = parts[i], tw = 0.55 + 0.45 * Math.sin(t / 1000 * p.tw + p.phase);
      if (!reduceMotion) {
        p.x += p.vx * (p.star ? 0.15 : 1); p.y += p.vy * (p.star ? 0.15 : 1) + (p.star ? 0 : 0.05);
        if (p.x < -5) p.x = W + 5; else if (p.x > W + 5) p.x = -5;
        if (p.y < -5) p.y = H + 5; else if (p.y > H + 5) p.y = -5;
      }
      if (p.dust && !w.star) continue;
      if (p.star && w.star > 0) {
        var a = w.star * tw * (p.y < H * 0.75 ? 1 : 0.4);
        var c = p.hue < 0.55 ? "236,240,250" : p.hue < 0.8 ? "180,205,240" : "246,222,170";
        ctx.fillStyle = "rgba(" + c + "," + a.toFixed(3) + ")";
        var sx = p.x + (p.ax || 0), sy = p.y + (p.ay || 0);
        ctx.beginPath(); ctx.arc(sx, sy, p.size, 0, 6.283); ctx.fill();
        if (p.size > 1.4) {
          ctx.strokeStyle = "rgba(" + c + "," + (a * 0.35).toFixed(3) + ")"; ctx.lineWidth = 0.6; ctx.beginPath();
          ctx.moveTo(sx - p.size * 4, sy); ctx.lineTo(sx + p.size * 4, sy);
          ctx.moveTo(sx, sy - p.size * 4); ctx.lineTo(sx, sy + p.size * 4); ctx.stroke();
        }
      }
      if (!p.star && w.fleck > 0) {
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot + t / 4000 * p.tw);
        ctx.fillStyle = "rgba(214,176,86," + (w.fleck * (0.35 + 0.65 * tw) * 0.85).toFixed(3) + ")";
        ctx.fillRect(-p.size * 1.4, -p.size * 0.5, p.size * 2.8, p.size); ctx.restore();
      }
      if (!p.star && w.mote > 0) {
        var rr = p.size * 5 + 2, gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr);
        gr.addColorStop(0, "rgba(30,30,30," + (0.16 * (0.6 + 0.4 * tw)).toFixed(3) + ")"); gr.addColorStop(1, "rgba(30,30,30,0)");
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, 6.283); ctx.fill();
      }
    }
    if (!reduceMotion && w.star > 0.5) {
      if (!shooting && t > nextShoot) { shooting = { x: Math.random() * W * 0.6 + W * 0.35, y: Math.random() * H * 0.3, life: 0 }; nextShoot = t + 5000 + Math.random() * 9000; }
      if (shooting) {
        var s = shooting, len = 120, k = s.life / 60, hx = s.x - k * 420, hy = s.y + k * 180;
        var gl = ctx.createLinearGradient(hx, hy, hx + len, hy - len * 0.43);
        gl.addColorStop(0, "rgba(255,255,255," + (0.9 * (1 - k)).toFixed(3) + ")"); gl.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = gl; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + len, hy - len * 0.43); ctx.stroke();
        if (++s.life > 60) shooting = null;
      }
    }
    drawFx();
  }
  function loop(t) { if (!running) return; draw(t); requestAnimationFrame(loop); }
  function start() { if (!running && !reduceMotion && !document.hidden) { running = true; requestAnimationFrame(loop); } }
  function stop() { running = false; }

  function onScroll() {
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollP = Math.min(1, Math.max(0, window.scrollY / max));
    root.style.setProperty("--p", scrollP.toFixed(4));
    if (reduceMotion) draw(0);
  }

  /* ---------- the picker: one seal; hover and the others fan out around it ---------- */
  var picker = document.getElementById("art-picker");
  var current = picker && picker.querySelector(".art-picker__current");
  var options = picker ? picker.querySelectorAll(".art-picker__ring button") : [];

  function label(t) { return isZh ? LABELS[t].zh : LABELS[t].en; }
  options.forEach(function (b) {
    var t = b.dataset.theme;
    b.setAttribute("aria-label", label(t));
    b.querySelector("em").textContent = label(t);
  });
  if (current) current.setAttribute("aria-label", isZh ? "切换画风" : "Change art style");

  function setOpen(open) {
    if (!picker) return;
    picker.classList.toggle("open", open);
    current.setAttribute("aria-expanded", String(open));
  }

  function apply(t) {
    theme = t;
    root.dataset.art = t;
    var dark = !!DARK[t];
    if (window.hbb) { dark ? window.hbb.setDarkTheme() : window.hbb.setLightTheme(); }
    else { root.classList.toggle("dark", dark); root.style.colorScheme = dark ? "dark" : "light"; }
    try { localStorage.setItem("art-theme", t); localStorage.setItem("wc-color-theme", dark ? "dark" : "light"); } catch (e) {}
    options.forEach(function (b) { b.setAttribute("aria-checked", String(b.dataset.theme === t)); });
    if (current) { current.querySelector("use").setAttribute("href", "#ico-" + t); current.title = label(t); }
    if (reduceMotion) draw(0);
  }

  // The new style soaks outward from the seal like ink into paper.
  function switchTo(t, x, y) {
    if (t === theme) return;
    if (!document.startViewTransition || reduceMotion) { apply(t); return; }
    var r = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 120;
    root.style.setProperty("--vx", x + "px"); root.style.setProperty("--vy", y + "px");
    var vt = document.startViewTransition(function () { apply(t); });
    vt.ready.then(function () {
      root.animate({ "--vr": ["0px", r + "px"] }, { duration: 1100, easing: "cubic-bezier(.55,0,.25,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(function () {});
  }

  if (picker) {
    current.addEventListener("click", function () { setOpen(!picker.classList.contains("open")); });
    options.forEach(function (b) {
      b.addEventListener("click", function () {
        var rc = current.getBoundingClientRect();
        switchTo(b.dataset.theme, rc.left + rc.width / 2, rc.top + rc.height / 2);
        setOpen(false);
        current.focus({ preventScroll: true });
      });
    });
    picker.addEventListener("mouseleave", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    document.addEventListener("pointerdown", function (e) { if (!picker.contains(e.target)) setOpen(false); });
  }
  document.addEventListener("keydown", function (e) {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    var i = ["1", "2", "3", "4", "5"].indexOf(e.key);
    if (i >= 0) { switchTo(THEMES[i], W - 40, H - 40); e.preventDefault(); }
  });

  /* ---------- signature effects, one per theme, drawn above the veil ----------
     星 night: the pointer gathers nearby stars and threads them into constellations;
               a click draws a whole constellation out of the stars around it.
     墨 ink:   the pointer is a brush: slow is a full stroke, fast breaks into flying-white;
               a click lets a drop of ink bloom into the paper.
     青 blue-green: a fine thread of gold follows the pointer; a click traces an
               auspicious cloud scroll in gold line, the way blue-green painters outline clouds.
     雪 snow:  flakes swirl round the pointer; a click opens a red plum blossom that
               later lets its petals go into the snow.
     融 fusion: stars above, brush below; a click sends a star falling that lands as ink. */
  var fxc = document.getElementById("art-fx"), fx = fxc && fxc.getContext("2d");
  var trail = [], links = [], sigs = [], leaf = [], dust = [], sparks = [];
  // two ways the pointer can draw constellations in the night sky; ?stars=trail|lit to compare
  var STAR_FX = (function () { try { return new URLSearchParams(location.search).get("stars") || localStorage.getItem("art-star-fx") || "trail"; } catch (e) { return "trail"; } })();
  function goldLeaf(x, y, spread, vy) {
    if (leaf.length > 220) leaf.shift();
    var sz = 1.6 + Math.pow(Math.random(), 2) * 5.5, pts = [], nv = 4 + Math.floor(Math.random() * 3);
    for (var i = 0; i < nv; i++) { var a = i / nv * 6.283 + Math.random() * 0.8, r = sz * (0.55 + Math.random() * 0.6); pts.push(Math.cos(a) * r, Math.sin(a) * r); }
    leaf.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread, vx: (Math.random() - 0.5) * 1.2, vy: vy + Math.random() * 0.4,
      rot: Math.random() * 6.283, spin: (Math.random() - 0.5) * 0.08, sw: Math.random() * 6.283, p: pts, t: now(), life: 2600 + Math.random() * 2600 });
  }
  function now() { return performance.now(); }
  function mode() {
    if (theme === "fusion") return "fusion";
    return theme;
  }
  function brightStars() { return parts.filter(function (p) { return p.star && !p.dust && p.size > 0.7; }); }
  function link(a, b, t, hold) { links.push({ a: a, b: b, t: t, hold: hold || 0 }); }
  window.addEventListener("pointermove", function (e) {
    if (reduceMotion || e.pointerType === "touch") return;
    var t = now(), last = trail[trail.length - 1];
    if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 3) return;
    trail.push({ x: e.clientX, y: e.clientY, t: t });
    if (trail.length > 90) trail.shift();
    if (STAR_FX === "trail" && theme === "night" && last) {
      var mv = Math.hypot(e.clientX - last.x, e.clientY - last.y), nsp = Math.min(3, Math.floor(mv / 14) + (Math.random() < 0.5 ? 1 : 0));
      for (var sp = 0; sp < nsp; sp++) {
        var an = Math.random() * 6.283, sv = 0.08 + Math.random() * 0.25;
        sparks.push({ x: e.clientX + (Math.random() - 0.5) * 26, y: e.clientY + (Math.random() - 0.5) * 26, vx: Math.cos(an) * sv, vy: Math.sin(an) * sv,
          t: t, life: 3200 + Math.random() * 1800, s: 0.6 + Math.pow(Math.random(), 3) * 1.8, ph: Math.random() * 6.283 });
      }
      while (sparks.length > 150) sparks.shift();
    }
    if (mode() === "shanshui" && last) {
      var moved = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      for (var gi = 0; gi < Math.min(3, moved / 9); gi++) if (Math.random() < 0.7) goldLeaf(e.clientX, e.clientY, 10, -0.2);
    }
  }, { passive: true });

  document.addEventListener("pointerdown", function (e) {
    if (reduceMotion || e.button !== 0 || !fx) return;
    if (e.target.closest("a,button,input,textarea,select,label,summary,[role=button],img,svg,pre,code,p,li,h1,h2,h3,h4,td,#art-picker")) return;
    var t = now(), x = e.clientX, y = e.clientY;
    if (theme === "fusion") { sigs.push({ k: "scan", x: x, y: y, t: t }); return; }
    var m = mode();
    if (m === "night") {
      // a constellation of the five to seven stars nearest the click, joined nearest-first
      var near = brightStars().map(function (p) { return { p: p, d: Math.hypot(p.x - x, p.y - y) }; })
        .filter(function (o) { return o.d < 200; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 5 + Math.floor(Math.random() * 3));
      var left = near.map(function (o) { return o.p; }), cur = left.shift(), k = 0;
      while (cur && left.length) {
        var bi = 0, bd2 = 1e9;
        for (var i = 0; i < left.length; i++) { var d = Math.hypot(left[i].x - cur.x, left[i].y - cur.y); if (d < bd2) { bd2 = d; bi = i; } }
        var nx = left.splice(bi, 1)[0]; link(cur, nx, t + k * 160, 4000); nx.lit = t + k * 160; cur = nx; k++;
      }
      if (near[0]) near[0].p.lit = t;
      sigs.push({ k: "flare", x: x, y: y, t: t });
    } else if (m === "ink") {
      var blobs = []; for (var j = 0; j < 14; j++) blobs.push({ r: 8 + Math.random() * 26, a: Math.random() * 6.283, d: 6 + Math.random() * 40, w: 0.5 + Math.random() * 1.1 });
      sigs.push({ k: "ink", x: x, y: y, t: t, blobs: blobs });
    } else if (m === "shanshui") {
      sigs.push({ k: "oracle", x: x, y: y, t: t, g: pickSign(x, y), size: 44 });
      for (var gb = 0; gb < 12; gb++) goldLeaf(x + (Math.random() - 0.5) * 150, y + (Math.random() - 0.5) * 150, 10, -0.2);
    } else if (m === "snow") {
      growPlum(x, y);
    }
  });

  // Oracle-bone pictographs (甲骨文), redrawn as gold strokes in a unit box: mountain,
  // water, moon, tree, rain, cloud. Each stroke is a list of points; curves are sampled.
  function arcPts(cx, cy, rx, ry, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; }
  function sub(pts, k) { var o = []; for (var i = 0; i < pts.length - 1; i++) for (var j = 0; j < k; j++) o.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * j / k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * j / k]); o.push(pts[pts.length - 1]); return o; }
  var ORACLE = {
    shan: [sub([[-0.95, 0.6], [0.95, 0.6]], 12), sub([[-0.9, 0.6], [-0.62, -0.05], [-0.36, 0.42], [0, -0.8], [0.36, 0.42], [0.62, -0.05], [0.9, 0.6]], 6)],
    shui: [sub([[0.06, -0.9], [-0.12, -0.5], [0.12, -0.08], [-0.1, 0.34], [0.08, 0.9]], 6), sub([[-0.58, -0.62], [-0.42, -0.4]], 4), sub([[-0.62, 0.08], [-0.46, 0.3]], 4),
      sub([[0.5, -0.42], [0.64, -0.2]], 4), sub([[0.46, 0.26], [0.6, 0.48]], 4)],
    yue: [arcPts(0.3, 0, 0.85, 0.88, 1.92, 4.36, 22).concat(arcPts(0.66, 0, 0.72, 0.8, 4.18, 2.1, 18)), sub([[-0.33, -0.14], [-0.22, 0.14]], 4)],
    mu: [sub([[0, -0.92], [0, 0.92]], 10), sub([[-0.62, -0.62], [0, -0.12], [0.62, -0.62]], 6), sub([[-0.62, 0.72], [0, 0.28], [0.62, 0.72]], 6)],
    yu: [sub([[-0.85, -0.82], [0.85, -0.82]], 10), sub([[-0.5, -0.52], [-0.5, -0.26]], 3), sub([[0, -0.56], [0, -0.3]], 3), sub([[0.5, -0.52], [0.5, -0.26]], 3),
      sub([[-0.5, 0.02], [-0.5, 0.28]], 3), sub([[0, -0.02], [0, 0.24]], 3), sub([[0.5, 0.02], [0.5, 0.28]], 3), sub([[-0.5, 0.56], [-0.5, 0.82]], 3), sub([[0.5, 0.56], [0.5, 0.82]], 3)],
    ri: [arcPts(0, 0, 0.72, 0.72, -1.4, 4.88, 30), sub([[-0.2, 0], [0.2, 0]], 3)],
    niao: [sub([[0.7, -0.62], [0.36, -0.78], [0.12, -0.52], [0.18, -0.12], [0.5, 0.22], [0.82, 0.6]], 4), sub([[0.12, -0.52], [-0.5, -0.1], [-0.42, 0.32], [0.18, 0.46]], 4),
      sub([[-0.5, -0.1], [-0.88, 0.14]], 3), sub([[-0.1, 0.44], [-0.16, 0.86]], 3), sub([[0.12, 0.46], [0.1, 0.86]], 3), sub([[0.36, -0.62], [0.52, -0.5]], 2)],
    zhou: [sub([[-0.36, -0.88], [-0.5, 0], [-0.32, 0.88]], 6), sub([[0.36, -0.88], [0.46, 0], [0.3, 0.88]], 6), sub([[-0.36, -0.88], [0.36, -0.88]], 4),
      sub([[-0.48, -0.26], [0.44, -0.26]], 4), sub([[-0.46, 0.34], [0.42, 0.34]], 4), sub([[-0.32, 0.88], [0.3, 0.88]], 4)],
    yun: [sub([[-0.6, -0.78], [0.6, -0.78]], 8), sub([[-0.75, -0.46], [0.75, -0.46]], 8),
      (function () { var o = []; for (var i = 0; i <= 40; i++) { var a = -1.2 + i / 40 * 9.6, r = 0.08 + i / 40 * 0.5; o.push([0.1 + Math.cos(a) * r, 0.32 + Math.sin(a) * r * 0.85]); } return o.reverse(); })()]
  };
  // 雪中墨梅: an ink plum branch already lives in the snow scene, entering from the edges of
  // the page (折枝). A click makes the nearest branch put out a new twig toward that point;
  // it flowers red at the tip and, over the next few seconds, gathers snow like the rest.
  var plum = { limbs: [], flowers: [] }, plumIntro = reduceMotion;
  function plumLimb(pts0, w0, w1, born, dur, seed) {
    var pts = [];
    for (var i = 0; i < pts0.length - 1; i++) for (var k = 0; k < 6; k++) {
      var wob = k ? Math.sin(seed * 5 + i * 3.1 + k * 1.3) * Math.min(1.2, w0 * 0.15) : 0, dx = pts0[i + 1][0] - pts0[i][0], dy = pts0[i + 1][1] - pts0[i][1], dl = Math.hypot(dx, dy) || 1;
      pts.push([pts0[i][0] + dx * k / 6 - dy / dl * wob, pts0[i][1] + dy * k / 6 + dx / dl * wob]);
    }
    pts.push(pts0[pts0.length - 1]);
    var lb = { pts: pts, w0: w0, w1: w1, born: born, dur: dur, seed: seed };
    plum.limbs.push(lb); return lb;
  }
  function angular(r, x0, y0, ang, len, segs, jit) { // a limb that turns sharply at each joint
    var out = [[x0, y0]], a = ang, step = len / segs;
    for (var i = 0; i < segs; i++) { a += (r() - 0.5) * (jit || 0.8); if (Math.sin(a) > 0.1) a = Math.atan2(-0.15, Math.cos(a)); x0 += Math.cos(a) * step; y0 += Math.sin(a) * step; out.push([x0, y0]); }
    return out;
  }
  function plumFlower(x, y, born, bud, r, tip) {
    // a few large open flowers among smaller ones, and only on older wood: the end of a
    // shoot carries a bud or a small half-open flower, never the biggest bloom
    var t = r(), sz = tip ? 0.42 + r() * 0.2 : t > 0.75 ? 0.95 + r() * 0.25 : 0.5 + r() * 0.4;
    plum.flowers.push({ x: x, y: y, born: born, bud: bud, r: r() * 6.283, tilt: 0.55 + r() * 0.45, sz: sz, tier: r() });
  }
  function buildPlum() {
    var r = rng(77), old = -1e9; plum = { limbs: [], flowers: [] };
    var reach = Math.max(170, Math.min(340, (W - 1100) / 2 + 160));
    function branch(x0, y0, ang, len, w0, twigs, born, jit) {
      var b0 = born == null ? old : born, gd = born == null ? 1 : 2200;
      var main = plumLimb(Array.isArray(len) ? len : angular(r, x0, y0, ang, len, 4, jit), w0, w0 * 0.2, b0, gd, r() * 10);
      for (var i = 0; i < twigs; i++) {
        var u = 0.35 + i * (0.55 / twigs), p = main.pts[Math.floor(u * (main.pts.length - 1))], side = i % 2 ? 1 : -1;
        var ta0 = ang + side * (0.75 + r() * 0.35); if (Math.sin(ta0) > -0.2) ta0 = ang - side * (0.75 + r() * 0.35); if (Math.sin(ta0) > -0.2) ta0 = -Math.PI / 2 + (r() - 0.5) * 0.8;
        var tb = born == null ? old : b0 + gd * u, tw = plumLimb(angular(r, p[0], p[1], ta0, 40 + r() * 45, 2), w0 * 0.34, 0.9, tb, born == null ? 1 : 700, r() * 10), fb = born == null ? old : tb + 700;
        plumFlower(tw.pts[tw.pts.length - 1][0], tw.pts[tw.pts.length - 1][1], fb, true, r);
        if (r() < 0.7) plumFlower(tw.pts[Math.floor(tw.pts.length * 0.55)][0] + side * 3, tw.pts[Math.floor(tw.pts.length * 0.55)][1] - 3, fb + 200, false, r);
      }
      [0.5, 0.78, 0.97].forEach(function (u, i) { var p = main.pts[Math.floor(u * (main.pts.length - 1))]; plumFlower(p[0] + (r() - 0.5) * 8, p[1] - 4 - r() * 3, born == null ? old : b0 + gd * u + 300, i === 2, r); });
    }
    // lower left, a short 折枝 in the ink-painting way: an old limb enters low from the edge, rises hard,
    // knots and turns out, then turns up again (遒劲, with real 转角); one thin limb shoots up from the knot,
    // a few straight 梅条 stand off it, and the flowers are few and spaced (疏朗), gathered at the joints
    var k = Math.max(1, Math.min(1.35, W / 1100));
    function P(x, y) { return [x * k - 14, H * 0.86 - y * k]; }
    var M = plumLimb([P(0, 0), P(38, 62), P(52, 74), P(104, 86), P(126, 116), P(158, 126)], 21, 3, old, 1, 3.3);
    var S1 = plumLimb([P(52, 74), P(60, 124), P(78, 142), P(82, 178)], 7.5, 1.2, old, 1, 7.1);
    function twig(a, b, w) { plumLimb([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 1], b], w, 0.7, old, 1, r() * 10); }
    function fl(p, dx, dy, bud, sz) { plum.flowers.push({ x: p[0] + dx * k, y: p[1] - dy * k, born: old, bud: bud, r: r() * 6.283, tilt: 0.55 + r() * 0.45, sz: sz, tier: r() }); }
    twig(P(92, 84), P(100, 128), 2.4); twig(P(78, 142), P(108, 162), 1.8); twig(P(126, 116), P(116, 150), 1.8); twig(P(36, 60), P(20, 96), 2);
    fl(P(52, 74), 6, 8, false, 1.12); fl(P(52, 74), -8, 2, false, 0.62); fl(P(52, 74), 12, -3, true, 0);  // at the knot: one large, one small, a bud
    fl(P(70, 134), 5, 0, false, 0.75); fl(P(82, 178), 0, 0, true, 0);                                     // up the thin limb
    fl(P(100, 128), 0, 0, true, 0); fl(P(97, 112), -4, 0, false, 0.55);
    fl(P(108, 162), 0, 0, true, 0); fl(P(116, 150), 0, 0, true, 0); fl(P(20, 96), 0, 0, true, 0);
    fl(P(140, 121), 2, 6, false, 0.78); fl(P(158, 126), 3, 0, true, 0);                                  // near the tip
    // reaching in from the upper right; the first time the page opens it grows in like a stroke being painted
    var intro = !plumIntro;
    branch(W + 12, H * 0.42, Math.PI - 0.38, reach * 1.05, 16, 3, plumIntro ? null : now() + 500); plumIntro = true;
    // then the painter goes on: a handful of fresh shoots put out from both branches, the same
    // ones every visit (seeded), drawn in after the first stroke on opening, already there later
    var rs = rng(23), at = intro ? now() + 2900 : old + 1e6;
    // (on the Chinese pages the title stands upright at the upper right, so the shoots keep below it)
    ((document.documentElement.lang || "").indexOf("zh") === 0 ? [[0.86, 0.27], [0.94, 0.24], [0.82, 0.43], [0.23, 0.60], [0.17, 0.55], [0.31, 0.63]]
      : [[0.70, 0.27], [0.82, 0.23], [0.63, 0.38], [0.23, 0.60], [0.17, 0.55], [0.31, 0.63]]).forEach(function (q, i) {
      growPlum(q[0] * W, q[1] * H, rs, intro ? at + i * 380 : at);
    });
    plum.limbs.forEach(function (l) { l.base = true; }); plum.flowers.forEach(function (f) { f.base = true; });
  }
  function growPlum(x, y, rr, at) {
    // like a painter adding a stroke: start from somewhere along an existing limb (not
    // always the tip, and favouring the stronger wood), then zig-zag toward the click
    var best = null, bs = 1e9, bw = 2, t = at == null ? now() : at, r = rr || Math.random, tc = Math.max(t, now());
    plum.limbs.forEach(function (lb) {
      if (tc - lb.born < lb.dur) return; // only wood that is already painted can shoot
      for (var i = 2; i < lb.pts.length - 1; i += 3) {
        var w = lb.w0 + (lb.w1 - lb.w0) * i / (lb.pts.length - 1), d = Math.hypot(lb.pts[i][0] - x, lb.pts[i][1] - y);
        var rise = lb.pts[i][1] - y; // positive when the origin sits below the click
        var score = d + r() * 90 - w * 6 + (rise < 0 ? 400 + (-rise) * 2 : 0) + (Math.abs(x - lb.pts[i][0]) > rise * 2.2 + 40 ? 120 : 0);
        if (score < bs) { bs = score; best = lb.pts[i]; bw = w; }
      }
    });
    if (!best) return;
    var dist = Math.hypot(x - best[0], y - best[1]); if (dist < 12) return;
    var len = Math.min(dist, 280), ang = Math.atan2(y - best[1], x - best[0]);
    if (Math.sin(ang) > 0.12) { ang = Math.atan2(0.12, Math.cos(ang) >= 0 ? 1 : -1); len = Math.min(len, 160); } // plum wood reaches up or out, not down
    var ex = best[0] + Math.cos(ang) * len, ey = best[1] + Math.sin(ang) * len;
    var segs = len > 140 ? 4 : 3, pts0 = [best], side = r() < 0.5 ? -1 : 1;
    for (var k = 1; k < segs; k++) {
      var u = k / segs + (r() - 0.5) * 0.1, off = side * (0.04 + r() * 0.07) * len; if (r() < 0.4) side = -side;
      pts0.push([best[0] + (ex - best[0]) * u - Math.sin(ang) * off, best[1] + (ey - best[1]) * u + Math.cos(ang) * off]);
    }
    pts0.push([ex, ey]);
    var dur = 600 + len * 3.2;
    var lb = plumLimb(pts0, Math.max(3.4, Math.min(8, bw * 0.85)), 1.1, t, dur, r() * 10);
    plumFlower(ex, ey, t + dur, r() < 0.55, r, true);
    // a short side twiglet partway along, the way a painter flicks one off the stroke
    if (len > 100) {
      var j0 = lb.pts[Math.floor(lb.pts.length * (0.45 + r() * 0.2))], ta = ang + (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.4), tl = 22 + r() * 26;
      var tw = plumLimb([j0, [j0[0] + Math.cos(ta) * tl * 0.55, j0[1] + Math.sin(ta) * tl * 0.55 - 3], [j0[0] + Math.cos(ta) * tl, j0[1] + Math.sin(ta) * tl]], 1.8, 0.8, t + dur * 0.6, 400, r() * 10);
      plumFlower(tw.pts[tw.pts.length - 1][0], tw.pts[tw.pts.length - 1][1], t + dur + 300, r() < 0.5, r, true);
    }
    if (len > 90) plumFlower(lb.pts[Math.floor(lb.pts.length * 0.62)][0], lb.pts[Math.floor(lb.pts.length * 0.62)][1] - 3, t + dur + 250, false, r);
    plumFlower(lb.pts[Math.floor(lb.pts.length * 0.86)][0], lb.pts[Math.floor(lb.pts.length * 0.86)][1] - 2, t + dur + 150, true, r);
    var grown = plum.limbs.filter(function (z) { return z.born > 0 && !z.base; });
    while (grown.length > 16) { var o = grown.shift(); plum.limbs.splice(plum.limbs.indexOf(o), 1); plum.flowers = plum.flowers.filter(function (f) { return f.born < 0 || f.base || Math.abs(f.born - o.born) > o.dur + 400; }); }
  }
  function pHash(n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }
  function pNoise(x, sd) { var i = Math.floor(x), t = x - i; t = t * t * (3 - 2 * t); return pHash(i + sd * 57.3) * (1 - t) + pHash(i + 1 + sd * 57.3) * t; }
  var pGrain = null;
  function inkLimb(lb, frac) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (lb.cv && lb.cvDone && frac >= 1) { fx.drawImage(lb.cv, lb.bx, lb.by, lb.bw, lb.bh); return; }
    if (!lb.st) {
      var P = lb.pts, Ls = [0];
      for (var i = 1; i < P.length; i++) Ls.push(Ls[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      P.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
      var pad = lb.w0 * 1.2 + 6;
      lb.st = { p: P, L: Ls, len: Ls[Ls.length - 1] }; lb.bx = Math.floor(x0 - pad); lb.by = Math.floor(y0 - pad); lb.bw = Math.ceil(x1 - x0 + pad * 2); lb.bh = Math.ceil(y1 - y0 + pad * 2);
      lb.cv = document.createElement("canvas"); lb.cv.width = lb.bw * dpr; lb.cv.height = lb.bh * dpr;
    }
    if (!pGrain) { var gc = document.createElement("canvas"); gc.width = gc.height = 192; var gx = gc.getContext("2d"), id = gx.createImageData(192, 192);
      for (var gi = 0; gi < id.data.length; gi += 4) { var rr = Math.random(); id.data[gi + 3] = rr < .08 ? 50 + rr * 1200 : 0; }
      gx.putImageData(id, 0, 0); pGrain = gx.createPattern(gc, "repeat"); }
    var st = lb.st, lg = lb.cv.getContext("2d"), seed = Math.floor(lb.seed * 13) + 1, w0 = lb.w0, w1 = lb.w1, ink = .95, dry = lb.w0 > 6 ? .5 : .4;
    function at(d) { var Lz = st.L, p = st.p, i = 1; while (i < Lz.length - 1 && Lz[i] < d) i++;
      var t = (d - Lz[i - 1]) / Math.max(1e-6, Lz[i] - Lz[i - 1]), a = p[i - 1], b = p[i], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
      return [a[0] + dx * t, a[1] + dy * t, dx / n, dy / n]; }
    var D = st.len * Math.min(1, frac), step = 2, L = [], R = [], C = [];
    for (var d = 0; d <= D; d += step) {
      var q = at(d), s = d / st.len, w = (w1 + (w0 - w1) * Math.pow(1 - s, .8)) * (1 + .22 * (pNoise(d / 40, seed) - .5)) * (frac < 1 ? Math.pow(Math.min(1, (D - d) / (w0 * 1.6) + .08), .55) : 1);
      var wl = w / 2 * (1 + .3 * (pNoise(d / 7, seed + 1) - .5)), wr = w / 2 * (1 + .3 * (pNoise(d / 7, seed + 2) - .5));
      L.push([q[0] - q[3] * wl, q[1] + q[2] * wl]); R.push([q[0] + q[3] * wr, q[1] - q[2] * wr]); C.push([q[0], q[1], q[2], q[3], w]);
    }
    if (C.length < 2) return;
    lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, lb.cv.width, lb.cv.height); lg.setTransform(dpr, 0, 0, dpr, -lb.bx * dpr, -lb.by * dpr);
    lg.globalCompositeOperation = "source-over";
    var n = C.length, piece = 14;
    for (var i0 = 0; i0 < n - 1; i0 += piece) {
      var i1 = Math.min(n - 1, i0 + piece), tone = ink * (.66 + .3 * pNoise(i0 * step / 90, seed + 5));
      [[1, tone], [.5, tone * .28]].forEach(function (kk) {
        var k = kk[0]; lg.fillStyle = "rgba(22,19,17," + kk[1].toFixed(3) + ")"; lg.beginPath();
        for (var i = i0; i <= i1; i++) { var c = C[i], x = c[0] + (L[i][0] - c[0]) * k, y = c[1] + (L[i][1] - c[1]) * k; i === i0 ? lg.moveTo(x, y) : lg.lineTo(x, y); }
        for (var j = i1; j >= i0; j--) { var c2 = C[j]; lg.lineTo(c2[0] + (R[j][0] - c2[0]) * k, c2[1] + (R[j][1] - c2[1]) * k); }
        lg.closePath(); lg.fill();
      });
    }
    var c0 = C[0]; lg.fillStyle = "rgba(20,17,15," + (.45 * ink) + ")"; lg.beginPath(); lg.ellipse(c0[0], c0[1], c0[4] * .6, c0[4] * .5, Math.atan2(c0[3], c0[2]), 0, 6.283); lg.fill();
    lg.globalCompositeOperation = "destination-out"; lg.lineCap = "round";
    for (var h = 0; h < 9; h++) {
      var off = (pHash(seed * 5 + h) * 2 - 1) * .92, edge = Math.abs(off), down = false;
      lg.lineWidth = .5 + 1.1 * pHash(seed + h * 7); lg.strokeStyle = "rgba(0,0,0," + (.35 + .5 * pHash(h + seed)) + ")"; lg.beginPath();
      for (var i2 = 0; i2 < n; i2++) {
        var c3 = C[i2], s3 = (i2 * step) / st.len, th = dry * (Math.max(0, s3 - .45) * 1.3 + edge * .45);
        var cut = pNoise(i2 * step / (60 + 50 * pHash(h)), seed * 11 + h) < th;
        var px = c3[0] - c3[3] * off * c3[4] / 2, py = c3[1] + c3[2] * off * c3[4] / 2;
        if (!cut) { if (down) { lg.stroke(); lg.beginPath(); down = false; } continue; }
        if (!down) { lg.moveTo(px, py); down = true; } else lg.lineTo(px, py);
      }
      if (down) lg.stroke();
    }
    lg.save(); lg.setTransform(1, 0, 0, 1, 0, 0); lg.fillStyle = pGrain; lg.fillRect(0, 0, lb.cv.width, lb.cv.height); lg.restore();
    lg.globalCompositeOperation = "source-over";
    lb.cvDone = frac >= 1;
    fx.drawImage(lb.cv, lb.bx, lb.by, lb.bw, lb.bh);
  }
  function drawPlum(t) {
    plum.limbs.forEach(function (lb) {
      var g0 = Math.max(0, Math.min(1, (t - lb.born) / lb.dur)); if (g0 <= 0) return;
      var snowT = Math.max(0, Math.min(1, (t - lb.born - lb.dur - 800) / 6000));
      var P = lb.pts, nn = Math.max(2, Math.ceil(P.length * g0)), L = [], R = [];
      for (var i = 0; i < nn; i++) {
        var a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
        var w = lb.w0 + (lb.w1 - lb.w0) * (i / (P.length - 1)), j = 1 + 0.22 * Math.sin(i * 2.7 + lb.seed) + 0.12 * Math.sin(i * 7.1 + lb.seed * 2);
        L.push([P[i][0] - ty / tl * w * j / 2, P[i][1] + tx / tl * w * j / 2]); R.push([P[i][0] + ty / tl * w / 2, P[i][1] - tx / tl * w / 2]);
      }
      // 墨梅 brushwork, the same brush as the research plum: tapered body in pieces of varying ink,
      // a pressed start, dry streaks (飞白) wiped out of it and paper grain. A finished limb is
      // painted once into its own small canvas and reused every frame.
      inkLimb(lb, g0);
      if (snowT > 0 && nn > 3 && lb.w0 > 4) {
        var top = [], hgt = [];
        for (var s3 = 0; s3 < nn; s3++) {
          var up = L[s3][1] < R[s3][1] ? L[s3] : R[s3], pv = P[Math.max(0, s3 - 1)], nx = P[Math.min(P.length - 1, s3 + 1)];
          var level = Math.pow(Math.abs(Math.cos(Math.atan2(nx[1] - pv[1], nx[0] - pv[0]))), 1.5), ends = Math.min(1, s3 / 3, (nn - 1 - s3) / 3);
          top.push(up); hgt.push((lb.w0 > 4 ? 3.4 : 2.4) * level * ends * snowT * (0.75 + 0.25 * Math.sin(s3 * 0.7 + lb.seed)));
        }
        fx.save();
        fx.fillStyle = "rgba(250,252,255,0.96)"; fx.beginPath(); fx.moveTo(top[0][0], top[0][1] + 0.6);
        for (var s4 = 0; s4 < nn; s4++) fx.lineTo(top[s4][0], top[s4][1] - hgt[s4]);
        for (var s5 = nn - 1; s5 >= 0; s5--) fx.lineTo(top[s5][0], top[s5][1] + 0.8);
        fx.closePath(); fx.fill(); fx.restore();
      }
    });
    plum.flowers.forEach(function (fl) {
      var o = Math.max(0, Math.min(1, (t - fl.born) / 700)); if (o <= 0) return;
      var ease = 1 - Math.pow(1 - o, 3), snowF = Math.max(0, Math.min(1, (t - fl.born - 1500) / 6000));
      if (fl.bud) {
        fx.fillStyle = "rgba(190,26,42,0.95)"; fx.beginPath(); fx.arc(fl.x, fl.y, 3 * ease, 0, 6.283); fx.fill();
        fx.fillStyle = "rgba(40,30,28,0.9)"; fx.beginPath(); fx.arc(fl.x + Math.cos(fl.r + 3.1) * 2.6, fl.y + Math.sin(fl.r + 3.1) * 2.6, 1.1 * ease, 0, 6.283); fx.fill();
      } else {
        // 红梅: five rouge petals (没骨, no outline), a paler heart, ink filaments tipped
        // with pale-gold anthers, and a dark calyx peeking behind a side-on flower
        var Z = 1.3 * fl.sz * ease;
        if (fl.tilt < 0.75) { fx.fillStyle = "rgba(40,28,24,0.85)"; for (var cy = 0; cy < 3; cy++) { var ca = fl.r + 1.9 + cy * 0.6; fx.beginPath(); fx.ellipse(fl.x + Math.cos(ca) * 4.6 * Z, fl.y + Math.sin(ca) * 4.6 * Z * fl.tilt, 1.6 * Z, 1.1 * Z, ca, 0, 6.283); fx.fill(); } }
        for (var pp = 0; pp < 5; pp++) {
          var a4 = fl.r + pp * 1.2566, cx4 = fl.x + Math.cos(a4) * 4.2 * Z, cy4 = fl.y + Math.sin(a4) * 4.2 * Z * fl.tilt;
          var PC = fl.tier < 0.18 ? "236,150,148" : fl.tier < 0.45 ? "222,70,68" : "198,24,42", PA = fl.tier < 0.18 ? 0.55 : 0.8; // 有浓有淡
          fx.fillStyle = "rgba(" + PC + "," + (PA + 0.12 * ((pp * 7 + fl.r * 3) % 1)).toFixed(3) + ")";
          fx.beginPath(); fx.ellipse(cx4, cy4, 4.7 * Z, 4.3 * Z * (0.75 + 0.25 * fl.tilt), a4, 0, 6.283); fx.fill();
        }
        fx.fillStyle = "rgba(246,214,196,0.55)"; fx.beginPath(); fx.ellipse(fl.x, fl.y, 2.4 * Z, 2.4 * Z * fl.tilt, 0, 0, 6.283); fx.fill();
        fx.strokeStyle = "rgba(70,24,20,0.9)"; fx.lineWidth = 0.6;
        for (var sm3 = 0; sm3 < 9; sm3++) {
          var a5 = fl.r + sm3 * 0.7, l5 = (3.2 + (sm3 % 3) * 0.9) * Z, tx5 = fl.x + Math.cos(a5) * l5, ty5 = fl.y + Math.sin(a5) * l5 * (0.6 + 0.4 * fl.tilt) - 0.8 * Z;
          fx.beginPath(); fx.moveTo(fl.x, fl.y); fx.lineTo(tx5, ty5); fx.stroke();
          fx.fillStyle = "rgba(244,206,104,0.98)"; fx.beginPath(); fx.arc(tx5, ty5, 0.95 * Math.max(0.8, Z * 0.8), 0, 6.283); fx.fill();
        }
      }
      if (snowF > 0.05) { var sc = snowF * (fl.bud ? 1 : 1.3); fx.fillStyle = "rgba(252,253,255,0.95)"; fx.beginPath(); fx.ellipse(fl.x - 2, fl.y - (fl.bud ? 2.6 : 8.5 * fl.sz), sc * 1.7, sc * 0.9, -0.2, 0, 6.283); fx.fill(); }
    });
  }
  // 亲自作画: in the blue-green theme every click writes an oracle-bone sign, chosen by
  // where in the picture it lands, and the sign then turns into the thing it names, which
  // stays in the painting: a vermilion sun, a drift of cloud, a pine, a peak, a boat.
  var painted = [];
  var REGIONS = [["ri", "yun", "niao", "yu"], ["shan", "mu", "yun", "niao"], ["shui", "zhou", "mu", "shan"]];
  function pickSign(x, y) {
    // boats and ripples only where there is water: the river opens low in the middle
    var onWater = y > H * 0.78 && x > W * 0.3 && x < W * 0.7;
    var list = (y < H * 0.35 ? REGIONS[0] : onWater ? ["shui", "zhou"] : ["shan", "mu", "mu", "yun"]).filter(function (g) {
      var has = function (k) { return painted.some(function (p) { return p.g === k; }); };
      return !(g === "ri" && has("ri")) && !(g === "yu" && has("ri")) && !(g === "ri" && has("yu"));
    });
    return list[Math.floor(Math.random() * list.length)];
  }
  function paint(g, x, y) {
    painted.push({ g: g, x: x, y: y, born: now(), seed: Math.random() * 10 });
    if (painted.length > 16) painted.shift();
  }
  var noiseTex = null;
  function getNoise() {
    if (noiseTex) return noiseTex;
    var c = document.createElement("canvas"); c.width = c.height = 128; var g = c.getContext("2d"), im = g.createImageData(128, 128);
    for (var i = 0; i < im.data.length; i += 4) { var v = Math.random(); im.data[i + 3] = Math.floor(Math.pow(v, 3) * 255); }
    g.putImageData(im, 0, 0);
    // a few broad, soft pools where the pigment ran thinner
    for (var k = 0; k < 6; k++) { var gx = Math.random() * 128, gy = Math.random() * 128, rg = g.createRadialGradient(gx, gy, 0, gx, gy, 30); rg.addColorStop(0, "rgba(0,0,0,0.35)"); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); }
    return (noiseTex = c);
  }
  function bake(p, t) {
    var S = 260, d = 2, c = document.createElement("canvas"); c.width = c.height = S * d;
    var g = c.getContext("2d"); g.scale(d, d); g.translate(S / 2, S / 2); g.filter = "blur(0.45px)";
    var saved = fx; fx = g; try { paintBody(p, 0, 0, t, 0); } finally { fx = saved; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "none";
    g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.4; g.fillStyle = g.createPattern(getNoise(), "repeat"); g.fillRect(0, 0, c.width, c.height);
    p.spr = c;
  }
  function paintBody(p, x, y, t, age) {
      if (p.g === "ri") {
        var gl = fx.createRadialGradient(x, y, 0, x, y, 46); gl.addColorStop(0, "rgba(236,120,80,0.25)"); gl.addColorStop(1, "rgba(236,120,80,0)");
        fx.fillStyle = gl; fx.beginPath(); fx.arc(x, y, 46, 0, 6.283); fx.fill();
        var gs = fx.createRadialGradient(x - 5, y - 5, 2, x, y, 20); gs.addColorStop(0, "rgba(226,92,58,0.95)"); gs.addColorStop(1, "rgba(196,56,40,0.9)");
        fx.fillStyle = gs; fx.beginPath(); fx.arc(x, y, 20, 0, 6.283); fx.fill();
      } else if (p.g === "yue") {
        var r = 17, c = r * 0.5, R = Math.hypot(c, r);
        fx.fillStyle = "rgba(252,246,226,0.92)"; fx.shadowColor = "rgba(184,137,47,0.5)"; fx.shadowBlur = 8;
        fx.beginPath(); fx.arc(x, y, r, Math.PI * 0.5, Math.PI * 1.5, false);
        fx.arc(x + c, y, R, Math.atan2(-r, -c), Math.atan2(r, -c), true); fx.closePath(); fx.fill();
      } else if (p.g === "yun") {
        // a band of cloud-mist left as bare silk (留白): long, soft, a little brighter than the
        // ground, with only the faintest warm edge along the top
        var f0 = fx.filter, rc = rng(Math.floor(p.seed * 1000) + 7);
        fx.filter = "blur(7px)";
        for (var cb = 0; cb < 5; cb++) {
          fx.fillStyle = "rgba(255,251,240," + (0.35 + rc() * 0.25).toFixed(2) + ")";
          fx.beginPath(); fx.ellipse(x + (cb - 2) * 26 + (rc() - 0.5) * 10, y + (rc() - 0.5) * 6, 34 + rc() * 22, 6 + rc() * 5, 0, 0, 6.283); fx.fill();
        }
        fx.filter = "blur(1.2px)"; fx.strokeStyle = "rgba(196,156,80,0.22)"; fx.lineWidth = 1;
        fx.beginPath(); for (var ce = 0; ce <= 30; ce++) { var cx5 = x - 70 + ce * 4.6, cy5 = y - 7 - Math.sin(ce * 0.45 + p.seed) * 2.5; ce ? fx.lineTo(cx5, cy5) : fx.moveTo(cx5, cy5); } fx.stroke();
        fx.filter = f0;
      } else if (p.g === "niao") {
        fx.strokeStyle = "rgba(40,52,50,0.75)"; fx.lineWidth = 1.4; fx.lineCap = "round";
        for (var b = 0; b < 3; b++) {
          var bx = x - age * 22 - b * 18, by = y - age * 6 + b * 9 + Math.sin(age * 1.3 + b) * 3, fl = 3 + Math.sin(age * 9 + b * 1.7) * 3;
          fx.beginPath(); fx.moveTo(bx - 7, by - fl); fx.quadraticCurveTo(bx - 3, by - 1, bx, by); fx.quadraticCurveTo(bx + 3, by - 1, bx + 7, by - fl); fx.stroke();
        }
        
      } else if (p.g === "shan") {
        var gm = fx.createLinearGradient(0, y - 30, 0, y + 80);
        gm.addColorStop(0, "rgba(31,95,126,0.95)"); gm.addColorStop(0.45, "rgba(60,140,118,0.85)"); gm.addColorStop(1, "rgba(200,170,110,0)");
        fx.fillStyle = gm; fx.beginPath(); fx.moveTo(x - 78, y + 80);
        if (!p.ridge) { // a seeded, uneven peak: a main summit with a lesser shoulder
          var rq = rng(Math.floor(p.seed * 1000) + 3), sh = rq() < 0.5 ? -1 : 1; p.ridge = [];
          for (var u = -1; u <= 1.0001; u += 0.05) {
            var h = 78 * Math.pow(Math.max(0, Math.cos(u * Math.PI / 2)), 1.6) + 30 * Math.pow(Math.max(0, Math.cos((u - sh * 0.55) * Math.PI * 1.1)), 2);
            p.ridge.push([u * 80, 80 - h - (rq() - 0.5) * 4]);
          }
        }
        var ridge = p.ridge;
        ridge.forEach(function (q) { fx.lineTo(x + q[0], y + q[1]); }); fx.closePath(); fx.fill();
        fx.strokeStyle = "rgba(24,52,52,0.5)"; fx.lineWidth = 1; fx.beginPath();
        ridge.forEach(function (q, j) { if (q[1] > 58) return; (j && ridge[j - 1][1] <= 58) ? fx.lineTo(x + q[0], y + q[1]) : fx.moveTo(x + q[0], y + q[1]); }); fx.stroke();
        fx.fillStyle = "rgba(26,60,54,0.7)"; ridge.forEach(function (q, j) { if (j % 3 || q[1] > 50) return; fx.beginPath(); fx.ellipse(x + q[0] + 1, y + q[1] + 2.5, 2.2, 1.1, 0, 0, 6.283); fx.fill(); });
      } else if (p.g === "mu") {
        // a stand of distant trees in the 点叶 manner: a thin ink trunk each, foliage built
        // only from soft dabs of malachite and azurite (no outlines), the roots lost in mist
        var rn = rng(Math.floor(p.seed * 1000)), trees = 2 + Math.floor(rn() * 2), f1 = fx.filter;
        for (var tr = 0; tr < trees; tr++) {
          var tx = x + (tr - (trees - 1) / 2) * 16 + (rn() - 0.5) * 6, th = 30 + rn() * 22, lean = (rn() - 0.5) * 6, base = y + 28;
          fx.filter = "none"; fx.strokeStyle = "rgba(52,40,32,0.75)"; fx.lineWidth = 1.2; fx.lineCap = "round";
          fx.beginPath(); fx.moveTo(tx, base); fx.quadraticCurveTo(tx - lean, base - th * 0.5, tx + lean, base - th); fx.stroke();
          fx.filter = "blur(0.8px)";
          for (var dab = 0; dab < 46; dab++) {
            var hgt = rn(), wdt = (1 - hgt * 0.6) * 11;
            var dx3 = tx + lean * hgt * 2 - lean + (rn() - 0.5) * wdt * 2, dy3 = base - th * (0.35 + hgt * 0.7);
            var blue = rn() < 0.35;
            fx.fillStyle = blue ? "rgba(38,98,122," + (0.25 + rn() * 0.3).toFixed(2) + ")" : "rgba(58,128,100," + (0.25 + rn() * 0.35).toFixed(2) + ")";
            fx.beginPath(); fx.ellipse(dx3, dy3, 2.4 + rn() * 2.6, 1.4 + rn() * 1.4, (rn() - 0.5) * 0.6, 0, 6.283); fx.fill();
          }
        }
        fx.filter = f1;
        // mist swallows the foot of the trees
        fx.save(); fx.globalCompositeOperation = "destination-out";
        var mg = fx.createLinearGradient(0, y + 8, 0, y + 34); mg.addColorStop(0, "rgba(0,0,0,0)"); mg.addColorStop(1, "rgba(0,0,0,1)");
        fx.fillStyle = mg; fx.fillRect(x - 80, y + 8, 160, 60); fx.restore();
      } else if (p.g === "zhou") {
                fx.fillStyle = "rgba(243,234,210,0.95)"; fx.strokeStyle = "rgba(58,58,48,0.8)"; fx.lineWidth = 0.8;
        fx.beginPath(); fx.moveTo(x, y - 2); fx.lineTo(x, y - 36); fx.lineTo(x + 16, y - 4); fx.closePath(); fx.fill(); fx.stroke();
        fx.strokeStyle = "rgba(46,43,36,0.95)"; fx.lineWidth = 2.6; fx.lineCap = "round"; fx.beginPath(); fx.moveTo(x - 18, y); fx.quadraticCurveTo(x + 2, y + 7, x + 24, y); fx.stroke();
        fx.strokeStyle = "rgba(184,137,47,0.5)"; fx.lineWidth = 0.8; fx.beginPath(); fx.moveTo(x - 26, y + 8); fx.quadraticCurveTo(x + 2, y + 12, x + 32, y + 8); fx.stroke();
      } else if (p.g === "shui") {
        fx.strokeStyle = "rgba(184,137,47,0.7)"; fx.lineWidth = 1;
        for (var w = 0; w < 5; w++) {
          var wy = y - 16 + w * 8, wl = 70 - Math.abs(w - 2) * 14, ph = t / 1600 + w + p.seed;
          fx.beginPath(); for (var s = 0; s <= 20; s++) { var sx = x - wl / 2 + wl * s / 20, sy = wy + Math.sin(s * 0.9 + ph) * 1.6; s ? fx.lineTo(sx, sy) : fx.moveTo(sx, sy); } fx.stroke();
        }
      } else if (p.g === "yu") {
        fx.strokeStyle = "rgba(120,150,150,0.45)"; fx.lineWidth = 0.8;
        for (var d = 0; d < 26; d++) {
          var rx = x - 70 + ((d * 37 + p.seed * 13) % 140), ry = y - 30 + ((t / 6 + d * 53) % 120);
          fx.beginPath(); fx.moveTo(rx, ry); fx.lineTo(rx - 3, ry + 9); fx.stroke();
        }
      }
  }
  function drawPainted(t) {
    for (var i = painted.length - 1; i >= 0; i--) {
      var p = painted[i], age = (t - p.born) / 1000, a = Math.min(1, age / 0.9);
      if ((p.g === "niao" && age > 26) || (p.g === "yu" && age > 9)) { painted.splice(i, 1); continue; }
      if (p.g === "yu") a *= Math.max(0, Math.min(1, (9 - age) / 2));
      fx.save(); fx.globalAlpha = a;
      var x = p.x, y = p.y;
      if (p.g === "ri" || p.g === "yue" || p.g === "yun" || p.g === "shan" || p.g === "mu" || p.g === "zhou") {
        // painted once into its own little sheet, softened and mottled like mineral pigment
        // on silk, then laid on the picture
        if (!p.spr) bake(p, t);
        var drift = p.g === "yun" ? Math.sin(t / 9000 + p.seed) * 30 : p.g === "zhou" ? Math.sin(t / 7000 + p.seed) * 40 : 0;
        fx.drawImage(p.spr, x - 130 + drift, y - 130, 260, 260);
      } else {
        paintBody(p, x, y, t, age);
        if (p.g === "niao" && age > 20) fx.globalAlpha = a * (26 - age) / 6;
      }
      fx.restore();
    }
  }
  var fieldP = { x: -9999, y: -9999 };
  function drawField(t) {
    fieldP.x += (pointer.x - fieldP.x) * 0.12; fieldP.y += (pointer.y - fieldP.y) * 0.12;
    var scans = sigs.filter(function (z) { return z.k === "scan" && z.R; });
    if (fieldP.x < -500 && !scans.length) return;
    var gap = 26, R0 = 190, sig2 = 90 * 90, pull = 16;
    function warp(x, y) {
      var dx = x - fieldP.x, dy = y - fieldP.y, d2 = dx * dx + dy * dy, k = pull * Math.exp(-d2 / sig2), d = Math.sqrt(d2) || 1;
      return [x - dx / d * k, y - dy / d * k];
    }
    function alphaAt(x, y) {
      var a = Math.pow(Math.max(0, 1 - Math.hypot(x - fieldP.x, y - fieldP.y) / R0), 1.6);
      scans.forEach(function (sc) { var band = Math.abs(Math.hypot(x - sc.x, y - sc.y) - sc.R); if (band < 60) a = Math.max(a, (1 - band / 60) * (1 - (t - sc.t) / 1800) * 0.8); });
      return a;
    }
    fx.lineWidth = 0.6;
    var x0 = Math.floor((fieldP.x - R0) / gap) * gap, y0 = Math.floor((fieldP.y - R0) / gap) * gap;
    var cells = [];
    if (fieldP.x > -500) cells.push([x0, y0, x0 + R0 * 2 + gap, y0 + R0 * 2 + gap]);
    scans.forEach(function (sc) { cells.push([Math.floor((sc.x - sc.R - 60) / gap) * gap, Math.floor((sc.y - sc.R - 60) / gap) * gap, sc.x + sc.R + 60, sc.y + sc.R + 60]); });
    cells.forEach(function (c) {
      var xa = Math.max(c[0], -gap), xb = Math.min(c[2], W + gap), ya = Math.max(c[1], -gap), yb = Math.min(c[3], H + gap);
      for (var gx = xa; gx <= xb; gx += gap) for (var gy = ya; gy <= yb; gy += gap) {
        var a = alphaAt(gx, gy); if (a < 0.02) continue;
        var p0 = warp(gx, gy), p1 = warp(gx + gap, gy), p2 = warp(gx, gy + gap);
        fx.strokeStyle = "rgba(120,220,208," + (0.42 * a).toFixed(3) + ")";
        fx.beginPath(); fx.moveTo(p0[0], p0[1]); fx.lineTo(p1[0], p1[1]); fx.moveTo(p0[0], p0[1]); fx.lineTo(p2[0], p2[1]); fx.stroke();
        fx.fillStyle = "rgba(190,246,236," + (0.75 * a).toFixed(3) + ")"; fx.fillRect(p0[0] - 0.8, p0[1] - 0.8, 1.6, 1.6);
      }
    });
  }
  function drawFx() {
    if (!fx) return;
    var t = now(), m = mode();
    fx.clearRect(0, 0, W, H);
    if (theme === "snow") drawPlum(t);
    if (theme === "shanshui") drawPainted(t);
    while (trail.length && t - trail[0].t > 1600) trail.shift();
    // trails
    if (trail.length > 2 && m === "ink") {
      // A brush, not a pen: the stroke is built from bristles. It presses down where the
      // stroke begins, thins with speed, and lifts to a point at the tail; when the brush
      // moves fast the bristles run dry and break apart (飞白).
      var pts = [], col = theme === "fusion" ? "190,226,212" : "20,20,20";
      for (var i = 0; i < trail.length; i++) {
        var q = trail[i], age = (t - q.t) / 1100; if (age >= 1) continue;
        var pr = trail[Math.max(0, i - 1)], sp = Math.hypot(q.x - pr.x, q.y - pr.y) / Math.max(8, q.t - pr.t) * 16;
        pts.push({ x: q.x, y: q.y, age: age, sp: sp, seed: q.seed || (q.seed = Math.random()) });
      }
      var n = pts.length;
      if (n > 2) {
        // smooth the speed so the width breathes instead of jittering
        for (var sm = 1; sm < n; sm++) pts[sm].sp = pts[sm - 1].sp * 0.6 + pts[sm].sp * 0.4;
        for (var i2 = 0; i2 < n; i2++) {
          var P = pts[i2], A = pts[Math.max(0, i2 - 1)], B = pts[Math.min(n - 1, i2 + 1)];
          var tx = B.x - A.x, ty = B.y - A.y, tl = Math.hypot(tx, ty) || 1; P.nx = -ty / tl; P.ny = tx / tl;
          var u = i2 / (n - 1);                                   // 0 = oldest (tail), 1 = the brush now
          var lift = Math.pow(Math.min(1, u * 2.2), 0.8), press = 0.7 + 0.3 * Math.min(1, (1 - u) * 6 + 0.2);
          P.w = Math.max(2, Math.min(24, 26 - P.sp * 0.45)) * lift * press * (1 - P.age * 0.5);
        }
        // the body of the stroke: a filled ribbon with slightly ragged edges, a denser core,
        // and a soft wet bleed at the rim
        var fadeAll = 1 - pts[n - 1].age;
        function ribbon(scale, jag) {
          fx.beginPath();
          for (var r1 = 0; r1 < n; r1++) { var Q = pts[r1], wj = Q.w * scale * (1 + jag * (((Q.seed * 9301 + 49297) % 1) - 0.5)); r1 ? fx.lineTo(Q.x + Q.nx * wj / 2, Q.y + Q.ny * wj / 2) : fx.moveTo(Q.x + Q.nx * wj / 2, Q.y + Q.ny * wj / 2); }
          for (var r2 = n - 1; r2 >= 0; r2--) { var Q2 = pts[r2], wj2 = Q2.w * scale * (1 + jag * (((Q2.seed * 7919 + 104729) % 1) - 0.5)); fx.lineTo(Q2.x - Q2.nx * wj2 / 2, Q2.y - Q2.ny * wj2 / 2); }
          fx.closePath(); fx.fill();
        }
        fx.save();
        fx.shadowColor = "rgba(" + col + "," + (0.35 * fadeAll).toFixed(3) + ")"; fx.shadowBlur = 3;
        fx.fillStyle = "rgba(" + col + "," + (0.42 * fadeAll).toFixed(3) + ")"; ribbon(1, 0.18);
        fx.shadowBlur = 0;
        for (var lay = 0; lay < 4; lay++) { fx.fillStyle = "rgba(" + col + "," + (0.16 * fadeAll).toFixed(3) + ")"; ribbon(0.88 - lay * 0.16, 0.1); }
        // brush hairs: fine streaks along the stroke; where it moved fast they open into flying-white
        fx.globalCompositeOperation = "destination-out"; fx.lineCap = "butt";
        for (var bj = 0; bj < 9; bj++) {
          var off = (bj / 8 - 0.5) * 0.86, open3 = false;
          fx.lineWidth = 0.6 + ((bj * 37) % 5) * 0.25;
          fx.beginPath();
          for (var k3 = 0; k3 < n; k3++) {
            var P1 = pts[k3], dry = Math.min(1, Math.max(0, (P1.sp - 5) / 14));
            var h = Math.sin((bj + 1) * 12.9898 + Math.floor(k3 / 3) * 7.31) * 43758.5453; h -= Math.floor(h);
            var cut = 0.22 + 0.78 * dry;
            if (h > 0.35 + dry * 0.6) { if (open3) { fx.stroke(); fx.beginPath(); open3 = false; } continue; }
            fx.strokeStyle = "rgba(0,0,0," + cut.toFixed(2) + ")";
            var bx3 = P1.x + P1.nx * off * P1.w, by3 = P1.y + P1.ny * off * P1.w;
            if (open3) fx.lineTo(bx3, by3); else { fx.moveTo(bx3, by3); open3 = true; }
          }
          if (open3) fx.stroke();
        }
        fx.restore();
      }
    }
    // fusion, the future of the scroll: a fine lattice appears around the pointer and bends
    // into it like a field around a mass (a tensor field over the landscape)
    if (theme === "fusion") drawField(t);
    // 洒金: gold leaf shaken loose by the pointer drifts down and settles away
    for (var gl = leaf.length - 1; gl >= 0; gl--) {
      var lf = leaf[gl], la2 = (t - lf.t) / lf.life; if (la2 >= 1) { leaf.splice(gl, 1); continue; }
      lf.x += lf.vx + Math.sin(t / 700 + lf.sw) * 0.25; lf.y += lf.vy; lf.vx *= 0.985; lf.vy = lf.vy * 0.98 + 0.012; lf.rot += lf.spin;
      var shine = 0.55 + 0.45 * Math.cos(lf.rot * 2), lalpha = (la2 < 0.1 ? la2 / 0.1 : 1 - Math.pow((la2 - 0.1) / 0.9, 2));
      fx.save(); fx.translate(lf.x, lf.y); fx.rotate(lf.rot); fx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(lf.rot * 1.3)));
      fx.fillStyle = "rgba(" + Math.round(196 + 50 * shine) + "," + Math.round(150 + 70 * shine) + "," + Math.round(60 + 80 * shine) + "," + (0.9 * lalpha).toFixed(3) + ")";
      fx.beginPath(); fx.moveTo(lf.p[0], lf.p[1]); for (var lv = 2; lv < lf.p.length; lv += 2) fx.lineTo(lf.p[lv], lf.p[lv + 1]); fx.closePath(); fx.fill();
      fx.restore();
    }
    // live constellation: stars near the pointer warm up, lean gently toward it, and each
    // joins its two nearest warm neighbours; when the pointer moves on they cool and let go.
    // the brush of stars: the pointer sheds new stars that drift apart and keep re-linking
    // to their nearest neighbours, so the figure is never quite the same twice
    if (sparks.length) {
      var live2 = [];
      for (var sk = sparks.length - 1; sk >= 0; sk--) {
        var spk = sparks[sk], sa3 = (t - spk.t) / spk.life; if (sa3 >= 1) { sparks.splice(sk, 1); continue; }
        spk.x += spk.vx; spk.y += spk.vy; spk.vx *= 0.995; spk.vy *= 0.995;
        spk.a = (sa3 < 0.08 ? sa3 / 0.08 : 1 - Math.pow((sa3 - 0.08) / 0.92, 1.6)) * (0.7 + 0.3 * Math.sin(t / 260 + spk.ph));
        live2.push(spk);
      }
      fx.lineWidth = 0.6;
      for (var s1 = 0; s1 < live2.length; s1++) {
        var A2 = live2[s1], c1 = null, c2 = null, e1 = 1e9, e2 = 1e9;
        for (var s2 = 0; s2 < live2.length; s2++) {
          if (s2 === s1) continue; var B2 = live2[s2], db = Math.hypot(B2.x - A2.x, B2.y - A2.y);
          if (db > 95) continue;
          if (db < e1) { c2 = c1; e2 = e1; c1 = B2; e1 = db; } else if (db < e2) { c2 = B2; e2 = db; }
        }
        [[c1, e1], [c2, e2]].forEach(function (o) {
          if (!o[0]) return; var al3 = Math.min(A2.a, o[0].a) * (1 - o[1] / 95) * 0.6; if (al3 < 0.01) return;
          fx.strokeStyle = "rgba(216,191,138," + al3.toFixed(3) + ")"; fx.beginPath(); fx.moveTo(A2.x, A2.y); fx.lineTo(o[0].x, o[0].y); fx.stroke();
        });
        var rr4 = 1.5 + A2.s * 2.2, g8 = fx.createRadialGradient(A2.x, A2.y, 0, A2.x, A2.y, rr4 * 2.2);
        g8.addColorStop(0, "rgba(255,248,228," + A2.a.toFixed(3) + ")"); g8.addColorStop(0.3, "rgba(236,214,166," + (0.4 * A2.a).toFixed(3) + ")"); g8.addColorStop(1, "rgba(236,214,166,0)");
        fx.fillStyle = g8; fx.beginPath(); fx.arc(A2.x, A2.y, rr4 * 2.2, 0, 6.283); fx.fill();
      }
    }
    if (theme === "night" && STAR_FX === "lit") {
      var fade0 = theme === "fusion" ? Math.max(0, 1 - scrollP * 1.6) : 1, hot = [];
      for (var hs = 0; hs < parts.length; hs++) {
        var hp = parts[hs]; if (!hp.star || (hp.dust && hp.size < 0.75)) continue;
        var hd = Math.hypot(hp.x - pointer.x, hp.y - pointer.y), target = Math.max(0, 1 - hd / 240);
        hp.heat = (hp.heat || 0) + (target - (hp.heat || 0)) * (target > (hp.heat || 0) ? 0.14 : 0.025);
        var pull = target * target * 0.22;
        hp.ax = (hp.ax || 0) + ((pointer.x - hp.x) * pull - (hp.ax || 0)) * 0.08;
        hp.ay = (hp.ay || 0) + ((pointer.y - hp.y) * pull - (hp.ay || 0)) * 0.08;
        if (hp.heat > 0.02) hot.push(hp);
      }
      fx.lineWidth = 0.7;
      for (var h1 = 0; h1 < hot.length; h1++) {
        var A = hot[h1], ax1 = A.x + A.ax, ay1 = A.y + A.ay, n1 = null, n2 = null, d1 = 1e9, d2b = 1e9;
        for (var h2 = 0; h2 < hot.length; h2++) {
          if (h2 === h1) continue;
          var B = hot[h2], dd = Math.hypot(B.x + B.ax - ax1, B.y + B.ay - ay1);
          if (dd > 175) continue;
          if (dd < d1) { n2 = n1; d2b = d1; n1 = B; d1 = dd; } else if (dd < d2b) { n2 = B; d2b = dd; }
        }
        [[n1, d1], [n2, d2b]].forEach(function (o) {
          var B = o[0]; if (!B) return;
          var al = Math.min(A.heat, B.heat) * (1 - o[1] / 175) * 0.8 * fade0; if (al < 0.01) return;
          fx.strokeStyle = "rgba(216,191,138," + al.toFixed(3) + ")";
          fx.beginPath(); fx.moveTo(ax1, ay1); fx.lineTo(B.x + B.ax, B.y + B.ay); fx.stroke();
        });
        var gr2 = 2.4 + A.size * 1.6, ga = A.heat * fade0, gg = fx.createRadialGradient(ax1, ay1, 0, ax1, ay1, gr2 * 2.4);
        gg.addColorStop(0, "rgba(255,246,220," + (0.85 * ga).toFixed(3) + ")"); gg.addColorStop(0.3, "rgba(232,210,160," + (0.3 * ga).toFixed(3) + ")"); gg.addColorStop(1, "rgba(232,210,160,0)");
        fx.fillStyle = gg; fx.beginPath(); fx.arc(ax1, ay1, gr2 * 2.4, 0, 6.283); fx.fill();
      }
    }
    // constellations drawn by a click
    if (theme === "night" || theme === "fusion") {
      var fade = theme === "fusion" ? Math.max(0, 1 - scrollP * 1.6) : 1;
      for (var L = links.length - 1; L >= 0; L--) {
        var ln = links[L], la = t - ln.t; if (la < 0) continue;
        var life = 5200 + ln.hold; if (la > life) { links.splice(L, 1); continue; }
        var grow = Math.min(1, la / 380), al = (la < life - 1600 ? 1 : (life - la) / 1600) * fade;
        fx.strokeStyle = "rgba(216,191,138," + (0.55 * al).toFixed(3) + ")"; fx.lineWidth = 0.7;
        var lax = ln.a.x + (ln.a.ax || 0), lay = ln.a.y + (ln.a.ay || 0), lbx = ln.b.x + (ln.b.ax || 0), lby = ln.b.y + (ln.b.ay || 0);
        fx.beginPath(); fx.moveTo(lax, lay); fx.lineTo(lax + (lbx - lax) * grow, lay + (lby - lay) * grow); fx.stroke();
      }
      for (var s = 0; s < parts.length; s++) {
        var st = parts[s]; if (!st.lit) continue;
        var sa = t - st.lit; if (sa < 0) continue; if (sa > 7000) { st.lit = 0; continue; }
        var cx0 = st.x + (st.ax || 0), cy0 = st.y + (st.ay || 0), k = (sa < 5400 ? 1 : (7000 - sa) / 1600) * fade, rr = 3.2 + st.size * 1.5;
        var g = fx.createRadialGradient(cx0, cy0, 0, cx0, cy0, rr * 2.6);
        g.addColorStop(0, "rgba(255,246,220," + (0.9 * k).toFixed(3) + ")"); g.addColorStop(0.25, "rgba(232,210,160," + (0.35 * k).toFixed(3) + ")"); g.addColorStop(1, "rgba(232,210,160,0)");
        fx.fillStyle = g; fx.beginPath(); fx.arc(cx0, cy0, rr * 2.6, 0, 6.283); fx.fill();
        fx.strokeStyle = "rgba(216,191,138," + (0.45 * k).toFixed(3) + ")"; fx.lineWidth = 0.6;
        fx.beginPath(); fx.arc(cx0, cy0, rr + 2, 0, 6.283); fx.stroke();
      }
    }
    // click signatures
    for (var e = sigs.length - 1; e >= 0; e--) {
      var sg = sigs[e], ea = t - sg.t;
      if (sg.k === "flare") {
        var kf = ea / 900; if (kf > 1) { sigs.splice(e, 1); continue; }
        fx.strokeStyle = "rgba(255,240,210," + (0.8 * (1 - kf)).toFixed(3) + ")"; fx.lineWidth = 0.8;
        var R = 6 + kf * 26; fx.beginPath(); fx.moveTo(sg.x - R, sg.y); fx.lineTo(sg.x + R, sg.y); fx.moveTo(sg.x, sg.y - R); fx.lineTo(sg.x, sg.y + R); fx.stroke();
      } else if (sg.k === "ink") {
        var ki = ea / 2600; if (ki > 1) { sigs.splice(e, 1); continue; }
        var spread = 1 - Math.pow(1 - Math.min(1, ki * 1.6), 3), alpha = ki < 0.55 ? 1 : 1 - (ki - 0.55) / 0.45;
        for (var bb = 0; bb < sg.blobs.length; bb++) {
          var bl = sg.blobs[bb], bx = sg.x + Math.cos(bl.a) * bl.d * spread, by = sg.y + Math.sin(bl.a) * bl.d * spread, rad = bl.r * (0.25 + spread * bl.w);
          var gi = fx.createRadialGradient(bx, by, 0, bx, by, rad);
          var ic = sg.c || "18,18,18"; gi.addColorStop(0, "rgba(" + ic + "," + (0.2 * alpha).toFixed(3) + ")"); gi.addColorStop(0.55, "rgba(" + ic + "," + (0.1 * alpha).toFixed(3) + ")"); gi.addColorStop(1, "rgba(" + ic + ",0)");
          fx.fillStyle = gi; fx.beginPath(); fx.arc(bx, by, rad, 0, 6.283); fx.fill();
        }
        // a darker core where the drop first touched
      } else if (sg.k === "oracle") {
        // an oracle-bone pictograph traced stroke by stroke in gold, then it comes apart
        // into gold leaf
        var kc = ea / 3400; if (kc > 0.85) { sigs.splice(e, 1); continue; }
        var G = ORACLE[sg.g], S = sg.size, draw = Math.min(1, kc / 0.4) * G.length, hold = kc < 0.6 ? 1 : Math.max(0, 1 - (kc - 0.6) / 0.25);
        fx.save(); fx.lineCap = "round"; fx.lineJoin = "round";
        fx.shadowColor = "rgba(120,80,20," + (0.3 * hold).toFixed(3) + ")"; fx.shadowBlur = 4;
        var gg2 = fx.createLinearGradient(sg.x - S, sg.y - S, sg.x + S, sg.y + S);
        gg2.addColorStop(0, "rgba(168,120,38," + hold.toFixed(3) + ")"); gg2.addColorStop(0.5, "rgba(232,198,112," + hold.toFixed(3) + ")"); gg2.addColorStop(1, "rgba(170,122,40," + hold.toFixed(3) + ")");
        fx.strokeStyle = gg2; fx.lineWidth = S * 0.075;
        for (var gs = 0; gs < G.length && gs < draw; gs++) {
          var stroke = G[gs], part = Math.min(1, draw - gs), upto2 = Math.max(2, Math.ceil(stroke.length * part));
          fx.beginPath();
          for (var gp2 = 0; gp2 < upto2 && gp2 < stroke.length; gp2++) {
            var vx2 = sg.x + stroke[gp2][0] * S, vy2 = sg.y + stroke[gp2][1] * S;
            gp2 ? fx.lineTo(vx2, vy2) : fx.moveTo(vx2, vy2);
          }
          fx.stroke();
        }
        fx.restore();
        if (kc > 0.6 && !sg.burst) { sg.burst = true; paint(sg.g, sg.x, sg.y); for (var gd = 0; gd < 14; gd++) goldLeaf(sg.x, sg.y, S * 1.2, -0.1); }
      } else if (sg.k === "scan") {
        // a scan pulse: one bright ring sweeps out, the lattice lights up where it passes,
        // corner ticks lock on, and the point's coordinates read out in small mono type
        var kq = ea / 1800; if (kq > 1) { sigs.splice(e, 1); continue; }
        var R9 = 10 + kq * Math.max(W, H) * 0.45, a9 = 1 - kq;
        fx.strokeStyle = "rgba(140,236,222," + (0.7 * a9).toFixed(3) + ")"; fx.lineWidth = 1;
        fx.beginPath(); fx.arc(sg.x, sg.y, R9, 0, 6.283); fx.stroke();
        fx.strokeStyle = "rgba(140,236,222," + (0.18 * a9).toFixed(3) + ")"; fx.lineWidth = 6;
        fx.beginPath(); fx.arc(sg.x, sg.y, Math.max(0, R9 - 5), 0, 6.283); fx.stroke();
        var lock = Math.min(1, ea / 260), tk = 18 - lock * 8, tl9 = 7, al9 = Math.max(0, 1 - Math.max(0, ea - 1100) / 700);
        fx.strokeStyle = "rgba(190,246,236," + (0.85 * al9).toFixed(3) + ")"; fx.lineWidth = 1.1; fx.beginPath();
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
          var cx9 = sg.x + c[0] * tk, cy9 = sg.y + c[1] * tk;
          fx.moveTo(cx9, cy9 - c[1] * tl9); fx.lineTo(cx9, cy9); fx.lineTo(cx9 - c[0] * tl9, cy9);
        });
        fx.stroke();
        fx.fillStyle = "rgba(190,246,236," + (0.8 * al9).toFixed(3) + ")"; fx.font = '10px ui-monospace, "SFMono-Regular", Menlo, monospace'; fx.textAlign = "left"; fx.textBaseline = "top";
        fx.fillText("x " + (sg.x / W).toFixed(3) + "  y " + (sg.y / H).toFixed(3), sg.x + 22, sg.y + 14);
        sg.R = R9;
      }
    }
  }

  /* ---------- the name seal, stamped at the end of the page like the close of a scroll ---------- */
  function addSeal() {
    var footer = document.querySelector(".page-footer footer, .page-footer");
    var tpl = document.getElementById("art-seal-tpl");
    if (!footer || !tpl || document.querySelector(".art-seal-stamp")) return;
    var seal = document.createElement("div");
    seal.className = "art-seal-stamp";
    seal.appendChild(tpl.content.cloneNode(true));
    footer.insertBefore(seal, footer.firstChild);
  }

  /* ---------- go ---------- */
  var svg = document.getElementById("art-mountains");
  if (svg) {
    var defs = buildDefs(svg);
    buildNight(svg, defs); buildInk(svg, defs); buildShanshui(svg, defs);
  }
  addSeal();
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
