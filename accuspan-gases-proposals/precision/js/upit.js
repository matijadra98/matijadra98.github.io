/* Upit: boce dodate u Gas Finderu čuvaju se u pregledaču i čekaju na strani Contact. */
(function(){
  var K='accuspan-enquiry-precision', esc=AG.esc;
  function get(){ try{ return JSON.parse(localStorage.getItem(K))||[]; }catch(e){ return []; } }
  function set(a){ try{ localStorage.setItem(K,JSON.stringify(a)); }catch(e){} badge(); draw(); }
  function badge(){ var a=get(); document.querySelectorAll('[data-qn]').forEach(function(b){ b.hidden=!a.length; var n=a.reduce(function(s,l){ return s+(+l.q||1); },0); b.textContent=n; b.setAttribute('aria-label',n+' in your enquiry'); }); }
  window.AGQ={
    get:get,
    has:function(l){ return get().some(function(x){ return x.c===l.c&&x.g===l.g; }); },
    add:function(l){ var a=get(), i=a.findIndex(function(x){ return x.c===l.c&&x.g===l.g; }); if(i<0){ l.q=1; a.push(l); set(a); } },
    remove:function(l){ set(get().filter(function(x){ return !(x.c===l.c&&x.g===l.g); })); }
  };
  function draw(){
    var box=document.getElementById('qlines'); if(!box) return;
    var a=get();
    box.innerHTML=a.length?a.map(function(x,i){
      return '<li><div><b>'+esc(x.c)+'</b><span>'+esc(x.g)+'</span></div>'+
        '<label>Quantity<input type="number" min="1" inputmode="numeric" value="'+(+x.q||1)+'" data-i="'+i+'"></label>'+
        '<button type="button" data-rm="'+i+'" aria-label="Remove '+esc(x.c)+', '+esc(x.g)+'">Remove</button></li>';
    }).join(''):'<li class="qempty"><p>No cylinders added yet. Pick a gas in the <a href="products.html#finder">Gas Finder</a>, or just describe what you need in the form.</p></li>';
  }
  var box=document.getElementById('qlines');
  if(box){
    box.addEventListener('change',function(e){ var i=e.target.dataset.i; if(i===undefined) return; var a=get(); a[i].q=Math.max(1,parseInt(e.target.value,10)||1); set(a); });
    box.addEventListener('click',function(e){ var i=e.target.dataset.rm; if(i===undefined) return; var a=get(); a.splice(+i,1); set(a); var f=document.getElementById('qf'); (box.querySelector('button')||f.querySelector('input')).focus(); });
  }
  var f=document.getElementById('qf');
  if(f) f.addEventListener('submit',function(e){
    e.preventDefault();
    var bad=null;
    f.querySelectorAll('[required]').forEach(function(i){
      var ok=i.value.trim()&&(i.type!=='email'||/^\S+@\S+\.\S+$/.test(i.value.trim()));
      i.setAttribute('aria-invalid',String(!ok));
      var m=i.parentNode.querySelector('.err'); if(m) m.hidden=ok;
      if(!ok&&!bad) bad=i;
    });
    var out=document.getElementById('qout');
    if(bad){ bad.focus(); out.hidden=true; return; }
    out.hidden=false;
    out.innerHTML='<p>This is a design mock-up, so nothing has been sent.</p><pre></pre>';
    var a=get();
    out.querySelector('pre').textContent=(a.length?a.map(function(x){ return x.q+' × '+x.c+', '+x.g; }).join('\n')+'\n\n':'')+
      Array.prototype.map.call(f.querySelectorAll('input,textarea'),function(i){ return i.value.trim()?i.name+': '+i.value.trim():''; }).filter(Boolean).join('\n');
    out.focus();
  });
  badge(); draw();
})();
