/**
 * Homepage hero: the dot-sea pixel scene, between the intro copy and the next
 * section. Its height is fitted so the first screen ends exactly at the bottom
 * edge of the viewport. Desktop only (phones keep their original layout).
 */
import { dotsea, runScene } from './pixelScenes.js';

function fitHeight(scene) {
  return function () {
    var top = scene.getBoundingClientRect().top + window.scrollY;
    return Math.max(180, window.innerHeight - top);
  };
}

function boot() {
  if (window.matchMedia && matchMedia('(max-width: 480px)').matches) return;
  var scene = document.querySelector('[data-hero-dotsea]');
  if (!scene || scene.dataset.ready) return;
  scene.dataset.ready = '1';
  var canvas = scene.querySelector('canvas');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  runScene(dotsea, scene, canvas, reduce, { fitHeight: fitHeight(scene) });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
