/**
 * Forms reel: a tall form screenshot that plays on its own inside a flat app window,
 * easing in and out between the form's five groups, then looping.
 *
 * <figure class="td-figure td-frame td-frame--reel" data-reel>
 *   <img src="…forms-scroll.webp" alt="…" width="2000" height="2600">
 * </figure>
 *
 * Plays only while on screen. With "reduce motion" the window just scrolls normally.
 */
var NATIVE_W = 2000;           // width of the WebP the boxes below are measured in

// Each group's top and bottom in the 2000px-wide screenshot.
var GROUPS = [
  { y0: 190, y1: 595 },
  { y0: 619, y1: 1357 },
  { y0: 1387, y1: 1851 },
  { y0: 1881, y1: 2190 },
  { y0: 2220, y1: 2447 },
];

var MOVE = 1500;   // ms between two groups
var HOLD = 2300;   // ms resting on a group
var BACK = 2200;   // ms for the long glide from the last group back to the first

var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; } // ease in-out cubic
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function lerp(a, b, t) { return a + (b - a) * t; }

function mount(fig) {
  var img = fig.querySelector('img');
  if (!img) return;

  var win = document.createElement('div');
  win.className = 'td-reel-window';
  var stage = document.createElement('div');
  stage.className = 'td-reel-stage';
  img.parentNode.insertBefore(win, img);
  stage.appendChild(img);
  win.appendChild(stage);
  img.classList.add('td-reel-img');

  var H = 0;
  var imgH = 0;
  var poses = [];

  function geometry() {
    var Wd = win.clientWidth;
    H = win.clientHeight;
    imgH = img.offsetHeight;
    if (!Wd || !H || !imgH) return false;
    var s = Wd / NATIVE_W;
    poses = GROUPS.map(function (g) { return ((g.y0 + g.y1) / 2) * s - H / 2; });
    return true;
  }

  function place(y) {
    stage.style.transform = 'translate3d(0,' + (-clamp(y, 0, imgH - H)) + 'px,0)';
  }

  var idx = 0;
  var phase = 'hold';
  var from = 0;
  var to = 0;
  var dur = HOLD;
  var t0 = 0;
  var running = false;
  var raf = 0;
  var visible = false;

  function frame(now) {
    if (!running) return;
    var elapsed = now - t0;
    if (phase === 'hold') {
      place(poses[idx]);
      if (elapsed >= HOLD) {
        from = idx;
        to = (idx + 1) % GROUPS.length;
        dur = to === 0 ? BACK : MOVE;
        phase = 'move';
        t0 = now;
      }
    } else {
      var p = clamp(elapsed / dur, 0, 1);
      place(lerp(poses[from], poses[to], ease(p)));
      if (p >= 1) {
        idx = to;
        phase = 'hold';
        t0 = now;
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduce || !geometry()) return;
    running = true;
    t0 = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  if (reduce) {
    win.style.overflowY = 'auto';
    stage.style.position = 'static';
    return;
  }

  function ready() {
    if (!geometry()) return;
    place(poses[idx]);
    if (visible) start();
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      if (visible) start();
      else stop();
    }, { threshold: 0.2 }).observe(fig);
  } else {
    visible = true;
  }

  if (img.complete) ready();
  else img.addEventListener('load', ready);
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () {
      if (geometry()) place(poses[phase === 'move' ? to : idx]);
    }).observe(win);
  }
}

Array.prototype.forEach.call(document.querySelectorAll('[data-reel]'), mount);
