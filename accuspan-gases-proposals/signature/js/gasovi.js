/* AccuSpan Gases: podaci za Gas Finder i crtež u razmeri.
   Sve je iz tabela na accuspangases.com (NRC i HPC: opseg boca, rok trajanja, tolerancije), 24.12.2026.
   Rok trajanja u mesecima. a = aluminijum HPC, s = čelik HPC, null = nije u tabeli. */
(function(){
  var ALL=['12DA','34DA','60DA','112DA','103DS','5DAI'], R4=['34DA','60DA','112DA','5DAI'], R3=['34DA','60DA','112DA'];
  function n(list,m){ var o={}; list.forEach(function(c){ o[c]=m; }); return o; }
  function plus12(o){ o['12DA']=12; return o; }
  var inert=function(id,f,name,extra){ return Object.assign({id:id,f:f,name:name,re:false,nrc:n(ALL,60),a:60,s:60},extra||{}); };
  window.AG={
    nrc:[
      {id:'12DA',vol:12,bar:12,h:285,d:74,kg:'0.14',img:'c-12da.webp'},
      {id:'34DA',vol:34,bar:35,h:289,d:76,kg:'0.61',img:'c-34da.webp'},
      {id:'60DA',vol:60,bar:35,h:360,d:90,kg:'1.19',img:'c-60da.webp'},
      {id:'112DA',vol:112,bar:70,h:360,d:90,kg:'1.19',img:'c-112da.webp'},
      {id:'103DS',vol:103,bar:70,h:345,d:83,kg:'1.4',img:'c-103ds.webp'},
      {id:'5DAI',vol:60,bar:120,h:240,d:70,kg:'0.75',img:'c-5dai.webp'}
    ],
    hpc:[
      {id:'5AL',m:'Aluminium',w:5,vol:750,bar:150,h:505,d:150,kg:'8',img:'c-5al.webp'},
      {id:'5ST',m:'Steel',w:5,vol:750,bar:150,h:480,d:140,kg:'9',img:'c-5st.webp'},
      {id:'10AL',m:'Aluminium',w:10,vol:1500,bar:150,h:700,d:175,kg:'14',img:'c-10al.webp'},
      {id:'10ST',m:'Steel',w:10,vol:1500,bar:150,h:690,d:160,kg:'16',img:'c-10st.webp'},
      {id:'20AL',m:'Aluminium',w:20,vol:3000,bar:150,h:990,d:200,kg:'25',img:'c-20al.webp'},
      {id:'20ST',m:'Steel',w:20,vol:3000,bar:150,h:835,d:200,kg:'28',img:'c-20st.webp'},
      {id:'50AL',m:'Aluminium',w:50,vol:7500,bar:150,h:1550,d:250,kg:'57',img:'c-50al.webp'},
      {id:'50ST',m:'Steel',w:50,vol:7500,bar:150,h:1520,d:230,kg:'70',img:'c-50st.webp'}
    ],
    gases:[
      {id:'h2s',f:'H2S',name:'Hydrogen Sulphide',re:true,nrc:plus12(n(R4,24)),a:24,s:24,max:10000,min12:5},
      {id:'multi',f:'',name:'Quad or quint mixture',multi:true},
      {id:'co',f:'CO',name:'Carbon Monoxide',re:false,nrc:n(ALL,60),a:60,s:24},
      {id:'ch4',fl:true,f:'CH4',name:'Methane',re:false,nrc:n(ALL,60),a:60,s:60},
      {id:'so2',f:'SO2',name:'Sulphur Dioxide',re:true,nrc:plus12(n(R4,24)),a:24,s:12,min:10,max:10000},
      {id:'nh3',f:'NH3',name:'Ammonia',re:true,nrc:n(R4,18),a:18,s:12},
      {id:'cl2',f:'Cl2',name:'Chlorine',re:true,nrc:n(R3,9),a:12,s:12,minh:5},
      {id:'no',f:'NO',name:'Nitric Oxide',re:true,nrc:n(R4,18),a:18,s:18,hnote:'Refillable shelf life is for nitric oxide combined with CO and SO2.'},
      {id:'no2',f:'NO2',name:'Nitrogen Dioxide',re:true,nrc:n(R4,12),a:7,s:12},
      {id:'c3h8',fl:true,f:'C3H8',name:'Propane',re:false,nrc:n(ALL,60),a:60,s:60},
      {id:'co2',f:'CO2',name:'Carbon Dioxide',re:false,nrc:n(ALL,60),a:60,s:60},
      inert('h2','H2','Hydrogen',{fl:true}),
      inert('n2','N2','Nitrogen'),
      {id:'hcn',f:'HCN',name:'Hydrogen Cyanide',re:true,nrc:n(R3,12),a:18,s:null},
      {id:'hcl',f:'HCl',name:'Hydrogen Chloride',re:true,nrc:n(R4,12),a:12,s:12},
      {id:'eto',f:'ETO',name:'Ethylene Oxide',re:true,nrc:n(R4,12),a:12,s:12},
      {id:'ph3',f:'PH3',name:'Phosphine',re:true,nrc:n(R3,12)},
      {id:'sih4',f:'SiH4',name:'Silane',re:true,nrc:n(R3,12),a:12,s:12},
      inert('he','He','Helium'),
      inert('sf6','SF6','Sulphur Hexafluoride'),
      {id:'rsh',f:'',name:'Mercaptans',re:true,nrc:n(R4,6),a:24,s:12,min:5,max:10000},
      {id:'benz',f:'C6H6',name:'Benzene',re:true,nrc:{},a:24,s:24}
    ],
    /* tabela tolerancija, ista za NRC i HPC */
    tol:function(ppm){ if(ppm<1) return null; return ppm<5?20:ppm<=50?10:2; },
    esc:function(s){ return String(s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); },
    chem:function(f){ return f.replace(/\d+/g,'<sub>$&</sub>'); }
  };
})();
