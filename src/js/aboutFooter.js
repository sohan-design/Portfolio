/**
 * About page footer: the "Night shift" pixel skyline replaces the park scene,
 * and the small label reads "Currently in" and the title "Bengaluru, shipping at midnight". About page only, and desktop
 * only: at phone width (<=480px) the original park footer and "Contact me"
 * stay exactly as they were (see about-footer.css).
 */
import './../styles/about-footer.css';
import { VARIANTS, runScene } from './pixelScenes.js';

var NIGHT_SHIFT = VARIANTS[4];

function mount(footer) {
  if (footer.querySelector('.cta-scene--night')) return;

  var num = footer.querySelector('.cta-num');
  if (num) {
    num.innerHTML =
      '<span class="ab-ft-m">' + num.textContent.trim() + '</span>' +
      '<span class="ab-ft-d">Currently in</span>';
  }

  var title = footer.querySelector('.cta-title');
  if (title) {
    title.innerHTML =
      '<span class="ab-ft-d">Bengaluru, shipping at midnight</span>' +
      '<span class="ab-ft-m">Contact me</span>';
  }

  var scene = document.createElement('div');
  scene.className = 'cta-scene cta-scene--night';
  var canvas = document.createElement('canvas');
  canvas.className = 'cta-scene-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  scene.appendChild(canvas);
  footer.appendChild(scene);

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  runScene(NIGHT_SHIFT, scene, canvas, reduce);
}

function boot(tries) {
  var footer = document.querySelector('[data-site-footer]');
  if (!footer) {
    if ((tries || 0) < 60) setTimeout(function () { boot((tries || 0) + 1); }, 50);
    return;
  }
  mount(footer);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(0); });
else boot(0);
