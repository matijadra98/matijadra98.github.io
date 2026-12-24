(function(){
  if(MIRNO||!document.querySelector('.hero')) return;
  gsap.from('.hi img',{opacity:0,scale:1.05,duration:2.2,ease:'power2.out',transformOrigin:'80% 90%'});
  gsap.from('.hero h1,.hero p,.hero .lk',{y:30,opacity:0,duration:1,stagger:.13,ease:'power3.out',delay:.25});
  gsap.fromTo('.ind figure img',{yPercent:-10},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.ind figure',start:'top bottom',end:'bottom top',scrub:true}});
})();
