/**
 * Footer bitmap explorations — five pixel scenes stacked under the live footer
 * so they can be compared on the real page. Each scene is drawn on a tiny
 * canvas (one canvas pixel = one "cell") and scaled up with pixelated
 * rendering, in the portfolio's language: electric-blue pixel dither, the
 * statue's red visor, black/white dot grids.
 *
 * Remove the <script> tag for this file in index.html to drop the explorations.
 */
import '../styles/footer-variants.css';
import { VARIANTS, runScene } from './pixelScenes.js';

// ---------- Mounting ----------
function mount(footer) {
  var anchor = footer;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  VARIANTS.forEach(function (v, idx) {
    var sec = document.createElement('section');
    sec.className = 'site-cta site-cta--pixel site-cta--dither fv';
    sec.setAttribute('data-fv', String(idx + 1));
    var inner = footer.querySelector('.cta-inner');
    if (inner) {
      var copy = inner.cloneNode(true);
      var num = copy.querySelector('.cta-num');
      if (num) num.textContent = 'Footer option ' + (idx + 1) + ' · ' + v.title;
      var note = document.createElement('p');
      note.className = 'fv-desc';
      note.textContent = v.desc;
      var title = copy.querySelector('.cta-title');
      if (title) title.insertAdjacentElement('afterend', note);
      sec.appendChild(copy);
    }
    var scene = document.createElement('div');
    scene.className = 'fv-scene';
    var canvas = document.createElement('canvas');
    canvas.className = 'fv-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    scene.appendChild(canvas);
    sec.appendChild(scene);
    anchor.insertAdjacentElement('afterend', sec);
    anchor = sec;
    runScene(v, scene, canvas, reduce);
  });
}

function boot(tries) {
  if (window.matchMedia && matchMedia("(max-width: 480px)").matches) return;
  var footer = document.querySelector('[data-site-footer]');
  if (!footer) {
    if ((tries || 0) < 60) setTimeout(function () { boot((tries || 0) + 1); }, 50);
    return;
  }
  if (document.querySelector('.fv')) return;
  mount(footer);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(0); });
else boot(0);
