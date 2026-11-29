(function () {
  // ---- navigation ----
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  var mega = document.querySelector('.has-mega');
  var megaBtn = document.querySelector('.mega-btn');

  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });
  megaBtn.addEventListener('click', function () {
    var open = mega.classList.toggle('open');
    megaBtn.setAttribute('aria-expanded', open);
  });
  document.addEventListener('click', function (e) {
    if (!mega.contains(e.target)) { mega.classList.remove('open'); megaBtn.setAttribute('aria-expanded', false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      mega.classList.remove('open'); megaBtn.setAttribute('aria-expanded', false);
      nav.classList.remove('open'); burger.setAttribute('aria-expanded', false);
    }
  });
  nav.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); });
  });

  // ---- motion (GSAP) ----
  var still = location.hash === '#noanim' || /[?&]static/.test(location.search) ||
              window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  var mm = gsap.matchMedia();

  // Hero entrance: the logo hexagon draws itself around the range, the title rises line by line.
  var heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  gsap.set('.hex-hero .hx', { strokeDasharray: 1, strokeDashoffset: 1 });
  if (window.SplitText) {
    var split = new SplitText('.hero-title', { type: 'lines', mask: 'lines', linesClass: 'ln' });
    heroTl.from(split.lines, { yPercent: 105, duration: .9, stagger: .09 }, .1);
  } else {
    heroTl.from('.hero-title', { y: 24, opacity: 0, duration: .8 }, .1);
  }
  heroTl
    .from('.hero-lead, .hero-actions', { y: 18, opacity: 0, duration: .7, stagger: .08 }, .35)
    .from('.hero-figure img', { opacity: 0, scale: .965, duration: 1.1 }, .2)
    .to('.hex-hero .hx', { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, .35);

  // Timeline: the line draws with the scroll, each year appears as the line reaches it.
  gsap.fromTo('.timeline', { '--tl': 0 }, {
    '--tl': 1, ease: 'none',
    scrollTrigger: { trigger: '.timeline', start: 'top 92%', end: 'bottom 62%', scrub: .6 }
  });
  gsap.utils.toArray('.timeline li').forEach(function (li) {
    gsap.from(li, { opacity: 0, y: 14, duration: .6, ease: 'power2.out',
      scrollTrigger: { trigger: li, start: 'top 88%', once: true } });
  });

  // Signature moment: each product enters through the hexagon as you scroll.
  mm.add('(min-width: 961px)', function () {
    gsap.utils.toArray('.prod').forEach(function (row) {
      var path = row.querySelector('.hx');
      var img = row.querySelector('.prod-media img');
      var copy = row.querySelector('.prod-copy');
      gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 85%', end: 'center 55%', scrub: .7 } })
        .to(path, { strokeDashoffset: 0, ease: 'none' }, 0)
        .from(img, { yPercent: 18, scale: .86, opacity: 0, ease: 'power1.out' }, 0);
      gsap.from(copy.children, { y: 20, opacity: 0, duration: .7, stagger: .07, ease: 'power2.out',
        scrollTrigger: { trigger: row, start: 'top 72%', once: true } });
    });
  });
  mm.add('(max-width: 960px)', function () {
    gsap.utils.toArray('.prod').forEach(function (row) {
      var path = row.querySelector('.hx');
      gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 82%', once: true } })
        .to(path, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, 0)
        .from(row.querySelector('.prod-media img'), { y: 24, opacity: 0, duration: .8, ease: 'power2.out' }, .1);
    });
  });

  // Quiet reveals everywhere else.
  gsap.utils.toArray('.rv').forEach(function (el) {
    gsap.from(el, { y: 22, opacity: 0, duration: .8, ease: 'power2.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.set('.ind-list li', { y: 16, opacity: 0 });
  ScrollTrigger.batch('.ind-list li', {
    start: 'top 92%', once: true,
    onEnter: function (els) { gsap.to(els, { y: 0, opacity: 1, duration: .6, stagger: .06, ease: 'power2.out' }); }
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
