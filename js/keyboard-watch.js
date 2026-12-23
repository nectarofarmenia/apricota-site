
/* keyboard watch: html.kb-open while a text field has focus on a touch screen (or the visible area shrinks by a keyboard) */
(function(){ var root=document.documentElement, touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches, t;
  function typing(el){ if(!el||!el.tagName) return false; var n=el.tagName, ty=(el.type||'').toLowerCase(); return n==='TEXTAREA'||el.isContentEditable||(n==='INPUT'&&!/^(checkbox|radio|button|submit|reset|range|color|file|image|hidden)$/.test(ty)); }
  function upd(){ var vv=window.visualViewport, kb=vv?(window.innerHeight-vv.height>120):false; root.classList.toggle('kb-open',(touch&&typing(document.activeElement))||(kb&&typing(document.activeElement))); }
  document.addEventListener('focusin',function(){ clearTimeout(t); upd(); });
  document.addEventListener('focusout',function(){ clearTimeout(t); t=setTimeout(upd,150); });
  if(window.visualViewport) visualViewport.addEventListener('resize',upd); })();
