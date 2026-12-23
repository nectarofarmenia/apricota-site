/* 📇 Save-contact card on the member page (Armen 2026-12-20: texts from 888 must not be hidden as unknown sender) */
(function(){ var K='apri-vcf-saved';
 /* inside the Apricota app a .vcf link on apricota.am does nothing (the app's web view can't show a contact card), so the app opens the
    same card from www.myapriwork.com: a site outside the app, which the phone opens in its browser with «Add to contacts» (Armen 2026-12-22) */
 var inApp=function(){ var C=window.Capacitor; if(C&&C.isNativePlatform&&C.isNativePlatform()) return true; try{ return !!(navigator.standalone||matchMedia('(display-mode: standalone)').matches); }catch(e){ return false; } }; /* also the home-screen icon version */
 function vcfUrl(l){ return inApp()?'https://www.myapriwork.com/vcf/apricota-'+l+'.vcf':'/apricota-'+l+'.vcf?v=2'; } window.apriVcfUrl=vcfUrl;
 document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a[data-vcf]'); if(a&&inApp()) a.href=vcfUrl(a.dataset.vcf==='hy'?'hy':'en'); },true);
 function get(){ try{ return localStorage.getItem(K); }catch(e){ return null; } }
 function put(){ try{ localStorage.setItem(K,new Date().toISOString()); }catch(e){} }
 function paint(){ var c=document.getElementById('aVcf'); if(!c) return; var inA=false; try{ inA=!!localStorage.getItem('apri-member-auth'); }catch(e){}
  c.hidden=!(inA && !get()); var g=document.getElementById('aVcfGo'); if(g) g.href=vcfUrl(document.documentElement.lang==='hy'?'hy':'en'); }
 document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('#aVcfGo,#aVcfX'); if(!t) return; put(); if(t.id==='aVcfX'){ paint(); var h=document.getElementById('aAvatarBtn'); if(h) h.focus(); } else setTimeout(paint,800); });
 window.addEventListener('hashchange',paint); document.addEventListener('DOMContentLoaded',paint); setTimeout(paint,1500); window.apriVcfPaint=paint;
})();