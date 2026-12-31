/*
 * OpenClaw pixel room — Canvas 2D scene.
 * Technique reference (no code or art copied): lanyanbingfeng/pixel-farm-rpg (MIT)
 * https://github.com/lanyanbingfeng/pixel-farm-rpg
 * Palette is derived at runtime from /assets/tokens.css so the room stays in the
 * Aequorlimus "潮间带" color family.
 */
(function () {
  "use strict";
  var canvas = document.getElementById("room-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  var W = 480;
  var H = 280;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- token-derived palette ----------
  function cssVar(name, fallback) {
    var value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return value || fallback;
  }
  function parseColor(value) {
    if (!value) return [0, 0, 0];
    value = value.trim();
    if (value.charAt(0) === "#") {
      var hex = value.slice(1);
      if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      var n = parseInt(hex.slice(0, 6), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    var m = value.match(/rgba?\(([^)]+)\)/);
    if (m) {
      var parts = m[1].split(",");
      return [parseInt(parts[0], 10) || 0, parseInt(parts[1], 10) || 0, parseInt(parts[2], 10) || 0];
    }
    return [0, 0, 0];
  }
  function rgb(c) {
    return "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")";
  }
  function mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function tone(c, amount) {
    if (amount >= 0) return mix(c, [255, 255, 255], amount);
    return mix(c, [0, 0, 0], -amount);
  }
  function alpha(c, a) {
    if (typeof c === "string") c = parseColor(c);
    return "rgba(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + "," + a + ")";
  }
  var ink = parseColor(cssVar("--color-text", "#0E2624"));
  var paper = parseColor(cssVar("--color-bg", "#E9EEEB"));
  var paperLight = parseColor(cssVar("--color-bg-subtle", "#F2F6F4"));
  var accent = parseColor(cssVar("--color-accent", "#B8432A"));
  var secondary = parseColor(cssVar("--color-text-secondary", "#4E6A66"));

  function buildPalette() {
    var p = {};
    p.outline = rgb(tone(ink, -0.42));
    p.ink = rgb(ink);
    p.paperLight = rgb(paperLight);
    p.inkSoft = rgb(mix(ink, secondary, 0.45));
    p.woodDark = rgb(mix(accent, ink, 0.66));
    p.wood = rgb(mix(accent, secondary, 0.38));
    p.woodMid = rgb(mix(mix(accent, secondary, 0.38), ink, 0.16));
    p.woodLight = rgb(mix(mix(accent, secondary, 0.38), paperLight, 0.46));
    p.woodHi = rgb(mix(paperLight, accent, 0.16));
    p.wall = rgb(mix(paperLight, paper, 0.42));
    p.wallShade = rgb(mix(mix(paperLight, paper, 0.42), secondary, 0.10));
    p.wallStripe = rgb(mix(mix(paperLight, paper, 0.42), accent, 0.07));
    p.floorA = rgb(mix(mix(accent, secondary, 0.38), paperLight, 0.46));
    p.floorB = rgb(mix(mix(accent, secondary, 0.38), paperLight, 0.38));
    p.floorC = rgb(mix(mix(accent, secondary, 0.38), paperLight, 0.52));
    p.floorLine = rgb(mix(mix(accent, secondary, 0.38), ink, 0.42));
    p.floorHi = rgb(mix(mix(accent, secondary, 0.38), paperLight, 0.62));
    p.backdrop = rgb(mix(paperLight, secondary, 0.10));
    p.backdropShade = rgb(mix(paperLight, secondary, 0.18));
    p.backdropLight = rgb(mix(paperLight, [255, 255, 255], 0.25));
    p.rugDark = rgb(mix(accent, ink, 0.34));
    p.rug = rgb(mix(accent, paperLight, 0.46));
    p.rugField = rgb(mix(accent, paper, 0.58));
    p.rugSea = rgb(mix(secondary, paperLight, 0.44));
    p.rugCream = rgb(mix(paperLight, accent, 0.08));
    p.plantDark = rgb(mix(ink, secondary, 0.42));
    p.plant = rgb(mix(secondary, ink, 0.18));
    p.plantLight = rgb(mix(secondary, paperLight, 0.30));
    p.plantHi = rgb(mix(secondary, paperLight, 0.55));
    p.skin = rgb(mix(paperLight, accent, 0.17));
    p.skinShade = rgb(mix(mix(paperLight, accent, 0.17), accent, 0.24));
    p.skinLight = rgb(mix(mix(paperLight, accent, 0.17), paperLight, 0.45));
    p.blush = rgb(mix(accent, paperLight, 0.34));
    p.hair = rgb(mix(ink, secondary, 0.28));
    p.hairDark = rgb(tone(mix(ink, secondary, 0.28), -0.3));
    p.hairLight = rgb(mix(mix(ink, secondary, 0.28), paperLight, 0.24));
    p.kikoHair = rgb(mix(tone(ink, -0.28), secondary, 0.14));
    p.kikoHairHi = rgb(mix(mix(tone(ink, -0.28), secondary, 0.14), paperLight, 0.20));
    p.pink = rgb(mix(accent, paperLight, 0.52));
    p.amber = rgb(mix(accent, paperLight, 0.24));
    p.blouse = rgb(mix(paperLight, secondary, 0.04));
    p.blouseShade = rgb(mix(paperLight, secondary, 0.20));
    p.apron = rgb(accent);
    p.apronDark = rgb(mix(accent, ink, 0.28));
    p.apronLight = rgb(mix(accent, paperLight, 0.30));
    p.boot = rgb(mix(ink, accent, 0.14));
    p.bootHi = rgb(mix(ink, secondary, 0.5));
    p.camera = rgb(mix(ink, secondary, 0.26));
    p.cameraMid = rgb(mix(ink, secondary, 0.46));
    p.cameraLight = rgb(mix(secondary, paperLight, 0.26));
    p.glass = rgb(mix(secondary, paperLight, 0.42));
    p.glint = rgb(paperLight);
    p.cat = rgb(mix(accent, paperLight, 0.34));
    p.catDark = rgb(mix(accent, ink, 0.30));
    p.catLight = rgb(mix(paperLight, accent, 0.16));
    p.catEye = rgb(ink);
    p.skyDayTop = rgb(mix(paperLight, secondary, 0.22));
    p.skyDayMid = rgb(mix(paperLight, secondary, 0.14));
    p.skyDayLow = rgb(mix(paperLight, accent, 0.12));
    p.skyDuskTop = rgb(mix(accent, paperLight, 0.32));
    p.skyDuskLow = rgb(mix(accent, paperLight, 0.62));
    p.skyNightTop = rgb(mix(ink, secondary, 0.64));
    p.skyNightLow = rgb(mix(ink, secondary, 0.48));
    p.sea = rgb(mix(secondary, ink, 0.20));
    p.seaLight = rgb(mix(secondary, paperLight, 0.34));
    p.seaDeep = rgb(mix(secondary, ink, 0.38));
    p.cloud = rgb(mix(paperLight, [255, 255, 255], 0.35));
    p.sun = rgb(mix(paperLight, accent, 0.12));
    p.sunGlow = rgb(mix(paperLight, accent, 0.22));
    p.moon = rgb(mix(paperLight, secondary, 0.05));
    p.steam = rgb(mix(paperLight, secondary, 0.02));
    p.warm = rgb(mix(accent, paperLight, 0.58));
    p.warmGlow = rgb(mix(accent, paperLight, 0.74));
    p.flash = rgb(paperLight);
    return p;
  }
  var P = buildPalette();
  // Stardew-like prop scale: character stays 1x, furniture/window/camera shrink.
  var T = {
    window: { ax: 90, ay: 104, nx: 122, ny: 104, s: 0.74 },
    cabinet: { ax: 76, ay: 172, nx: 128, ny: 172, s: 0.68 },
    backdrop: { ax: 292, ay: 236, nx: 292, ny: 234, s: 0.50 },
    shelf: { ax: 413, ay: 112, nx: 414, ny: 118, s: 0.66 },
    desk: { ax: 413, ay: 244, nx: 414, ny: 246, s: 0.66 },
    camera: { ax: 146, ay: 250, nx: 212, ny: 250, s: 0.62 },
    rug: { ax: 268, ay: 239, nx: 268, ny: 239, s: 0.78 },
    cat: { ax: 340, ay: 268, nx: 100, ny: 272, s: 0.72 },
    prop: { ax: 28, ay: 274, nx: 132, ny: 274, s: 0.68 },
    photos: { ax: 152, ay: 38, nx: 174, ny: 64, s: 1.0 }
  };
  function withT(g, tr, fn) {
    g.save();
    g.translate(tr.nx, tr.ny);
    g.scale(tr.s, tr.s);
    g.translate(-tr.ax, -tr.ay);
    fn(g);
    g.restore();
  }

  // ---------- pixel helpers ----------
  function R(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function B(g, x, y, w, h, color, outline) {
    R(g, x - 1, y - 1, w + 2, h + 2, outline || P.outline);
    R(g, x, y, w, h, color);
  }
  function linePixels(g, x1, y1, x2, y2, size, color) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var steps = Math.max(Math.abs(dx), Math.abs(dy));
    g.fillStyle = color;
    for (var i = 0; i <= steps; i++) {
      var x = Math.round(x1 + (dx * i) / steps);
      var y = Math.round(y1 + (dy * i) / steps);
      g.fillRect(x - (size >> 1), y - (size >> 1), size, size);
    }
  }
  function shadowRows(g, cx, y, halfW, rows, a) {
    for (var i = 0; i < rows; i++) {
      var w = Math.round(halfW * (1 - Math.abs(i - (rows - 1) / 2) / rows));
      R(g, cx - w, y + i, w * 2, 1, alpha(ink, a));
    }
  }

  // ---------- static background ----------
  var bgCanvas = document.createElement("canvas");
  bgCanvas.width = W;
  bgCanvas.height = H;
  var bg = bgCanvas.getContext("2d");
  bg.imageSmoothingEnabled = false;

  function drawWallAndFloor(g) {
    R(g, 0, 0, W, 126, P.wall);
    for (var sx = 0; sx < W; sx += 24) {
      R(g, sx, 6, 10, 86, P.wallStripe);
      R(g, sx + 6, 26, 2, 2, P.wallShade);
      R(g, sx + 5, 28, 4, 2, P.wallShade);
      R(g, sx + 6, 58, 2, 2, P.wallShade);
      R(g, sx + 5, 60, 4, 2, P.wallShade);
    }
    R(g, 0, 0, W, 8, P.woodDark);
    R(g, 0, 1, W, 2, P.woodMid);
    R(g, 0, 6, W, 2, P.wood);
    R(g, 0, 90, W, 6, P.woodLight);
    R(g, 0, 92, W, 2, P.woodHi);
    R(g, 0, 96, W, 24, P.woodMid);
    R(g, 0, 96, W, 2, P.woodDark);
    for (var px = 6; px < W; px += 28) {
      R(g, px, 99, 2, 18, P.woodDark);
      R(g, px + 2, 99, 1, 18, P.wood);
    }
    R(g, 0, 118, W, 8, P.woodDark);
    R(g, 0, 118, W, 2, P.woodLight);
    R(g, 0, 124, W, 2, P.outline);
    R(g, 0, 126, W, H - 126, P.floorA);
    var rowH = 14;
    var boardW = 64;
    for (var row = 0; row * rowH + 126 < H; row++) {
      var y = 126 + row * rowH;
      var offset = ((row % 2) * 32 + 8) % boardW;
      for (var x = -offset; x < W; x += boardW) {
        var color = (Math.floor((x + offset) / boardW) + row) % 3 === 0 ? P.floorC : (row % 2 ? P.floorB : P.floorA);
        R(g, x, y, boardW, rowH, color);
        R(g, x, y, boardW, 1, P.floorHi);
        R(g, x, y + rowH - 1, boardW, 1, P.floorLine);
        R(g, x, y, 1, rowH, P.floorLine);
        R(g, x + 3, y + 5, 4, 1, P.floorHi);
        R(g, x + 5, y + rowH - 5, 6, 1, P.floorLine);
        R(g, x + 6, y + 3, 1, 1, alpha(ink, 0.28));
        R(g, x + boardW - 5, y + 3, 1, 1, alpha(ink, 0.28));
      }
    }
    R(g, 0, 126, W, 9, alpha(ink, 0.16));
    for (var i = 0; i < 8; i++) {
      R(g, 40 + i * 56, 134 + (i % 3) * 3, 22, 1, alpha(paperLight, 0.16));
    }
    // subtle zone washes: bedroom | studio | computer room
    R(g, 0, 0, 176, 126, alpha(accent, 0.045));
    R(g, 0, 126, 176, H - 126, alpha(accent, 0.035));
    R(g, 352, 0, W - 352, 126, alpha(secondary, 0.075));
    R(g, 352, 126, W - 352, H - 126, alpha(secondary, 0.055));
  }

  function drawRug(g) {
    var x = 174;
    var y = 210;
    var w = 188;
    var h = 58;
    for (var fx = x - 5; fx < x; fx += 3) R(g, fx, y + 6, 2, h - 12, P.rugDark);
    for (var fx2 = x + w + 1; fx2 < x + w + 7; fx2 += 3) R(g, fx2, y + 6, 2, h - 12, P.rugDark);
    R(g, x + 2, y + 2, w, h, alpha(ink, 0.14));
    R(g, x, y, w, h, P.rugDark);
    R(g, x + 3, y + 3, w - 6, h - 6, P.rugCream);
    R(g, x + 7, y + 7, w - 14, h - 14, P.rug);
    R(g, x + 12, y + 12, w - 24, h - 24, P.rugField);
    for (var bx = x + 10; bx < x + w - 10; bx += 12) {
      R(g, bx, y + 4, 4, 2, P.rugSea);
      R(g, bx, y + h - 6, 4, 2, P.rugSea);
    }
    for (var by = y + 12; by < y + h - 12; by += 12) {
      R(g, x + 4, by, 2, 4, P.rugSea);
      R(g, x + w - 6, by, 2, 4, P.rugSea);
    }
    var cx = x + w / 2;
    var cy = y + h / 2;
    for (var d = 0; d < 5; d++) {
      R(g, cx - 12 + d * 3, cy - 12 + d * 3, 24 - d * 6, 2, P.rugSea);
      R(g, cx - 12 + d * 3, cy + 10 - d * 3, 24 - d * 6, 2, P.rugSea);
    }
    R(g, cx - 6, cy - 6, 12, 12, P.rugDark);
    R(g, cx - 4, cy - 4, 8, 8, P.rugCream);
    R(g, cx - 2, cy - 2, 4, 4, P.rugSea);
  }

  function drawBackdrop(g) {
    shadowRows(g, 292, 230, 58, 5, 0.12);
    R(g, 236, 48, 116, 12, P.woodDark);
    R(g, 236, 49, 116, 2, P.woodMid);
    R(g, 238, 56, 112, 4, P.wood);
    R(g, 240, 60, 4, 172, P.woodDark);
    R(g, 340, 60, 4, 172, P.woodDark);
    R(g, 244, 62, 96, 168, P.backdrop);
    for (var sx = 0; sx < 96; sx += 16) {
      R(g, 244 + sx, 62, 5, 168, P.backdropShade);
      R(g, 244 + sx + 6, 62, 2, 168, P.backdropLight);
    }
    R(g, 244, 62, 96, 3, P.backdropLight);
    R(g, 244, 224, 96, 6, alpha(ink, 0.16));
    R(g, 232, 228, 18, 5, P.woodDark);
    R(g, 334, 228, 18, 5, P.woodDark);
    R(g, 238, 225, 4, 4, P.wood);
    R(g, 342, 225, 4, 4, P.wood);
    R(g, 242, 56, 4, 6, P.apron);
    R(g, 338, 56, 4, 6, P.apron);
  }

  function drawCabinet(g) {
    shadowRows(g, 76, 166, 52, 5, 0.16);
    R(g, 24, 110, 104, 7, P.woodDark);
    R(g, 26, 110, 100, 4, P.woodLight);
    R(g, 28, 117, 96, 48, P.wood);
    R(g, 28, 117, 96, 2, P.woodHi);
    R(g, 28, 163, 96, 3, P.woodDark);
    R(g, 32, 164, 8, 8, P.woodDark);
    R(g, 112, 164, 8, 8, P.woodDark);
    for (var d = 0; d < 2; d++) {
      var dx = 34 + d * 44;
      R(g, dx, 122, 40, 18, P.woodMid);
      R(g, dx, 122, 40, 1, P.woodHi);
      R(g, dx, 139, 40, 1, P.woodDark);
      R(g, dx, 142, 40, 14, P.woodMid);
      R(g, dx, 142, 40, 1, P.woodHi);
      R(g, dx + 17, 129, 6, 4, P.woodDark);
      R(g, dx + 19, 130, 2, 2, P.apron);
      R(g, dx + 17, 148, 6, 4, P.woodDark);
      R(g, dx + 19, 149, 2, 2, P.apron);
    }
    R(g, 36, 100, 26, 10, P.woodDark);
    R(g, 36, 100, 26, 2, P.woodMid);
    R(g, 39, 95, 20, 5, P.woodMid);
    R(g, 39, 95, 20, 1, P.woodHi);
    R(g, 42, 102, 3, 3, P.apron);
    R(g, 48, 102, 3, 3, P.apron);
    R(g, 54, 102, 3, 3, P.apron);
    R(g, 70, 88, 26, 22, P.woodMid);
    R(g, 70, 88, 26, 3, P.woodLight);
    R(g, 74, 93, 14, 12, P.woodDark);
    R(g, 76, 95, 10, 2, P.wood);
    R(g, 76, 99, 10, 2, P.wood);
    R(g, 91, 92, 3, 14, P.apron);
    R(g, 75, 84, 2, 4, P.ink);
    R(g, 82, 82, 2, 6, P.ink);
    R(g, 104, 96, 14, 14, P.paperLight);
    R(g, 104, 96, 14, 2, P.wallShade);
    R(g, 107, 90, 8, 6, P.rugSea);
    R(g, 109, 88, 4, 2, P.plantLight);
  }

  function drawShelf(g) {
    R(g, 352, 96, 122, 4, P.woodDark);
    R(g, 354, 93, 118, 3, P.woodLight);
    R(g, 358, 100, 6, 10, P.woodDark);
    R(g, 460, 100, 6, 10, P.woodDark);
    R(g, 354, 100, 4, 3, alpha(ink, 0.18));
    R(g, 470, 100, 4, 3, alpha(ink, 0.18));
    var bookColors = [P.apron, P.rugSea, P.woodLight, P.plant, P.paperLight, P.apronLight];
    for (var i = 0; i < 6; i++) {
      var bh = 16 + ((i * 5) % 8);
      R(g, 388 + i * 6, 93 - bh, 5, bh, bookColors[i]);
      R(g, 388 + i * 6, 93 - bh, 5, 1, alpha(paperLight, 0.35));
      R(g, 390 + i * 6, 93 - bh + 5, 1, 4, alpha(ink, 0.2));
    }
    R(g, 386, 86, 20, 7, P.apron);
    R(g, 386, 86, 20, 2, P.apronLight);
    R(g, 390, 89, 12, 2, P.paperLight);
    R(g, 426, 76, 20, 17, P.camera);
    R(g, 428, 78, 16, 13, P.cameraMid);
    R(g, 431, 82, 10, 10, P.woodDark);
    R(g, 433, 84, 6, 6, P.glass);
    R(g, 434, 85, 2, 2, P.glint);
    R(g, 430, 74, 12, 3, P.cameraMid);
    R(g, 450, 80, 8, 13, P.glass);
    R(g, 450, 80, 8, 2, P.paperLight);
    R(g, 452, 84, 4, 6, P.apron);
    R(g, 462, 84, 7, 9, P.woodMid);
    R(g, 464, 80, 3, 4, P.plantLight);
  }

  function drawDesk(g) {
    shadowRows(g, 412, 244, 62, 5, 0.16);
    R(g, 352, 170, 122, 8, P.woodDark);
    R(g, 354, 170, 118, 5, P.woodLight);
    R(g, 354, 174, 118, 2, P.wood);
    R(g, 378, 178, 66, 56, P.wood);
    R(g, 378, 178, 66, 2, P.woodHi);
    R(g, 378, 230, 66, 4, P.woodDark);
    R(g, 354, 178, 8, 66, P.woodDark);
    R(g, 444, 178, 8, 66, P.woodDark);
    R(g, 354, 178, 8, 2, P.wood);
    R(g, 444, 178, 8, 2, P.wood);
    for (var d = 0; d < 2; d++) {
      var dy = 184 + d * 23;
      R(g, 386, dy, 50, 18, P.woodMid);
      R(g, 386, dy, 50, 1, P.woodHi);
      R(g, 386, dy + 17, 50, 1, P.woodDark);
      R(g, 407, dy + 7, 8, 4, P.woodDark);
      R(g, 409, dy + 8, 4, 2, P.apron);
    }
    // computer monitor
    R(g, 386, 138, 48, 28, P.camera);
    R(g, 386, 138, 48, 3, P.cameraLight);
    R(g, 386, 162, 48, 4, P.cameraMid);
    R(g, 390, 142, 40, 18, P.outline);
    R(g, 391, 143, 38, 16, P.skyNightTop);
    R(g, 404, 166, 12, 4, P.cameraMid);
    R(g, 398, 170, 24, 4, P.cameraMid);
    R(g, 398, 170, 24, 1, P.cameraLight);
    R(g, 426, 140, 4, 3, P.apron);
    R(g, 428, 142, 2, 1, P.apronLight);
    // keyboard and mouse
    R(g, 388, 171, 38, 7, P.outline);
    R(g, 389, 172, 36, 5, P.paperLight);
    R(g, 389, 176, 36, 1, P.wallShade);
    for (var kx = 392; kx < 424; kx += 4) {
      R(g, kx, 173, 2, 1, P.wallShade);
      R(g, kx + 1, 175, 2, 1, P.wallShade);
    }
    R(g, 430, 172, 6, 5, P.outline);
    R(g, 431, 173, 4, 3, P.paperLight);
    // PC tower beside the desk
    R(g, 448, 196, 24, 40, P.outline);
    R(g, 450, 198, 20, 36, P.camera);
    R(g, 450, 198, 20, 3, P.cameraLight);
    R(g, 453, 203, 14, 2, P.cameraMid);
    R(g, 453, 207, 14, 2, P.cameraMid);
    R(g, 453, 212, 8, 10, P.woodDark);
    R(g, 455, 214, 4, 4, P.glass);
    R(g, 463, 200, 3, 3, P.apron);
    R(g, 463, 224, 4, 6, P.apron);
    R(g, 463, 226, 4, 2, P.apronLight);
    // notebook
    R(g, 372, 165, 14, 8, P.outline);
    R(g, 373, 166, 12, 6, P.paperLight);
    R(g, 373, 166, 12, 2, P.apron);
    R(g, 375, 169, 8, 1, P.wallShade);
    R(g, 358, 158, 12, 12, P.apron);
    R(g, 358, 158, 12, 2, P.apronLight);
    R(g, 370, 161, 3, 6, P.apron);
    R(g, 360, 160, 4, 2, P.paperLight);
    R(g, 452, 164, 14, 6, P.woodDark);
    R(g, 458, 144, 3, 20, P.woodDark);
    R(g, 448, 134, 22, 12, P.apron);
    R(g, 448, 134, 22, 3, P.apronLight);
    R(g, 452, 146, 14, 2, P.apronDark);
  }

  function drawForegroundProps(g) {
    shadowRows(g, 28, 274, 20, 4, 0.2);
    R(g, 12, 250, 32, 8, P.apronDark);
    R(g, 14, 250, 28, 3, P.apron);
    R(g, 16, 256, 24, 20, P.apron);
    R(g, 16, 256, 5, 20, P.apronLight);
    R(g, 35, 256, 5, 20, P.apronDark);
    R(g, 18, 248, 20, 3, P.woodDark);
    R(g, 30, 270, 10, 4, P.apronDark);
    R(g, 52, 254, 34, 20, P.wood);
    R(g, 52, 254, 34, 3, P.woodLight);
    R(g, 52, 270, 34, 4, P.woodDark);
    R(g, 56, 258, 26, 8, P.woodDark);
    R(g, 60, 250, 18, 4, P.paperLight);
    R(g, 62, 252, 14, 1, P.wallShade);
    R(g, 66, 260, 10, 4, P.apron);
    R(g, 58, 258, 2, 10, P.woodDark);
    R(g, 78, 258, 2, 10, P.woodDark);
  }

  function drawFloorPhotos(g) {
    var photos = [
      { x: 230, y: 240, rot: -0.08, pic: P.sea },
      { x: 321, y: 248, rot: 0.12, pic: P.apron },
      { x: 247, y: 254, rot: 0.04, pic: P.seaLight }
    ];
    for (var i = 0; i < photos.length; i++) {
      var ph = photos[i];
      g.save();
      g.translate(ph.x, ph.y);
      g.rotate(ph.rot);
      g.scale(0.78, 0.78);
      R(g, -8, -9, 16, 19, alpha(ink, 0.14));
      R(g, -9, -10, 16, 19, P.outline);
      R(g, -8, -9, 14, 17, P.paperLight);
      R(g, -6, -7, 10, 9, ph.pic);
      R(g, -4, -5, 4, 3, P.paperLight);
      R(g, -6, 4, 8, 2, P.wallShade);
      g.restore();
    }
  }

  function drawWindowHardware(g) {
    R(g, 26, 14, 128, 4, P.woodDark);
    R(g, 28, 15, 124, 2, P.woodMid);
    R(g, 22, 12, 6, 8, P.woodDark);
    R(g, 152, 12, 6, 8, P.woodDark);
    R(g, 22, 13, 6, 2, P.woodLight);
    R(g, 152, 13, 6, 2, P.woodLight);
    R(g, 28, 94, 128, 8, P.woodDark);
    R(g, 28, 94, 128, 3, P.woodLight);
    R(g, 32, 102, 120, 2, alpha(ink, 0.16));
  }

  function drawBed(g) {
    shadowRows(g, 58, 238, 36, 5, 0.18);
    // headboard
    R(g, 26, 128, 64, 14, P.outline);
    R(g, 28, 130, 60, 10, P.woodDark);
    R(g, 28, 130, 60, 3, P.woodLight);
    R(g, 28, 136, 60, 2, P.woodMid);
    R(g, 26, 128, 6, 20, P.outline);
    R(g, 28, 130, 4, 16, P.woodDark);
    R(g, 82, 128, 6, 20, P.outline);
    R(g, 82, 130, 4, 16, P.woodDark);
    // mattress frame
    R(g, 28, 140, 60, 94, P.outline);
    R(g, 32, 142, 52, 88, P.paperLight);
    R(g, 32, 142, 52, 3, P.blouseShade);
    R(g, 32, 142, 3, 88, P.paperLight);
    R(g, 81, 142, 3, 88, P.wallShade);
    // pillow
    R(g, 38, 146, 40, 16, P.outline);
    R(g, 40, 148, 36, 12, P.paperLight);
    R(g, 40, 148, 36, 2, P.rugCream);
    R(g, 42, 158, 32, 2, P.wallShade);
    R(g, 56, 151, 6, 1, P.wallShade);
    R(g, 45, 153, 5, 1, P.wallShade);
    // blanket (empty bed)
    R(g, 32, 164, 52, 66, P.outline);
    R(g, 34, 166, 48, 62, P.rugSea);
    R(g, 34, 166, 48, 4, P.rugCream);
    R(g, 34, 172, 48, 2, P.seaLight);
    for (var bx = 38; bx < 80; bx += 12) {
      R(g, bx, 176, 6, 44, alpha(P.rugCream, 0.42));
      R(g, bx + 2, 186, 2, 22, alpha(P.seaDeep, 0.24));
    }
    R(g, 34, 220, 48, 8, P.rugSea);
    R(g, 34, 220, 48, 2, P.rugCream);
    // footboard
    R(g, 26, 230, 64, 10, P.outline);
    R(g, 28, 232, 60, 6, P.woodDark);
    R(g, 28, 232, 60, 2, P.woodLight);
    R(g, 26, 230, 6, 16, P.outline);
    R(g, 28, 232, 4, 12, P.woodDark);
    R(g, 82, 230, 6, 16, P.outline);
    R(g, 82, 232, 4, 12, P.woodDark);
    // slippers beside the bed
    R(g, 94, 230, 12, 7, P.outline);
    R(g, 95, 231, 10, 5, P.paperLight);
    R(g, 96, 234, 8, 2, P.blouseShade);
    R(g, 108, 234, 12, 7, P.outline);
    R(g, 109, 235, 10, 5, P.paperLight);
    R(g, 110, 238, 8, 2, P.blouseShade);
  }

  function drawZoneMats(g) {
    // bedroom rug under the bed and cat
    R(g, 18, 214, 86, 60, P.rugDark);
    R(g, 21, 217, 80, 54, P.rugCream);
    R(g, 25, 221, 72, 46, P.rug);
    R(g, 28, 224, 66, 40, P.rugField);
    for (var bx = 30; bx < 92; bx += 12) {
      R(g, bx, 219, 5, 2, P.rugSea);
      R(g, bx, 265, 5, 2, P.rugSea);
    }
    R(g, 60, 238, 12, 8, P.rugSea);
    R(g, 64, 242, 4, 4, P.rugCream);
    // computer room rug (cooler teal)
    R(g, 356, 214, 118, 60, P.seaDeep);
    R(g, 359, 217, 112, 54, P.rugCream);
    R(g, 363, 221, 104, 46, P.rugSea);
    R(g, 366, 224, 98, 40, P.seaLight);
    for (var cx = 370; cx < 462; cx += 14) {
      R(g, cx, 219, 6, 2, P.seaDeep);
      R(g, cx, 265, 6, 2, P.seaDeep);
    }
    R(g, 410, 240, 14, 8, P.rugSea);
    R(g, 414, 244, 6, 4, P.rugCream);
  }

  function drawDivider(g, x) {
    R(g, x + 4, 4, 8, 150, alpha(ink, 0.10));
    R(g, x - 5, 0, 10, 156, P.outline);
    R(g, x - 4, 0, 8, 154, P.woodDark);
    R(g, x - 3, 0, 2, 154, P.woodLight);
    R(g, x + 2, 0, 2, 154, P.woodMid);
    R(g, x - 9, 0, 18, 8, P.woodDark);
    R(g, x - 8, 1, 16, 2, P.woodLight);
    R(g, x - 4, 58, 8, 3, P.woodMid);
    R(g, x - 11, 146, 22, 10, P.outline);
    R(g, x - 10, 148, 20, 7, P.woodDark);
    R(g, x - 9, 148, 18, 2, P.woodLight);
  }

  function drawPhotoCart(g) {
    shadowRows(g, 341, 242, 20, 4, 0.16);
    R(g, 326, 208, 30, 6, P.woodDark);
    R(g, 328, 208, 26, 3, P.woodLight);
    R(g, 328, 214, 4, 28, P.woodDark);
    R(g, 350, 214, 4, 28, P.woodDark);
    R(g, 334, 220, 16, 20, P.wood);
    R(g, 334, 220, 16, 2, P.woodHi);
    R(g, 340, 228, 4, 3, P.apron);
    // instant photo printer
    R(g, 328, 184, 26, 24, P.camera);
    R(g, 328, 184, 26, 3, P.cameraLight);
    R(g, 328, 204, 26, 4, P.cameraMid);
    R(g, 333, 180, 16, 4, P.paperLight);
    R(g, 335, 178, 12, 2, P.wallShade);
    R(g, 330, 195, 20, 7, P.woodDark);
    R(g, 333, 197, 14, 2, P.cameraMid);
    R(g, 331, 190, 4, 3, P.apron);
    R(g, 347, 189, 4, 4, P.paperLight);
  }

  function drawStaticBackground() {
    drawWallAndFloor(bg);
    drawZoneMats(bg);
    drawDivider(bg, 176);
    drawDivider(bg, 350);
    drawBed(bg);
    withT(bg, T.rug, drawRug);
    withT(bg, T.backdrop, drawBackdrop);
    withT(bg, T.cabinet, drawCabinet);
    withT(bg, T.shelf, drawShelf);
    withT(bg, T.desk, drawDesk);
    drawPhotoCart(bg);
    withT(bg, T.prop, drawForegroundProps);
    drawFloorPhotos(bg);
    withT(bg, T.window, drawWindowHardware);
    for (var i = 0; i < 10; i++) {
      R(bg, i, i, W - i * 2, 1, alpha(ink, 0.025));
      R(bg, i, H - 1 - i, W - i * 2, 1, alpha(ink, 0.025));
      R(bg, i, i, 1, H - i * 2, alpha(ink, 0.025));
      R(bg, W - 1 - i, i, 1, H - i * 2, alpha(ink, 0.025));
    }
  }
  drawStaticBackground();

  // ---------- character sprites (20x26 art pixels) ----------
  var CW = 20;
  var CH = 26;
  function spritePart(g, x, y, w, h, fill) {
    R(g, x - 1, y - 1, w + 2, h + 2, P.outline);
    R(g, x, y, w, h, fill);
  }
  function paintAssistant(g, pose, frame, blink) {
    g.clearRect(0, 0, CW, CH);
    var waveY = frame ? -1 : 0;
    // back arm
    spritePart(g, 13, 14, 2, 4, P.blouse);
    R(g, 14, 14, 1, 4, P.blouseShade);
    spritePart(g, 14, 17, 2, 2, P.skin);
    R(g, 14, 17, 1, 1, P.skinLight);
    // legs + white shoes
    spritePart(g, 7, 21, 2, 3, P.skin);
    spritePart(g, 11, 21, 2, 3, P.skin);
    R(g, 7, 21, 1, 3, P.skinLight);
    R(g, 11, 22, 1, 2, P.skinShade);
    spritePart(g, 6, 24, 3, 2, P.blouse);
    spritePart(g, 10, 24, 3, 2, P.blouse);
    R(g, 6, 25, 3, 1, P.blouseShade);
    R(g, 10, 25, 3, 1, P.blouseShade);
    // white pleated skirt
    spritePart(g, 5, 18, 10, 3, P.blouse);
    R(g, 5, 18, 10, 1, P.blouseShade);
    R(g, 7, 19, 1, 2, P.blouseShade);
    R(g, 10, 19, 1, 2, P.blouseShade);
    R(g, 13, 19, 1, 2, P.blouseShade);
    R(g, 5, 20, 10, 1, P.blouseShade);
    // midriff
    R(g, 7, 17, 6, 1, P.skin);
    R(g, 12, 17, 1, 1, P.skinShade);
    // white crop top
    spritePart(g, 6, 14, 7, 3, P.blouse);
    R(g, 12, 14, 1, 3, P.blouseShade);
    R(g, 8, 14, 3, 1, P.skin);
    R(g, 6, 16, 7, 1, P.blouseShade);
    // neck
    R(g, 8, 13, 3, 2, P.skinShade);
    R(g, 8, 13, 2, 1, P.skin);
    // cat ears (black with pink inner)
    R(g, 5, 2, 4, 4, P.outline);
    R(g, 6, 1, 2, 1, P.outline);
    R(g, 6, 2, 2, 3, P.kikoHair);
    R(g, 5, 3, 1, 2, P.kikoHair);
    R(g, 6, 3, 1, 2, P.pink);
    R(g, 11, 2, 4, 4, P.outline);
    R(g, 12, 1, 2, 1, P.outline);
    R(g, 12, 2, 2, 3, P.kikoHair);
    R(g, 14, 3, 1, 2, P.kikoHair);
    R(g, 13, 3, 1, 2, P.pink);
    // black bob hair silhouette
    spritePart(g, 4, 5, 12, 10, P.kikoHair);
    // head
    spritePart(g, 6, 7, 7, 7, P.skin);
    R(g, 12, 8, 1, 5, P.skinShade);
    R(g, 6, 11, 2, 1, P.skinShade);
    // hair top + full bangs + side locks
    spritePart(g, 5, 4, 10, 4, P.kikoHair);
    R(g, 5, 4, 7, 1, P.kikoHairHi);
    R(g, 6, 7, 7, 1, P.kikoHair);
    R(g, 5, 7, 2, 7, P.kikoHair);
    R(g, 5, 7, 1, 5, P.kikoHairHi);
    R(g, 13, 7, 2, 7, P.kikoHair);
    // face
    if (blink) {
      R(g, 7, 10, 2, 1, P.ink);
      R(g, 10, 10, 2, 1, P.ink);
    } else {
      R(g, 7, 9, 2, 2, P.ink);
      R(g, 10, 9, 2, 2, P.ink);
      R(g, 7, 10, 2, 1, P.amber);
      R(g, 10, 10, 2, 1, P.amber);
      R(g, 8, 9, 1, 1, P.glint);
      R(g, 11, 9, 1, 1, P.glint);
    }
    R(g, 6, 11, 1, 1, P.blush);
    R(g, 12, 11, 1, 1, P.blush);
    R(g, 8, 12, 2, 1, P.apron);
    R(g, 6, 10, 1, 1, P.skinLight);
    R(g, 11, 10, 1, 1, P.skinShade);
    // front arm + prop
    if (pose === "wave") {
      spritePart(g, 3, 10 + waveY, 2, 5, P.blouse);
      R(g, 3, 10 + waveY, 1, 4, P.blouseShade);
      spritePart(g, 1, 8 + waveY, 2, 3, P.skin);
      R(g, 1, 8 + waveY, 2, 1, P.skinLight);
      R(g, 2, 14 + waveY, 2, 1, P.blouseShade);
    } else if (pose === "pose") {
      spritePart(g, 4, 13, 2, 4, P.blouse);
      spritePart(g, 3, 12, 2, 2, P.skin);
      R(g, 3, 12, 2, 1, P.skinLight);
      R(g, 4, 17, 2, 1, P.blouseShade);
      R(g, 0, 7, 6, 7, P.outline);
      R(g, 1, 8, 4, 5, P.paperLight);
      R(g, 1, 8, 4, 3, P.rugSea);
      R(g, 2, 9, 1, 1, P.paperLight);
      R(g, 1, 12, 3, 1, P.wallShade);
    } else {
      spritePart(g, 4, 14, 2, 4, P.blouse);
      R(g, 4, 14, 1, 3, P.blouseShade);
      spritePart(g, 3, 17, 2, 2, P.skin);
      R(g, 3, 17, 2, 1, P.skinLight);
      R(g, 5, 17, 1, 1, P.blouseShade);
    }
  }
  function makeSprite(pose, frame, blink) {
    var c = document.createElement("canvas");
    c.width = CW;
    c.height = CH;
    var g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    paintAssistant(g, pose, frame, blink);
    return c;
  }
  var sprites = {};
  (function buildSprites() {
    var poses = ["idle", "wave", "pose"];
    for (var p = 0; p < poses.length; p++) {
      sprites[poses[p]] = [];
      for (var f = 0; f < 2; f++) {
        sprites[poses[p]].push({
          open: makeSprite(poses[p], f, false),
          blink: makeSprite(poses[p], f, true)
        });
      }
    }
  })();

  // ---------- scene state ----------
  var state = {
    mode: "shooting",
    online: true,
    photosToday: 0,
    t: 0,
    flashT: 0,
    poseT: 0,
    waveT: 0,
    blinkT: 0,
    nextBlink: 2.6,
    hour: new Date().getHours(),
    prints: [],
    sparks: [],
    nextPrintId: 0
  };
  function hourNow() {
    return new Date().getHours();
  }
  function skyMode() {
    var h = state.hour;
    if (h >= 6 && h < 18) return "day";
    if (h >= 18 && h < 21) return "dusk";
    return "night";
  }
  function spawnPrint() {
    var variants = ["sea", "portrait", "cat", "food"];
    state.prints.push({
      age: 0,
      dur: 1.5,
      variant: variants[state.nextPrintId % variants.length],
      spin: (state.nextPrintId % 2 ? -1 : 1) * 0.5
    });
    state.nextPrintId++;
  }
  function shoot() {
    if (state.mode === "offline") return;
    if (state.mode === "research") {
      state.mode = "shooting";
      state.returnMode = "research";
      window.clearTimeout(state.returnTimer);
      state.returnTimer = window.setTimeout(function () {
        if (state.returnMode === "research" && state.mode === "shooting") state.mode = "research";
        state.returnMode = null;
      }, 1600);
    }
    state.flashT = 0.72;
    state.poseT = 1.15;
    spawnPrint();
    for (var i = 0; i < 8; i++) {
      state.sparks.push({
        x: 292 + (Math.random() - 0.5) * 44,
        y: 196 + (Math.random() - 0.5) * 36,
        age: 0,
        life: 0.55 + Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 14,
        vy: -12 - Math.random() * 18,
        kind: i % 3 === 0 ? "heart" : "star"
      });
    }
  }
  function update(dt) {
    state.hour = hourNow();
    if (reduceMotion) {
      state.flashT = Math.max(0, state.flashT - dt);
      state.poseT = Math.max(0, state.poseT - dt);
      for (var k = state.prints.length - 1; k >= 0; k--) {
        state.prints[k].age += dt;
        if (state.prints[k].age >= state.prints[k].dur) state.prints.splice(k, 1);
      }
      return;
    }
    state.t += dt;
    state.flashT = Math.max(0, state.flashT - dt);
    state.poseT = Math.max(0, state.poseT - dt);
    state.waveT = Math.max(0, state.waveT - dt);
    state.blinkT = Math.max(0, state.blinkT - dt);
    state.nextBlink -= dt;
    if (state.nextBlink <= 0) {
      state.blinkT = 0.16;
      state.nextBlink = 2.4 + Math.random() * 2.8;
    }
    if (state.poseT <= 0 && state.waveT <= 0 && (state.mode === "shooting" || state.mode === "idle") && Math.sin(state.t * 0.31) > 0.985) {
      state.waveT = 1.8;
    }
    for (var i = state.prints.length - 1; i >= 0; i--) {
      state.prints[i].age += dt;
      if (state.prints[i].age >= state.prints[i].dur) state.prints.splice(i, 1);
    }
    for (var j = state.sparks.length - 1; j >= 0; j--) {
      var s = state.sparks[j];
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 26 * dt;
      if (s.age >= s.life) state.sparks.splice(j, 1);
    }
  }

  // ---------- dynamic drawing ----------
  function drawCloud(g, x, y, w, color, a) {
    g.globalAlpha = a;
    R(g, x, y + 4, w, 5, color);
    R(g, x + 4, y + 1, w - 8, 4, color);
    R(g, x + 9, y, w - 22, 3, color);
    R(g, x - 3, y + 6, w + 6, 3, color);
    g.globalAlpha = 1;
  }
  function drawWindow(g) {
    var x0 = 44;
    var y0 = 30;
    var w = 98;
    var h = 58;
    var sky = skyMode();
    var t = state.t;
    g.save();
    g.beginPath();
    g.rect(x0, y0, w, h);
    g.clip();
    if (sky === "day") {
      R(g, x0, y0, w, 18, P.skyDayTop);
      R(g, x0, y0 + 18, w, 14, P.skyDayMid);
      R(g, x0, y0 + 32, w, 10, P.skyDayLow);
      R(g, 128, 36, 10, 10, P.sun);
      R(g, 130, 34, 6, 14, P.sun);
      R(g, 126, 38, 14, 6, P.sun);
      R(g, 124, 34, 18, 14, alpha(P.sunGlow, 0.28));
      drawCloud(g, x0 + ((t * 2.2) % (w + 36)) - 18, 42, 26, P.cloud, 0.9);
      drawCloud(g, x0 + ((t * 1.3 + 54) % (w + 44)) - 22, 52, 20, P.cloud, 0.72);
    } else if (sky === "dusk") {
      R(g, x0, y0, w, 20, P.skyDuskTop);
      R(g, x0, y0 + 20, w, 18, P.skyDuskLow);
      R(g, x0, y0 + 38, w, 4, P.apronLight);
      R(g, 112, 56, 12, 10, P.sun);
      R(g, 108, 60, 20, 6, alpha(P.sunGlow, 0.5));
      drawCloud(g, x0 + ((t * 1.6) % (w + 36)) - 18, 44, 30, P.cloud, 0.55);
    } else {
      R(g, x0, y0, w, 26, P.skyNightTop);
      R(g, x0, y0 + 26, w, 12, P.skyNightLow);
      for (var i = 0; i < 14; i++) {
        var sx = x0 + 6 + ((i * 23) % (w - 12));
        var sy = y0 + 4 + ((i * 11) % 28);
        var tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.2 + i * 1.7));
        R(g, sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1, alpha(P.moon, tw));
      }
      R(g, 124, 36, 9, 9, P.moon);
      R(g, 122, 38, 13, 5, P.moon);
      R(g, 128, 40, 3, 3, P.skyNightTop);
      drawCloud(g, x0 + ((t * 1.1 + 20) % (w + 36)) - 18, 50, 24, P.skyNightLow, 0.65);
    }
    R(g, x0, y0 + 42, w, 16, P.sea);
    R(g, x0, y0 + 42, w, 1, P.seaLight);
    R(g, x0, y0 + 50, w, 8, P.seaDeep);
    for (var wv = 0; wv < 6; wv++) {
      var wx = x0 + ((wv * 24 + t * 7) % (w + 18)) - 10;
      var wy = y0 + 46 + (wv % 3) * 4;
      R(g, wx, wy, 10, 1, P.seaLight);
      R(g, wx + 14, wy + 1, 4, 1, P.seaLight);
    }
    var bx = 104 + Math.round(Math.sin(t * 0.7) * 2);
    var by = 60 + Math.round(Math.sin(t * 1.5) * 1);
    R(g, bx, by, 18, 3, P.outline);
    R(g, bx + 2, by + 1, 14, 2, P.apron);
    R(g, bx + 8, by - 15, 2, 15, P.outline);
    R(g, bx + 10, by - 13, 9, 8, P.paperLight);
    R(g, bx + 10, by - 9, 9, 2, P.apron);
    R(g, bx + 10, by - 13, 2, 8, P.wallShade);
    R(g, bx - 4, by + 5, 26, 1, alpha(P.seaLight, 0.5));
    g.restore();
    R(g, 36, 22, 116, 6, P.woodDark);
    R(g, 36, 86, 116, 8, P.woodDark);
    R(g, 36, 24, 116, 2, P.wood);
    R(g, 36, 86, 116, 2, P.wood);
    R(g, 36, 22, 8, 72, P.woodDark);
    R(g, 144, 22, 8, 72, P.woodDark);
    R(g, 38, 24, 2, 68, P.wood);
    R(g, 146, 24, 2, 68, P.wood);
    R(g, 90, 28, 4, 58, P.woodDark);
    R(g, 44, 56, 98, 4, P.woodDark);
    R(g, 91, 28, 1, 58, P.woodLight);
    R(g, 44, 56, 98, 1, P.woodLight);
    R(g, 44, 28, 98, 1, alpha(paperLight, 0.4));
    R(g, 44, 86, 98, 1, alpha(ink, 0.25));
    var curtain = P.apronLight;
    var curtainShade = mix(accent, paperLight, 0.55);
    for (var row = 0; row < 19; row++) {
      var cy = 24 + row * 4;
      var swayL = Math.round(Math.sin(t * 1.15 + row * 0.28) * (1 + row * 0.12));
      var swayR = Math.round(Math.sin(t * 1.15 + 1.4 + row * 0.28) * (1 + row * 0.12));
      R(g, 28 + swayL, cy, 18, 4, curtain);
      R(g, 28 + swayL, cy, 6, 4, P.rugCream);
      R(g, 41 + swayL, cy, 2, 4, alpha(curtainShade, 0.5));
      R(g, 32 + swayL, cy, 2, 4, alpha(curtainShade, 0.35));
      R(g, 136 + swayR, cy, 18, 4, curtain);
      R(g, 136 + swayR, cy, 6, 4, P.rugCream);
      R(g, 149 + swayR, cy, 2, 4, alpha(curtainShade, 0.5));
      R(g, 140 + swayR, cy, 2, 4, alpha(curtainShade, 0.35));
    }
    R(g, 34, 62, 12, 5, P.apron);
    R(g, 34, 62, 12, 2, P.apronLight);
    R(g, 136, 62, 12, 5, P.apron);
    R(g, 136, 62, 12, 2, P.apronLight);
  }
  function drawStringLights(g) {
    var t = state.t;
    var startX = 20;
    var endX = 472;
    var baseY = 8;
    var sag = 12;
    for (var x = startX; x <= endX; x += 2) {
      var u = (x - startX) / (endX - startX);
      var y = baseY + Math.sin(u * Math.PI) * sag;
      R(g, x, y, 2, 1, P.inkSoft);
    }
    var count = 13;
    for (var i = 0; i < count; i++) {
      var bx = startX + 14 + i * ((endX - startX - 28) / (count - 1));
      var bu = (bx - startX) / (endX - startX);
      var by = baseY + Math.sin(bu * Math.PI) * sag + 2;
      var glow = 0.55 + 0.45 * Math.sin(t * 1.8 + i * 0.9);
      R(g, bx - 1, by - 2, 4, 2, P.woodDark);
      g.globalAlpha = 0.16 * glow;
      R(g, bx - 4, by - 2, 10, 10, P.warm);
      g.globalAlpha = 0.45 + glow * 0.55;
      R(g, bx, by, 2, 4, P.warm);
      g.globalAlpha = 1;
      R(g, bx, by + 1, 2, 2, P.paperLight);
    }
  }
  function drawWallPhotos(g) {
    var t = state.t;
    R(g, 152, 38, 80, 1, P.inkSoft);
    R(g, 156, 40, 72, 1, P.inkSoft);
    R(g, 168, 42, 1, 6, P.inkSoft);
    R(g, 188, 44, 1, 6, P.inkSoft);
    R(g, 208, 43, 1, 6, P.inkSoft);
    var photos = [
      { x: 164, y: 46, rot: -0.06, kind: "sea" },
      { x: 184, y: 49, rot: 0.05, kind: "cat" },
      { x: 204, y: 47, rot: -0.03, kind: "portrait" }
    ];
    for (var i = 0; i < photos.length; i++) {
      var ph = photos[i];
      var angle = ph.rot + Math.sin(t * 0.9 + i * 1.7) * 0.035;
      g.save();
      g.translate(ph.x, ph.y);
      g.rotate(angle);
      R(g, 0, 0, 14, 17, P.outline);
      R(g, 1, 1, 12, 15, P.paperLight);
      R(g, 3, 3, 8, 8, P.wallShade);
      if (ph.kind === "sea") {
        R(g, 3, 3, 8, 4, P.skyDayMid);
        R(g, 3, 7, 8, 4, P.sea);
        R(g, 4, 8, 5, 1, P.seaLight);
        R(g, 8, 7, 1, 2, P.apron);
      } else if (ph.kind === "cat") {
        R(g, 5, 5, 5, 4, P.cat);
        R(g, 5, 4, 2, 2, P.cat);
        R(g, 8, 4, 2, 2, P.cat);
        R(g, 6, 6, 1, 1, P.catDark);
        R(g, 8, 6, 1, 1, P.catDark);
      } else {
        R(g, 6, 3, 3, 3, P.hair);
        R(g, 5, 6, 5, 4, P.apron);
        R(g, 6, 6, 3, 2, P.skin);
        R(g, 7, 7, 1, 1, P.hair);
      }
      R(g, 3, 12, 7, 1, P.wallShade);
      R(g, 4, 14, 5, 1, alpha(P.wallShade, 0.6));
      g.restore();
    }
  }
  function drawShelfPlant(g) {
    var t = state.t;
    var sway = Math.sin(t * 1.5) * 1.2;
    g.save();
    g.translate(368, 86);
    g.rotate(sway * 0.03);
    R(g, -8, 0, 16, 10, P.outline);
    R(g, -7, 1, 14, 8, P.apron);
    R(g, -7, 1, 14, 2, P.apronLight);
    R(g, -5, 3, 4, 4, P.apronDark);
    R(g, -1, -10, 2, 10, P.plant);
    R(g, -8, -14, 8, 4, P.plant);
    R(g, -6, -17, 8, 4, P.plantLight);
    R(g, 2, -12, 8, 4, P.plant);
    R(g, 0, -18, 6, 5, P.plantLight);
    R(g, 5, -16, 4, 3, P.plantHi);
    R(g, -9, -10, 3, 3, P.plant);
    g.restore();
  }
  function drawForegroundPlant(g) {
    var t = state.t;
    var sway = Math.sin(t * 1.1 + 0.5) * 2;
    g.save();
    g.translate(28, 250);
    R(g, -2, -8, 4, 12, P.plantDark);
    g.rotate(sway * 0.02);
    R(g, -3, -22, 4, 16, P.plant);
    R(g, -12, -26, 12, 6, P.plant);
    R(g, -14, -34, 10, 8, P.plant);
    R(g, -10, -40, 8, 7, P.plantLight);
    R(g, 2, -24, 12, 6, P.plant);
    R(g, 6, -32, 10, 8, P.plantLight);
    R(g, 10, -38, 8, 7, P.plantHi);
    R(g, -4, -46, 8, 10, P.plantLight);
    R(g, 2, -44, 6, 6, P.plantHi);
    R(g, -18, -24, 8, 5, P.plantDark);
    R(g, 12, -22, 10, 5, P.plantDark);
    g.restore();
  }
  function drawCat(g) {
    var t = state.t;
    var breathe = reduceMotion ? 0 : (Math.sin(t * 1.6) > 0 ? 1 : 0);
    var tail = reduceMotion ? 0 : Math.round(Math.sin(t * 1.9) * 3);
    var cx = 336;
    var cy = 244;
    shadowRows(g, cx + 12, cy + 18, 20, 4, 0.16);
    R(g, cx - 12 + tail, cy + 10, 10, 3, P.catDark);
    R(g, cx - 15 + tail, cy + 7, 4, 6, P.catDark);
    R(g, cx - 16 + tail, cy + 5, 3, 3, P.catLight);
    R(g, cx - 8, cy + 4, 28, 13 + breathe, P.outline);
    R(g, cx - 7, cy + 5, 26, 11 + breathe, P.cat);
    R(g, cx - 7, cy + 12 + breathe, 26, 4, P.catLight);
    R(g, cx - 2, cy + 5, 3, 8, P.catDark);
    R(g, cx + 5, cy + 5, 3, 9, P.catDark);
    R(g, cx + 12, cy + 6, 2, 8, P.catDark);
    R(g, cx - 7, cy + 5, 20, 2, alpha(P.paperLight, 0.35));
    R(g, cx + 12, cy - 2, 15, 12, P.outline);
    R(g, cx + 13, cy - 1, 13, 10, P.cat);
    R(g, cx + 13, cy - 4, 4, 4, P.catDark);
    R(g, cx + 21, cy - 4, 4, 4, P.catDark);
    R(g, cx + 14, cy - 3, 2, 2, P.catLight);
    R(g, cx + 22, cy - 3, 2, 2, P.catLight);
    R(g, cx + 15, cy + 2, 2, 1, P.catEye);
    R(g, cx + 22, cy + 2, 2, 1, P.catEye);
    R(g, cx + 18, cy + 4, 3, 2, P.catLight);
    R(g, cx + 19, cy + 5, 1, 1, P.apron);
    R(g, cx + 13, cy + 6, 5, 1, alpha(P.paperLight, 0.8));
    R(g, cx + 22, cy + 6, 5, 1, alpha(P.paperLight, 0.8));
    R(g, cx + 24, cy + 13, 7, 4, P.cat);
    R(g, cx + 29, cy + 14, 3, 2, P.catLight);
  }
  function drawCamera(g) {
    var t = state.t;
    var shooting = state.flashT > 0;
    var glint = reduceMotion ? 0.5 : 0.45 + 0.35 * Math.sin(t * 2.4);
    shadowRows(g, 146, 250, 26, 4, 0.18);
    linePixels(g, 146, 190, 128, 250, 3, P.outline);
    linePixels(g, 146, 190, 164, 250, 3, P.outline);
    linePixels(g, 146, 190, 146, 242, 3, P.outline);
    linePixels(g, 146, 190, 129, 249, 1, P.cameraMid);
    linePixels(g, 146, 190, 163, 249, 1, P.cameraMid);
    linePixels(g, 146, 190, 146, 241, 1, P.cameraMid);
    R(g, 140, 186, 12, 6, P.outline);
    R(g, 141, 187, 10, 4, P.cameraMid);
    R(g, 122, 162, 46, 30, P.outline);
    R(g, 124, 164, 42, 26, P.camera);
    R(g, 124, 164, 42, 3, P.cameraLight);
    R(g, 124, 184, 42, 6, P.cameraMid);
    R(g, 132, 156, 16, 8, P.outline);
    R(g, 133, 157, 14, 6, P.cameraMid);
    R(g, 126, 158, 12, 6, P.outline);
    R(g, 127, 159, 10, 4, P.cameraLight);
    R(g, 128, 160, 8, 2, P.paperLight);
    R(g, 164, 168, 14, 18, P.outline);
    R(g, 165, 169, 12, 16, P.cameraMid);
    R(g, 172, 171, 6, 12, P.outline);
    R(g, 173, 172, 4, 10, P.glass);
    R(g, 174, 173, 2, 4, P.glint);
    g.globalAlpha = glint;
    R(g, 174, 176, 1, 2, P.paperLight);
    g.globalAlpha = 1;
    R(g, 148, 158, 8, 4, P.apron);
    R(g, 149, 159, 4, 2, P.apronLight);
    R(g, 130, 168, 10, 2, P.cameraLight);
    R(g, 130, 172, 7, 2, alpha(P.paperLight, 0.55));
    R(g, 156, 166, 5, 3, P.apron);
    R(g, 157, 167, 3, 1, shooting ? P.flash : P.apronLight);
    R(g, 132, 180, 18, 3, P.cameraMid);
    if (shooting) {
      var k = state.flashT / 0.72;
      var size = 4 + Math.round((1 - k) * 14);
      var fx = 132;
      var fy = 161;
      g.globalAlpha = Math.min(1, k * 1.6);
      R(g, fx - size, fy - 1, size * 2, 2, P.flash);
      R(g, fx - 1, fy - size, 2, size * 2, P.flash);
      R(g, fx - size * 0.65, fy - size * 0.65, 3, 3, P.flash);
      R(g, fx + size * 0.65, fy + size * 0.65, 3, 3, P.flash);
      R(g, fx - size * 0.65, fy + size * 0.65, 3, 3, P.flash);
      R(g, fx + size * 0.65, fy - size * 0.65, 3, 3, P.flash);
      g.globalAlpha = 1;
    }
  }
  function heartPixels(g, cx, cy, s, color) {
    var rows = ["XX.XX", "XXXXX", ".XXX.", "..X.."];
    for (var y = 0; y < rows.length; y++) {
      for (var x = 0; x < rows[y].length; x++) {
        if (rows[y].charAt(x) === "X") R(g, cx + (x - 2) * s, cy + y * s, s, s, color);
      }
    }
  }
  function drawAssistant(g) {
    if (state.mode === "offline" || state.mode === "research") return;
    var t = state.t;
    var pose = "idle";
    if (state.poseT > 0) pose = "pose";
    else if (state.waveT > 0) pose = "wave";
    var frame = reduceMotion ? 0 : (Math.floor(t * 1.8) % 2);
    var blink = state.blinkT > 0;
    var bob = reduceMotion ? 0 : (Math.sin(t * 2.1) > 0.2 ? -1 : 0);
    var scale = 2;
    var baseX = 292;
    var baseY = 242;
    shadowRows(g, baseX, baseY - 1, 19, 4, 0.22);
    var frames = sprites[pose] || sprites.idle;
    var pair = frames[frame] || frames[0];
    var spr = pair[blink ? "blink" : "open"] || pair.open;
    g.drawImage(spr, baseX - (CW * scale) / 2, baseY - CH * scale + bob, CW * scale, CH * scale);
    if (state.poseT > 0) {
      var k = 1 - state.poseT / 1.15;
      var hy = baseY - CH * scale - 8 - Math.round(k * 12);
      g.globalAlpha = Math.max(0, 1 - k * 1.1);
      heartPixels(g, baseX + 16, hy, 2, P.apron);
      g.globalAlpha = 1;
    }
  }
  function drawSleepingKiko(g) {
    var breathe = reduceMotion ? 0 : (Math.sin(state.t * 1.4) > 0.3 ? 1 : 0);
    // cat ears peeking above the pillow
    R(g, 42, 136, 10, 12, P.outline);
    R(g, 44, 132, 6, 4, P.outline);
    R(g, 44, 138, 8, 10, P.kikoHair);
    R(g, 46, 134, 4, 4, P.kikoHair);
    R(g, 46, 140, 4, 6, P.pink);
    R(g, 64, 136, 10, 12, P.outline);
    R(g, 68, 132, 6, 4, P.outline);
    R(g, 66, 138, 8, 10, P.kikoHair);
    R(g, 70, 134, 4, 4, P.kikoHair);
    R(g, 70, 140, 4, 6, P.pink);
    // black bob resting on the pillow
    R(g, 38, 144, 44, 26, P.outline);
    R(g, 40, 142, 40, 28, P.kikoHair);
    R(g, 42, 144, 18, 2, P.kikoHairHi);
    // face
    R(g, 48, 148, 24, 18, P.outline);
    R(g, 50, 150, 20, 15, P.skin);
    R(g, 68, 152, 2, 12, P.skinShade);
    // bangs and side hair
    R(g, 42, 142, 36, 8, P.kikoHair);
    R(g, 40, 150, 8, 16, P.kikoHair);
    R(g, 72, 150, 8, 14, P.kikoHair);
    R(g, 40, 152, 2, 8, P.kikoHairHi);
    R(g, 46, 150, 2, 4, P.kikoHair);
    R(g, 54, 150, 2, 3, P.kikoHair);
    R(g, 62, 150, 2, 4, P.kikoHair);
    R(g, 70, 150, 2, 3, P.kikoHair);
    // closed eyes
    R(g, 52, 157, 8, 2, P.ink);
    R(g, 50, 155, 2, 2, P.ink);
    R(g, 58, 155, 2, 2, P.ink);
    R(g, 62, 157, 8, 2, P.ink);
    R(g, 62, 155, 2, 2, P.ink);
    R(g, 70, 155, 2, 2, P.ink);
    // blush + small smile
    R(g, 50, 161, 4, 2, P.pink);
    R(g, 68, 161, 4, 2, P.pink);
    R(g, 58, 163, 4, 1, P.apron);
    // blanket pulled up under the chin, breathing gently
    var by = 165 - breathe;
    R(g, 32, by, 52, 232 - by, P.outline);
    R(g, 34, by + 1, 48, 230 - by, P.rugSea);
    R(g, 34, by + 2, 48, 5, P.rugCream);
    R(g, 34, by + 9, 48, 2, P.seaLight);
    for (var bx = 38; bx < 80; bx += 12) {
      R(g, bx, by + 13, 6, 44, alpha(P.rugCream, 0.42));
      R(g, bx + 2, by + 23, 2, 22, alpha(P.seaDeep, 0.24));
    }
    R(g, 34, 220, 48, 8, P.rugSea);
    R(g, 34, 220, 48, 2, P.rugCream);
    // one hand resting on the blanket
    R(g, 66, by + 10, 10, 6, P.outline);
    R(g, 68, by + 11, 6, 4, P.skin);
    R(g, 68, by + 11, 4, 1, P.skinLight);
  }
  function drawKikoAtComputer(g) {
    var frame = reduceMotion ? 0 : (Math.floor(state.t * 4) % 2);
    var hy = frame ? 2 : 0;
    // wooden chair
    shadowRows(g, 394, 252, 18, 4, 0.18);
    R(g, 378, 238, 4, 16, P.outline);
    R(g, 380, 238, 2, 14, P.woodDark);
    R(g, 404, 238, 4, 16, P.outline);
    R(g, 406, 238, 2, 14, P.woodDark);
    R(g, 372, 206, 10, 28, P.outline);
    R(g, 374, 208, 6, 24, P.woodDark);
    R(g, 375, 208, 2, 22, P.woodLight);
    R(g, 378, 212, 1, 16, P.wood);
    R(g, 375, 230, 34, 9, P.outline);
    R(g, 377, 231, 30, 7, P.wood);
    R(g, 377, 231, 30, 2, P.woodLight);
    R(g, 377, 236, 30, 1, P.woodDark);
    // cat ears
    R(g, 380, 192, 10, 12, P.outline);
    R(g, 382, 188, 6, 4, P.outline);
    R(g, 382, 194, 8, 10, P.kikoHair);
    R(g, 384, 190, 4, 4, P.kikoHair);
    R(g, 384, 196, 4, 6, P.pink);
    R(g, 394, 192, 10, 12, P.outline);
    R(g, 398, 188, 6, 4, P.outline);
    R(g, 396, 194, 8, 10, P.kikoHair);
    R(g, 400, 190, 4, 4, P.kikoHair);
    R(g, 400, 196, 4, 6, P.pink);
    // black bob hair
    R(g, 376, 196, 34, 28, P.outline);
    R(g, 378, 198, 30, 26, P.kikoHair);
    R(g, 380, 198, 12, 2, P.kikoHairHi);
    // face, turned toward the screen
    R(g, 392, 204, 20, 16, P.outline);
    R(g, 394, 206, 16, 14, P.skin);
    R(g, 408, 210, 2, 9, P.skinShade);
    R(g, 378, 202, 14, 20, P.kikoHair);
    R(g, 388, 200, 22, 8, P.kikoHair);
    R(g, 394, 206, 2, 4, P.kikoHair);
    R(g, 400, 206, 2, 3, P.kikoHair);
    R(g, 406, 206, 4, 10, P.kikoHair);
    R(g, 401, 210, 4, 4, P.ink);
    R(g, 402, 212, 3, 2, P.amber);
    R(g, 403, 210, 1, 1, P.glint);
    R(g, 399, 216, 4, 2, P.pink);
    R(g, 407, 217, 2, 1, P.apron);
    // neck and white outfit
    R(g, 394, 220, 4, 4, P.skinShade);
    R(g, 394, 220, 4, 2, P.skin);
    R(g, 384, 236, 20, 10, P.outline);
    R(g, 386, 238, 16, 7, P.blouse);
    R(g, 390, 239, 1, 5, P.blouseShade);
    R(g, 395, 239, 1, 5, P.blouseShade);
    R(g, 400, 239, 1, 5, P.blouseShade);
    R(g, 386, 234, 14, 3, P.skin);
    R(g, 398, 234, 2, 3, P.skinShade);
    R(g, 384, 222, 18, 13, P.outline);
    R(g, 386, 224, 14, 10, P.blouse);
    R(g, 398, 224, 2, 10, P.blouseShade);
    R(g, 392, 224, 4, 2, P.skin);
    // leg tucked forward
    R(g, 402, 242, 10, 5, P.outline);
    R(g, 404, 243, 8, 3, P.skin);
    R(g, 408, 243, 6, 4, P.blouse);
    R(g, 408, 246, 6, 1, P.blouseShade);
    // typing arm
    R(g, 402, 223, 10, 5, P.outline);
    R(g, 403, 224, 8, 3, P.blouse);
    linePixels(g, 409, 226, 415, 207 + hy, 3, P.outline);
    linePixels(g, 409, 226, 415, 207 + hy, 1, P.blouse);
    R(g, 412, 204 + hy, 7, 5, P.outline);
    R(g, 413, 205 + hy, 5, 3, P.skin);
    R(g, 413, 205 + hy, 3, 1, P.skinLight);
    // monitor glow on her bangs
    g.globalAlpha = 0.14;
    R(g, 393, 200, 18, 8, P.glass);
    g.globalAlpha = 1;
  }
  function drawPolaroid(g, variant) {
    R(g, 0, 0, 18, 22, P.outline);
    R(g, 1, 1, 16, 20, P.paperLight);
    R(g, 3, 3, 12, 12, P.wallShade);
    if (variant === "sea") {
      R(g, 3, 3, 12, 5, P.skyDayMid);
      R(g, 3, 8, 12, 7, P.sea);
      R(g, 5, 10, 7, 1, P.seaLight);
      R(g, 10, 6, 2, 3, P.apron);
    } else if (variant === "portrait") {
      R(g, 7, 4, 5, 5, P.hair);
      R(g, 6, 8, 7, 6, P.apron);
      R(g, 7, 5, 3, 3, P.skin);
      R(g, 8, 6, 1, 1, P.hairDark);
    } else if (variant === "cat") {
      R(g, 5, 6, 9, 7, P.cat);
      R(g, 5, 4, 3, 3, P.catDark);
      R(g, 11, 4, 3, 3, P.catDark);
      R(g, 7, 8, 1, 1, P.catEye);
      R(g, 11, 8, 1, 1, P.catEye);
      R(g, 9, 10, 2, 1, P.apron);
    } else {
      R(g, 6, 5, 8, 8, P.apron);
      R(g, 5, 4, 10, 2, P.paperLight);
      R(g, 7, 7, 2, 2, P.paperLight);
      R(g, 10, 9, 2, 2, P.paperLight);
      R(g, 8, 11, 4, 1, P.apronDark);
    }
    R(g, 4, 17, 10, 1, P.wallShade);
  }
  function drawPhotoStack(g) {
    var stack = Math.min(6, 2 + Math.floor(state.photosToday / 3));
    for (var i = 0; i < stack; i++) {
      g.save();
      g.translate(341 + (i % 2) * 1.5, 181 - i * 1.6);
      g.rotate((i % 3 - 1) * 0.04);
      R(g, -5, -4, 10, 5, P.outline);
      R(g, -4, -3, 8, 3, P.paperLight);
      R(g, -3, -2, 5, 2, i % 2 ? P.rugSea : P.apron);
      g.restore();
    }
  }
  function drawFlyingPhotos(g) {
    for (var p = 0; p < state.prints.length; p++) {
      var pr = state.prints[p];
      var u = Math.min(1, pr.age / pr.dur);
      var e = 1 - Math.pow(1 - u, 3);
      var sx = 219;
      var sy = 198;
      var ex = 341;
      var ey = 180;
      var cx = 300;
      var cy = 88;
      var x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * ex;
      var y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ey;
      var rot = Math.sin(e * Math.PI) * pr.spin;
      var scale = 0.86 - e * 0.24;
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(scale, scale);
      g.globalAlpha = u > 0.92 ? (1 - u) / 0.08 : 1;
      drawPolaroid(g, pr.variant);
      g.restore();
      g.globalAlpha = 1;
    }
  }
  function drawMugSteam(g) {
    if (reduceMotion) return;
    var t = state.t;
    for (var i = 0; i < 3; i++) {
      var phase = (t * 0.7 + i * 0.33) % 1;
      var x = 363 + i * 3 + Math.sin(t * 1.3 + i * 2) * 1.5;
      var y = 157 - phase * 15;
      g.globalAlpha = (1 - phase) * 0.45;
      R(g, x, y, 2, 3, P.steam);
    }
    g.globalAlpha = 1;
  }
  function drawLampGlow(g) {
    var sky = skyMode();
    var strength = sky === "day" ? 0.10 : 0.22;
    var flicker = reduceMotion ? 1 : 0.9 + 0.1 * Math.sin(state.t * 3.1);
    g.globalAlpha = strength * flicker;
    R(g, 442, 130, 34, 44, P.warm);
    R(g, 446, 126, 26, 12, P.warmGlow);
    g.globalAlpha = 1;
  }
  function drawSunBeam(g) {
    var sky = skyMode();
    if (sky === "night") return;
    var a = sky === "dusk" ? 0.10 : 0.07;
    g.globalAlpha = a;
    g.fillStyle = sky === "dusk" ? P.warmGlow : P.paperLight;
    g.beginPath();
    g.moveTo(88, 94);
    g.lineTo(162, 94);
    g.lineTo(252, 246);
    g.lineTo(152, 246);
    g.closePath();
    g.fill();
    g.globalAlpha = 1;
    if (!reduceMotion) {
      for (var i = 0; i < 9; i++) {
        var u = (state.t * 0.035 + i * 0.11) % 1;
        var mx = 150 + i * 12 + Math.sin(state.t * 0.8 + i) * 5;
        var my = 108 + u * 122;
        var ma = 0.28 + 0.25 * Math.sin(state.t * 1.3 + i * 2);
        g.globalAlpha = Math.max(0.05, ma * (1 - u * 0.4));
        R(g, mx, my, 2, 2, P.paperLight);
      }
      g.globalAlpha = 1;
    }
  }
  function drawComputerScreen(g) {
    if (state.mode === "offline") return;
    var research = state.mode === "research";
    var t = state.t;
    if (research) {
      g.globalAlpha = 0.16;
      R(g, 384, 136, 52, 32, P.glass);
      g.globalAlpha = 1;
    }
    R(g, 393, 145, 34, 2, research ? P.apron : P.cameraMid);
    var rows = research ? 5 : 3;
    for (var i = 0; i < rows; i++) {
      var w = research
        ? 7 + Math.round((Math.sin(t * 1.25 + i * 1.7) * 0.5 + 0.5) * (26 - i * 3))
        : 12 + (i % 3) * 5;
      var color = research ? (i % 2 ? P.glint : P.rugSea) : P.cameraMid;
      R(g, 394, 149 + i * 3, w, 2, color);
    }
    if (research && !reduceMotion && Math.floor(t * 2.2) % 2 === 0) {
      R(g, 414, 158, 2, 2, P.glint);
    }
  }
  function drawSparks(g) {
    for (var i = 0; i < state.sparks.length; i++) {
      var s = state.sparks[i];
      var k = s.age / s.life;
      g.globalAlpha = Math.max(0, 1 - k);
      if (s.kind === "heart") {
        heartPixels(g, s.x, s.y, 1, P.apron);
      } else {
        R(g, s.x, s.y, 2, 2, P.warmGlow);
        R(g, s.x - 2, s.y + 1, 6, 1, P.warm);
        R(g, s.x + 1, s.y - 2, 1, 6, P.warm);
      }
    }
    g.globalAlpha = 1;
  }
  function drawFlashWash(g) {
    if (state.flashT <= 0) return;
    var k = state.flashT / 0.72;
    var a = k > 0.72 ? 0.55 : k * 0.28;
    R(g, 0, 0, W, H, alpha(P.flash, Math.min(0.6, a)));
  }
  function drawOfflineOverlay(g) {
    if (state.mode !== "offline") return;
    R(g, 0, 0, W, H, alpha(ink, 0.16));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bgCanvas, 0, 0);
    withT(ctx, T.window, drawWindow);
    drawStringLights(ctx);
    withT(ctx, T.photos, drawWallPhotos);
    withT(ctx, T.desk, function (g) {
      drawLampGlow(g);
      drawMugSteam(g);
      drawComputerScreen(g);
    });
    drawSunBeam(ctx);
    withT(ctx, T.shelf, drawShelfPlant);
    drawPhotoStack(ctx);
    drawFlyingPhotos(ctx);
    withT(ctx, T.camera, drawCamera);
    drawAssistant(ctx);
    if (state.mode === "offline") drawSleepingKiko(ctx);
    else if (state.mode === "research") drawKikoAtComputer(ctx);
    withT(ctx, T.cat, drawCat);
    withT(ctx, T.prop, drawForegroundPlant);
    drawSparks(ctx);
    drawFlashWash(ctx);
    drawOfflineOverlay(ctx);
  }

  // ---------- API ----------
  window.RoomScene = {
    shoot: function () {
      shoot();
    },
    setMode: function (mode) {
      state.returnMode = null;
      window.clearTimeout(state.returnTimer);
      state.mode = mode || "shooting";
      state.online = state.mode !== "offline";
      if (state.mode === "offline") {
        state.flashT = 0;
        state.poseT = 0;
      }
    },
    setPhotos: function (count) {
      if (typeof count === "number" && isFinite(count)) state.photosToday = Math.max(0, count);
    }
  };
  window.__roomScene = state;
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) {
      update(dt);
      draw();
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();
