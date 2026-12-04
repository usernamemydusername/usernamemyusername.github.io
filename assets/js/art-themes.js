/*
 * Art styles for the personal site. Every picture here is drawn in code.
 *
 *   ink      墨  ink wash on rice paper (default)
 *   night    星  starry night, composed like Ma Yuan's "one corner": a cliff and an old pine
 *               in the lower left, the rest of the picture left to the sky
 *   shanshui 青  blue-green landscape built from grains of mineral pigment: azurite on
 *               the peaks, malachite on the slopes, a glint of gold, on silk
 *   snow     雪  snow, drawn only with particles: far ridges stippled out of settled snow,
 *               flakes falling at three depths, a few plum petals in the wind
 *   fusion   融  one hand-scroll that unrolls as you scroll: night -> moonlit ink -> blue-green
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
        fill: "none", stroke: "#2c3d3a", "stroke-width": "1.3", "stroke-linecap": "round", opacity: "0.55" }, geese);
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
  var scrollP = 0, theme = root.dataset.art || "ink", running = false;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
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
    // The pointer is a breath of wind: grains near it slide sideways along the slope and
    // settle back, but always stay on the mountain's surface, so the outline never dents.
    if (!reduceMotion) {
      m.x += m.v; if (m.x > W + 4) m.x = -4;
      var dx = m.x + m.ox - pointer.x, dy = m.baseY - pointer.y, d2 = dx * dx + dy * dy;
      if (d2 < 9000) { var k = (1 - d2 / 9000) * 1.6; m.ox += (dx >= 0 ? 1 : -1) * k; }
      m.ox *= 0.95;
    }
    var x = m.x + m.ox;
    var top = f((x / W) * 0.94 + 0.03) / 900 * H;
    var wave = reduceMotion ? 0 : Math.sin(t / 2400 + m.ph) * amp * 0.35 * (1 - Math.exp(-m.dy / (H * 0.03)));
    m.baseY = top + m.dy + wave + scrollP * (m.l + 1) * -14;
    return [x, m.baseY];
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
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill();
        if (p.size > 1.4) {
          ctx.strokeStyle = "rgba(" + c + "," + (a * 0.35).toFixed(3) + ")"; ctx.lineWidth = 0.6; ctx.beginPath();
          ctx.moveTo(p.x - p.size * 4, p.y); ctx.lineTo(p.x + p.size * 4, p.y);
          ctx.moveTo(p.x, p.y - p.size * 4); ctx.lineTo(p.x, p.y + p.size * 4); ctx.stroke();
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
    for (var e = effects.length - 1; e >= 0; e--) {
      var fx = effects[e], k2 = fx.life / fx.max;
      if (fx.kind === "ink") {
        for (var b = 0; b < fx.blobs.length; b++) {
          var bl = fx.blobs[b], rad = bl.r * (0.3 + Math.sqrt(k2) * 1.2), bx = fx.x + bl.dx * k2, by = fx.y + bl.dy * k2;
          var gi = ctx.createRadialGradient(bx, by, 0, bx, by, rad);
          gi.addColorStop(0, "rgba(20,20,20," + (0.28 * (1 - k2)).toFixed(3) + ")");
          gi.addColorStop(0.7, "rgba(20,20,20," + (0.12 * (1 - k2)).toFixed(3) + ")");
          gi.addColorStop(1, "rgba(20,20,20,0)");
          ctx.fillStyle = gi; ctx.beginPath(); ctx.arc(bx, by, rad, 0, 6.283); ctx.fill();
        }
      } else if (fx.kind === "star" || fx.kind === "snow") {
        var col = fx.kind === "snow" ? "196,52,43" : "220,210,255", nn = fx.kind === "snow" ? 6 : 10;
        for (var q = 0; q < nn; q++) {
          var ang = q / nn * 6.283 + fx.spin, dd = k2 * 40;
          ctx.fillStyle = "rgba(" + col + "," + (1 - k2).toFixed(3) + ")";
          ctx.beginPath(); ctx.arc(fx.x + Math.cos(ang) * dd, fx.y + Math.sin(ang) * dd, (fx.kind === "snow" ? 3 : 1.4) * (1 - k2) + 0.3, 0, 6.283); ctx.fill();
        }
      } else {
        for (var ring = 0; ring < 3; ring++) {
          var kr = k2 - ring * 0.15; if (kr <= 0) continue;
          ctx.strokeStyle = "rgba(201,162,74," + (0.7 * (1 - kr)).toFixed(3) + ")"; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(fx.x, fx.y, kr * 70, kr * 26, 0, 0, 6.283); ctx.stroke();
        }
      }
      if (++fx.life > fx.max) effects.splice(e, 1);
    }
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

  // A click on empty space leaves a mark in the current medium.
  document.addEventListener("pointerdown", function (e) {
    if (reduceMotion || e.button !== 0) return;
    if (e.target.closest("a,button,input,textarea,select,label,summary,[role=button],img,svg,pre,code,p,li,h1,h2,h3,h4,td,#art-picker")) return;
    var kind = theme === "ink" ? "ink" : theme === "night" ? "star" : theme === "snow" ? "snow" : theme === "shanshui" ? "gold" : (scrollP < 0.5 ? "star" : "gold");
    var fx = { x: e.clientX, y: e.clientY, life: 0, max: kind === "ink" ? 110 : 55, kind: kind, spin: Math.random() * 6 };
    if (kind === "ink") { fx.blobs = []; for (var i = 0; i < 7; i++) fx.blobs.push({ r: 14 + Math.random() * 26, dx: (Math.random() - 0.5) * 50, dy: (Math.random() - 0.5) * 50 }); }
    effects.push(fx);
  });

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
  apply(THEMES.indexOf(theme) >= 0 ? theme : "ink");
  if (canvas && ctx) {
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", function () { document.hidden ? stop() : start(); });
    start();
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
})();
