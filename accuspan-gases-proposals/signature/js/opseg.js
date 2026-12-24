/* Opseg u razmeri: podaci iz tabela NRC i HPC (gasovi.js) */
(function(){
  var all=AG.nrc.concat(AG.hpc), b=[].slice.call(document.querySelectorAll('.str button')), box=document.getElementById('sti');
  function pick(id){ var c=all.find(function(x){ return x.id===id; }); b.forEach(function(x){ x.setAttribute('aria-pressed',x.dataset.c===id); });
    box.innerHTML='<b>'+c.id+'</b><dl>'+[['Type',c.m?c.m+', refillable':'Non-refillable'],['Gas volume',c.vol.toLocaleString('en-GB')+' ltr'],['Pressure',c.bar+' bar'],['Height × diameter',c.h+' × '+c.d+' mm'],['Weight',c.kg+' kg']].map(function(x){ return '<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>'; }).join('')+'</dl><a class="lk" href="'+(c.m?'high-pressure-refillable':'non-refillable')+'-cylinders.html">'+(c.m?'HPC':'NRC')+' range</a>'; }
  b.forEach(function(x){ x.addEventListener('click',function(){ pick(x.dataset.c); }); }); pick('112DA');
  var s=document.querySelector('.sts'), x=b.find(function(y){ return y.dataset.c==='112DA'; }); addEventListener('load',function(){ if(s.scrollWidth>s.clientWidth+4) s.scrollLeft+=x.getBoundingClientRect().left-24; });
})();
