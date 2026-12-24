/* Meni, galerije, Gas Finder na naslovnoj i svi efekti na skrol. Bez JS-a, uz ?static i uz smanjeno kretanje sve je vidljivo. */
(function(){
  var D=document, B=D.body, hd=D.querySelector('.hd'), mt=D.querySelector('.mt'), mn=D.getElementById('mn'), wide=matchMedia('(min-width:1101px)'), $$=function(s,r){ return Array.prototype.slice.call((r||D).querySelectorAll(s)); };
  /* meni */
  var mgs=$$('.mg'), tm;
  function op(m,o){ mgs.forEach(function(x){ var v=x===m&&o; x.classList.toggle('open',v); x.firstElementChild.setAttribute('aria-expanded',v); }); }
  mgs.forEach(function(m){ var b=m.firstElementChild, byHover=0;
    m.addEventListener('pointerenter',function(e){ if(!wide.matches||e.pointerType!=='mouse') return; clearTimeout(tm); tm=setTimeout(function(){ if(!m.classList.contains('open')){ byHover=Date.now(); op(m,true); } },90); });
    m.addEventListener('pointerleave',function(e){ if(!wide.matches||e.pointerType!=='mouse') return; clearTimeout(tm); tm=setTimeout(function(){ op(m,false); },260); });
    b.addEventListener('click',function(){ clearTimeout(tm); if(Date.now()-byHover<500) return; op(m,!m.classList.contains('open')); });
    m.addEventListener('focusout',function(e){ if(wide.matches&&e.relatedTarget&&!m.contains(e.relatedTarget)) op(m,false); }); });
  D.addEventListener('click',function(e){ if(wide.matches&&!e.target.closest('.mg')) op(null); });
  function set(o){ B.classList.toggle('mo',o); mt.setAttribute('aria-expanded',o); mt.textContent=o?'Close':'Menu'; $$('main,footer,.skip,.logo').forEach(function(x){ x.inert=o; }); if(!o) op(null); }
  mt.addEventListener('click',function(){ set(!B.classList.contains('mo')); });
  D.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; var o=D.querySelector('.mg.open'); if(o){ var b=o.firstElementChild; op(null); b.focus(); } else if(B.classList.contains('mo')){ set(false); mt.focus(); } });
  mn.addEventListener('click',function(e){ if(e.target.closest('a')&&B.classList.contains('mo')) set(false); });
  wide.addEventListener('change',function(){ set(false); });
  var ly=scrollY; function hs(){ var y=scrollY; hd.classList.toggle('so',y>30&&!(D.getElementById('film')&&y<D.getElementById('film').offsetHeight-innerHeight)); if(Math.abs(y-ly)>6){ hd.classList.toggle('up',y>ly&&y>400&&!B.classList.contains('mo')&&!D.querySelector('.mg.open')); ly=y; } } addEventListener('scroll',hs,{passive:true}); hs();
  /* galerija boca */
  $$('.gal').forEach(function(g){ var u=g.querySelector('ul'), b=$$('button',g); function st(){ b[0].disabled=u.scrollLeft<8; b[1].disabled=u.scrollLeft>u.scrollWidth-u.clientWidth-8; }
    b.forEach(function(x){ x.addEventListener('click',function(){ u.scrollBy({left:x.dataset.d*(u.firstElementChild.offsetWidth+32)*(innerWidth>1100?2:1),behavior:MIR?'auto':'smooth'}); }); }); u.addEventListener('scroll',st,{passive:true}); st(); addEventListener('resize',st); });
  /* izbor gasa na naslovnoj: smeša nema jednu koncentraciju */
  var ag=D.getElementById('ag'); if(ag){ var c=D.getElementById('agc'), i=D.getElementById('ac'), f=function(){ var m=ag.value==='multi'; c.hidden=m; i.disabled=m; }; ag.addEventListener('change',f); f(); }
  var gs=D.getElementById('gases');
  if(gs) gs.addEventListener('click',function(e){ var x=e.target.closest('[data-g]'); if(!x||!matchMedia('(max-width:820px)').matches) return; setTimeout(function(){ var y=gs.querySelector('[aria-pressed=true]'); if(y) gs.scrollLeft=y.offsetLeft-gs.offsetLeft-22; var t=D.getElementById('refine'); if(t.hidden) t=D.getElementById('out'); scrollTo({top:t.getBoundingClientRect().top+scrollY-90,behavior:MIR?'auto':'smooth'}); },60); });
  if(innerWidth<=820) $$('.tb[open]').forEach(function(d){ d.open=false; });
  if(gs&&/[?&]gas=/.test(location.search)&&innerWidth<=820) addEventListener('load',function(){ setTimeout(function(){ scrollTo({top:D.getElementById('refine').getBoundingClientRect().top+scrollY-20,behavior:'instant'}); },60); });
  var mw=$$('.mapw'); mw.forEach(function(m){ if(m.scrollWidth>m.clientWidth) m.scrollLeft=260; });

  var MIR=!D.documentElement.classList.contains('fx')||!window.gsap||!window.ScrollTrigger;
  if(MIR){ D.documentElement.classList.remove('fx'); return; }
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ignoreMobileResize:true});
  var ez='power3.out', mob=innerWidth<=820;
  /* deljenje na reči, razmaci ostaju za čitače ekrana */
  function words(el,mask){ var out=[]; (function go(n){ $n(n).forEach(function(k){ if(k.nodeType===3){ var fr=D.createDocumentFragment(); k.data.split(/(\s+)/).forEach(function(w){ if(!w) return; if(!w.trim()){ fr.append(' '); return; } var s=D.createElement('span'); if(mask){ s.className='wd'; var q=D.createElement('span'); q.textContent=w; s.append(q); out.push(q); } else { s.textContent=w; out.push(s); } fr.append(s); }); k.replaceWith(fr); } else if(k.nodeType===1) go(k); }); })(el); return out; }
  function $n(n){ return Array.prototype.slice.call(n.childNodes); }
  function vis(x){ return x.getBoundingClientRect().top<innerHeight*.95; }
  /* film na naslovnoj */
  var film=D.getElementById('film');
  if(film){
    var fs=film.querySelector('.fs'), cv=fs.querySelector('canvas'), cx=cv.getContext('2d'), N=72, st=mob?2:1, F=[], cur=0, T=$$('.t',film), bars=$$('.fb i',film);
    var draw=function(){ var k=Math.round(cur*(N-1)/st)*st; k=Math.min(k,N-1); var im=F[k]; for(var d=1;!(im&&im.ok)&&d<N;d++) im=(F[k-d]&&F[k-d].ok&&F[k-d])||(F[k+d]&&F[k+d].ok&&F[k+d]); if(!im) return;
      var W=cv.width,H=cv.height,s=Math.max(W/im.width,H/im.height), w=im.width*s,h=im.height*s, fx=mob?.5+.17*Math.min(1,cur*2):0, x=mob?Math.min(0,Math.max(W-w,W*.5-w*fx)):(W-w)*.94; cx.drawImage(im,x,(H-h)*.5,w,h); };
    var size=function(){ var r=cv.parentNode.getBoundingClientRect(), dp=Math.min(devicePixelRatio||1,mob?2:1.5), hh=mob?.58:1; cv.width=r.width*dp; cv.height=r.height*hh*dp; draw(); };
    var ucitaj=function(){ var red=[]; for(var i=0;i<N;i+=st) red.push(i); if(red[red.length-1]!==N-1) red.push(N-1); red.sort(function(a,b){ return (a%8?1:0)-(b%8?1:0)||a-b; }); var u=0;
      function next(){ if(u>=red.length) return; var k=red[u++], im=new Image(); im.onload=function(){ im.ok=1; if(k===0){ fs.classList.add('rd'); size(); } draw(); next(); }; im.onerror=next; im.src='film/'+('00'+k).slice(-3)+'.webp'; F[k]=im; } for(var j=0;j<6;j++) next(); };
    if(D.readyState==='complete') ucitaj(); else addEventListener('load',ucitaj); addEventListener('resize',size);
    var seg=[[0,.02,.18,.26],[.27,.36,.58,.65],[.66,.76,1.1,1.2]];
    ScrollTrigger.create({trigger:film,start:'top top',end:'bottom bottom',scrub:true,onUpdate:function(s){ P=s.progress; }});
    var P=0, sm=0;
    gsap.ticker.add(function(){ if(Math.abs(P-sm)<.0004&&sm!==0&&sm!==P) sm=P; else if(P===sm&&F.t) return; sm+=(P-sm)*.14; F.t=1;
      /* kamera zastane na etiketi i na ventilu */
      var z=sm; cur=z<.06?0:z<.44?(z-.06)/.38*.5:z<.54?.5:z<.88?.5+(z-.54)/.34*.5:1; draw();
      T.forEach(function(t,i){ var a=seg[i], o=i===0&&z<a[2]?1:z<a[0]?0:z<a[1]?(z-a[0])/(a[1]-a[0]):z<a[2]?1:z<a[3]?1-(z-a[2])/(a[3]-a[2]):0; t.style.opacity=o; t.style.pointerEvents=o>.6?'auto':'none'; t.style.translate='0 '+((z<a[1]&&i?1-o:z>a[2]?o-1:0)*34).toFixed(1)+'px'; });
      [0,.3,.7].forEach(function(a,i){ var e=[.3,.7,1][i]; bars[i].style.setProperty('--f',Math.max(0,Math.min(1,(z-a)/(e-a)))*100+'%'); }); });
    T.forEach(function(t,i){ t.addEventListener('focusin',function(){ if(+t.style.opacity<.6) scrollTo(0,film.offsetTop+(film.offsetHeight-innerHeight)*[0,.49,.95][i]); }); });
    var h=words(film.querySelector('h1'),true); gsap.from(h,{yPercent:112,duration:1.15,stagger:.07,ease:'power4.out',delay:.15}); gsap.from('.t0 p,.t0 .ac',{y:26,opacity:0,duration:1,stagger:.12,delay:.6,ease:ez}); gsap.from(film.querySelector('.fp'),{scale:1.06,duration:2.4,ease:'power2.out',transformOrigin:'60% 80%'});
  }
  /* uvod podstrana */
  var ph=D.querySelector('.ph'); if(ph){ gsap.from(words(ph.querySelector('h1'),true),{yPercent:112,duration:1.05,stagger:.06,ease:'power4.out',delay:.1}); gsap.from($$('p,.ac',ph),{y:24,opacity:0,duration:.95,stagger:.1,delay:.4,ease:ez}); var pi=ph.querySelector('.pi'); if(pi) gsap.from(pi,{clipPath:'inset(0 0 0 100%)',duration:1.3,ease:'power4.inOut'}); }
  $$('.ln').forEach(function(x){ if(x.tagName==='H1'||vis(x)) return; gsap.from(words(x,true),{yPercent:112,duration:1,stagger:.05,ease:'power4.out',scrollTrigger:{trigger:x,start:'top 86%',once:true}}); });
  $$('.rv').forEach(function(x){ if(vis(x)) return; gsap.from(x,{y:32,opacity:0,duration:.9,ease:ez,scrollTrigger:{trigger:x,start:'top 90%',once:true}}); });
  $$('.wr').forEach(function(x){ gsap.fromTo(words(x),{opacity:.22},{opacity:1,stagger:.06,ease:'none',scrollTrigger:{trigger:x,start:'top 82%',end:'bottom 52%',scrub:.4}}); });
  /* slike: blagi paralaks unutar okvira */
  $$('[data-p]').forEach(function(x){ var p=+x.dataset.p/(mob?2:1), top=!!x.closest('.ph'); gsap.fromTo(x,{scale:1+p/50,yPercent:top?0:-p},{yPercent:p,ease:'none',scrollTrigger:{trigger:x.parentNode,start:top?'top top':'top bottom',end:'bottom top',scrub:true}}); });
  var kr=function(x,from,o){ if(vis(x)) return; gsap.fromTo(x,{clipPath:from},Object.assign({clipPath:'inset(0% 0% 0% 0%)',duration:1.3,ease:'power4.inOut',scrollTrigger:{trigger:x,start:'top 82%',once:true},clearProps:'clipPath'},o||{})); };
  $$('.mo3>a').forEach(function(x,i){ kr(x,i%2?'inset(0% 0% 100% 0%)':'inset(100% 0% 0% 0%)',{delay:mob?0:i*.09}); });
  $$('.er figure,.pr figure,.rvi').forEach(function(x){ kr(x,'inset(0% 100% 0% 0%)'); });
  $$('.gx .gs figure').forEach(function(x,i){ kr(x,'inset(100% 0% 0% 0%)',{delay:mob?0:i*.12}); });
  $$('.ex,.wide').forEach(function(x){ var m=mob?5:11; gsap.fromTo(x,{clipPath:'inset(9% '+m+'% 9% '+m+'%)'},{clipPath:'inset(0% 0% 0% 0%)',ease:'none',scrollTrigger:{trigger:x,start:'top 92%',end:'top 12%',scrub:.3}}); });
  if(D.querySelector('.ex img')) gsap.fromTo('.ex img',{scale:1.16},{scale:1,ease:'none',scrollTrigger:{trigger:'.ex',start:'top bottom',end:'bottom 40%',scrub:true}});
  /* sledljivost: linija od tega do smeše */
  $$('.trl').forEach(function(t){ var p=t.querySelector('path'), li=$$('li',t); gsap.fromTo(p,{scaleX:0},{scaleX:1,transformOrigin:'0 50%',ease:'none',scrollTrigger:{trigger:t,start:'top 78%',end:'top 34%',scrub:.4,onUpdate:function(s){ if(!mob) li.forEach(function(l,i){ l.classList.toggle('on',s.progress>=i*.345-.0+(i?0:.005)); }); }}}); if(mob) li.forEach(function(l){ ScrollTrigger.create({trigger:l,start:'top 80%',once:true,onEnter:function(){ l.classList.add('on'); }}); }); });
  /* mapa */
  mw.forEach(function(m){ var r=$$('.md',m), l=$$('.ml',m), go=gsap.timeline({scrollTrigger:{trigger:m,start:'top 76%',once:true}}); go.from(r,{opacity:0,duration:1.2,stagger:.18,ease:'power1.out'}).fromTo(l,{strokeDasharray:600,strokeDashoffset:600},{strokeDashoffset:0,duration:1.6,ease:'power2.inOut'},.5).from($$('.pin circle:not(.pu)',m),{attr:{r:0},duration:.6,stagger:.35,ease:'back.out(2)'},.5).from($$('text',m),{opacity:0,duration:.6,stagger:.35},.7);
    gsap.set($$('.pu',m),{opacity:0}); gsap.fromTo($$('.pu',m),{attr:{r:6},opacity:.4},{attr:{r:26},opacity:0,duration:2.6,delay:1.6,immediateRender:false,repeat:-1,stagger:.6,ease:'power1.out',scrollTrigger:{trigger:m,toggleActions:'play pause resume pause'}}); });
  /* bezbednosni listovi se rašire */
  var dc=D.querySelector('.docs'); if(dc){ var d=$$('img',dc); gsap.from(d[0],{xPercent:62,y:-34,rotation:-3,ease:'none',scrollTrigger:{trigger:dc,start:'top 85%',end:'top 25%',scrub:.5}}); gsap.from(d[1],{xPercent:-62,y:-34,rotation:3,ease:'none',scrollTrigger:{trigger:dc,start:'top 85%',end:'top 25%',scrub:.5}}); }
  /* boce u razmeri izrastaju iz poda */
  if(D.querySelector('.str')) gsap.from('.str button',{y:60,opacity:0,duration:1.1,stagger:.05,ease:ez,scrollTrigger:{trigger:'.str',start:'top 85%',once:true}});
  $$('.gal').forEach(function(g){ gsap.from($$('li',g),{x:90,opacity:0,duration:1.1,stagger:.08,ease:ez,scrollTrigger:{trigger:g,start:'top 80%',once:true}}); });
  $$('.gi').forEach(function(g){ gsap.from($$('li',g),{y:22,opacity:0,duration:.7,stagger:.05,ease:ez,scrollTrigger:{trigger:g,start:'top 84%',once:true}}); });
  addEventListener('load',function(){ ScrollTrigger.refresh(); }); if(D.fonts) D.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
})();
