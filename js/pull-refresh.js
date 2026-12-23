
/* pull down to refresh: the installed app (home-screen icon) has no browser pull-to-refresh, so we add our own.
   The indicator is a tiny "day clock": a glass disc whose ring fills green→peach as you pull, four meal dots light up
   along the way, and the apricot in the middle grows; when the ring is full the apricot pops, and while the page reloads
   a little hand orbits around it. It drops in below the header so it never covers the buttons. */
(function(){
  var sa=(window.navigator.standalone===true)||(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches); if(!sa) return;
  /* the indicator on other pages is a small copy of the home page's day clock, with the same refresh arrow around its rim */
  var MM=[[9,0,'🥣'],[12,0,'🍎'],[13,30,'🥗'],[15,0,'🍓'],[18,0,'🍲']];
  var cA=function(h,m){ return ((h%12)+m/60)/12*360; }, cP=function(a,r){ var t=(a-90)*Math.PI/180; return [100+r*Math.cos(t),100+r*Math.sin(t)]; };
  var tk=''; for(var i=0;i<60;i++){ var hr=i%5===0, a1=cP(i*6,hr?90:93.5), a2=cP(i*6,96.5); tk+='<line x1="'+a1[0].toFixed(1)+'" y1="'+a1[1].toFixed(1)+'" x2="'+a2[0].toFixed(1)+'" y2="'+a2[1].toFixed(1)+'" stroke="'+(hr?'rgba(31,128,117,.5)':'rgba(255,255,255,.9)')+'" stroke-width="'+(hr?1.6:.8)+'" stroke-linecap="round"/>'; }
  var bd=MM.map(function(x){ var q=cP(cA(x[0],x[1]),68); return '<g transform="translate('+q[0].toFixed(1)+' '+q[1].toFixed(1)+')"><circle r="15" fill="#fff" opacity=".92"/><text y="5.5" text-anchor="middle" font-size="16">'+x[2]+'</text></g>'; }).join('');
  var now=new Date(), hp=cP(cA(now.getHours(),now.getMinutes()),56);
  var el=document.createElement('div'); el.id='ptr'; el.setAttribute('aria-hidden','true');
  el.innerHTML='<svg viewBox="-14 -14 228 228"><defs>'+
    '<radialGradient id="ptM" cx=".28" cy=".25" r=".7"><stop offset="0" stop-color="#A6DACC"/><stop offset="1" stop-color="#A6DACC" stop-opacity="0"/></radialGradient>'+
    '<radialGradient id="ptP" cx=".75" cy=".78" r=".7"><stop offset="0" stop-color="#FFB892"/><stop offset="1" stop-color="#FFB892" stop-opacity="0"/></radialGradient>'+
    '<linearGradient id="ptPG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E9E8E"/><stop offset="1" stop-color="#FF9A6C"/></linearGradient></defs>'+
    '<circle cx="100" cy="100" r="99" fill="#FFF6F0"/><circle cx="100" cy="100" r="99" fill="url(#ptM)"/><circle cx="100" cy="100" r="99" fill="url(#ptP)"/>'+
    '<circle cx="100" cy="100" r="99" fill="rgba(255,255,255,.25)" stroke="#fff" stroke-width="2"/>'+tk+
    '<circle cx="100" cy="100" r="44" fill="rgba(255,255,255,.7)" stroke="#fff" stroke-width="1.5"/>'+bd+
    '<circle class="pt-hd" cx="'+hp[0].toFixed(1)+'" cy="'+hp[1].toFixed(1)+'" r="6" fill="#1F8075" stroke="#fff" stroke-width="2.5"/>'+
    '<g class="pt-ap"><use href="#apri" x="74" y="72" width="52" height="52" style="color:#F08A62"/></g>'+
    '<g class="dp-rot"><circle class="dp-arc" cx="100" cy="100" r="106" fill="none" stroke="url(#ptPG)" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 999" transform="rotate(-90 100 100)"/>'+
    '<g class="dp-head"><path d="M0 -12 L13 0 L0 12 Z" fill="#FF9A6C" stroke="#FF9A6C" stroke-width="3" stroke-linejoin="round"/></g></g></svg>';
  document.body.appendChild(el);
  var ptSvg=el.querySelector('svg');
  var y0=null, d=0, on=false, MAX=120, TH=80, top=70, ck=null;
  /* on the home page, when the hero clock is on screen, the refresh arrow runs around the clock's rim instead */
  var RA=106, RC=2*Math.PI*RA, SWEEP=0.84;
  function clockOv(){ var dc=document.getElementById('dayClock'), v=document.getElementById('v-home'); if(!dc||!v||v.hidden) return null;
    var r=dc.getBoundingClientRect(); if(r.width<60||r.bottom<120||r.top>window.innerHeight*0.6) return null;
    var o=dc.querySelector('.dc-pull'); if(!o){ o=document.createElementNS('http://www.w3.org/2000/svg','svg'); o.setAttribute('class','dc-pull'); o.setAttribute('viewBox','-12 -12 224 224'); o.setAttribute('aria-hidden','true');
      o.innerHTML='<defs><linearGradient id="dcPG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2E9E8E"/><stop offset="1" stop-color="#FF9A6C"/></linearGradient></defs>'+
        '<g class="dp-rot"><circle class="dp-arc" cx="100" cy="100" r="'+RA+'" fill="none" stroke="url(#dcPG)" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="0 '+RC.toFixed(1)+'" transform="rotate(-90 100 100)"/>'+
        '<g class="dp-head"><path d="M0 -8 L9 0 L0 8 Z" fill="#FF9A6C" stroke="#FF9A6C" stroke-width="2" stroke-linejoin="round"/></g></g>';
      dc.appendChild(o); }
    return o; }
  function paintClock(o,p){ var arc=o.querySelector('.dp-arc'), hd=o.querySelector('.dp-head'), a=p*SWEEP*360, len=RC*p*SWEEP;
    arc.setAttribute('stroke-dasharray',len.toFixed(1)+' '+RC.toFixed(1)); var rad=(a-90)*Math.PI/180;
    hd.setAttribute('transform','translate('+(100+RA*Math.cos(rad)).toFixed(2)+' '+(100+RA*Math.sin(rad)).toFixed(2)+') rotate('+(a).toFixed(1)+')');
    hd.style.opacity=p>0.04?1:0; if(o!==ptSvg) o.style.opacity=Math.min(1,p*2); }
  function paint(p){ paintClock(ptSvg,p); ptSvg.style.transform='scale('+(0.7+0.3*p).toFixed(3)+')'; }
  var skip=function(t){ return t.closest&&t.closest('.sheet,.sheet-bg:not([hidden]),.ax-ov,#mbGate,.dc-grab,input,textarea,select,[data-noptr],.mb-gate,.hb-menu'); };
  document.addEventListener('touchstart',function(e){ if(e.touches.length!==1||window.scrollY>0||skip(e.target)){ y0=null; return; } y0=e.touches[0].clientY; d=0; on=false;
    var h=document.getElementById('siteHeader'); top=h?Math.round(h.getBoundingClientRect().bottom)+10:70; ck=clockOv(); },{passive:true});
  document.addEventListener('touchmove',function(e){ if(y0===null) return; var dy=e.touches[0].clientY-y0; if(dy<=0||window.scrollY>0){ if(on){ el.style.transform=''; el.style.opacity=0; el.classList.remove('ready'); } on=false; return; }
    on=true; d=Math.min(MAX,dy*0.5); var p=Math.min(1,d/TH);
    if(ck){ ck.classList.remove('back'); paintClock(ck,p); ck.classList.toggle('ready',p>=1); return; }
    el.style.transition='none';
    el.style.transform='translate(-50%,'+(top*p - 70*(1-p)).toFixed(1)+'px)'; el.style.opacity=Math.min(1,p*1.6); paint(p); el.classList.toggle('ready',p>=1); },{passive:true});
  document.addEventListener('touchend',function(){ if(y0===null||!on){ y0=null; return; } y0=null;
    if(ck){ var o=ck; if(d>=TH){ o.classList.add('spin'); setTimeout(function(){ location.reload(); },900); } else { o.classList.add('back'); paintClock(o,0); o.classList.remove('ready'); } return; }
    el.style.transition='';
    if(d>=TH){ el.classList.add('spin'); el.style.transform='translate(-50%,'+top+'px)'; setTimeout(function(){ location.reload(); },650); }
    else { el.style.transform=''; el.style.opacity=0; el.classList.remove('ready'); } });
  window.__ptrClock=function(p,cls){ var o=clockOv(); if(!o) return false; paintClock(o,p); o.setAttribute('class','dc-pull '+(cls||'')); return true; };
  window.__ptrPaint=function(p,cls){ paint(p); el.style.opacity=1; el.style.transform='translate(-50%,'+top+'px)'; el.className=cls||''; }; /* used by our screenshot checks */
})();
