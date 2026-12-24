/* Pokrivenost: UK ostatak sveta, EU hub Evropa, Indija Azija (odluka 20.11.2026) */
(function(){
  var s=document.getElementById('land'), d=[].slice.call(document.querySelectorAll('.cvs [data-r]'));
  function set(r){ d.forEach(function(x){ var o=x.dataset.r===r; x.classList.toggle('on',o); var b=x.querySelector&&x.querySelector('button'); if(b) b.setAttribute('aria-pressed',o); }); }
  s.addEventListener('change',function(){ if(s.value) set(s.value); });
  d.forEach(function(x){ var t=x.tagName==='LI'?x.querySelector('button'):x; t.addEventListener('click',function(){ var r=x.dataset.r; set(r); if(s.value!==r) s.value=''; }); });
  set('uk');
})();
