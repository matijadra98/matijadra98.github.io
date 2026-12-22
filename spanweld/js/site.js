(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement.dataset.root||'';
const norm=s=>s.toLowerCase().replace(/[″”"]/g,'').replace(/½/g,'1/2').replace(/¼/g,'1/4').replace(/¾/g,'3/4').replace(/⅛/g,'1/8').replace(/⅜/g,'3/8').replace(/⅝/g,'5/8').replace(/cga[\s-]+(\d)/g,'cga$1').replace(/₂/g,'2').replace(/aluminum/g,'aluminium').replace(/[^a-z0-9/.]+/g,' ').trim();
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* korpa */
const KEY='spanweld-basket';
const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
const count=()=>{const n=get().reduce((a,b)=>a+b.qty,0);$$('.bask b').forEach(b=>{b.textContent=n;b.classList.toggle('on',n>0)})};
const put=b=>{try{localStorage.setItem(KEY,JSON.stringify(b))}catch(e){}count()};
const add=(p,qty,opt)=>{const b=get(),x=b.find(i=>i.id===p.id&&i.opt===opt);x?x.qty+=qty:b.push({...p,qty,opt});put(b)};
count();
document.addEventListener('click',e=>{const a=e.target.closest('button.add');if(!a)return;
  add(JSON.parse(a.dataset.p),1,'');a.classList.add('ok');const t=a.textContent;a.textContent='Added';setTimeout(()=>{a.classList.remove('ok');a.textContent='Add'},1400)});

/* meni */
const mb=$('.mbtn'),nav=$('.nav');
if(mb)mb.onclick=()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Close':'Menu'};

/* direktorijum na naslovnoj */
$$('.dir li a').forEach(a=>{const f=()=>$$('.dir .show img').forEach(i=>i.classList.toggle('on',i.dataset.c===a.dataset.c));a.addEventListener('pointerenter',f);a.addEventListener('focus',f)});

/* katalog */
const box=$('.items');
if(box&&$('.flt')){
  const its=[...box.children],F=$('.flt'),q=$('.srch input'),par=new URLSearchParams(location.search);
  its.forEach((l,i)=>{l._t=norm(l.dataset.t);l._i=i});
  let term=par.get('q')||'';if(q)q.value=term;
  $$('input',F).forEach(i=>{const v=par.getAll(i.name);if(v.length)i.checked=v.includes(i.value)});
  const srt=$('#sort');
  const sel=()=>{const o={};$$('input:checked',F).forEach(i=>{if(i.value)(o[i.name]=o[i.name]||[]).push(i.value)});return o};
  const hit=(l,s,skip)=>Object.entries(s).every(([k,v])=>k===skip||(k==='bar'?+(l.dataset.bar||0)>=+v[0]:v.some(x=>(l.dataset[k]||'').split('|').includes(x))));
  const run=()=>{
    // veličina cevi: 12", 12 inch, 300 mm -> proizvodi čiji raspon je pokriva
    const m=term.match(/(?:^|\s)(\d+(?:\.\d+)?)\s*(″|”|"|'{2}|inch(?:es)?\b|in\b|mm\b)/i),mm=m?+m[1]*(/mm/i.test(m[2])?1:25.4):0,pipe=mm>=50?mm:0;
    const s=sel(),tk=norm(pipe?term.replace(m[0],' ').replace(/\bpipes?\b/i,' '):term).split(' ').filter(Boolean),okT=l=>(!pipe||(l.dataset.pmin&&pipe>=+l.dataset.pmin-1&&pipe<=+l.dataset.pmax+1))&&tk.every(t=>l._t.includes(t));let n=0;
    its.forEach(l=>{const v=!!okT(l)&&hit(l,s);l.hidden=!v;n+=v?1:0});
    $$('label[data-v]',F).forEach(b=>{const i=$('input',b),k=i.name,v=i.value;const c=its.filter(l=>okT(l)&&hit(l,s,k)&&(k==='bar'?!v||+(l.dataset.bar||0)>=+v:(l.dataset[k]||'').split('|').includes(v))).length;const e=$('i',b);if(e)e.textContent=c;b.classList.toggle('no',!c&&!i.checked)});
    $('.n').textContent=(n===1?'1 product':n+' products')+(term?' for “'+term+'”':'');
    const on=Object.keys(s).length||term;$('.clr').hidden=!on;
    $('.none').hidden=n>0;if(!n){$('.none h2').textContent=term?'“'+term+'” isn’t listed yet':'Nothing matches these filters';$('.none .btn').href=root+'request.html'+(term?'?item='+encodeURIComponent(term):'')}
    const u=new URLSearchParams();if(term)u.set('q',term);Object.entries(s).forEach(([k,v])=>v.forEach(x=>u.append(k,x)));
    try{history.replaceState(null,'',location.pathname+(u.toString()?'?'+u:'')+location.hash)}catch(e){}
  };
  F.addEventListener('change',run);
  $('.clr').onclick=()=>{term='';if(q)q.value='';$$('input',F).forEach(i=>i.checked=i.type==='radio'&&!i.value);run()};
  if(q){q.addEventListener('input',()=>{term=q.value.trim();run()});q.form.addEventListener('submit',e=>{e.preventDefault();q.blur()})}
  srt.onchange=()=>{const k=srt.value;its.slice().sort((a,b)=>k==='az'?a.dataset.n.localeCompare(b.dataset.n):k==='bar'?(+b.dataset.bar||0)-(+a.dataset.bar||0):a._i-b._i).forEach(l=>box.append(l))};
  $$('.seg button').forEach(b=>b.onclick=()=>{$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));box.classList.toggle('list',b.dataset.v==='list')});
  const fb=$('.fbtn');fb.onclick=()=>{const o=F.classList.toggle('open');fb.setAttribute('aria-expanded',o);fb.textContent=o?'Hide filters':'Filters'};
  run();
}

/* količina */
document.addEventListener('click',e=>{const b=e.target.closest('.qty button');if(!b)return;const i=$('input',b.parentNode);i.value=Math.max(1,(parseInt(i.value)||1)+(+b.dataset.d));i.dispatchEvent(new Event('change',{bubbles:true}))});

/* strana proizvoda */
const buy=$('form.buyf');
if(buy){
  $$('.th button').forEach(b=>b.onclick=()=>{$$('.th button').forEach(x=>x.setAttribute('aria-pressed',x===b));const m=$('.gal .main img'),s=$('img',b);m.src=s.src;m.alt=s.alt;m.className=s.className});
  buy.addEventListener('submit',e=>{e.preventDefault();let ok=true;const o=[];
    $$('.fld',buy).forEach(f=>{const i=$('input,select',f),v=i.value.trim();let bad=!v;if(i.type==='number'&&v)bad=+v<+i.min||+v>+i.max;f.classList.toggle('bad',bad);i.setAttribute('aria-invalid',bad);if(bad&&ok){i.focus();ok=false}o.push(i.dataset.l+': '+v)});
    if(!ok)return;const n=Math.max(1,parseInt($('.qty input',buy).value)||1);add(JSON.parse(buy.dataset.p),n,o.join(', '));
    $('.said').innerHTML=(n===1?'Added to your basket. ':n+' added to your basket. ')+'<a class="tl" href="'+root+'basket.html">View basket</a>'});
}

/* korpa: strana */
const bl=$('.bl');
if(bl){const draw=()=>{const b=get();$('.empty').hidden=b.length>0;$('.full').hidden=!b.length;
  bl.innerHTML=b.map((p,i)=>`<li><img src="${root}slike/p/${esc(p.img)}-1.webp" alt="" width="92" height="92"><div><h3><a href="${root}products/${esc(p.slug)}.html">${esc(p.name)}</a></h3><p class="mut">${esc([p.mat,p.opt].filter(Boolean).join('. '))}</p></div><div class="qty"><button type="button" data-d="-1" aria-label="One fewer">−</button><input type="number" min="1" value="${+p.qty||1}" data-i="${i}" aria-label="Quantity"><button type="button" data-d="1" aria-label="One more">+</button></div><button class="x" data-r="${i}" aria-label="Remove ${esc(p.name)}">×</button></li>`).join('')};
  draw();bl.addEventListener('change',e=>{const i=e.target.dataset.i;if(i==null)return;const b=get();b[i].qty=Math.max(1,parseInt(e.target.value)||1);put(b);draw()});
  bl.addEventListener('click',e=>{const r=e.target.dataset.r;if(r==null)return;const b=get();b.splice(r,1);put(b);draw()})}

/* upit */
const rq=$('form.rq');
if(rq){
  const L=$('.lines',rq),row=(v='')=>{const d=document.createElement('div');d.className='ln';d.innerHTML='<label class="fld"><span class="vh">Item</span><input name="item" placeholder="Item or part no."></label><label class="fld"><span class="vh">Quantity</span><input name="qty" inputmode="numeric" placeholder="Qty"></label><button type="button" class="x" aria-label="Remove this line">×</button>';$('input',d).value=v;L.append(d);return d};
  const it=new URLSearchParams(location.search).get('item');row(it||'');
  $('.more').onclick=()=>$('input',row()).focus();
  L.addEventListener('click',e=>{if(e.target.closest('.x')){e.target.closest('.ln').remove();if(!L.children.length)row()}});
  const b=get(),bb=$('.frb');if(b.length){bb.hidden=false;$('.oh').textContent='Anything else?';$('ul',bb).innerHTML=b.map(p=>`<li>${+p.qty} × ${esc(p.name)}<span class="mut">${p.mat||p.opt?', '+esc([p.mat,p.opt].filter(Boolean).join(', ')):''}</span></li>`).join('')}
  rq.addEventListener('submit',e=>{e.preventDefault();let first;
    $$('[required]',rq).forEach(i=>{const bad=!i.value.trim()||(i.type==='email'&&!/^\S+@\S+\.\S+$/.test(i.value));i.closest('.fld').classList.toggle('bad',bad);i.setAttribute('aria-invalid',bad);if(bad&&!first)first=i});
    const has=b.length||$$('[name=item]',rq).some(i=>i.value.trim())||$('[name=notes]',rq).value.trim();$('.noitem').hidden=!!has;if(!has&&!first)first=$('[name=item]',rq);
    if(first){first.focus();return}
    rq.hidden=true;const d=$('.done');d.hidden=false;d.focus()});
}

/* pre i posle */
$$('.cmp input').forEach(i=>i.addEventListener('input',()=>i.parentNode.style.setProperty('--x',i.value+'%')));

/* pokret */
const still=/noanim/.test(location.hash)||/[?&]static/.test(location.search)||matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!still&&window.gsap){
  gsap.registerPlugin(ScrollTrigger);
  if($('.hero .pic'))gsap.from('.hero .pic img',{scale:1.06,transformOrigin:'75% 60%',duration:1.4,ease:'power3.out'});
  $$('.rv').forEach(el=>gsap.from(el,{y:26,opacity:0,duration:.8,ease:'power2.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}}));
  const hl=$('.hl');if(hl){const tl=gsap.timeline({scrollTrigger:{trigger:hl,start:'top 78%',end:'bottom 58%',scrub:.5}});
    $$('.b',hl).forEach(b=>tl.fromTo(b,{clipPath:'inset(0% 100% 0% 0% round 14px)'},{clipPath:'inset(0% 0% 0% 0% round 14px)',ease:'none'}))}
  const c=$('.cmp');if(c){const o={v:84};gsap.to(o,{v:50,duration:1.4,ease:'power2.inOut',scrollTrigger:{trigger:c,start:'top 70%',once:true},onUpdate:()=>{c.style.setProperty('--x',o.v+'%');$('input',c).value=o.v}})}
  addEventListener('load',()=>ScrollTrigger.refresh());
}
})();
