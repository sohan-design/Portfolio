/**
 * End of a case study: "More case studies" (the other two) and the site footer.
 * Opt in with <body data-study-end data-study="trainer|admin-redesign|whitelabel">.
 * The site footer is body-level, which the case-study overlay covers, so it is
 * moved into the scrolling panel after the article.
 */
var STUDIES = [
  {
    key: 'trainer',
    url: '/work/b2b-trainer-dashboard',
    img: '/assets/homepage-v2/card-trainer.webp',
    alt: 'Edmingle trainer marketing collage: brand, offices and flexible pricing plans',
    meta: 'B2B SaaS · Branding',
    title: 'Rebranding Journey: From legacy LMS to a brand people <strong>trust, find and stay with</strong>',
  },
  {
    key: 'admin-redesign',
    url: '/work/admin-redesign',
    img: '/assets/homepage-v2/card-admin-redesign.webp',
    alt: 'The Edmingle admin dashboard overview: enrollments, revenue and bounce rate on a dark blue gradient',
    meta: 'Enterprise SaaS · Admin',
    title: 'Redesigning an enterprise SaaS admin to open <strong>new revenue streams</strong>',
  },
  {
    key: 'whitelabel',
    url: '/work/white-label-evolution',
    img: '/assets/homepage-v2/card-white-label.webp',
    alt: 'White-label learner dashboard with continue learning, courses and today’s classes',
    meta: 'B2B SaaS · White-Label LMS',
    title: 'A white-label learner dashboard that unlocked <strong>40% more sales</strong>',
  },
];

function mountMore() {
  var current = document.body.getAttribute('data-study');
  var article = document.querySelector('.cs-content');
  if (!article || article.querySelector('.td-more')) return;

  var cards = STUDIES.filter(function (s) { return s.key !== current; }).map(function (s) {
    return (
      '<a class="td-more-card" href="' + s.url + '">' +
        '<span class="td-more-media"><img src="' + s.img + '" alt="' + s.alt + '" loading="lazy" width="1024" height="640" /></span>' +
        '<span class="td-more-meta">' + s.meta + '</span>' +
        '<span class="td-more-title">' + s.title + '</span>' +
      '</a>'
    );
  }).join('');

  var section = document.createElement('section');
  section.className = 'td-section td-block td-more';
  section.innerHTML = '<h2 class="td-h">More case studies</h2><div class="td-more-grid">' + cards + '</div>';
  article.appendChild(section);
}

function moveFooter(tries) {
  var footer = document.querySelector('[data-site-footer]');
  var panel = document.querySelector('.cs-panel');
  if (!footer || !panel) {
    if ((tries || 0) < 60) setTimeout(function () { moveFooter((tries || 0) + 1); }, 50);
    return;
  }
  panel.appendChild(footer);
  // The pixel "Say hello" scene mounts on the footer once it sits in the panel.
  import('./homeFooter.js');
}

function boot() {
  mountMore();
  moveFooter(0);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
