/* Gas Sensors: pretraga, filteri, nivo alarma i spisak za upit.
   Redovi su u HTML-u; skripta ih samo krije, ređa i obeležava. Bez biblioteka. */
(function(){
  'use strict';
  var root = document.getElementById('page-gas-sensors');
  if (!root) return;
  var $ = function(id){ return document.getElementById(id); };
  var all = function(sel, el){ return Array.prototype.slice.call((el || root).querySelectorAll(sel)); };
  var STEP = 15, shown = STEP;

  function norm(s){
    return (s || '').toLowerCase()
      .replace(/[₀-₉]/g, function(c){ return String.fromCharCode(c.charCodeAt(0) - 0x2080 + 48); })
      .replace(/sulf/g, 'sulph').replace(/[^a-z0-9.%+]/g, '');
  }
  function make(tag, cls, text){ var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  /* ── podaci iz redova ── */
  var list = $('rows');
  var rows = all('.sitem', list).map(function(li, i){
    var d = li.dataset;
    return {
      el: li, i: i, id: d.id, name: d.m, gasName: d.gn, g: d.g.split(' '), f: d.f.split('|'), b: d.b, o: d.o.split('|'), t: d.t,
      /* gornja granica opsega u ppm: ; razdvaja ponuđene opsege, , dva gasa; prazno = na upit, -1 = nije u ppm */
      max: d.x ? d.x.split(';').map(function(o){ return o.split(',').map(parseFloat); }) : null, noRange: d.x === '',
      nm: norm(d.m), key: norm(d.s), tok: d.s.toLowerCase().split(/[^a-z0-9]+/),
      codes: all('.pan tbody tr', li).map(function(tr){ return { el: tr, c: tr.dataset.c, k: norm(tr.dataset.c), t: tr.dataset.t }; })
    };
  });
  var byId = {}; rows.forEach(function(r){ byId[r.id] = r; });

  var GASES = {}; rows.forEach(function(r){ r.g.forEach(function(g){ GASES[g.toLowerCase()] = 1; }); });

  var st = { q: '', g: [], f: '', b: '', o: '', t: '', a: '', u: 'ppm' };
  var SEL = { f: 'f-format', b: 'f-range', o: 'f-output', t: 'f-tech' };

  /* ── pretraga ── */
  function matcher(q){
    var whole = norm(q);
    var words = q.toLowerCase().split(/[\s,]+/).map(norm).filter(function(w){ return w && !/^(sensor|sensors|gas|the|for|a|series)$/.test(w); });
    var series = /([134567]|i)[\s-]*series/i.exec(q);
    if (series) words = words.filter(function(w){ return w !== series[1].toLowerCase() && w !== series[1].toLowerCase() + 'series'; });
    return function(r){
      if (!whole) return 1;
      /* formula gasa je uvek gas, i kad se neki model zove isto (Cl2) ili joj liči (H2S i H2Se) */
      if (GASES[whole]) return r.g.some(function(g){ return g.toLowerCase() === whole; }) ? 60 : 0;
      if (series && r.f.indexOf(series[1].toLowerCase() === 'i' ? 'iSeries' : series[1] + ' Series') < 0) return 0;
      if (series && !words.length) return 1;
      if (r.nm === whole) return 100;
      var hit = 0;
      r.codes.forEach(function(c){ if (c.k === whole) hit = 95; else if (whole.length > 2 && c.k.indexOf(whole) === 0) hit = Math.max(hit, 80); });
      if (hit) return hit;
      if (r.nm.indexOf(whole) === 0) return 55;
      if (whole.length > 1 && r.nm.indexOf(whole) > 0) return 40;
      var ok = words.length && words.every(function(w){
        if (r.g.some(function(g){ return g.toLowerCase() === w; })) return true;
        if (GASES[w]) return false;
        if (w.length < 3) return r.nm === w || r.tok.indexOf(w) >= 0;
        return r.key.indexOf(w) >= 0;
      });
      return ok ? 20 : 0;
    };
  }
  function level(){
    var v = parseFloat(String(st.a).replace(',', '.'));
    return v > 0 ? v * (st.u === 'vol' ? 10000 : 1) : 0;
  }
  function reach(r, lvl){
    /* najmanji ponuđeni opseg koji pokriva nivo alarma; kod senzora za dva gasa
       gleda se izabrani gas, a bez izbora manji od dva opsega */
    if (!r.max) return 0;
    var tops = r.max.map(function(m){
      return m.length > 1 && st.g.length === 1 && r.g.indexOf(st.g[0]) >= 0 ? m[r.g.indexOf(st.g[0])] : Math.min.apply(null, m);
    });
    var fit = tops.filter(function(t){ return t >= lvl; });
    return fit.length ? Math.min.apply(null, fit) : Math.max.apply(null, tops);
  }

  function apply(keepShown){
    if (!keepShown) shown = STEP;
    var score = matcher(st.q), lvl = level(), out = [], unknown = 0;
    rows.forEach(function(r){
      var s = score(r);
      var ok = s && (!st.g.length || st.g.some(function(g){ return r.g.indexOf(g) >= 0; })) &&
        (!st.f || r.f.indexOf(st.f) >= 0) && (!st.b || r.b === st.b) && (!st.o || r.o.indexOf(st.o) >= 0) && (!st.t || r.t === st.t);
      if (ok && lvl) {
        if (r.noRange) { unknown++; ok = false; }
        else if (reach(r, lvl) < lvl) ok = false;
      }
      if (ok) out.push([r, s]);
    });
    out.sort(function(a, b){
      if (lvl) return reach(a[0], lvl) - reach(b[0], lvl) || a[0].i - b[0].i;
      return (st.q ? b[1] - a[1] : 0) || a[0].i - b[0].i;
    });
    /* tačan broj dela ili model: samo to */
    if (st.q && !lvl && out.length && out[0][1] >= 95) out = out.filter(function(x){ return x[1] >= 80; });

    var frag = document.createDocumentFragment(), inOut = {}, k = norm(st.q);
    out.forEach(function(x, n){
      var r = x[0]; inOut[r.id] = 1;
      r.el.hidden = false;
      r.el.classList.toggle('later', n >= shown);
      var hits = 0;
      r.codes.forEach(function(c){
        var h = k.length > 3 && c.k.indexOf(k) === 0;
        if (h) hits++;
        mark(c.el, h);
      });
      if (hits && out.length <= 3) toggle(r, true);
      frag.appendChild(r.el);
    });
    rows.forEach(function(r){ if (!inOut[r.id]) { r.el.hidden = true; r.el.classList.remove('later'); } });
    list.insertBefore(frag, list.firstChild);

    var n = out.length;
    list.hidden = !n; $('fnone').hidden = !!n; $('shead').hidden = !n;
    $('count').textContent = n === 0 ? 'No sensor matches' : (n === 1 ? '1 sensor' : n + ' sensors') + (n === rows.length ? ' in the range' : ' found');
    $('more').hidden = n <= shown;
    $('more').textContent = 'Show ' + Math.min(STEP * 2, n - shown) + ' more';

    list.classList.toggle('haslvl', !!lvl);
    if (lvl) list.style.setProperty('--lvl', Math.max(0, Math.min(100, (Math.log(lvl) / Math.LN10 + 1) / 7 * 100)) + '%');
    $('lvlbox').classList.toggle('on', !!lvl);
    var note = $('lvlnote'); note.hidden = !lvl;
    if (lvl) note.textContent = 'The red line marks your alarm level. Sensors that reach it are listed closest first. Ranges are nominal, so we confirm the fit before you order.' +
      (unknown ? ' ' + unknown + (unknown === 1 ? ' sensor whose range is' : ' sensors whose range is') + ' given on request ' + (unknown === 1 ? 'is' : 'are') + ' not shown.' : '') +
      ' Sensors rated in %LEL cannot be compared with a level in ppm or % vol.';

    var any = !!(st.q || st.g.length || st.f || st.b || st.o || st.t || lvl);
    $('clear').hidden = !any;
    Object.keys(SEL).forEach(function(x){ $(SEL[x]).classList.toggle('on', !!st[x]); });
    all('#gases button[data-g]').forEach(function(b){ b.setAttribute('aria-pressed', String(st.g.indexOf(b.dataset.g) >= 0)); });
    var typed = !!st.q.trim();
    $('tries').hidden = typed; $('hits').hidden = !typed;
    if (typed) $('hitlink').textContent = n ? (n === 1 ? '1 sensor matches' : n + ' sensors match') + ', see below' : 'Not in this list. We can cross-reference it';
    if (!n) $('nonetext').textContent = typed
      ? '“' + st.q.trim() + '” is not in the Honeywell range listed here, or not with these filters. Send it to us and we will look for the equivalent.'
      : 'Nothing in this list fits all of these filters. Remove one, or tell us what you need and we will find it.';
    prefill('e-gas', st.g.map(function(g){ return $('gases').querySelector('[data-g="' + g + '"] span').textContent; }).join(', '));
    prefill('e-alarm', lvl ? st.a + (st.u === 'vol' ? ' % vol' : ' ppm') : '');
    remember();
  }
  /* gas i nivo iz filtera prelaze u obrazac, dok ih posetilac sam ne izmeni */
  function prefill(id, v){ var f = $(id); if (!f.dataset.own) f.value = v; }
  function mark(tr, on){
    var c = tr.cells[0], has = c.querySelector('mark');
    if (on && !has) { var m = make('mark', '', tr.dataset.c); c.textContent = ''; c.appendChild(m); }
    else if (!on && has) c.textContent = tr.dataset.c;
  }

  /* ── adresa strane čuva izbor ── */
  function remember(){
    var p = [];
    if (st.q.trim()) p.push('q=' + encodeURIComponent(st.q.trim()));
    if (st.g.length) p.push('gas=' + st.g.join(','));
    [['f','format'],['b','range'],['o','output'],['t','technology']].forEach(function(x){ if (st[x[0]]) p.push(x[1] + '=' + encodeURIComponent(st[x[0]])); });
    if (level()) p.push('alarm=' + encodeURIComponent(st.a) + (st.u === 'vol' ? '&unit=vol' : ''));
    try { history.replaceState(null, '', location.pathname + (p.length ? '?' + p.join('&') : '') + location.hash); } catch(e){}
  }
  function load(query){
    var p = {};
    query.replace(/^\?/, '').split('&').forEach(function(x){ var i = x.indexOf('='); if (i > 0) { try { p[x.slice(0, i)] = decodeURIComponent(x.slice(i + 1).replace(/\+/g, ' ')); } catch(e){} } });
    var known = all('#gases button[data-g]').map(function(b){ return b.dataset.g; });
    st = { q: p.q || '', g: (p.gas || '').split(',').filter(function(g){ return known.indexOf(g) >= 0; }), f: p.format || '', b: p.range || '', o: p.output || '', t: p.technology || '', a: p.alarm || '', u: p.unit === 'vol' ? 'vol' : 'ppm' };
    $('q').value = st.q; $('alarm').value = st.a; $('unit').value = st.u;
    Object.keys(SEL).forEach(function(x){ var s = $(SEL[x]); s.value = st[x]; if (s.selectedIndex < 0) { s.value = ''; st[x] = ''; } });
    if (st.g.some(function(g){ return $('gases').querySelector('.extra [data-g="' + g + '"]'); })) moreGases();
    apply();
  }
  function moreGases(){
    all('.extra', $('gases')).forEach(function(li){ li.hidden = false; });
    $('moregas').parentNode.hidden = true;
  }
  function go(id){
    var t = $(id), y = t.getBoundingClientRect().top + window.pageYOffset - (document.querySelector('header').offsetHeight + 16);
    window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /* ── red: brojevi delova ── */
  function toggle(r, open){
    r.el.classList.toggle('open', open);
    all('[aria-expanded]', r.el).forEach(function(b){ b.setAttribute('aria-expanded', String(open)); });
  }

  /* ── spisak za upit ── */
  var KEY = 'spantech-sensor-enquiry', basket = [];
  try { basket = JSON.parse(localStorage.getItem(KEY) || '[]').filter(function(x){ return x && byId[x.id]; }); } catch(e){ basket = []; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(basket)); } catch(e){} }
  function add(id, code){
    var r = byId[id]; if (!r) return;
    var line = basket.filter(function(x){ return x.id === id && (x.c === (code || '') || (code && !x.c)); })[0];
    if (line) { if (code) line.c = code; }
    else basket.push({ id: id, c: code || (r.codes.length === 1 ? r.codes[0].c : ''), n: 1 });
    save(); draw();
    $('say').textContent = r.name + ' added to your enquiry';
  }
  function draw(){
    var ul = $('lines'); ul.textContent = '';
    basket.forEach(function(x, i){
      var r = byId[x.id], li = make('li'), b = make('b', '', r.name + ' ');
      b.appendChild(make('span', '', r.gasName)); li.appendChild(b);
      var l1 = make('label', '', 'Part number'), s = make('select');
      s.appendChild(new Option('Not sure, please advise', ''));
      r.codes.forEach(function(c){ s.appendChild(new Option(c.c + (c.t ? ', ' + c.t : ''), c.c)); });
      s.value = x.c; s.addEventListener('change', function(){ x.c = s.value; save(); });
      l1.appendChild(s); li.appendChild(l1);
      var l2 = make('label', '', 'Quantity'), q = make('input');
      q.type = 'number'; q.min = 1; q.inputMode = 'numeric'; q.value = x.n;
      q.addEventListener('change', function(){ x.n = Math.max(1, parseInt(q.value, 10) || 1); q.value = x.n; save(); });
      l2.appendChild(q); li.appendChild(l2);
      var del = make('button', 'grm', '×'); del.type = 'button'; del.setAttribute('aria-label', 'Remove ' + r.name);
      del.addEventListener('click', function(){ basket.splice(i, 1); save(); draw(); var n = ul.querySelectorAll('.grm'); (n[Math.min(i, n.length - 1)] || $('bempty')).focus(); });
      li.appendChild(del); ul.appendChild(li);
    });
    ul.hidden = !basket.length; $('bempty').hidden = !!basket.length;
    all('.sadd[data-add]').forEach(function(b){
      var inn = basket.some(function(x){ return x.id === b.dataset.add; });
      b.classList.toggle('added', inn);
      b.textContent = inn ? 'In your enquiry' : 'Add to enquiry';
      b.setAttribute('aria-label', inn ? byId[b.dataset.add].name + ' is in your enquiry, review it' : 'Add ' + byId[b.dataset.add].name + ' to enquiry');
    });
    $('traytext').innerHTML = '';
    $('traytext').appendChild(document.createTextNode(basket.length === 1 ? '1 sensor ' : basket.length + ' sensors '));
    $('traytext').appendChild(make('span', '', 'in your enquiry: ' + basket.map(function(x){ return byId[x.id].name; }).join(', ')));
    tray();
  }
  var formSeen = false;
  function tray(){
    var up = basket.length > 0 && !formSeen;
    $('etray').classList.toggle('up', up); document.body.classList.toggle('tray-up', up);
  }

  ['e-gas', 'e-alarm'].forEach(function(id){ $(id).addEventListener('input', function(){ this.dataset.own = this.value ? '1' : ''; }); });

  /* ── događaji ── */
  var timer;
  $('q').addEventListener('input', function(){ clearTimeout(timer); var v = this.value; timer = setTimeout(function(){ st.q = v; apply(); }, 90); });
  $('qform').addEventListener('submit', function(e){ e.preventDefault(); clearTimeout(timer); st.q = $('q').value; apply(); go('results'); });
  Object.keys(SEL).forEach(function(x){ $(SEL[x]).addEventListener('change', function(){ st[x] = this.value; apply(); }); });
  $('alarm').addEventListener('input', function(){ st.a = this.value; apply(); });
  $('unit').addEventListener('change', function(){ st.u = this.value; apply(); });
  $('moregas').addEventListener('click', function(){ moreGases(); var f = $('gases').querySelector('.extra button'); if (f) f.focus(); });
  $('clear').addEventListener('click', function(){ load(''); $('count').focus(); });
  $('more').addEventListener('click', function(){
    var first = list.querySelector('.later:not([hidden])');
    shown += STEP * 2; apply(true);
    if (first) first.querySelector('.nm').focus({ preventScroll: true });
  });
  $('noneask').addEventListener('click', function(){ if (st.q.trim()) $('e-other').value = st.q.trim(); go('enquiry'); });

  root.addEventListener('click', function(e){
    var t = e.target.closest('button,a'); if (!t) return;
    if (t.dataset.g && t.closest('#gases')) {
      var i = st.g.indexOf(t.dataset.g);
      if (i < 0) st.g.push(t.dataset.g); else st.g.splice(i, 1);
      apply();
    } else if (t.classList.contains('nm') || t.classList.contains('tog')) {
      var li = t.closest('.sitem'); toggle(byId[li.dataset.id], !li.classList.contains('open'));
    } else if (t.dataset.add) {
      if (t.classList.contains('added') && !t.dataset.code) go('enquiry'); else add(t.dataset.add, t.dataset.code);
    } else if (t.dataset.set != null) {          /* prečice: isti upit kao u adresi */
      e.preventDefault(); load(t.dataset.set); go('results');
    } else if (t.dataset.go) {
      e.preventDefault(); go(t.dataset.go);
      if (t.dataset.ask) $('e-other').value = t.dataset.ask;
    }
  });

  if ('IntersectionObserver' in window) new IntersectionObserver(function(x){ formSeen = x[0].isIntersecting; tray(); }, { rootMargin: '0px 0px -80px 0px' }).observe($('enquiry'));

  /* ── slanje: u mockupu se samo prikaže šta bi stiglo na sales@ ── */
  var form = $('eform');
  function check(f){
    var bad = !f.value.trim() ? f.dataset.miss : (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value.trim()) ? 'Check the email address, for example name@company.com' : '');
    var er = $(f.id + '-err'); er.textContent = bad; er.hidden = !bad;
    if (bad) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid');
    return !bad;
  }
  all('[data-miss]', form).forEach(function(f){ f.addEventListener('blur', function(){ if (f.hasAttribute('aria-invalid') || f.value) check(f); }); });
  form.addEventListener('submit', function(e){
    e.preventDefault();
    var req = all('[data-miss]', form), bad = req.filter(function(f){ return !check(f); });
    if (bad.length) { bad[0].focus(); return; }
    var L = basket.map(function(x){ var r = byId[x.id]; return x.n + ' × ' + r.name + ' (' + r.gasName + '), ' + (x.c || 'part number to be advised'); });
    if ($('e-other').value.trim()) L.push('Not listed: ' + $('e-other').value.trim());
    all('[data-l]', form).forEach(function(f){ if (f.value.trim()) L.push(f.dataset.l + ': ' + f.value.trim()); });
    $('msg').textContent = L.join('\n');
    $('eout').hidden = false; $('eout').focus();
  });

  root.classList.add('ready');
  draw(); load(location.search);
})();
