
/* Armen 2026-12-22: a new customer who picked «Order meals» (or «Only the app») by mistake can go back to that choice:
   while no order has been sent, «← Back to my choice» replaces «← Back to home» on the order page and the questionnaire */
(function(){
  function L(){ var l=(document.documentElement.lang||'en').slice(0,2); return {hy:'← Հետ՝ ընտրությանը',ru:'← Назад к выбору',es:'← Volver a elegir'}[l]||'← Back to my choice'; }
  function fb(){ var f=''; try{ f=sessionStorage.getItem('apri-welback')||''; }catch(x){} return f; }
  function mark(){ var on=!!fb()&&(location.hash==='#order'||location.hash==='#quiz');
    document.querySelectorAll('#v-order .page-head a[href="#home"], #qPage a[href="#home"], #v-quiz a[href="#home"]').forEach(function(a){
      var w=a.previousElementSibling&&a.previousElementSibling.classList.contains('welback-a')?a.previousElementSibling:null;
      if(on){ if(!w){ w=document.createElement('a'); w.href='#my-apri'; w.className='welback-a'; w.setAttribute('data-welback','1'); w.style.cssText=a.style.cssText||'font-weight:800;text-decoration:none'; a.parentNode.insertBefore(w,a); } if(w.textContent!==L()) w.textContent=L(); if(!a.hidden) a.hidden=true; }
      else { if(w) w.remove(); if(a.hidden) a.hidden=false; } }); }
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[data-welback]'); if(!a) return; var f=fb();
    e.preventDefault(); e.stopPropagation(); try{ sessionStorage.removeItem('apri-welback'); }catch(x){} mark();
    if(window.apriWelBack) window.apriWelBack(f||' '); else location.hash='#my-apri'; },true);
  window.addEventListener('hashchange',function(){ setTimeout(mark,80); setTimeout(mark,600); });
  var mq=0; new MutationObserver(function(){ if((location.hash==='#order'||location.hash==='#quiz')&&!mq){ mq=setTimeout(function(){ mq=0; mark(); },150); } }).observe(document.body,{childList:true,subtree:true});
  setTimeout(mark,800);
})();
