/* meni, linkovi iz Gas Findera, pojavljivanje na skrol */
(function(){
  var b=document.querySelector('.mt'), n=document.getElementById('mn');
  function set(o){ document.body.classList.toggle('mo',o); b.setAttribute('aria-expanded',o); b.textContent=o?'Close':'Menu'; document.querySelectorAll('main,footer,.skip,.logo').forEach(function(x){ x.inert=o; }); }
  if(b){ b.addEventListener('click',function(){ set(!document.body.classList.contains('mo')); });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&document.body.classList.contains('mo')){ set(false); b.focus(); } });
    n.addEventListener('click',function(e){ if(e.target.closest('a')&&document.body.classList.contains('mo')) set(false); });
    matchMedia('(min-width:1101px)').addEventListener('change',function(m){ if(m.matches) set(false); }); }
  /* telefon: posle izbora gasa rezultat dolazi na ekran */
  var gs=document.getElementById('gases');
  if(gs) gs.addEventListener('click',function(e){ var x=e.target.closest('[data-g]'); if(!x||!matchMedia('(max-width:820px)').matches) return;
    setTimeout(function(){ var y=gs.querySelector('[aria-pressed=true]'); if(y) gs.scrollLeft=y.offsetLeft-gs.offsetLeft-22; var t=document.getElementById('refine'); if(t.hidden) t=document.getElementById('out'); scrollTo({top:t.getBoundingClientRect().top+scrollY-150,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}); },60); });
  window.MIRNO=matchMedia('(prefers-reduced-motion:reduce)').matches||/static/.test(location.search)||!window.gsap;
  if(MIRNO) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray('.rv').forEach(function(x){ if(x.getBoundingClientRect().top<innerHeight) return; gsap.from(x,{y:36,opacity:0,duration:.8,ease:'power3.out',scrollTrigger:{trigger:x,start:'top 88%',once:true}}); });
})();
