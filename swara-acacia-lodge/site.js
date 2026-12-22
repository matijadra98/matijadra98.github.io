(function () {
  var root = document.documentElement;
  var burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  function menu(open) {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? 'Close' : 'Menu';
  }
  if (burger) {
    burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); }
    });
  }

  document.querySelectorAll('.arrows button').forEach(function (b) {
    var strip = document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click', function () {
      strip.scrollBy({ left: strip.clientWidth * .7 * Number(b.dataset.dir), behavior: 'smooth' });
    });
  });

  var form = document.querySelector('form[data-wa]');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = form.querySelector('.err'), bad = null;
    form.querySelectorAll('[required]').forEach(function (f) {
      var no = !f.value.trim();
      f.setAttribute('aria-invalid', no);
      if (no && !bad) bad = f;
    });
    if (bad) { err.textContent = 'Please fill in: ' + bad.dataset.name + '.'; bad.focus(); return; }
    err.textContent = '';
    var lines = ['Hello Swara, I would like to plan an event.'];
    form.querySelectorAll('[data-name]').forEach(function (f) {
      if (f.value.trim()) lines.push(f.dataset.name + ': ' + f.value.trim());
    });
    window.open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  var still = location.hash === '#noanim' || /[?&]static/.test(location.search) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('js-anim');

  if (document.querySelector('.hero')) {
    gsap.from('.hero .bg img', { scale: 1.08, duration: 2.4, ease: 'power2.out' });
    gsap.from('.hero h1, .hero .cols > div:last-child', { y: 26, opacity: 0, duration: 1, stagger: .15, ease: 'power2.out', delay: .2 });
  }
  gsap.utils.toArray('.rv').forEach(function (el) {
    gsap.from(el, { y: 28, opacity: 0, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  gsap.utils.toArray('.route').forEach(function (r) {
    gsap.fromTo(r, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: r, start: 'top 75%', end: 'bottom 60%', scrub: .4 } });
  });

  var box = document.querySelector('.daybox');
  if (box) gsap.matchMedia().add('(min-width:900px)', function () {
    var day = box.querySelector('.day'), items = gsap.utils.toArray('.day li');
    function show(n) { items.forEach(function (li, i) { li.classList.toggle('on', i === n); }); }
    show(0);
    ScrollTrigger.create({
      trigger: box, start: 'top top', end: '+=' + items.length * 55 + '%', pin: true, scrub: true,
      onUpdate: function (s) {
        day.style.setProperty('--p', s.progress);
        show(Math.min(items.length - 1, Math.floor(s.progress * items.length)));
      }
    });
    return function () { items.forEach(function (li) { li.classList.remove('on'); }); };
  });
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
