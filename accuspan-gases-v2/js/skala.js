/* Boce nacrtane u razmeri, po visini i prečniku iz tabela NRC i HPC. */
(function(){
  /* x = leva ivica, y = pod, k = px po mm */
  AG.draw=function(c,x,y,k){
    var h=c.h*k, w=c.d*k, hpc=!!c.m, top=y-h;
    var fill=c.m==='Steel'?'#757C84':c.m?'#C9CED3':c.id==='103DS'?'#8D949B':'#E9EBED';
    var neck=hpc?Math.min(h*.2,125*k):24*k, sh=hpc?w*.42:w*.34, by=top+neck, r=hpc?w*.08:w*.14, cx=x+w/2, nw=w*(hpc?.2:.34);
    var body='M'+(cx-nw/2)+' '+by+' C'+(x+w*.1)+' '+by+' '+x+' '+(by+sh*.5)+' '+x+' '+(by+sh)+' V'+(y-r)+' Q'+x+' '+y+' '+(x+r)+' '+y+' H'+(x+w-r)+' Q'+(x+w)+' '+y+' '+(x+w)+' '+(y-r)+' V'+(by+sh)+' C'+(x+w)+' '+(by+sh*.5)+' '+(x+w*.9)+' '+by+' '+(cx+nw/2)+' '+by+' Z';
    var sw=Math.max(2,w*.075), gw=w*.56, gh=neck*.92, rr=w*.12;
    var v=hpc?'<rect x="'+(cx-w*.08)+'" y="'+(top+gh*.34)+'" width="'+(w*.16)+'" height="'+(neck-gh*.3)+'" fill="#9A8250"/><rect x="'+(cx-w*.13)+'" y="'+(top+gh*.36)+'" width="'+(w*.26)+'" height="'+(gh*.2)+'" rx="'+(w*.03)+'" fill="#3A3E43"/><path d="M'+(cx-gw/2+w*.05)+' '+(by+w*.06)+' L'+(cx-gw/2)+' '+(top+rr+sw/2)+' Q'+(cx-gw/2)+' '+(top+sw/2)+' '+(cx-gw/2+rr)+' '+(top+sw/2)+' H'+(cx+gw/2-rr)+' Q'+(cx+gw/2)+' '+(top+sw/2)+' '+(cx+gw/2)+' '+(top+rr+sw/2)+' L'+(cx+gw/2-w*.05)+' '+(by+w*.06)+'" fill="none" stroke="#2A2D31" stroke-width="'+sw+'"/>'
      :'<rect x="'+(cx-nw/2)+'" y="'+top+'" width="'+nw+'" height="'+(neck+1)+'" rx="'+(nw*.12)+'" fill="'+(c.id==='12DA'?'#fff':'#AEB4BA')+'" stroke="#8D949B" stroke-width=".7"/>';
    return v+'<path d="'+body+'" fill="'+fill+'"/><path d="'+body+'" fill="url(#cyl)"/>'+
      '<rect x="'+(x+w*.14)+'" y="'+(by+sh*1.25)+'" width="'+(w*.5)+'" height="'+(Math.min(h*.26,w*1.3))+'" fill="#fff"/><rect x="'+(x+w*.2)+'" y="'+(by+sh*1.25+w*.12)+'" width="'+(w*.3)+'" height="'+(w*.09)+'" fill="#C8202F"/>';
  };
  var DEFS='<defs><linearGradient id="cyl"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".28" stop-color="#fff" stop-opacity=".32"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>';
  document.querySelectorAll('[data-draw]').forEach(function(d){ var c=AG.nrc.concat(AG.hpc).find(function(x){ return x.id===d.dataset.draw; }); d.innerHTML='<svg viewBox="0 0 '+(c.d+20)+' '+(c.h+10)+'" role="img" aria-label="Drawing of the '+c.id+' cylinder">'+DEFS+AG.draw(c,10,c.h+5,1)+'</svg>'; });
  var host=document.getElementById('scale'); if(!host) return;
  var K=.352, W=1184, H=640, Y=590, x=54, all=AG.nrc.concat(AG.hpc), s='';
  s+=DEFS;
  [500,1000,1500].forEach(function(m){ s+='<line x1="44" x2="'+W+'" y1="'+(Y-m*K)+'" y2="'+(Y-m*K)+'" stroke="#D3D7DB"/><text x="0" y="'+(Y-m*K+5)+'" class="ax">'+(m/1000)+' m</text>'; });
  s+='<line x1="0" x2="'+W+'" y1="'+Y+'" y2="'+Y+'" stroke="#1C1E21" stroke-width="2"/>';
  var tot=all.reduce(function(a,c){ return a+c.d*K; },0), gap=(W-x-8-tot-30)/(all.length-1);
  all.forEach(function(c,i){
    if(i===6) x+=30;
    var w=c.d*K;
    s+='<g class="cy" role="button" tabindex="0" data-i="'+i+'" aria-label="'+c.id+', '+c.h+' by '+c.d+' millimetres"><rect class="hit" x="'+(x-gap/2)+'" y="'+(Y-Math.max(c.h*K,60)-14)+'" width="'+(w+gap)+'" height="'+(Math.max(c.h*K,60)+58)+'"/>'+AG.draw(c,x,Y,K)+'<text x="'+(x+w/2)+'" y="'+(Y+28)+'" class="lb">'+c.id+'</text></g>';
    x+=w+gap;
  });
  host.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="group" aria-label="The cylinder range drawn to scale">'+s+'</svg>';
  var info=document.getElementById('scaleinfo');
  function pick(i){
    var c=all[i];
    host.querySelectorAll('.cy').forEach(function(g,j){ g.classList.toggle('on',j===i); g.setAttribute('aria-pressed',j===i); });
    info.innerHTML='<b>'+c.id+'</b><dl><div><dt>Type</dt><dd>'+(c.m?c.m+', refillable':'Non-refillable')+'</dd></div><div><dt>Gas volume</dt><dd>'+c.vol.toLocaleString('en-GB')+' ltr</dd></div><div><dt>Pressure</dt><dd>'+c.bar+' bar</dd></div><div><dt>Height × diameter</dt><dd>'+c.h+' × '+c.d+' mm</dd></div><div><dt>Weight</dt><dd>'+c.kg+' kg</dd></div></dl><a class="more" href="'+(c.m?'high-pressure-refillable-cylinders':'non-refillable-cylinders')+'.html">See the '+(c.m?'HPC':'NRC')+' range</a>';
  }
  host.addEventListener('click',function(e){ var g=e.target.closest('.cy'); if(g) pick(+g.dataset.i); });
  host.addEventListener('keydown',function(e){ var g=e.target.closest('.cy'); if(g&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); pick(+g.dataset.i); } });
  var small=host.scrollWidth>host.clientWidth+4;
  pick(small?10:3);
  if(small){ var on=host.querySelector('.cy.on').getBoundingClientRect(), h=host.getBoundingClientRect(); host.scrollLeft+=on.left-h.left-h.width*.62; }
})();
