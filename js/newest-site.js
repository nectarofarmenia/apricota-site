
/* Always the newest site (Armen 2026-12-13: a fix was live but the app still showed the old page).
   On open and whenever the app/tab comes back, ask the server when index.html last changed; if it is newer than
   the copy on screen, reload once. Works in the iPhone/iPad/Android app and in browsers. */
(function(){ var mine=Date.parse(document.lastModified)||0, busy=false;
  function check(){ if(busy||!mine||!window.fetch) return; busy=true;
    fetch('/index.html?fresh='+Date.now(),{method:'HEAD',cache:'no-store'}).then(function(r){ busy=false; var lm=Date.parse(r.headers.get('last-modified')||'')||0;
      if(lm&&lm-mine>60000){ var k='apri-fresh-'+lm; try{ if(sessionStorage.getItem(k)) return; sessionStorage.setItem(k,'1'); }catch(e){} location.reload(); } }).catch(function(){ busy=false; }); }
  setTimeout(check,2500); document.addEventListener('visibilitychange',function(){ if(!document.hidden) check(); }); setInterval(check,30*60000); })();
