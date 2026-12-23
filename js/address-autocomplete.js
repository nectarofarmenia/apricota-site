
/* Address autocomplete (OpenStreetMap / Photon): type a street address, pick it, and apt / city / state / ZIP fill in. WCAG combobox: arrows, Enter, Escape. */
(function(){
  var SETS=[ // [street selector, {apt,city,state,zip} selectors relative to scope]
    {s:'#oAddr',f:{apt:'#oApt',city:'#oCity',zip:'#oZip'},scope:'#oForm'},
    {s:'input[data-f="street"]',f:{apt:'input[data-f="apt"]',city:'input[data-f="city"]',state:'input[data-f="state"]',zip:'input[data-f="zip"]'},up:'#qPage,form'},
    {s:'#famAddr',f:{city:'#famCity',zip:'#famZip'},scope:'#famF'},
    {s:'input[id$="S"][autocomplete="address-line1"]',pre:1}
  ];
  var AB={North:'N',South:'S',East:'E',West:'W',Street:'St',Avenue:'Ave',Boulevard:'Blvd',Drive:'Dr',Road:'Rd',Place:'Pl',Court:'Ct',Lane:'Ln',Terrace:'Ter',Parkway:'Pkwy',Highway:'Hwy',Circle:'Cir'};
  function ab(s){ return String(s||'').split(' ').map(function(w){ return AB[w]||w; }).join(' '); }
  var ST={California:'CA',Nevada:'NV',Arizona:'AZ',Oregon:'OR'};
  function find(inp){
    for(var i=0;i<SETS.length;i++){ var d=SETS[i]; if(!inp.matches(d.s)) continue;
      if(d.pre){ var p=inp.id.slice(0,-1), g=function(k){ return document.getElementById(p+k); }; return {city:g('C'),zip:g('Z'),apt:g('A')}; }
      var sc=d.scope?document.querySelector(d.scope):(inp.closest(d.up)||document); var o={};
      for(var k in d.f){ o[k]=sc&&sc.querySelector(d.f[k]); } return o; }
    return null; }
  var cur=null,tm=0,seq=0,n=0;
  function close(){ if(!cur) return; cur.l.remove(); cur.i.setAttribute('aria-expanded','false'); cur.i.removeAttribute('aria-activedescendant'); cur=null; }
  function set(el,v){ if(!el||v==null||v==='') return; el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); }
  function pick(it){ var c=cur; if(!c) return; var p=it.p, f=c.f;
    set(c.i,[p.housenumber||c.num,ab(p.street||p.name)].filter(Boolean).join(' '));
    set(f.city,p.city||p.town||p.village||p.locality||p.district); set(f.state,ST[p.state]||p.state); set(f.zip,(p.postcode||'').slice(0,5));
    close(); var nx=f.apt||f.city; if(f.apt&&!f.apt.value){ f.apt.focus(); } else c.i.focus(); }
  function show(inp,f,list){ var num=(inp.value.trim().match(/^\d+[A-Za-z]?\b/)||[''])[0];
    close(); if(!list.length) return;
    var w=inp.parentNode; if(!w.classList.contains('apac-w')){ w.classList.add('apac-w'); }
    var id='apac'+(++n), l=document.createElement('ul'); l.className='apac-l'; l.id=id; l.setAttribute('role','listbox'); l.setAttribute('aria-label','Address suggestions');
    list.forEach(function(it,j){ var li=document.createElement('li'); li.id=id+'-'+j; li.setAttribute('role','option'); li.setAttribute('aria-selected','false');
      var p=it.p; li.innerHTML=''; var b=document.createElement('span'); b.textContent=[p.housenumber||num,ab(p.street||p.name)].filter(Boolean).join(' '); var s=document.createElement('small'); s.textContent=[p.city||p.town||p.district,ST[p.state]||p.state,p.postcode].filter(Boolean).join(', ');
      li.appendChild(b); li.appendChild(s); li.addEventListener('mousedown',function(e){ e.preventDefault(); pick(it); }); l.appendChild(li); });
    var src=document.createElement('li'); src.className='apac-src'; src.setAttribute('role','presentation'); src.textContent='© OpenStreetMap'; l.appendChild(src);
    w.appendChild(l); inp.setAttribute('aria-controls',id); inp.setAttribute('aria-expanded','true'); cur={i:inp,f:f,l:l,list:list,a:-1,num:num}; }
  function look(inp,f){ var q=inp.value.trim(); if(q.length<4||!/\d/.test(q)){ close(); return; } var my=++seq;
    fetch('https://photon.komoot.io/api/?q='+encodeURIComponent(q)+'&limit=8&lang=en&lat=34.15&lon=-118.2&bbox=-119.6,33.3,-116.3,35.1').then(function(r){ return r.json(); }).then(function(d){
      if(my!==seq||document.activeElement!==inp) return; var seen={};
      var list=(d.features||[]).map(function(x){ return {p:x.properties||{}}; }).filter(function(x){ var p=x.p, k=[p.housenumber,p.street||p.name,p.city,p.postcode].join('|'); if(p.countrycode!=='US'||!(p.street||p.name)||!/^(house|street)$/.test(p.type||'house')||seen[k]) return false; seen[k]=1; return true; }).slice(0,5);
      show(inp,f,list); }).catch(function(){}); }
  function prep(inp){ if(inp.dataset.apac) return; inp.dataset.apac='1'; inp.setAttribute('role','combobox'); inp.setAttribute('aria-autocomplete','list'); inp.setAttribute('aria-expanded','false'); }
  document.addEventListener('focusin',function(e){ var t=e.target; if(t.tagName==='INPUT'&&find(t)) prep(t); });
  document.addEventListener('input',function(e){ var t=e.target; if(t.tagName!=='INPUT'||!e.isTrusted) return; var f=find(t); if(!f) return; prep(t); clearTimeout(tm); tm=setTimeout(function(){ look(t,f); },300); });
  document.addEventListener('keydown',function(e){ if(!cur||e.target!==cur.i) return; var L=cur.l.querySelectorAll('[role=option]');
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); cur.a=(cur.a+(e.key==='ArrowDown'?1:-1)+L.length)%L.length; L.forEach(function(o,j){ o.setAttribute('aria-selected',j===cur.a?'true':'false'); }); cur.i.setAttribute('aria-activedescendant',L[cur.a].id); L[cur.a].scrollIntoView({block:'nearest'}); }
    else if(e.key==='Enter'&&cur.a>=0){ e.preventDefault(); pick(cur.list[cur.a]); }
    else if(e.key==='Escape'){ e.preventDefault(); close(); } });
  document.addEventListener('focusout',function(e){ if(cur&&e.target===cur.i) setTimeout(close,150); });
})();
