
/* 3D: hero tilt + parallax, card tilt — turned off 2026-12-08 (calmer, more real look) */
(function(){ return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches; if(reduce) return;
  var fine=window.matchMedia&&window.matchMedia('(pointer: fine)').matches;
  var stage=document.getElementById('heroStage'), art=document.getElementById('heroArt'), band=document.querySelector('.hero-band');
  var orbs=[].slice.call(document.querySelectorAll('.orb'));
  if(fine&&band){
    band.addEventListener('pointermove',function(e){ var r=art.getBoundingClientRect(), x=(e.clientX-(r.left+r.width/2))/r.width, y=(e.clientY-(r.top+r.height/2))/r.height;
      stage.style.setProperty('--ry',(x*14).toFixed(2)+'deg'); stage.style.setProperty('--rx',(-y*10).toFixed(2)+'deg');
      orbs.forEach(function(o,i){ var k=(i+1)*10; o.style.transform='translate('+(x*k)+'px,'+(y*k)+'px)'; }); });
    band.addEventListener('pointerleave',function(){ stage.style.setProperty('--ry','0deg'); stage.style.setProperty('--rx','0deg'); });
  }
  var ticking=false;
  window.addEventListener('scroll',function(){ if(ticking) return; ticking=true; requestAnimationFrame(function(){ ticking=false;
    var y=window.scrollY; if(y>900) return;
    if(!fine&&stage){ stage.style.setProperty('--rx',Math.min(14,y/30).toFixed(2)+'deg'); stage.style.setProperty('--ry',(-Math.min(10,y/45)).toFixed(2)+'deg'); }
    orbs.forEach(function(o,i){ o.style.transform='translateY('+(y*(0.15+i*0.12)).toFixed(1)+'px)'; });
  }); },{passive:true});
  if(!fine) return;
  function bindTilt(root){ [].slice.call((root||document).querySelectorAll('.step,.plan,.free,.calc .res,.meal .photo,.prog.dark')).forEach(function(el){
    if(el.__tilt) return; el.__tilt=1; el.setAttribute('data-tilt','');
    el.addEventListener('pointermove',function(e){ var r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5; el.style.setProperty('--ty',(x*8).toFixed(2)+'deg'); el.style.setProperty('--tx',(-y*8).toFixed(2)+'deg'); });
    el.addEventListener('pointerleave',function(){ el.style.setProperty('--ty','0deg'); el.style.setProperty('--tx','0deg'); });
  }); }
  bindTilt();
  new MutationObserver(function(){ bindTilt(document.getElementById('progCards')); }).observe(document.getElementById('progCards'),{childList:true});
})();
