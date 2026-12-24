(function(){
  var li=[].slice.call(document.querySelectorAll('.in li')), im=document.querySelectorAll('.ini img');
  function on(k){ li.forEach(function(l,i){ l.classList.toggle('on',i===k); l.querySelector('button').setAttribute('aria-expanded',i===k); im[i].classList.toggle('on',i===k); }); }
  li.forEach(function(l,k){ l.querySelector('button').addEventListener('click',function(){ on(k); }); });
  if(MIRNO||!document.querySelector('.hero')) return;
  gsap.from('.hi img',{scale:1.12,duration:2.4,ease:'power2.out'}); gsap.from('.hero h1,.hero p',{y:40,opacity:0,duration:1,stagger:.14,ease:'power3.out',delay:.1});
  gsap.to('.hi',{yPercent:14,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
  var p=document.querySelector('.ln'), L=p.getTotalLength(); gsap.fromTo(p,{strokeDasharray:L,strokeDashoffset:L},{strokeDashoffset:0,ease:'none',scrollTrigger:{trigger:'.mapw',start:'top 80%',end:'center 60%',scrub:.6}});
  gsap.to('.pu',{attr:{r:40},opacity:0,duration:2,repeat:-1,stagger:.5,ease:'power1.out'});
})();
