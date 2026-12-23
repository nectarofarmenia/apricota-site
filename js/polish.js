
/* site polish: reveal on scroll, word-by-word headings, count-up numbers, non-breaking spaces,
   current section in the menu, smooth language switch. No libraries. */
(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO='IntersectionObserver' in window;
  var root=document.documentElement;
  if(!reduce&&hasIO) root.classList.add('pj');
  var HOME=document.getElementById('v-home'); if(!HOME) return;

  /* non-breaking space after short words and numbers (text nodes only; the translator keeps its own source text) */
  var SHORT=/(^|[\s(«“])(a|an|the|of|in|to|on|by|for|and|or|at|is|we|our|your|և|ու|в|и|с|к|о|у|a|y|e|o|de|la|el|en|un|con|por)\s(?=\S)/gi;
  var NUM=/(\d)\s(?=[^\s\d])/g;
  function nbsp(scope){
    var w=document.createTreeWalker(scope,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
      var p=n.parentNode; if(!p||/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|SVG)$/i.test(p.nodeName)||p.closest('.pz-w,.langs,[contenteditable]')) return NodeFilter.FILTER_REJECT;
      return /\s/.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP; }});
    var n,list=[]; while((n=w.nextNode())) list.push(n);
    list.forEach(function(t){ var v=t.nodeValue, o=v.replace(SHORT,function(m,a,b){ return a+b+' '; }).replace(NUM,'$1 '); if(o!==v) t.nodeValue=o; });
  }

  /* headings: wrap each word (split on ordinary spaces only) */
  var HEADS=[].slice.call(HOME.querySelectorAll('h1,h2.h2'));
  function split(h){
    if(h.__pzOrig) return;
    if(h.childNodes.length!==1||h.firstChild.nodeType!==3) return;
    var t=h.firstChild, words=t.nodeValue.trim().split(/ +/); if(words.length<2) return;
    h.__pzOrig=t;
    var frag=document.createDocumentFragment();
    words.forEach(function(wd,i){ var o=document.createElement('span'); o.className='pz-w'; var s=document.createElement('span'); s.textContent=wd; s.style.setProperty('--wi',i); o.appendChild(s); frag.appendChild(o); if(i<words.length-1) frag.appendChild(document.createTextNode(' ')); });
    h.setAttribute('aria-label',t.nodeValue.trim());
    h.textContent=''; h.appendChild(frag); h.classList.add('pz-h');
  }
  function unsplit(h){ if(!h.__pzOrig) return; h.textContent=''; h.appendChild(h.__pzOrig); h.__pzOrig=null; h.removeAttribute('aria-label'); h.classList.remove('pz-h','pz-on'); }

  /* reveal targets */
  var RV=[].slice.call(HOME.querySelectorAll('.grid>.card,.grid>.free,.progs>*,.stats>div,.lead,.calc,.feat,.note-mint,.mfilters,.sec>.card'));
  function mark(){
    RV=[].slice.call(HOME.querySelectorAll('.grid>.card,.grid>.free,#progCards>*,.stats>div,.lead,.calc,.feat,.note-mint,.mfilters,.sec>.card'));
    RV.forEach(function(el){ if(el.classList.contains('pz-r')) return; if(el.closest('.hero-art')) return; el.classList.add('pz-r');
      var sib=el.parentNode?[].indexOf.call(el.parentNode.children,el):0; el.style.setProperty('--pd',Math.min(sib,6)*0.1+'s'); if(io) io.observe(el); });
  }
  var io=null, ioH=null;
  if(root.classList.contains('pj')){
    io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('pz-in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px',threshold:.08});
    ioH=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('pz-on'); ioH.unobserve(e.target); } }); },{threshold:.2});
  }
  function heads(again){ return; /* word-by-word headings off (2026-12-08) */
    HEADS.forEach(function(h){ split(h); if(!h.classList.contains('pz-h')) return;
      if(!ioH){ h.classList.add('pz-on'); return; }
      if(again){ h.classList.remove('pz-on'); void h.offsetWidth; var r=h.getBoundingClientRect(); if(r.top<innerHeight&&r.bottom>0){ requestAnimationFrame(function(){ h.classList.add('pz-on'); }); return; } }
      ioH.observe(h); });
  }

  /* count-up for plain whole numbers */
  function counts(){ return; /* count-up off (2026-12-08) */
    [].forEach.call(HOME.querySelectorAll('.stats b'),function(b){
      if(b.__pzc||b.children.length) return; var v=b.textContent.trim(); if(!/^\d{1,5}$/.test(v)) return; b.__pzc=1;
      var end=+v; if(reduce||!hasIO||end<2) return;
      var go=function(){ var t0=performance.now(), d=1300; (function f(t){ var k=Math.min(1,(t-t0)/d); k=1-Math.pow(1-k,3); b.firstChild.nodeValue=String(Math.round(end*k)); if(k<1) requestAnimationFrame(f); else b.firstChild.nodeValue=String(end); })(t0); };
      var o=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ o.disconnect(); go(); } },{threshold:.6}); o.observe(b);
    });
  }

  /* current section → aria-current on menu links */
  function sections(){
    if(!hasIO) return; var ids=['how','programs','menu','free','calc'];
    var so=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; var id=e.target.id;
      [].forEach.call(document.querySelectorAll('[data-go]'),function(a){ if(a.dataset.go===id) a.setAttribute('aria-current','location'); else a.removeAttribute('aria-current'); }); }); },{rootMargin:'-45% 0px -50% 0px'});
    ids.forEach(function(id){ var el=document.getElementById(id); if(el) so.observe(el); });
    window.addEventListener('scroll',function(){ if(window.scrollY<200) [].forEach.call(document.querySelectorAll('[data-go][aria-current]'),function(a){ a.removeAttribute('aria-current'); }); },{passive:true});
  }

  /* smooth language switch */
  var orig=window.apSetLang;
  if(orig){
    window.apSetLang=function(l){
      HEADS.forEach(unsplit);
      var after=function(){ scopes().forEach(nbsp); heads(true); };
      orig(l); after();
    };
    /* the View Transition wraps the whole click (top menu and the ☰ menu), so callers that read the language right after apSetLang (☰ mark, sign-in gate) see the new one */
    document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-lang],[data-hblang]'); if(!b||b.closest('#v-admin,#v-driver')) return; e.stopImmediatePropagation(); e.preventDefault();
      var l=b.dataset.lang||b.dataset.hblang;
      var run=function(){ window.apSetLang(l); [].forEach.call(document.querySelectorAll('[data-hblang]'),function(x){ x.classList.toggle('on',x.dataset.hblang===l); x.setAttribute('aria-pressed',x.dataset.hblang===l?'true':'false'); }); };
      if(document.startViewTransition&&!reduce) document.startViewTransition(run); else run(); },true);
  }

  function scopes(){ return [HOME,document.querySelector('footer')].filter(Boolean); }
  function init(){ scopes().forEach(nbsp); heads(false); mark(); counts(); sections();
    var pc=document.getElementById('progCards'); if(pc&&io) new MutationObserver(mark).observe(pc,{childList:true});
    /* safety: anything still hidden 4s after it should be visible is shown */
    if(io) setTimeout(function(){ RV.forEach(function(el){ var r=el.getBoundingClientRect(); if(r.top<innerHeight&&r.bottom>0) el.classList.add('pz-in'); }); },4000);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
