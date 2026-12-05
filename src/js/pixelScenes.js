/**
 * Pixel scenes shared by the homepage hero and the footer explorations.
 * Each scene draws on a tiny canvas (one canvas pixel = one "cell") that is
 * scaled up with pixelated rendering, in the portfolio's language:
 * electric-blue pixel dither, the statue's red visor, black/white dot grids.
 */
// ---------- Palette (from the hero statue + --cta-blue) ----------
var DEEP = [6, 18, 140];
var BLUE = [18, 48, 224];
var BRAND = [24, 87, 245];
var SKY = [110, 150, 255];
var ICE = [205, 218, 255];
var RED = [222, 34, 30];
var RED_D = [120, 12, 14];
var WHITE = [255, 255, 255];

var BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];
function bayer(x, y) { return (BAYER[y & 7][x & 7] + 0.5) / 64; }

function hash(x, y, z) {
  var n = Math.sin(x * 127.1 + y * 311.7 + (z || 0) * 74.7) * 43758.5453;
  return n - Math.floor(n);
}
function noise1(x) {
  var i = Math.floor(x);
  var f = x - i;
  var u = f * f * (3 - 2 * f);
  return hash(i, 7) * (1 - u) + hash(i + 1, 7) * u;
}
function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }

// ---------- Pixel surface ----------
function Surface(cols, rows) {
  this.cols = cols;
  this.rows = rows;
  this.img = new ImageData(cols, rows);
  this.px = this.img.data;
}
Surface.prototype.clear = function () { this.px.fill(0); };
Surface.prototype.set = function (x, y, c, a) {
  x |= 0; y |= 0;
  if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return;
  var o = (y * this.cols + x) * 4;
  this.px[o] = c[0]; this.px[o + 1] = c[1]; this.px[o + 2] = c[2];
  this.px[o + 3] = a == null ? 255 : a;
};
Surface.prototype.rect = function (x, y, w, h, c) {
  for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.set(x + i, y + j, c);
};

// =====================================================================
// 1 · Blue horizon — the hero's pixel block, rising from the floor
// =====================================================================
var horizon = {
  title: 'Blue horizon',
  desc: 'The hero’s crumbling blue pixel block returns as the floor. A red visor glint sweeps through it.',
  ratio: 0.3,
  setup: function (s) {
    var edges = [];
    for (var x = 0; x < s.cols; x++) {
      var bx = Math.floor(x / 4);
      var e = s.rows * (0.4 + 0.26 * noise1(bx * 0.18) + 0.08 * noise1(bx * 0.6 + 40));
      edges.push(Math.round(e / 3) * 3);
    }
    this.edges = edges;
  },
  frame: function (s, t) {
    s.clear();
    var rows = s.rows;
    var cols = s.cols;
    var edges = this.edges;
    var x;
    var y;
    // Crumbling blocks above the edge, twinkling.
    for (var by = 0; by * 3 < rows; by++) {
      for (var bx = 0; bx * 3 < cols; bx++) {
        var edge = edges[Math.min(cols - 1, bx * 3 + 1)];
        var top = by * 3;
        if (top + 3 > edge) continue;
        var k = (edge - top) / 3;
        var p = 0.62 * Math.exp(-k * 0.42);
        var h = hash(bx, by);
        if (h > p) continue;
        var flick = hash(bx, by, Math.floor(t * 1.6 + h * 13)) < 0.12;
        if (flick) continue;
        s.rect(bx * 3, top, 3, 3, k < 2 ? BRAND : BLUE);
      }
    }
    // Solid dithered body.
    for (x = 0; x < cols; x++) {
      for (y = edges[x]; y < rows; y++) {
        var d = (y - edges[x]) / Math.max(1, rows - edges[x]);
        var v = d * 0.95 + 0.08 * Math.sin(x * 0.045 + t * 0.7);
        s.set(x, y, v > bayer(x, y) ? BLUE : BRAND);
      }
    }
    // Visor glint: a red bar sweeping across every ~7s.
    var phase = (t % 7) / 7;
    if (phase < 0.55) {
      var len = Math.round(cols * 0.16);
      var head = -len + (phase / 0.55) * (cols + len * 2);
      var ry = Math.round(rows * 0.74);
      for (x = Math.floor(head - len); x <= head; x++) {
        if (x < 0 || x >= cols || ry < edges[x]) continue;
        var tail = (head - x) / len;
        s.set(x, ry, x > head - 2 ? WHITE : RED);
        s.set(x, ry + 1, x > head - 2 ? ICE : RED);
        if (tail < 0.7 && bayer(x, ry - 1) < 0.5 - tail * 0.5) s.set(x, ry - 1, RED_D);
        if (tail < 0.7 && bayer(x, ry + 2) < 0.5 - tail * 0.5) s.set(x, ry + 2, RED_D);
      }
    }
  },
};

// =====================================================================
// 2 · Statue — the hero bust, re-drawn as an ordered dither
// =====================================================================
var statue = {
  title: 'The bust, dithered',
  desc: 'The hero statue bookends the page as a four-tone ordered dither, with a glinting visor and a rare glitch.',
  ratio: 0.42,
  needsImage: '/assets/homepage-v2/hero-statue.jpg',
  setup: function (s, img) {
    this.base = null;
    if (!img) return;
    var th = s.rows;
    var tw = Math.round(th * (520 / 576));
    var off = document.createElement('canvas');
    off.width = tw;
    off.height = th;
    var octx = off.getContext('2d', { willReadFrequently: true });
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(img, 470 * img.naturalWidth / 1024, 0, 520 * img.naturalWidth / 1024, img.naturalHeight, 0, 0, tw, th);
    var src = octx.getImageData(0, 0, tw, th).data;
    var ox = Math.round(s.cols * 0.58);
    var base = new Surface(s.cols, s.rows);
    var visor = [];
    var x;
    var y;
    // Blue haze across the floor, under the bust.
    for (y = 0; y < s.rows; y++) {
      for (x = 0; x < s.cols; x++) {
        var f = (y - s.rows * 0.62) / (s.rows * 0.38);
        if (f > 0 && f * 0.9 > bayer(x, y)) base.set(x, y, f > 0.75 && bayer(x + 3, y) < 0.6 ? BLUE : DEEP);
      }
    }
    for (y = 0; y < th; y++) {
      for (x = 0; x < tw; x++) {
        var o = (y * tw + x) * 4;
        var r = src[o];
        var g = src[o + 1];
        var b = src[o + 2];
        var gx = ox + x;
        // Background is a flat saturated blue; the statue is lighter / greyer.
        var bg = r < 40 && g < 60 && b > 150;
        if (bg) continue;
        if (r > 55 && r > b + 12 && r > g * 1.8) {
          visor.push([gx, y]);
          base.set(gx, y, (r - 70) / 120 > bayer(gx, y) ? RED : RED_D);
          continue;
        }
        var L = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
        var q = Math.max(0, Math.min(3, Math.floor((L - 0.12) * 5.2 + bayer(gx, y) - 0.2)));
        base.set(gx, y, [DEEP, BLUE, SKY, ICE][q]);
      }
    }
    this.base = base;
    this.visor = visor;
  },
  frame: function (s, t) {
    if (!this.base) { s.clear(); return; }
    s.px.set(this.base.px);
    // Diagonal glint across the visor every 4s.
    var g = ((t % 4) / 1.2) * 60 - 10;
    for (var i = 0; i < this.visor.length; i++) {
      var p = this.visor[i];
      var d = p[0] - this.visor[0][0] + p[1] * 0.8 - g;
      if (d > 0 && d < 3) s.set(p[0], p[1], d < 1.5 ? WHITE : ICE);
    }
    // A short horizontal glitch now and then.
    var slot = Math.floor(t / 5);
    if ((t % 5) < 0.18) {
      var cols = s.cols;
      for (var n = 0; n < 3; n++) {
        var ry = Math.floor(hash(slot, n) * s.rows);
        var hgt = 1 + Math.floor(hash(slot, n, 2) * 3);
        var shift = Math.round((hash(slot, n, 3) - 0.5) * 12);
        for (var y = ry; y < Math.min(s.rows, ry + hgt); y++) {
          var row = s.px.slice(y * cols * 4, (y + 1) * cols * 4);
          for (var x = 0; x < cols; x++) {
            var sx = x - shift;
            var o = (y * cols + x) * 4;
            if (sx < 0 || sx >= cols) { s.px[o + 3] = 0; continue; }
            s.px[o] = row[sx * 4]; s.px[o + 1] = row[sx * 4 + 1]; s.px[o + 2] = row[sx * 4 + 2]; s.px[o + 3] = row[sx * 4 + 3];
          }
        }
      }
    }
  },
};

// =====================================================================
// 3 · Wordmark — a giant pixel "SAY HELLO" that scatters from the cursor
// =====================================================================
var GLYPHS = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
};
var wordmark = {
  title: 'Say hello',
  desc: 'A giant pixel wordmark sitting on the page edge. Every pixel scatters away from your cursor and springs back.',
  interactive: true,
  rowsFor: function (cols) {
    // The word fills the content width; the scene has side padding (padCols) so
    // scattered pixels have room and are not clipped at the edges.
    var inner = cols - 2 * (this.padCols || 0);
    var s = Math.max(2, Math.floor(inner / 50));
    if (s > 2 && inner - 50 * s < 3 * s) s -= 1; // room for the underscore
    this.scale = s;
    // Extra rows above the word so pixels scattered upward are not clipped.
    return 7 * s + s * 6;
  },
  setup: function (s) {
    var sc = this.scale;
    var text = 'SAY HELLO';
    // The word is 50 units wide at this scale. The spare columns go to a terminal-style
    // underscore after the word (one letter-gap, then up to 3 units wide), so the
    // underscore ends flush with the content width; anything left over is spread over
    // the 7 letter gaps.
    var pad = this.padCols || 0;
    var free = Math.max(0, s.cols - 2 * pad - 50 * sc);
    var gap = sc;
    var cursorW = Math.max(sc, Math.min(3 * sc, free - gap));
    var leftover = Math.max(0, free - gap - cursorW);
    var extra = Math.floor(leftover / 7);
    var rem = leftover - extra * 7;
    var y0 = s.rows - 7 * sc;
    var parts = [];
    var cx = pad;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (ch === ' ') { cx += 3 * sc + rem; continue; }
      var g = GLYPHS[ch];
      for (var gy = 0; gy < 7; gy++) {
        for (var gx = 0; gx < 5; gx++) {
          if (g[gy][gx] !== '1') continue;
          for (var sy = 0; sy < sc; sy++) {
            for (var sx = 0; sx < sc; sx++) {
              var hx = cx + gx * sc + sx;
              var hy = y0 + gy * sc + sy;
              var v = (gy * sc + sy) / (7 * sc);
              var c = v < 0.18 ? (v * 5.5 > bayer(hx, hy) ? BRAND : SKY) : v * 1.05 > bayer(hx, hy) + 0.35 ? BLUE : BRAND;
              parts.push({ hx: hx, hy: hy, x: hx, y: hy, vx: 0, vy: 0, c: c });
            }
          }
        }
      }
      cx += 6 * sc + extra;
    }
    this.parts = parts;
    // Underscore: flush with the right edge of the content width, on the bottom row of the glyphs.
    this.cursor = { x: s.cols - pad - cursorW, y: y0 + 6 * sc, w: cursorW, h: sc };
    this.mouse = null;
  },
  pointer: function (x, y) { this.mouse = x == null ? null : { x: x, y: y }; },
  frame: function (s, t) {
    s.clear();
    var m = this.mouse;
    var R = this.scale * 5;
    var R2 = R * R;
    for (var i = 0; i < this.parts.length; i++) {
      var p = this.parts[i];
      if (m) {
        var dx = p.x - m.x;
        var dy = p.y - m.y;
        var d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) {
          var f = (1 - d2 / R2) * 2.2 / Math.sqrt(d2);
          p.vx += dx * f;
          p.vy += dy * f;
        }
      }
      p.vx = (p.vx + (p.hx - p.x) * 0.07) * 0.84;
      p.vy = (p.vy + (p.hy - p.y) * 0.07) * 0.84;
      p.x += p.vx;
      p.y += p.vy;
      s.set(Math.round(p.x), Math.round(p.y), p.c);
    }
    if (Math.floor(t * 2) % 2 === 0) {
      s.rect(this.cursor.x, this.cursor.y, this.cursor.w, this.cursor.h, isDark() ? WHITE : [17, 17, 17]);
    }
  },
};

// =====================================================================
// 4 · Dot sea — the page's dot grid becomes a moving sea under a red sun
// =====================================================================
var dotsea = {
  title: 'Dot sea',
  desc: 'The page’s dot-grid texture becomes a rolling sea in perspective, under a striped red visor-sun.',
  ratio: 0.34,
  setup: function () {},
  frame: function (s, t) {
    s.clear();
    var cols = s.cols;
    var rows = s.rows;
    var hz = Math.round(rows * 0.36);
    // Striped sun, sitting on the horizon.
    var sr = Math.round(rows * 0.26);
    var scx = Math.round(cols * 0.5);
    // The sun sits right of the two-thirds line (72% across); the sea keeps its centred vanishing point.
    var sunX = Math.round(cols * 0.72);
    for (var y = hz - sr; y < hz; y++) {
      var dy = hz - y;
      var gapBand = (sr - dy) / sr;
      var stripe = ((y + Math.floor(t * 4)) % 5) < Math.floor(gapBand * 3.2);
      if (stripe && gapBand > 0.35) continue;
      var half = Math.floor(Math.sqrt(sr * sr - dy * dy));
      for (var x = sunX - half; x <= sunX + half; x++) {
        // Solid red; the top rim is dithered darker so the curve reads smooth.
        s.set(x, y, dy > sr - 2 && bayer(x, y) < 0.5 ? RED_D : RED);
      }
    }
    // Perspective dot field, far to near, travelling toward the viewer.
    var Z0 = 1.6;
    var STEP = 0.25;
    var Fx = cols * 0.35;
    var camH = 1;
    var K = ((rows - hz) * Z0) / camH;
    var dark = isDark();
    var drift = (t * 0.6) % STEP;
    for (var j = 44; j >= 0; j--) {
      var z = Z0 + j * STEP - drift;
      if (z < Z0 * 0.92) continue;
      var wz = z + t * 0.6;
      var nz = Z0 / z;
      for (var i = -72; i <= 72; i++) {
        var wx = i * STEP;
        var h = Math.sin(wx * 0.6 + t * 1.2) * 0.18 + Math.sin(wz * 0.7 - t * 1.5) * 0.14;
        var sx = Math.round(scx + (wx / z) * Fx);
        var sy = Math.round(hz + ((camH - h) / z) * K);
        if (sx < 0 || sx >= cols || sy <= hz || sy >= rows) continue;
        if (nz < 0.22 && bayer(sx, sy) > nz * 4.5) continue;
        var crest = h > 0.2;
        var c = nz > 0.7 ? (crest ? (dark ? ICE : SKY) : dark ? SKY : BRAND)
          : nz > 0.4 ? (crest ? SKY : BRAND)
          : nz > 0.22 ? BLUE : DEEP;
        var size = nz > 0.6 ? 2 : 1;
        s.rect(sx, sy, size, size, c);
      }
    }
  },
};

// =====================================================================
// 5 · Night shift — Bangalore skyline, lit windows, traffic
// =====================================================================
var skyline = {
  title: 'Night shift',
  desc: 'A pixel Bangalore skyline (the hero’s clock is in IST), with windows flicking on and off and traffic on the street.',
  ratio: 0.32,
  setup: function (s) {
    var cols = s.cols;
    var rows = s.rows;
    var ground = rows - 6;
    function layer(seed, minH, maxH, minW, maxW) {
      var out = [];
      var x = -2;
      var n = 0;
      while (x < cols) {
        var w = minW + Math.floor(hash(n, seed) * (maxW - minW));
        var tall = hash(n, seed, 3) < 0.14;
        var h = Math.round(rows * (minH + hash(n, seed, 1) * (maxH - minH)) * (tall ? 1.35 : 1));
        out.push({
          x: x,
          w: w,
          top: Math.max(2, ground - h),
          crown: hash(n, seed, 5) < 0.3,
          antenna: tall || hash(n, seed, 7) < 0.12,
          gap: hash(n, seed, 9) < 0.25 ? 1 : 0,
        });
        x += w + (hash(n, seed, 9) < 0.25 ? 1 : 0);
        n++;
      }
      return out;
    }
    this.ground = ground;
    this.back = layer(11, 0.3, 0.62, 5, 12);
    this.front = layer(23, 0.16, 0.48, 6, 15);
    this.cars = [];
    for (var c = 0; c < Math.max(4, Math.round(cols / 40)); c++) {
      this.cars.push({ x: hash(c, 61) * cols, v: 6 + hash(c, 62) * 10, dir: c % 2 ? 1 : -1 });
    }
  },
  frame: function (s, t) {
    s.clear();
    var dark = isDark();
    var cols = s.cols;
    var rows = s.rows;
    var ground = this.ground;
    var backC = dark ? [10, 18, 64] : [165, 185, 255];
    var frontC = dark ? [14, 28, 104] : BRAND;
    var unlit = dark ? [20, 38, 128] : [44, 104, 250];
    var x;
    var y;
    // Sky: stars + moon at night.
    if (dark) {
      for (var st = 0; st < cols * 0.25; st++) {
        var sx = Math.floor(hash(st, 81) * cols);
        var sy = Math.floor(hash(st, 82) * ground * 0.6);
        if (hash(st, 83, Math.floor(t * 2 + st)) < 0.85) s.set(sx, sy, hash(st, 84) < 0.2 ? ICE : [70, 90, 170]);
      }
      var mx = Math.round(cols * 0.8);
      var my = Math.round(rows * 0.2);
      var mr = Math.max(3, Math.round(rows * 0.07));
      for (y = -mr; y <= mr; y++) {
        for (x = -mr; x <= mr; x++) {
          if (x * x + y * y > mr * mr) continue;
          var cut = (x + mr * 0.55) * (x + mr * 0.55) + (y - mr * 0.2) * (y - mr * 0.2) < mr * mr * 0.85;
          if (!cut) s.set(mx + x, my + y, ICE);
        }
      }
    }
    function draw(b, body, windows) {
      for (x = b.x; x < b.x + b.w; x++) {
        var crownCut = b.crown && (x - b.x < 2 || b.x + b.w - x <= 2);
        for (y = b.top + (crownCut ? 3 : 0); y < ground; y++) s.set(x, y, body);
      }
      if (b.antenna) {
        var ax = b.x + (b.w >> 1);
        for (y = b.top - 5; y < b.top; y++) s.set(ax, y, body);
        if (Math.floor(t * 1.3 + b.x) % 2 === 0) s.set(ax, b.top - 6, RED);
      }
      if (!windows) return;
      for (x = b.x + 1; x < b.x + b.w - 1; x += 2) {
        for (y = b.top + (b.crown ? 5 : 2); y < ground - 2; y += 2) {
          var h = hash(x, y);
          var lit = h < 0.36;
          if (hash(x, y, Math.floor(t / 2.5 + h * 9)) < 0.06) lit = !lit;
          var c = !lit ? unlit : h < 0.02 ? RED : h < 0.12 ? WHITE : dark ? SKY : ICE;
          s.set(x, y, c);
        }
      }
    }
    this.back.forEach(function (b) { draw(b, backC, false); });
    this.front.forEach(function (b) { draw(b, frontC, true); });
    // Street: kerb, road, dashed lane, cars.
    for (x = 0; x < cols; x++) {
      s.set(x, ground, dark ? SKY : BLUE);
      for (y = ground + 1; y < rows; y++) s.set(x, y, dark ? [8, 12, 40] : DEEP);
      if (((x + Math.floor(t * 6)) % 8) < 4) s.set(x, ground + 3, dark ? [60, 70, 120] : SKY);
    }
    for (var i = 0; i < this.cars.length; i++) {
      var car = this.cars[i];
      var cx = ((car.x + car.dir * car.v * t) % (cols + 10) + cols + 10) % (cols + 10) - 5;
      var cy = car.dir > 0 ? ground + 4 : ground + 2;
      cx = Math.round(cx);
      for (var k = 0; k < 4; k++) s.set(cx + k, cy, dark ? [40, 60, 150] : SKY);
      s.set(car.dir > 0 ? cx + 4 : cx - 1, cy, WHITE);
      s.set(car.dir > 0 ? cx - 1 : cx + 4, cy, RED);
    }
  },
};

var VARIANTS = [horizon, statue, wordmark, dotsea, skyline];

export { VARIANTS, dotsea };

/**
 * Run a scene in a full-bleed container. opts.fitHeight() may return a CSS
 * pixel height to fill; otherwise the scene uses its own ratio.
 */
export function runScene(v, scene, canvas, reduce, opts) {
  var ctx = canvas.getContext('2d');
  var surf = null;
  var img = null;
  var visible = false;
  var raf = 0;
  var start = performance.now();
  var last = 0;

  function bleed() {
    scene.style.marginLeft = '0px';
    var view = document.documentElement.clientWidth;
    scene.style.marginLeft = -scene.getBoundingClientRect().left + 'px';
    scene.style.width = view + 'px';
    return view;
  }

  function layout() {
    var contain = !!(opts && opts.contain);
    var w = contain ? scene.getBoundingClientRect().width : bleed();
    var padPx = contain && opts.pad ? Math.max(0, opts.pad()) : 0;
    var cell = Math.max(4, Math.round((w - 2 * padPx) / (contain ? 270 : 300)));
    var cols = Math.max(60, Math.round(w / cell));
    v.padCols = padPx ? Math.round(padPx / (w / cols)) : 0;
    var fit = opts && opts.fitHeight ? opts.fitHeight() : 0;
    var rows = fit ? Math.max(24, Math.round(fit / (w / cols))) : v.rowsFor ? v.rowsFor(cols) : Math.round(cols * v.ratio);
    surf = new Surface(cols, rows);
    canvas.width = cols;
    canvas.height = rows;
    scene.style.aspectRatio = cols + ' / ' + rows;
    v.setup(surf, img);
    draw(performance.now());
  }

  function draw(now) {
    if (!surf) return;
    v.frame(surf, (now - start) / 1000);
    ctx.putImageData(surf.img, 0, 0);
  }

  function loop(now) {
    raf = 0;
    if (!visible || reduce) return;
    if (now - last > 40) { last = now; draw(now); }
    raf = requestAnimationFrame(loop);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }, { rootMargin: '100px' }).observe(scene);
  } else {
    visible = true;
  }

  if (v.interactive) {
    var target = scene.parentNode;
    target.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      if (e.clientY < r.top - 40) { v.pointer(null); return; }
      v.pointer((e.clientX - r.left) / r.width * canvas.width, (e.clientY - r.top) / r.height * canvas.height);
    });
    target.addEventListener('pointerleave', function () { v.pointer(null); });
  }

  var t;
  window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(layout, 120); });
  new MutationObserver(function () { if (surf) { v.setup(surf, img); draw(performance.now()); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (v.needsImage) {
    var im = new Image();
    im.decoding = 'async';
    im.onload = function () { img = im; layout(); };
    im.src = v.needsImage;
  }
  layout();
}

