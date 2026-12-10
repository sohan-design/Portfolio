/**
 * Image cycle: a figure whose images take turns, one at a time, with a quick fade.
 * <figure class="td-figure td-cycle" data-cycle data-interval="900"> <img> <img> … </figure>
 * Plays only while on screen; with "reduce motion" it shows the first image.
 */
var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

function mount(fig) {
  var imgs = Array.prototype.slice.call(fig.querySelectorAll('img'));
  if (imgs.length < 2) return;
  var every = parseInt(fig.getAttribute('data-interval'), 10) || 900;
  var i = 0;
  var timer = 0;
  imgs[0].classList.add('is-on');
  if (reduce) return;

  function tick() {
    // The next image fades in on top while the current one stays solid underneath, so the frame never dips.
    imgs.forEach(function (im) { im.classList.remove('is-prev'); });
    imgs[i].classList.remove('is-on');
    imgs[i].classList.add('is-prev');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('is-on');
  }
  function start() { if (!timer) timer = setInterval(tick, every); }
  function stop() { clearInterval(timer); timer = 0; }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); else stop(); }, { threshold: 0.25 }).observe(fig);
  } else start();
}

Array.prototype.forEach.call(document.querySelectorAll('[data-cycle]'), mount);
