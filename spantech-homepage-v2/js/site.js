(function () {
  // ---- navigation ----
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  var mega = document.querySelector('.has-mega');
  var megaBtn = document.querySelector('.mega-btn');
  function closeAll() {
    mega.classList.remove('open'); megaBtn.setAttribute('aria-expanded', false);
    nav.classList.remove('open'); burger.setAttribute('aria-expanded', false);
  }
  burger.addEventListener('click', function () {
    burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
  });
  megaBtn.addEventListener('click', function () {
    megaBtn.setAttribute('aria-expanded', mega.classList.toggle('open'));
  });
  document.addEventListener('click', function (e) {
    if (!mega.contains(e.target)) { mega.classList.remove('open'); megaBtn.setAttribute('aria-expanded', false); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAll(); });
  nav.querySelectorAll('a[href^="#"]').forEach(function (a) { a.addEventListener('click', closeAll); });

  // ---- "where would you like to start?" ----
  document.querySelectorAll('.go').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var sel = document.getElementById(btn.dataset.for);
      if (sel && sel.value) location.href = sel.value;
    });
  });
  document.getElementById('finder').addEventListener('submit', function (e) { e.preventDefault(); });

  // ---- quiet reveal: sections settle in once, nothing else moves ----
  var still = location.hash === '#noanim' || /[?&]static/.test(location.search) ||
              window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still || !('IntersectionObserver' in window)) return;
  var items = document.querySelectorAll('.sec-head, .sec-body > *, .spec-row, .gases-note');
  document.documentElement.classList.add('js-rv');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
})();
