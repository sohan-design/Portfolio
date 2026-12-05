/**
 * About gallery — "contact prints": tilted polaroids drifting past, numbered.
 * Hover pauses the strip, straightens + lifts a print, and plays it if it is
 * a video. Desktop only; the phone layout keeps the original strip.
 */
import '../styles/about-prints.css';

var BASE = '/assets/about/gallery/';

// Real shapes: videos are 9:16, photos are cropped square inside the print.
var MEDIA = [
  { t: 'v', f: 'video-1' },
  { t: 'p', f: 'slide-04' },
  { t: 'p', f: 'slide-06' },
  { t: 'v', f: 'video-2' },
  { t: 'p', f: 'slide-05' },
  { t: 'p', f: 'slide-07' },
  { t: 'v', f: 'video-3' },
  { t: 'p', f: 'slide-08' },
];

var ROT = [-3, 2, -1.5, 3, -2.5, 1.5, -1, 2.5];

var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function pad(n) { return (n < 10 ? '0' : '') + n; }

// "Hover me" pill on video prints (hides while hovered / playing).
function addHint(media) {
  var h = document.createElement('span');
  h.className = 'ap-hint';
  h.setAttribute('aria-hidden', 'true');
  h.innerHTML = '▶ hover me<span class="ap-caret"></span>';
  media.appendChild(h);
}

function print(m, i) {
  var fig = document.createElement('figure');
  fig.className = 'ap-print' + (m.t === 'v' ? ' ap-print--video' : '');
  fig.style.setProperty('--rot', ROT[i % ROT.length] + 'deg');

  var media = document.createElement('div');
  media.className = 'ap-media';

  if (m.t === 'v') {
    var v = document.createElement('video');
    v.src = BASE + m.f + '.mp4';
    v.poster = BASE + m.f + '.jpg';
    v.setAttribute('muted', '');
    v.muted = true;
    v.loop = true;
    v.setAttribute('playsinline', '');
    v.preload = 'auto';
    v.setAttribute('aria-label', 'Gallery video ' + (i + 1));
    media.appendChild(v);
    addHint(media);
  } else {
    var img = document.createElement('img');
    img.src = BASE + m.f + '.webp';
    img.alt = 'Gallery photo ' + (i + 1);
    img.loading = 'lazy';
    img.decoding = 'async';
    media.appendChild(img);
  }
  fig.appendChild(media);

  var cap = document.createElement('span');
  cap.className = 'ap-cap';
  cap.textContent = 'No. ' + pad(i + 1);
  fig.appendChild(cap);
  return fig;
}

function mount() {
  var host = document.querySelector('.ab-hero-media');
  if (!host || host.querySelector('.ap-bleed')) return;

  var bleed = document.createElement('div');
  bleed.className = 'ap-bleed';
  var lane = document.createElement('div');
  lane.className = 'ap-lane';
  var track = document.createElement('div');
  track.className = 'ap-track';

  var set = MEDIA.map(print);
  set.forEach(function (p) { track.appendChild(p); });
  if (!reduce) {
    set.forEach(function (p) {
      var c = p.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
  } else {
    lane.classList.add('is-static');
  }
  lane.appendChild(track);
  bleed.appendChild(lane);
  host.insertBefore(bleed, host.firstChild);

  // Scrolling is driven here (not by a CSS animation) so it can ease: the strip
  // eases to a stop when the pointer enters a print and eases back up on leave.
  var SPEED = 60;      // px per second at full speed
  var EASE_MS = 650;   // length of each ease in / out
  var offset = 0;
  var period = 0;
  var vel = 0;
  var from = 0;
  var to = SPEED;
  var t0 = 0;
  var last = 0;
  var running = false;
  var visible = true;

  function easeInOut(p) {
    return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  }
  function measure() {
    var kids = track.children;
    var n = MEDIA.length;
    if (kids.length >= n * 2) period = kids[n].offsetLeft - kids[0].offsetLeft;
  }
  function setSpeed(k) {
    var target = SPEED * k;
    if (target === to) return;
    from = vel;
    to = target;
    t0 = performance.now();
  }
  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    var p = Math.min(1, (now - t0) / EASE_MS);
    vel = from + (to - from) * easeInOut(p);
    if (period > 0) {
      offset = (offset + vel * dt) % period;
      track.style.transform = 'translate3d(' + -offset + 'px,0,0)';
    }
    requestAnimationFrame(frame);
  }
  function start() {
    if (running || reduce || !visible) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  if (!reduce) {
    measure();
    window.addEventListener('resize', measure);
    // Ease in from a standstill on load.
    vel = 0; from = 0; to = SPEED; t0 = performance.now();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[0].isIntersecting;
        if (visible) start(); else running = false;
      }, { threshold: 0 }).observe(bleed);
    }
    start();
  }

  // Videos play only while their own print is hovered; the strip stops there too.
  var cur = null;
  function stop() {
    if (cur) { cur.pause(); cur = null; }
  }
  track.addEventListener('mouseover', function (e) {
    var p = e.target.closest ? e.target.closest('.ap-print') : null;
    setSpeed(p ? 0 : 1);
    var v = p ? p.querySelector('video') : null;
    if (v === cur) return;
    stop();
    if (!v || reduce) return;
    cur = v;
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () {});
  });
  track.addEventListener('mouseleave', function () {
    setSpeed(1);
    stop();
  });

  // Warm each video once so the first hover doesn't pay for decoder start-up.
  if (!reduce) {
    Array.prototype.forEach.call(track.querySelectorAll('video'), function (v) {
      var go = function () {
        var pr = v.play();
        if (pr && pr.then) {
          pr.then(function () {
            if (v !== cur) { v.pause(); v.currentTime = 0; }
          }).catch(function () {});
        }
      };
      if (v.readyState >= 2) go();
      else v.addEventListener('loadeddata', go, { once: true });
    });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
