/**
 * About "A few detours before design…" — desktop layout: a staircase.
 * Four steps rise left to right, from calligraphy up to code.
 *
 * The original plain list stays in the HTML for phones (<=480px) and is hidden
 * by CSS above that. Remove this file's <script> tag in about/index.html to
 * show the plain list on desktop too.
 */
import '../styles/about-detours.css';

var LABELS = ['Calligraphy', 'Allapalli', 'Architecture', 'Code'];

function readSteps(root) {
  return Array.prototype.map.call(root.querySelectorAll('.ab-steps .ab-step'), function (li, i) {
    return {
      n: li.querySelector('.ab-step-num').textContent.trim(),
      label: LABELS[i] || '',
      text: li.querySelector('p:not(.ab-step-num)').textContent.trim(),
    };
  });
}

function el(tag, cls, html) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}

function buildStairs(steps) {
  var root = el('div', 'ad-stairs');
  steps.forEach(function (s, i) {
    var c = el('div', 'ad-step ad-step--' + (i + 1));
    var text = el('div', 'ad-step-text');
    text.innerHTML = '<p class="ad-col-n"></p><h3 class="ad-col-t"></h3><p class="ad-col-p"></p>';
    text.querySelector('.ad-col-n').textContent = s.n;
    text.querySelector('.ad-col-t').textContent = s.label;
    text.querySelector('.ad-col-p').textContent = s.text;
    var block = el('div', 'ad-step-block');
    block.appendChild(el('i', 'ad-step-dot'));
    c.appendChild(text);
    c.appendChild(block);
    root.appendChild(c);
  });
  return root;
}

function mount() {
  var list = document.querySelector('.ab-steps');
  if (!list || document.querySelector('.ad-live')) return;
  var legacy = list.closest('.ab-section');
  var steps = readSteps(legacy);
  if (!steps.length) return;
  var titleEl = legacy.querySelector('.ab-pull');

  legacy.classList.add('ad-legacy');

  var live = el('section', 'ab-section ad-live');
  var title = el('p', 'ab-pull');
  title.textContent = titleEl ? titleEl.textContent : 'A few detours before design…';
  live.appendChild(title);
  live.appendChild(buildStairs(steps));
  legacy.insertAdjacentElement('afterend', live);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
