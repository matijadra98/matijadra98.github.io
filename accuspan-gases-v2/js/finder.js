/* Gas Finder: gas → boce koje ga drže, rok trajanja, regulator, tolerancija na traženoj koncentraciji. */
(function(){
  var $=function(i){ return document.getElementById(i); }, chem=AG.chem, esc=AG.esc;
  var st={gas:null,type:'all'}, more=false, SHOW=12;
  var q=new URLSearchParams(location.search);

  function chips(){
    $('gases').innerHTML=AG.gases.map(function(g,i){
      return '<li'+(i>=SHOW&&!more&&g.id!==st.gas?' hidden':'')+'><button type="button" data-g="'+g.id+'" aria-pressed="'+(g.id===st.gas)+'">'+
        (g.f?'<b>'+chem(g.f)+'</b>':'')+'<span>'+g.name+'</span></button></li>';
    }).join('')+(more?'':'<li><button type="button" class="more" data-more>'+(AG.gases.length-SHOW)+' more</button></li>');
  }
  function ppm(){ var v=parseFloat($('conc').value.replace(',','.')); if(!(v>0)) return null; return $('unit').value==='%'?v*10000:v; }
  function concText(){ var v=parseFloat($('conc').value.replace(',','.')); return v>0?' '+v+($('unit').value==='%'?'%':' ppm'):''; }
  function line(g){ return g.name+concText()+($('bal').value?', balance '+$('bal').value:''); }

  function bar(m){ return m?'<div class="life"><b>'+m+' months</b><i style="--w:'+(m/60*100)+'%"></i></div>':'<div class="life no">Ask us</div>'; }
  function add(c,g){ var l={c:c,g:line(g)}, on=AGQ.has(l); return '<button type="button" class="qadd'+(on?' on':'')+'" data-add="'+esc(c)+'" aria-pressed="'+on+'">'+(on?'Added':'Add to enquiry')+'</button>'; }

  function row(img,name,sub,spec,m,use,c,g){
    return '<li class="frow"><div class="fim">'+img+'</div><div class="fnm"><b>'+name+'</b><span>'+sub+'</span></div><div class="fsp">'+spec+'</div>'+bar(m)+'<div class="fus">'+use+'</div><div class="fac">'+add(c,g)+'</div></li>';
  }
  function thumb(c){ return c.img?'<img src="slike/'+c.img+'" alt="" width="450" height="598" loading="lazy">':AG.draw?'<svg viewBox="0 0 '+(c.d+20)+' '+(c.h+10)+'" aria-hidden="true">'+AG.draw(c,10,c.h+5,1)+'</svg>':''; }

  function render(){
    var g=AG.gases.find(function(x){ return x.id===st.gas; }), out=$('out'), p=ppm();
    $('refine').hidden=!g||!!g.multi;
    if(!g){ out.innerHTML='<p class="fhint">Pick a gas to see which cylinders hold it, how long the mixture lasts and which regulator fits.</p>'; return; }
    if(g.multi){
      out.innerHTML='<div class="fnone"><h2>Quad and quint mixtures are made to order</h2><p>For example H<sub>2</sub>S, SO<sub>2</sub>, CH<sub>4</sub>, CO, CO<sub>2</sub> and O<sub>2</sub> in N<sub>2</sub>. Shelf life depends on what is in the mixture, so we confirm it with your quote. Tell us the gases and concentrations your detector needs.</p><a class="btn btn-primary" href="contactus.html?mix=1">Request a mixture</a></div>'; return;
    }
    var warn=[], nrc=Object.assign({},g.nrc), a=g.a, s=g.s;
    if(p){
      var lim=(g.max&&p>g.max)||(g.min&&p<g.min);
      if(lim){ warn.push('Our non-refillable shelf-life table for '+g.name.toLowerCase()+' covers '+(g.min?g.min+' ppm to 1%':'up to 1%')+'. Outside that range, ask us and we will confirm.'); Object.keys(nrc).forEach(function(k){ nrc[k]=null; }); }
      else if(g.min12&&p<g.min12&&nrc['12DA']){ warn.push('Below '+g.min12+' ppm the 12DA is not listed for '+g.name.toLowerCase()+'.'); delete nrc['12DA']; }
      if(g.minh&&p<g.minh){ warn.push('Refillable cylinders are listed for '+g.name.toLowerCase()+' from '+g.minh+' ppm.'); a=s=undefined; }
    }
    var tol='';
    if(p){ var t=AG.tol(p); tol=p>1e6?'<p class="ftol">That is above 100%. Check the figure and the unit.</p>':t?'<p class="ftol">At'+concText()+', mixture tolerance is <b>'+t+'%</b> and certified accuracy <b>1%</b>.</p>':'<p class="ftol">Our tolerance table starts at 1 ppm. For anything lower, ask us.</p>'; }
    var rows=[];
    if(st.type!=='hpc') AG.nrc.forEach(function(c){
      if(!(c.id in nrc)) return;
      rows.push(row(thumb(c),c.id,'Non-refillable',c.vol+' ltr of gas at '+c.bar+' bar<small>'+c.h+' × '+c.d+' mm, '+c.kg+' kg</small>',nrc[c.id],
        c.id==='12DA'?'Aerosol flow controller':'FF100, ODFR or Variflow, C10 valve',c.id,g));
    });
    if(st.type!=='nrc') [['Aluminium',a,'AL'],['Steel',s,'ST']].forEach(function(x){
      if(x[1]===undefined||(x[1]===null&&x[0]==='Steel')) return;
      var c=AG.hpc.find(function(h){ return h.id==='10'+x[2]; });
      rows.push(row(thumb(c),x[0],'Refillable'+(x[0]==='Steel'&&g.re?', mainly for non-reactive gases':''),
        '<label class="fsize">Size<select data-size="'+x[2]+'" aria-label="'+x[0]+' cylinder size">'+[5,10,20,50].map(function(w){ return '<option value="'+w+x[2]+'"'+(w===10?' selected':'')+'>'+w+' ltr, '+(w*150)+' ltr of gas</option>'; }).join('')+'</select></label>',
        x[1],(g.re?'Stainless steel':'Brass')+' regulator, BS, CGA or DIN valve','10'+x[2],g));
    });
    if(st.type!=='nrc'&&s===null&&a!==null) warn.push('Steel is not listed for '+g.name.toLowerCase()+'.');
    if(st.type!=='nrc'&&g.hnote) warn.push(g.hnote.replace('SO2','SO<sub>2</sub>'));
    if(!Object.keys(g.nrc).length&&st.type!=='hpc') warn.push(g.name+' is not listed in non-refillable cylinders.');
    out.innerHTML='<div class="fbar"><h2 id="fh">'+g.name+(rows.length?' in '+rows.length+(rows.length===1?' cylinder type':' cylinder types'):'')+'</h2>'+tol+'</div>'+
      (warn.length?'<p class="fwarn">'+warn.join(' ')+'</p>':'')+
      (rows.length?'<div class="fhead" aria-hidden="true"><span></span><span>Cylinder</span><span>Contents and size</span><span>Shelf life, up to 60 months</span><span>Use with</span><span></span></div><ul class="frows">'+rows.join('')+'</ul>':
        '<div class="fnone"><p>Nothing in our tables matches. We make bespoke mixtures, so tell us what you need.</p><a class="btn btn-primary" href="contactus.html">Ask us</a></div>');
    tray();
  }
  function tray(){ var n=AGQ.get().length; $('tray').classList.toggle('up',n>0); $('trayn').textContent=n+(n===1?' cylinder':' cylinders')+' in your enquiry'; }
  function url(){ var u=new URLSearchParams(); if(st.gas) u.set('gas',st.gas); if($('conc').value) u.set('c',$('conc').value+($('unit').value==='%'?'%':'')); history.replaceState(null,'','?'+u); }

  $('gases').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    if('more' in b.dataset){ more=true; chips(); $('gases').querySelectorAll('button')[SHOW].focus(); return; }
    st.gas=b.dataset.g; chips(); render(); url();
    var n=$('gases').querySelector('[data-g="'+st.gas+'"]'); if(n) n.focus({preventScroll:true});
  });
  ['conc','unit','bal'].forEach(function(i){ $(i).addEventListener('input',function(){ render(); url(); }); });
  $('type').addEventListener('change',function(){ st.type=this.value; render(); });
  $('refine').addEventListener('submit',function(e){ e.preventDefault(); });
  $('out').addEventListener('change',function(e){ var s=e.target.dataset.size; if(!s) return; var b=e.target.closest('.frow').querySelector('.qadd'), g=AG.gases.find(function(x){ return x.id===st.gas; }); b.outerHTML=add(e.target.value,g); });
  $('out').addEventListener('click',function(e){
    var b=e.target.closest('[data-add]'); if(!b) return;
    var g=AG.gases.find(function(x){ return x.id===st.gas; }), l={c:b.dataset.add,g:line(g)};
    if(AGQ.has(l)) AGQ.remove(l); else AGQ.add(l);
    var on=AGQ.has(l); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); b.textContent=on?'Added':'Add to enquiry'; tray();
  });
  var g0=q.get('gas'), c0=q.get('c');
  if(g0&&AG.gases.some(function(g){ return g.id===g0; })) st.gas=g0;
  if(c0){ $('unit').value=/%$/.test(c0)?'%':'ppm'; $('conc').value=c0.replace('%',''); }
  chips(); render(); tray();
})();
