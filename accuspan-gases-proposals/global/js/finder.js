/* Gas Finder: gas → boce koje ga drže, rok trajanja, regulator, tolerancija na traženoj koncentraciji. */
(function(){
  var $=function(i){ return document.getElementById(i); }, chem=AG.chem, esc=AG.esc;
  var st={gas:'h2s',type:'all',AL:10,ST:10}, more=false, SHOW=12;
  var q=new URLSearchParams(location.search);

  function chips(){
    $('gases').innerHTML=AG.gases.map(function(g,i){
      return '<li'+(i>=SHOW&&!more&&g.id!==st.gas?' hidden':'')+'><button type="button" data-g="'+g.id+'" aria-pressed="'+(g.id===st.gas)+'">'+
        (g.f?'<b>'+chem(g.f)+'</b>':'')+'<span>'+g.name+'</span></button></li>';
    }).join('')+(more?'':'<li><button type="button" class="more" data-more>'+(AG.gases.length-SHOW)+' more</button></li>');
  }
  /* 1,000 = hiljadu; 2,5 = dva i po; ostalo što nije broj se odbija */
  function num(s){ s=String(s).trim().replace(/\s+/g,''); if(/^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(s)) s=s.replace(/,/g,''); else if(/^\d+,\d+$/.test(s)) s=s.replace(',','.'); return /^\d*\.?\d+$|^\d+\.$/.test(s)?parseFloat(s):NaN; }
  function ppm(){ var v=num($('conc').value); if(!(v>0)) return null; return $('unit').value==='%'?v*10000:v; }
  function concText(){ var v=num($('conc').value); return v>0?' '+v.toLocaleString('en-GB',{maximumFractionDigits:6})+($('unit').value==='%'?'%':' ppm'):''; }
  function line(g){ return g.name+concText()+($('bal').value&&ppm()!==1e6?', balance '+$('bal').value:''); }

  function bar(m){ return m?'<div class="life"><b>'+m+' months</b><i style="--w:'+(m/60*100)+'%"></i></div>':'<div class="life no">Shelf life on request</div>'; }
  function add(c,g){ var l={c:c,g:line(g)}, on=AGQ.has(l); return '<button type="button" class="qadd'+(on?' on':'')+'" data-add="'+esc(c)+'" aria-pressed="'+on+'">'+(on?'Added':'Add to enquiry')+'</button>'; }

  function row(img,name,sub,spec,m,use,c,g){
    return '<li class="frow"><div class="fim">'+img+'</div><div class="fnm"><b>'+name+'</b><span>'+sub+'</span></div><div class="fsp">'+spec+'</div>'+bar(m)+'<div class="fus">'+use+'</div><div class="fac">'+add(c,g)+'</div></li>';
  }
  function thumb(c){ return c.img?'<img src="slike/'+c.img+'" alt="" width="250" height="1000" loading="lazy">':AG.draw?'<svg viewBox="0 0 '+(c.d+20)+' '+(c.h+10)+'" aria-hidden="true">'+AG.draw(c,10,c.h+5,1)+'</svg>':''; }

  /* mešavina: polazi od sastava sa etikete boce 60DA/112DA na sajtu (H2S 25 ppm, CO 100 ppm, CH4 2.2%, O2 18%, ostatak N2) */
  var mix={r:[['H2S','25','ppm'],['CO','100','ppm'],['CH4','2.2','%'],['O2','18','%']],b:'N2',c:''}, MG=['H2S','CO','CH4','O2','SO2','CO2','C3H8','C5H10','H2','NH3','NO','NO2'];
  function mixer(out){
    var opt=function(v,t,s){ return '<option value="'+v+'"'+(v===s?' selected':'')+'>'+t+'</option>'; };
    out.innerHTML='<div class="mixer"><h2>Quad and quint mixtures</h2><p>This is the mixture on the label of our 112DA. Change it to match your detector.</p><ul>'+mix.r.map(function(r,i){
      return '<li><select data-m="'+i+'" data-k="0" aria-label="Component '+(i+1)+'">'+MG.map(function(g){ return opt(g,g,r[0]); }).join('')+'</select><div class="lvl"><input data-m="'+i+'" data-k="1" inputmode="decimal" autocomplete="off" value="'+esc(r[1])+'" aria-label="Concentration of '+r[0]+'"><select data-m="'+i+'" data-k="2" aria-label="Unit">'+opt('ppm','ppm',r[2])+opt('%','% vol',r[2])+'</select></div><button type="button" data-mrm="'+i+'" aria-label="Remove '+r[0]+'">Remove</button></li>';
    }).join('')+'</ul>'+(mix.r.length<6?'<button type="button" class="madd" data-madd>Add a component</button>':'')+
    '<div class="mend"><div><label for="mb">Balance gas</label><select id="mb">'+opt('N2','Nitrogen',mix.b)+opt('air','Air',mix.b)+'</select></div><div><label for="mc">Cylinder</label><select id="mc">'+opt('','Not sure, please advise',mix.c)+['12DA','34DA','60DA','112DA','5DAI','375DA'].map(function(c){ return opt(c,c+', non-refillable',mix.c); }).join('')+AG.hpc.map(function(c){ return opt(c.id,c.id+', refillable',mix.c); }).join('')+'</select></div><button type="button" class="btn btn-primary" data-mok>Add to enquiry</button></div><p class="mmsg" id="mmsg" role="status"></p><p>Shelf life depends on what is in the mixture, so we confirm it with your quote.</p></div>';
  }
  function mixAdd(){
    var m=$('mmsg'), sum=0, seen={}, bad='';
    mix.r.forEach(function(r){ var v=num(r[1]); if(!(v>0)) bad=bad||'Enter a concentration for '+r[0]+'.'; else sum+=r[2]==='%'?v:v/10000; if(seen[r[0]]) bad=bad||r[0]+' is listed twice.'; seen[r[0]]=1; });
    if(!mix.r.length) bad='Add at least one component.';
    if(!bad&&sum>=100) bad='The components add up to 100% or more. Check the figures and units.';
    if(bad){ m.textContent=bad; m.classList.add('bad'); return; }
    var has=function(a){ return mix.r.some(function(r){ return a.indexOf(r[0])>-1; }); }, risk=has(['CH4','C3H8','C5H10','H2'])&&(has(['O2'])||mix.b==='air');
    if(mix.b==='air'&&has(['O2'])){ m.textContent='Air already contains oxygen. Choose nitrogen as the balance gas, or remove O2.'; m.classList.add('bad'); return; }
    var l={c:mix.c||'Cylinder to advise',g:mix.r.map(function(r){ return r[0]+' '+num(r[1]).toLocaleString('en-GB',{maximumFractionDigits:6})+(r[2]==='%'?'%':' ppm'); }).join(', ')+', balance '+(mix.b==='air'?'air':'N2')}, had=AGQ.has(l);
    AGQ.add(l); m.classList.remove('bad'); m.textContent=(had?'Already in your enquiry: ':'Added: ')+l.g+'.'+(risk?' Flammable gas with oxygen or air: we confirm what can be supplied with your quote.':''); tray();
  }

  function render(){
    var g=AG.gases.find(function(x){ return x.id===st.gas; }), out=$('out'), p=ppm();
    $('refine').hidden=!g||!!g.multi;
    if(!g){ out.innerHTML='<p class="fhint">Pick a gas to see which cylinders hold it, how long the mixture lasts and which regulator fits.</p>'; return; }
    if(g.multi){
      mixer(out); tray(); return;
    }
    var warn=[], nrc=Object.assign({},g.nrc), a=g.a, s=g.s;
    if(p){
      var lim=(g.max&&p>g.max)||(g.min&&p<g.min);
      if(lim){ warn.push('Our non-refillable shelf-life table for '+g.name.toLowerCase()+' covers '+(g.min?g.min+' ppm to 1%':'up to 1%')+'. Outside that range, ask us and we will confirm.'); Object.keys(nrc).forEach(function(k){ nrc[k]=null; }); }
      else if(g.min12&&p<g.min12&&nrc['12DA']){ warn.push('Below '+g.min12+' ppm the 12DA is not listed for '+g.name.toLowerCase()+'.'); delete nrc['12DA']; }
      if(g.minh&&p<g.minh){ warn.push('Refillable cylinders are listed for '+g.name.toLowerCase()+' from '+g.minh+' ppm.'); a=s=undefined; }
    }
    var tol='';
    if(p&&p<1e6){ var t=AG.tol(p); tol=t?'<p class="ftol">At'+concText()+', mixture tolerance is <b>'+t+'%</b> and certified accuracy <b>1%</b>.</p>':'<p class="ftol">Our tolerance table starts at 1 ppm. For anything lower, ask us.</p>'; }
    if($('conc').value.trim()&&!p){ out.innerHTML='<div class="fnone"><h2>Check the concentration</h2><p>Enter a number above zero, for example 25.</p></div>'; return; }
    if(p>1e6){ out.innerHTML='<div class="fnone"><h2>Check the concentration</h2><p>'+esc(concText().trim())+' is above 100%. Check the figure and the unit.</p></div>'; return; }
    if(g.fl&&$('bal').value==='Air'&&p!==1e6) warn.push('Flammable gas in air: we confirm what can be supplied with your quote.');
    var rows=[];
    if(st.type!=='hpc') AG.nrc.forEach(function(c){
      if(!(c.id in nrc)) return;
      rows.push(row(thumb(c),c.id,'Non-refillable',c.vol+' ltr of gas at '+c.bar+' bar<small>'+c.h+' × '+c.d+' mm, '+c.kg+' kg</small>',nrc[c.id],
        c.id==='12DA'?'Aerosol flow controller':'FF100, ODFR or Variflow, C10 valve',c.id,g));
    });
    if(st.type!=='nrc') [['Aluminium',a,'AL'],['Steel',s,'ST']].forEach(function(x){
      if(x[1]===undefined||(x[1]===null&&x[0]==='Steel')) return;
      var c=AG.hpc.find(function(h){ return h.id===st[x[2]]+x[2]; });
      rows.push(row(thumb(c),x[0],'Refillable'+(x[0]==='Steel'&&g.re?', mainly for non-reactive gases':''),
        '<label class="fsize">Size<select data-size="'+x[2]+'" aria-label="'+x[0]+' cylinder size">'+[5,10,20,50].map(function(w){ return '<option value="'+w+x[2]+'"'+(w===st[x[2]]?' selected':'')+'>'+w+' ltr, '+(w*150)+' ltr of gas</option>'; }).join('')+'</select></label>',
        x[1],(g.re?'Stainless steel':'Brass')+' regulator, BS, CGA or DIN valve',st[x[2]]+x[2],g));
    });
    if(st.type!=='nrc'&&s===null&&a!==null) warn.push('Steel is not listed for '+g.name.toLowerCase()+'.');
    if(st.type!=='nrc'&&g.hnote) warn.push(g.hnote.replace('SO2','SO<sub>2</sub>'));
    if(!Object.keys(g.nrc).length&&st.type!=='hpc') warn.push(g.name+' is not listed in non-refillable cylinders.');
    if(st.type!=='nrc'&&a===undefined&&s===undefined&&!(g.minh&&p&&p<g.minh)) warn.push(g.name+' is not listed in refillable cylinders.');
    out.innerHTML='<div class="fbar"><h2 id="fh">'+g.name+(rows.length?' in '+rows.length+(rows.length===1?' cylinder type':' cylinder types'):'')+'</h2>'+tol+'</div>'+
      (warn.length?'<p class="fwarn">'+warn.join(' ')+'</p>':'')+
      (rows.length?'<div class="fhead" aria-hidden="true"><span></span><span>Cylinder</span><span>Contents and size</span><span>Shelf life, up to 60 months</span><span>Use with</span><span></span></div><ul class="frows">'+rows.join('')+'</ul>':
        '<div class="fnone"><p>Nothing in our tables matches. We make bespoke mixtures, so tell us what you need.</p><a class="btn btn-primary" href="contactus.html">Ask us</a></div>');
    tray();
  }
  function tray(){ var n=AGQ.get().reduce(function(a,l){ return a+(+l.q||1); },0); $('tray').classList.toggle('up',n>0); $('trayn').textContent=n+(n===1?' cylinder':' cylinders')+' in your enquiry'; }
  function url(){ var u=new URLSearchParams(); if(st.gas) u.set('gas',st.gas); if($('conc').value) u.set('c',$('conc').value+($('unit').value==='%'?'%':'')); if($('bal').value) u.set('b',$('bal').value); if(st.type!=='all') u.set('t',st.type); if(st.AL!==10) u.set('al',st.AL); if(st.ST!==10) u.set('st',st.ST); history.replaceState(null,'','?'+u); }

  $('gases').addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    if('more' in b.dataset){ more=true; chips(); $('gases').querySelectorAll('button')[SHOW].focus(); return; }
    st.gas=b.dataset.g; chips(); render(); url();
    var n=$('gases').querySelector('[data-g="'+st.gas+'"]'); if(n) n.focus({preventScroll:true});
  });
  ['conc','unit','bal'].forEach(function(i){ $(i).addEventListener('input',function(){ render(); url(); }); });
  $('type').addEventListener('change',function(){ st.type=this.value; render(); url(); });
  $('refine').addEventListener('submit',function(e){ e.preventDefault(); });
  $('out').addEventListener('input',function(e){ var d=e.target.dataset; if(d.m!==undefined) mix.r[+d.m][+d.k]=e.target.value; else if(e.target.id==='mb') mix.b=e.target.value; else if(e.target.id==='mc') mix.c=e.target.value; });
  $('out').addEventListener('click',function(e){
    var b=e.target.closest('button'), d=b&&b.dataset; if(!d) return;
    if('mok' in d) mixAdd();
    else if('madd' in d){ var u=mix.r.map(function(r){ return r[0]; }); mix.r.push([MG.find(function(g){ return u.indexOf(g)<0; }),'','ppm']); mixer($('out')); var f=$('out').querySelectorAll('.lvl input'); f[f.length-1].focus(); }
    else if(d.mrm!==undefined){ mix.r.splice(+d.mrm,1); mixer($('out')); ($('out').querySelector('[data-madd]')||$('mb')).focus(); }
  });
  $('out').addEventListener('change',function(e){ var s=e.target.dataset.size; if(!s) return; st[s]=parseInt(e.target.value,10); url(); var pic=e.target.closest('.frow').querySelector('.fim img'); if(pic) pic.src='slike/c-'+e.target.value.toLowerCase()+'.webp'; var b=e.target.closest('.frow').querySelector('.qadd'), g=AG.gases.find(function(x){ return x.id===st.gas; }); b.outerHTML=add(e.target.value,g); });
  $('out').addEventListener('click',function(e){
    var b=e.target.closest('[data-add]'); if(!b) return;
    var g=AG.gases.find(function(x){ return x.id===st.gas; }), l={c:b.dataset.add,g:line(g)};
    if(AGQ.has(l)) AGQ.remove(l); else AGQ.add(l);
    var on=AGQ.has(l); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); b.textContent=on?'Added':'Add to enquiry'; tray();
  });
  var g0=q.get('gas'), c0=q.get('c');
  if(g0&&AG.gases.some(function(g){ return g.id===g0; })) st.gas=g0;
  if(c0){ $('unit').value=/%$/.test(c0)?'%':'ppm'; $('conc').value=c0.replace('%',''); }
  if(['Nitrogen','Air'].indexOf(q.get('b'))>-1) $('bal').value=q.get('b');
  ['al','st'].forEach(function(k){ var v=+q.get(k); if([5,10,20,50].indexOf(v)>-1) st[k.toUpperCase()]=v; });
  if(['nrc','hpc'].indexOf(q.get('t'))>-1) $('type').value=st.type=q.get('t');
  chips(); render(); tray();
})();
