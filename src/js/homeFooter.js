/**
 * Staging homepage footer: the "Say hello" pixel wordmark replaces the park
 * scene. Same content as the About page footer ("Currently in" label,
 * "Bengaluru, shipping at midnight", the three buttons, no copyright line).
 * Desktop only: at phone width (<=480px) the original footer is untouched
 * (see home-footer.css).
 */
import '../styles/home-footer.css';
import { VARIANTS, runScene } from './pixelScenes.js';

var SAY_HELLO = VARIANTS[2];

function mount(footer) {
  if (footer.querySelector('.cta-scene--hello')) return;

  var num = footer.querySelector('.cta-num');
  if (num) {
    num.innerHTML =
      '<span class="hf-m">' + num.textContent.trim() + '</span>' +
      '<span class="hf-d">Currently in</span>';
  }

  var title = footer.querySelector('.cta-title');
  if (title) {
    title.innerHTML =
      '<span class="hf-d">Bengaluru, shipping at midnight</span>' +
      '<span class="hf-m">Contact me</span>';
  }

  var scene = document.createElement('div');
  scene.className = 'cta-scene cta-scene--hello';
  var canvas = document.createElement('canvas');
  canvas.className = 'cta-scene-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  scene.appendChild(canvas);
  footer.appendChild(scene);

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The scene spans the full page width; the word is inset to the text column
  // (the title's left edge) and the side padding keeps scattered pixels visible.
  runScene(SAY_HELLO, scene, canvas, reduce, {
    contain: true,
    pad: function () {
      var t = footer.querySelector('.cta-title');
      return t ? t.getBoundingClientRect().left - scene.getBoundingClientRect().left : 0;
    },
  });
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
