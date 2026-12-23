
/* ☰ site sections menu */
(function(){ var b=document.getElementById('hbBtn'), m=document.getElementById('hbMenu'); if(!b||!m) return;
  function set(o){ m.hidden=!o; b.setAttribute('aria-expanded',o?'true':'false'); if(o){ var l=document.getElementById('lpMenu'); if(l) l.hidden=true; var u=document.getElementById('upMenu'); if(u) u.hidden=true; } }
  b.addEventListener('click',function(e){ e.stopPropagation(); set(m.hidden); });
  function mark(){ var l=document.documentElement.lang||'en'; [].forEach.call(m.querySelectorAll('[data-hblang]'),function(x){ x.classList.toggle('on',x.dataset.hblang===l); x.setAttribute('aria-pressed',x.dataset.hblang===l?'true':'false'); }); }
  mark(); b.addEventListener('click',mark);
  m.addEventListener('click',function(e){ var g=e.target.closest('[data-hblang]'); if(g){ e.stopPropagation(); if(window.apSetLang) window.apSetLang(g.dataset.hblang); mark(); return; } });
  m.addEventListener('click',function(e){ var a=e.target.closest('a'); if(!a) return; if(a.dataset.hbtop){ e.preventDefault(); if(location.hash&&location.hash!=='#home') location.hash='home'; window.scrollTo({top:0,behavior:'smooth'}); } set(false); });
  document.addEventListener('click',function(e){ if(!e.target.closest('#hb')) set(false); });
  document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; var inM=!m.hidden&&m.contains(document.activeElement); set(false); if(inM) b.focus(); });
  document.getElementById('hb').addEventListener('focusout',function(e){ var t=e.relatedTarget; if(!m.hidden&&t&&!t.closest('#hb')&&!t.closest('#nofa-a11y-panel')) set(false); });
  var lb=document.getElementById('lpBtn'); if(lb) lb.addEventListener('click',function(){ set(false); });
})();
