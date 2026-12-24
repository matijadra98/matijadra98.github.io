(function(){
  if(MIRNO||!document.querySelector('.hero')) return;
  gsap.from('.hi img',{scale:1.07,duration:2.2,ease:'power2.out',transformOrigin:'80% 90%'});
  gsap.from('.hero h1,.hero p',{y:34,opacity:0,duration:.9,stagger:.12,ease:'power3.out'});
  gsap.matchMedia().add('(min-width:1101px)',function(){
    gsap.from('.anc',{y:180,ease:'none',scrollTrigger:{trigger:'.anb',start:'top bottom',end:'top 20%',scrub:.6}});
    gsap.utils.toArray('.cl').forEach(function(c){ var t=gsap.timeline({scrollTrigger:{trigger:c,start:'top 78%',once:true}});
      t.from(c.querySelector('i'),{scaleX:0,transformOrigin:c.matches('.c1,.c3')?'100% 50%':'0 50%',duration:.7,ease:'power2.inOut'}).from(c.querySelectorAll('h3,p'),{opacity:0,y:14,duration:.5,stagger:.08},.1); });
  });
})();
