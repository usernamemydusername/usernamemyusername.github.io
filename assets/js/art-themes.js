/*
 * Art styles for the personal site. Every picture here is drawn in code.
 *
 *   ink      墨  ink wash on rice paper (default)
 *   night    星  starry night, composed like Ma Yuan's "one corner": a cliff and an old pine
 *               in the lower left, the rest of the picture left to the sky
 *   shanshui 青  blue-green landscape, composed like a long horizontal scroll in the
 *               "A Thousand Li of Rivers and Mountains" manner: massifs rising from water,
 *               azurite tops, malachite slopes, ochre feet, a bridge, houses and a boat
 *   snow     雪  snow scene after Fan Kuan's monumental winter landscapes: the sky washed
 *               dark so the white peak shows, a cold forest of bare trees, a plum branch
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
    grad(defs, "g-night-far", [["0", "#2b2366"], ["1", "#120e35", 0.9]]);
    grad(defs, "g-cliff", [["0", "#1a1442"], ["0.5", "#100c2e"], ["1", "#06051a"]]);
    var g = el("g", { class: "m-night" }, svg);
    el("path", { d: area(softRidge(11, 790, 60, 0.5)), fill: "url(#g-night-far)", opacity: "0.75", class: "layer far" }, g);
    el("ellipse", { cx: "1100", cy: "780", rx: "800", ry: "30", filter: "url(#mist)", class: "mist" }, g);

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
    el("path", { d: tex, stroke: "#3a3180", "stroke-width": "1.4", fill: "none", opacity: "0.25", "stroke-linecap": "round", filter: "url(#brush)" }, cliff);

    // an old pine leaning out over the drop
    var pine = el("g", { class: "layer near" }, corner);
    var bark = "#07051a";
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

  /* ---------- 青 blue-green landscape ---------- */
  function peakPath(x, base, h, w, lean) {
    var top = base - h, L = x - w / 2, R = x + w / 2, tx = x + lean * w;
    return "M" + f1(L) + " " + f1(base) +
      " C" + f1(L + w * 0.08) + " " + f1(base - h * 0.45) + " " + f1(tx - w * 0.22) + " " + f1(top + h * 0.28) + " " + f1(tx - w * 0.1) + " " + f1(top + h * 0.06) +
      " Q" + f1(tx) + " " + f1(top - h * 0.03) + " " + f1(tx + w * 0.1) + " " + f1(top + h * 0.07) +
      " C" + f1(tx + w * 0.22) + " " + f1(top + h * 0.3) + " " + f1(R - w * 0.1) + " " + f1(base - h * 0.4) + " " + f1(R) + " " + f1(base) + " Z";
  }
  function massif(g, cx, base, height, width, n, seed, cls) {
    var r = rng(seed), peaks = [];
    for (var i = 0; i < n; i++) {
      var off = i === 0 ? 0 : (r() - 0.5) * width;
      var h = i === 0 ? height : height * (0.35 + r() * 0.45) * (1 - Math.abs(off) / width * 0.8);
      peaks.push({ x: cx + off, h: h, w: h * (0.42 + r() * 0.2), lean: (r() - 0.5) * 0.2 });
    }
    peaks.sort(function (a, b) { return b.h - a.h; }); // tall ones behind
    var grp = el("g", { class: cls }, g);
    peaks.forEach(function (p, idx) {
      el("path", { d: peakPath(p.x, base, p.h, p.w, p.lean), fill: "url(#g-qing-peak)", stroke: "#24594d", "stroke-width": "1.1", "stroke-opacity": "0.55" }, grp);
      var top = base - p.h, tx = p.x + p.lean * p.w, d = "";
      for (var k = 0; k < 3; k++) {
        var sx = tx + (r() - 0.5) * p.w * 0.25;
        d += "M" + f1(sx) + " " + f1(top + p.h * (0.12 + k * 0.08)) + " q" + f1(-p.w * (0.08 + r() * 0.1)) + " " + f1(p.h * 0.25) + " " + f1(-p.w * (0.1 + r() * 0.12)) + " " + f1(p.h * (0.5 - k * 0.08));
      }
      el("path", { d: d, stroke: "#1f4f48", "stroke-width": "1", fill: "none", opacity: "0.35" }, grp);
      if (idx % 2 === 0) { // dotted trees at the foot
        var dots = "";
        for (var t = 0; t < 7; t++) dots += "M" + f1(p.x - p.w * 0.35 + r() * p.w * 0.7) + " " + f1(base - 4 - r() * p.h * 0.14) + " h0.1";
        el("path", { d: dots, stroke: "#1d4a3a", "stroke-width": "5", "stroke-linecap": "round", opacity: "0.7" }, grp);
      }
    });
    return grp;
  }
  function buildShanshui(svg, defs) {
    grad(defs, "g-qing-peak", [["0", "#1b4f72"], ["0.22", "#22698a"], ["0.48", "#2f8a6e"], ["0.8", "#7da86a"], ["1", "#c9a86c"]]);
    grad(defs, "g-qing-far", [["0", "#8fb9b8"], ["1", "#e2d6b0", 0.2]]);
    grad(defs, "g-water", [["0", "#cfe0cf", 0.9], ["1", "#e9dcb6", 0.6]]);
    var g = el("g", { class: "m-qing" }, svg);
    var far = el("g", { class: "layer far", opacity: "0.7" }, g);
    var r = rng(5);
    for (var i = 0; i < 14; i++) {
      var x = -40 + i * 125 + r() * 50, h = 60 + r() * 90;
      el("path", { d: peakPath(x, 690, h, h * 1.3, (r() - 0.5) * 0.2), fill: "url(#g-qing-far)" }, far);
    }
    el("rect", { x: "-60", y: "700", width: "1720", height: "260", fill: "url(#g-water)", class: "layer far" }, g);
    var ripples = "";
    for (var j = 0; j < 46; j++) {
      var rx = -40 + r() * 1700, ry = 712 + r() * 220, len = 30 + r() * 70;
      ripples += "M" + f1(rx) + " " + f1(ry) + " q" + f1(len / 4) + " -3 " + f1(len / 2) + " 0 t" + f1(len / 2) + " 0";
    }
    el("path", { d: ripples, stroke: "#5f948a", "stroke-width": "0.9", fill: "none", opacity: "0.45", class: "layer far" }, g);
    massif(g, 330, 728, 500, 520, 8, 31, "layer mid");
    el("ellipse", { cx: "300", cy: "560", rx: "420", ry: "28", filter: "url(#mist)", class: "mist" }, g);
    massif(g, 1290, 722, 360, 480, 7, 47, "layer mid");
    el("ellipse", { cx: "1300", cy: "610", rx: "360", ry: "24", filter: "url(#mist)", class: "mist" }, g);
    massif(g, 840, 742, 150, 200, 4, 12, "layer near");
    el("ellipse", { cx: "800", cy: "722", rx: "900", ry: "22", filter: "url(#mist)", class: "mist" }, g);
    var life = el("g", { class: "layer near" }, g);
    el("path", { d: "M560 742 Q 700 726 780 738", stroke: "#6b4b2a", "stroke-width": "3", fill: "none" }, life);
    var posts = "";
    for (var p = 0; p < 9; p++) posts += "M" + (575 + p * 23) + " " + f1(740 - Math.sin(p / 8 * Math.PI) * 13) + " v12";
    el("path", { d: posts, stroke: "#6b4b2a", "stroke-width": "1.5" }, life);
    el("path", { d: "M656 726 h22 v-10 h-22 Z", fill: "#f2ead6", stroke: "#6b4b2a", "stroke-width": "1" }, life);
    el("path", { d: "M650 717 L667 706 L684 717 Z", fill: "#3b3b3b" }, life);
    [[200, 724], [228, 726], [420, 722], [1210, 716], [1236, 719]].forEach(function (hs) {
      el("rect", { x: hs[0], y: hs[1] - 8, width: "16", height: "8", fill: "#f4ecd8", stroke: "#6b4b2a", "stroke-width": "0.8" }, life);
      el("path", { d: "M" + (hs[0] - 3) + " " + (hs[1] - 8) + " L" + (hs[0] + 8) + " " + (hs[1] - 15) + " L" + (hs[0] + 19) + " " + (hs[1] - 8) + " Z", fill: "#3b3b3b" }, life);
    });
    el("path", { d: "M1010 812 Q1040 822 1072 812 Q1062 819 1040 820 Q1020 819 1010 812 Z", fill: "#5a3b22" }, life);
    el("circle", { cx: "1046", cy: "804", r: "2.4", fill: "#2a2a2a" }, life);
    el("path", { d: "M1056 812 L1080 798", stroke: "#5a3b22", "stroke-width": "1.2" }, life);
  }

  /* ---------- 雪 snow ---------- */
  function tree(x, y, len, ang, depth, w, r, ink, snow) {
    var x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    var bend = (r() - 0.5) * len * 0.25;
    var mx = (x + x2) / 2 + Math.cos(ang + Math.PI / 2) * bend, my = (y + y2) / 2 + Math.sin(ang + Math.PI / 2) * bend;
    ink.push(["M" + f1(x) + " " + f1(y) + " Q" + f1(mx) + " " + f1(my) + " " + f1(x2) + " " + f1(y2), w]);
    if (depth <= 4 && Math.abs(Math.sin(ang)) < 0.85) snow.push("M" + f1(x) + " " + f1(y - w * 0.6) + " Q" + f1(mx) + " " + f1(my - w * 0.6) + " " + f1(x2) + " " + f1(y2 - w * 0.6));
    if (depth === 0) return;
    var kids = depth > 3 ? 2 + (r() < 0.4 ? 1 : 0) : 2;
    for (var i = 0; i < kids; i++) {
      var na = ang + (i - (kids - 1) / 2) * (0.5 + r() * 0.35) + (r() - 0.5) * 0.3;
      tree(x2, y2, len * (0.62 + r() * 0.16), na, depth - 1, w * 0.68, r, ink, snow);
    }
  }
  function drawTree(g, x, y, h, seed) {
    var r = rng(seed), ink = [], snow = [];
    tree(x, y, h * 0.34, -Math.PI / 2 + (r() - 0.5) * 0.15, 6, 7 + h / 60, r, ink, snow);
    ink.forEach(function (s) { el("path", { d: s[0], stroke: "#202428", "stroke-width": f1(Math.max(0.6, s[1])), fill: "none", "stroke-linecap": "round" }, g); });
    el("path", { d: snow.join(" "), stroke: "#fbfcfd", "stroke-width": "1.6", fill: "none", "stroke-linecap": "round", opacity: "0.95" }, g);
  }
  function blossom(g, x, y, s, r) {
    for (var i = 0; i < 5; i++) {
      var a = i / 5 * Math.PI * 2 + r();
      el("circle", { cx: f1(x + Math.cos(a) * s * 0.9), cy: f1(y + Math.sin(a) * s * 0.9), r: f1(s * 0.75), fill: "#c4352b" }, g);
    }
    el("circle", { cx: f1(x), cy: f1(y), r: f1(s * 0.45), fill: "#f1c35b" }, g);
  }
  function buildSnow(svg, defs) {
    grad(defs, "g-snow-peak", [["0", "#ffffff"], ["0.35", "#f2f5f7"], ["0.75", "#d3dae0"], ["1", "#a9b3bc"]]);
    var sb = el("filter", { id: "snow-blur", filterUnits: "userSpaceOnUse", x: "-100", y: "0", width: "1800", height: "1000" }, defs);
    el("feGaussianBlur", { stdDeviation: "7" }, sb);
    var g = el("g", { class: "m-snow" }, svg);
    var mtn = el("g", { class: "layer far" }, g);
    var r = rng(77);
    [[[-60, 760], [-60, 470], [60, 430], [170, 470], [280, 420], [400, 520], [470, 620], [520, 760]],
      [[1080, 760], [1150, 560], [1250, 430], [1340, 470], [1440, 380], [1560, 430], [1660, 420], [1660, 760]],
      [[430, 760], [520, 520], [600, 330], [690, 190], [790, 135], [880, 160], [960, 250], [1040, 380], [1120, 560], [1180, 760]]]
      .forEach(function (pts, k) {
        var outline = crag(pts, 90 + k, 7);
        el("path", { d: outline, fill: "url(#g-snow-peak)", stroke: "#2b2f33", "stroke-width": k === 2 ? "2.2" : "1.6", "stroke-linejoin": "round", filter: "url(#ink-edge)" }, mtn);
        // ink washed into the ravines, so the snow on the ridges reads as white
        var clip = el("clipPath", { id: "snow-clip-" + k }, defs);
        el("path", { d: outline }, clip);
        var wash = el("g", { "clip-path": "url(#snow-clip-" + k + ")" }, mtn);
        var wx0 = Math.min.apply(null, pts.map(function (q) { return q[0]; })), wx1 = Math.max.apply(null, pts.map(function (q) { return q[0]; }));
        var wy0 = Math.min.apply(null, pts.map(function (q) { return q[1]; }));
        for (var v = 0; v < (k === 2 ? 7 : 4); v++) {
          var vx = wx0 + (wx1 - wx0) * (0.15 + 0.7 * (v + r() * 0.6) / (k === 2 ? 7 : 4)), vy = wy0 + 60 + r() * 120;
          el("path", { d: "M" + f1(vx) + " " + f1(vy) + " q" + f1((r() - 0.5) * 60) + " " + f1((760 - vy) * 0.5) + " " + f1((r() - 0.5) * 40) + " " + f1(760 - vy), stroke: "#4d5862", "stroke-width": f1(14 + r() * 22), fill: "none", opacity: "0.22", filter: "url(#snow-blur)", "stroke-linecap": "round" }, wash);
        }
        // rain-drop texture on the flanks; the snow stays as bare paper
        var dots = "", minx = 1e9, maxx = -1e9, miny = 1e9;
        pts.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); });
        for (var i = 0; i < (k === 2 ? 380 : 160); i++) {
          var x = minx + r() * (maxx - minx), y = miny + 40 + Math.pow(r(), 0.6) * (760 - miny - 40);
          if (!inside(pts, x, y)) continue;
          if (r() < 0.45 && Math.abs(x - (minx + maxx) / 2) < (maxx - minx) * 0.18) continue;
          dots += "M" + f1(x) + " " + f1(y) + " l" + f1((r() - 0.5) * 1.5) + " " + f1(1.2 + r() * 2.4);
        }
        el("path", { d: dots, stroke: "#3a4148", "stroke-width": "1.7", "stroke-linecap": "round", opacity: "0.4" }, mtn);
      });
    el("ellipse", { cx: "800", cy: "700", rx: "900", ry: "40", filter: "url(#mist)", class: "mist" }, g);
    var bank = el("g", { class: "layer mid" }, g);
    el("path", { d: "M-60 770 Q 400 752 800 768 T 1660 764 L1660 800 Q 1200 790 800 802 T -60 798 Z", fill: "#e9eef1", stroke: "#8b959d", "stroke-width": "1" }, bank);
    el("path", { d: "M-60 820 Q 300 800 620 816 Q 900 828 1200 812 Q 1450 800 1660 818 L1660 960 L-60 960 Z", fill: "#fbfcfd", stroke: "#2b2f33", "stroke-width": "1.8", filter: "url(#ink-edge)" }, bank);
    var trees = el("g", { class: "layer near" }, g);
    [[40, 830, 320, 3], [120, 826, 250, 9], [205, 832, 290, 14], [300, 828, 180, 21],
      [1330, 826, 210, 5], [1420, 830, 300, 13], [1510, 824, 260, 27], [1590, 832, 330, 33]]
      .forEach(function (t) { drawTree(trees, t[0], t[1], t[2], t[3]); });
    // a plum branch reaching in from the right: looking for plum blossom in the snow
    var plum = el("g", { class: "layer near plum" }, g);
    var pr = rng(64);
    el("path", { d: "M1680 470 C 1600 480, 1560 430, 1500 440 C 1450 448, 1430 400, 1370 392 C 1330 388, 1300 360, 1262 352", stroke: "#2a1d18", "stroke-width": "9", fill: "none", "stroke-linecap": "round", filter: "url(#brush)" }, plum);
    el("path", { d: "M1500 440 C 1490 480, 1470 500, 1430 520 M1370 392 C 1360 360, 1370 330, 1352 300 M1560 456 C 1560 420, 1580 395, 1570 370", stroke: "#2a1d18", "stroke-width": "4", fill: "none", "stroke-linecap": "round" }, plum);
    el("path", { d: "M1660 466 C 1600 474, 1560 424, 1500 434 C 1450 442, 1430 394, 1370 386", stroke: "#fbfcfd", "stroke-width": "2.4", fill: "none", "stroke-linecap": "round" }, plum);
    [[1262, 352, 7], [1300, 362, 6], [1352, 300, 6.5], [1362, 336, 5.5], [1430, 520, 7], [1455, 505, 5], [1520, 444, 6],
      [1570, 370, 6.5], [1575, 410, 5], [1410, 402, 6], [1610, 466, 6]]
      .forEach(function (b) { blossom(plum, b[0], b[1], b[2], pr); });
    [[1282, 350], [1340, 312], [1445, 512], [1566, 392], [1398, 396]].forEach(function (b) {
      el("circle", { cx: b[0], cy: b[1], r: "3", fill: "#a8251f" }, plum);
    });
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
    if (reduceMotion) draw(0);
  }
  function weights() {
    switch (theme) {
      case "night": return { star: 1 };
      case "ink": return { mote: 1 };
      case "shanshui": return { fleck: 1 };
      case "snow": return { snow: 1 };
      default: return { star: Math.max(0, 1 - scrollP * 1.4), fleck: Math.min(1, Math.max(0, scrollP * 1.6 - 0.3)) };
    }
  }
  function draw(t) {
    var w = weights();
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], tw = 0.55 + 0.45 * Math.sin(t / 1000 * p.tw + p.phase);
      if (!reduceMotion) {
        if (w.snow) { p.y += p.fall * (0.6 + p.size * 0.4); p.x += Math.sin(t / 1400 + p.sway) * 0.35; }
        else { p.x += p.vx * (p.star ? 0.15 : 1); p.y += p.vy * (p.star ? 0.15 : 1) + (p.star ? 0 : 0.05); }
        if (p.x < -5) p.x = W + 5; else if (p.x > W + 5) p.x = -5;
        if (p.y < -5) p.y = H + 5; else if (p.y > H + 5) p.y = -5;
      }
      if (w.snow) {
        ctx.fillStyle = "rgba(255,255,255," + (0.55 + 0.4 * (p.size / 2.2)).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 1.5 + 0.6, 0, 6.283); ctx.fill();
        continue;
      }
      if (p.star && w.star > 0) {
        var a = w.star * tw * (p.y < H * 0.75 ? 1 : 0.4);
        var c = p.hue < 0.6 ? "236,232,255" : p.hue < 0.85 ? "196,182,255" : "255,226,160";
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
    if (current) { current.querySelector("span").textContent = LABELS[t].glyph; current.title = label(t); }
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

  /* ---------- calligraphy: the name in brush, stamped with the seal ---------- */
  function addSignature() {
    var name = document.querySelector(".blox-resume-biography-3 .portrait-title .text-3xl");
    var tpl = document.getElementById("art-seal-tpl");
    if (!name || !tpl || document.querySelector(".art-signature")) return;
    var sig = document.createElement("div");
    sig.className = "art-signature";
    if (!isZh) {
      var brush = document.createElement("span");
      brush.className = "art-brush-name"; brush.lang = "zh-Hans"; brush.textContent = "梅奕丹";
      sig.appendChild(brush);
    }
    var seal = document.createElement("span");
    seal.className = "art-seal-stamp";
    seal.appendChild(tpl.content.cloneNode(true));
    sig.appendChild(seal);
    name.insertAdjacentElement("afterend", sig);
  }

  // A large brushed character behind each section title.
  var BRUSH = [
    [/research|研究/i, "研"], [/publication|paper|论文/i, "文"], [/news|动态/i, "闻"], [/experience|经历/i, "历"],
    [/skill|技能/i, "艺"], [/award|荣誉|奖/i, "誉"], [/language|语言/i, "言"], [/project|项目/i, "作"],
    [/talk|讲/i, "讲"], [/teaching|教/i, "教"], [/about|关于/i, "我"], [/education|教育/i, "学"]
  ];
  function addBrushMarks() {
    document.querySelectorAll(".hbb-section .mb-6.text-3xl, .page-body h1, .bio-text h2").forEach(function (h) {
      var txt = h.textContent.trim();
      for (var i = 0; i < BRUSH.length; i++) if (BRUSH[i][0].test(txt)) { h.dataset.brush = BRUSH[i][1]; h.classList.add("art-brushed"); break; }
    });
  }

  /* ---------- go ---------- */
  var svg = document.getElementById("art-mountains");
  if (svg) {
    var defs = buildDefs(svg);
    buildNight(svg, defs); buildInk(svg, defs); buildShanshui(svg, defs); buildSnow(svg, defs);
  }
  addSignature();
  addBrushMarks();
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
