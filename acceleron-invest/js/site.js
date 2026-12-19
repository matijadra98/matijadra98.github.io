// Acceleron Investments: menu, motion (GSAP) and contact form checks.
(function () {
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus();
      }
    });
  }

  var still = location.hash === '#noanim' || /[?&]static/.test(location.search) ||
    matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!still && window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('js-anim');

    // Hero: text rises, then the three lines from the logo are drawn across the page.
    var heroBits = gsap.utils.toArray('.hero-title, .hero-lead, .hero-actions');
    if (heroBits.length) {
      gsap.fromTo(heroBits, { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.1 });
    }
    var arcs = gsap.utils.toArray('.arc');
    arcs.forEach(function (p, i) {
      var len = p.getTotalLength();
      p.style.strokeDasharray = len;
      gsap.fromTo(p, { strokeDashoffset: len },
        { strokeDashoffset: 0, duration: 2.1, ease: 'power2.inOut', delay: 0.35 + i * 0.16 });
    });
    if (arcs.length) {
      gsap.to('.arcs', { yPercent: 14, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    }

    // Sections appear as they come into view; items in the same row follow one another.
    ScrollTrigger.batch('.rv', {
      start: 'top 88%', once: true,
      onEnter: function (els) {
        gsap.fromTo(els, { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power2.out', stagger: 0.1, overwrite: true });
      }
    });

    // Track record: the red line is drawn down the timeline with the scroll.
    var line = document.querySelector('.tl-line');
    if (line) {
      gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 75%', scrub: 0.4 } });
    }
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  var form = document.getElementById('contact-form');
  if (!form) return;
  var messages = {
    name: 'Please enter your name.',
    email: 'Please enter an email address we can reply to.',
    subject: 'Please add a subject.',
    message: 'Please write your question.',
    phone: 'Please enter a valid phone number, or leave this field empty.'
  };
  function check(f) {
    var err = document.getElementById(f.id + '-error');
    var ok = f.required ? (f.value.trim() !== '' && f.checkValidity()) : f.checkValidity();
    f.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (err) err.textContent = ok ? '' : (messages[f.name] || 'Please check this field.');
    return ok;
  }
  var fields = Array.prototype.slice.call(form.querySelectorAll('[required], input[type="tel"]'));
  fields.forEach(function (f) {
    f.addEventListener('blur', function () { if (f.value || f.getAttribute('aria-invalid')) check(f); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = document.getElementById('form-status');
    var firstBad = null;
    fields.forEach(function (f) { if (!check(f) && !firstBad) firstBad = f; });
    status.hidden = false;
    if (firstBad) {
      status.className = 'form-status bad';
      status.textContent = 'Some details are missing. Please check the highlighted fields.';
      firstBad.focus();
      return;
    }
    // At launch: connect to the mail handler that delivers to info@acceleroninvest.com.
    status.className = 'form-status';
    status.textContent = 'Thank you. This is a preview of the new site, so the form is not connected yet and nothing was sent. Please email info@acceleroninvest.com or call +44 203 287 5395.';
    status.focus();
  });
})();
