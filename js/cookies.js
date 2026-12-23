
/* cookie consent: necessary always on; analytics & marketing only after the visitor agrees.
   Other scripts (Meta Pixel, Google Analytics) must check window.aprCookies.ok('analytics'|'marketing')
   or listen for the 'apr-cookies' event before loading. */
(function(){
  var KEY='apr-cookies', V=1;
  function get(){ try{ var c=JSON.parse(localStorage.getItem(KEY)||'null'); return c&&c.v===V?c:null; }catch(x){ return null; } }
  function set(a,m){ var c={v:V,analytics:!!a,marketing:!!m,ts:new Date().toISOString()}; try{ localStorage.setItem(KEY,JSON.stringify(c)); }catch(x){} close(); try{ window.dispatchEvent(new CustomEvent('apr-cookies',{detail:c})); }catch(x){} }
  window.aprCookies={get:get,ok:function(k){ var c=get(); return !!(c&&c[k]); },open:function(){ show(true); }};
  function hiddenRoute(){ var r=(location.hash||'#home').slice(1); return r==='admin'||r==='driver'; }
  /* while the cookie bar is open the page gets extra room at the bottom, so it never covers the footer links (WCAG 2.4.11, agent 2026-12-15) */
  var ro=null; function room(b){ var f=document.querySelector('footer'); if(!f) return; f.style.removeProperty('padding-bottom'); if(b) f.style.setProperty('padding-bottom',(parseFloat(getComputedStyle(f).paddingBottom)||0)+b.offsetHeight+16+'px','important'); }
  function close(){ var b=document.getElementById('ckBar'); if(b) b.remove(); if(ro){ ro.disconnect(); ro=null; } room(null); }
  function show(opts){ close(); if(hiddenRoute()&&!opts) return; /* the Apricota app has no analytics or ad cookies: only the necessary ones, no banner (Armen 2026-12-13) */ try{ var CN=window.Capacitor; if(!opts&&CN&&CN.isNativePlatform&&CN.isNativePlatform()){ if(!get()) set(false,false); return; } }catch(x){} var c=get()||{};
    var b=document.createElement('div'); b.id='ckBar'; b.className='ck'; b.setAttribute('role','dialog'); b.setAttribute('aria-label','Cookies');
    b.innerHTML='<h2>🍪 <span>We use cookies</span></h2><p><span>We use necessary cookies to keep you signed in and remember your settings. With your OK, we also use analytics and advertising cookies to improve the site and show you relevant offers.</span></p>'+
      (opts?'<div class="ck-opt"><label class="ck-row off"><input type="checkbox" checked disabled><span><b><span>Necessary</span></b><span>Sign-in, language, your cart. Always on.</span></span></label>'+
        '<label class="ck-row"><input type="checkbox" id="ckA"'+(c.analytics?' checked':'')+'><span><b><span>Analytics</span></b><span>Helps us see which pages are useful.</span></span></label>'+
        '<label class="ck-row"><input type="checkbox" id="ckM"'+(c.marketing?' checked':'')+'><span><b><span>Advertising</span></b><span>Instagram and Facebook ads that match your interests.</span></span></label></div>'+
        '<div class="ck-b"><button type="button" class="btn btn-line" data-ck="save"><span>Save my choice</span></button><button type="button" class="btn btn-green" data-ck="all"><span>Accept all</span></button></div>'
      :'<div class="ck-b"><button type="button" class="btn btn-line" data-ck="min"><span>Only necessary</span></button><button type="button" class="btn btn-green" data-ck="all"><span>Accept all</span></button></div><button type="button" class="ck-lnk" data-ck="opts"><span>Settings</span></button>');
    document.body.appendChild(b); room(b); if(window.ResizeObserver){ ro=new ResizeObserver(function(){ room(b); }); ro.observe(b); } }
  document.addEventListener('click',function(e){ var t=e.target.closest&&e.target.closest('[data-ck],[data-ckopen]'); if(!t) return;
    if(t.dataset.ckopen){ e.preventDefault(); show(true); return; }
    var a=t.dataset.ck; if(a==='all') set(true,true); else if(a==='min') set(false,false); else if(a==='opts') show(true);
    else if(a==='save') set(document.getElementById('ckA').checked,document.getElementById('ckM').checked); });
  window.addEventListener('hashchange',function(){ if(!get()){ if(hiddenRoute()) close(); else if(!document.getElementById('ckBar')) show(false); } });
  function init(){ if(!get()) setTimeout(function(){ if(!get()) show(false); },1200); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
