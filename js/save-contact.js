/* 📇 Save-contact card on the member page (Armen 2026-12-20: texts from 888 must not be hidden as unknown sender) */
(function(){ var K='apri-vcf-saved';
 function get(){ try{ return localStorage.getItem(K); }catch(e){ return null; } }
 function put(){ try{ localStorage.setItem(K,new Date().toISOString()); }catch(e){} }
 function paint(){ var c=document.getElementById('aVcf'); if(!c) return; var inA=false; try{ inA=!!localStorage.getItem('apri-member-auth'); }catch(e){}
  c.hidden=!(inA && !get()); var g=document.getElementById('aVcfGo'); if(g) g.href=(document.documentElement.lang==='hy'?'/apricota-hy.vcf?v=2':'/apricota-en.vcf?v=2'); }
 document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('#aVcfGo,#aVcfX'); if(!t) return; put(); if(t.id==='aVcfX'){ paint(); var h=document.getElementById('aAvatarBtn'); if(h) h.focus(); } else setTimeout(paint,800); });
 window.addEventListener('hashchange',paint); document.addEventListener('DOMContentLoaded',paint); setTimeout(paint,1500); window.apriVcfPaint=paint;
})();