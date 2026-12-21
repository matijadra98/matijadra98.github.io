// Monando mockup: quiet motion. Everything stays visible without JavaScript or with reduced motion.
(function () {
  var d = document, root = d.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var top = d.querySelector('.top');
  var deco = d.querySelector('.hero .deco');
  function onScroll() {
    var y = window.scrollY;
    if (top) top.classList.toggle('scrolled', y > 8);
    if (deco && !calm && y < 1200) deco.style.transform = 'translateY(' + (y * 0.12).toFixed(1) + 'px)';
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (calm || !('IntersectionObserver' in window)) return;
  root.classList.add('js');

  // reveal on scroll, siblings follow one another
  var sel = 'main h2, main .lead, .card, .plan, .steps > div, .long > div, .rules li, .list li, .screen, .band, .tw, details, .strip span, .phero h1, form';
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  d.querySelectorAll(sel).forEach(function (el) {
    if (el.closest('.hero') || el.closest('.report')) return;
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.classList.add('rv'); el.style.transitionDelay = Math.min(i, 5) * 70 + 'ms'; io.observe(el);
  });

  // hero: figures count up once
  d.querySelectorAll('.report .kp b').forEach(function (b, k) {
    var end = parseInt(b.textContent.replace(/[^0-9]/g, ''), 10), t0 = null, dur = 1100;
    function step() {
      if (!t0) t0 = Date.now();
      var p = Math.min((Date.now() - t0) / dur, 1), v = Math.round(end * (1 - Math.pow(1 - p, 3)));
      b.textContent = '£' + v.toLocaleString('en-GB');
      if (p < 1) setTimeout(step, 16);
    }
    b.textContent = '£0';
    var start = function () { setTimeout(step, 450 + k * 90); };
    if (root.classList.contains('wait')) window.addEventListener('monando-go', start); else start();
    setTimeout(function () { if (b.textContent === '£0') b.textContent = '£' + end.toLocaleString('en-GB'); }, 9000);
  });
})();
