/**
 * Motion marquee: auto-scrolling row of rounded video tiles.
 * Clones the tile set once for a seamless loop, and only plays videos
 * while the marquee is on screen. Respects prefers-reduced-motion.
 */
function initMarquee(root) {
  var track = root.querySelector('[data-marquee-track]');
  if (!track) return;

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!reduce) {
    Array.prototype.slice.call(track.children).forEach(function (tile) {
      var clone = tile.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  } else {
    root.classList.add('is-static');
  }

  var videos = track.querySelectorAll('video');
  function setPlaying(on) {
    Array.prototype.forEach.call(videos, function (v) {
      if (on && !reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
    root.classList.toggle('is-running', on && !reduce);
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { setPlaying(es[0].isIntersecting); }, { threshold: 0.05 }).observe(root);
  } else {
    setPlaying(true);
  }
}

Array.prototype.forEach.call(document.querySelectorAll('[data-marquee]'), initMarquee);
