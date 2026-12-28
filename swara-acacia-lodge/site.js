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
  if (form) {
    var when = form.elements.date, now = new Date();
    when.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    var check = function (f) {
      var v = f.validity, msg = v.valueMissing || !f.value.trim() ? 'Please fill this in.' : v.rangeUnderflow ? (f === when ? 'Please pick a date from today on.' : 'At least 1 guest.') : v.valid ? '' : 'Please check this.';
      var out = f.parentNode.querySelector('.err');
      if (!out) { out = document.createElement('span'); out.className = 'err'; out.id = 'err-' + f.name; f.parentNode.appendChild(out); f.setAttribute('aria-describedby', out.id); }
      out.textContent = msg; f.setAttribute('aria-invalid', !!msg);
      return !msg;
    };
    form.querySelectorAll('[required]').forEach(function (f) { f.addEventListener('input', function () { if (f.getAttribute('aria-invalid') === 'true') check(f); }); });
  }
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [].filter.call(form.querySelectorAll('[required]'), function (f) { return !check(f); })[0];
    if (bad) { bad.focus(); return; }
    var lines = [form.dataset.hello || 'Hello Swara, I would like to plan an event.'];
    form.querySelectorAll('[data-name]').forEach(function (f) {
      var v = f.value.trim();
      if (v && f.type === 'date') v = new Date(v + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      if (v) lines.push(f.dataset.name + ': ' + v);
    });
    window.open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
  });

  // home header turns white once the photo is behind it
  var top = document.querySelector('.p-index .top');
  if (top) {
    var solid = function () { top.classList.toggle('solid', scrollY > 30 || nav.classList.contains('open')); };
    addEventListener('scroll', solid, { passive: true }); burger.addEventListener('click', solid); solid();
  }

  // availability bar: tomorrow for one night, leaving is always after arriving
  document.querySelectorAll('.bookbar').forEach(function (f) {
    var a = f.elements.checkin, b = f.elements.checkout;
    function day(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
    function after() { if (!a.value) return; b.min = day(a.value + 'T12:00', 1); if (!b.value || b.value < b.min) b.value = b.min; }
    a.min = day(Date.now(), 0); a.value = day(Date.now(), 1); after();
    a.addEventListener('change', after);
  });

  // a link to a section lands on it once everything has its final height
  addEventListener('load', function () {
    setTimeout(function () {
      var to = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
      if (to) to.scrollIntoView();
      root.classList.add('ready');
    }, 120);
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
  gsap.utils.toArray('.finale').forEach(function (f) {
    gsap.fromTo(f.querySelector('.bg img'), { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: .3 } });
  });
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
