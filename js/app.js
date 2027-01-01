
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var routes=['home','quiz','order','my-apri','admin','driver','start','messages'];
  var S={type:0,len:2,people:1,pay:'card',quiz:0,goal:0,act:1,foods:{Fish:true},water:5,eaten:[true,true,false,false,false],weights:[180,179.4,178.8,178.1,177.6,176.9,176.2,175.8,175.1,174.6,173.9,173.2,172.6,172,171.3,170.6],done:[true,true,false,false,false]};
  var TYPES=['Lose weight','Eat healthy'];
  var PLANS=[{w:1,label:'1 week',price:350,group:350,days:7},{w:2,label:'2 weeks',price:700,group:650,days:14},{w:4,label:'4 weeks',price:1300,group:1200,days:28},{w:8,label:'8 weeks',price:2400,group:2400,days:56,was:2600,best:1}]; /* 8 weeks = 2 months: $2,400 instead of $2,600, same price per person in a group (Armen 2026-12-21) */
  function unit(p,n){ return n===2 ? (p.pair?p.pair/2:p.group) : n>=3 ? p.group : p.price; }
  var RES=[['A good way to start','Our customers: −5–10 lbs on average*','Our customers: −10–20 lbs on average*','Two months, one payment'],['Balanced meals, no counting','Balanced meals, no counting','Balanced meals, no counting','Two months, one payment']];
  var money=function(n){return '$'+n.toLocaleString('en-US');};
  function renderProgCards(){
    var box=$('#progCards'); if(!box) return; var n=S.people;
    box.innerHTML=PLANS.map(function(p,i){
      var per=Math.round(p.price/p.days);
      return '<div class="card plan pl'+i+(p.best?' best':'')+'"><span class="pl-deco" aria-hidden="true"><i></i><i></i><b></b><b></b><b></b><u></u></span>'+(p.best?'<span class="tagb">Best value</span>':'')+
        '<div style="font-weight:800;color:var(--green-btn)"><span>'+TYPES[S.type]+'</span></div>'+
        '<div class="wk">'+p.label+'</div>'+
        (p.was?'<div class="pr num">'+money(p.price)+'</div><div class="psave"><span>instead of 2 × 4 weeks</span> <span class="num">('+money(p.was)+')</span><br><span>You save</span> <b class="num">'+money(p.was-p.price)+'</b></div>':'<div class="pr num">'+money(p.price)+'</div>')+ /* Armen 2026-12-29 A: no struck-through «old» price (BPC 17501) — honest comparison with two 4-week plans */
        '<div class="pd num">≈ $'+per+' / day</div>'+
        '<div style="font-size:16px">'+RES[S.type][i]+'</div>'+
        '<ul><li>5 meals a day, delivered daily</li><li>Calories calculated for you</li><li>Free weight tracker included</li></ul>'+
        (n>1 ? (unit(p,n)<p.price
           ? '<div class="gl"><span>People:</span> <b class="num">'+n+'</b> · <b class="num">'+money(unit(p,n))+'</b> <span>each</span><br><span>Total:</span> <b class="num">'+money(unit(p,n)*n)+'</b> · <span>You save</span> <b class="num">'+money((p.price-unit(p,n))*n)+'</b></div>'
           : '<div class="gl"><span>People:</span> <b class="num">'+n+'</b> · <span>Total:</span> <b class="num">'+money(p.price*n)+'</b><br><span>'+(p.w===1?'No group discount on 1 week':'2-month price for every person')+'</span></div>') : '')+
        '<a class="btn '+(p.best?'btn-green':'btn-line')+'" href="#order" data-len="'+i+'" style="margin-top:auto">Order '+p.label+'</a></div>';
    }).join('')+
      /* group-discount card: fills the empty place next to the 3rd program when the cards stand in 2 columns (Armen 2026-12-13); numbers come from PLANS */
      (function(){ var sv=PLANS.filter(function(p){ return p.group<p.price; });
        return '<div class="card plan pl-disc" id="plDisc" hidden><span class="tagb">Group discount</span><div class="pd-ic" aria-hidden="true">👨‍👩‍👧</div><div class="wk">Order for 2 or more people</div>'+
          '<p style="margin:0;font-size:16px"><span>At one address, every person pays less:</span></p><ul class="pd-l">'+sv.map(function(p){ return '<li><b>'+p.label+'</b>: <span class="pd-xo"><span class="num">'+money(p.group)+'</span> <span>instead of</span> <s class="num">'+money(p.price)+'</s></span><span class="pd-hy"><s class="num">'+money(p.price)+'</s>‑ի փոխարեն <span class="num">'+money(p.group)+'</span></span> · <span>save</span> <b class="num">'+money(p.price-p.group)+'</b> <span>per person</span></li>'; }).join('')+'</ul>'+
          '<p class="tiny" style="margin:0"><span>No group discount on 1 week.</span> <span>We confirm your group price by phone.</span></p>'+'<p class="tiny pd-fam" style="margin:0"><span>Different addresses, for example your parents?</span> <a href="#order" class="lnk">Order for a family member</a></p>'+
          (n>1?'<p class="pd-on" role="status"><span>Group price is on for</span> <b class="num">'+n+'</b> <span>people ✓</span></p>':'')+
          '<button type="button" class="btn btn-peach" id="plDiscGo" style="margin-top:auto">'+(n>1?'Change the number of people':'See my group price')+'</button></div>'; })();
    $$('[data-len]',box).forEach(function(a){ a.onclick=function(){ S.len=+a.dataset.len; renderOrder(); }; });
    var go=$('#plDiscGo'); if(go) go.onclick=function(){ if(S.people<2) setPeople(2); var g=document.querySelector('#programs .card.group'); if(g) g.scrollIntoView({behavior:'smooth',block:'center'}); };
    progDisc();
  }
  function progDisc(){ var box=$('#progCards'), d=$('#plDisc'); if(!box||!d) return; var cols=getComputedStyle(box).gridTemplateColumns.split(' ').filter(Boolean).length; var full=!(PLANS.length%cols); d.hidden=!(cols>1); d.classList.toggle('wide',cols>1&&full); }
  window.addEventListener('resize',function(){ clearTimeout(progDisc.t); progDisc.t=setTimeout(progDisc,150); });
  /* the section can be hidden (another page / app screen) when the cards are drawn: re-check whenever the grid's size changes or it scrolls into view */
  (function(){ var bx=document.getElementById('progCards'); if(!bx) return; if(window.ResizeObserver) new ResizeObserver(function(){ progDisc(); }).observe(bx);
    if(window.IntersectionObserver) new IntersectionObserver(function(en){ if(en[0]&&en[0].isIntersecting) progDisc(); }).observe(bx);
    window.addEventListener('hashchange',function(){ setTimeout(progDisc,200); }); window.addEventListener('orientationchange',function(){ setTimeout(progDisc,300); }); })();
  function setPeople(n){
    S.people=Math.max(1,Math.min(10,n));
    $$('.pN').forEach(function(e){ e.textContent=S.people; });
    $$('.gmsg').forEach(function(e){ e.textContent = S.people>1 ? 'Group price per person at one address: 2 weeks $650 · 4 weeks $1,200' : 'Choose 2 or more people to see the group price'; });
    renderProgCards(); renderOrder(); try{ withRender(); }catch(x){}
  }
  /* Armen 2026-12-21: an order for 2+ people names the other people (relation, name, phone). Payment is accepted either way;
     each one is then a customer of their own in the admin / Chef Apri, paid by this order, and is linked to their own
     my Apricota page when they sign up with that phone. */
  function withRender(){ var box=document.getElementById('oWith'); if(!box) return; var n=S.people-1; if(n<1){ box.hidden=true; box.innerHTML=''; return; }
    var W=S.with=S.with||[]; while(W.length<n) W.push({rel:'',first:'',last:'',phone:''}); /* Armen 2026-12-29 B: no preset «Spouse» — must be chosen */ W.length=n;
    var R=[T0('Mother'),T0('Father'),T0('Son'),T0('Daughter'),T0('Spouse'),T0('Other')], e=function(v){ return String(v==null?'':v).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
    box.hidden=false; box.innerHTML='<h3>'+e(T0('Who else is this order for?'))+'</h3><p class="tiny" style="margin:0 0 6px;font-size:13.5px">'+e(T0('If your family member is not registered with us yet, they will be linked automatically when they sign up with the first name, last name and phone you enter here.'))+'</p>'+
      W.map(function(w,i){ var id='ow'+i; return '<fieldset class="ow-p"><legend>'+e(T0('Person'))+' '+(i+2)+'</legend><div class="form2">'+
        '<label class="f">'+e(T0('Who is this'))+'<select data-ow="'+i+'" data-k="rel" id="'+id+'r" required aria-required="true"><option value=""'+(w.rel===''||w.rel==null?' selected':'')+' disabled>'+e(T0('Choose…'))+'</option>'+R.map(function(r,j){ return '<option value="'+j+'"'+(w.rel!==''&&w.rel!=null&&+w.rel===j?' selected':'')+'>'+e(r)+'</option>'; }).join('')+'</select></label>'+
        '<label class="f">'+e(T0('First name'))+'<input data-ow="'+i+'" data-k="first" id="'+id+'f" autocomplete="off" value="'+e(w.first)+'"></label>'+
        '<label class="f">'+e(T0('Last name'))+'<input data-ow="'+i+'" data-k="last" autocomplete="off" value="'+e(w.last)+'"></label>'+
        '<label class="f">'+e(T0('Phone'))+'<input data-ow="'+i+'" data-k="phone" id="'+id+'p" inputmode="tel" placeholder="(555) 000-0000" autocomplete="off" value="'+e(w.phone)+'"></label></div></fieldset>'; }).join('')+
      '<p class="qerr" id="oWithErr" role="alert" hidden>'+e(T0("Please choose who each person is and enter their first name and a 10-digit phone"))+'</p>'; }
  document.addEventListener('input',function(e){ var t=e.target; if(!t.dataset||t.dataset.ow==null) return; var W=S.with||[], w=W[+t.dataset.ow]; if(w) w[t.dataset.k]=t.value; var er=document.getElementById('oWithErr'); if(er) er.hidden=true; });
  document.addEventListener('change',function(e){ var t=e.target; if(!t.dataset||t.dataset.ow==null) return; var w=(S.with||[])[+t.dataset.ow]; if(w) w[t.dataset.k]=t.value; var er=document.getElementById('oWithErr'); if(er) er.hidden=true; });
  function withList(){ if(S.people<2) return null; var R=['Mother','Father','Son','Daughter','Spouse','Other']; return (S.with||[]).slice(0,S.people-1).map(function(w){ return {rel:(w.rel===''||w.rel==null)?'':(R[+w.rel]||'Other'),first:String(w.first||'').trim(),last:String(w.last||'').trim(),phone:String(w.phone||'').trim()}; }); }
  function withOk(){ var L=withList(); if(!L) return true; for(var i=0;i<L.length;i++){ if(!L[i].rel||!L[i].first||String(L[i].phone).replace(/\D/g,'').length<10){ var er=document.getElementById('oWithErr'); if(er) er.hidden=false; var f=document.getElementById('ow'+i+(!L[i].rel?'r':(L[i].first?'p':'f'))); if(f){ f.scrollIntoView({behavior:'smooth',block:'center'}); f.focus({preventScroll:true}); } return false; } } return true; }
  document.addEventListener('click',function(e){ var b=e.target.closest('.pm'); if(b){ setPeople(S.people+(+b.dataset.p)); } });

  function show(){
    var r=(location.hash||'#home').slice(1); if(routes.indexOf(r)<0) r='home';
    routes.forEach(function(x){ $('#v-'+x).hidden = x!==r; });
    var appLike = r==='admin'||r==='driver';
    $('#siteHeader').hidden = appLike; $('#siteFooter').hidden = r==='driver'||r==='my-apri';
    $('#island').hidden = r==='admin'||r==='driver';
    if(r==='messages'&&window.msgOpen) msgOpen(); else if(window.msgClose) msgClose();
    var ho=document.querySelector('.hdr-order'); if(ho) ho.classList.toggle('cur', r==='order');
    $$('#island [data-i]').forEach(function(a){ a.classList.toggle('cur', a.dataset.i===(r==='home'?'home':r)); });
    /* signed in: the profile photo shows in the bottom bar on every page, not only on my Apricota (Armen 2026-12-15) */ var meIn=r==='my-apri'; try{ meIn=meIn||!!localStorage.getItem('apri-member-auth'); }catch(x){}
    var li=$('#island .login'); li.classList.toggle('loggedin', meIn);
    $('#isAv').__av=null; $('#isAv').innerHTML = meIn ? 'A' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>';
    $('#island .lt').textContent = meIn ? 'my Apricota' : 'Log in'; if(meIn) setTimeout(function(){ try{ window.avPaint&&window.avPaint(); }catch(x){} },0);
    if(!pendingScroll) window.scrollTo(0,0);
    if(!navJump){ if(HS[HI]) HS[HI].y=lastY; HS=HS.slice(0,HI+1); if(!HS[HI]||HS[HI].r!==r){ HS.push({r:r,tab:(typeof A!=='undefined'&&A)?A.tab:'today',y:0}); HI++; } }
    navJump=false; paintArrows();
  }
  var HS=[], HI=-1, navJump=false, lastY=0;
  window.addEventListener('scroll',function(){ lastY=window.scrollY; },{passive:true});
  function paintArrows(){ $$('.nb-back').forEach(function(b){ b.disabled=HI<=0; }); $$('.nb-fwd').forEach(function(b){ b.disabled=HI>=HS.length-1; }); }
  function goTo(i){
    if(i<0||i>=HS.length) return; if(HS[HI]) HS[HI].y=window.scrollY; HI=i; var e=HS[i], cur=(location.hash||'#home').slice(1);
    if(e.r==='my-apri'&&typeof A!=='undefined'){ A.tab=e.tab; A.focus=e.focus||null; renderApp(); }
    if(e.r!==cur){ navJump=true; pendingScroll=null; location.hash=e.r; setTimeout(function(){ window.scrollTo(0,e.y||0); },60); }
    else { window.scrollTo({top:e.y||0,behavior:'smooth'}); }
    paintArrows();
  }
  function navPush(){ if(HS[HI]) HS[HI].y=window.scrollY; HS=HS.slice(0,HI+1); HS.push({r:'my-apri',tab:A.tab,focus:A.focus||null,y:0}); HI++; paintArrows(); }
  $$('.nb-back').forEach(function(b){ b.onclick=function(){ goTo(HI-1); }; });
  $$('.nb-fwd').forEach(function(b){ b.onclick=function(){ goTo(HI+1); }; });
  $$('a.logo').forEach(function(a){ a.addEventListener('click',function(e){ var h=location.hash||'#home'; if(h==='#home'){ e.preventDefault(); window.scrollTo({top:0,behavior:'smooth'}); } }); });
  /* Armen 2026-12-22 (Բ): the floating ↑ hides at the bottom of the page (footer «Cookie settings») and whenever a button/link/field is under it on a phone («Бесплатно», promo «+»), so a finger never taps ↑ by mistake */
  var ttRaf=0, ttSel='a,button,input,select,textarea,label,[role=button],[tabindex]:not([tabindex="-1"])';
  function ttCheck(){ ttRaf=0; var b=$('#toTop'); if(!b) return; var hide=window.scrollY<500; var de=document.documentElement;
    if(!hide && window.innerHeight+window.scrollY >= de.scrollHeight-180) hide=true;
    if(!hide){ var was=b.hidden; b.hidden=false; var r=b.getBoundingClientRect(); var pts=[[r.left+r.width/2,r.top+r.height/2],[r.left+6,r.top+6],[r.right-6,r.bottom-6],[r.left+6,r.bottom-6],[r.right-6,r.top+6]];
      b.style.pointerEvents='none'; for(var i=0;i<pts.length&&!hide;i++){ var el=document.elementFromPoint(pts[i][0],pts[i][1]); var c=el&&el.closest&&el.closest(ttSel); if(c && c!==b && !b.contains(c) && !c.closest('#island,.island,#ckBar')) hide=true; } b.style.pointerEvents=''; if(was&&hide){ b.hidden=true; return; } }
    b.hidden=hide; }
  function ttQ(){ if(!ttRaf) ttRaf=requestAnimationFrame(ttCheck); }
  window.addEventListener('scroll',ttQ,{passive:true}); window.addEventListener('resize',ttQ,{passive:true});
  $('#toTop').onclick=function(){ window.scrollTo({top:0,behavior:'smooth'}); };
  /* agent 2026-12-22: a focused link/control under the floating ↑ hides the ↑ until focus moves on (WCAG 2.4.11) */
  document.addEventListener('focusin',function(e){ var b=$('#toTop'); if(!b) return; var t=e.target; if(!t||t===b||!t.getBoundingClientRect){ b.classList.remove('tt-under'); return; } b.classList.remove('tt-under'); if(b.hidden) return; var r=t.getBoundingClientRect(), q=b.getBoundingClientRect(); if(r.right>q.left&&r.left<q.right&&r.bottom>q.top&&r.top<q.bottom) b.classList.add('tt-under'); });
  var pendingScroll=null;
  $$('[data-go]').forEach(function(a){ a.addEventListener('click',function(e){
    e.preventDefault(); pendingScroll=a.dataset.go;
    if(location.hash!=='#home'&&location.hash!==''){ location.hash='home'; } else { doScroll(); }
  });});
  function doScroll(){ if(!pendingScroll) return; var el=document.getElementById(pendingScroll); pendingScroll=null; if(el){ var y=el.getBoundingClientRect().top+window.scrollY-80; window.scrollTo({top:y,behavior:'smooth'}); } }
  window.addEventListener('hashchange',function(){ show(); setTimeout(doScroll,30); });
  $$('[data-len]').forEach(function(a){ a.addEventListener('click',function(){ S.len=+a.dataset.len; renderOrder(); }); });

  /* program tabs */
  function renderTabs(){
    $('#progTabs').innerHTML='';
    TYPES.forEach(function(t,i){ var b=document.createElement('button'); b.className='chip'+(i===S.type?' on':''); b.setAttribute('role','tab'); b.setAttribute('aria-selected',i===S.type); b.textContent=t; b.onclick=function(){S.type=i;renderTabs();renderOrder();}; $('#progTabs').appendChild(b); });
    renderProgCards();
  }

  /* agent 2027-01-01: footer said «© 2026» in 2027 — the year follows the calendar */
  $$('.cyr').forEach(function(e){ e.textContent=String(new Date().getFullYear()); });
  /* calculator (Mifflin-St Jeor, gentle 500 kcal deficit) */
  var sex='f';
  $$('[data-sex]').forEach(function(b){ b.onclick=function(){ sex=b.dataset.sex; $$('[data-sex]').forEach(function(x){x.classList.toggle('on',x===b);}); calc(); }; });
  function calc(){
    /* agent 2026-12-18: empty or out-of-range fields gave made-up numbers (blank → 2,050 kcal; 9999 → BMI 281171.9) */
    var bad=0; ['cAge','cH','cW','cT'].forEach(function(id){ var e=$('#'+id); if(!e) return; var v=String(e.value).trim(), n=+v, ok=v!==''&&isFinite(n)&&!(e.min!==''&&n<+e.min)&&!(e.max!==''&&n>+e.max); if(ok){ e.removeAttribute('aria-invalid'); e.removeAttribute('aria-describedby'); e.title=''; } else { e.setAttribute('aria-invalid','true'); e.setAttribute('aria-describedby','cErr'); e.title=(e.min||'')+'–'+(e.max||''); bad++; } });
    /* agent 2026-12-20 (WCAG 3.3.1): a red border alone did not say what was wrong, and the advice + «Save» stayed under an empty result */
    var ce=$('#cErr'); if(ce) ce.hidden=!bad; ['cTip','cSave'].forEach(function(id){ var x=$('#'+id); if(x) x.hidden=!!bad; });
    if(bad){ $('#cOut').innerHTML='— <span style="font-size:22px">kcal / day</span>'; $('#cBmi').textContent='BMI —'; return; }
    var met=CU_MET, age=+$('#cAge').value||34, inch=met?(+$('#cH').value||168)/2.54:(+$('#cH').value||66), lb=met?(+$('#cW').value||88)/0.4536:(+$('#cW').value||195), tgt=met?(+$('#cT').value||73)/0.4536:(+$('#cT').value||160), act=+$('#cA').value;
    var kg=lb*0.4536, cm=inch*2.54;
    var bmr=10*kg+6.25*cm-5*age+(sex==='m'?5:-161);
    var tdee=bmr*act, goal=tgt<lb? tdee-500 : tdee;
    goal=Math.max(sex==='m'?1500:1200, Math.round(goal/50)*50);
    var bmi=(lb/(inch*inch))*703;
    $('#cOut').innerHTML=goal.toLocaleString('en-US')+' <span style="font-size:22px">kcal / day</span>';
    $('#cBmi').textContent='BMI '+bmi.toFixed(1);
    var alt=function(id,t){ var e=$('#'+id+'Alt'); if(!e) return; e.hidden=!CU_BOTH; if(CU_BOTH) e.textContent=t; };
    var ft=Math.floor(inch/12), ri=Math.round(inch-ft*12); if(ri===12){ ft++; ri=0; }
    alt('cH','≈ '+Math.round(cm)+' cm · '+ft+'′'+ri+'″'); alt('cW','≈ '+(lb*0.4536).toFixed(1)+' kg'); alt('cT','≈ '+(tgt*0.4536).toFixed(1)+' kg');
  }
  $('#calcForm').addEventListener('submit',function(e){e.preventDefault();calc();try{this.reportValidity();}catch(x){}});
  /* the calorie calculator works in pounds/inches or kilograms/centimeters */
  var CU_MET=false, CU_BOTH=false;
  var cuSet=function(met){ if(met===CU_MET) return; var H=$('#cH'), W=$('#cW'), T=$('#cT');
    if(met){ H.value=Math.round((+H.value||66)*2.54); W.value=Math.round((+W.value||195)*0.4536*10)/10; T.value=Math.round((+T.value||160)*0.4536*10)/10; H.min=120;H.max=230;W.min=35;W.max=205;T.min=35;T.max=205; }
    else { H.value=Math.round((+H.value||168)/2.54); W.value=Math.round((+W.value||88)/0.4536); T.value=Math.round((+T.value||73)/0.4536); H.min=50;H.max=90;W.min=80;W.max=450;T.min=80;T.max=450; }
    CU_MET=met; $('#cHl').textContent=met?'Height (cm)':'Height (inches)'; $('#cWl').textContent=met?'Current weight (kg)':'Current weight (lbs)'; $('#cTl').textContent=met?'Target weight (kg)':'Target weight (lbs)';
    cuMark(); calc(); };
  /* "both": type in pounds/inches and see kilograms/centimeters under each field as you type */
  function cuMark(){ var m=CU_BOTH?'both':CU_MET?'met':'us'; document.querySelectorAll('[data-cu]').forEach(function(b){ b.classList.toggle('on',b.dataset.cu===m); }); try{ localStorage.setItem('apri-calc-units',m); }catch(x){} }
  function cuPick(m){ CU_BOTH=(m==='both'); if(CU_MET!==(m==='met')) cuSet(m==='met'); else { cuMark(); calc(); } }
  document.querySelectorAll('[data-cu]').forEach(function(b){ b.addEventListener('click',function(){ cuPick(b.dataset.cu); }); });
  ['cH','cW','cT'].forEach(function(id){ var e=$('#'+id); if(e) e.addEventListener('input',calc); });
  try{ var cu0=localStorage.getItem('apri-calc-units'); if(cu0==='met'||cu0==='both') setTimeout(function(){ cuPick(cu0); },0); }catch(x){}

  /* quiz */
  var Q=[
    function(){ var G=[['Lose weight','Steady, healthy weight loss'],['Keep my weight','Eat well without counting'],['Eat healthier','More vegetables, less sugar']];
      return '<h1>What is your goal?</h1><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">'+G.map(function(g,i){return '<button class="opt'+(i===S.goal?' on':'')+'" data-goal="'+i+'"><b style="font-size:19px">'+g[0]+'</b><span style="font-size:14px;color:var(--muted)">'+g[1]+'</span></button>';}).join('')+'</div>'; },
    function(){ return '<h1>A little about you</h1><div class="form2"><label class="f full">Full name<input id="qName" placeholder="Anna Petrosyan"></label><label class="f">Date of birth<input placeholder="MM / DD / YYYY"></label><label class="f">Gender<select><option>Female</option><option>Male</option></select></label><label class="f">Phone<input placeholder="(555) 000-0000" inputmode="tel"></label><label class="f">Email<input placeholder="you@email.com" inputmode="email"></label></div>'; },
    function(){ return '<h1>Your body measurements</h1><div class="form2" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><label class="f">Current weight (lbs)<input id="qW" type="number" value="180"></label><label class="f">Target weight (lbs)<input type="number" value="160"></label><label class="f">Height (inches)<input id="qH" type="number" value="66"></label></div><div style="display:flex;gap:16px;align-items:center;background:var(--peach-soft);border-radius:18px;padding:16px 18px;color:var(--ink)"><span style="font:900 32px var(--display)" id="qBmi">29.1</span><span>Your BMI. We use it to set your daily calories.</span></div>'; },
    function(){ var A=['Mostly sitting (office work)','Light: walks, 1–2 workouts a week','Active: 3–5 workouts a week','Very active: daily training'];
      return '<h1>How active are you?</h1><div style="display:flex;flex-direction:column;gap:10px">'+A.map(function(a,i){return '<button class="opt'+(i===S.act?' on':'')+'" data-act="'+i+'">'+a+'</button>';}).join('')+'</div>'; },
    function(){ var F=['Fish','Seafood','Beef','Pork','Chicken','Eggs','Dairy','Gluten','Nuts','Mushrooms','Avocado','Spicy food'];
      return '<h1>Foods you don’t eat</h1><p style="margin:-6px 0 0;color:var(--muted)">Tap everything you want us to leave out.</p><div class="food-chips">'+F.map(function(f){return '<button class="chip'+(S.foods[f]?' on':'')+'" data-food="'+f+'" aria-pressed="'+!!S.foods[f]+'">'+f+'</button>';}).join('')+'</div><label class="f">Allergies or anything else<input placeholder="e.g. peanuts, lactose"></label>'; },
    function(){ return '<h1>Health notes</h1><p style="margin:-6px 0 0;color:var(--muted)">Helps our team adjust your menu. Optional.</p><label class="f">Diabetes, medications or other conditions<textarea placeholder="Write here, or leave empty"></textarea></label><label class="f">How did you hear about us?<select><option>Instagram</option><option>A friend</option><option>Google</option><option>Other</option></select></label>'; }
  ];
  var GOALS=['Lose weight · 4 weeks','Eat healthy · 2 weeks','Eat healthy · 4 weeks'];
  /* questionnaire v2: one scrolling page, answer in any order, order kept */
  var QZ={}; try{ QZ=JSON.parse(localStorage.getItem('myapri-quiz')||'{}')||{}; }catch(e){ QZ={}; }
  function qzSave(){ try{ if(typeof wFromQuiz==='function') wFromQuiz(); }catch(e){} try{ localStorage.setItem('myapri-quiz',JSON.stringify(QZ)); }catch(e){} /* signed-in customer: answers go to the server too, not only this phone (virtual testers 2026-12-11) */ try{ if(typeof MB!=='undefined'&&MB.user&&typeof mbSave==='function') mbSave(); }catch(e){} }
  function qzHas(v){ return Array.isArray(v)? v.length>0 : (v!==undefined&&v!==null&&v!==''&&v!==false); }
  function qzEsc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function qzAge(){ if(!QZ.dob) return null; var b=new Date(QZ.dob+'T12:00:00'), n=new Date(); if(isNaN(b)) return null; var a=n.getFullYear()-b.getFullYear(); if(n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate())) a--; return a; }
  var qFem=function(){ return QZ.gender==='Female'; };
  var qCyc=function(){ return qFem()&&QZ.cycle!=='Menopause'; };
  var YN=['Yes','No'];
  function Fd(k,l,t,ph){ return {k:k,l:l||'',t:t||'text',ph:ph||''}; }
  var QS=[
    {sec:'About you'},
    {id:'name',q:'Your name',req:['first'],f:[Fd('first','First name'),Fd('last','Last name')]},
    {id:'contact',q:'How can we reach you?',req:['phone'],f:[Fd('phone','Phone','tel','(555) 000-0000'),Fd('email','Email','email','you@email.com')]},
    {id:'gender',q:'Gender',req:['gender'],k:'gender',ch:['Female','Male']},
    {id:'dob',q:'Date of birth',f:[Fd('dob','','date')]},
    {id:'job',q:'What is your profession?',f:[Fd('job','','text','e.g. teacher, driver, nurse')]},
    {sec:'Women’s health',show:qFem},
    {id:'cycle',q:'Your cycle',show:qFem,k:'cycle',ch:['Regular','Irregular',['Menopause','Menopause (no period for 12+ months)'],'Prefer not to say']},
    {id:'hot',q:'Do you have hot flashes or trouble sleeping?',show:function(){ return qFem()&&(QZ.cycle==='Irregular'||QZ.cycle==='Menopause'); },k:'hot',ch:YN},
    {id:'period',q:'First day of last period',show:qCyc,f:[Fd('period','','date')]},
    {id:'preg',q:'Are you pregnant now?',show:qCyc,k:'preg',ch:YN},
    {id:'kids',q:'Do you have children?',show:qFem,k:'kids',ch:YN,sub:{v:'Yes',f:[Fd('lastbirth','When did you last give birth?','date')]}},
    {id:'bf',q:'Are you breastfeeding?',show:function(){ return qFem()&&QZ.kids==='Yes'; },k:'bf',ch:YN},
    {sec:'Your goal'},
    {id:'goal',q:'What is your goal?',req:['goal'],k:'goal',ch:['Lose weight','Keep my weight','Eat healthier']},
    {id:'body',q:'Your weight and height',err:'Please enter your real weight and height (numbers in the usual range)',req:function(){ var r=QZ.units==='met'?['wkg','hcm']:['weight','hft']; if(QZ.units!=='met'&&qzHas(QZ.hin)) r.push('hin'); return r; },units:{imp:[Fd('weight','Current weight (lbs)','number'),Fd('hft','Feet','number'),Fd('hin','Inches','number')],met:[Fd('wkg','Current weight (kg)','number'),Fd('hcm','Height (cm)','number')]},bmi:1},
    {id:'target',q:'Target weight',units:{imp:[Fd('target','','number','lbs')],met:[Fd('tkg','','number','kg')]}},
    {sec:'Daily routine'},
    {id:'sport',q:'Do you play sports?',k:'sport',ch:YN,sub:{v:'Yes',f:[Fd('sportwhat','Which sport, and how often?')]}},
    {id:'act',q:'How active are you during the day?',k:'act',ch:['Mostly sitting (office work)','Light: walks, 1–2 workouts a week','Active: 3–5 workouts a week','Very active: daily training']},
    {id:'sleep',q:'Your sleep',f:[Fd('bed','I go to bed at','time'),Fd('wake','I wake up at','time')]},
    {id:'coffee',q:'Coffee a day',k:'coffee',ch:['None','1 cup','2 cups','3 cups or more']},
    {id:'water',q:'How much water do you drink a day?',k:'water',ch:['Less than 1 liter','1–2 liters','2–3 liters','More than 3 liters']},
    {id:'alc',q:'Alcohol',k:'alc',ch:['Never','Sometimes','Every week']},
    {id:'smoke',q:'Smoking',k:'smoke',ch:['No','Yes']},
    {id:'vit',q:'Do you take vitamins or sports nutrition?',k:'vit',ch:YN,sub:{v:'Yes',f:[Fd('vitwhat','What do you take?')]}},
    {sec:'Health'},
    {id:'diab',q:'Do you have diabetes?',k:'diab',ch:YN,sub:{v:'Yes',f:[Fd('diabwhat','Which pills do you take, and what did your doctor advise?','area')]}},
    {id:'allergy',q:'Do you have any allergies?',k:'allergy',ch:YN,sub:{v:'Yes',f:[Fd('allwhat','What are you allergic to?')]}},
    {id:'cond',q:'Any other health conditions?',k:'cond',ch:YN,sub:{v:'Yes',f:[Fd('condwhat','Please describe','area')]}},
    {id:'meds',q:'Do you take any medication?',k:'meds',ch:YN,sub:{v:'Yes',f:[Fd('medwhat','What do you take?','area')]}},
    {id:'dig',q:'Any digestion problems?',k:'dig',ch:YN,sub:{v:'Yes',f:[Fd('digwhat','Please describe','text','Bloating, constipation, heartburn…')]}},
    {sec:'Food'},
    {id:'foods',q:'Foods you don’t eat',note:'Open the list and mark what we should leave out.',k:'foods',multi:1,ch:[],xk:['foodsAll'],f:[Fd('foodother','Anything else?')]},
    {id:'diet',q:'Have you tried a diet before?',k:'diet',ch:YN,sub:{v:'Yes',f:[Fd('dietwhat','Which one, and what was the result?','area')]}},
    {sec:'Final questions'},
    {id:'startd',q:'When would you like to start?',show:function(){ return qzOrderFlow(); } /* only when ordering → no start date for people who only use the app (Armen 2026-12-13) */,req:['startd'],note:'Our team will confirm the start day.',f:[Fd('startd','','date')]},
    {id:'addr',q:'Delivery address',req:['street','city','zip'],f:[Fd('street','Street address','text','747 E Green St'),Fd('apt','Apt / unit','text','Apt 400'),Fd('city','City'),Fd('state','State','text','CA'),Fd('zip','ZIP code','text','91101'),Fd('code','Building entry code','text','Optional')]},
    {id:'hear',q:'How did you hear about us?',k:'hear',ch:['Instagram','From the web','A friend recommended','Advertising','I’m already a customer','Other']},
    {id:'sign',q:'Confirm and sign',req:['cert','hcons','sign'],sign:1}
  ];
  QS.forEach(function(c,i){ if(!c.id) c.id='s'+i; if(c.units) c.f=c.units.imp.concat(c.units.met); });
  var QZQS=QS; /* renderApp has its own local QS (versions), so the profile view reads the questions through this name */
  /* Food list for the questionnaire. Placeholder: later this list is loaded from the Menu section (each item can get a real photo in img). */
  var PRODUCTS=[{c:"Meat & fish",items:[{v:"Beef",e:"🥩",img:""},{v:"Pork",e:"🥓",img:""},{v:"Chicken",e:"🍗",img:""},{v:"Turkey",e:"🦃",img:""},{v:"Lamb",e:"🍖",img:""},{v:"Fish",e:"🐟",img:""},{v:"Seafood",e:"🦐",img:""}]},{c:"Dairy & eggs",items:[{v:"Eggs",e:"🥚",img:""},{v:"Dairy",e:"🥛",img:""},{v:"Cheese",e:"🧀",img:""},{v:"Cottage cheese",e:"🥣",img:""},{v:"Yogurt",e:"🍶",img:""},{v:"Butter",e:"🧈",img:""}]},{c:"Vegetables",items:[{v:"Tomatoes",e:"🍅",img:""},{v:"Cucumbers",e:"🥒",img:""},{v:"Bell pepper",e:"🫑",img:""},{v:"Onion",e:"🧅",img:""},{v:"Garlic",e:"🧄",img:""},{v:"Mushrooms",e:"🍄",img:""},{v:"Broccoli",e:"🥦",img:""},{v:"Eggplant",e:"🍆",img:""},{v:"Carrots",e:"🥕",img:""},{v:"Beets",e:"🟣",img:""},{v:"Zucchini",e:"🥒",img:""},{v:"Spinach",e:"🥬",img:""},{v:"Corn",e:"🌽",img:""}]},{c:"Fruits & berries",items:[{v:"Avocado",e:"🥑",img:""},{v:"Banana",e:"🍌",img:""},{v:"Apples",e:"🍎",img:""},{v:"Citrus",e:"🍊",img:""},{v:"Strawberries",e:"🍓",img:""},{v:"Grapes",e:"🍇",img:""},{v:"Kiwi",e:"🥝",img:""},{v:"Pineapple",e:"🍍",img:""}]},{c:"Grains & legumes",items:[{v:"Gluten",e:"🌾",img:""},{v:"Rice",e:"🍚",img:""},{v:"Buckwheat",e:"🟤",img:""},{v:"Oats",e:"🥣",img:""},{v:"Beans",e:"🫘",img:""},{v:"Lentils",e:"🫘",img:""},{v:"Chickpeas",e:"🫛",img:""}]},{c:"Nuts & seeds",items:[{v:"Nuts",e:"🌰",img:""},{v:"Walnuts",e:"🌰",img:""},{v:"Almonds",e:"🥜",img:""},{v:"Peanuts",e:"🥜",img:""},{v:"Sesame",e:"⚪",img:""}]},{c:"Other",items:[{v:"Spicy food",e:"🌶️",img:""},{v:"Honey",e:"🍯",img:""},{v:"Soy",e:"🫘",img:""},{v:"Dried fruit",e:"🍑",img:""},{v:"Cilantro",e:"🌿",img:""},{v:"Dill",e:"🌿",img:""}]}];
  function fdAll(){ var a=[]; PRODUCTS.forEach(function(g){ g.items.forEach(function(it){ a.push(it); }); }); return a; }
  function fdFind(v){ var r=null; fdAll().forEach(function(it){ if(it.v===v) r=it; }); return r; }
  function fdThumb(it){ return '<span class="fdimg" aria-hidden="true">'+(it&&it.img?'<img src="'+it.img+'" alt="">':(it?it.e:''))+'</span>'; }
  function fdOpen(){ var old=document.getElementById('fdSheet'); if(old) old.remove();
    var d=document.createElement('div'); d.className='sheet-bg'; d.id='fdSheet';
    d.innerHTML='<div class="sheet fdsheet" role="dialog" aria-modal="true" aria-labelledby="fdT"><div class="grab"></div>'+
      '<div class="sumrow" style="align-items:center"><h2 id="fdT" style="font-size:22px;font-weight:900">Foods you don\u2019t eat</h2><button type="button" class="a-icon" id="fdX" aria-label="Close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'+
      '<input id="fdQ" type="search" placeholder="Search" autocomplete="off">'+
      '<div class="fdlist" id="fdList">'+PRODUCTS.map(function(g){ return '<div class="fdgrp"><div class="fdcat">'+g.c+'</div>'+g.items.map(function(it){ return '<button type="button" class="fdrow" data-fd="'+it.v+'">'+fdThumb(it)+'<span class="fdn">'+it.v+'</span><span class="fdck" aria-hidden="true"></span></button>'; }).join('')+'</div>'; }).join('')+'<p class="tiny" id="fdNone" hidden style="text-align:center;padding:20px 0">Nothing found</p></div>'+
      '<button type="button" class="btn btn-green" id="fdDone" style="width:100%;min-height:54px"><span>Done</span>&nbsp;<span class="num" id="fdCnt"></span></button></div>';
    document.body.appendChild(d); fdPaint(); }
  function fdPaint(){ var sel=Array.isArray(QZ.foods)?QZ.foods:[];
    $$('#fdSheet .fdrow').forEach(function(r){ var on=sel.indexOf(r.dataset.fd)>=0; r.classList.toggle('on',on); r.setAttribute('aria-pressed',on); });
    var c=$('#fdCnt'); if(c) c.textContent = sel.length?'('+sel.length+')':''; }
  function fdFilter(){ var q=($('#fdQ').value||'').trim().toLowerCase(), any=false;
    $$('#fdSheet .fdgrp').forEach(function(g){ var vis=0; $$('.fdrow',g).forEach(function(r){ var ok=!q||r.textContent.toLowerCase().indexOf(q)>=0||r.dataset.fd.toLowerCase().indexOf(q)>=0; r.hidden=!ok; if(ok) vis++; }); g.hidden=!vis; if(vis) any=true; });
    $('#fdNone').hidden=any; }
  window.addEventListener('click',function(e){ var sh=document.getElementById('fdSheet'); if(!sh||!e.target.closest) return;
    if(e.target===sh||e.target.closest('#fdX')||e.target.closest('#fdDone')){ sh.remove(); return; }
    var r=e.target.closest('#fdSheet .fdrow'); if(r){ var arr=Array.isArray(QZ.foods)?QZ.foods.slice():[], i=arr.indexOf(r.dataset.fd); if(i>=0) arr.splice(i,1); else arr.push(r.dataset.fd); QZ.foods=arr; if(arr.length) QZ.foodsAll=false; qzSave(); fdPaint(); qzApply(); }
  },true);
  window.addEventListener('input',function(e){ if(e.target&&e.target.id==='fdQ') fdFilter(); },true);
  window.addEventListener('keydown',function(e){ if(e.key==='Escape'){ var sh=document.getElementById('fdSheet'); if(sh) sh.remove(); } });
  /* who is filling in: someone ordering (came from #order/#start, or a guest) vs a signed-in person who only wants the app (Armen 2026-12-13: «I only want to register, but at the end it pushes me to the program») */
  window.addEventListener('hashchange',function(e){ if((location.hash||'')!=='#quiz') return; var from=String(e.oldURL||'').split('#')[1]||''; try{ sessionStorage.setItem('apri-qflow',(from==='order'||from==='start')?'order':'app'); }catch(x){} [30,600,2500].forEach(function(ms){ setTimeout(function(){ try{ qzApply(); var eb=document.querySelector('#qPage .qp-head .eyebrow'); if(eb) eb.hidden=!qzOrderFlow(); }catch(y){} },ms); }); });
  function qzOrderFlow(){ var f=''; try{ f=sessionStorage.getItem('apri-qflow')||''; }catch(x){} var signed=typeof MB!=='undefined'&&MB.user; if(!signed) return true; if(QZ.app==='yes') return false; return f==='order'; }
  /* «Set goal» → the questionnaire, scrolled to the target-weight question */
  document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('[data-qgo]'); if(!a) return; var k=a.dataset.qgo; setTimeout(function(){ var c=document.querySelector('#qPage [data-q="'+k+'"]'); if(c){ c.scrollIntoView({block:'center'}); var i=c.querySelector('input'); if(i) i.focus(); } },700); });
  function qzReq(c){ return typeof c.req==='function'? c.req() : c.req; }
  function qzStartOk(v){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'')); if(!m) return false; var d=new Date(+m[1],+m[2]-1,+m[3]); if(d.getMonth()!==+m[2]-1) return false; var t=new Date(); t.setHours(0,0,0,0); var lo=new Date(t.getTime()+2*864e5), hi=new Date(t.getTime()+365*864e5); return d>=lo&&d<=hi; }
  /* agent 2027-01-01: weight 40 / feet 40 / inches 40 were accepted and BMI showed «0.1» — body numbers must be in a real range (children included) */
  var QZR={weight:[20,900],wkg:[9,400],hft:[2,8],hin:[0,11.99],hcm:[60,250],target:[20,900],tkg:[9,400]};
  function qzInR(k){ var R=QZR[k], v=QZ[k]; if(!R||!qzHas(v)) return true; var n=+String(v).replace(',','.'); return isFinite(n)&&n>=R[0]&&n<=R[1]; }
  function qzOk(k){ return qzHas(QZ[k]) && (k!=='startd'||qzDateOk(QZ[k])) && qzInR(k); }
  /* start date: any real date is accepted; when it is sooner than we can prepare (2 days) or far away, the customer is told that our team will look at it and confirm the day (Armen 2026-12-13) */
  function qzDateOk(v){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v||'')); if(!m) return false; var d=new Date(+m[1],+m[2]-1,+m[3]); return d.getMonth()===+m[2]-1&&+m[1]>2000&&+m[1]<2100; }
  function qzStartNote(){ var c=document.querySelector('[data-q="startd"]'); if(!c) return; var n=c.querySelector('.q-stn'), v=QZ.startd||((c.querySelector('input[type=date]')||{}).value)||'', show=qzDateOk(v)&&!qzStartOk(v);
    if(!show){ if(n) n.remove(); return; } if(!n){ n=document.createElement('p'); n.className='q-stn'; n.setAttribute('role','status'); n.innerHTML='<span>Thank you! We usually need about 2 days to prepare. Our team will look at your date and confirm the start day with you.</span>'; var e=c.querySelector('.qerr'); c.insertBefore(n,e||null); } }
  document.addEventListener('input',function(e){ if(e.target&&e.target.closest&&e.target.closest('[data-q="startd"]')) setTimeout(qzStartNote,30); },true);
  document.addEventListener('change',function(e){ if(e.target&&e.target.closest&&e.target.closest('[data-q="startd"]')) setTimeout(qzStartNote,30); },true);
  new MutationObserver(function(){ if(document.querySelector('[data-q="startd"]')&&!document.querySelector('[data-q="startd"] .q-stn')&&QZ.startd&&!qzStartOk(QZ.startd)) qzStartNote(); }).observe(document.documentElement,{childList:true,subtree:true});
  function qzUnits(u){ if((QZ.units||'imp')===u) return; var r=function(x,d){ var m=Math.pow(10,d||0); return Math.round(x*m)/m; };
    if(u==='met'){ if(+QZ.weight) QZ.wkg=r(QZ.weight*0.45359,1); var ti=(+QZ.hft||0)*12+(+QZ.hin||0); if(ti) QZ.hcm=r(ti*2.54); if(+QZ.target) QZ.tkg=r(QZ.target*0.45359,1); }
    else { if(+QZ.wkg && r((+QZ.weight||0)*0.45359,1)!==+QZ.wkg) QZ.weight=r(QZ.wkg/0.45359,1);
      var ti0=(+QZ.hft||0)*12+(+QZ.hin||0); if(+QZ.hcm && r(ti0*2.54)!==+QZ.hcm){ var ti2=QZ.hcm/2.54; QZ.hft=Math.floor(ti2/12); QZ.hin=r(ti2-QZ.hft*12); if(QZ.hin>=12){ QZ.hft++; QZ.hin=0; } }
      if(+QZ.tkg && r((+QZ.target||0)*0.45359,1)!==+QZ.tkg) QZ.target=r(QZ.tkg/0.45359,1); }
    QZ.units=u; qzSave();
    ['weight','hft','hin','target','wkg','hcm','tkg'].forEach(function(k){ var el=document.querySelector('#qPage [data-f="'+k+'"]'); if(el) el.value = QZ[k]==null?'':QZ[k]; });
    qzApply(); }
  /* time answers: the customer picks the clock style — 24-hour (22:30) or AM/PM (10:30 PM); the answer is always saved as HH:MM (Armen 2026-12-13) */
  function qzTfmt(){ if(QZ.tfmt==='12'||QZ.tfmt==='24') return QZ.tfmt; var lg='hy'; try{ lg=localStorage.getItem('myapri-lang')||'hy'; }catch(e){} return (lg==='en'||lg==='es')?'12':'24'; }
  function qzTime(f){ var v=String(QZ[f.k]||''), m=/^(\d{1,2}):(\d{2})/.exec(v), H=m?+m[1]:null, M=m?+m[2]:null, t12=qzTfmt()==='12', o=function(val,txt,sel){ return '<option value="'+val+'"'+(sel?' selected':'')+'>'+txt+'</option>'; }, hs='', ms='', i;
    hs+=o('','––',H===null); if(t12){ for(i=1;i<=12;i++) hs+=o(i,i,H!==null&&((H%12)||12)===i); } else { for(i=0;i<24;i++) hs+=o(i,String(i).padStart(2,'0'),H===i); }
    ms+=o('','––',M===null); for(i=0;i<60;i+=5) ms+=o(i,String(i).padStart(2,'0'),M!==null&&Math.floor(M/5)*5===i);
    var ap=t12?'<select class="tp-ap" aria-label="AM / PM">'+o('am','AM',H!==null?H<12:f.k!=='bed')+o('pm','PM',H!==null?H>=12:f.k==='bed') /* agent 2026-12-30: empty bedtime starts on PM */+'</select>':'';
    return '<label class="f"><span>'+f.l+'</span><span class="tpick" data-tk="'+f.k+'" data-tl="'+qzEsc(f.l)+'"><select class="tp-h" aria-label="'+qzEsc(f.l)+' · hour">'+hs+'</select><b aria-hidden="true">:</b><select class="tp-m" aria-label="'+qzEsc(f.l)+' · minutes">'+ms+'</select>'+ap+'<input type="hidden" data-f="'+f.k+'" value="'+qzEsc(v)+'"></span></label>'; }
  document.addEventListener('change',function(e){ var tp=e.target.closest&&e.target.closest('.tpick'); if(!tp) return; var h=tp.querySelector('.tp-h').value, m=tp.querySelector('.tp-m').value, ap=tp.querySelector('.tp-ap'), inp=tp.querySelector('input[data-f]');
    if(h===''){ inp.value=''; } else { var H=+h; if(ap){ H=H%12+(ap.value==='pm'?12:0); } if(m==='') { m='0'; tp.querySelector('.tp-m').value='0'; } inp.value=String(H).padStart(2,'0')+':'+String(+m).padStart(2,'0'); }
    inp.dispatchEvent(new Event('input',{bubbles:true})); },true);
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-tf]'); if(!b) return; QZ.tfmt=b.dataset.tf; qzSave(); var card=b.closest('.qq'); if(!card) return; card.querySelectorAll('[data-tf]').forEach(function(x){ var on=x.dataset.tf===QZ.tfmt; x.classList.toggle('on',on); x.setAttribute('aria-pressed',on); });
    card.querySelectorAll('.tpick').forEach(function(tp){ var k=tp.dataset.tk, lab=tp.closest('label.f'), nl=document.createElement('div'); nl.innerHTML=qzTime({k:k,l:tp.dataset.tl||(lab.querySelector('span')||{}).textContent||''} /* agent 2026-12-26: English label, so the translator matches «… · hour» again */); lab.replaceWith(nl.firstChild); }); });
  function qzFld(f){
    if(f.t==='time') return qzTime(f);
    var v=QZ[f.k]==null?'':QZ[f.k], lab=f.l?'<span>'+f.l+'</span>':'', ph=(f.ph?' placeholder="'+f.ph+'"':'')+(!f.l&&f.al?' aria-label="'+qzEsc(f.al)+'"':'');
    if(f.t==='area') return '<label class="f">'+lab+'<textarea data-f="'+f.k+'"'+ph+'>'+qzEsc(v)+'</textarea></label>';
    return '<label class="f">'+lab+'<input data-f="'+f.k+'" type="'+f.t+'"'+(f.t==='number'?' inputmode="decimal" min="'+(QZR[f.k]?QZR[f.k][0]:0)+'"'+(QZR[f.k]?' max="'+QZR[f.k][1]+'"':''):'')+ph+' value="'+qzEsc(v)+'"></label>';
  }
  function qzCard(c){
    if(c.sec) return '<h2 class="qsec-h" data-q="'+c.id+'">'+c.sec+'</h2>';
    var h='<div class="qq'+(c.req?' req':'')+'" data-q="'+c.id+'"><div class="qh"><span class="qn" aria-hidden="true"></span><h3>'+c.q+'</h3></div>';
    if(c.note) h+='<p style="margin:-6px 0 0;font-size:14px;color:var(--muted)">'+c.note+'</p>';
    if(c.ch) h+='<div class="qchips" data-k="'+c.k+'" data-multi="'+(c.multi?1:0)+'">'+c.ch.map(function(o){ var v=Array.isArray(o)?o[0]:o, l=Array.isArray(o)?o[1]:o; return '<button type="button" class="chip" data-v="'+v+'">'+l+'</button>'; }).join('')+'</div>';
    if(c.id==='foods') h+='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="ringedit" id="fdAllEat" style="min-height:46px;padding:4px 10px;justify-content:center;text-align:center;line-height:1.2"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg><span>I eat everything</span></button><button type="button" class="ringedit" id="fdOpen" style="min-height:46px;padding:4px 10px;justify-content:center;text-align:center;line-height:1.2"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg><span>All foods</span></button></div>';
    if(c.units) h+='<div class="seg" style="grid-template-columns:repeat(2,1fr)"><button type="button" data-qu="imp">lbs · ft</button><button type="button" data-qu="met">kg · cm</button></div>'+
      '<div class="qf" data-u="imp"'+(c.units.imp.length>1?' style="grid-template-columns:1fr 1fr"':'')+'>'+c.units.imp.map(function(f,i){ return i===0&&c.units.imp.length>1? qzFld(f).replace('<label class="f">','<label class="f" style="grid-column:1/-1">') : qzFld(f); }).join('')+'</div>'+
      '<div class="qf" data-u="met">'+c.units.met.map(qzFld).join('')+'</div>';
    if(c.f&&c.f.some(function(f){ return f.t==='time'; })){ var tf=qzTfmt(); h+='<div class="seg tfmt" role="group" aria-label="Clock" style="grid-template-columns:repeat(2,1fr);margin-bottom:10px"><button type="button" data-tf="24" class="'+(tf==='24'?'on':'')+'" aria-pressed="'+(tf==='24')+'">24 h · 22:30</button><button type="button" data-tf="12" class="'+(tf==='12'?'on':'')+'" aria-pressed="'+(tf==='12')+'">AM/PM · 10:30 PM</button></div>'; }
    if(!c.units&&c.f) h+='<div class="qf">'+c.f.map(function(f){ return qzFld(f.l?f:Object.assign({al:c.q.replace(/<[^>]*>/g,'')},f)); }).join('')+'</div>';
    if(c.bmi) h+='<div class="qbmi"><b id="qzBmi" class="num">–</b><span>Your BMI. We use it to set your daily calories.</span></div>';
    if(c.sub) h+='<div class="qsub" data-k="'+c.k+'" data-v="'+c.sub.v+'">'+c.sub.f.map(qzFld).join('')+'</div>';
    if(c.sign){ var d=new Date(); h+='<label class="qchk"><input type="checkbox" data-f="cert"'+(QZ.cert?' checked':'')+'><span>I confirm that my answers are true.</span></label>'+'<label class="qchk"><input type="checkbox" data-f="hcons"'+(QZ.hcons?' checked':'')+'><span>I agree that Apricota may use the health information in this questionnaire (weight, height, health conditions, allergies, foods I don\'t eat, medicines) only to plan, cook and deliver my meals and to show my progress in My Apricota. It is not shared or sold for advertising. I can delete it at any time with «Delete account». <a href="/terms.html#privacy" target="_blank" rel="noopener">Privacy</a></span></label>'+'<label class="qchk mb-sms" style="display:flex;gap:10px;align-items:flex-start;border-radius:14px;padding:12px;font-weight:500;font-size:14px;line-height:1.45"><input type="checkbox" data-f="smsok"'+(QZ.smsok?' checked':'')+'><span><span>'+'Text me about my meal plan from Apricota at the number I gave: a delivery notice with the time and a photo after each delivery, plus plan start, a reminder before my plan ends, and pauses. Up to 35 messages a month. Apricota does not charge for these texts; message and data rates from your carrier may apply. Reply STOP to opt out, HELP for help. Not required to order.'+'</span> <a href="/terms.html#sms" target="_blank" rel="noopener">SMS terms</a></span></label>'+(function(){ var ini=((QZ.first||'').charAt(0)+(QZ.last||'').charAt(0)).toUpperCase()||'AS'; return '<label class="f"><span>Your initials</span><input data-f="sign" class="qini" type="text" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="'+qzEsc(ini)+'" value="'+qzEsc(QZ.sign||'')+'"></label><p class="tiny" style="margin:-4px 0 0;font-size:13px">Type the first letters of your first and last name</p>'; })()+'<p class="tiny" style="font-size:14px"><span>Date</span> <b class="num">'+(d.getMonth()+1)+'/'+d.getDate()+'/'+d.getFullYear()+'</b></p>'; }
    return h+'<p class="qerr" hidden>'+(c.err||'Please answer this question')+'</p></div>';
  }
  /* opening the questionnaire after «who is it for» was answered elsewhere (sign-up window): build the real form, not the chooser (virtual testers 2026-12-12) */
  window.addEventListener('hashchange',function(){ if((location.hash||'')==='#quiz'&&QZ.who&&!document.querySelector('#qPage .qq')) qzBuild(); });
  function qzBuild(){
    var pg=$('#qPage'); if(!pg) return;
    if(!QZ.who&&(QZ.sent||QZ.goal||QZ.weight)) QZ.who='me';
    if(!QZ.who){ pg.innerHTML='<div class="qp-head"><a href="#home" style="font-weight:800;text-decoration:none">← Back to home</a><h1>Questionnaire</h1></div>'+whoBox(''); return; }
    pg.innerHTML='<div class="qp-head"><a href="#home" style="font-weight:800;text-decoration:none">← Back to home</a>'+(qzOrderFlow()?'<p class="eyebrow">Step 2 of 3 · Questionnaire</p>':'')+'<h1>Questionnaire</h1><p>Answer in any order. Your answers are saved as you go.</p></div>'+
      whoBox(QZ.who||'me')+QS.map(qzCard).join('')+
      '<div class="qbar"><div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px"><span class="qcnt" id="qCnt"></span><div class="bar"><i id="qBar2" style="width:0"></i></div></div><button type="button" class="btn btn-green" id="qSend">Send questionnaire</button></div>';
    var sd=pg.querySelector('[data-f="startd"]'); if(sd){ var m=new Date(Date.now()+2*864e5); sd.min=m.getFullYear()+'-'+String(m.getMonth()+1).padStart(2,'0')+'-'+String(m.getDate()).padStart(2,'0'); var x=new Date(Date.now()+365*864e5); sd.max=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); }
    qzApply();
  }
  function fmtD(v){ if(!v) return ''; var p=String(v).split('-'); return p.length===3? (+p[1])+'/'+(+p[2])+'/'+p[0] : v; }
  function startReqPaint(){ var el=document.getElementById('oStartReq'); if(!el) return;
    el.innerHTML = QZ.startd ? '<span>You asked to start on</span> <b class="num">'+fmtD(QZ.startd)+'</b>. <span>Our team will confirm the start day.</span>' : '<span>Tell us in the questionnaire when you would like to start.</span> <a href="#quiz" style="font-weight:800">Questionnaire</a>'; }
  function admOrders(){ try{ return JSON.parse(localStorage.getItem('myapri-orders')||'[]')||[]; }catch(x){ return []; } }
  function admSave(o){ try{ localStorage.setItem('myapri-orders',JSON.stringify(o)); }catch(x){} }
  function admPaint(){ var box=document.getElementById('admStart'); if(!box) return; var O=admOrders();
    box.innerHTML='<div class="sumrow" style="align-items:center"><h2>Start days to confirm</h2><span class="badge b-end num">'+O.filter(function(o){return o.status==='pending';}).length+'</span></div>'+
      (O.length? O.slice().reverse().map(function(o){ var pend=o.status==='pending';
        return '<div class="city" style="flex-wrap:wrap;align-items:center"><div style="display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 180px"><b>'+qzEsc(o.name)+'</b><span style="color:var(--muted);font-size:14px">'+String(o.prog).split(' · ').map(function(x){ return '<span>'+qzEsc(x)+'</span>'; }).join(' · ')+' · <span class="num">'+o.total+'</span> · '+(o.pay==='zelle'?'Zelle':'<span>Card</span>')+' · '+(o.paid?'<span>Paid</span>':'<b style="color:#C2410C">Waiting for payment</b>')+'</span>'+(o.pay==='zelle'?'<span style="font-size:14px"><span>Zelle from</span>: <b>'+qzEsc(o.from)+'</b>'+(o.ref?' · № '+qzEsc(o.ref):'')+'</span>':'')+'<span style="font-size:14px"><span>Requested</span>: <b class="num">'+fmtD(o.req)+'</b></span></div>'+
          (pend&&!o.paid? '<button type="button" class="btn btn-peach" data-adm-paid="'+o.id+'" style="min-height:44px;padding:0 16px">Payment received</button>' : pend? '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><input type="date" data-adm-d="'+o.id+'" value="'+(o.req||'')+'" style="width:auto;min-height:44px"><button type="button" class="btn btn-green" data-adm-ok="'+o.id+'" style="min-height:44px;padding:0 16px">Confirm</button></div>'
                : '<span class="badge b-act"><span>Confirmed</span> · <span class="num">'+fmtD(o.start)+'</span></span>')+'</div>'; }).join('')
        : '<p style="margin:0;color:var(--muted)">No new orders.</p>'); }
  window.addEventListener('click',function(e){ var pd=e.target.closest&&e.target.closest('[data-adm-paid]'); if(pd){ var O2=admOrders(); O2.forEach(function(o){ if(String(o.id)===pd.dataset.admPaid) o.paid=true; }); admSave(O2); admPaint(); return; }
    var b=e.target.closest&&e.target.closest('[data-adm-ok]'); if(!b) return; var O=admOrders(), id=b.dataset.admOk, inp=document.querySelector('[data-adm-d="'+id+'"]');
    O.forEach(function(o){ if(String(o.id)===id){ o.status='confirmed'; o.start=inp&&inp.value||o.req; } }); admSave(O); admPaint(); },true);
  window.addEventListener('hashchange',function(){ if(location.hash==='#order') startReqPaint(); if(location.hash==='#admin') admPaint(); });
  setTimeout(function(){ startReqPaint(); admPaint(); },0);
  function qzApply(){
    var pg=$('#qPage'); if(!pg||!pg.querySelector('.qq')) return; var tot=0, ans=0, a=qzAge();
    QS.forEach(function(c){ var el=pg.querySelector('[data-q="'+c.id+'"]'); if(!el) return; var vis=!c.show||c.show(); el.hidden=!vis; if(c.sec||!vis) return;
      var keys=(c.k?[c.k]:[]).concat((c.f||[]).map(function(f){return f.k;})).concat(c.xk||[]), ok=c.sign? (qzHas(QZ.cert)&&qzHas(QZ.hcons)&&qzHas(QZ.sign)) : keys.some(function(k){return qzHas(QZ[k]);});
      tot++; if(ok) ans++; el.classList.toggle('done',ok);
      if(el.classList.contains('miss')&&c.req&&qzReq(c).every(function(k){return qzOk(k);})){ el.classList.remove('miss'); el.querySelector('.qerr').hidden=true; }
    });
    var fb=pg.querySelector('.qchips[data-k="foods"]'); if(fb){ var fsel=Array.isArray(QZ.foods)?QZ.foods:[]; $$('.chip',fb).forEach(function(ch){ if(fsel.indexOf(ch.dataset.v)<0) ch.remove(); }); fb.hidden=!fsel.length; }
    var fe=$('#fdAllEat'); if(fe){ fe.classList.toggle('on',!!QZ.foodsAll); fe.setAttribute('aria-pressed',!!QZ.foodsAll); }
    if(fb&&Array.isArray(QZ.foods)) QZ.foods.forEach(function(v){ if(!fb.querySelector('[data-v="'+v.replace(/"/g,'')+'"]')){ var b=document.createElement('button'); b.type='button'; b.className='chip'; b.dataset.v=v; var it=fdFind(v); b.innerHTML=(it?'<span aria-hidden="true">'+(it.img?'':it.e)+' </span>':'')+'<span>'+v+'</span>'; fb.appendChild(b); } });
    $$('.qchips',pg).forEach(function(box){ var k=box.dataset.k, val=QZ[k]; $$('.chip',box).forEach(function(b){ var on=Array.isArray(val)? val.indexOf(b.dataset.v)>=0 : val===b.dataset.v; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); }); });
    $$('.qsub',pg).forEach(function(s){ s.hidden = QZ[s.dataset.k]!==s.dataset.v; });
    var mb=pg.querySelector('[data-k="cycle"] [data-v="Menopause"]'); if(mb) mb.hidden = a!==null && a<40 && QZ.cycle!=='Menopause';
    var un=QZ.units||'imp'; $$('[data-u]',pg).forEach(function(g){ g.hidden=g.dataset.u!==un; }); $$('[data-qu]',pg).forEach(function(b){ b.classList.toggle('on',b.dataset.qu===un); b.setAttribute('aria-pressed',b.dataset.qu===un); });
    var bmiv=null; if(un==='met'){ var wk=+QZ.wkg, hm=(+QZ.hcm||0)/100; if(wk&&hm>0.8) bmiv=wk/(hm*hm); } else { var w=+QZ.weight, inch=(+QZ.hft||0)*12+(+QZ.hin||0); if(w&&inch>30) bmiv=w/(inch*inch)*703; }
    if(!['weight','hft','hin','wkg','hcm'].every(qzInR)) bmiv=null; ['weight','hft','hin','wkg','hcm','target','tkg'].forEach(function(k){ var el=pg.querySelector('[data-f="'+k+'"]'); if(!el) return; if(qzInR(k)) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid','true'); });
    var bm=$('#qzBmi'); if(bm) bm.textContent = bmiv? bmiv.toFixed(1) : '–';
    $('#qCnt').textContent=(tot?Math.round(ans/tot*100):0)+'% answered'; /* Armen 2026-12-28 3Ա: % only — the total jumps when extra questions open */ $('#qBar2').style.width=(tot?Math.round(ans/tot*100):0)+'%';
  }
  function qzSend(){
    var pg=$('#qPage'), first=null;
    QS.forEach(function(c){ if(!c.req) return; var el=pg.querySelector('[data-q="'+c.id+'"]'); if(!el||el.hidden) return; var ok=qzReq(c).every(function(k){return qzOk(k);}); el.classList.toggle('miss',!ok); el.querySelector('.qerr').hidden=ok; if(!ok&&!first) first=el; });
    if(first){ first.scrollIntoView({behavior:'smooth',block:'center'}); return; }
    QZ.sent=new Date().toISOString(); if(QZ.smsok&&!QZ.sms_at) QZ.sms_at=QZ.sent; if(QZ.hcons&&!QZ.hcons_at) QZ.hcons_at=QZ.sent; /* health-data consent time (legal, Armen 2026-12-15) */ if(!QZ.smsok) delete QZ.sms_at; qzSave();
    S.goal=Math.max(0,['Lose weight','Keep my weight','Eat healthier'].indexOf(QZ.goal));
    var fo=function(id,v){ var el=document.getElementById(id); if(el&&v&&!el.value) el.value=v; };
    fo('oAddr',QZ.street); fo('oApt',QZ.apt); fo('oCity',QZ.city); fo('oZip',QZ.zip); fo('oCode',QZ.code); fo('oPhone',QZ.phone);
    try{ renderOrder(); }catch(x){}
    S.type = QZ.goal==='Lose weight' ? 0 : 1; try{ renderTabs(); renderOrder(); renderOQ(); }catch(x){} startReqPaint();
    if(!qzOrderFlow()){ /* app user: straight to the personal page, no program offer (Armen 2026-12-13) */ A.tab='home'; A.focus=null; location.hash='my-apri'; try{ renderApp(); }catch(x){} toast('Questionnaire saved ✓'); window.scrollTo(0,0); return; }
    location.hash='order';
  }
  (function(){ var pg=$('#qPage'); if(!pg) return;
    window.addEventListener('click',function(e){
      if(!e.target.closest||!e.target.closest('#qPage')) return;
      if(e.target.closest('#fdOpen')){ fdOpen(); return; }
      if(e.target.closest('#fdAllEat')){ QZ.foodsAll=!QZ.foodsAll; if(QZ.foodsAll) QZ.foods=[]; qzSave(); qzApply(); return; }
      var qu=e.target.closest('[data-qu]'); if(qu){ qzUnits(qu.dataset.qu); return; }
      var b=e.target.closest('.qchips .chip');
      if(b){ var box=b.parentNode, k=box.dataset.k, v=b.dataset.v;
        if(box.dataset.multi==='1'){ var arr=Array.isArray(QZ[k])?QZ[k].slice():[], i=arr.indexOf(v); if(i>=0) arr.splice(i,1); else arr.push(v); QZ[k]=arr; }
        else QZ[k] = QZ[k]===v ? '' : v;
        qzSave(); qzApply(); return; }
      if(e.target.closest('#qSend')){ qzSend(); return; }
      if(e.target.closest('#qEdit')){ qzBuild(); window.scrollTo(0,0); }
    },true);
    function onIn(e){ var t=e.target; if(!t.dataset||!t.dataset.f) return; QZ[t.dataset.f] = t.type==='checkbox' ? t.checked : t.value; qzSave(); qzApply(); }
    pg.addEventListener('input',onIn); pg.addEventListener('change',onIn);
  })();
  /* start flow: + button → program → account → questionnaire */
  var STF={step:2,err:'',a:{}};
  function stGroup(p){ var n=S.people; if(n<2) return '';
    return unit(p,n)<p.price
      ? '<span style="font-size:14px;font-weight:700;color:var(--green-btn)"><span>People:</span> <b class="num">'+n+'</b> · <b class="num">'+money(unit(p,n))+'</b> <span>each</span> · <span>Total:</span> <b class="num">'+money(unit(p,n)*n)+'</b></span>'
      : '<span style="font-size:14px;font-weight:700;color:var(--muted)"><span>Total:</span> <b class="num">'+money(p.price*n)+'</b> · <span>No group discount on 1 week</span></span>'; }

  var IG_URL='https://www.instagram.com/apricota.am/';
  function fpCard(){ return '<div class="fp-card"><div class="fp-col fp-free"><h3>🆓 <span>Free account</span></h3><ul><li><span>Calorie calculator</span></li><li><span>Weight and measurements</span></li><li><span>Water and meal tracking</span></li></ul></div>'+
    '<div class="fp-col fp-paid"><h3>🍽 <span>With a plan</span></h3><ul><li><span>5 meals delivered every day</span></li><li><span>A plan built for your goal</span></li><li><span>No foods you don’t eat</span></li><li><span>Pause with 24 hours’ notice</span></li></ul></div>'+
    '<p class="fp-note"><span>You can choose a plan later. It’s not required.</span></p></div>'; }
  function igInvite(){ return '<a class="ig-inv" href="'+IG_URL+'" target="_blank" rel="noopener"><span class="ig-ic" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></span><span><b><span>Follow us on Instagram</span></b><small><span>Our programs, menu and all the details are on our page.</span></small></span></a>'; }
  function stAcct(){ try{ return JSON.parse(localStorage.getItem('myapri-acct')||'null'); }catch(x){ return null; } }
  /* who is the plan for — asked before the questionnaire (Armen 2026-12-12): me or a family member */
  var WHO=[['me','Me'],['0','Mother'],['1','Father'],['2','Son'],['3','Daughter'],['4','Spouse'],['5','Other']]; /* Armen 2026-12-20: no emoji, «Me» on its own row, family in an even 3-column grid */
  function whoBox(cur){ var fam=cur&&cur!=='me', nm=fam?(WHO.filter(function(w){ return w[0]===cur; })[0]||['',''])[1]:'';
    var wid='whoH'+(whoBox.n=(whoBox.n||0)+1);
    return '<div class="who-box"><h2 id="'+wid+'">Who is the plan for?</h2><div class="who-ch" role="group" aria-labelledby="'+wid+'">'+WHO.map(function(w,i){ var me=w[0]==='me'; return (i===1?'<p class="who-or"><span>Or for a family member</span></p><div class="who-fam">':'')+'<button type="button" class="who-c'+(me?' me':'')+(cur===w[0]?' on':'')+'" data-stwho="'+w[0]+'" aria-pressed="'+(cur===w[0])+'">'+(me?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>':'')+'<span>'+w[1]+'</span></button>'; }).join('')+'</div></div>'+
      (fam?'<p class="who-n"><span>You pay and keep the receipts, so first you need your own account. Next you fill in the details and the questionnaire for your family member.</span></p>':'')+'</div>'; }
  setInterval(function(){ if((location.hash||'')!=='#order') return; var v=document.getElementById('v-order'); if(!v||v.querySelector('.who-box')) return; var h1=v.querySelector('h1'); if(!h1) return; var d=document.createElement('div'); d.innerHTML=whoBox('me'); var box=d.firstChild; box.classList.add('who-ord'); h1.parentNode.insertBefore(box,h1.nextSibling); },800);
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('#v-order [data-stwho]'); if(!b) return; if(b.dataset.stwho!=='me') famGo(b.dataset.stwho); });
  function famGo(rel){ try{ sessionStorage.setItem('apri-fam-rel',rel); }catch(x){} location.hash='family'; }
  function stRender(){
    var pg=$('#stPage'); if(!pg) return; var h, ac=stAcct();
    if(ac){
      h='<div class="qp-head"><h1>Start your plan</h1><p class="tiny" style="font-size:14px;margin-top:6px"><span>Signed in as</span> <b style="color:var(--ink)">'+qzEsc(ac.name)+'</b> · <button type="button" class="lnk" id="stOut" style="padding:0">Log out</button></p></div>'+whoBox(STF.who)+(STF.who?'<button type="button" class="btn btn-green" id="stGo" style="width:100%;min-height:54px">'+(STF.who==='me'?'Go to questionnaire':'Continue')+'</button>':'');
    } else {
      var A=STF.a, fl=function(id,lab,type,ph,ac){ return '<label class="f"><span>'+lab+'</span><input id="'+id+'" type="'+type+'"'+(ph?' placeholder="'+ph+'"':'')+(ac?' autocomplete="'+ac+'"':'')+' value="'+qzEsc(A[id]||'')+'"'+(type==='password'?' style="padding-right:52px"':'')+'>'+(type==='password'?'<button type="button" class="pweye" aria-label="Show password" aria-pressed="false"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="eo" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle class="eo" cx="12" cy="12" r="3"/><path class="ec" d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg></button>':'')+'</label>'; };
      h='<div class="qp-head"><p class="eyebrow">Step 1 of 3 · Create your account</p><h1>Create your account</h1></div>'+whoBox(STF.who)+(STF.who?fpCard()+
        '<form class="qq" id="stForm" novalidate><div class="qf" style="grid-template-columns:1fr">'+
        fl('stName','Full name','text','','name')+fl('stEmail','Email','email','you@email.com','username')+fl('stPhone','Phone','tel','(555) 000-0000','tel')+fl('stPw','Password','password','At least 6 characters','new-password')+fl('stPw2','Confirm password','password','','new-password')+
        '</div>'+mbConsentBox('stOk')+mbSmsBox('stSms')+mbMktBox('stMkt')+'<p class="qerr" id="stErr"'+(STF.err?'':' hidden')+'>'+STF.err+'</p>'+(STF.err===window.MB_EXISTS&&window.mbExistBtns?window.mbExistBtns():'')+'<button class="btn btn-green" style="width:100%;min-height:54px">Create account and continue</button><p class="tiny" style="text-align:center;font-size:14px"><span>Already have an account?</span> <a href="#my-apri" data-mbm="in2" style="font-weight:800">Log in</a></p></form>':'');
    }
    pg.innerHTML=h;
  }
  (function(){ var pg=$('#stPage'); if(!pg) return;
    window.addEventListener('click',function(e){ var aw=e.target.closest&&e.target.closest('#aPanel [data-stwho]'); if(aw){ if(aw.dataset.stwho!=='me') famGo(aw.dataset.stwho); return; } var qw=e.target.closest&&e.target.closest('#qPage [data-stwho]'); if(qw){ var v=qw.dataset.stwho; if(v==='me'){ QZ.who='me'; qzSave(); qzBuild(); window.scrollTo(0,0); } else famGo(v); return; } },true);
    window.addEventListener('click',function(e){
      if(!e.target.closest||!e.target.closest('#stPage')) return;
      var pmb=e.target.closest('.pm'); if(pmb){ e.stopPropagation(); try{ setPeople(S.people+(+pmb.dataset.p)); }catch(x){ S.people=Math.max(1,Math.min(10,S.people+(+pmb.dataset.p))); } stRender(); return; }
      var t=e.target.closest('[data-st-type]'); if(t){ S.type=+t.dataset.stType; try{ renderTabs(); renderOrder(); }catch(x){} stRender(); return; }
      var l=e.target.closest('[data-st-len]'); if(l){ S.len=+l.dataset.stLen; try{ renderOrder(); }catch(x){} stRender(); return; }
      var eye=e.target.closest('.pweye'); if(eye){ var inp=eye.parentNode.querySelector('input'), show=inp.type==='password'; inp.type=show?'text':'password'; eye.classList.toggle('on',show); eye.setAttribute('aria-pressed',show); eye.setAttribute('aria-label',show?'Hide password':'Show password'); inp.focus(); return; }
      if(e.target.closest('#stOut')){ try{ localStorage.removeItem('myapri-acct'); }catch(x){} stRender(); return; }
      var wb=e.target.closest('[data-stwho]'); if(wb){ STF.who=wb.dataset.stwho; stRender(); setTimeout(function(){ var f=document.querySelector('#stPage [data-stwho="'+STF.who+'"]'); if(f) f.focus(); },0); return; }
      if(e.target.closest('#stGo')){ if(STF.who&&STF.who!=='me'){ famGo(STF.who); return; } QZ.who='me'; qzSave(); if(!document.querySelector('#qPage .qq')) qzBuild(); location.hash='quiz'; return; }
      if(e.target.closest('#stNext')&&stAcct()){ if(!QZ.goal){ QZ.goal = S.type===0 ? 'Lose weight' : 'Eat healthier'; qzSave(); } if(document.querySelector('#qPage .qq')) qzApply(); else qzBuild(); location.hash='quiz'; return; }
      if(e.target.closest('#stNext')){ STF.step=2; STF.err=''; stRender(); window.scrollTo(0,0); return; }
      if(e.target.closest('#stBack')){ STF.step=1; stRender(); window.scrollTo(0,0); }
    },true);
    pg.addEventListener('submit',function(e){
      e.preventDefault(); var v=function(id){ return ($('#'+id).value||'').trim(); };
      STF.a={stName:v('stName'),stEmail:v('stEmail'),stPhone:v('stPhone')};
      var pw=$('#stPw').value, pw2=$('#stPw2').value;
      STF.err = (!STF.a.stName||!STF.a.stEmail||!STF.a.stPhone||!pw) ? 'Please fill in all fields' : pw.length<6 ? 'Password must be at least 6 characters' : pw!==pw2 ? 'Passwords don’t match' : !(document.getElementById('stOk')||{}).checked ? 'Please tick the box to agree' : '';
      if(STF.err){ stRender(); return; }
      var stB=pg.querySelector('#stForm .btn'); if(stB) stB.disabled=true;
      mbSignUp({name:STF.a.stName,email:STF.a.stEmail.toLowerCase(),phone:STF.a.stPhone,pw:pw,sms:!!(document.getElementById('stSms')||{}).checked,mkt:!!(document.getElementById('stMkt')||{}).checked},function(err,signedIn){ if(stB) stB.disabled=false; if(err){ STF.err=err; stRender(); return; } if(!signedIn) toast('We sent you an email. Tap the link in it to confirm your account.'); stDone(); });
    });
    function stDone(){
      try{ localStorage.setItem('myapri-acct',JSON.stringify({name:STF.a.stName,email:STF.a.stEmail,phone:STF.a.stPhone})); }catch(x){}
      var parts=STF.a.stName.split(/\s+/);
      if(!QZ.first) QZ.first=parts[0]; if(!QZ.last&&parts.length>1) QZ.last=parts.slice(1).join(' ');
      if(!QZ.email) QZ.email=STF.a.stEmail; if(!QZ.phone) QZ.phone=STF.a.stPhone;
      var fw=STF.who&&STF.who!=='me'; if(!fw) QZ.who='me';
      qzSave(); qzBuild(); STF.err=''; STF.a={}; stRender();
      if(fw){ famGo(STF.who); return; } location.hash='quiz';
    }
    stRender();
  })();
  document.addEventListener('click',function(e){
    if(e.target.closest&&e.target.closest('#isPlus')){ if((location.hash||'')==='#my-apri') return; /* on my Apricota the + logs today's weight (virtual testers 2026-12-11: it always went to the questionnaire) */ e.preventDefault(); e.stopImmediatePropagation(); STF.step=2; STF.err=''; if(stAcct()){ if(!document.querySelector('#qPage .qq')) qzBuild(); location.hash='quiz'; return; } stRender(); if(location.hash==='#start') window.scrollTo(0,0); else location.hash='start'; }
  },true);
  (function(){ var il=document.querySelector('#island .login'); if(il) il.setAttribute('aria-label','My profile'); var ip=$('#isPlus'); if(ip) ip.setAttribute('aria-label','Start your plan'); function ipLbl(){ var b=$('#isPlus'); if(b) b.setAttribute('aria-label',(location.hash||'')==='#my-apri'?"Log today's weight":'Start your plan'); if(typeof walk==='function'){} } window.addEventListener('hashchange',ipLbl); ipLbl(); })();
  /* ===== my Apricota admin — modelled on the Nectar of Armenia admin ===== */
  var ADX={tab:'dash',per:7,sel:null,q:'',of:'all',prop:null};
  function axLS(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(x){ return d; } }
  function axSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(x){} axDbPush(); }
  /* Admin settings are also kept in the artifact's private store (owner only), so they are the same on every device
     and Claude can read them to update Chef Apri. */
  var AXSYNC=['myapri-curov','myapri-curorder','myapri-ppl','myapri-size','myapri-excl','myapri-menu','myapri-exp','myapri-expon','myapri-buys','myapri-buyck','myapri-buyx','myapri-prices','myapri-paycfg','myapri-zips','myapri-custno'];
  var axDbRef=null, axDbLoaded=false, axDbBusy=false, axDbAgain=false, axDbT=null, axDbLast='';
  function axClaude(){ var W=[window]; try{ W.push(window.parent); }catch(x){} try{ W.push(window.top); }catch(x){} for(var i=0;i<W.length;i++){ try{ if(W[i].claude&&W[i].claude.use) return W[i].claude; }catch(x){} } return null; }
  function axDbPayload(){ var v={}; AXSYNC.forEach(function(k){ var x=axLS(k,null); if(x!=null) v[k]=x; }); var chef=null; try{ chef=JSON.parse(chefExport()); delete chef.at; }catch(x){} return {v:v,chef:chef}; }
  function axDbPush(){ if(!axDbRef||!axDbLoaded) return; clearTimeout(axDbT); axDbT=setTimeout(function(){ if(axDbBusy){ axDbAgain=true; return; }
      var P=axDbPayload(), js=JSON.stringify(P); if(js===axDbLast) return; axDbBusy=true; P.at=new Date().toISOString();
      var fin=function(ok){ axDbBusy=false; if(ok) axDbLast=js; if(axDbAgain){ axDbAgain=false; axDbPush(); } };
      axDbRef.set(P).then(function(){ fin(true); },function(){ fin(false); }); },1500); }
  (function axDbInit(n){ var c=axClaude(); if(!c){ if((n||0)<20) setTimeout(function(){ axDbInit((n||0)+1); },500); return; }
    c.use('db').then(function(db){ if(!db) return; axDbRef=db.doc('admin/settings');
      var tm=setTimeout(function(){ axDbLoaded=true; },10000);
      axDbRef.get().then(function(sn){ clearTimeout(tm); if(sn.exists){ var v=(sn.data()||{}).v||{}; AXSYNC.forEach(function(k){ if(v[k]!==undefined){ try{ localStorage.setItem(k,JSON.stringify(v[k])); }catch(x){} } }); var dd=sn.data()||{}; axDbLast=JSON.stringify({v:dd.v||{},chef:dd.chef||null}); }
        axDbLoaded=true; try{ axApplyPrices(); axApplyPay(); }catch(x){} try{ axRender(); }catch(x){} axDbPush(); },function(){ clearTimeout(tm); axDbLoaded=true; }); },function(){}); })(0);
  function axHash(s){ var h=5381; for(var i=0;i<s.length;i++){ h=((h<<5)+h+s.charCodeAt(i))|0; } return 'h'+(h>>>0).toString(36); }
  function axIso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function axOff(n){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()+n); return d; }
  function axDate(iso){ return iso? new Date(iso+'T12:00:00') : null; }
  function axIn(){ try{ return sessionStorage.getItem('myapri-admin-in')==='1'; }catch(x){ return !!ADX.inMem; } }
  function axSetIn(v){ try{ if(v) sessionStorage.setItem('myapri-admin-in','1'); else sessionStorage.removeItem('myapri-admin-in'); }catch(x){} ADX.inMem=v; }
  function m2(x){ x=+x||0; return '$'+x.toLocaleString('en-US',{minimumFractionDigits:x%1?2:0,maximumFractionDigits:2}); }
  function axNum(t){ return +String(t||'').replace(/[^\d.]/g,'')||0; }
  function sp(t){ return '<span>'+qzEsc(t)+'</span>'; }

  /* prices and payment settings come from the admin */
  function axApplyPrices(){ var P=axLS('myapri-prices',null)||(window.APRI_CFG&&window.APRI_CFG.prices); if(!P) return; PLANS.forEach(function(p,i){ if(P[i]){ p.price=+P[i].price||p.price; p.group=+P[i].group||p.group; p.pair=+P[i].pair||0; } }); }
  function axPayCfg(){ var c=axLS('myapri-paycfg',null)||(window.APRI_CFG&&window.APRI_CFG.pay)||{}; return {zphone:c.zphone||'(515) 522-5555',zname:c.zname||'Apricota Inc',fee:c.fee==null?3:+c.fee,zon:c.zon===true}; }
  function axApplyPay(){ var c=axPayCfg(), z=document.getElementById('zPhone'), n=document.getElementById('zName'), w=document.getElementById('zNameW'); if(z) z.textContent=c.zphone; if(n) n.textContent=c.zname; if(w) w.hidden=!c.zname;
    /* Armen 2026-12-18: Bank of America is closing; Zelle stays hidden until it is registered on the new Chase account (Admin → Payment settings) */
    var zb=document.querySelector('[data-pm="zelle"]'); if(zb){ zb.hidden=!c.zon; if(!c.zon&&typeof PM!=='undefined'&&PM==='zelle'&&typeof setPM==='function') setPM('card'); } }

  /* real customers and finances from Armen's Excel books (2023–2026) */
  var HF={cust:[],months:[],inv:[],dates:{}}; try{ HF=JSON.parse(document.getElementById('hfData').textContent); }catch(x){}
  function axPurge(){ if(axLS('myapri-demo-purged',0)) return; admSave(admOrders().filter(function(o){ return !o.demo; })); axSet('myapri-pauses',axLS('myapri-pauses',[]).filter(function(p){ return !p.demo; })); axSet('myapri-demo-purged',1); }
  function axSeed(){ axPurge(); }
  function hfWeekRange(lbl){ var m=String(lbl||'').match(/(\d{1,2})\s+(\d{1,2})\s+(\d{4})\s*-\s*(\d{1,2})\s+(\d{1,2})\s+(\d{4})/); if(!m) return null;
    var mk=function(a,b,y){ a=+a; b=+b; if(a>12){ var t=a; a=b; b=t; } return new Date(+y,a-1,b,12); }; return [mk(m[1],m[2],m[3]),mk(m[4],m[5],m[6])]; }
  function hfPaidOn(c,d){ if(window.apriCuPaid){ var X=apriCuPaid(c,d); if(X!==undefined) return X; } var t=+d; for(var i=0;i<c.hist.length;i++){ var h=c.hist[i], L=HF.dates[h[0]+'-'+h[1]]||[];
      for(var k=0;k<5;k++){ if(!h[2][k]) continue; var r=hfWeekRange(L[k]); if(r&&t>=+r[0]-432e5&&t<=+r[1]+432e5) return h; } } return null; }
  var MONS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function hfMon(y,m){ return sp(MONS[m-1])+' <span class="num">'+y+'</span>'; }
  function axCust(){ var L=[], now=axOff(0), tm=axOff(1);
    HF.cust.forEach(function(c){ var last=c.hist[c.hist.length-1], first=c.hist[0], hn=hfPaidOn(c,now)||hfPaidOn(c,tm);
      L.push({id:'h'+c.phone.replace(/\D/g,''),hf:c,name:c.name||c.phone,city:c.city,phone:c.phone,addr:c.addr,prog:'',people:hn?hn[3]:1,days:0,day:0,start:'',status:hn?'active':'past',size:'M',excl:[],flags:[],total:c.total,pay:'',paid:true,demo:false,
        first:first[0]*100+first[1],last:last[0]*100+last[1],at:last[0]+'-'+String(last[1]).padStart(2,'0')+'-01'}); });
    admOrders().forEach(function(o){ var st=o.start?axDate(o.start):null, day=st?Math.round((now-st)/864e5)+1:0, days=o.days||28, ppl=+((String(o.prog).match(/× (\d+)/)||[0,1])[1]);
      var status = o.status==='declined'?'declined' : !o.paid?'unpaid' : o.status==='proposed'?'proposed' : o.status!=='confirmed'?'waiting' : day<1?'upcoming' : day>days?'done' : (days-day<=3?'ending':'active');
      var mine=!o.demo, R=mine&&typeof myReal==='function'?myReal():null;
      var WL=Array.isArray(o.with)?o.with.filter(function(w){ return w&&(w.first||w.phone); }):[], ppl0=WL.length?Math.max(1,ppl-WL.length):ppl;
      L.push({id:String(o.id),order:o,name:o.name,city:o.city||(mine?QZ.city:'')||'',phone:o.phone||(mine?QZ.phone:'')||'',prog:o.prog,people:ppl0,days:days,day:day,start:o.start||'',req:o.req,status:status,size:'M',excl:[],flags:[],total:axNum(o.total),pay:o.pay||'card',paid:!!o.paid,from:o.from,ref:o.ref,demo:!!o.demo,real:mine,R:R,at:o.at||axIso(new Date(+o.id||Date.now()))});
      /* Armen 2026-12-21: the other people of a group order are customers of their own, paid by this order */
      WL.forEach(function(w,i){ L.push({id:String(o.id)+'w'+i,order:o,with:w,viaName:o.name,viaNo:o.no,name:((w.first||'')+' '+(w.last||'')).trim()||w.phone,city:o.city||'',phone:w.phone||'',prog:o.prog,people:1,days:days,day:day,start:o.start||'',req:o.req,status:status,size:'M',excl:[],flags:[],total:0,pay:o.pay||'card',paid:!!o.paid,from:o.from,ref:o.ref,demo:!!o.demo,real:mine,R:null,at:o.at||axIso(new Date(+o.id||Date.now()))}); }); });
    /* the owner's own test orders never count */
    L=L.filter(function(c){ return !(c.order&&axIsTest(c.name)); });
    /* people per customer set by the admin (e.g. a pair that now orders for one) */
    var SZ=axLS('myapri-size',{}); L.forEach(function(c){ if(SZ[c.id]){ c.size=SZ[c.id]; c.sizeSet=true; } });
    var PP=axPpl(); L.forEach(function(c){ c.two=PP[c.id]!=null? PP[c.id]>1 : !!(c.hf&&c.hf.pair); if(PP[c.id]!=null) c.people=PP[c.id]; });
    /* apricota.am/admin: size and people come from the shared Customers list (Chef Apri) */
    if(window.apriCuApply) apriCuApply(L);
    return L; }
  /* list for Chef Apri: name, size, people and the days each current customer gets food (next 5 weeks) */
  function chefExport(){ var L=axCust(), cur=curSort(L.filter(avIsCur)), out=cur.map(function(c){ var days=[]; for(var i=-7;i<=35;i++){ var d=axOff(i); if(c.hf?hfPaidOn(c.hf,d):(i>=0&&i<28)) days.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')); }
      /* the name Chef Apri knows this customer by (linked by phone), not the old payment book's: the book called Tatev "Tatevik" and Chef Apri then showed a second, address-less "Tatevik" (2026-12-10) */
      /* linked by Chef Apri link, alias (aka), the same phone, then name — window.apriCuEntry (CU and cuOf live inside the boot script, 2026-12-20) */
      var ce=window.apriCuEntry?apriCuEntry(c):null;
      return {n:(ce&&ce.n)||c.name,ph:c.phone||'',size:c.sizeSet?c.size:'M',ppl:c.two?2:1,end:days.length?days[days.length-1]:'',days:days}; });
    return JSON.stringify({apri:'customers',at:new Date().toISOString(),list:out}); }
  function chefShowTx(t){ var b=document.getElementById('chefTx'); if(b){ b.hidden=false; b.value=t; b.select(); } }
  function axIsTest(n){ return /^(armen sargsyan|արմեն սարգսյան)$/i.test(String(n||'').trim()); }
  function axPpl(){ var P=axLS('myapri-ppl',null); if(!P){ P={h8185160087:1}; axSet('myapri-ppl',P); } return P; }
  function axTomorrow(L){ var tm=axOff(1), out=L.filter(function(c){ return c.hf&&hfPaidOn(c.hf,tm); }).map(function(c){ var h=hfPaidOn(c.hf,tm); return Object.assign({},c,{people:(h[3]>1?2:1),pairN:h[3]}); });
    out=out.concat(axTomorrowSite(L));
    /* the admin's choices win: stopped customers are left out, added ones are in; order follows the admin's list */
    var OV=axLS('myapri-curov',{}); out=out.filter(function(c){ return OV[c.id]!=='off'; });
    L.forEach(function(c){ if(OV[c.id]==='on'&&!out.some(function(x){ return x.id===c.id; })) out.push(Object.assign({},c,{people:(c.hf&&c.hf.pair)?2:(c.people||1)})); });
    /* Armen 2026-12-20: a customer archived in Chef Apri leaves tomorrow's list (and its «Don't eat») even if marked «on» here earlier */
    if(window.apriCuCur) out=out.filter(function(c){ var src=L.filter(function(x){ return x.id===c.id; })[0]||c; return apriCuCur(src)!==false; });
    var PP=axPpl(); out.forEach(function(c){ if(PP[c.id]!=null) c.people=PP[c.id]; });
    return curSort(out); }
  function curSort(A){ var O=axLS('myapri-curorder',[]); return A.slice().sort(function(a,b){ var i=O.indexOf(a.id), j=O.indexOf(b.id); return (i<0?1e6:i)-(j<0?1e6:j); }); }
  function axTomorrowSite(L){ var P=axLS('myapri-pauses',[]), tm=axOff(1);
    return L.filter(function(c){ if(c.hf) return false; if(!(c.status==='active'||c.status==='ending'||c.status==='upcoming')) return false; var st=axDate(c.start); if(!st||st>tm) return false; if(c.day+1>c.days) return false;
      return !P.some(function(p){ if(p.status!=='approved'||p.name!==c.name) return false; var f=axDate(p.from), e=new Date(+f+(p.days-1)*864e5); return tm>=f&&tm<=e; }); }); }
  var AX_ST={past:['Past customer','g'],waiting:['Waiting for start date','w'],unpaid:['Waiting for payment','r'],proposed:['New date proposed','w'],declined:['Declined','g'],upcoming:['Starts soon','w'],active:['Active',''],ending:['Ending soon','w'],done:['Finished','g']};
  function axTag(s){ var t=AX_ST[s]||[s,'']; return '<span class="ax-tag '+t[1]+'">'+qzEsc(t[0])+'</span>'; }
  function axProg(p){ return String(p).split(' · ').map(function(x){ var m=x.match(/^(.*) (× \d+)$/); return m? sp(m[1])+' '+m[2] : sp(x); }).join(' · '); }

  /* ---- screens ---- */
  function axLogin(){ var A=axLS('myapri-admin',null), e=ADX.err||'';
    if(!A) return '<div class="ax-login"><form id="axCreate" novalidate><p class="eyebrow">Apricota · Admin</p><h1 class="ax-h1">Create the admin account</h1><p class="tiny" style="margin:0;font-size:14px">Only you and your team will use this account.</p>'+
      '<label class="f"><span>Your name</span><input id="axN" autocomplete="name"></label><label class="f"><span>Email</span><input id="axE" type="email" autocomplete="email"></label><label class="f"><span>Password</span><input id="axP" type="password" placeholder="At least 8 characters" autocomplete="new-password"></label><label class="f"><span>Confirm password</span><input id="axP2" type="password" autocomplete="new-password"></label>'+
      (e?'<p class="qerr">'+qzEsc(e)+'</p>':'')+'<button class="btn btn-green" style="min-height:54px">Create admin account</button><a href="#home" style="text-align:center;font-weight:800;text-decoration:none">← Back to the website</a></form></div>';
    return '<div class="ax-login"><form id="axSign" novalidate><p class="eyebrow">Apricota · Admin</p><h1 class="ax-h1">Admin sign in</h1>'+
      '<label class="f"><span>Email</span><input id="axE" type="email" value="'+qzEsc(A.email)+'" autocomplete="username"></label><label class="f"><span>Password</span><input id="axP" type="password" autocomplete="current-password"></label>'+
      (e?'<p class="qerr">'+qzEsc(e)+'</p>':'')+'<button class="btn btn-green" style="min-height:54px">Sign in</button><a href="#home" style="text-align:center;font-weight:800;text-decoration:none">← Back to the website</a></form></div>'; }


  /* Menu ratings: every dish's average stars from customers (apri_dish_stats, admin only) */
  window.apriRatesRefresh=function(){ try{ if(ADX.tab==='rates') axRender(); }catch(x){} };
  /* ===== 📱 App users (Armen 2026-12-12): people who use the free my Apricota but don't order yet, kept apart from real customers,
     + conversion meter (how many app users became customers) + list for messages (only those who agreed to news) ===== */
  var AU={f:'all'};
  function auData(L){ var M=window.APRI_MEMBERS; if(!M) return null; var cust=(L||[]).filter(function(c){ return !c.demo; }), LK=mbLinks(), CL=(window.apriCuList&&apriCuList())||[];
    var d10=function(v){ return String(v||'').replace(/\D/g,'').slice(-10); };
    return M.map(function(m){ var ls=(m.data&&m.data.ls)||{}, q=ls['myapri-quiz']||{}, mk=ls['myapri-mkt']||{}, up=new Date(m.updated_at||m.created_at||0), P=[d10(m.phone),d10(q.phone)].filter(function(x){ return x.length===10; }), em=String(m.email||'').toLowerCase(), cand=null;
      cust.forEach(function(c){ if(cand) return; var cp=d10(c.phone), ce=String((c.order&&c.order.email)||'').toLowerCase(); if((cp&&P.indexOf(cp)>=0)||(ce&&ce===em)) cand={key:cp||ce,name:c.name,phone:c.phone||'',src:c.hf?'Customer history':'Order on the site'}; });
      CL.forEach(function(e){ if(cand) return; var a1=d10(e.ph), a2=d10(e.ph2); if((a1&&P.indexOf(a1)>=0)||(a2&&P.indexOf(a2)>=0)) cand={key:P.indexOf(a1)>=0?a1:a2,name:e.n,phone:e.ph+(e.ph2?' · '+e.ph2:''),src:e.arch?'Chef Apri Customers (archived)':'Chef Apri Customers'}; });
      var lk=LK[m.uid]; if(lk&&lk.st==='no'&&cand&&(!lk.ph||lk.ph===cand.key)) cand=null;
      var st=!cand?'app':(lk&&lk.st==='yes')?'yes':'check';
      return {m:m,c:st==='yes'?cand:null,cand:cand,st:st,name:m.name||((q.first||'')+' '+(q.last||'')).trim()||m.email,phone:m.phone||q.phone||'',email:m.email||'',joined:String(m.created_at||'').slice(0,10),last:String(m.updated_at||'').slice(0,10),
        act7:(Date.now()-up.getTime())<7*864e5,app:q.app!=='no',mkt:!!mk.on,mkAt:String(mk.at||'').slice(0,10)}; }); }
  /* Armen 2026-12-20: tap a registered customer (App users) → their profile: account, questionnaire, my Apricota */
  function auProfile(uid,o){ o=o||{}; var m=(window.APRI_MEMBERS||[]).filter(function(x){ return x.uid===uid; })[0]; if(!m&&!o.c) return; m=m||{data:{}};
    var qz=(m.data&&m.data.ls&&m.data.ls['myapri-quiz'])||{}, ph=m.phone||qz.phone||(o.c&&o.c.phone)||'', c=o.c||{id:'au-'+uid,name:m.name||((qz.first||'')+' '+(qz.last||'')).trim()||m.email||'',phone:ph,email:m.email||qz.email||''}; if(!c.email) c.email=m.email||qz.email||'';
    var q0=aqOf(c)||{}, Q={}; for(var k in q0) Q[k]=q0[k]; for(var k2 in qz) if(qz[k2]!==''&&qz[k2]!=null&&typeof qz[k2]!=='object') Q[k2]=qz[k2]; if(Array.isArray(qz.foods)&&!Q.foodsTxt) Q.foodsTxt=qz.foods.join(', ');
    var sec='', rows=AQF.map(function(f){ if(f[0]==='#'){ sec='<dt class="aq-sh">'+qzEsc(f[1])+'</dt>'; return ''; } var v=Q[f[0]]; if(v==null||v==='') return ''; var o=sec+'<dt>'+qzEsc(f[1])+'</dt><dd>'+qzEsc(aqLabel(f[0],String(v)))+'</dd>'; sec=''; return o; }).join('');
    var d10=String(ph).replace(/\D/g,'').slice(-10), mb=''; if(!o.onlyQ) try{ mb=axMember(c).replace(/<div class="au-ck"[\s\S]*?<\/div><\/div>/,''); }catch(x){}
    var ov=document.createElement('div'); ov.className='ax-ov au-pf'; ov.setAttribute('data-au-ovl','');
    ov.innerHTML='<div class="ax-modal" role="dialog" aria-modal="true" aria-labelledby="auPh"><div class="ax-mh"><h2 id="auPh">'+(o.onlyQ?'📝 ':'')+qzEsc(c.name)+'</h2><button type="button" class="ax-x" data-au-close aria-label="Close">×</button></div>'+
      (o.onlyQ?'':'<div class="ax-acts" style="flex-wrap:wrap">')+(o.onlyQ?'':(d10.length===10?'<a class="ax-btn" href="tel:+1'+d10+'">📞 '+qzEsc(ph)+'</a><a class="ax-btn line" href="sms:+1'+d10+'">💬 SMS</a>':'')+(c.email?'<a class="ax-btn line" href="mailto:'+qzEsc(c.email)+'">✉️ '+qzEsc(c.email)+'</a>':'')+'</div>')+
      '<div class="aq"><h3>📝 Հարցաշար</h3>'+(rows?'<dl class="ax-dl">'+rows+'</dl>':'<p class="tiny" style="margin:0;font-size:14px">Հարցաշար դեռ չկա։</p>')+'</div>'+mb+'</div>';
    var back=document.activeElement; document.body.appendChild(ov); document.body.style.overflow='hidden';
    var close=function(){ ov.remove(); document.body.style.overflow=''; document.removeEventListener('keydown',esc,true); if(back&&back.focus) try{ back.focus(); }catch(x){} };
    var esc=function(e){ if(e.key==='Escape'){ e.preventDefault(); close(); } else if(e.key==='Tab'){ var f=ov.querySelectorAll('a,button'); if(!f.length) return; var a=f[0], z=f[f.length-1]; if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } } };
    document.addEventListener('keydown',esc,true); ov.addEventListener('click',function(e){ if(e.target===ov||e.target.closest('[data-au-close]')) close(); }); ov.querySelector('[data-au-close]').focus(); }
  /* Armen 2026-12-20: in the Customers rows the name opens the customer's profile (their account / my Apricota), «📝 Questionnaire» opens only the questionnaire */
  function cuProfile(id,onlyQ){ var c=axCust().filter(function(x){ return x.id===id; })[0]; if(!c) return; var m=null; try{ m=mbOf(c); }catch(x){} auProfile(m?m.uid:'',{c:c,onlyQ:onlyQ}); }
  window.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-cu-pf],[data-cu-q]'); if(!b) return; e.preventDefault(); e.stopPropagation(); cuProfile(b.dataset.cuPf||b.dataset.cuQ,!!b.dataset.cuQ); },true);
  window.addEventListener('keydown',function(e){ var b=e.target.closest&&e.target.closest('[data-cu-pf],[data-cu-q]'); if(b&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); e.stopPropagation(); cuProfile(b.dataset.cuPf||b.dataset.cuQ,!!b.dataset.cuQ); return; }
    var r=e.target.matches&&e.target.matches('div.pb-r[data-ax-cust]')?e.target:null; if(r&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); r.click(); } },true);
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-au-uid]'); if(!b||e.target.closest('[data-mbl]')) return; e.preventDefault(); auProfile(b.dataset.auUid); });
  document.addEventListener('keydown',function(e){ var b=e.target.closest&&e.target.closest('.au-open[data-au-uid]'); if(b&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); auProfile(b.dataset.auUid); } });
  function axAppU(L){ var D=auData(L); if(!D) return '<div class="aq"><h3>📱 App users</h3><p>Accounts are not loaded (sign in as admin).</p></div>';
    var CK=D.filter(function(x){ return x.st==='check'; });
    var tot=D.length, cu=D.filter(function(x){ return x.st==='yes'; }), ap=D.filter(function(x){ return x.st==='app'; }), mk=ap.filter(function(x){ return x.mkt; }), pc=function(a,b){ return b?Math.round(a/b*100):0; };
    var card=function(n,l,sub,cls){ return '<div class="au-c'+(cls?' '+cls:'')+'"><b class="num">'+n+'</b><span>'+l+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</div>'; };
    var mo={}; D.forEach(function(x){ var k=x.joined.slice(0,7)||'—'; mo[k]=mo[k]||[0,0]; mo[k][0]++; if(x.st==='yes') mo[k][1]++; });
    var months=Object.keys(mo).sort().reverse().slice(0,12);
    var F=(AU.f==='all'?ap.concat(cu):ap).filter(function(x){ return AU.f==='mkt'?x.mkt:AU.f==='act'?x.act7:AU.f==='ordonly'?!x.app:true; }); /* Armen 2026-12-20: confirmed customers (e.g. Gor) stay visible under «All» */
    return '<div class="aq au"><h3>📱 App users and conversion</h3><p class="tiny" style="margin:0">App users use the free my Apricota but have no order yet. Customers are accounts that match our customer book or an order (by phone or email).</p>'+
      (CK.length?'<div class="au-ck"><h4>🔎 <span>Same person? Please check</span> <span class="num">('+CK.length+')</span></h4><p class="tiny" style="margin:0">The phone or email of these accounts matches a customer. Nothing is linked until you confirm.</p>'+CK.map(function(x){ return '<div class="au-pair"><div><small>apricota.am account</small><button type="button" class="lnk au-nm" data-au-uid="'+qzEsc(x.m.uid)+'"><b>'+qzEsc(x.name)+'</b></button><span>'+qzEsc(x.phone)+' · '+qzEsc(x.email)+'</span><span><span>Joined</span> <span class="num">'+x.joined+'</span></span></div><div class="au-eq" aria-hidden="true">⟷</div><div><small>'+qzEsc(x.cand.src)+'</small><b>'+qzEsc(x.cand.name)+'</b><span>'+qzEsc(x.cand.phone)+'</span></div><div class="au-act"><button type="button" class="ax-btn" data-mbl="yes" data-uid="'+qzEsc(x.m.uid)+'" data-ph="'+qzEsc(x.cand.key)+'" data-who="'+qzEsc(x.cand.name)+'">✓ <span>Same person</span></button><button type="button" class="ax-btn line" data-mbl="no" data-uid="'+qzEsc(x.m.uid)+'" data-ph="'+qzEsc(x.cand.key)+'" data-who="'+qzEsc(x.cand.name)+'">✗ <span>Different people</span></button></div></div>'; }).join('')+'</div>':'')+
      '<div class="au-grid">'+card(tot,'Accounts on apricota.am')+card(cu.length,'Became customers',pc(cu.length,tot)+'% <span>conversion · confirmed by you</span>','ok')+card(ap.length,'App users (no order yet)',CK.length?CK.length+' <span>waiting for your check</span>':'')+card(mk.length,'Agreed to news',pc(mk.length,ap.length)+'% of app users','mk')+'</div>'+
      '<div class="au-bar" role="img" aria-label="'+pc(cu.length,tot)+'% of accounts became customers"><i style="width:'+pc(cu.length,tot)+'%"></i></div>'+
      '<h4>By month of sign-up</h4><table class="au-t"><thead><tr><th>Month</th><th>Signed up</th><th>Became customers</th><th>%</th></tr></thead><tbody>'+months.map(function(k){ return '<tr><td>'+k+'</td><td class="num">'+mo[k][0]+'</td><td class="num">'+mo[k][1]+'</td><td class="num">'+pc(mo[k][1],mo[k][0])+'%</td></tr>'; }).join('')+'</tbody></table>'+
      '<h4>App users</h4><div class="au-f" role="group" aria-label="Filter">'+[['all','All'],['mkt','Agreed to news'],['act','Active in the last 7 days'],['ordonly','Chose «only orders»']].map(function(f){ return '<button type="button" class="'+(AU.f===f[0]?'on':'')+'" data-auf="'+f[0]+'" aria-pressed="'+(AU.f===f[0])+'">'+f[1]+'</button>'; }).join('')+'</div>'+
      '<p class="tiny" style="margin:0"><b class="num">'+F.length+'</b> <span>shown</span> · <button type="button" class="lnk" data-aucsv="1">⬇ <span>Download the news list (CSV, only those who agreed)</span></button></p>'+
      '<div class="au-list">'+(F.length?F.map(function(x){ return '<div class="au-r au-open" role="button" tabindex="0" data-au-uid="'+qzEsc(x.m.uid)+'" aria-label="'+qzEsc(x.name)+' · Open profile"><div><b>'+qzEsc(x.name)+'</b><small>'+qzEsc(x.phone||'')+' · '+qzEsc(x.email)+'</small></div><div class="au-m"><span>Joined</span> <span class="num">'+x.joined+'</span><br><span>Last active</span> <span class="num">'+(x.last||'—')+'</span></div><div class="au-tags">'+(x.st==='yes'?'<span class="tg ok">✓ <span>customer</span></span>':'')+(x.mkt?'<span class="tg ok">📣 <span>news ✓</span></span>':'<span class="tg">📣 <span>no news</span></span>')+(x.app?'':'<span class="tg">🛍️ <span>orders only</span></span>')+(x.act7?'<span class="tg ok">● <span>active</span></span>':'')+'</div></div>'; }).join(''):'<p class="tiny">Nobody here yet.</p>')+'</div>'+
      (cu.length?'<details class="au-yes"><summary><span>Confirmed: account = customer</span> <span class="num">('+cu.length+')</span></summary>'+cu.map(function(x){ return '<div class="au-r"><div><button type="button" class="lnk au-nm" data-au-uid="'+qzEsc(x.m.uid)+'"><b>'+qzEsc(x.name)+'</b></button><small>'+qzEsc(x.phone)+'</small></div><div class="au-m">⟷ '+qzEsc(x.c.name)+' · '+qzEsc(x.c.src)+'</div><div><button type="button" class="lnk" data-mbl="" data-uid="'+qzEsc(x.m.uid)+'">Undo</button></div></div>'; }).join('')+'</details>':'')+'</div>'; }
  document.addEventListener('click',function(e){ var l=e.target.closest&&e.target.closest('[data-mbl]'); if(l){ mbLinkSet(l.dataset.uid,l.dataset.mbl,l.dataset.ph,l.dataset.who); try{ toast(l.dataset.mbl==='yes'?'Linked ✓':l.dataset.mbl==='no'?'Marked as different people':'Undone'); }catch(x){} axRender(); return; } },true);
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-auf],[data-aucsv]'); if(!b) return;
    if(b.dataset.auf){ AU.f=b.dataset.auf; axRender(); return; }
    var D=auData(axCust())||[], R=D.filter(function(x){ return x.st==='app'&&x.mkt; }), q=function(v){ return '"'+String(v==null?'':v).replace(/"/g,'""')+'"'; };
    var csv='name,phone,email,joined,last_active,agreed_on\n'+R.map(function(x){ return [x.name,x.phone,x.email,x.joined,x.last,x.mkAt].map(q).join(','); }).join('\n');
    var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob(['﻿'+csv],{type:'text/csv'})); a.download='apricota-app-users-news-'+new Date().toISOString().slice(0,10)+'.csv'; document.body.appendChild(a); a.click(); a.remove(); });
  function axRates(){ var R=window.APRI_RATES, by={}; (R||[]).forEach(function(r){ by[r.dish]=r; });
    var names={}; DISHES.forEach(function(d){ names[d[0]]=1; }); Object.keys(by).forEach(function(k){ names[k]=1; });
    var st=function(r){ if(!r||!r.n) return ['none','No ratings yet']; var a=+r.avg; if(r.n>=5&&a<3) return ['bad','Replace']; if(r.n<5) return ['few','Few ratings']; if(a<3.8||r.low>=Math.max(2,r.n*0.3)) return ['watch','Watch']; return ['good','Keep']; };
    var L=Object.keys(names).map(function(k){ return {d:k,r:by[k]||null}; }), sort=ADX.rtSort||'low';
    var rank={bad:0,watch:1,few:2,good:3,none:4};
    L.sort(function(a,b){ var ra=a.r||{}, rb=b.r||{};
      if(sort==='best') return (+rb.avg||0)-(+ra.avg||0)||(rb.n||0)-(ra.n||0);
      if(sort==='fav') return (rb.favs||0)-(ra.favs||0);
      if(sort==='n') return (rb.n||0)-(ra.n||0);
      return rank[st(a.r)[0]]-rank[st(b.r)[0]]||(+ra.avg||9)-(+rb.avg||9); });
    var rated=L.filter(function(x){ return x.r&&x.r.n; }), tot=rated.reduce(function(a,x){ return a+x.r.n; },0), avg=tot?rated.reduce(function(a,x){ return a+x.r.avg*x.r.n; },0)/tot:0;
    var cnt={bad:0,watch:0,good:0}; L.forEach(function(x){ var k=st(x.r)[0]; if(cnt[k]!=null) cnt[k]++; });
    var h='<h1 class="ax-h1">⭐ '+sp('Menu ratings')+'</h1>';
    h+='<div class="ax-kpis"><div class="ax-k"><span>Ratings</span><b class="num">'+tot+'</b></div><div class="ax-k"><span>Average</span><b class="num">'+(tot?avg.toFixed(1)+' ★':'—')+'</b></div><div class="ax-k"><span>Keep</span><b class="num">'+cnt.good+'</b></div><div class="ax-k hot"><span>Watch or replace</span><b class="num">'+(cnt.watch+cnt.bad)+'</b></div></div>';
    h+='<div class="ax-card"><div class="rt-tools"><label for="rtSort">'+sp('Sort')+'</label><select id="rtSort">'+[['low','Needs attention first'],['best','Best rated'],['fav','Most favorites'],['n','Most ratings']].map(function(o){ return '<option value="'+o[0]+'"'+(o[0]===sort?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></div>';
    if(R==null) h+='<p class="rt-sub"><span>Ratings load from the database after you sign in to the admin.</span></p>';
    h+='<div class="ax-tbl"><table class="rt-t"><thead><tr><th scope="col">'+sp('Dish')+'</th><th scope="col">'+sp('Average')+'</th><th scope="col">'+sp('Ratings')+'</th><th scope="col">♥</th><th scope="col">'+sp('1–2 ★')+'</th><th scope="col">'+sp('Status')+'</th></tr></thead><tbody>'+
      L.map(function(x){ var r=x.r||{}, s=st(x.r), M=window.APRI_MENU, row=M&&M.DISHES.filter(function(d){ return d[0]===x.d; })[0], im=''; try{ im=row?M.phOf(row):''; }catch(e){}
        return '<tr><th scope="row"><span class="rt-d">'+(im?'<img src="'+String(im).replace(/"/g,'%22')+'" alt="" loading="lazy" width="56" height="56">':'<i aria-hidden="true">🍽️</i>')+'<span>'+qzEsc(x.d)+'</span></span></th><td class="num">'+(r.n?'<span class="rt-bar" style="--w:'+Math.round(r.avg/5*100)+'%"></span> '+(+r.avg).toFixed(1):'—')+'</td><td class="num">'+(r.n||0)+'</td><td class="num">'+(r.favs||0)+'</td><td class="num">'+(r.low||0)+'</td><td><span class="rt-s '+s[0]+'">'+sp(s[1])+'</span></td></tr>'; }).join('')+'</tbody></table></div>';
    h+='<p class="rt-sub"><span>Replace: 5 or more ratings and an average under 3. Watch: average under 3.8 or many 1–2 star ratings.</span></p></div>';
    setTimeout(function(){ var sel=document.getElementById('rtSort'); if(sel) sel.onchange=function(){ ADX.rtSort=sel.value; axRender(); }; },0);
    return h; }
  function axNavs(L){ var O=admOrders(), P=axLS('myapri-pauses',[]);
    var q=L.filter(function(c){ return c.status==='waiting'||c.status==='unpaid'; }).length, pz=P.filter(function(p){ return p.status==='pending'; }).length, un=O.filter(function(o){ return !o.paid&&o.status!=='declined'; }).length;
    return [['dash','📊','Dashboard',0],['fin','📈','Finances',0],['orders','🧾','Orders',q],['cust','👥','Customers',0],['kitchen','🍳','Kitchen',0],['menu','🍽️','Menu',0],['deliv','🚚','Deliveries and drivers',0],['zips','📍','Delivery area',0],['pauses','⏸️','Pause requests',pz],['pay','💳','Payments',un],['rates','⭐','Menu ratings',0],['appu','📱','App users',0],['prices','🏷️','Programs and prices',0],['acct','⚙️','Admin account',0]]; }

  function hfMonthRow(y,m){ for(var i=0;i<HF.months.length;i++){ var r=HF.months[i]; if(r.y===y&&r.m===m) return r; } return null; }
  function hfFood(r){ return r.food!=null?r.food:(r.buy?Object.keys(r.buy).reduce(function(a,k){ return a+r.buy[k]; },0):0); }
  function hfCosts(r){ return (r.work||0)+(r.deliv||0)+(r.stor||0)+hfFood(r); }
  function axDash(L){ var A=axLS('myapri-admin',{}), now=new Date(), y=now.getFullYear(), m=now.getMonth()+1, P=axLS('myapri-pauses',[]);
    var cur=hfMonthRow(y,m)||{}, ly=hfMonthRow(y-1,m)||{}, act=L.filter(function(c){ return c.status==='active'||c.status==='ending'; }), tm=axTomorrow(L);
    var wait=L.filter(function(c){ return c.status==='waiting'; }), unp=L.filter(function(c){ return c.status==='unpaid'; }), pz=P.filter(function(p){ return p.status==='pending'; }), att=wait.length+unp.length+pz.length;
    var h='<div><p class="eyebrow">'+m+'/'+now.getDate()+'/'+y+'</p><h1 class="ax-h1"><span>Hello</span>, '+qzEsc((A.name||'').split(' ')[0]||'Admin')+'</h1></div>';
    h+='<div class="ax-kpis"><div class="ax-k ax-money"><span>Income this month</span><b class="num">'+m2(cur.inc||0)+'</b><small><span>Same month last year</span>: <span class="num">'+m2(ly.inc||0)+'</span></small></div><div class="ax-k"><span>Customers this week</span><b class="num">'+act.length+'</b></div><div class="ax-k"><span>Meals to cook tomorrow</span><b class="num">'+tm.length*5+'</b><small><span class="num">'+tm.length+'</span> <span>people</span></small></div><div class="ax-k hot"><span>Needs your attention</span><b class="num">'+att+'</b></div></div>';
    var it=[]; if(wait.length) it.push(['orders',wait.length,'Start days to confirm']); if(unp.length) it.push(['pay',unp.length,'Zelle payments to check']); if(pz.length) it.push(['pauses',pz.length,'Pause requests']); var exn=exCount(L); if(exn) it.push(['kitchen',exn,'«Doesn’t eat» to approve']);
    var yinc=0, ycost=0; HF.months.forEach(function(r){ if(r.y===y){ yinc+=r.inc||0; ycost+=hfCosts(r); } });
    h+='<div class="ax-grid2"><div class="ax-card"><h2>Needs your attention</h2>'+(it.length? it.map(function(x){ return '<button type="button" class="ax-row" data-ax-tab="'+x[0]+'" style="border:0;cursor:pointer;text-align:left;font:inherit"><span class="who"><b>'+sp(x[2])+'</b></span><span class="ax-tag w num">'+x[1]+'</span></button>'; }).join('') : '<p style="margin:0;color:var(--muted)">All done for now.</p>')+'</div>';
    h+='<div class="ax-card ax-money"><h2><span>This year</span> <span class="num">'+y+'</span></h2><dl class="ax-dl"><dt>'+sp('Income')+'</dt><dd class="num">'+m2(yinc)+'</dd><dt>'+sp('Expenses')+'</dt><dd class="num">'+m2(ycost)+'</dd><dt>'+sp('Profit')+'</dt><dd class="num" style="color:var(--green-btn)">'+m2(yinc-ycost)+'</dd></dl><button type="button" class="ax-btn line" data-ax-tab="fin" style="align-self:flex-start">Open finances</button></div></div>';
    h+='<div class="ax-card"><h2>Customers this week</h2>'+(act.length? act.map(function(c){ return '<button type="button" class="ax-row" data-ax-cust="'+c.id+'" style="border:0;cursor:pointer;text-align:left;font:inherit"><span class="who"><b>'+qzEsc(c.name)+'</b><span>'+qzEsc(c.city)+' · '+qzEsc(c.phone)+'</span></span>'+(c.people>1?'<span class="ax-tag w">'+sp('2 people')+'</span>':'')+'</button>'; }).join('') : '<p style="margin:0;color:var(--muted)">None.</p>')+'</div>';
    return h; }
  var EXC=[['own','My salary'],['work','Staff salaries'],['deliv','Delivery & gas'],['util','Utilities'],['rent','Rent'],['food','Food'],['other','Other']];
  function exLS(){ try{ return JSON.parse(localStorage.getItem('myapri-exp')||'{}')||{}; }catch(x){ return {}; } }
  /* Armen 2026-12-07: a tick above each expense column; an unticked column is not counted as an expense (profit, KPIs) */
  function exOn(){ var o=axLS('myapri-exon',{})||{}, d={}; EXC.forEach(function(c){ d[c[0]]=o[c[0]]!==false; }); return d; }
  function exWeb(y,m){ var t=0; admOrders().forEach(function(o){ if(!o.paid||!o.at) return; var d=new Date(o.at); if(d.getFullYear()===y&&d.getMonth()+1===m) t+=+String(o.total||0).replace(/[^\d.]/g,'')||0; }); return t; }
  function exMonth(y,m){ var r=HF.months.filter(function(x){ return x.y===y&&x.m===m; })[0]||{}, E=exLS()[y+'-'+m]||{}, f=r.y?Math.round(hfFood(r)):null;
    var rc={}; axLS('myapri-buys',[]).forEach(function(b){ var d=new Date(b.d+'T12:00:00'); if(d.getFullYear()===y&&d.getMonth()+1===m){ var c=b.c||'food'; rc[c]=(rc[c]||0)+(+b.a||0); } });
    var pl=function(a,k){ return (a==null&&!rc[k])?(a==null?null:a):(+a||0)+(rc[k]||0); };
    var auto={inc:(r.inc||0)+exWeb(y,m), own:pl(null,'own'), work:pl(r.work,'work'), deliv:pl(r.deliv,'deliv'), util:pl(null,'util'), rent:pl(r.stor,'rent'), food:pl(f||null,'food'), other:pl(null,'other')}, v={};
    Object.keys(auto).forEach(function(k){ v[k]= E[k]!=null&&E[k]!=='' ? +E[k] : auto[k]; v['_'+k]=auto[k]; v['$'+k]=E[k]!=null&&E[k]!==''; v['r'+k]=rc[k]||0; }); return v; }
  var EXCOL={own:'#7C6FD6',work:'#2E9E91',deliv:'#E8925F',util:'#E6B84A',rent:'#5B8DD6',food:'#D96C8A',other:'#9AA5A3'};
  function exMN(k){ var l='en'; try{ l=localStorage.getItem('myapri-lang')||'en'; }catch(x){}
    var M={hy:['Հունվար','Փետրվար','Մարտ','Ապրիլ','Մայիս','Հունիս','Հուլիս','Օգոստոս','Սեպտեմբեր','Հոկտեմբեր','Նոյեմբեր','Դեկտեմբեր'],ru:['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],es:['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']};
    return (M[l]||MONS)[k-1]; }
  /* one simple table like the Excel sheet: month | income | each expense | profit; every cell can be typed into */
  function axXT(y){ var cols=EXC.filter(function(c){ if(['work','deliv','rent','food','other'].indexOf(c[0])>=0) return true; for(var m=1;m<=12;m++){ if(exMonth(y,m)[c[0]]) return true; } return false; }),
      lbl={work:'Staff salaries',deliv:'Delivery & gas',rent:'Rent',food:'Food',own:'My salary',util:'Utilities',other:'Other'}, T={inc:0,p:0}, nd=new Date(), cm=nd.getFullYear()===y?nd.getMonth()+1:0;
    cols.forEach(function(c){ T[c[0]]=0; });
    var cell=function(m,k,v){ return '<td><input class="num'+(v['$'+k]?' ed':'')+'" type="number" inputmode="decimal" min="0" step="any" data-ex="'+y+'-'+m+'" data-exk="'+k+'" value="'+(v[k]!=null&&v[k]!==0?Math.round(v[k]):'')+'" aria-label="'+exMN(m)+' '+k+'">'+(v['r'+k]&&!v['$'+k]?'<small class="xt-rc" title="Receipts">🧾 +'+m2(Math.round(v['r'+k]))+'</small>':'')+'</td>'; };
    var on=exOn(), body=''; for(var m=1;m<=12;m++){ var v=exMonth(y,m), c=0; EXC.forEach(function(k){ if(on[k[0]]) c+=v[k[0]]||0; }); var p=(v.inc||0)-c, any=(v.inc||0)||c; T.inc+=v.inc||0; T.p+=p; cols.forEach(function(k){ T[k[0]]+=v[k[0]]||0; });
      body+='<tr'+(m===cm?' class="cur"':'')+'><th scope="row">'+sp(MONS[m-1])+'</th>'+cell(m,'inc',v)+cols.map(function(k){ var h=cell(m,k[0],v); return on[k[0]]?h:h.replace('<td>','<td class="xt-off">'); }).join('')+'<td class="num pr'+(p<0?' neg':'')+'">'+(any?m2(Math.round(p)):'')+'</td></tr>'; }
    return '<div class="ax-card"><h2>'+sp('Month by month')+'</h2><div class="ax-tbl xt-w"><table class="xt"><thead><tr class="xt-tick"><th></th><th></th>'+cols.map(function(c){ return '<th><input type="checkbox" class="xt-cb" data-exon="'+c[0]+'"'+(on[c[0]]?' checked':'')+' title="Count as an expense" aria-label="'+qzEsc(lbl[c[0]])+'"></th>'; }).join('')+'<th></th></tr><tr><th>'+sp('Month')+'</th><th class="inc">'+sp('Income')+'</th>'+cols.map(function(c){ return '<th'+(on[c[0]]?'':' class="xt-off"')+'>'+sp(lbl[c[0]])+'</th>'; }).join('')+'<th class="pr">'+sp('Profit')+'</th></tr></thead><tbody>'+body+'</tbody>'+
      '<tfoot><tr><th scope="row">'+sp('Total')+'</th><td class="num">'+m2(Math.round(T.inc))+'</td>'+cols.map(function(c){ return '<td class="num'+(on[c[0]]?'':' xt-off')+'">'+m2(Math.round(T[c[0]]))+'</td>'; }).join('')+'<td class="num pr'+(T.p<0?' neg':'')+'">'+m2(Math.round(T.p))+'</td></tr></tfoot></table></div>'+
      '<p class="tiny" style="margin:10px 0 0;font-size:13px">'+sp('Profit = income minus all expenses. Click a number to change it; clear it to go back to the automatic number. Changed numbers are highlighted.')+'</p></div>'; }
  /* receipts: each receipt adds to its column (food, gas…) in the month of its date */
  var RCC=[['food','Food'],['deliv','Delivery & gas'],['rent','Rent'],['util','Utilities'],['work','Staff salaries'],['other','Other']];
  function axRc(y){ var nd=new Date(), m=ADX.rm&&ADX.ry===y?ADX.rm:(nd.getFullYear()===y?nd.getMonth()+1:12), key=y+'-'+String(m).padStart(2,'0');
    var B=axLS('myapri-buys',[]).filter(function(b){ return String(b.d||'').slice(0,7)===key; }).sort(function(a,b){ return a.d<b.d?1:(a.d>b.d?-1:b.id-a.id); }), tot=B.reduce(function(a,b){ return a+(+b.a||0); },0);
    var td=nd.getFullYear()+'-'+String(nd.getMonth()+1).padStart(2,'0')+'-'+String(nd.getDate()).padStart(2,'0'), dd=td.slice(0,7)===key?td:key+'-01', ov=exLS()[y+'-'+m]||{};
    var by={}; B.forEach(function(b){ var c=b.c||'food'; by[c]=(by[c]||0)+(+b.a||0); }), warn=Object.keys(by).filter(function(c){ return ov[c]!=null&&ov[c]!==''; });
    var h='<div class="ax-card rc" id="axRc"><div class="rc-hd"><h2>🧾 '+sp('Receipts')+'</h2><div class="rc-sw"><button type="button" class="ex-ar" data-rc-m="'+(m-1)+'"'+(m>1?'':' disabled')+' aria-label="Previous month">‹</button><b>'+exMN(m)+' '+y+'</b><button type="button" class="ex-ar" data-rc-m="'+(m+1)+'"'+(m<12?'':' disabled')+' aria-label="Next month">›</button></div></div>';
    h+='<form id="axRcF" class="rc-f"><label><span>'+sp('Date')+'</span><input type="date" id="rcD" value="'+dd+'" required></label><label><span>'+sp('Expense')+'</span><select id="rcC">'+RCC.map(function(c){ return '<option value="'+c[0]+'"'+(c[0]===(ADX.rcc||'food')?' selected':'')+'>'+c[1]+'</option>'; }).join('')+'</select></label>'+
      '<label><span>'+sp('Store')+'</span><input id="rcS" list="rcStores" autocomplete="off" placeholder="Costco"><datalist id="rcStores">'+STORES.filter(function(x){ return x!=='Other'; }).map(function(x){ return '<option value="'+x+'">'; }).join('')+'</datalist></label>'+
      '<label><span>'+sp('Amount')+'</span><span class="rc-iw"><span>$</span><input class="num" id="rcA" type="number" inputmode="decimal" min="0" step="0.01" required placeholder="0.00"></span></label><button class="ax-btn">'+sp('Add')+'</button></form>';
    if(warn.length) h+='<p class="rc-warn">'+sp('A number typed by hand in the table replaces the receipts for this month. Clear that cell in the table so the receipts are counted.')+'</p>';
    /* like the Excel sheet: one column per store, the store total on top, each receipt under it (food only) */
    (function(){ var r=HF.months.filter(function(x){ return x.y===y&&x.m===m; })[0]||{}, ST={}, order=[]; var add=function(n){ if(!ST[n]){ ST[n]={t:0,l:[]}; order.push(n); } return ST[n]; };
      STORES.forEach(function(n){ if(n!=='Other'&&r.buy&&r.buy[n]) add(n).t+=+r.buy[n]; }); if(r.buy) Object.keys(r.buy).forEach(function(n){ if(STORES.indexOf(n)<0){ add(n).t+=+r.buy[n]; } });
      B.slice().reverse().forEach(function(b){ if((b.c||'food')!=='food') return; var n=(b.s||'').trim()||'—', k=null; order.forEach(function(o){ if(o.toLowerCase()===n.toLowerCase()) k=o; }); var x=add(k||n); x.t+=+b.a||0; x.l.push(+b.a||0); });
      if(!order.length) return; var gt=order.reduce(function(a,n){ return a+ST[n].t; },0), mx=order.reduce(function(a,n){ return Math.max(a,ST[n].l.length); },0), rows='';
      for(var i=0;i<mx;i++) rows+='<tr><td></td>'+order.map(function(n){ var v=ST[n].l[i]; return '<td class="num">'+(v!=null?(Math.round(v*100)/100).toLocaleString('en-US'):'')+'</td>'; }).join('')+'</tr>';
      h+='<div class="ax-tbl"><table class="xt xs"><thead><tr><th>'+sp('Store')+'</th>'+order.map(function(n){ return '<th>'+qzEsc(n)+'</th>'; }).join('')+'</tr></thead><tbody><tr class="tot"><th scope="row">'+sp('Total')+' <b class="num">'+m2(Math.round(gt))+'</b></th>'+order.map(function(n){ return '<td class="num"><b>'+m2(Math.round(ST[n].t))+'</b></td>'; }).join('')+'</tr>'+rows+'</tbody></table></div>'; })();
    h+=B.length?'<details class="rc-det"><summary>'+sp('All receipts')+' ('+B.length+') — '+sp('fix or delete')+'</summary><div class="rc-l">'+B.map(function(b){ var c=b.c||'food', cn=(RCC.filter(function(x){ return x[0]===c; })[0]||RCC[0])[1];
        return '<div class="rc-r"><span class="rc-d num">'+String(+b.d.slice(8,10))+'</span><span class="rc-w"><b>'+qzEsc(b.s||'—')+'</b><small>'+sp(cn)+(b.n?' · '+qzEsc(b.n):'')+'</small></span><span class="rc-iw"><span>$</span><input class="num" type="number" inputmode="decimal" min="0" step="0.01" data-rced="'+b.id+'" value="'+(+b.a||0)+'" aria-label="Amount"></span><button type="button" class="by-x" data-by-del="'+b.id+'" aria-label="Delete">✕</button></div>'; }).join('')+'</div></details>'+
      '<div class="rc-t"><span>'+sp('Receipts')+' <b class="num">'+m2(Math.round(tot*100)/100)+'</b></span></div>'+(function(){ var V=exMonth(y,m); return RCC.filter(function(c){ return by[c[0]]; }).map(function(c){ var k=c[0], all=V[k]||0, before=V['$'+k]?null:Math.round((all-by[k])*100)/100;
        return '<div class="rc-sum"><span>'+sp(c[1])+' · '+exMN(m)+'</span><span class="num">'+(before!=null?m2(Math.round(before))+' + 🧾 '+m2(Math.round(by[k]*100)/100)+' = ':'')+'<b>'+m2(Math.round(all))+'</b></span></div>'; }).join(''); })()
      :'<p class="tiny" style="margin:0;font-size:14px">'+sp('No receipts this month yet.')+'</p>';
    return h+'<p class="tiny" style="margin:4px 0 0;font-size:13px">'+sp('Each receipt is added to its column in the table above, in the month of its date. Fix an amount right in the list, or delete it with ✕.')+'</p></div>'; }
  /* payments by customer: per month, who paid and how much (payment book + website orders + payments recorded in Chef Apri) */
  /* the month's weeks: from the payment book (Monday–Sunday labels), otherwise every Monday of the month */
  function axPayWeeks(y,m){ var W=(HF.dates[y+'-'+m]||[]).filter(Boolean).map(hfWeekRange).filter(Boolean);
    if(!W.length){ for(var d=1;d<=new Date(y,m,0).getDate();d++){ var x=new Date(y,m-1,d,12); if(x.getDay()===1) W.push([x,new Date(y,m-1,d+6,12)]); }
      if(W.length&&W[0][0].getDate()>1) W.unshift([new Date(y,m-1,1,12),new Date(y,m-1,W[0][0].getDate()-1,12)]); }
    if(!W.length) W.push([new Date(y,m-1,1,12),new Date(y,m,0,12)]); return W; }
  /* every payment, spread over the food days it pays for (apriPaySplit): pieces {n, d, a, src}. The payment book (weekly amounts),
     paid website orders and payments recorded in Chef Apri; each one covers the days until that customer's next payment. */
  function axPayPieces(){ var P=[], lbl=function(y,m,i){ var L=HF.dates[y+'-'+m]||[], r=hfWeekRange(L[i]); return r?r[0]:new Date(y,m-1,1+7*i,12); }, iso=function(t){ return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0'); };
    HF.cust.forEach(function(c){ (c.hist||[]).forEach(function(x){ (x[2]||[]).forEach(function(v,i){ if(+v>0) P.push({n:c.name,a:+v,pd:iso(lbl(x[0],x[1],i)),src:'book'}); }); }); });
    axLS('myapri-charges',[]).forEach(function(x){ if(x&&x.paid&&+x.amt>0) P.push({n:x.name,a:+x.amt,pd:String(x.paidAt||x.at||'').slice(0,10),from:x.from,to:x.to,k:+x.days||0,src:'extra'}); });
    admOrders().forEach(function(o){ if(!o.demo&&o.paid&&o.at) P.push({n:o.name,a:+String(o.total||0).replace(/[^\d.]/g,'')||0,pd:String(o.at).slice(0,10),src:'web'}); });
    var by={}; P.forEach(function(p){ var k=String(p.n||'').trim().toLowerCase(); (by[k]=by[k]||[]).push(p); }), out=[];
    Object.keys(by).forEach(function(k){ var L=by[k].sort(function(a,b){ return a.pd<b.pd?-1:a.pd>b.pd?1:0; });
      L.forEach(function(p,i){ var nx=''; for(var j=i+1;j<L.length;j++){ if(L[j].pd>p.pd){ nx=L[j].pd; break; } }
        (window.apriPaySplit?window.apriPaySplit(p.n,p.a,p.pd,p.from,p.to,nx,p.k||0):[{d:p.pd,a:p.a}]).forEach(function(q){ out.push({n:String(p.n||'—').trim(),d:q.d,a:q.a,src:p.src}); }); }); });
    return out; }
  /* who paid for month m (each payment's share for the food days of that month), split by week; customers with food days but no payment are listed too */
  function axPayRows(y,m,PC){ var W=axPayWeeks(y,m), by={}, ym=y+'-'+String(m).padStart(2,'0'), wk=function(ds){ var t=new Date(String(ds).slice(0,10)+'T12:00:00'); if(isNaN(t)) return 0; for(var i=W.length-1;i>=0;i--){ if(t>=W[i][0]) return i; } return 0; },
      get=function(n){ n=String(n||'—').trim(); var k=n.toLowerCase(); if(!by[k]) by[k]={n:n,a:0,k:0,s:{},w:W.map(function(){ return 0; }),due:0}; return by[k]; };
    (PC||axPayPieces()).forEach(function(p){ if(String(p.d).slice(0,7)!==ym) return; var r=get(p.n); r.a+=p.a; r.k++; r.s[p.src]=1; r.w[wk(p.d)]+=p.a; });
    axLS('myapri-charges',[]).forEach(function(x){ if(x&&!x.paid&&+x.amt>0&&String(x.from||x.at||'').slice(0,7)===ym){ var r=get(x.name); r.due+=+x.amt; } });
    (window.apriCuNames?window.apriCuNames(ym):[]).forEach(function(n){ var k=String(n).trim().toLowerCase(), hit=Object.keys(by).some(function(b){ return b===k||k.indexOf(b+' ')===0||b.indexOf(k+' ')===0||b.split(/\s+/)[0]===k.split(/\s+/)[0]; }); if(!hit) get(n); });
    return {W:W,L:Object.keys(by).map(function(k){ return by[k]; }).sort(function(a,b){ return b.a-a.a||a.n.localeCompare(b.n); })}; }
  function axPayT(y){ var nd=new Date(), lastM=12, rows='', M={}, S={c:0,a:0};
    var PC=axPayPieces(); for(var m=1;m<=lastM;m++){ var P=axPayRows(y,m,PC), a=P.L.reduce(function(s,r){ return s+r.a; },0); if(!P.L.some(function(r){ return r.a>0; })&&!(y===nd.getFullYear()&&m===nd.getMonth()+1)) continue; M[m]=P; S.a+=a; }
    var ms=Object.keys(M).map(Number); if(!ms.length) return '';
    var sel=ADX.pym&&ADX.pyy===y?ADX.pym:(M[nd.getMonth()+1]&&nd.getFullYear()===y?nd.getMonth()+1:ms[ms.length-1]);
    var all={}; ms.forEach(function(m){ M[m].L.forEach(function(r){ if(r.a>0) all[r.n.toLowerCase()]=1; }); }); S.c=Object.keys(all).length;
    var on=exOn(); S.ex=0; ms.forEach(function(m){ var L=M[m].L.filter(function(r){ return r.a>0; }), a=L.reduce(function(s,r){ return s+r.a; },0), V=exMonth(y,m), ex=0; EXC.forEach(function(k){ if(on[k[0]]) ex+=+V[k[0]]||0; });
      rows+='<tr class="fd-r'+(m===sel?' cur':'')+'" data-pym="'+m+'" tabindex="0"><th scope="row">'+sp(MONS[m-1])+' <span class="fd-a" aria-hidden="true">'+(m===sel?'▾':'▸')+'</span></th><td class="num">'+L.length+'</td><td class="num">'+m2(Math.round(a))+'</td><td class="num pr">'+(L.length?m2(Math.round(a/L.length)):'–')+'</td><td class="num">'+m2(Math.round(ex))+'</td><td class="num"><b style="color:'+(a-ex<0?'#B42318':'#126B33')+'">'+m2(Math.round(a-ex))+'</b></td></tr>'; S.ex+=ex; });
    var h='<div class="ax-card" id="axPay"><h2>💳 '+sp('Payments by customer')+'</h2><div class="ax-tbl xt-w"><table class="xt xf"><thead><tr><th>'+sp('Month')+'</th><th>'+sp('Customers who paid')+'</th><th>'+sp('Income')+'</th><th>'+sp('Average per customer')+'</th><th>'+sp('Expenses')+'</th><th>'+sp('Profit')+'</th></tr></thead><tbody>'+rows+'</tbody>'+
      '<tfoot><tr><th scope="row">'+sp('Total')+'</th><td class="num">'+S.c+'</td><td class="num">'+m2(Math.round(S.a))+'</td><td class="num pr">'+(S.c?m2(Math.round(S.a/S.c)):'–')+'</td><td class="num">'+m2(Math.round(S.ex))+'</td><td class="num"><b style="color:'+(S.a-S.ex<0?'#B42318':'#126B33')+'">'+m2(Math.round(S.a-S.ex))+'</b></td></tr></tfoot></table></div>';
    var P=M[sel]||{W:[],L:[]}, W=P.W, L=P.L, paid=L.filter(function(r){ return r.a>0; }), T=paid.reduce(function(s,r){ return s+r.a; },0), SRC={book:'Payment book',web:'From website',extra:'Chef Apri'}, fd=function(d){ return (d.getMonth()+1)+'/'+d.getDate(); };
    h+='<div class="fd-day"><h3><em>'+exMN(sel)+' '+y+'</em> <span><b class="num">'+paid.length+'</b> '+sp('customers')+' · <b class="num">'+m2(Math.round(T))+'</b></span></h3><div class="ax-tbl"><table class="xt xs pw"><thead><tr><th>'+sp('Customer')+'</th>'+
      W.map(function(w,i){ return '<th class="num">'+sp('Week')+' '+(i+1)+'<small style="display:block;font-weight:400">'+fd(w[0])+' – '+fd(w[1])+'</small></th>'; }).join('')+'<th class="num">'+sp('Total')+'</th></tr></thead><tbody>'+
      L.map(function(r){ var tag=r.a>0?Object.keys(r.s).map(function(k){ return sp(SRC[k]); }).join(' · '):(r.due?'⏳ '+sp('Waiting for payment')+' '+m2(Math.round(r.due)):'⚠️ '+sp('No payment recorded'));
        return '<tr'+(r.a>0?'':' style="background:#FFF7E6"')+'><th scope="row">'+qzEsc(r.n)+'<small class="tiny" style="display:block;font-weight:400">'+tag+'</small></th>'+r.w.map(function(v){ return '<td class="num" style="'+(v?'background:rgba(132,204,22,.35)':'')+'">'+(v?m2(Math.round(v*100)/100):'')+'</td>'; }).join('')+'<td class="num"><b>'+(r.a?m2(Math.round(r.a*100)/100):'–')+'</b></td></tr>'; }).join('')+
      '</tbody><tfoot><tr><th scope="row">'+sp('Total')+'</th>'+W.map(function(w,i){ var t=0; L.forEach(function(r){ t+=r.w[i]; }); return '<td class="num"><b>'+(t?m2(Math.round(t)):'')+'</b></td>'; }).join('')+'<td class="num"><b>'+m2(Math.round(T))+'</b></td></tr></tfoot></table></div></div>';
    return h+'<p class="tiny" style="margin:10px 0 0;font-size:13px">'+sp('Click a month to see who paid for it, week by week. Each payment is divided by the number of food days it pays for, and the share of each day goes to its own month and week. Counted: the payment book, paid website orders and payments recorded in Chef Apri. Customers with food days but no payment covering them are shown in yellow.')+'</p></div>'; }
  /* food per month: customers, food days, deliveries (meals for one person a day), food spent and the cost of one delivery */
  function axFoodT(y){ var nd=new Date(), lastM=Math.max(nd.getFullYear()>y?12:nd.getFullYear()===y?nd.getMonth()+1:0,HF.months.filter(function(r){ return r.y===y; }).reduce(function(a,r){ return Math.max(a,r.m); },0)), rows='', S={c:0,d:0,p:0,f:0}, PD={}, sel=ADX.fdm&&ADX.fdy===y?ADX.fdm:(nd.getFullYear()===y?nd.getMonth()+1:0);
    for(var m=1;m<=lastM;m++){ var r=HF.months.filter(function(x){ return x.y===y&&x.m===m; })[0]||{}, dim=new Date(y,m,0).getDate(), hd=r.days||[], days=0, ppl=0, ym=y+'-'+String(m).padStart(2,'0');
      PD[m]=[]; for(var i=0;i<dim;i++){ var n=i<hd.length?(+hd[i]||0):(window.apriCuDay?(window.apriCuDay(ym+'-'+String(i+1).padStart(2,'0'))||0):0); PD[m].push(n); if(n){ days++; ppl+=n; } }
      var nm={}; HF.cust.forEach(function(c){ if((c.hist||[]).some(function(q){ return q[0]===y&&q[1]===m; })) nm[String(c.name).trim().toLowerCase()]=1; }); (window.apriCuNames?window.apriCuNames(ym):[]).forEach(function(n){ nm[String(n).trim().toLowerCase()]=1; });
      var cn=Object.keys(nm).length, f=exMonth(y,m).food||0; if(!cn&&!ppl&&!f) continue; S.c=Math.max(S.c,cn); S.d+=days; S.p+=ppl; S.f+=f;
      rows+='<tr class="fd-r'+(m===sel?' cur':'')+'" data-fdm="'+m+'" tabindex="0" title="Day by day"><th scope="row">'+sp(MONS[m-1])+' <span class="fd-a" aria-hidden="true">'+(m===sel?'▾':'▸')+'</span></th><td class="num">'+cn+'</td><td class="num">'+days+'</td><td class="num">'+ppl.toLocaleString('en-US')+'</td><td class="num">'+m2(Math.round(f))+'</td><td class="num pr">'+(ppl&&f?m2(Math.round(f/ppl*100)/100):'–')+'</td></tr>'; }
    if(!rows) return '';
    return '<div class="ax-card"><h2>🍽 '+sp('Food and deliveries')+'</h2><div class="ax-tbl xt-w"><table class="xt xf"><thead><tr><th>'+sp('Month')+'</th><th>'+sp('Customers')+'</th><th>'+sp('Food days')+'</th><th>'+sp('Deliveries')+'</th><th>'+sp('Food')+'</th><th>'+sp('One delivery')+'</th></tr></thead><tbody>'+rows+'</tbody>'+
      '<tfoot><tr><th scope="row">'+sp('Total')+'</th><td class="num">–</td><td class="num">'+S.d+'</td><td class="num">'+S.p.toLocaleString('en-US')+'</td><td class="num">'+m2(Math.round(S.f))+'</td><td class="num pr">'+(S.p?m2(Math.round(S.f/S.p*100)/100):'–')+'</td></tr></tfoot></table></div>'+
      (sel&&PD[sel]?(function(){ var L=PD[sel], t=L.reduce(function(a,b){ return a+b; },0), dw=new Date(y,sel-1,1).getDay();
        return '<div class="fd-day"><h3><em>'+exMN(sel)+' '+y+' · '+sp('day by day')+'</em> <span>'+sp('Total')+' <b class="num">'+t.toLocaleString('en-US')+'</b></span></h3><div class="fd-g">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(function(d){ return '<small>'+sp(d)+'</small>'; }).join('')+Array((dw+6)%7+1).join('<i></i>')+
          L.map(function(n,i){ return '<span class="'+(n?'':'z')+'"><small>'+(i+1)+'</small><b class="num">'+(n||'–')+'</b></span>'; }).join('')+'</div></div>'; })():'')+
      '<p class="tiny" style="margin:10px 0 0;font-size:13px">'+sp('Click a month to see how many people ate each day.')+' '+sp('A delivery is one person’s food for one day (a couple counts as 2). Food = the receipts and food numbers of that month. One delivery = food ÷ deliveries.')+'</p></div>'; }
  function axExp(y){ var on=exOn(), nd=new Date(), lastM=Math.max((y<nd.getFullYear())?12:(y===nd.getFullYear()?nd.getMonth()+1:0),HF.months.filter(function(r){ return r.y===y; }).reduce(function(a,r){ return Math.max(a,r.m); },0)), T={inc:0}, TA=0, mx=1;
    EXC.forEach(function(c){ T[c[0]]=0; });
    var rows=[]; for(var m=1;m<=lastM;m++){ var v=exMonth(y,m), cost=0, all=0; EXC.forEach(function(c){ var x=v[c[0]]||0; all+=x; if(on[c[0]]) cost+=x; T[c[0]]+=x; }); T.inc+=v.inc||0; TA+=all; mx=Math.max(mx,v.inc||0,cost); rows.push([m,v,cost,all]); }
    rows.reverse();
    var costOn=rows.reduce(function(a,r){ return a+r[2]; },0), pOn=T.inc-costOn, pAll=T.inc-TA, em=ADX.em==null?(rows[0]&&rows[0][0]):ADX.em;
    var h='<div class="ax-card"><h2>Monthly expenses</h2><p class="tiny" style="margin:0 0 4px;font-size:13px">Tick what to count in profit. Untick, for example, your own salary to see the profit without it.</p>';
    h+='<div class="ex-on">'+EXC.map(function(c){ return '<label class="ex-chk'+(on[c[0]]?' on':'')+'"><input type="checkbox" data-exon="'+c[0]+'"'+(on[c[0]]?' checked':'')+'><i style="background:'+EXCOL[c[0]]+'"></i><span>'+c[1]+'</span><b class="num">'+m2(Math.round(T[c[0]]))+'</b></label>'; }).join('')+'</div>';
    h+='<div class="ex-sum"><div><span>Income</span><b class="num">'+m2(Math.round(T.inc))+'</b></div><div><span>Expenses</span><b class="num">'+m2(Math.round(costOn))+'</b></div><div class="hot"><span>Profit</span><b class="num">'+m2(Math.round(pOn))+'</b></div>'+(TA-costOn?'<div><span>Profit if all expenses are paid</span><b class="num">'+m2(Math.round(pAll))+'</b></div>':'')+'</div>';
    var cur=rows.filter(function(r){ return r[0]===em; })[0]||rows[0], ms=rows.map(function(r){ return r[0]; }).sort(function(a,b){ return a-b; });
    h+='<div class="ex-wrap">';
    if(cur){ var m=cur[0], v=cur[1], p=(v.inc||0)-cur[2], ix=ms.indexOf(m), pv=ms[ix-1], nx=ms[ix+1];
      h+='<div class="ex-ed"><div class="ex-sw"><button type="button" class="ex-ar" '+(pv?'data-ax-em="'+pv+'"':'disabled')+' aria-label="Previous month">‹</button><select id="axEm">'+ms.slice().reverse().map(function(k){ return '<option value="'+k+'"'+(k===m?' selected':'')+'>'+exMN(k)+' '+y+'</option>'; }).join('')+'</select><button type="button" class="ex-ar" '+(nx?'data-ax-em="'+nx+'"':'disabled')+' aria-label="Next month">›</button></div>';
      h+=[['inc','Income']].concat(EXC).map(function(c){ var k=c[0]; return '<label class="ex-f'+(k==='inc'?' inc':'')+(k!=='inc'&&!on[k]?' off':'')+'"><span class="ex-fl">'+(k!=='inc'?'<i style="background:'+EXCOL[k]+'"></i>':'<i style="background:var(--green-btn);border-radius:50%"></i>')+'<span>'+c[1]+'</span>'+(v['$'+k]?'<em>edited</em>':'')+'</span><span class="ex-iw"><span>$</span><input class="num'+(v['$'+k]?' ed':'')+'" type="number" inputmode="decimal" min="0" step="any" data-ex="'+y+'-'+m+'" data-exk="'+k+'" value="'+(v[k]!=null?Math.round(v[k]):'')+'" placeholder="0"></span></label>'; }).join('');
      h+='<div class="ex-tot"><span><small>Expenses</small><b class="num">'+m2(Math.round(cur[2]))+'</b></span><span><small>Profit</small><b class="num" style="color:'+(p<0?'#C2410C':'var(--green-btn)')+'">'+m2(Math.round(p))+'</b></span></div>';
      h+='<p class="tiny" style="margin:8px 0 0;font-size:12.5px">Numbers come from the books and the website automatically. Type a number to change it; clear the box to go back to the automatic number.</p></div>'; }
    h+='<div class="ex-list">'+rows.map(function(r){ var m=r[0], v=r[1], p=(v.inc||0)-r[2];
      var seg=EXC.filter(function(c){ return on[c[0]]&&v[c[0]]; }).map(function(c){ return '<i style="width:'+(v[c[0]]/mx*100).toFixed(1)+'%;background:'+EXCOL[c[0]]+'"></i>'; }).join('');
      return '<button type="button" class="ex-mh'+(cur&&m===cur[0]?' on':'')+'" data-ax-em="'+m+'"><span class="ex-mn">'+sp(MONS[m-1])+'</span><span class="ex-bars"><span class="ex-bi"><i style="width:'+((v.inc||0)/mx*100).toFixed(1)+'%"></i></span><span class="ex-be">'+seg+'</span></span>'+
        '<span class="ex-nums"><span><small>Income</small><b class="num">'+m2(Math.round(v.inc||0))+'</b></span><span><small>Expenses</small><b class="num">'+m2(Math.round(r[2]))+'</b></span><span><small>Profit</small><b class="num" style="color:'+(p<0?'#C2410C':'var(--green-btn)')+'">'+m2(Math.round(p))+'</b></span></span></button>'; }).join('')+'</div></div></div>';
    return h; }
  function axFin(){ var ys=[]; HF.months.forEach(function(r){ if(ys.indexOf(r.y)<0) ys.push(r.y); }); ys.sort(); var y=ADX.fy&&ys.indexOf(ADX.fy)>=0?ADX.fy:(ys.indexOf(new Date().getFullYear())>=0?new Date().getFullYear():ys[ys.length-1]);
    var R=HF.months.filter(function(r){ return r.y===y; }), T={inc:0,work:0,deliv:0,stor:0,food:0,ppl:0}, mx=1;
    R.forEach(function(r){ r._food=hfFood(r); r._cost=hfCosts(r); r._p=(r.inc||0)-r._cost; T.inc+=r.inc||0; T.work+=r.work||0; T.deliv+=r.deliv||0; T.stor+=r.stor||0; T.food+=r._food; T.ppl+=r.ppl||0; mx=Math.max(mx,r.inc||0,r._cost); });
    var XT=(function(){ var on=exOn(), inc=0, c=0; for(var m=1;m<=12;m++){ var v=exMonth(y,m); inc+=v.inc||0; EXC.forEach(function(k){ if(on[k[0]]) c+=v[k[0]]||0; }); } return [inc,c]; })(); T.inc=XT[0]; var cost=XT[1], prof=T.inc-cost;
    var h='<h1 class="ax-h1">Finances</h1><div class="ax-chips">'+ys.map(function(x){ return '<button type="button" data-ax-fy="'+x+'" class="'+(x===y?'on':'')+'">'+x+'</button>'; }).join('')+'</div>';
    h+='<div class="ax-kpis"><div class="ax-k"><span>Income</span><b class="num">'+m2(Math.round(T.inc))+'</b></div><div class="ax-k"><span>Expenses</span><b class="num">'+m2(Math.round(cost))+'</b></div><div class="ax-k hot"><span>Profit</span><b class="num">'+m2(Math.round(prof))+'</b><small class="num">'+(T.inc?Math.round(prof/T.inc*100):0)+'%</small></div></div>';
    h+=axXT(y)+axPayT(y)+axFoodT(y)+axRc(y);
    var Y=ys.map(function(x){ var a=0,c=0,n=0; HF.months.forEach(function(r){ if(r.y===x){ a+=r.inc||0; c+=hfCosts(r); n+=r.ppl||0; } }); var cu=HF.cust.filter(function(k){ return k.hist.some(function(q){ return q[0]===x; }); }).length; return [x,a,c,n,cu]; });
    h+='<div class="ax-card"><h2>Year by year</h2><div class="ax-tbl"><table><thead><tr><th>Year</th><th>Income</th><th>Expenses</th><th>Profit</th><th>Customers</th><th>Person-days</th></tr></thead><tbody>'+Y.map(function(r){ return '<tr><td><b class="num">'+r[0]+'</b></td><td class="num">'+m2(r[1])+'</td><td class="num">'+m2(Math.round(r[2]))+'</td><td class="num"><b>'+m2(Math.round(r[1]-r[2]))+'</b></td><td class="num">'+r[4]+'</td><td class="num">'+r[3].toLocaleString('en-US')+'</td></tr>'; }).join('')+'</tbody></table></div></div>';
    return h; }
  function axOrders(L){ var Q=L.filter(function(c){ return c.order&&(c.status==='waiting'||c.status==='unpaid'||c.status==='proposed'); }), h='<h1 class="ax-h1">Orders</h1>';
    h+='<div class="ax-card"><div class="sumrow" style="align-items:center"><h2>Start days to confirm</h2><span class="ax-tag w num">'+Q.length+'</span></div><p class="tiny" style="margin:0;font-size:13px">The customer chose a start day in the questionnaire. Confirm it or propose another day.</p>';
    h+=Q.length? Q.map(function(c){ var o=c.order, pr=ADX.prop===String(o.id);
      var a = c.status==='unpaid' ? '<button type="button" class="ax-btn peach" data-ax-paid="'+o.id+'">Payment received</button>'
        : c.status==='proposed' ? '<span class="ax-tag w"><span>Waiting for the customer</span> · <span class="num">'+fmtD(o.start)+'</span></span>'
        : pr ? '<input type="date" id="axPropD" value="'+(o.req||'')+'" style="width:auto;min-height:40px"><button type="button" class="ax-btn" data-ax-propsend="'+o.id+'">Send proposal</button><button type="button" class="ax-btn line" data-ax-propx="1">Cancel</button>'
        : ADX.okk===String(o.id) ? '<label class="kc-q" for="axKc"><span>Calories per day for this customer</span><input type="number" id="axKc" inputmode="numeric" min="800" max="5000" step="10" value="'+(kcGet(c)?kcGet(c).k:(kcSug(aqOf(c))||''))+'"></label>'+(kcSug(aqOf(c))?'<span class="tiny"><span>Suggested from the questionnaire</span>: <b class="num">'+kcSug(aqOf(c))+'</b></span>':'')+'<button type="button" class="ax-btn" data-ax-oksend="'+o.id+'">✓ Confirm</button><button type="button" class="ax-btn line" data-ax-okx="1">Cancel</button>'
        : '<button type="button" class="ax-btn" data-ax-ok="'+o.id+'">✓ Confirm</button><button type="button" class="ax-btn line" data-ax-prop="'+o.id+'">📅 Propose new date</button><button type="button" class="ax-btn red" data-ax-dec="'+o.id+'">✕ Decline</button>';
      return '<div class="ax-row"><span class="who"><b>'+qzEsc(c.name)+(c.demo?' <span class="ax-tag g">Example</span>':' <span class="ax-tag">From website</span>')+'</b><span>'+axProg(c.prog)+' · <span class="num">'+m2(c.total)+'</span> · '+(c.pay==='zelle'?'Zelle':sp('Card'))+' · '+(c.paid?sp('Paid'):'<b style="color:#C2410C">'+sp('Waiting for payment')+'</b>')+'</span>'+
        (c.pay==='zelle'&&c.from?'<span><span>Zelle from</span>: <b>'+qzEsc(c.from)+'</b>'+(c.ref?' · № '+qzEsc(c.ref):'')+'</span>':'')+'<span><span>Requested start</span>: <b class="num">'+fmtD(o.req)+'</b></span></span><span class="ax-acts">'+a+'</span></div>'; }).join('') : '<p style="margin:0;color:var(--muted)">No new orders.</p>';
    h+='</div>';
    var keys=HF.months.filter(function(r){ return r.inc; }).map(function(r){ return r.y+'-'+r.m; }).reverse(), mk=ADX.om&&keys.indexOf(ADX.om)>=0?ADX.om:keys[0], py=+String(mk).split('-')[0], pm=+String(mk).split('-')[1], DL=(HF.dates[mk]||[]).filter(Boolean);
    var rows=[], byP={}; HF.cust.forEach(function(c){ c.hist.forEach(function(x){ if(x[0]!==py||x[1]!==pm) return; var k=String(c.phone).replace(/\D/g,'')||c.name;
      if(byP[k]){ var e=byP[k][1]; e[2]=e[2].map(function(v,i){ return (v||0)+(x[2][i]||0); }); e[3]=Math.max(e[3],2); } else { byP[k]=[c,[x[0],x[1],x[2].slice(),x[3]]]; rows.push(byP[k]); } }); });
    var tot=0; rows.forEach(function(r){ tot+=r[1][2].reduce(function(a,b){ return a+b; },0); });
    h+='<div class="ax-card"><div class="sumrow" style="align-items:center;flex-wrap:wrap;gap:10px"><h2>Payment book</h2><select id="axOm" aria-label="Month" style="width:auto;min-height:44px">'+keys.map(function(k){ var p=k.split('-'); return '<option value="'+k+'"'+(k===mk?' selected':'')+'>'+MONS[p[1]-1]+' '+p[0]+'</option>'; }).join('')+'</select></div>';
    var gc='grid-template-columns:minmax(250px,1.9fr) repeat('+DL.length+',minmax(64px,1fr)) minmax(80px,.8fr)';
    var ini=function(n){ return String(n||'?').trim().split(/\s+/).slice(0,2).map(function(w){ return w.charAt(0).toUpperCase(); }).join(''); };
    h+='<div class="pb"><div class="pb-h" style="'+gc+'"><span>Customer</span>'+DL.map(function(d,i){ var r=hfWeekRange(d); return '<span class="num"><span>Week</span> '+(i+1)+(r?'<small>'+(r[0].getMonth()+1)+'/'+r[0].getDate()+'</small>':'')+'</span>'; }).join('')+'<span class="num">Total</span></div>'+
      rows.map(function(r,k){ var c=r[0], x=r[1], t=x[2].reduce(function(a,b){ return a+b; },0);
        return '<div class="pb-r" data-ax-cust="h'+c.phone.replace(/\D/g,'')+'" style="'+gc+'"><span class="pb-who"><i class="pb-av c'+(k%4)+'">'+qzEsc(ini(c.name))+'</i><span><b>'+qzEsc(c.name)+'</b>'+(x[3]>1?' <span class="ax-tag w">'+sp('2 people')+'</span>':'')+'<small><span class="num">'+qzEsc(c.phone)+'</span>'+(c.city?' · '+qzEsc(c.city):'')+'</small></span></span>'+
          DL.map(function(d,i){ var v=x[2][i]; return '<span class="pb-w">'+(v?'<em class="num">'+m2(v)+'</em>':'<u></u>')+'</span>'; }).join('')+'<span class="pb-t num">'+m2(t)+'</span></div>'; }).join('')+
      '<div class="pb-f" style="'+gc+'"><span><b>'+sp('Total')+'</b> · <span class="num">'+rows.length+'</span> <span>customers</span></span>'+DL.map(function(d,i){ var s2=0; rows.forEach(function(r){ s2+=r[1][2][i]||0; }); return '<span class="num pb-w">'+m2(s2)+'</span>'; }).join('')+'<span class="num pb-t">'+m2(tot)+'</span></div></div></div>';
    return h; }

  function axCustS(L){ var mgr=document.body.classList.contains('apri-mgr'); if(mgr) ADX.cf='now'; var q=ADX.q.toLowerCase(), cf=ADX.cf||'all', cs=ADX.cs||'last', cc=ADX.cc||'', sel=L.filter(function(c){ return c.id===ADX.sel; })[0];
    var fst=function(c){ if(c.hf&&c.hf.hist&&c.hf.hist.length) return Math.min.apply(null,c.hf.hist.map(function(x){ return x[0]*100+x[1]; })); return 999999; };
    var nd=new Date(), nowYM=nd.getFullYear()*100+nd.getMonth()+1, ago3=(function(){ var y=nd.getFullYear(), m=nd.getMonth()+1-3; if(m<1){ m+=12; y--; } return y*100+m; })();
    var tops=L.filter(function(c){ return c.hf; }).slice().sort(function(a,b){ return (b.total||0)-(a.total||0); }).slice(0,25).map(function(c){ return c.id; });
    var cities={}; L.forEach(function(c){ if(c.city) cities[c.city]=(cities[c.city]||0)+1; });
    var R=L.filter(function(c){ return axHit(c,q) && (!cc||c.city===cc) &&
      (cf==='all'||(cf==='now'&&avIsCur(c))||(cf==='rep'&&c.hf&&c.hf.hist.length>1)||(cf==='two'&&c.two)||(cf==='top'&&tops.indexOf(c.id)>=0)||(cf==='new'&&c.hf&&Math.floor(fst(c)/100)===nd.getFullYear())||(cf==='lost'&&c.hf&&c.last&&c.last<=ago3)||(cf==='web'&&!c.hf)); });
    var SF={last:function(a,b){ return (b.last||999999)-(a.last||999999); }, top:function(a,b){ return (b.total||0)-(a.total||0); }, weeks:function(a,b){ return ((b.hf&&b.hf.weeks)||0)-((a.hf&&a.hf.weeks)||0); },
      newest:function(a,b){ return (fst(b)%999999)-(fst(a)%999999); }, oldest:function(a,b){ return fst(a)-fst(b); }, name:function(a,b){ return String(a.name).localeCompare(String(b.name)); }};
    if(cs==='month'){ R=R.filter(function(c){ return clLastMonth(c)>0||(!c.hf&&avIsCur(c)); }); R.sort(function(a,b){ return (clLastMonth(a)||99)-(clLastMonth(b)||99); }); } else R.sort(SF[cs]||SF.last);
    if(cf==='now'&&!ADX.csTouched) R=curSort(R);
    if(ADX.cd==='rev') R.reverse();
    var arr=function(k){ return cs===k?'<i class="cl-ar">'+(ADX.cd==='rev'?'↑':'↓')+'</i>':''; };
    var F=mgr?[['now','Current customers']]:[['all','All'],['now','Current customers'],['top','Top 25'],['rep','Returning'],['new','New this year'],['lost','Not ordered 3+ months'],['two','2 people'],['web','From website']];
    var S=[['month','Last month'],['last','Last order'],['top','Top customers'],['weeks','Most weeks'],['newest','Newest customers'],['oldest','Longest with us'],['name','Name A–Z']];
    var sum=R.reduce(function(a,c){ return a+(c.total||0); },0);
    var h='<h1 class="ax-h1">Customers</h1><div class="sumrow cl-tools" style="flex-wrap:wrap;gap:10px;align-items:center;justify-content:flex-start"><input id="axQ" type="search" placeholder="Search name, phone, city or customer №" value="'+qzEsc(ADX.q)+'" style="max-width:340px;flex:1 1 220px;border-radius:999px">'+
      '<span class="cl-sortw"><label class="cl-sel"><span>Sort</span><select id="axCs">'+S.map(function(o){ return '<option value="'+o[0]+'"'+(cs===o[0]?' selected':'')+'>'+o[1]+'</option>'; }).join('')+'</select></label><button type="button" class="cl-dir" data-ax-cdir title="Reverse order">'+(ADX.cd==='rev'?'↑':'↓')+'</button></span>'+
      '<label class="cl-sel"><span>City</span><select id="axCc"><option value="">All cities</option>'+Object.keys(cities).sort().map(function(k){ return '<option value="'+qzEsc(k)+'"'+(cc===k?' selected':'')+'>'+qzEsc(k)+' ('+cities[k]+')</option>'; }).join('')+'</select></label></div>'+
      '<div class="ax-chips cl-chips" style="flex-wrap:wrap">'+F.map(function(f){ return '<button type="button" data-ax-cf="'+f[0]+'" class="'+(cf===f[0]?'on':'')+'">'+f[1]+(f[0]==='now'?' <b class="num cl-cnt">'+L.filter(avIsCur).length+'</b>':'')+'</button>'; }).join('')+'</div>'+
      '<p class="tiny" style="margin:0;font-size:14px"><b class="num">'+R.length+'</b> <span>customers</span> · <b class="num">'+m2(sum)+'</b> <span>total paid</span></p>';
    if(cf==='now'){ var OV=axLS('myapri-curov',{}), stopped=L.filter(function(c){ return OV[c.id]==='off'; });
      h+='<form class="ax-card cur-add" id="axCurAdd"><b>+ <span>Add a current customer</span></b><input id="curC" list="curCL" placeholder="Name or phone" autocomplete="off" required><datalist id="curCL">'+L.filter(function(c){ return !avIsCur(c); }).sort(function(a,b){ return (b.last||0)-(a.last||0); }).map(function(c){ return '<option value="'+qzEsc(c.name+' · '+(c.phone||''))+'">'; }).join('')+'</datalist><button class="ax-btn" style="min-height:42px">Add</button></form>';
      h+='<div class="chef-exp"><span>🔗 <b>Chef Apri</b> · <span>Send the current customers (size, people, end dates) to the kitchen app.</span></span><button type="button" class="ax-btn" data-chef-copy style="min-height:40px">Copy for Chef Apri</button><textarea id="chefTx" hidden rows="3" readonly></textarea></div>';
      h+='<p class="tiny" style="margin:0;font-size:13px">⠿ <span>Drag the rows to set the order. Deliveries will follow this order.</span></p>';
      if(stopped.length) h+='<div class="ax-card cur-stop"><b>⏸ <span>Stopped</span> <span class="num">('+stopped.length+')</span></b><div class="ne-chips">'+stopped.map(function(c){ var open=ADX.cal&&ADX.cal[c.id];
          return '<span class="ne-chip"><button type="button" class="cur-nm" data-ax-cust="'+qzEsc(c.id)+'">'+qzEsc(c.name)+'</button> <button type="button" class="cur-btn go" data-cur-rs="'+qzEsc(c.id)+'" aria-expanded="'+(ADX.rs===c.id)+'">▶ <span>Resume</span></button><button type="button" class="cur-btn" data-cur-rm="'+qzEsc(c.id)+'" aria-label="'+qzEsc(c.name)+' · remove">✕ <span>Remove</span></button><span role="button" tabindex="0" class="cur-cal-t'+(open?' on':'')+'" data-cur-cal="'+qzEsc(c.id)+'" aria-expanded="'+!!open+'" aria-label="'+qzEsc(c.name)+' · calendar" title="Calendar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></span>'; }).join('')+'</div>'
          +stopped.filter(function(c){ return ADX.rs===c.id; }).map(curRsForm).join('')
          +stopped.filter(function(c){ return ADX.cal&&ADX.cal[c.id]; }).map(function(c){ return '<div class="cur-stopcal"><b>'+qzEsc(c.name)+'</b>'+curCalHTML(c)+'</div>'; }).join('')+'</div>'; }
    if(sel) h+='<div class="ax-ov" data-ax-ovl><div class="ax-modal" role="dialog" aria-modal="true" aria-label="'+qzEsc(sel.name)+'">'+(ADX.qed?axQForm(sel):ADX.inv?axInvite(sel):axDetail(sel))+'</div></div>';
    var ini=function(n){ return String(n||'?').trim().split(/\s+/).slice(0,2).map(function(w){ return w.charAt(0).toUpperCase(); }).join(''); };
    h+=R.length?'<div class="pb cl"><div class="pb-h cl-g"><span data-ax-sort="name">Customer'+arr('name')+'</span><span data-ax-sort="last">Last order'+arr('last')+'</span><span class="num" data-ax-sort="weeks">Weeks'+arr('weeks')+'</span><span class="num" data-ax-sort="top">Total paid'+arr('top')+'</span><span>Status</span></div>'+R.slice(0,300).map(function(c,k){
      var hd='';if(cs==='last'){var mk=c.last||0,pv=k?(R[k-1].last||0):-1;if(mk!==pv){var cnt=R.filter(function(x){return (x.last||0)===mk;}).length;hd='<div class="cl-mh">'+(mk?hfMon(Math.floor(mk/100),mk%100):'–')+' · <span class="num">'+cnt+'</span> '+sp(cnt===1?'customer':'customers')+'</div>';}}
      var last=c.hf&&c.last?hfMon(Math.floor(c.last/100),c.last%100):(c.prog?axProg(c.prog):'–');
      return hd+'<div tabindex="0" class="pb-r cl-g'+(c.id===ADX.sel?' on':'')+'" data-ax-cust="'+c.id+'"'+(cf==='now'?' data-cur-row="'+qzEsc(c.id)+'"':'')+'><span class="pb-who">'+(cf==='now'?'<span class="cur-drag" data-cur-drag title="Drag to reorder" aria-label="Drag to reorder">⠿</span><span class="cur-no num">'+(k+1)+'</span>':'')+'<i class="pb-av c'+(k%4)+'">'+qzEsc(ini(c.name))+'</i><span>'+(axNo(c)?'<small class="cno num">№'+axNo(c)+'</small> ':'')+'<span role="button" tabindex="0" class="cl-nm" data-cu-pf="'+qzEsc(c.id)+'" aria-label="'+qzEsc(c.name)+' · Profile"><b>'+qzEsc(c.name)+'</b></span>'+(cf==='now'?' <span role="button" tabindex="0" class="ppl-t" data-ppl="'+qzEsc(c.id)+'">👤 <span class="num">'+(c.two?2:1)+'</span> <span>'+(c.two?'people':'person')+'</span> ▾</span><span class="sz-t">'+['S','M','L'].map(function(z){ return '<span role="button" tabindex="0" data-sz="'+qzEsc(c.id)+'|'+z+'" class="'+(c.sizeSet&&c.size===z?'on':'')+'">'+z+'</span>'; }).join('')+'</span>':'')+(cf!=='now'&&c.two?' <span class="ax-tag w">'+sp('2 people')+'</span>':'')+(c.hf?'':' <span class="ax-tag">'+sp('From website')+'</span>')+'<small>'+(c.city?qzEsc(c.city)+' · ':'')+'<span class="num">'+qzEsc(c.phone||'')+'</span> <span role="button" tabindex="0" class="cl-q" data-cu-q="'+qzEsc(c.id)+'">📝 <span>Questionnaire</span></span></small></span></span>'+
        '<span class="cl-last">'+last+'</span><span class="num cl-wk">'+(c.hf&&c.hf.weeks?c.hf.weeks:'–')+'</span><span class="pb-t num">'+(c.hf?m2(c.total):'–')+'</span><span class="cl-st">'+(cf==='now'?'<span role="button" tabindex="0" class="cur-btn" data-cur-off="'+qzEsc(c.id)+'">⏸ <span>Stop</span></span><span role="button" tabindex="0" class="cur-cal-t'+(ADX.cal&&ADX.cal[c.id]?' on':'')+'" data-cur-cal="'+qzEsc(c.id)+'" aria-expanded="'+!!(ADX.cal&&ADX.cal[c.id])+'" aria-label="'+qzEsc(c.name)+' · calendar" title="Calendar"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span>':(avIsCur(c)?'<span class="ax-tag g">'+sp('Current')+'</span>':axTag(c.status)))+'</span></div>'+(cf==='now'&&ADX.cal&&ADX.cal[c.id]?curCalHTML(c):''); }).join('')+'</div>'
      : '<div class="ax-card"><p style="margin:0;color:var(--muted)">Nothing found</p></div>';
    return h; }
var AQYN=[["Yes","Այո"],["No","Ոչ"]];
  var AQF=[["#","Անձնական"],["first","Անուն"],["last","Ազգանուն"],["phone","Հեռախոս","tel"],["email","Email","email"],["gender","Սեռ",[["Female","Իգական"],["Male","Արական"]]],["dob","Ծննդյան ամսաթիվ","date"],["job","Մասնագիտություն"],
    ["#","Կանանց առողջություն"],["cycle","Ցիկլ",[["Regular","Կանոնավոր"],["Irregular","Անկանոն"],["Menopause","Դաշտանադադար"],["Prefer not to say","Չի ուզում ասել"]]],["preg","Հղի՞ է",AQYN],["bf","Կրծքով կերակրո՞ւմ է",AQYN],
    ["#","Նպատակ"],["goal","Նպատակ",[["Lose weight","Նիհարել"],["Keep my weight","Պահել քաշը"],["Eat healthier","Ավելի առողջ սնվել"]]],["weight","Քաշ (lbs)","number"],["hft","Հասակ՝ ֆուտ","number"],["hin","Հասակ՝ դյույմ","number"],["target","Նպատակային քաշ (lbs)","number"],
    ["#","Օրվա ռեժիմ"],["sport","Սպորտ",AQYN],["sportwhat","Ի՞նչ սպորտ, որքան հաճախ"],["act","Ակտիվություն",[["Mostly sitting (office work)","Հիմնականում նստած"],["Light: walks, 1–2 workouts a week","Թեթև՝ 1–2 մարզում"],["Active: 3–5 workouts a week","Ակտիվ՝ 3–5 մարզում"],["Very active: daily training","Շատ ակտիվ՝ ամեն օր"]]],
    ["bed","Քնում է","time"],["wake","Արթնանում է","time"],["coffee","Սուրճ օրական",[["None","Չի խմում"],["1 cup","1 բաժակ"],["2 cups","2 բաժակ"],["3 cups or more","3 և ավելի"]]],["water","Ջուր օրական",[["Less than 1 liter","1 լ-ից քիչ"],["1–2 liters","1–2 լ"],["2–3 liters","2–3 լ"],["More than 3 liters","3 լ-ից շատ"]]],
    ["alc","Ալկոհոլ",[["Never","Երբեք"],["Sometimes","Երբեմն"],["Every week","Ամեն շաբաթ"]]],["smoke","Ծխո՞ւմ է",[["No","Ոչ"],["Yes","Այո"]]],["vit","Վիտամիններ / սպորտային սնունդ",AQYN],["vitwhat","Ի՞նչ է ընդունում"],
    ["#","Առողջություն"],["diab","Շաքարախտ",AQYN],["diabwhat","Դեղեր, բժշկի խորհուրդ","area"],["allergy","Ալերգիա",AQYN],["allwhat","Ինչի՞ց"],["cond","Այլ հիվանդություններ",AQYN],["condwhat","Նկարագրություն","area"],["meds","Դեղեր",AQYN],["medwhat","Ի՞նչ դեղեր","area"],["dig","Մարսողության խնդիրներ",AQYN],["digwhat","Նկարագրություն"],
    ["#","Սնունդ"],["foodsTxt","Չի ուտում","area"],["diet","Դիետա փորձե՞լ է",AQYN],["dietwhat","Ո՞ր դիետան, արդյունքը","area"],
    ["#","Առաքում"],["startd","Ցանկալի սկիզբ","date"],["street","Հասցե"],["city","Քաղաք"],["zip","ZIP"],["code","Մուտքի կոդ / նշում"],["hear","Որտեղի՞ց է իմացել",[["Instagram","Instagram"],["From the web","Համացանցից"],["A friend recommended","Ընկերոջ խորհրդով"],["Advertising","Գովազդից"],["I’m already a customer","Արդեն հաճախորդ է"],["Other","Այլ"]]]];
  
  /* the customer's questionnaire — the same questions and the same record (apri_kv "myapri-quests") as the customer card in Chef Apri */
  function aqLabel(k,v){ var f=AQF.filter(function(x){ return x[0]===k; })[0]; if(!f||!Array.isArray(f[2])) return v; var o=f[2].filter(function(x){ return x[0]===v; })[0]; return o?o[1]:v; }
  /* Daily calories per customer (Armen 2026-12-13): the team sets them when confirming an order and can change them in the customer card.
     apri_kv 'myapri-kcal' = { "<last 10 phone digits>": {k, name, at, hist:[{k,at}]} }; the customer's app reads its own value through rpc apri_my_plan. */
  /* «I don’t eat» marks from the customer (questionnaire + My Apricota) wait for a manager/admin (Armen 2026-12-13):
     nothing reaches the kitchen list until approved. Approved → myapri-excl[c.id] (the kitchen list). Decisions: apri_kv 'myapri-exclreq' = {c.id:{item:'ok'|'no'}}. */
  function exAsked(c){ var q=aqOf(c)||{}, m=null, out=[], add=function(a,k){ (Array.isArray(a)?a:[]).forEach(function(v){ v=String(v||'').trim(); if(v&&!out.some(function(o){ return o.v===v; })) out.push({v:v,k:k}); }); };
    add(q.foods,'f'); add(q.nodish,'d'); try{ m=mbOf(c); }catch(x){} var mq=m&&m.data&&m.data.ls&&m.data.ls['myapri-quiz']; if(mq){ add(mq.foods,'f'); add(mq.nodish,'d'); } return out; }
  function exPending(c){ var MX=axLS('myapri-excl',{}), RQ=(axLS('myapri-exclreq',{})||{})[c.id]||{}, have=(MX[c.id]||[]).concat(c.excl||[]);
    return exAsked(c).filter(function(o){ return have.indexOf(o.v)<0&&!RQ[o.v]; }); }
  function exDecide(c,v,ok){ var R=axLS('myapri-exclreq',{})||{}; R[c.id]=R[c.id]||{}; R[c.id][v]=ok?'ok':'no'; try{ localStorage.setItem('myapri-exclreq',JSON.stringify(R)); }catch(x){}
    if(ok){ var MX=axLS('myapri-excl',{})||{}; MX[c.id]=MX[c.id]||[]; if(MX[c.id].indexOf(v)<0) MX[c.id].push(v); try{ localStorage.setItem('myapri-excl',JSON.stringify(MX)); }catch(x){} } }
  function exRows(c){ return exPending(c).map(function(o){ var it=o.k==='f'?fdFind(o.v):null;
      return '<div class="ex-r"><span>'+(o.k==='d'?'🍽 ':(it?it.e+' ':''))+sp(o.v)+' <small class="ax-tag">'+sp(o.k==='d'?'Dish':'Ingredient')+'</small></span><span class="ax-acts"><button type="button" class="ax-btn" data-ex-ok="'+qzEsc(c.id)+'" data-v="'+qzEsc(o.v)+'">✓ '+sp('Approve')+'</button><button type="button" class="ax-btn line" data-ex-no="'+qzEsc(c.id)+'" data-v="'+qzEsc(o.v)+'">✕ '+sp('Decline')+'</button></span></div>'; }).join(''); }
  function exCard(c){ if(c.demo) return ''; var r=exRows(c); if(!r) return '';
    return '<div class="aq ex-c"><h3>🚫 <span>Doesn’t eat · waiting for approval</span></h3><p class="tiny" style="margin:0">The customer marked these. They go to the kitchen list only after you approve them.</p>'+r+'</div>'; }
  function exAll(L){ var h=''; (L||[]).forEach(function(c){ var r=exRows(c); if(r) h+='<div class="ex-g"><b>'+qzEsc(c.name)+'</b> <small class="num">'+qzEsc(c.phone||'')+'</small>'+r+'</div>'; }); return h; }
  function exCount(L){ var n=0; (L||[]).forEach(function(c){ if(!c.demo) n+=exPending(c).length; }); return n; }
  function kcPh(c){ return String((c&&c.phone)||'').replace(/\D/g,'').slice(-10); }
  function kcGet(c){ var M=axLS('myapri-kcal',{})||{}, ph=kcPh(c); return ph.length===10&&M[ph]?M[ph]:null; }
  function kcSet(c,k){ var M=axLS('myapri-kcal',{})||{}, ph=kcPh(c); if(ph.length!==10) return false; var e=M[ph]||{hist:[]}, at=new Date().toISOString();
    if(e.k===k) return true; e.hist=(e.hist||[]).concat([{k:k,at:at}]).slice(-20); e.k=k; e.at=at; e.name=c.name||e.name||''; M[ph]=e; try{ localStorage.setItem('myapri-kcal',JSON.stringify(M)); }catch(x){ return false; } return true; }
  function kcSug(q){ if(!q) return 0; var met=q.units==='met', lb=met?(+q.wkg||0)/0.45359:+q.weight||0, inch=met?(+q.hcm||0)/2.54:(+q.hft||0)*12+(+q.hin||0); if(!(lb>60&&inch>40)) return 0;
    var age=30; if(q.dob){ var b=new Date(q.dob+'T12:00:00'); if(!isNaN(b)) age=Math.max(16,Math.floor((Date.now()-b)/31557600000)); }
    var m=q.gender==='Male', act=[1.2,1.375,1.55,1.725][Math.max(0,['Mostly sitting (office work)','Light: walks, 1–2 workouts a week','Active: 3–5 workouts a week','Very active: daily training'].indexOf(q.act))];
    var tgt=met?(+q.tkg||0)/0.45359:+q.target||0, k=(10*lb*0.4536+6.25*inch*2.54-5*age+(m?5:-161))*act; if(q.goal==='Lose weight'||(tgt&&tgt<lb)) k-=500; return Math.max(m?1500:1200,Math.round(k/50)*50); }
  function kcOk(v){ v=Math.round(+v); return v>=800&&v<=5000?Math.round(v/10)*10:0; }
  function kcCard(c){ if(c.demo) return ''; var e=kcGet(c), sg=kcSug(aqOf(c)), ph=kcPh(c);
    if(ph.length!==10) return '<div class="aq kc"><h3>🔥 <span>Daily calories</span></h3><p class="tiny" style="margin:0">Add the customer’s phone number first. Calories are saved by phone number.</p></div>';
    return '<div class="aq kc"><h3>🔥 <span>Daily calories</span></h3>'+
      '<p style="margin:0">'+(e?'<span>Approved for this customer</span>: <b class="num">'+e.k.toLocaleString('en-US')+'</b> <span>kcal/day</span>':'<b style="color:#C2410C">'+sp('Not approved yet')+'</b>')+'</p>'+
      (sg?'<p class="tiny" style="margin:0"><span>Suggested from the questionnaire</span>: <b class="num">'+sg.toLocaleString('en-US')+'</b> <span>kcal</span></p>':'')+
      '<div class="kc-f"><label for="kcIn">'+sp('New daily calories')+'</label><input id="kcIn" type="number" inputmode="numeric" min="800" max="5000" step="10" value="'+(e?e.k:(sg||''))+'"><button type="button" class="ax-btn" data-kc-save="'+qzEsc(c.id)+'">'+sp('Save calories')+'</button></div>'+
      (e&&e.hist&&e.hist.length>1?'<details class="kc-h"><summary>'+sp('Change history')+'</summary><ul>'+e.hist.slice().reverse().map(function(x){ return '<li><span class="num">'+fmtD(String(x.at).slice(0,10))+'</span> · <b class="num">'+x.k.toLocaleString('en-US')+'</b> <span>kcal</span></li>'; }).join('')+'</ul></details>':'')+
      '<p class="tiny" style="margin:0">The customer sees this number in My Apricota → Calories.</p></div>'; }
  function aqOf(c){ var L=axLS('myapri-quests',[]).filter(function(q){ return q&&!q.demo; }), d=String(c.phone||'').replace(/\D/g,'').slice(-10), hit=null;
    L.forEach(function(q){ if(d&&String(q.phone||'').replace(/\D/g,'').slice(-10)===d) hit=q; }); if(hit) return hit;
    var e=window.apriCuCur&&window.apriCuCur(c.hf||c)!==undefined; L.forEach(function(q){ if(q.cust===c.name&&(e||!d)) hit=q; }); return hit; }
  function axQ(c){ var q=aqOf(c), key=['goal','weight','target','allergy','allwhat','diab','diabwhat','cond','condwhat','meds','medwhat','foodsTxt','job','dob','last','email'];
    return '<div class="aq"><h3>📝 Հարցաշար</h3>'+(q?'<dl class="ax-dl">'+AQF.filter(function(f){ return f[0]!=='#'&&q[f[0]]&&key.indexOf(f[0])>=0; }).map(function(f){ return '<dt>'+qzEsc(f[1])+'</dt><dd>'+qzEsc(aqLabel(f[0],q[f[0]]))+'</dd>'; }).join('')+'</dl>'+(q.editedAt||q.at?'<small class="aq-at">'+(q.src==='site'?'Կայքից · ':'')+'<span class="num">'+fmtD(String(q.editedAt||q.at).slice(0,10))+'</span></small>':'')
      :'<p class="tiny" style="margin:0;font-size:14px">Հարցաշար դեռ չկա։</p>')+'<button type="button" class="ax-btn line" data-aq-ed="1" style="align-self:flex-start">'+(q?'✎ Խմբագրել հարցաշարը':'＋ Լրացնել հարցաշարը')+'</button></div>'; }
  function axQForm(c){ var q=aqOf(c)||{}, Q={}; for(var k in q) Q[k]=q[k]; if(!Q.first&&!q.id) Q.first=c.name; if(!Q.phone&&c.phone) Q.phone=c.phone; if(Array.isArray(Q.foods)&&!Q.foodsTxt) Q.foodsTxt=Q.foods.join(', ');
    var fld=function(f){ if(f[0]==='#') return '<h3 class="aq-sec">'+qzEsc(f[1])+'</h3>'; var k=f[0], v=Q[k]==null?'':String(Q[k]), t=f[2];
      if(Array.isArray(t)) return '<label>'+qzEsc(f[1])+'<select data-aq="'+k+'"><option value=""></option>'+t.map(function(o){ return '<option value="'+qzEsc(o[0])+'"'+(v===o[0]?' selected':'')+'>'+qzEsc(o[1])+'</option>'; }).join('')+'</select></label>';
      if(t==='area') return '<label class="full">'+qzEsc(f[1])+'<textarea data-aq="'+k+'" rows="2">'+qzEsc(v)+'</textarea></label>';
      return '<label>'+qzEsc(f[1])+'<input data-aq="'+k+'" type="'+(t||'text')+'" value="'+qzEsc(v)+'"'+(t==='tel'?' inputmode="tel"':'')+'></label>'; };
    return '<div class="ax-mh"><h2>📝 Հարցաշար · '+qzEsc(c.name)+'</h2><button type="button" class="ax-x" data-ax-close="1" aria-label="Close">×</button></div>'+(q.src==='site'?'<p class="tiny" style="margin:0;font-size:13px">Լրացվել է կայքում</p>':'')+
      '<div class="aq-g">'+AQF.map(fld).join('')+'</div><div class="aq-act"><button type="button" class="ax-btn" data-aq-save="1">Պահպանել</button><button type="button" class="ax-btn line" data-aq-cancel="1">Չեղարկել</button></div>'; }
  function aqSave(c){ var q=aqOf(c), A={}; document.querySelectorAll('[data-aq]').forEach(function(el){ var v=String(el.value||'').trim().slice(0,600); if(v) A[el.dataset.aq]=v; });
    var now=new Date().toISOString(), id=(q&&q.id)||('a'+Date.now().toString(36)), L=axLS('myapri-quests',[]), i=-1; L.forEach(function(x,k){ if(x&&x.id===id) i=k; });
    var rec={}; if(i>=0) for(var k in L[i]) rec[k]=L[i][k]; AQF.forEach(function(f){ if(f[0]!=='#') delete rec[f[0]]; }); for(var k2 in A) rec[k2]=A[k2];
    rec.id=id; rec.cust=(q&&q.cust)||c.name; rec.src=(q&&q.src)||'manual'; rec.at=(q&&q.at)||now; rec.editedAt=now; rec.by='admin'; if(i>=0) L[i]=rec; else L.push(rec);
    try{ localStorage.setItem('myapri-quests',JSON.stringify(L)); }catch(x){} }
  /* the customer's own page on apricota.am (my Apricota), when they have an account — everything they entered there */
  /* the admin's final word on «same person?» (Armen 2026-12-12): myapri-mblink[uid] = {st:'yes'|'no', ph:'last 10 digits', who, at} — saved to apri_kv like every myapri-* key */
  function mbLinks(){ return axLS('myapri-mblink',{}); }
  function mbLinkSet(uid,st,ph,who){ var L=mbLinks(); if(st) L[uid]={st:st,ph:ph||'',who:who||'',at:new Date().toISOString()}; else delete L[uid]; try{ localStorage.setItem('myapri-mblink',JSON.stringify(L)); }catch(x){} }
  function mbOf(c){ var M=(window.APRI_MEMBERS||[]).filter(function(m){ var k=mbLinks()[m.uid], d=String(c.phone||'').replace(/\D/g,'').slice(-10); return !(k&&k.st==='no'&&(!k.ph||k.ph===d)); }), d=String(c.phone||'').replace(/\D/g,'').slice(-10), q=aqOf(c), em=String((q&&q.email)||c.email||'').toLowerCase(), hit=null;
    M.forEach(function(m){ var md=String(m.phone||'').replace(/\D/g,'').slice(-10), qz=(m.data&&m.data.ls&&m.data.ls['myapri-quiz'])||{}, qd=String(qz.phone||'').replace(/\D/g,'').slice(-10);
      if((d&&(md===d||qd===d))||(em&&String(m.email||'').toLowerCase()===em)) hit=m; }); return hit; }
  function axMember(c){ var m=mbOf(c); if(!m) return '<div class="aq mbx"><h3>📱 Անձնական էջ (my Apricota)</h3><p class="tiny" style="margin:0;font-size:14px">Այս հաճախորդը դեռ հաշիվ չունի apricota.am-ում'+(window.APRI_MEMBERS?'':' (կամ աղյուսակը դեռ ստեղծված չէ Supabase-ում)')+'։</p><button type="button" class="ax-btn" data-inv-open="1" style="align-self:flex-start">✉️ Հրավիրել գրանցվելու</button></div>';
    var d=m.data||{}, a=d.app||{}, qz=(d.ls&&d.ls['myapri-quiz'])||{}, W=d.wlog||[], L=d.log||{}, days=Object.keys(L).sort().reverse().slice(0,14), h='';
    var lk=mbLinks()[m.uid], cph=String(c.phone||'').replace(/\D/g,'').slice(-10);
    if(!(lk&&lk.st==='yes')) h+='<div class="au-ck" style="margin-bottom:10px"><b>🔎 Նույն մարդն է՞</b><p class="tiny" style="margin:0">Հաշիվը ('+qzEsc(m.name||m.email||'')+(m.phone?' · '+qzEsc(m.phone):'')+') համընկնում է այս հաճախորդի հեռախոսի կամ email-ի հետ։ Հաստատեք, որ նույն մարդն է։</p><div class="au-act"><button type="button" class="ax-btn" data-mbl="yes" data-uid="'+qzEsc(m.uid)+'" data-ph="'+cph+'" data-who="'+qzEsc(c.name||'')+'">✓ Նույն մարդն է</button><button type="button" class="ax-btn line" data-mbl="no" data-uid="'+qzEsc(m.uid)+'" data-ph="'+cph+'" data-who="'+qzEsc(c.name||'')+'">✗ Տարբեր մարդիկ են</button></div></div>';
    var row=function(k,v){ return v==null||v===''?'':'<dt>'+k+'</dt><dd>'+v+'</dd>'; };
    h+='<dl class="ax-dl">'+row('Հաշիվ',qzEsc(m.email||'')+(m.phone?' · '+qzEsc(m.phone):''))+row('Գրանցվել է','<span class="num">'+fmtD(String(m.created_at||'').slice(0,10))+'</span>')+row('Համաձայնություն','✓ <span class="num">'+fmtD(String(m.consent_at||'').slice(0,10))+'</span>')+row('SMS',(m.data&&m.data.sms&&m.data.sms.on)?'✓ համաձայն է <span class="num">'+fmtD(String(m.data.sms.at||'').slice(0,10))+'</span>':(qz.smsok?'✓ համաձայն է (հարցաթերթ) <span class="num">'+fmtD(String(qz.sms_at||'').slice(0,10))+'</span>':'—'))+row('Վերջին թարմացում','<span class="num">'+fmtD(String(m.updated_at||'').slice(0,10))+'</span>')+
      row('Նպատակ',qzEsc(qz.goal||''))+row('Քաշ (հարցաշար)',qz.weight?'<span class="num">'+qzEsc(qz.weight)+'</span> lbs'+(qz.target?' → <span class="num">'+qzEsc(qz.target)+'</span>':''):'')+'</dl>';
    if(W.length) h+='<h4>Քաշի գրանցումներ</h4><div class="mb-w">'+W.slice(-20).reverse().map(function(x){ return '<span><small class="num">'+fmtD(x.d)+'</small><b class="num">'+(Math.round(x.w*10)/10)+'</b></span>'; }).join('')+'</div>';
    if(days.length) h+='<h4>Օր առ օր</h4><div class="ax-tbl"><table style="min-width:0"><thead><tr><th>Օր</th><th class="num">Ջուր</th><th class="num">Ուտելիք</th><th class="num">Քայլեր</th><th class="num">Քուն</th></tr></thead><tbody>'+days.map(function(k){ var x=L[k]; return '<tr><td class="num">'+fmtD(k)+'</td><td class="num">'+(x.water||0)+'</td><td class="num">'+(x.meals||0)+' / 5</td><td class="num">'+(x.steps||0).toLocaleString('en-US')+'</td><td class="num">'+(x.sleep||'–')+'</td></tr>'; }).join('')+'</tbody></table></div>';
    if(a.body&&a.body.length) h+='<h4>Չափսեր (դյույմ)</h4><div class="mb-w">'+a.body.map(function(b){ return '<span><small>'+sp(b.k)+'</small><b class="num">'+b.v+'</b></span>'; }).join('')+'</div>';
    if(a.meds&&a.meds.length) h+='<h4>Դեղեր և վիտամիններ</h4><p class="tiny" style="margin:0;font-size:14px">'+a.meds.map(function(x){ return qzEsc(x.name||'')+(x.mg?' '+x.mg+' mg':''); }).join(' · ')+'</p>';
    if(a.pause&&a.pause.date) h+='<p class="tiny" style="margin:0;font-size:14px">⏸ Դադար՝ <span class="num">'+fmtD(String(a.pause.date).slice(0,10))+'</span>, '+a.pause.days+' օր'+(a.pause.why?' · '+qzEsc(a.pause.why):'')+'</p>';
    var hq=['allwhat','diabwhat','condwhat','medwhat','digwhat','foodother'].filter(function(k){ return qz[k]; }).map(function(k){ return qzEsc(qz[k]); }); if(qz.foods&&qz.foods.length) hq.unshift('Չի ուտում՝ '+qz.foods.map(qzEsc).join(', ')); if(qz.nodish&&qz.nodish.length) hq.unshift('Չի ուտում ուտեստները՝ '+qz.nodish.map(qzEsc).join(', '));
    if(hq.length) h+='<h4>Առողջություն և սնունդ</h4><p class="tiny" style="margin:0;font-size:14px">'+hq.join(' · ')+'</p>';
    return '<div class="aq mbx"><h3>📱 Անձնական էջ (my Apricota)</h3>'+h+'</div>'; }
  /* Customer numbers (Armen 2026-12-09): one number per person, the phone decides (apri_kv 'myapri-custno' = {next, ph:{digits|n:name: no}}) */
  function axNoKey(p,n){ var d=String(p||'').replace(/\D/g,''); return d.length>=7?d.slice(-10):(n?'n:'+String(n).trim().toLowerCase():''); }
  function axNo(c){ var M=axLS('myapri-custno',null); if(!M||!M.ph||!c) return ''; var ks=[axNoKey(c.phone,c.name)]; if(c.hf) ks.push(axNoKey(c.hf.phone,c.hf.name));
    for(var i=0;i<ks.length;i++) if(ks[i]&&M.ph[ks[i]]) return M.ph[ks[i]];
    if(!axIn()||!ks[0]||ks[0].indexOf('n:')===0) return ''; M.ph[ks[0]]=M.next=(+M.next||1001); M.next++; axSet('myapri-custno',M); return M.ph[ks[0]]; }
  function axHit(c,q){ if(!q) return true; if(/^\s*[№#]?\s*\d{4}\s*$/.test(q)&&String(axNo(c))===q.replace(/\D/g,'')) return true; var qq=aqOf(c)||{}, hay=(c.name+' '+(qq.first||'')+' '+(qq.last||'')+' '+(qq.email||'')+' '+c.city+' '+c.phone+' '+(c.addr||'')).toLowerCase(), dg=String(c.phone||'').replace(/\D/g,'')+' '+String(qq.phone||'').replace(/\D/g,'');
    return q.split(/\s+/).filter(Boolean).every(function(w){ var wd=w.replace(/\D/g,''); return hay.indexOf(w)>=0||(wd.length>=3&&wd.length===w.replace(/[\s()+.-]/g,'').length&&dg.indexOf(wd)>=0); }); }
  /* invite a customer to make an account on apricota.am (my Apricota): a ready message by SMS, WhatsApp or email */
  function axInvLink(){ return 'https://apricota.am/?join=1#my-apri'; }
  function axInvMsg(c){ var qq=aqOf(c)||{}, fn=(qq.first||String(c.name||'').split(' ')[0]||'').trim();
    return 'Բարև'+(fn?' '+fn:'')+'։ Apricota‑ում ձեզ համար բացել ենք անձնական էջ, որտեղ կարող եք հետևել ձեր քաշին, ջրին և սննդին, իսկ մենք դրանով ավելի ճիշտ կկազմենք ձեր սննդակարգը։ Գրանցվեք այս հղումով՝ '+axInvLink()+'\n\nHi'+(fn?' '+fn:'')+'! Your personal Apricota page is ready: track your weight, water and meals, and help us plan your meals better. Sign up here: '+axInvLink(); }
  function axInvite(c){ var qq=aqOf(c)||{}, m=mbOf(c), I=axLS('myapri-invites',[]), d=String(c.phone||qq.phone||'').replace(/\D/g,''), em=qq.email||c.email||'', last=I.filter(function(x){ return x.ph===d.slice(-10)||(x.n===c.name&&!x.ph); }).slice(-1)[0];
    var msg=ADX.invMsg!=null?ADX.invMsg:axInvMsg(c), enc=encodeURIComponent(msg), us=d.length===10?'1'+d:d;
    return '<div class="ax-mh"><h2>✉️ Հրավեր · '+qzEsc(c.name)+'</h2><button type="button" class="ax-x" data-ax-close="1" aria-label="Close">×</button></div>'+
      (m?'<p class="mb-ok2">✓ Արդեն գրանցված է my Apricota‑ում ('+qzEsc(m.email||'')+')</p>':'')+(last?'<p class="tiny" style="margin:0;font-size:14px">Վերջին հրավերը՝ <b class="num">'+fmtD(String(last.at).slice(0,10))+'</b> · '+qzEsc(last.via)+'</p>':'')+
      '<dl class="ax-dl"><dt>Հեռախոս</dt><dd>'+(c.phone?qzEsc(c.phone):'—')+'</dd><dt>Email</dt><dd>'+(em?qzEsc(em):'—')+'</dd></dl>'+
      '<label class="inv-l"><span>Հաղորդագրություն (կարող ես փոխել)</span><textarea id="axInvT" rows="7">'+qzEsc(msg)+'</textarea></label>'+
      '<div class="inv-b">'+(d?'<a class="ax-btn" data-inv="sms" href="sms:'+(us?'+'+us:'')+'?&body='+enc+'">💬 SMS</a><a class="ax-btn" data-inv="whatsapp" target="_blank" rel="noopener" href="https://wa.me/'+us+'?text='+enc+'">WhatsApp</a>':'')+
        (em?'<a class="ax-btn" data-inv="email" href="mailto:'+encodeURIComponent(em)+'?subject='+encodeURIComponent('Ձեր Apricota էջը · Your Apricota page')+'&body='+enc+'">✉️ Email</a>':'')+'<button type="button" class="ax-btn line" data-inv="copy">📋 Պատճենել</button></div>'+
      '<p class="tiny" style="margin:0;font-size:13px">Կոճակը բացում է քո հեռախոսի կամ համակարգչի SMS, WhatsApp կամ նամակի ծրագիրը՝ պատրաստի տեքստով, ուղարկում ես դու։ Հղումը բացում է գրանցման էջը, որտեղ հաճախորդը նշում է համաձայնության վանդակը։ Գրանցվելուց հետո նրա էջը կերևա այս պատուհանում (կգտնենք հեռախոսով կամ email-ով)։</p>'+
      '<button type="button" class="ax-btn line" data-inv-back="1" style="align-self:flex-start">← Վերադառնալ</button>'; }
  function axDetail(c){ var dl=[], R=c.R, add=function(k,v){ if(v!=null&&v!=='') dl.push('<dt>'+sp(k)+'</dt><dd>'+v+'</dd>'); };
    if(axNo(c)) add('Customer №','<b class="num">'+axNo(c)+'</b>');
    add('Phone','<a href="tel:'+String(c.phone).replace(/\D/g,'')+'">'+qzEsc(c.phone)+'</a>'); add('City',qzEsc(c.city)); if(!c.hf) add('Program',axProg(c.prog)); add('Status',axTag(c.status));
    if(!c.hf){
    add('Start',c.start?'<span class="num">'+fmtD(c.start)+'</span>':''); if(c.day>0&&c.day<=c.days) add('Day','<span class="num">'+c.day+' / '+c.days+'</span>');
    add('Payment','<span class="num">'+m2(c.total)+'</span> · '+(c.pay==='zelle'?'Zelle':sp('Card'))+' · '+(c.paid?sp('Paid'):sp('Waiting for payment'))); }
    if(c.hf){ var H=c.hf, f=H.hist[0], l=H.hist[H.hist.length-1], yrs=[]; H.hist.forEach(function(x){ if(yrs.indexOf(x[0])<0) yrs.push(x[0]); });
      add('Address',qzEsc(H.addr)); add('First order',hfMon(f[0],f[1])); add('Last order',hfMon(l[0],l[1])); add('Years','<span class="num">'+yrs.join(', ')+'</span>');
      add('Total paid','<b class="num">'+m2(H.total)+'</b>'); add('Weeks paid','<span class="num">'+H.weeks+'</span>'); if(H.pair) add('Orders','<span class="ax-tag w">'+sp('2 people at one address')+'</span>');
      if(H.w) add('Weight',H.w.map(qzEsc).join(' → '));
      var hist='<div class="ax-tbl"><table style="min-width:0"><thead><tr><th>Month</th><th class="num">Weeks</th><th class="num">Amount</th></tr></thead><tbody>'+H.hist.slice().reverse().map(function(x){ var t=x[2].reduce(function(a,b){ return a+b; },0); return '<tr><td>'+hfMon(x[0],x[1])+(x[3]>1?' <span class="ax-tag w">'+sp('2 people')+'</span>':'')+'</td><td class="num">'+x[2].filter(Boolean).length+'</td><td class="num">'+m2(t)+'</td></tr>'; }).join('')+'</tbody></table></div>';
      return '<div class="ax-mh"><h2>'+qzEsc(c.name)+'</h2><button type="button" class="ax-x" data-ax-close="1" aria-label="Close">×</button></div><dl class="ax-dl">'+dl.join('')+'</dl>'+exCard(c)+kcCard(c)+axQ(c)+axMember(c)+'<h3 class="aq-h">Payment history</h3>'+hist; }
    if(c.real){ var met=QZ.units==='met';
      add('Weight',R?'<span class="num">'+R.lb+'</span> lbs'+(R.tgt?' → <span class="num">'+R.tgt+'</span> lbs':''):''); if(R&&myKcal(R)) add('Calories','<span class="num">'+myKcal(R).toLocaleString('en-US')+'</span> <span>kcal/day</span>');
      add('Goal',QZ.goal?sp(QZ.goal):''); add('Gender',QZ.gender?sp(QZ.gender):''); add('Date of birth',QZ.dob?fmtD(QZ.dob):'');
      var fl=[]; if(QZ.preg==='Yes') fl.push('Pregnant'); if(QZ.bf==='Yes') fl.push('Breastfeeding'); if(QZ.cycle==='Menopause') fl.push('Menopause'); if(QZ.diab==='Yes') fl.push('Diabetes');
      add('Health',(fl.length?fl.map(function(x){ return '<span class="ax-tag r">'+sp(x)+'</span>'; }).join(' '):'')+(QZ.diabwhat?' '+qzEsc(QZ.diabwhat):'')+(QZ.allwhat?' · <span>Allergies</span>: '+qzEsc(QZ.allwhat):'')+(QZ.condwhat?' · '+qzEsc(QZ.condwhat):'')+(QZ.medwhat?' · <span>Medicines</span>: '+qzEsc(QZ.medwhat):'')+(QZ.digwhat?' · '+qzEsc(QZ.digwhat):''));
      add('Foods you don’t eat',QZ.foodsAll?sp('I eat everything'):((QZ.foods||[]).map(function(v){ var it=fdFind(v); return (it?it.e+' ':'')+sp(v); }).join(', ')+(QZ.foodother?' · '+qzEsc(QZ.foodother):'')));
      add('Your sleep',QZ.bed||QZ.wake?'<span class="num">'+(QZ.bed||'?')+' – '+(QZ.wake||'?')+'</span>':''); add('Coffee a day',QZ.coffee?sp(QZ.coffee):''); add('Water a day',QZ.water?sp(QZ.water):'');
      add('Address',qzEsc([QZ.street,QZ.city,QZ.state,QZ.zip].filter(Boolean).join(', '))+(QZ.code?' · <span>Building entry code</span>: '+qzEsc(QZ.code):''));
      add('Signed',QZ.sign?'<b>'+qzEsc(String(QZ.sign).toUpperCase())+'</b>':'');
    } else {
      add('Size','<b>'+c.size+'</b>'); add('Weight',c.w?'<span class="num">'+c.w[0]+' → '+c.w[1]+'</span> lbs'+(c.t?' · <span>goal</span> <span class="num">'+c.t+'</span>':''):'');
      add('Foods you don’t eat',c.excl.length?c.excl.map(sp).join(', '):sp('I eat everything')); add('Health',c.flags.length?c.flags.map(function(x){ return '<span class="ax-tag r">'+sp(x)+'</span>'; }).join(' '):'');
    }
    return '<div class="ax-mh"><h2>'+qzEsc(c.name)+'</h2><button type="button" class="ax-x" data-ax-close="1" aria-label="Close">×</button></div>'+(c.demo?'<span class="ax-tag g" style="align-self:flex-start">Example</span>':'')+'<dl class="ax-dl">'+dl.join('')+'</dl>'+(c.demo?'':exCard(c)+kcCard(c)+axQ(c)+axMember(c)); }

  var MNM=[['b','Breakfast','09:00'],['f','Fruit','12:00'],['l','Lunch','13:30'],['s','Snack','15:00'],['d','Dinner','18:00']], WDN=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
  var STORES=['Costco','Restaurant Depot','Super King','Sevan Market','Vons','Ralphs','Other'];
  var CHEF=(function(){ try{ return JSON.parse(document.getElementById('chefData').textContent); }catch(x){ return {menu:{},avoid:[],hy:{}}; } })();
  function mnMon(d){ var x=new Date(d); x.setHours(12,0,0,0); x.setDate(x.getDate()-((x.getDay()+6)%7)); return x; }
  /* same rule as Chef Apri: week k runs Monday→Sunday after its shopping Sunday; Week 1 started on the anchor Sunday */
  function mnWeekOf(d){ var x=new Date(d); x.setHours(12,0,0,0); x.setDate(x.getDate()-1); x.setDate(x.getDate()-x.getDay()); var a=new Date((CHEF.anchor||'2026-11-01')+'T12:00:00'), n=Math.round((x-a)/(7*864e5)), off=+(axLS('myapri-menuoff',0))||0; return ((((n+off)%4)+4)%4)+1; }
  function mnDay(w,di){ var base=((CHEF.menu||{})[w]||[])[di]||[], O=axLS('myapri-menu',{})[w+'-'+di]||{}, R={};
    MNM.forEach(function(m){ var c=base.filter(function(x){ return x.m===m[0]; })[0]; R[m[0]]={s:O[m[0]]!=null&&O[m[0]]!==''?O[m[0]]:(c?c.s:''), items:c?c.items:[], ed:O[m[0]]!=null&&O[m[0]]!=='', chef:c?c.s:''}; }); return R; }
  function avNorm(t){ return String(t||'').toLowerCase().replace(/[.,;:()«»"']/g,' ').replace(/\s+/g,' ').trim(); }
  function avHit(item,text){ var it=avNorm(item), tx=avNorm(text); if(!it||!tx) return false; if(it.indexOf(' ')>=0) return tx.indexOf(it)>=0;
    return tx.split(' ').some(function(w){ if(w===it) return true; if(it.length>3) return w.indexOf(it)===0; return w.indexOf(it)===0&&['ի','ով','ը','ն','եր','երով','երը'].indexOf(w.slice(it.length))>=0; }); }
  var HYL={'ա':'a','բ':'b','գ':'g','դ':'d','ե':'e','զ':'z','է':'e','ը':'e','թ':'t','ժ':'zh','ի':'i','լ':'l','խ':'kh','ծ':'ts','կ':'k','հ':'h','ձ':'dz','ղ':'gh','ճ':'ch','մ':'m','յ':'y','ն':'n','շ':'sh','ո':'o','չ':'ch','պ':'p','ջ':'j','ռ':'r','ս':'s','վ':'v','տ':'t','ր':'r','ց':'ts','ւ':'','փ':'p','ք':'k','օ':'o','ֆ':'f','և':'ev'};
  function nmKey(n){ var t=String(n||'').toLowerCase().split(/\s+/)[0]||''; t=t.replace(/ու/g,'u').split('').map(function(c){ return HYL[c]!=null?HYL[c]:c; }).join(''); return t.replace(/oo/g,'u').replace(/th/g,'t').replace(/kh/g,'k').replace(/[^a-z]/g,''); }
  /* everyone with a don't-eat list: questionnaire, added here, and Chef Apri's list */
  function avAll(L){ var MX=axLS('myapri-excl',{}), out=[], by={}; L.forEach(function(c){ var it=(c.excl||[]).map(function(v){ return CHEF.hy[v]||v; }).concat(MX[c.id]||[]); if(it.length){ var r={name:c.name,cust:c,items:it,src:c.excl&&c.excl.length?'site':'admin'}; out.push(r); by[nmKey(c.name)]=r; } });
    (CHEF.avoid||[]).forEach(function(a){ var k=nmKey(a.name), r=by[k]; if(r){ a.items.forEach(function(x){ if(r.items.indexOf(x)<0) r.items.push(x); }); r.chef=true; } else { var cu=L.filter(function(c){ return nmKey(c.name)===k&&avIsCur(c); }), m=cu.length?cu:L.filter(function(c){ return nmKey(c.name)===k; }); out.push({name:a.name,cust:m.length===1?m[0]:null,cands:m,items:a.items.slice(),chef:true,src:'chef'}); } });
    out.forEach(function(r){ r.cur=!!(r.cust&&avIsCur(r.cust)); }); return out; }
  /* a current customer: ordering this week or tomorrow (not a past customer) */
  function avIsCurAuto(c){ if(!c) return false; if(c.status&&c.status!=='past') return true; return !!(c.hf&&hfPaidOn(c.hf,axOff(1))); }
  /* the admin can set who is current by hand: on = add, off = stopped; otherwise it follows the payment book */
  function avIsCur(c){ if(!c) return false; if(window.apriCuCur){ var X=apriCuCur(c); if(X!==undefined) return X; } var o=axLS('myapri-curov',{})[c.id]; if(o==='on') return true; if(o==='off'||o==='gone') return false; return avIsCurAuto(c); }
  function clLastMonth(c){ if(!c||!c.hf) return 0; for(var i=0;i<=31;i++){ if(hfPaidOn(c.hf,axOff(-i))) return i+1; } return 0; }
  /* tomorrow's conflicts: which dish has something a customer doesn't eat */
  function avConf(L,d,onlyIds){ var w=mnWeekOf(d), di=(d.getDay()+6)%7, D=mnDay(w,di), res=[];
    avAll(L).forEach(function(r){ if(onlyIds?!(r.cust&&onlyIds[r.cust.id]):!r.cur) return;
      var hits=[]; MNM.forEach(function(m){ var x=D[m[0]]; if(!x.s&&!x.items.length) return; r.items.forEach(function(it){ var inDish=avHit(it,x.s), ing=x.items.filter(function(g){ return avHit(it,g); }); if(inDish||ing.length) hits.push({m:m,dish:x.s,it:it,ing:ing}); }); });
      if(hits.length) res.push({r:r,hits:hits}); }); return res; }
  function avConfCard(L,d,onlyIds,title){ var C=avConf(L,d,onlyIds);
    return '<div class="ax-card"><div class="sumrow" style="align-items:center"><h2>'+(title||'Leave out')+'</h2><span class="ax-tag '+(C.length?'w':'g')+' num">'+C.length+'</span></div><p class="tiny" style="margin:0;font-size:13px">Checked automatically: the menu and its ingredients against what each customer doesn’t eat.</p>'+
      (C.length?'<div class="pb">'+C.map(function(x,k){ var r=x.r; return '<div class="pb-r av-r" style="cursor:default"><span class="pb-who"><i class="pb-av c'+(k%4)+'">'+qzEsc(String(r.name).charAt(0))+'</i><span><b>'+qzEsc(r.cust?r.cust.name:r.name)+'</b>'+(r.chef?' <span class="ax-tag g">Chef Apri</span>':'')+'<small>'+qzEsc(r.items.join(', '))+'</small></span></span><span class="av-h">'+x.hits.map(function(h){ return '<span class="av-hit"><b>'+h.m[2]+' · '+sp(h.m[1])+'</b> '+qzEsc(h.dish||'')+' → <em>'+sp('no')+' '+qzEsc(h.it)+'</em>'+(h.ing.length&&avNorm(h.ing[0])!==avNorm(h.it)?' <small>('+qzEsc(h.ing.join(', '))+')</small>':'')+'</span>'; }).join('')+'</span></div>'; }).join('')+'</div>':'<p style="margin:0;color:var(--muted)">No conflicts.</p>')+'</div>'; }
  function mnDayCard(d){ var w=mnWeekOf(d), di=(d.getDay()+6)%7, D=mnDay(w,di), any=MNM.some(function(m){ return D[m[0]].s; });
    return '<div class="ax-card"><div class="sumrow" style="align-items:center"><h2><span>Menu</span> · <span>'+WDN[di]+'</span></h2><span class="ax-tag g"><span>Week</span> <span class="num">'+w+'</span></span></div>'+
      (any? '<div class="mn-day">'+MNM.map(function(m){ var x=D[m[0]]; return '<div class="mn-m"><small><span class="num">'+m[2]+'</span> · '+sp(m[1])+'</small><b>'+(x.s?qzEsc(x.s):'–')+'</b>'+(x.items.length?'<details class="mn-ingd"><summary><span>Ingredients</span> <span class="num">('+x.items.length+')</span></summary><ul>'+x.items.map(function(g){ return '<li>'+qzEsc(g)+'</li>'; }).join('')+'</ul></details>':'')+'</div>'; }).join('')+'</div>'
        : '<p style="margin:0;color:var(--muted)"><span>The menu for this day is empty.</span> <button type="button" class="ax-btn line" data-kt="menu" style="min-height:36px;margin-left:6px">Fill in the menu</button></p>')+'</div>'; }
  /* like Chef Apri: today we cook for tomorrow; Saturday is the day off, so Friday cooks Saturday and Sunday */
  function mnCook(){ var OFF=[6], t=axOff(0); if(OFF.indexOf(t.getDay())>=0) return []; var out=[], d=axOff(1); out.push(d); var n=1; while(OFF.indexOf(d.getDay())>=0&&out.length<4){ n++; d=axOff(n); out.push(d); } return out; }
  function mnCookText(cook){ var l='en'; try{ l=localStorage.getItem('myapri-lang')||'en'; }catch(x){}
    var N={en:['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],hy:['կիրակի','երկուշաբթի','երեքշաբթի','չորեքշաբթի','հինգշաբթի','ուրբաթ','շաբաթ'],ru:['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу'],es:['domingo','lunes','martes','miércoles','jueves','viernes','sábado']}[l]||[];
    if(!cook.length) return {en:'Today is the kitchen’s day off',hy:'Այսօր խոհանոցի հանգստյան օրն է',ru:'Сегодня у кухни выходной',es:'Hoy la cocina descansa'}[l]||'Today is the kitchen’s day off';
    var d=cook.map(function(x){ return N[x.getDay()]+' '+(x.getMonth()+1)+'/'+x.getDate(); }).join({hy:' և ',ru:' и ',es:' y '}[l]||' & ');
    return l==='hy'?'Այսօր պատրաստում ենք '+d+(cook.length>1?' օրերի':' օրվա')+' համար':l==='ru'?'Сегодня готовим на '+d:l==='es'?'Hoy cocinamos para '+d:'Today we cook for '+d; }
  /* MENU section: Chef Apri's 4-week plan (live copy = purchases row bpdoc_healthy, else myapriwork.com/plan/healthy.json).
     Tap a dish, then tap another place: the two swap, ingredients included. Save writes the plan back, so Chef Apri's
     shopping lists and Menu follow. Monday is bought on the previous week's Thursday (like Chef Apri). */
  var MP={S:null,base:'',w:1,sel:null,busy:false,err:'',ok:'',v:'',src:'',loaded:false};
  var MPM=[['Նախաճաշ','Breakfast','🍳','b'],['Ճաշ','Lunch','🍲','l'],['Ընթրիք','Dinner','🌙','d']];
  var MPDAYS=['sun','tue','thu'];
  function mpMeal(h){ h=String(h||'').trim().toLowerCase(); for(var i=0;i<MPM.length;i++){ if(h.indexOf(MPM[i][0].toLowerCase())===0) return i; } return -1; }
  function mpParse(L){ var o={pre:[],days:[]}, di=-1, cur=null; (L||[]).forEach(function(x){ if(x&&x.h){ var m=mpMeal(x.h); if(m===0) di++; if(di<0) di=0; cur={m:m,head:JSON.parse(JSON.stringify(x)),items:[]}; (o.days[di]=o.days[di]||[]).push(cur); } else if(cur) cur.items.push(x); else o.pre.push(x); }); return o; }
  function mpSer(o){ var L=o.pre.slice(); o.days.forEach(function(d){ (d||[]).forEach(function(b){ L.push(b.head); b.items.forEach(function(x){ L.push(x); }); }); }); return L; }
  function mpPlan(){ var P={}; ['w1','w2','w3','w4'].forEach(function(w){ P[w]={}; MPDAYS.forEach(function(d){ P[w][d]=mpSer(MP.S[w][d]); }); }); return P; }
  /* week k (1-4), weekday wd (0=Mon..6=Sun) -> the list and the day in it */
  function mpAt(k,wd){ if(wd===0) return {w:'w'+(k===1?4:k-1),d:'thu',i:2}; if(wd<3) return {w:'w'+k,d:'sun',i:wd-1}; if(wd<5) return {w:'w'+k,d:'tue',i:wd-3}; return {w:'w'+k,d:'thu',i:wd-5}; }
  function mpDay(k,wd){ var a=mpAt(k,wd), o=MP.S&&MP.S[a.w]&&MP.S[a.w][a.d]; return o?(o.days[a.i]||null):null; }
  function mpBlk(k,wd,m){ var D=mpDay(k,wd); if(!D) return null; for(var i=0;i<D.length;i++){ if(D[i].m===m) return D[i]; } return null; }
  function mpEnsure(k,wd,m){ var D=mpDay(k,wd); if(!D) return null; var b=mpBlk(k,wd,m); if(b) return b; b={m:m,head:{h:MPM[m][0]},items:[]}; var at=D.length; for(var i=0;i<D.length;i++){ if(D[i].m>m){ at=i; break; } } D.splice(at,0,b); return b; }
  function mpSwap(A,B){ var a=mpEnsure(A[0],A[1],A[2]), b=mpEnsure(B[0],B[1],B[2]); if(!a||!b||a===b) return false;
    var ha=a.head, hb=b.head, na={h:ha.h}, nb={h:hb.h}; Object.keys(hb).forEach(function(k){ if(k!=='h') na[k]=hb[k]; }); Object.keys(ha).forEach(function(k){ if(k!=='h') nb[k]=ha[k]; });
    var it=a.items; a.head=na; b.head=nb; a.items=b.items; b.items=it; return true; }
  function mpDiff(A,B){ var n=0; Object.keys(A).forEach(function(w){ Object.keys(A[w]).forEach(function(d){ if(JSON.stringify(A[w][d])!==JSON.stringify((B[w]||{})[d])) n++; }); }); return n; }
  /* unsaved = differs from what is saved here (or, with nothing saved here, from Chef Apri) */
  function mpChanges(){ if(!MP.S) return 0; var n=mpDiff(mpPlan(),JSON.parse(MP.ref||MP.base)); if(!n&&JSON.stringify(MP.rules||{})!==(MP.refRules!=null?MP.refRules:(MP.rulesBase||'{}'))) n=1; return n; }
  /* saved here but not yet in Chef Apri */
  function mpPending(){ if(!MP.saved) return 0; var n=mpDiff(MP.saved.plan,JSON.parse(MP.base)); if(!n&&JSON.stringify(MP.saved.rules||{})!==(MP.rulesBase||'{}')) n=1; return n; }
  function mpRefSet(){ MP.ref=JSON.stringify(mpPlan()); MP.refRules=JSON.stringify(MP.rules||{}); }
  function mpKeepBase(fn){ var B=MP.base, RB=MP.rulesBase, src=MP.src; fn(); MP.base=B; MP.rulesBase=RB; MP.src=src; }
  /* the draft saved here lives in apri_kv (key myapri-menudraft), shared by the admin's devices */
  function mpLoadSaved(){ MP.saved=null; MP.warn=''; var d=axLS('myapri-menudraft',null); if(d&&d.plan){ MP.saved=d; mpKeepBase(function(){ mpUse(d.plan,MP.v,MP.src,d.rules||{}); }); if(d.chef&&d.chef!==mpCanon(JSON.parse(MP.base))) MP.warn='Chef Apri’s menu changed after this was saved here. Sending will replace it with this version.'; }
    mpRefSet(); }
  function mpSaveHere(){ if(!MP.S) return; var P=mpPlan(), R=MP.rules||{};
    if(mpCanon(P)===mpCanon(JSON.parse(MP.base))&&JSON.stringify(R)===(MP.rulesBase||'{}')){ try{ localStorage.removeItem('myapri-menudraft'); }catch(x){} MP.saved=null; }
    else { MP.saved={plan:P,rules:R,chef:mpCanon(JSON.parse(MP.base)),at:new Date().toISOString()}; axSet('myapri-menudraft',MP.saved); }
    mpRefSet(); MP.warn=''; MP.err=''; MP.ok=MP.saved?'Saved here. Chef Apri is not changed until you press “Send to Chef Apri”.':'Saved. Same as Chef Apri.'; try{ localStorage.removeItem('apri-mpdraft'); }catch(x){} axRender(); }
  /* teaching is saved here at once (Chef Apri is not touched), so nothing taught is lost on a reload */
  function mpSaveQuiet(){ var ok=MP.ok; try{ var P=mpPlan(), R=MP.rules||{}; if(mpCanon(P)===mpCanon(JSON.parse(MP.base))&&JSON.stringify(R)===(MP.rulesBase||'{}')){ localStorage.removeItem('myapri-menudraft'); MP.saved=null; } else { var keep=MP.saved||null, ref=JSON.parse(MP.ref||MP.base);
      MP.saved={plan:P,rules:R,chef:mpCanon(JSON.parse(MP.base)),at:new Date().toISOString()}; axSet('myapri-menudraft',MP.saved); } mpRefSet(); localStorage.removeItem('apri-mpdraft'); }catch(x){} MP.ok=ok; }
  function mpDiscard(){ try{ localStorage.removeItem('myapri-menudraft'); localStorage.removeItem('apri-mpdraft'); }catch(x){} MP.saved=null; MP.warn=''; mpKeepBase(function(){ mpUse(JSON.parse(MP.base),MP.v,MP.src,JSON.parse(MP.rulesBase||'{}')); }); mpRefSet(); MP.ok='Back to Chef Apri’s menu.'; axRender(); }
  /* main-ingredient tags (head.main, comma separated) and the rules learned from them: dish name → tags, kept in bpdoc_healthy.doc.healthy_mainrules */
  function mpTags(b){ return String(b&&b.head.main||'').split(',').map(function(x){ return x.trim(); }).filter(Boolean); }
  function mpSetTags(b,a){ var seen={}, o=a.filter(function(x){ var k=mpNorm(x); if(!k||seen[k]) return false; seen[k]=1; return true; }); if(o.length) b.head.main=o.join(', '); else delete b.head.main; }
  function mpEach(fn){ for(var k=1;k<=4;k++) for(var wd=0;wd<7;wd++) for(var m=0;m<MPM.length;m++){ var b=mpBlk(k,wd,m); if(b) fn(b,k,wd,m); } }
  function mpLearn(b){ var n=mpNorm(b&&b.head.s); if(!n) return; MP.rules=MP.rules||{}; var t=mpTags(b); if(t.length) MP.rules[n]=t; else delete MP.rules[n]; }
  function mpApplyRules(){ var R=MP.rules||{}; mpEach(function(b){ var t=R[mpNorm(b.head.s)]; if(t&&t.length) mpSetTags(b,mpTags(b).concat(t)); }); }
  function mpUse(P,v,src,rules){ if(rules!==undefined){ MP.rules=JSON.parse(JSON.stringify(rules||{})); MP.rulesBase=JSON.stringify(MP.rules); } MP.S={}; ['w1','w2','w3','w4'].forEach(function(w){ MP.S[w]={}; MPDAYS.forEach(function(d){ MP.S[w][d]=mpParse(((P||{})[w]||{})[d]||[]); }); }); mpApplyRules(); MP.base=JSON.stringify(mpPlan()); MP.v=v; MP.src=src; MP.loaded=true; MP.sel=null; mpChef(); }
  /* the Kitchen tab (Menu, Purchases) reads the same plan */
  function mpChef(){ try{ var P=mpPlan(); CHEF.plan=P; CHEF.anchor=CHEF.anchor||'2026-11-01'; CHEF.menu={}; for(var k=1;k<=4;k++){ CHEF.menu[k]=[]; for(var wd=0;wd<7;wd++){ var D=mpDay(k,wd)||[]; CHEF.menu[k][wd]=D.filter(function(b){ return b.m>=0; }).map(function(b){ return {m:MPM[b.m][3],s:b.head.s||'',items:b.items.map(function(x){ return x.n; }).filter(Boolean)}; }); } } CHEF.synced=new Date().toISOString(); }catch(x){} }
  function mpLoad(quiet){ var sb=window.apriSb; if(MP.busy) return; if(!sb){ MP.err='Sign in again, then try.'; axRender(); return; } MP.busy=true; MP.err=''; MP.ok=''; if(!quiet) axRender();
    var J=fetch('https://www.myapriwork.com/plan/healthy.json',{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; });
    sb.from('purchases').select('data').eq('id','bpdoc_healthy').maybeSingle().then(function(r){ return J.then(function(j){
      MP.busy=false; if(r.error){ MP.err='Could not load the menu'+': '+r.error.message; return axRender(); }
      var doc=(r.data&&r.data.data&&r.data.data.doc)||{}, jv=j&&j.v;
      if(doc.healthy&&Object.keys(doc.healthy).length){ if(jv&&doc.healthy_menufix!==jv){ MP.err='Open Chef Apri as admin once, then try again.'; return axRender(); } mpUse(doc.healthy,doc.healthy_menufix||jv||'','server',doc.healthy_mainrules||{}); mpLoadSaved(); mpDraftTake(); }
      else if(j&&j.healthy){ mpUse(j.healthy,jv||'','default',doc.healthy_mainrules||{}); mpLoadSaved(); mpDraftTake(); }
      else { MP.err='Could not load the menu'; }
      axRender(); }); }); }
  /* the database (jsonb) stores object keys in its own order, so compare with keys sorted */
  function mpCanon(o){ return JSON.stringify(o,function(k,v){ if(v&&typeof v==='object'&&!Array.isArray(v)){ var r={}; Object.keys(v).sort().forEach(function(x){ r[x]=v[x]; }); return r; } return v; }); }
  function mpSave(){ var sb=window.apriSb; if(!sb||MP.busy||!MP.S) return; if(mpChanges()) mpSaveHere(); MP.busy=true; MP.err=''; MP.ok=''; axRender(); var P=mpPlan(), base=MP.base;
    sb.from('purchases').select('data').eq('id','bpdoc_healthy').maybeSingle().then(function(r){
      if(r.error){ MP.busy=false; MP.err=r.error.message; return axRender(); }
      var c=(r.data&&r.data.data)||{}, doc=JSON.parse(JSON.stringify(c.doc||{}));
      if(MP.src==='server'&&mpCanon(doc.healthy||{})!==mpCanon(JSON.parse(base))){ MP.busy=false; MP.err='The menu was changed in Chef Apri meanwhile. Reload and try again.'; return axRender(); }
      if(MP.src==='default'&&doc.healthy&&Object.keys(doc.healthy).length){ MP.busy=false; MP.err='The menu was changed in Chef Apri meanwhile. Reload and try again.'; return axRender(); }
      doc.healthy=P; if(MP.v) doc.healthy_menufix=MP.v; doc.healthy_mainrules=MP.rules||{};
      var data={business:'healthy',plan:true,bpdoc:true,date:'',name:'',doc:doc,byId:c.byId||'',at:new Date().toISOString()};
      return sb.from('purchases').upsert({id:'bpdoc_healthy',data:data}).then(function(w){ MP.busy=false; if(w.error){ MP.err=w.error.message; return axRender(); } MP.base=JSON.stringify(P); MP.rulesBase=JSON.stringify(MP.rules||{}); MP.src='server'; MP.sel=null; MP.teach=null; MP.saved=null; MP.warn=''; try{ localStorage.removeItem('myapri-menudraft'); localStorage.removeItem('apri-mpdraft'); }catch(x){} mpRefSet(); MP.ok='Sent. Chef Apri menu and shopping lists are updated.'; mpChef(); axRender(); });
    }); }
  var MPHC=['#FFD84D','#7FD8C4','#FFAE8A','#B9A8FF','#9FD0FF'];
  function mpNorm(t){ return String(t||'').toLowerCase().replace(/\s+/g,' ').trim(); }
  function mpTerms(){ return (MP.hl||[]).filter(Boolean); }
  /* which highlight terms a meal matches (dish name or any shopping item) */
  /* where to look: 'main' = the dish name + its main ingredient(s) (✏️), 'all' = also every shopping item */
  /* Armenian word forms: ձու → ձվածեղ, ձվով (ու → վ before an ending) */
  function mpHas(text,t){ text=mpNorm(text); if(text.indexOf(t)>=0) return true; if(/ու$/.test(t)&&t.length>2){ var st=t.slice(0,-2)+'վ'; return text.split(/[^\u0531-\u0587a-z0-9]+/).some(function(w){ return w.indexOf(st)===0; }); } return false; }
  function mpIn(b,t){ if(!b||!t) return false; if(mpHas(b.head.s,t)) return true; if(String(b.head.main||'').split(',').some(function(x){ return mpHas(x,t); })) return true;
    return (MP.scope||'main')==='all'&&b.items.some(function(x){ return mpNorm(x&&x.n).indexOf(t)>=0; }); }
  function mpHits(b){ if(!b) return []; return mpTerms().map(function(t,i){ return mpIn(b,t)?i:-1; }).filter(function(i){ return i>=0; }); }
  /* 28 days of the cycle (week 1 Monday … week 4 Sunday) where a term appears, with the gaps between them */
  function mpFreq(t){ var days=[], meals=0; for(var k=1;k<=4;k++) for(var wd=0;wd<7;wd++){ var c=0; MPM.forEach(function(mm,m){ if(mpIn(mpBlk(k,wd,m),t)) c++; }); if(c){ days.push((k-1)*7+wd); meals+=c; } }
    var mx=0; days.forEach(function(p,i){ var g=(i<days.length-1?days[i+1]:days[0]+28)-p; if(g>mx) mx=g; }); return {days:days,meals:meals,maxGap:days.length?mx:0,avg:days.length?Math.round(28/days.length*10)/10:0}; }
  function mpStrip(t,ci){ var F=mpFreq(t), on={}; F.days.forEach(function(p){ on[p]=1; });
    var cells=''; for(var k=1;k<=4;k++){ cells+='<span class="mp-sw">'; for(var wd=0;wd<7;wd++){ var p=(k-1)*7+wd; cells+='<i class="'+(on[p]?'y':'')+'" style="'+(on[p]?'background:'+MPHC[ci%MPHC.length]:'')+'" title="'+k+'/'+(wd+1)+'"></i>'; } cells+='</span>'; }
    return '<div class="mp-fr"><b class="mp-tag" style="background:'+MPHC[ci%MPHC.length]+'">'+qzEsc(t)+'</b><span class="mp-st">'+cells+'</span><small><span class="num">'+F.days.length+'</span>/28 <span>days</span> · <span class="num">'+F.meals+'</span> <span>meals</span>'+(F.days.length?' · <span>about every</span> <span class="num">'+F.avg+'</span> <span>days</span> · <span>longest gap</span> <span class="num">'+F.maxGap+'</span>':'')+'</small><button type="button" class="mp-x" data-mp-hlx="'+ci+'" aria-label="Remove">×</button></div>'; }
  /* every shopping item in the 4 weeks, by number of days it appears */
  function mpAllItems(){ var M={}; for(var k=1;k<=4;k++) for(var wd=0;wd<7;wd++){ var seen={}; MPM.forEach(function(mm,m){ var b=mpBlk(k,wd,m); if(!b) return; b.items.forEach(function(x){ var n=mpNorm(x&&x.n); if(!n) return; M[n]=M[n]||{n:(x.n||'').trim(),d:0,m:0}; M[n].m++; if(!seen[n]){ seen[n]=1; M[n].d++; } }); }); }
    return Object.keys(M).map(function(k){ return M[k]; }).sort(function(a,b){ return b.d-a.d||a.n.localeCompare(b.n); }); }
  function mpRow(k,wd,m,D){ var mm=MPM[m], allOpen=MP.allOpen, key=k+'|'+wd+'|'+m, b=mpBlk(k,wd,m), s=b&&b.head.s||'', its=b?b.items.filter(function(x){ return x&&x.n; }):[], on=MP.sel&&MP.sel[0]===k&&MP.sel[1]===wd&&MP.sel[2]===m, op=allOpen?!(MP.open||{})['x'+key]:!!(MP.open||{})[key], hits=mpHits(b), T=mpTerms();
    if(MP.ed===key) return '<div class="mp-r ed"><div class="mp-ef"><span class="mp-ml">'+mm[2]+' '+sp(mm[1])+'</span><label><span>Dish</span><input id="mpEdS" type="text" value="'+qzEsc(s)+'" maxlength="120"></label><label><span>Main ingredient (what the dish is chosen for, e.g. ձու)</span><input id="mpEdM" type="text" value="'+qzEsc(b&&b.head.main||'')+'" maxlength="80" placeholder="ձու, հավ…"></label><label><span>Shopping list (one per line)</span><textarea id="mpEdI" rows="'+Math.max(4,its.length+1)+'">'+qzEsc(its.map(function(x){ return x.n; }).join('\n'))+'</textarea></label><div class="mp-eb"><button type="button" class="ax-btn line" data-mp-edx="1">Cancel</button><button type="button" class="ax-btn" data-mp-edok="'+key+'">Done</button></div></div></div>';
    var hlS=hits.length?' style="--hc:'+MPHC[hits[0]%MPHC.length]+'"':'', dim=T.length&&!hits.length&&MP.dim;
    return '<div class="mp-r'+(on?' on':'')+(s||its.length?'':' empty')+(op?' open':'')+(hits.length?' hl':'')+(dim?' dim':'')+'"'+hlS+' data-mp="'+key+'"'+(D?' draggable="true"':' aria-disabled="true"')+'>'+
      '<div class="mp-rt"><span class="mp-ml">'+mm[2]+' '+sp(mm[1])+(hits.length?' '+hits.map(function(i){ return '<i class="mp-dot" style="background:'+MPHC[i%MPHC.length]+'" title="'+qzEsc(T[i])+'"></i>'; }).join(''):'')+'</span><button type="button" class="mp-pick" aria-pressed="'+!!on+'"'+(D?'':' disabled')+'><b>'+(s?qzEsc(s):'—')+(b&&b.head.main?' <em class="mp-main">⭐ '+qzEsc(b.head.main)+'</em>':'')+'</b></button>'+(D?'<button type="button" class="mp-pen" data-mp-ed="'+key+'" aria-label="Edit"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z M13.5 6.5l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'')+(its.length?'<button type="button" class="mp-ar" data-mp-ar="'+key+'" aria-expanded="'+op+'" aria-label="Shopping list"><span class="num">'+its.length+'</span><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>':'')+'</div>'+
      (op&&its.length?'<ul class="mp-ing">'+its.map(function(x){ var xi=(MP.scope||'main')!=='all'?[]:T.map(function(t,i){ return mpNorm(x.n).indexOf(t)>=0?i:-1; }).filter(function(i){ return i>=0; }); return '<li'+(xi.length?' class="hit" style="--hc:'+MPHC[xi[0]%MPHC.length]+'"':'')+'>'+qzEsc(x.n)+(x.q?' <small class="num">'+qzEsc(x.q)+'</small>':'')+'</li>'; }).join('')+'</ul>':'')+'</div>'; }
  function mpDayBox(k,wd,title){ var BY={sun:'Sun',tue:'Tue',thu:'Thu'}, a=mpAt(k,wd), D=mpDay(k,wd), any=MPM.some(function(mm,m){ return mpHits(mpBlk(k,wd,m)).length; });
    return '<div class="mp-day'+(any?' hl':'')+'" title="'+qzEsc(a.d+(a.w!=='w'+k?' · '+a.w:''))+'"><div class="mp-dh"><b>'+title+'</b><small><span>bought</span> '+sp(BY[a.d])+(a.w!=='w'+k?' · <span>week</span> <span class="num">'+a.w.slice(1)+'</span>':'')+'</small></div>'+MPM.map(function(mm,m){ return mpRow(k,wd,m,D); }).join('')+'</div>'; }
  function mpDraftKeep(){ try{ if(!MP.S) return; if(mpChanges()) localStorage.setItem('apri-mpdraft',JSON.stringify({base:mpCanon(JSON.parse(MP.ref||MP.base)),plan:mpPlan(),rules:MP.rules||{},at:Date.now()})); else localStorage.removeItem('apri-mpdraft'); }catch(x){} }
  function mpDraftTake(){ try{ var d=JSON.parse(localStorage.getItem('apri-mpdraft')||'null'); if(!d||!d.plan||d.base!==mpCanon(JSON.parse(MP.ref||MP.base))) return false; var RF=MP.ref, RR=MP.refRules; mpKeepBase(function(){ mpUse(d.plan,MP.v,MP.src,d.rules||{}); }); MP.ref=RF; MP.refRules=RR; MP.ok='Your unsaved changes were brought back. Press Save to keep them.'; return true; }catch(x){ return false; } }
  function axMenuX(){ setTimeout(mpDraftKeep,0); var h='<h1 class="ax-h1">Menu</h1>';
    if(!MP.loaded&&!MP.busy&&!MP.err&&!MP.tried){ MP.tried=true; MP.busy=true; setTimeout(function(){ MP.busy=false; mpLoad(true); },0); }
    if(!MP.loaded){ return h+'<div class="ax-card mp-start"><h2>4-week menu</h2><p class="tiny" style="margin:0;font-size:14px">All 4 weeks of the Chef Apri menu: breakfast, lunch and dinner for every day. Then move dishes between days and weeks; the shopping lists follow.</p>'+(MP.err?'<p class="mp-err">'+sp(MP.err)+'</p>':'')+'<div><button type="button" class="ax-btn" data-mp-go="1"'+(MP.busy?' disabled':'')+'>'+(MP.busy?sp('Loading…'):'🍽️ '+sp('Create all weeks’ menus'))+'</button></div></div>'; }
    var k=MP.w, n=mpChanges(), v=MP.view||'week', wdS=MP.wday||0, T=mpTerms();
    var cmp=MP.cmp!==false, tm=!!MP.teach;
    h+='<div class="ax-card'+(cmp?' mp-cmp':'')+(tm?' mp-tm':'')+'"><div class="sumrow" style="align-items:center;flex-wrap:wrap;gap:10px"><h2>4-week menu</h2><span class="sync-b">🔗 <span>Chef Apri</span></span></div>';
    h+='<p class="tiny mp-help" style="margin:0;font-size:13px">Tap a dish, then tap the place to move it: the two dishes swap, ingredients included. On a computer you can also drag. ✏️ changes the dish name and its shopping list. Save keeps it here; “Send to Chef Apri” changes Chef Apri’s menu and shopping lists.</p>';
    /* view: one week / one weekday in all 4 weeks / all 4 weeks side by side */
    h+='<div class="mp-views"><span class="mp-vl">View</span><div class="ax-chips">'+[['week','One week'],['wday','Same day, 4 weeks'],['all','All 4 weeks side by side']].map(function(x){ return '<button type="button" data-mp-view="'+x[0]+'" class="'+(v===x[0]?'on':'')+'">'+sp(x[1])+'</button>'; }).join('')+'<button type="button" data-mp-cmp="1" class="'+(cmp?'on':'')+'">▦ '+sp('Compact')+'</button></div></div>';
    if(v==='week') h+='<div class="ax-chips">'+[1,2,3,4].map(function(i){ return '<button type="button" data-mp-w="'+i+'" class="'+(i===k?'on':'')+'"><span>Week</span> <span class="num">'+i+'</span></button>'; }).join('')+'</div>';
    if(v==='wday') h+='<div class="ax-chips">'+WDN.map(function(d,i){ return '<button type="button" data-mp-wd="'+i+'" class="'+(i===wdS?'on':'')+'">'+sp(d)+'</button>'; }).join('')+'</div>';
    /* highlight: ingredients or dishes, several at once, with how often they come */
    h+='<div class="mp-hlbox"><label class="mp-hlin"><span>🔎 <span>Highlight ingredient or dish</span></span><span class="mp-hlrow"><span class="mp-hlwrap"><input id="mpHl" type="text" placeholder="ձու, հավ, սաղմոն" value="'+qzEsc((MP.hlRaw!=null?MP.hlRaw:T.join(', ')))+'" autocomplete="off"><button type="button" class="mp-dd" data-mp-tagsdd="1" aria-expanded="'+!!MP.tagsOpen+'" aria-label="Taught main ingredients">⭐ <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></span><button type="button" class="ax-btn" data-mp-hlgo="1">Show</button></span></label>'+
      (MP.tagsOpen?(function(){ var L=mpTaught(); return '<div class="mp-ddl">'+(L.length?L.map(function(x){ var on=T.indexOf(mpNorm(x.t))>=0; return '<button type="button" class="mp-it'+(on?' on':'')+'" data-mp-tagpick="'+qzEsc(x.t)+'">'+(on?'✓ ':'⭐ ')+qzEsc(x.t)+' <b class="num">'+x.n+'</b></button>'; }).join('')+'<small class="mp-itn"><span>Main ingredients you taught. The number is how many meals have it. Tap to highlight.</span></small>':'<small class="mp-itn"><span>Nothing taught yet. Use “Teach main ingredients” below.</span></small>')+'</div>'; })():'')+
      '<div class="ax-chips mp-scope"><span class="mp-vl">Look in</span>'+[['main','Dish name + main ingredient'],['all','Whole shopping list too']].map(function(x){ return '<button type="button" data-mp-scope="'+x[0]+'" class="'+((MP.scope||'main')===x[0]?'on':'')+'">'+sp(x[1])+'</button>'; }).join('')+'</div>'+'<div class="mp-hlb2"><button type="button" class="ax-btn line" data-mp-items="1" style="min-height:34px">📊 <span>All ingredients by frequency</span></button>'+(T.length?'<label class="mp-dimc"><input type="checkbox" data-mp-dim="1"'+(MP.dim?' checked':'')+'> <span>Dim the rest</span></label><button type="button" class="ax-btn line" data-mp-hlclr="1" style="min-height:34px">× <span>Clear</span></button>':'')+'</div>'+
      (T.length?'<div class="mp-frs"><div class="mp-frh"><span></span><span class="mp-st mp-sth">'+[1,2,3,4].map(function(i){ return '<span class="mp-sw"><em><span>Week</span> <span class="num">'+i+'</span></em></span>'; }).join('')+'</span></div>'+T.map(mpStrip).join('')+'</div>':'')+
      (MP.items?'<div class="mp-items">'+mpAllItems().map(function(x){ var on=T.indexOf(mpNorm(x.n))>=0; return '<button type="button" class="mp-it'+(on?' on':'')+'" data-mp-addhl="'+qzEsc(x.n)+'">'+qzEsc(x.n)+' <b class="num">'+x.d+'</b></button>'; }).join('')+'<small class="mp-itn"><span>The number is how many of the 28 days have it. Tap to highlight.</span></small></div>':'')+'</div>';
    if(!MP.teach) h+='<div><button type="button" class="ax-btn peach" data-mp-teach="1">🎓 <span>Teach main ingredients</span></button></div>';
    else { var tt=MP.teach.t||'', tc=0; if(tt) mpEach(function(b){ if(mpTags(b).some(function(x){ return mpNorm(x)===mpNorm(tt); })) tc++; });
      h+='<div class="mp-teach"><div class="mp-trow"><b>🎓 <span>Teaching</span></b><label class="mp-tin"><span>Main ingredient</span><input id="mpTeachT" type="text" value="'+qzEsc(tt)+'" placeholder="ձու" autocomplete="off"></label><button type="button" class="ax-btn" data-mp-teachset="1">OK</button><span style="flex:1"></span><button type="button" class="ax-btn line" data-mp-teachend="1">✓ <span>Finish teaching</span></button></div>'+
        (tt?'<p class="mp-thint"><span>Tap every dish where this is the main ingredient; tap again to remove. The same dish on other days gets it too, and new menus remember it.</span> <b class="mp-tag" style="background:#FFD84D">⭐ '+qzEsc(tt)+'</b> <span class="num">'+tc+'</span> <span>meals</span>'+(MP.teach.last?' · <em>'+qzEsc(MP.teach.last)+'</em>':'')+'</p>':'<p class="mp-thint"><span>Write the ingredient (for example ձու), press OK, then tap the dishes on the menu.</span></p>')+'</div>'; }
    if(MP.sel){ var sb0=mpBlk(MP.sel[0],MP.sel[1],MP.sel[2]); h+='<div class="mp-selbar">👉 <b>'+qzEsc((sb0&&sb0.head.s)||'—')+'</b> <small>(<span>Week</span> <span class="num">'+MP.sel[0]+'</span> · '+sp(WDN[MP.sel[1]])+' · '+sp(MPM[MP.sel[2]][1])+')</small> — <span>tap where to move it</span> <button type="button" class="ax-btn line" data-mp-unsel="1" style="min-height:32px">Cancel</button></div>'; }
    h+='<div class="mp-tools"><button type="button" class="ax-btn line" data-mp-all="1" style="min-height:34px">'+(MP.allOpen?'▴ '+sp('Hide all shopping lists'):'▾ '+sp('Show all shopping lists'))+'</button></div>';
    if(v==='week') h+='<div class="mp-grid">'+WDN.map(function(dn,wd){ return mpDayBox(k,wd,sp(dn)); }).join('')+'</div>';
    else if(v==='wday') h+='<div class="mp-grid mp-g4">'+[1,2,3,4].map(function(i){ return mpDayBox(i,wdS,'<span>Week</span> <span class="num">'+i+'</span> · '+sp(WDN[wdS])); }).join('')+'</div>';
    else { h+='<div class="mp-all"><div class="mp-allh"><span></span>'+[1,2,3,4].map(function(i){ return '<b><span>Week</span> <span class="num">'+i+'</span></b>'; }).join('')+'</div>'+WDN.map(function(dn,wd){ return '<div class="mp-allr"><b class="mp-allw">'+sp(dn)+'</b>'+[1,2,3,4].map(function(i){ return mpDayBox(i,wd,'<span class="mp-only-m">'+sp(dn)+' · </span><span>Week</span> <span class="num">'+i+'</span>'); }).join('')+'</div>'; }).join('')+'</div>'; }
    var pend=mpPending();
    if(MP.warn) h+='<p class="mp-err" style="font-size:13px">⚠ '+sp(MP.warn)+'</p>';
    h+='<div class="mp-bar"><div class="mp-st2">'+(MP.err?'<span class="mp-err">'+sp(MP.err)+'</span>':MP.ok?'<span class="mp-ok">✓ '+sp(MP.ok)+'</span>':'')+
      '<span>'+(n?'<b class="num">'+n+'</b> <span>unsaved changes</span>':'<span>All saved</span>')+(MP.saved&&pend?' · <span class="mp-pend">📝 <span>Saved here, not in Chef Apri yet</span></span>':'')+'</span></div><span style="flex:1"></span>'+
      '<button type="button" class="ax-btn line" data-mp-go="1"'+(MP.busy?' disabled':'')+'>↻ <span>Reload</span></button>'+
      (n?'<button type="button" class="ax-btn line" data-mp-undo="1">Cancel</button>':'')+
      (MP.saved?'<button type="button" class="ax-btn line" data-mp-discard="1">↩ <span>Back to Chef Apri’s menu</span></button>':'')+
      '<button type="button" class="ax-btn" data-mp-save="1"'+(n&&!MP.busy?'':' disabled')+'>💾 '+sp('Save')+'</button>'+
      '<button type="button" class="ax-btn peach" data-mp-send="1"'+((n||pend)&&!MP.busy?'':' disabled')+'>'+(MP.busy?sp('Sending…'):'➜ '+sp('Send to Chef Apri'))+'</button></div>';
    return h+'</div>'; }
  function mpTaught(){ var M={}; mpEach(function(b){ mpTags(b).forEach(function(t){ var k=mpNorm(t); M[k]=M[k]||{t:t,n:0}; M[k].n++; }); }); Object.keys(MP.rules||{}).forEach(function(d){ (MP.rules[d]||[]).forEach(function(t){ var k=mpNorm(t); if(!M[k]) M[k]={t:t,n:0}; }); });
    return Object.keys(M).map(function(k){ return M[k]; }).sort(function(a,b){ return b.n-a.n||a.t.localeCompare(b.t); }); }
  function mpSetHl(raw){ MP.hlRaw=null; var seen={}; MP.hl=String(raw||'').split(/[,،;\n]+/).map(mpNorm).filter(function(t){ if(!t||seen[t]) return false; seen[t]=1; return true; }).slice(0,5); }
  function mpTeachSet(){ var x=document.getElementById('mpTeachT'), t=String(x&&x.value||'').split(',')[0].trim(); if(!MP.teach) return; MP.teach.t=t; MP.teach.last=''; if(t){ MP.hl=[mpNorm(t)]; MP.hlRaw=null; MP.scope='main'; } axRender(); }
  document.addEventListener('keydown',function(e){ if(e.key==='Enter'&&e.target&&e.target.id==='mpTeachT'){ e.preventDefault(); mpTeachSet(); } });
  document.addEventListener('keydown',function(e){ if(e.key==='Enter'&&e.target&&e.target.id==='mpHl'){ e.preventDefault(); mpSetHl(e.target.value); axRender(); } });
  document.addEventListener('input',function(e){ if(e.target&&e.target.id==='mpHl') MP.hlRaw=e.target.value; });
  document.addEventListener('change',function(e){ var t=e.target; if(t&&t.dataset&&t.dataset.mpDim!=null){ MP.dim=t.checked; axRender(); } });
  document.addEventListener('click',function(e){ if(!e.target.closest||!e.target.closest('#adx')) return; var b;
    if((b=e.target.closest('[data-mp-view]'))){ MP.view=b.dataset.mpView; axRender(); return; }
    if((b=e.target.closest('[data-mp-scope]'))){ MP.scope=b.dataset.mpScope; axRender(); return; }
    if((b=e.target.closest('[data-mp-cmp]'))){ MP.cmp=MP.cmp===false; axRender(); return; }
    if((b=e.target.closest('[data-mp-teach]'))){ MP.teach={t:''}; MP.sel=null; MP.ed=null; axRender(); setTimeout(function(){ var x=document.getElementById('mpTeachT'); if(x) x.focus(); },30); return; }
    if((b=e.target.closest('[data-mp-teachset]'))){ mpTeachSet(); return; }
    if((b=e.target.closest('[data-mp-teachend]'))){ MP.teach=null; axRender(); return; }
    if((b=e.target.closest('[data-mp-tagsdd]'))){ MP.tagsOpen=!MP.tagsOpen; axRender(); return; }
    if((b=e.target.closest('[data-mp-tagpick]'))){ var tp=mpNorm(b.dataset.mpTagpick), T3=mpTerms(), i3=T3.indexOf(tp); if(i3>=0) T3.splice(i3,1); else { T3.push(tp); if(T3.length>5) T3.shift(); } MP.hl=T3; MP.hlRaw=null; MP.scope='main'; axRender(); return; }
    if((b=e.target.closest('[data-mp-wd]'))){ MP.wday=+b.dataset.mpWd; axRender(); return; }
    if((b=e.target.closest('[data-mp-hlgo]'))){ mpSetHl((document.getElementById('mpHl')||{}).value); axRender(); return; }
    if((b=e.target.closest('[data-mp-hlclr]'))){ MP.hl=[]; MP.hlRaw=''; axRender(); return; }
    if((b=e.target.closest('[data-mp-hlx]'))){ var T=mpTerms(); T.splice(+b.dataset.mpHlx,1); MP.hl=T; MP.hlRaw=null; axRender(); return; }
    if((b=e.target.closest('[data-mp-items]'))){ MP.items=!MP.items; axRender(); return; }
    if((b=e.target.closest('[data-mp-addhl]'))){ var t=mpNorm(b.dataset.mpAddhl), T2=mpTerms(), i=T2.indexOf(t); if(i>=0) T2.splice(i,1); else { T2.push(t); if(T2.length>5) T2.shift(); } MP.hl=T2; MP.hlRaw=null; axRender(); return; }
  },true);
  function mpTeachTap(b){ var t=MP.teach&&MP.teach.t, n=mpNorm(b&&b.head.s); if(!t||!n) return; var on=mpTags(b).some(function(x){ return mpNorm(x)===mpNorm(t); }), cnt=0;
    mpEach(function(x){ if(mpNorm(x.head.s)!==n) return; var a=mpTags(x).filter(function(y){ return mpNorm(y)!==mpNorm(t); }); if(!on) a.push(t); mpSetTags(x,a); cnt++; }); mpLearn(b); MP.teach.last=(on?'− ':'+ ')+b.head.s+(cnt>1?' ×'+cnt:''); mpSaveQuiet(); }
  function mpPick(c){ var p=c.split('|').map(Number);
    /* teaching: a tap only tags, never moves; the typed ingredient counts even without OK */
    if(MP.teach){ var ti=document.getElementById('mpTeachT'), tv=String(ti&&ti.value||'').split(',')[0].trim(); if(tv&&tv!==MP.teach.t){ MP.teach.t=tv; MP.teach.last=''; MP.hl=[mpNorm(tv)]; MP.hlRaw=null; MP.scope='main'; }
      if(!MP.teach.t){ if(ti){ ti.focus(); ti.classList.add('need'); setTimeout(function(){ ti.classList.remove('need'); },900); } return; }
      mpTeachTap(mpBlk(p[0],p[1],p[2])); MP.ok=''; return axRender(); } if(!MP.sel){ var b=mpBlk(p[0],p[1],p[2]); if(!b||(!b.head.s&&!b.items.length)) return; MP.sel=p; MP.ok=''; return axRender(); }
    if(MP.sel[0]===p[0]&&MP.sel[1]===p[1]&&MP.sel[2]===p[2]){ MP.sel=null; return axRender(); }
    mpSwap(MP.sel,p); MP.sel=null; MP.ok=''; MP.err=''; axRender(); }
  document.addEventListener('click',function(e){ if(!e.target.closest||!e.target.closest('#adx')) return; var b;
    if((b=e.target.closest('[data-mp-go]'))){ if(mpChanges()){ var lg='en'; try{ lg=localStorage.getItem('myapri-lang')||'en'; }catch(x){} if(!confirm({hy:'Չեղարկե՞լ փոփոխությունները',ru:'Отменить изменения?',es:'¿Descartar los cambios?'}[lg]||'Discard the changes?')) return; } MP.loaded=MP.loaded&&!!MP.S; mpLoad(); return; }
    if((b=e.target.closest('[data-mp-w]'))){ MP.w=+b.dataset.mpW; axRender(); return; }
    if((b=e.target.closest('[data-mp-unsel]'))){ MP.sel=null; axRender(); return; }
    if((b=e.target.closest('[data-mp-undo]'))){ var RF=MP.ref, RR=MP.refRules; mpKeepBase(function(){ mpUse(JSON.parse(RF||MP.base),MP.v,MP.src,JSON.parse(RR||MP.rulesBase||'{}')); }); MP.ref=RF; MP.refRules=RR; MP.teach=null; MP.ok=''; axRender(); return; }
    if((b=e.target.closest('[data-mp-save]'))){ mpSaveHere(); return; }
    if((b=e.target.closest('[data-mp-send]'))){ var lg='en'; try{ lg=localStorage.getItem('myapri-lang')||'en'; }catch(x){} if(!confirm({hy:'Ուղարկե՞լ Chef Apri։ Այնտեղի մենյուն և գնումների ցուցակները կփոխվեն։',ru:'Отправить в Chef Apri? Меню и списки закупок там изменятся.',es:'¿Enviar a Chef Apri? Su menú y listas de compras cambiarán.'}[lg]||'Send to Chef Apri? Its menu and shopping lists will change.')) return; mpSave(); return; }
    if((b=e.target.closest('[data-mp-discard]'))){ var lg2='en'; try{ lg2=localStorage.getItem('myapri-lang')||'en'; }catch(x){} if(!confirm({hy:'Ջնջե՞լ այստեղ պահպանված տարբերակը և վերադառնալ Chef Apri-ի մենյուին։',ru:'Удалить сохранённую здесь версию и вернуться к меню Chef Apri?',es:'¿Borrar la versión guardada aquí y volver al menú de Chef Apri?'}[lg2]||'Delete the version saved here and go back to Chef Apri’s menu?')) return; mpDiscard(); return; }
    if((b=e.target.closest('[data-mp-ed]'))){ MP.ed=b.dataset.mpEd; MP.sel=null; axRender(); setTimeout(function(){ var x=document.getElementById('mpEdS'); if(x){ x.focus(); } },30); return; }
    if((b=e.target.closest('[data-mp-edx]'))){ MP.ed=null; axRender(); return; }
    if((b=e.target.closest('[data-mp-edok]'))){ var p=b.dataset.mpEdok.split('|').map(Number), ns=(document.getElementById('mpEdS')||{}).value||'', nm=String((document.getElementById('mpEdM')||{}).value||'').split(',').map(function(x){ return x.trim(); }).filter(Boolean).join(', '), nl=String((document.getElementById('mpEdI')||{}).value||'').split('\n').map(function(x){ return x.replace(/^[\s•\-–*]+/,'').trim(); }).filter(Boolean);
      var bk=mpBlk(p[0],p[1],p[2]); if(!bk&&(ns.trim()||nl.length||nm)) bk=mpEnsure(p[0],p[1],p[2]);
      if(bk){ ns=ns.trim(); if(ns) bk.head.s=ns; else delete bk.head.s; if(nm) bk.head.main=nm; else delete bk.head.main; mpLearn(bk); var nn=mpNorm(bk.head.s), tg=mpTags(bk); if(nn) mpEach(function(x){ if(x!==bk&&mpNorm(x.head.s)===nn) mpSetTags(x,tg); }); var old=bk.items.slice(), used=[]; bk.items=nl.map(function(n){ for(var i=0;i<old.length;i++){ if(used.indexOf(i)<0&&old[i]&&old[i].n===n){ used.push(i); return old[i]; } } return {n:n}; }); old.forEach(function(x){ if(x&&!x.n) bk.items.push(x); }); MP.open=MP.open||{}; if(!MP.allOpen) MP.open[b.dataset.mpEdok]=true; }
      MP.ed=null; MP.ok=''; axRender(); return; }
    if(e.target.closest('.mp-r.ed')) return;
    if((b=e.target.closest('[data-mp-ar]'))){ var k0=b.dataset.mpAr; MP.open=MP.open||{}; if(MP.allOpen) MP.open['x'+k0]=!MP.open['x'+k0]; else MP.open[k0]=!MP.open[k0]; axRender(); return; }
    if((b=e.target.closest('[data-mp-all]'))){ MP.allOpen=!MP.allOpen; MP.open={}; axRender(); return; }
    if((b=e.target.closest('[data-mp]'))){ if(b.getAttribute('aria-disabled')) return; mpPick(b.dataset.mp); return; } });
  document.addEventListener('dragstart',function(e){ var c=e.target.closest&&e.target.closest('[data-mp]'); if(!c) return; if(MP.teach){ e.preventDefault(); return; } MP.drag=c.dataset.mp; try{ e.dataTransfer.setData('text/plain',c.dataset.mp); e.dataTransfer.effectAllowed='move'; }catch(x){} });
  document.addEventListener('dragover',function(e){ var c=e.target.closest&&e.target.closest('[data-mp]'); if(c&&MP.drag){ e.preventDefault(); c.classList.add('over'); } });
  document.addEventListener('dragleave',function(e){ var c=e.target.closest&&e.target.closest('[data-mp]'); if(c) c.classList.remove('over'); });
  document.addEventListener('drop',function(e){ var c=e.target.closest&&e.target.closest('[data-mp]'); if(!c||!MP.drag) return; e.preventDefault(); var a=MP.drag.split('|').map(Number), p=c.dataset.mp.split('|').map(Number); MP.drag=null; MP.sel=null; mpSwap(a,p); MP.ok=''; axRender(); });
  window.addEventListener('beforeunload',function(e){ if(mpChanges()){ e.preventDefault(); e.returnValue=''; } });
  function axMenu(){ var cook=mnCook(), c0=cook[0]||axOff(1), cw=mnWeekOf(c0), w=ADX.mw||cw, lang='en'; try{ lang=localStorage.getItem('myapri-lang')||'en'; }catch(x){}
    var ws=mnMon(c0); ws.setDate(ws.getDate()+(w-cw)*7); var ck={}; cook.forEach(function(x){ ck[x.toDateString()]=1; });
    var h='<div class="ax-card"><div class="sumrow" style="align-items:center;flex-wrap:wrap;gap:10px"><h2>4-week menu</h2><span class="sync-b">🔗 <span>From Chef Apri</span> · <span class="num">'+fmtD(CHEF.synced||'')+'</span></span></div>';
    h+='<div class="mn-cook" data-notr>🍳 '+qzEsc(mnCookText(cook))+'</div>';
    h+='<div class="ax-chips">'+[1,2,3,4].map(function(k){ return '<button type="button" data-mw="'+k+'" class="'+(k===w?'on':'')+'"><span>Week</span> <span class="num">'+k+'</span>'+(k===cw?' ●':'')+'</button>'; }).join('')+'</div>';
    h+='<p class="tiny" style="margin:0;font-size:13px">The menu and ingredients come from Chef Apri (same 4-week rotation, Week 1 started on Nov 1). To change a dish here, type over it; clear the box to go back to the Chef Apri dish. ● marks the week the kitchen is cooking now.</p><div class="mn-grid">';
    h+=WDN.map(function(dn,di){ var D=mnDay(w,di), dt=new Date(ws); dt.setDate(dt.getDate()+di); var on=!!ck[dt.toDateString()]; return '<div class="mn-c'+(on?' today':'')+'"'+(on?' id="mnToday"':'')+'><div class="mn-hd"><b class="mn-dn">'+sp(dn)+'</b><small class="num">'+(dt.getMonth()+1)+'/'+dt.getDate()+'</small>'+(on?'<span class="mn-ck">🍳 '+sp('Cooking today')+'</span>':'')+'</div>'+MNM.map(function(m){ var x=D[m[0]]; return '<label class="mn-f"><small><span class="num">'+m[2]+'</span> · '+sp(m[1])+(x.ed?' <em>edited</em>':'')+'</small><input type="text" data-mn="'+w+'-'+di+'" data-mk="'+m[0]+'" value="'+qzEsc(x.ed?x.s:'')+'" placeholder="'+qzEsc(x.chef||'–')+'">'+'</label>'+(x.items.length?'<details class="mn-ingd"><summary><span>Ingredients</span> <span class="num">('+x.items.length+')</span></summary><ul>'+x.items.map(function(g){ return '<li>'+qzEsc(g)+'</li>'; }).join('')+'</ul></details>':''); }).join('')+'</div>'; }).join('');
    return h+'</div></div>'; }
  /* the shopping plan from Chef Apri: 4 weeks × Sunday / Tuesday / Thursday lists; Week 1 started on the anchor Sunday */
  var BDAYS=[['sun',0,[2,3]],['tue',2,[4,5]],['thu',4,[6,7,8]]];
  function bpSun(d){ var x=new Date(d); x.setHours(12,0,0,0); x.setDate(x.getDate()-x.getDay()); return x; }
  function bpWeekIdx(sun){ var a=new Date((CHEF.anchor||'2026-11-01')+'T12:00:00'); return ((Math.round((sun-a)/(7*864e5))%4)+4)%4; }
  function bpISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function axBuyPlan(){ var nd=axOff(0), sun0=bpSun(nd), cur=bpWeekIdx(sun0), dw=nd.getDay();
    var nx=BDAYS.filter(function(x){ return x[1]>=dw; })[0], nxSun=sun0; if(!nx){ nx=BDAYS[0]; nxSun=new Date(sun0); nxSun.setDate(nxSun.getDate()+7); }
    var defK=bpWeekIdx(nxSun), k=ADX.bpk!=null?ADX.bpk:defK, dk=ADX.bpd||nx[0], E=BDAYS.filter(function(x){ return x[0]===dk; })[0];
    var wsun=new Date(nxSun); wsun.setDate(wsun.getDate()+(((k-defK)%4)+4)%4*7); var sd=new Date(wsun); sd.setDate(sd.getDate()+E[1]); var key=bpISO(sd);
    var L=((CHEF.plan||{})['w'+(k+1)]||{})[dk]||[], CK=axLS('myapri-buyck',{}), done=CK[key]||{}, X=(axLS('myapri-buyx',{})[key]||[]);
    var N=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], md=function(d){ return (d.getMonth()+1)+'/'+d.getDate(); };
    var groups=[], di=-1, cg=null; L.forEach(function(x,i){ if(x.h){ if(/^նախաճաշ/i.test(String(x.h).trim())){ di++; } if(di<0) di=0; cg={day:di,h:x.h,s:x.s||'',items:[]}; groups.push(cg); } else if(cg) cg.items.push({n:x.n,i:i}); });
    var tot=0, got=0; groups.forEach(function(g){ g.items.forEach(function(it){ tot++; if(done[it.i]) got++; }); }); X.forEach(function(x){ tot++; if(x.b) got++; });
    var h='<div class="ax-card"><div class="sumrow" style="align-items:center;flex-wrap:wrap;gap:10px"><h2>Shopping list</h2><span class="sync-b">🔗 <span>From Chef Apri</span></span></div>';
    h+='<div class="ax-chips">'+[0,1,2,3].map(function(i){ return '<button type="button" data-bpk="'+i+'" class="'+(i===k?'on':'')+'"><span>Week</span> <span class="num">'+(i+1)+'</span>'+(i===cur?' ●':'')+'</button>'; }).join('')+'</div>';
    h+='<div class="bp-days">'+BDAYS.map(function(x){ var d=new Date(wsun); d.setDate(d.getDate()+x[1]); var isN=(x[0]===nx[0]&&bpISO(wsun)===bpISO(nxSun)); return '<button type="button" data-bpd="'+x[0]+'" class="'+(x[0]===dk?'on':'')+'"><b>'+sp(N[x[1]])+' <span class="num">'+md(d)+'</span></b><small><span>buys for</span> '+x[2].map(function(o){ var f=new Date(wsun); f.setDate(f.getDate()+o); return sp(N[f.getDay()]); }).join(', ')+'</small>'+(isN?'<em>'+(x[1]===dw&&bpISO(wsun)===bpISO(sun0)?sp('Today'):sp('Next'))+'</em>':'')+'</button>'; }).join('')+'</div>';
    h+='<div class="bp-prog"><span><b class="num">'+got+'</b> / <span class="num">'+tot+'</span> <span>bought</span></span><span class="bp-bar"><i style="width:'+(tot?Math.round(got/tot*100):0)+'%"></i></span>'+(got?'<button type="button" class="ax-btn line" data-bp-reset="'+key+'" style="min-height:34px">Uncheck all</button>':'')+'</div>';
    var days=[]; groups.forEach(function(g){ (days[g.day]=days[g.day]||[]).push(g); });
    h+='<div class="bp-cols">'+days.map(function(G,i){ var off=E[2][i]; var f=new Date(wsun); if(off!=null) f.setDate(f.getDate()+off);
      return '<div class="bp-col"><div class="bp-for">'+(off!=null?'<span>For</span> '+sp(N[f.getDay()])+' <span class="num">'+md(f)+'</span>':'')+'</div>'+G.map(function(g){ var m=MNM.filter(function(q){ return avNorm(g.h).indexOf(avNorm(({b:'Նախաճաշ',f:'Միրգ',l:'Ճաշ',s:'Սնակ',d:'Ընթրիք'})[q[0]]))===0; })[0];
        return '<div class="bp-g"><div class="bp-gh"><b>'+qzEsc(g.h)+'</b>'+(g.s?'<small>'+qzEsc(g.s)+'</small>':'')+'</div>'+g.items.map(function(it){ var on=!!done[it.i]; return '<label class="bp-it'+(on?' on':'')+'"><input type="checkbox" data-bpck="'+key+'|'+it.i+'"'+(on?' checked':'')+'><span>'+qzEsc(it.n)+'</span></label>'; }).join('')+'</div>'; }).join('')+'</div>'; }).join('')+'</div>';
    h+='<div class="bp-extra"><b>Extra items</b>'+X.map(function(x,i){ return '<label class="bp-it'+(x.b?' on':'')+'"><input type="checkbox" data-bpx="'+key+'|'+i+'"'+(x.b?' checked':'')+'><span>'+qzEsc(x.n)+'</span><button type="button" class="by-x sm" data-bpxdel="'+key+'|'+i+'" aria-label="Delete">✕</button></label>'; }).join('')+'<form id="axBpX" class="bp-add" data-key="'+key+'"><input id="bpXn" type="text" placeholder="Add an item the kitchen needs…" required><button class="ax-btn" style="min-height:40px">Add</button></form></div>';
    h+='<p class="tiny" style="margin:8px 0 0;font-size:12.5px">The list is the Chef Apri purchase plan for this week and day. Ticks are saved on this device. Live two-way sync with Chef Apri (the buyer’s ticks and the cooks’ requests) turns on when this site moves to its own server.</p></div>';
    return h; }
  function axBuy(){ var B=axLS('myapri-buys',[]), nd=new Date(), dw=nd.getDay();
    var SCH=[[0,'Sunday','Tuesday and Wednesday'],[2,'Tuesday','Thursday and Friday'],[4,'Thursday','Saturday, Sunday and Monday']], nx=SCH.filter(function(x){ return x[0]>=dw; })[0]||SCH[0];
    var h=axBuyPlan();
    var td=nd.getFullYear()+'-'+String(nd.getMonth()+1).padStart(2,'0')+'-'+String(nd.getDate()).padStart(2,'0');
    h+='<form class="ax-card" id="axBuyF"><h2>Add a purchase</h2><div class="by-form"><label class="pr-f"><span class="pr-l">Date</span><input type="date" id="byD" value="'+td+'" required></label><label class="pr-f"><span class="pr-l">Store</span><select id="byS">'+STORES.map(function(x){ return '<option>'+x+'</option>'; }).join('')+'</select></label><label class="pr-f"><span class="pr-l">Amount</span><span class="pr-iw"><span>$</span><input class="num" id="byA" type="number" min="0" step="0.01" required></span></label><label class="pr-f" style="grid-column:span 2"><span class="pr-l">Note</span><input id="byN" type="text" placeholder="Chicken, vegetables…"></label></div><button class="ax-btn" style="align-self:flex-start;min-height:44px">Add</button></form>';
    var ym=nd.getFullYear()*100+nd.getMonth()+1, mine=B.filter(function(b){ var d=new Date(b.d+'T12:00:00'); return d.getFullYear()*100+d.getMonth()+1===ym; }), tot=mine.reduce(function(a,b){ return a+b.a; },0);
    var r=HF.months.filter(function(x){ return x.y===nd.getFullYear()&&x.m===nd.getMonth()+1; })[0], bs={}; if(r&&r.buy) Object.keys(r.buy).forEach(function(k){ bs[k]=(bs[k]||0)+r.buy[k]; }); mine.forEach(function(b){ bs[b.s]=(bs[b.s]||0)+b.a; });
    var bk=Object.keys(bs).sort(function(a,b){ return bs[b]-bs[a]; }), bt=bk.reduce(function(a,k){ return a+bs[k]; },0);
    h+='<div class="ax-card"><div class="sumrow" style="align-items:center"><h2><span>This month</span></h2><b class="num" style="font:900 22px var(--display)">'+m2(Math.round(bt))+'</b></div>'+(bk.length?bk.map(function(k){ return '<div class="hbar"><span>'+qzEsc(k)+'</span><span class="t"><i style="width:'+Math.round(bs[k]/bs[bk[0]]*100)+'%"></i></span><span class="num" style="flex:0 0 auto;font:800 15px var(--body)">'+m2(Math.round(bs[k]))+'</span></div>'; }).join(''):'<p style="margin:0;color:var(--muted)">No purchases yet.</p>')+'<p class="tiny" style="margin:0;font-size:12.5px">Purchases added here also go into Food in Finances.</p></div>';
    var L=B.slice().sort(function(a,b){ return a.d<b.d?1:-1; }).slice(0,40);
    if(L.length) h+='<div class="ax-card"><h2>Recent purchases</h2><div class="pb">'+L.map(function(b){ return '<div class="pb-r by-r" style="cursor:default"><span class="pb-who"><i class="pb-av c1">🛒</i><span><b>'+qzEsc(b.s)+'</b><small><span class="num">'+fmtD(b.d)+'</span>'+(b.n?' · '+qzEsc(b.n):'')+'</small></span></span><span class="pb-t num">'+m2(b.a)+'</span><button type="button" class="by-x" data-by-del="'+b.id+'" aria-label="Delete">✕</button></div>'; }).join('')+'</div></div>';
    return h; }
  function axNoEat(L){ var MX=axLS('myapri-excl',{}), F=fdAll(), ALLR=avAll(L), rows=ALLR.filter(function(r){ return r.cur; }), old=ALLR.filter(function(r){ return !r.cur; });
    var X={}; rows.forEach(function(x){ x.items.forEach(function(v){ var k=avNorm(v); (X[k]=X[k]||{n:v,w:[]}).w.push(x.cust?x.cust.name:x.name); }); });
    var exh=exAll(L), h=(exh?'<div class="ax-card ex-c"><h2>🚫 <span>Waiting for approval</span> <span class="ax-tag w num">'+exCount(L)+'</span></h2><p class="tiny" style="margin:0;font-size:13px">Marked by customers on the website. Approved items go to the kitchen list.</p>'+exh+'</div>':'')+avConfCard(L,axOff(1),null,'Tomorrow’s menu · conflicts');
    h+='<form class="ax-card" id="axNeF"><h2>Add what a customer doesn’t eat</h2><div class="by-form"><label class="pr-f" style="grid-column:span 2"><span class="pr-l">Customer</span><input id="neC" list="neCL" placeholder="Name or phone" autocomplete="off" required><datalist id="neCL">'+L.slice().sort(function(a,b){ return String(a.name).localeCompare(String(b.name)); }).map(function(c){ return '<option value="'+qzEsc(c.name+' · '+(c.phone||''))+'">'; }).join('')+'</datalist></label><label class="pr-f" style="grid-column:span 2"><span class="pr-l">Food</span><input id="neF" list="neFL" placeholder="Broccoli, avocado…" autocomplete="off" required><datalist id="neFL">'+F.map(function(it){ return '<option value="'+qzEsc(CHEF.hy[it.v]||it.v)+'">'; }).join('')+'</datalist></label></div><button class="ax-btn" style="align-self:flex-start;min-height:44px">Add</button></form>';
    var fk=Object.keys(X).sort(function(a,b){ return X[b].w.length-X[a].w.length; });
    h+='<div class="ax-card"><h2>By food</h2>'+(fk.length?'<div class="ne-chips">'+fk.map(function(k){ return '<span class="ne-chip" title="'+qzEsc(X[k].w.join(', '))+'">'+qzEsc(X[k].n)+' <b class="num">'+X[k].w.length+'</b></span>'; }).join('')+'</div>':'<p style="margin:0;color:var(--muted)">None.</p>')+'</div>';
    var rowH=function(x,k){ var c=x.cust, own=c?(MX[c.id]||[]):[];
      return '<div class="pb-r" style="cursor:default;grid-template-columns:minmax(200px,1fr) 2fr"><span class="pb-who"><i class="pb-av c'+(k%4)+'">'+qzEsc(String(x.name||'?').charAt(0).toUpperCase())+'</i><span><b>'+qzEsc(c?c.name:x.name)+'</b>'+(x.chef?' <span class="ax-tag g">Chef Apri</span>':'')+'<small>'+(c?qzEsc(c.city||'')+' · <span class="num">'+qzEsc(c.phone||'')+'</span>':(x.cands&&x.cands.length>1?'<span class="num">'+x.cands.length+'</span> <span>customers with this name</span>':'<span>Not matched to a customer</span>'))+'</small></span></span><span class="ne-chips">'+x.items.map(function(v){ var man=own.indexOf(v)>=0; return '<span class="ne-chip">'+qzEsc(v)+(man?' <button type="button" class="by-x sm" data-ne-del="'+qzEsc(c.id)+'|'+qzEsc(v)+'" aria-label="Remove">✕</button>':'')+'</span>'; }).join('')+'</span></div>'; };
    h+='<div class="ax-card"><h2>By customer</h2><p class="tiny" style="margin:0;font-size:13px">Only current customers (ordering this week).</p>'+(rows.length?'<div class="pb">'+rows.map(rowH).join('')+'</div>':'<p style="margin:0;color:var(--muted)">None.</p>')+'</div>';
    if(old.length) h+='<details class="ax-card ne-old"><summary><b>Not current customers</b> <span class="ax-tag num">'+old.length+'</span><small>Not checked against the menu. They come back automatically when they order again.</small></summary><div class="pb" style="margin-top:10px">'+old.map(rowH).join('')+'</div></details>';
    return h; }
  function axKitchen(L){ var kt=ADX.kt||'today'; var tabs='<div class="ax-chips kt-tabs">'+[['today','Tomorrow'],['menu','Menu'],['buy','Purchases'],['noeat','Don’t eat']].map(function(t){ return '<button type="button" data-kt="'+t[0]+'" class="'+(kt===t[0]?'on':'')+'">'+t[1]+'</button>'; }).join('')+'</div>';
    if(kt==='menu') return '<h1 class="ax-h1">Kitchen</h1>'+tabs+axMenu();
    if(kt==='buy') return '<h1 class="ax-h1">Kitchen</h1>'+tabs+axBuy();
    if(kt==='noeat') return '<h1 class="ax-h1">Kitchen</h1>'+tabs+axNoEat(L);
    var MX=axLS('myapri-excl',{}), tm=axTomorrow(L), S={S:0,M:0,L:0}, X={}, ppl=0;
    tm.forEach(function(c){ var n=c.people||1; ppl+=n; if(!c.hf||c.sizeSet) S[c.size]=(S[c.size]||0)+n; else S.U=(S.U||0)+n; (c.excl||[]).concat(MX[c.id]||[]).forEach(function(v){ (X[v]=X[v]||[]).push(c.name); }); });
    var d=axOff(1), h='<h1 class="ax-h1">Kitchen · tomorrow</h1>'+tabs+'<p class="tiny" style="margin:0;font-size:14px"><span class="num">'+(d.getMonth()+1)+'/'+d.getDate()+'</span> · <span class="num">'+ppl+'</span> <span>people</span> · <span class="num">'+ppl*5+'</span> <span>meals</span></p>';
    if(S.U) h+='<p class="tiny" style="margin:0;font-size:13px"><span class="num">'+S.U+'</span> <span>customers from the payment book have no portion size yet. Sizes will come from the questionnaire.</span></p>';
    h+='<div class="ax-kpis">'+['S','M','L'].map(function(z){ return '<div class="ax-k"><span><span>Size</span> '+z+'</span><b class="num">'+S[z]+'</b><small><span class="num">'+S[z]*5+'</span> <span>meals</span></small></div>'; }).join('')+'</div>';
    var ids={}; tm.forEach(function(c){ ids[c.id]=1; }); h+='<div class="mn-cook" data-notr>🍳 '+qzEsc(mnCookText(mnCook()))+'</div>'+mnDayCard(d)+avConfCard(L,d,ids,'Leave out tomorrow');
    /* Armen 2026-12-20: by customer, and the same list as Chef Apri «Doesn't eat» + the admin «Don't eat» tab (avAll: site, admin, Chef Apri), only tomorrow's customers — follows adding/archiving customers */
    var AR=avAll(L).filter(function(r){ return r.cust&&ids[r.cust.id]&&r.items.length; }).sort(function(a,b){ return String(a.cust.name).localeCompare(String(b.cust.name)); });
    h+='<div class="ax-card"><h2>Don’t eat · tomorrow’s customers</h2><p class="tiny" style="margin:0;font-size:13px">Same list as Chef Apri «Doesn’t eat» and questionnaires.</p>'+(AR.length? '<div class="ne-by">'+AR.map(function(r){ return '<div class="ne-cu"><b>'+qzEsc(r.cust.name)+'</b><span class="ne-chips">'+r.items.map(function(v){ var it=fdFind(v); return '<span class="ne-chip">'+(it?it.e+' ':'')+sp(v)+'</span>'; }).join('')+'</span></div>'; }).join('')+'</div>' : '<p style="margin:0;color:var(--muted)">None.</p>')+'</div>';
    return h; }

  function axDeliv(L){ var tm=axTomorrow(L), G={}, D=axLS('myapri-drv',{}), DR=['Driver 1','Driver 2','Driver 3'];
    tm.forEach(function(c){ var k=c.city||'—'; (G[k]=G[k]||[]).push(c); });
    var h='<h1 class="ax-h1">Deliveries and drivers</h1><p class="tiny" style="margin:0;font-size:14px"><span>Tomorrow</span> · 3–10 pm · <span>Assign each city to a driver.</span></p>';
    h+=Object.keys(G).length? Object.keys(G).sort().map(function(city){ var g=G[city];
      return '<div class="ax-card"><div class="sumrow" style="align-items:center;flex-wrap:wrap;gap:10px"><h2>'+qzEsc(city)+' <span class="ax-tag num">'+g.length+'</span></h2><select data-ax-drv="'+qzEsc(city)+'" style="width:auto;min-height:44px"><option value="">— Choose a driver —</option>'+DR.map(function(r){ return '<option'+(D[city]===r?' selected':'')+'>'+r+'</option>'; }).join('')+'</select></div>'+
        g.map(function(c,i){ return '<div class="ax-row"><span class="who"><b><span class="num cur-no" style="margin-right:6px">'+(i+1)+'</span>'+qzEsc(c.name)+'</b><span>'+qzEsc(c.phone)+' · '+(c.people>1?'<span class="num">'+c.people+'</span> <span>bags</span>':'<span>1 bag</span>')+'</span></span><span class="ax-tag">'+c.size+'</span></div>'; }).join('')+'</div>'; }).join('')+'<button type="button" class="btn btn-green" data-ax-send="1" style="align-self:flex-start;min-height:52px">Send to drivers (Apri Work)</button>'
      : '<div class="ax-card"><p style="margin:0;color:var(--muted)">No deliveries tomorrow.</p></div>';
    return h; }

  function axPauses(){ var P=axLS('myapri-pauses',[]), now=Date.now();
    var h='<h1 class="ax-h1">Pause requests</h1><div class="ax-card"><p class="tiny" style="margin:0;font-size:13px">After deliveries start, programs can’t be cancelled (before the first delivery: full refund within 10 days). Customers can pause up to 3 times if they ask at least 24 hours ahead. Paused days are added to the end and must be used within 3 months of the start.</p>';
    h+=P.length? P.slice().reverse().map(function(p){ var f=axDate(p.from), late=(f-now)<864e5, e=new Date(+f+(p.days-1)*864e5);
      return '<div class="ax-row"><span class="who"><b>'+qzEsc(p.name)+(p.demo?' <span class="ax-tag g">Example</span>':'')+'</b><span class="num">'+fmtD(p.from)+' – '+fmtD(axIso(e))+' · '+p.days+' <span>days</span></span>'+(p.why?'<span>'+sp(p.why)+'</span>':'')+(late&&p.status==='pending'?'<span class="ax-tag r">Less than 24 hours ahead</span>':'')+'</span><span class="ax-acts">'+
        (p.status==='pending'?'<button type="button" class="ax-btn" data-ax-pz="'+p.id+'" data-v="approved">✓ Approve</button><button type="button" class="ax-btn red" data-ax-pz="'+p.id+'" data-v="declined">✕ Decline</button>':axTag(p.status==='approved'?'active':'declined').replace('Active','Approved'))+'</span></div>'; }).join('') : '<p style="margin:0;color:var(--muted)">No requests.</p>';
    return h+'</div>'; }

  function axPay(L){ var c=axPayCfg(), R=L.filter(function(x){ return x.order; }), un=R.filter(function(x){ return !x.paid&&x.status!=='declined'; });
    var h='<h1 class="ax-h1">Payments</h1><div class="ax-card"><h2>Zelle payments to check</h2><p class="tiny" style="margin:0;font-size:13px">Mark a Zelle payment as received only after you see it in the bank.</p>'+
      (un.length? un.map(function(x){ return '<div class="ax-row"><span class="who"><b>'+qzEsc(x.name)+'</b><span><span class="num">'+m2(x.total)+'</span> · <span>Zelle from</span>: <b>'+qzEsc(x.from||'—')+'</b>'+(x.ref?' · № '+qzEsc(x.ref):'')+'</span></span><button type="button" class="ax-btn peach" data-ax-paid="'+x.order.id+'">Payment received</button></div>'; }).join('') : '<p style="margin:0;color:var(--muted)">All payments are checked.</p>')+'</div>';
    h+='<div class="ax-card"><h2>Recent payments</h2><div class="ax-tbl"><table><thead><tr><th>Customer</th><th>Date</th><th>Amount</th><th>Method</th><th>Status</th></tr></thead><tbody>'+L.filter(function(x){ return x.status!=='declined'; }).sort(function(a,b){ return a.at<b.at?1:-1; }).map(function(x){ return '<tr><td><b>'+qzEsc(x.name)+'</b></td><td class="num">'+fmtD(x.at)+'</td><td class="num">'+m2(x.total)+'</td><td>'+(x.pay==='zelle'?'Zelle':sp('Card'))+'</td><td>'+(x.paid?'<span class="ax-tag">'+sp('Paid')+'</span>':'<span class="ax-tag r">'+sp('Waiting for payment')+'</span>')+'</td></tr>'; }).join('')+'</tbody></table></div></div>';
    h+='<form class="ax-card" id="axPayCfg"><h2>Payment settings</h2><p class="tiny" style="margin:0;font-size:13px">Shown to customers at checkout.</p><div class="form2"><label class="f"><span>Zelle phone</span><input id="axZp" value="'+qzEsc(c.zphone)+'" inputmode="tel"></label><label class="f"><span>Zelle recipient name</span><input id="axZn" value="'+qzEsc(c.zname)+'"></label><label class="f"><span>Card fee (%)</span><input id="axFee" type="number" step="0.1" min="0" max="10" value="'+c.fee+'"></label><label class="f" style="grid-column:1/-1;flex-direction:row;align-items:center;gap:10px"><input type="checkbox" id="axZon"'+(c.zon?' checked':'')+' style="width:22px;height:22px"><span>Show Zelle at checkout (turn on only when the Zelle number above is registered on the new Chase account)</span></label></div><button class="ax-btn" style="align-self:flex-start;min-height:46px">Save</button></form>';
    return h; }

  function axPrices(){ var h='<h1 class="ax-h1">Programs and prices</h1><form class="ax-card" id="axPrices"><p class="tiny" style="margin:0 0 6px;font-size:13px">Every price on the website comes from here. Change a number and press Save.</p><div class="pr-grid">';
    h+=PLANS.map(function(p,i){ var pair=p.pair||p.group*2, per=function(x,d){ return '<span class="num">$'+(Math.round(x/d*100)/100)+'</span> / <span>day</span>'; };
      var fld=function(k,lab,val,hint){ return '<label class="pr-f"><span class="pr-l">'+lab+'</span><span class="pr-iw"><span>$</span><input class="num" data-pr="'+i+'" data-k="'+k+'" type="number" min="0" step="1" value="'+val+'"></span><small class="pr-h">'+hint+'</small></label>'; };
      return '<div class="pr-c"><div class="pr-hd"><span class="pr-w num">'+p.w+'</span><span><b>'+sp(p.label)+'</b><small><span class="num">'+p.days+'</span> <span>days</span> · 5 <span>meals a day</span></small></span></div>'+
        fld('price',sp('1 person'),p.price,per(p.price,p.days))+
        fld('pair',sp('2 people')+' <em>'+sp('total')+'</em>',pair,'<span class="num">$'+(Math.round(pair/2*100)/100)+'</span> <span>per person</span>'+(pair<p.price*2?' · <span>saves</span> <span class="num">$'+(p.price*2-pair)+'</span>':''))+
        fld('group',sp('3 or more')+' <em>'+sp('per person')+'</em>',p.group,(p.group<p.price?'<span>saves</span> <span class="num">$'+(p.price-p.group)+'</span> <span>per person</span>':sp('no discount')))+'</div>'; }).join('');
    return h+'</div><button class="ax-btn" style="align-self:flex-start;min-height:46px;margin-top:6px">Save prices</button></form>'; }
  function axAcct(){ var A=axLS('myapri-admin',{});
    return '<h1 class="ax-h1">Admin account</h1><div class="ax-card"><dl class="ax-dl"><dt>'+sp('Name')+'</dt><dd>'+qzEsc(A.name||'')+'</dd><dt>Email</dt><dd>'+qzEsc(A.email||'')+'</dd></dl><button type="button" class="ax-btn line" data-ax-out="1" style="align-self:flex-start">Log out</button></div>'+
      '<form class="ax-card" id="axPw"><h2>Change password</h2><div class="form2"><label class="f"><span>Current password</span><input id="axP0" type="password" autocomplete="current-password"></label><label class="f"><span>New password</span><input id="axP1" type="password" autocomplete="new-password"></label></div>'+(ADX.err?'<p class="qerr">'+qzEsc(ADX.err)+'</p>':'')+'<button class="ax-btn" style="align-self:flex-start;min-height:46px">Save</button></form>'+
      '<p class="tiny" style="font-size:13px">Preview: this account is kept only in this browser. On the live site it will be on the server.</p>'; }

  /* ===== Delivery area (Armen 2026-12-09): pick ZIP codes on a map; saved in apri_kv 'myapri-zips', checked on the public order page.
     Dots sit at each ZIP's approximate centre; the number = past customers with that ZIP (Chef Apri history). ===== */
  var ZIPC={"91201":[34.171,-118.290,"Glendale"],"91202":[34.168,-118.266,"Glendale"],"91203":[34.153,-118.263,"Glendale"],"91204":[34.137,-118.261,"Glendale"],"91205":[34.137,-118.245,"Glendale"],"91206":[34.161,-118.233,"Glendale"],"91207":[34.182,-118.249,"Glendale"],"91208":[34.193,-118.232,"Glendale"],"91210":[34.145,-118.256,"Glendale"],"91214":[34.234,-118.249,"La Crescenta"],"91020":[34.211,-118.231,"Montrose"],"91011":[34.203,-118.198,"La Cañada Flintridge"],"91501":[34.200,-118.300,"Burbank"],"91502":[34.177,-118.310,"Burbank"],"91504":[34.205,-118.325,"Burbank"],"91505":[34.173,-118.345,"Burbank"],"91506":[34.170,-118.323,"Burbank"],"91601":[34.168,-118.371,"North Hollywood"],"91602":[34.150,-118.366,"North Hollywood"],"91605":[34.207,-118.400,"North Hollywood"],"91606":[34.186,-118.390,"North Hollywood"],"91607":[34.166,-118.399,"Valley Village"],"91604":[34.140,-118.393,"Studio City"],"91352":[34.228,-118.367,"Sun Valley"],"91040":[34.261,-118.316,"Sunland"],"91042":[34.252,-118.280,"Tujunga"],"91331":[34.255,-118.420,"Arleta / Pacoima"],"91342":[34.305,-118.454,"Sylmar"],"91345":[34.266,-118.459,"Mission Hills"],"91343":[34.236,-118.482,"North Hills"],"91344":[34.277,-118.500,"Granada Hills"],"91326":[34.281,-118.556,"Porter Ranch"],"91311":[34.260,-118.600,"Chatsworth"],"91324":[34.237,-118.547,"Northridge"],"91325":[34.236,-118.518,"Northridge"],"91335":[34.201,-118.540,"Reseda"],"91356":[34.160,-118.547,"Tarzana"],"91436":[34.152,-118.488,"Encino"],"91367":[34.177,-118.615,"Woodland Hills"],"91401":[34.180,-118.432,"Van Nuys"],"91402":[34.224,-118.444,"Panorama City"],"91405":[34.201,-118.446,"Van Nuys"],"91406":[34.195,-118.490,"Lake Balboa"],"91411":[34.177,-118.457,"Van Nuys"],"91403":[34.147,-118.462,"Sherman Oaks"],"91423":[34.150,-118.430,"Sherman Oaks"],"90027":[34.104,-118.292,"Los Feliz"],"90029":[34.090,-118.294,"East Hollywood"],"90039":[34.111,-118.260,"Silver Lake / Atwater"],"91104":[34.165,-118.125,"Pasadena"],"91105":[34.140,-118.165,"Pasadena"],"91106":[34.140,-118.129,"Pasadena"],"91107":[34.160,-118.090,"Pasadena"],"91001":[34.195,-118.138,"Altadena"]};
  function axZipCounts(){ var C={}; try{ (HF.cust||[]).forEach(function(c){ var z=String(c&&c.zip||'').replace(/\D/g,'').slice(0,5); if(z.length===5) C[z]=(C[z]||0)+1; }); }catch(x){} return C; }
  function axZipSel(){ if(!ADX.zsel){ var S=axLS('myapri-zips',null), C=axZipCounts(); ADX.zsel={}; if(Array.isArray(S)&&S.length) S.forEach(function(z){ ADX.zsel[z]=1; }); else Object.keys(ZIPC).forEach(function(z){ if((C[z]||0)>=2) ADX.zsel[z]=1; }); ADX.zsug=!(Array.isArray(S)&&S.length); } return ADX.zsel; }
  function axZipsX(){ var S=axZipSel(), C=axZipCounts(), n=Object.keys(S).length, by={};
    Object.keys(ZIPC).forEach(function(z){ var c=ZIPC[z][2]; (by[c]=by[c]||[]).push(z); });
    var cities=Object.keys(by).sort(function(a,b){ var ca=by[a].reduce(function(t,z){ return t+(C[z]||0); },0), cb=by[b].reduce(function(t,z){ return t+(C[z]||0); },0); return cb-ca; });
    var h='<h1 class="ax-h1">Delivery area</h1><div class="ax-card"><p class="tiny" style="margin:0 0 8px;font-size:14px">'+sp('Tap a ZIP on the map or in the list to turn delivery on or off. The number is how many past customers had that ZIP. Orders from other ZIP codes are asked to call us.')+'</p>'+
      (ADX.zsug?'<p class="tiny" style="margin:0 0 8px;font-size:14px;color:#9A4A12"><b>'+sp('Suggested:')+'</b> '+sp('every ZIP with 2 or more past customers. Check it and press Save.')+'</p>':'')+
      '<div id="zMap" role="application" aria-label="Map of delivery ZIP codes" style="height:380px;border-radius:14px;border:1px solid var(--line);background:#EEF2F1"></div>'+
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0"><b class="num" id="zCount">'+n+'</b> '+sp('ZIP codes selected')+'<span style="flex:1"></span><button type="button" class="ax-btn line" data-zall="sug">'+sp('Suggested')+'</button><button type="button" class="ax-btn line" data-zall="all">'+sp('All')+'</button><button type="button" class="ax-btn line" data-zall="none">'+sp('None')+'</button><button type="button" class="ax-btn" id="zSave">'+sp('Save')+'</button></div>'+
      '<div class="zl">'+cities.map(function(c){ return '<div class="zl-c"><b>'+qzEsc(c)+'</b><div class="zl-z">'+by[c].sort().map(function(z){ return '<button type="button" class="zl-b'+(S[z]?' on':'')+'" data-zip="'+z+'" aria-pressed="'+(!!S[z])+'"><span class="num">'+z+'</span>'+(C[z]?' <small class="num">'+C[z]+'</small>':'')+'</button>'; }).join('')+'</div></div>'; }).join('')+'</div></div>';
    return h; }
  function axZipPaint(){ var S=axZipSel(); document.querySelectorAll('[data-zip]').forEach(function(b){ var on=!!S[b.dataset.zip]; b.classList.toggle('on',on); b.setAttribute('aria-pressed',String(on)); });
    var cnt=document.getElementById('zCount'); if(cnt) cnt.textContent=Object.keys(S).length;
    (ADX.zmk||[]).forEach(function(m){ var on=!!S[m._z]; m.setStyle({color:on?'#1B6F66':'#8A9A96',fillColor:on?'#2C9A8C':'#ffffff',fillOpacity:on?.55:.35,weight:on?2:1.5}); }); }
  function axZipMap(){ var el=document.getElementById('zMap'); if(!el) return;
    function go(){ if(!window.L||!document.getElementById('zMap')) return; var C=axZipCounts(), S=axZipSel();
      var map=L.map('zMap',{scrollWheelZoom:false}).setView([34.20,-118.38],11);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:17,attribution:'© OpenStreetMap'}).addTo(map);
      ADX.zmk=Object.keys(ZIPC).map(function(z){ var p=ZIPC[z], n=C[z]||0;
        var m=L.circleMarker([p[0],p[1]],{radius:8+Math.min(14,Math.sqrt(n)*3)}).addTo(map); m._z=z;
        m.bindTooltip(z+' · '+p[2]+(n?' · '+n:''),{direction:'top'}); m.on('click',function(){ if(S[z]) delete S[z]; else S[z]=1; ADX.zdirty=1; axZipPaint(); }); return m; });
      axZipPaint(); setTimeout(function(){ map.invalidateSize(); },60); }
    if(window.L) return go();
    if(!document.getElementById('lfCss')){ var c=document.createElement('link'); c.id='lfCss'; c.rel='stylesheet'; c.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'; document.head.appendChild(c); }
    var sc=document.createElement('script'); sc.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'; sc.onload=go; document.head.appendChild(sc); }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-zip],[data-zall],#zSave'); if(!b||!document.getElementById('zMap')) return;
    var S=axZipSel();
    if(b.dataset.zip){ var z=b.dataset.zip; if(S[z]) delete S[z]; else S[z]=1; ADX.zdirty=1; axZipPaint(); return; }
    if(b.dataset.zall){ var C=axZipCounts(); Object.keys(S).forEach(function(z){ delete S[z]; }); Object.keys(ZIPC).forEach(function(z){ if(b.dataset.zall==='all'||(b.dataset.zall==='sug'&&(C[z]||0)>=2)) S[z]=1; }); ADX.zdirty=1; axZipPaint(); return; }
    if(b.id==='zSave'){ axSet('myapri-zips',Object.keys(S).sort()); ADX.zsug=false; ADX.zdirty=0; axToast('Saved'); axRender(); } });
  /* Customer calendar under the row (Armen 2026-12-20): food days, stop days, last day — from Chef Apri (same customer by name, linked name or phone); else the paid days */
  function curCe(c){ return window.apriCuEntry?apriCuEntry(c):null; }
  /* «Resume» asks from which day and how many food days (default: the last program's length) */
  function curRsForm(c){ var ce=curCe(c), n=(ce&&ce.days&&ce.days.length)||14, t1=new Date(axOff(1)), d=t1.getFullYear()+'-'+String(t1.getMonth()+1).padStart(2,'0')+'-'+String(t1.getDate()).padStart(2,'0');
    return '<div class="cur-rs" role="group" aria-label="'+qzEsc(c.name)+'"><b>▶ '+qzEsc(c.name)+' · <span>New program</span></b>'
      +(ce&&ce.end?'<small class="tiny"><span>Last program ended</span> <b class="num">'+qzEsc(ce.end)+'</b></small>':'')
      +'<label><span>From which day</span><input type="date" id="curRsD" value="'+d+'"></label><label><span>Food days</span><input type="number" id="curRsN" min="1" max="90" value="'+n+'" inputmode="numeric"></label>'
      +'<div class="cur-rs-b"><button type="button" class="ax-btn" data-cur-rsok="'+qzEsc(c.id)+'">'+sp('Resume')+'</button><button type="button" class="cur-btn" data-cur-rsx>'+sp('Cancel')+'</button></div></div>'; }
  /* customer calendar — same look as Chef Apri: one month, ‹ ›, food days green, stop days pink with a line through, days off striped yellow (2026-12-20) */
  function curCalHTML(c){ if(window.apriCuLoaded&&!apriCuLoaded()&&!window.__cuTry){ window.__cuTry=1; try{ apriCuLoad().then(function(){ window.__cuTry=0; if(apriCuLoaded()) axRender(); }); }catch(x){} }
    var ce=curCe(c), ymd=function(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    var L=localStorage.getItem('myapri-lang')||'hy', loc={hy:'hy-AM',ru:'ru-RU',es:'es-ES'}[L]||'en-US', t0=ymd(axOff(0));
    if((!ce||!Array.isArray(ce.days))&&!(c.hf&&c.hf.hist&&c.hf.hist.length&&!c.hf.fromCu&&window.apriCuLoaded&&apriCuLoaded())) return '<div class="cur-cal" role="region" aria-label="'+qzEsc(c.name)+'"><p class="tiny" style="margin:0;color:#9A3412">'+((!window.apriCuLoaded||!apriCuLoaded())?sp('Chef Apri list not loaded')+(window.__cuErr?' ('+qzEsc(window.__cuErr)+')':''):sp('Not found in Chef Apri'))+'</p></div>';
    var on={}, st={}, xl={}; if(ce&&Array.isArray(ce.days)){ ce.days.forEach(function(d){ on[d]=1; }); (ce.stop||[]).forEach(function(d){ st[d]=1; }); }
    /* Armen 2026-12-20: before Chef Apri existed, the food days come from our Excel book (paid weeks, on the customer's food weekdays) */
    var cut=(window.apriCuFirst&&apriCuFirst())||t0; if(cut>t0) cut=t0;
    if(c.hf&&c.hf.hist&&c.hf.hist.length&&!c.hf.fromCu){ var h0=c.hf.hist[0], dx=new Date(h0[0],h0[1]-1,1,12), wdx=ce&&Array.isArray(ce.wd)&&ce.wd.length?ce.wd:null;
      for(;ymd(dx)<cut;dx.setDate(dx.getDate()+1)){ var kx=ymd(dx); if(on[kx]||st[kx]) continue; if(wdx&&wdx.indexOf(dx.getDay())<0) continue; if(hfPaidOn(c.hf,dx)) xl[kx]=1; } }
    Object.keys(xl).forEach(function(k){ on[k]=1; });
    var xn=Object.keys(xl).length, keys=Object.keys(on).sort(), end=(ce&&ce.end)||keys[keys.length-1]||'', dv=keys.filter(function(k){ return k<t0; }).length, wt=keys.length-dv, sn=Object.keys(st).length;
    ADX.calM=ADX.calM||{}; ADX.calA=ADX.calA||{}; var nm=ADX.calA[c.id], all=nm===true||nm==='all', cnt=(+nm>1)?+nm:1, off=ADX.calM[c.id]||0, base=new Date(); if(t0>end&&end) base=new Date(end+'T12:00'); base=new Date(base.getFullYear(),base.getMonth()+off,1,12);
    var wd=[1,2,3,4,5,6,0].map(function(k){ return new Date(2024,0,7+k).toLocaleDateString(loc,{weekday:'short'}); });
    var grid=function(Y,M){ var d1=new Date(Y,M,1,12), pad=(d1.getDay()+6)%7, g=new Date(Y,M,1-pad,12), o='<div class="cc2-g">'+wd.map(function(w){ return '<i class="cc2-wd">'+qzEsc(w)+'</i>'; }).join('');
      for(var n=0;n<42;n++){ var k=ymd(g), out=g.getMonth()!==M; if(n>=35&&out&&g.getDate()<8) break;
        var cl=(on[k]?'on ':'')+(xl[k]?'xl ':'')+(st[k]?'stop ':'')+(!on[k]&&!st[k]&&window.apriCuOff&&apriCuOff(k)?'hol ':'')+(k===end?'end ':'')+(k===t0?'tod ':'')+(k<t0?'past ':'')+(out?'out':'');
        var lab=k+(on[k]?(k<t0?' · '+sp('Delivered'):' · '+sp('Food day')):st[k]?' · '+sp('Stop days'):cl.indexOf('hol')>=0?' · '+sp('Days off'):'');
        o+='<i class="cc2-d '+cl+'" title="'+qzEsc(lab.replace(/<[^>]+>/g,''))+'">'+(out&&(all||cnt>1)?'':g.getDate())+'</i>'; g.setDate(g.getDate()+1); }
      return o+'</div>'; };
    var mt=function(Y,M){ return qzEsc(new Date(Y,M,1,12).toLocaleDateString(loc,{month:'long',year:'numeric'})); };
    var tg='<div class="cc2-n" role="group" aria-label="'+sp('Months')+'">'+[[1,'1'],[3,'3'],[6,'6'],[12,'12'],['all',sp('All')]].map(function(o){ var pr=o[0]==='all'?all:(!all&&cnt===o[0]); return '<button type="button" class="cc2-all" data-cc-all="'+qzEsc(c.id)+'" data-n="'+o[0]+'" aria-pressed="'+pr+'">'+o[1]+'</button>'; }).join('')+'</div>';
    var h='<div class="cur-cal cc2'+(all||cnt>1?' cc2-many':'')+'" role="region" aria-label="'+qzEsc(c.name)+'">';
    if(all){ var ks=keys.concat(Object.keys(st)).sort(), a0=ks[0]||t0, a1=ks[ks.length-1]||t0; if(end>a1) a1=end; var y=+a0.slice(0,4), m=+a0.slice(5,7)-1, ms=0;
      h+='<div class="cc2-h"><b>'+sp('All months')+'</b>'+tg+'</div><div class="cc2-ms">';
      while((y*100+m)<=(+a1.slice(0,4)*100+(+a1.slice(5,7)-1))&&ms<24){ h+='<div class="cc2-m"><b class="cc2-mt">'+mt(y,m)+'</b>'+grid(y,m)+'</div>'; m++; if(m>11){ m=0; y++; } ms++; }
      h+='</div>'; }
    else if(cnt>1){ var y2=base.getFullYear(), m2=base.getMonth()-(cnt-1); while(m2<0){ m2+=12; y2--; } var lastT=mt(base.getFullYear(),base.getMonth()), firstT=mt(y2,m2);
      h+='<div class="cc2-h"><button type="button" class="cc2-b" data-cc-m="'+qzEsc(c.id)+'" data-d="-'+cnt+'" aria-label="'+sp('Previous month')+'">‹</button><b>'+firstT+' – '+lastT+'</b><button type="button" class="cc2-b" data-cc-m="'+qzEsc(c.id)+'" data-d="'+cnt+'" aria-label="'+sp('Next month')+'">›</button>'+tg+'</div><div class="cc2-ms">';
      for(var q2=0;q2<cnt;q2++){ h+='<div class="cc2-m"><b class="cc2-mt">'+mt(y2,m2)+'</b>'+grid(y2,m2)+'</div>'; m2++; if(m2>11){ m2=0; y2++; } } h+='</div>'; }
    else h+='<div class="cc2-h"><button type="button" class="cc2-b" data-cc-m="'+qzEsc(c.id)+'" data-d="-1" aria-label="'+sp('Previous month')+'">‹</button><b>'+mt(base.getFullYear(),base.getMonth())+'</b><button type="button" class="cc2-b" data-cc-m="'+qzEsc(c.id)+'" data-d="1" aria-label="'+sp('Next month')+'">›</button>'+tg+'</div>'+grid(base.getFullYear(),base.getMonth());
    h+='<div class="cc2-leg"><span><i class="cc2-sw on"></i>'+sp('Food day')+' <b class="num">'+keys.length+'</b> <small class="tiny">('+sp('Delivered')+' '+dv+' · '+sp('Upcoming')+' '+wt+')</small></span>'
      +(xn?'<span><i class="cc2-sw xl"></i>'+sp('From the Excel book')+' <b class="num">'+xn+'</b></span>':'')+'<span><i class="cc2-sw stop"></i>'+sp('Stop days')+' <b class="num">'+sn+'</b></span><span><i class="cc2-sw hol"></i>'+sp('Days off')+'</span>'
      +(end?'<span><i class="cc2-sw end"></i>'+sp('Last day')+' <b class="num">'+qzEsc(new Date(end+'T12:00').toLocaleDateString(loc,{day:'numeric',month:'short'}))+'</b></span>':'')+'</div></div>';
    return h; }
  function axRender(){ var box=document.getElementById('adx'); if(!box) return; setTimeout(function(){ [].forEach.call(document.querySelectorAll('#adx .ax-tbl'),function(t){ if(!t.hasAttribute('tabindex')){ t.setAttribute('tabindex','0'); t.setAttribute('role','region'); var h=t.closest('.ax-card'); h=h&&h.querySelector('h2,h3'); t.setAttribute('aria-label',h?h.textContent.trim():'Table'); } }); },0); axSeed(); try{ var O0=admOrders(), O1=O0.filter(function(o){ return !axIsTest(o.name); }); if(O1.length!==O0.length) admSave(O1); }catch(x){}
    if(!axIn()){ box.innerHTML=axLogin(); return; }
    var L=axCust(), N=axNavs(L), t=ADX.tab, body=t==='fin'?axFin():t==='orders'?axOrders(L):t==='cust'?axCustS(L):t==='appu'?axAppU(L):t==='kitchen'?axKitchen(L):t==='menu'?axMenuX():t==='deliv'?axDeliv(L):t==='pauses'?axPauses():t==='pay'?axPay(L):t==='prices'?axPrices():t==='rates'?axRates():t==='zips'?axZipsX():t==='acct'?axAcct():axDash(L);
    var cur=N.filter(function(n){ return n[0]===t; })[0]||N[0]||['','📊','Dashboard'];
    box.innerHTML='<div class="ax"><div class="ax-mbar"><button type="button" class="ax-burger" data-ax-menu aria-expanded="'+(ADX.menu?'true':'false')+'" aria-controls="axSideNav" aria-label="'+'Menu'+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(ADX.menu?'M6 6l12 12M18 6L6 18':'M4 7h16M4 12h16M4 17h16')+'"/></svg></button><b class="ax-mcur"><span aria-hidden="true">'+cur[1]+'</span> '+sp(cur[2])+'</b><small>Apricota Admin</small></div><nav id="axSideNav" class="ax-side'+(ADX.menu?' open':'')+'" aria-label="Admin menu"><div class="ax-ttl"><span class="ax-lg" role="img" aria-label="Apricota"><svg class="alg" aria-hidden="true" focusable="false"><use href="#apLogoH" width="100%" height="100%"/></svg></span><small>Admin</small></div>'+axLangs()+N.map(function(n){ return '<button type="button" class="ax-nav'+(t===n[0]?' on':'')+'" data-ax-tab="'+n[0]+'"><span aria-hidden="true">'+n[1]+'</span>'+sp(n[2])+(n[3]?'<span class="bd num">'+n[3]+'</span>':'')+'</button>'; }).join('')+'<a class="ax-nav" href="#home"><span aria-hidden="true">🏠</span><span>Website</span></a></nav><main class="ax-main">'+body+'</main></div>'; ADX.err=''; if(t==='zips') axZipMap(); }
  function axLangs(){ var cur='en'; try{ cur=localStorage.getItem('myapri-lang')||'en'; }catch(x){}
    return '<div class="langs ax-lang" role="group" aria-label="Language">'+[['en','EN'],['hy','ՀԱՅ'],['ru','РУС'],['es','ES']].map(function(l){ return '<button type="button" data-axlang="'+l[0]+'" lang="'+l[0]+'" aria-pressed="'+(cur===l[0])+'" class="'+(cur===l[0]?'on':'')+'">'+l[1]+'</button>'; }).join('')+'</div>'; }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-axlang]'); if(!b||!window.apSetLang) return; window.apSetLang(b.dataset.axlang);
    document.querySelectorAll('[data-axlang]').forEach(function(x){ var on=x===b; x.classList.toggle('on',on); x.setAttribute('aria-pressed',String(on)); }); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&ADX.menu&&!document.querySelector('.ax-ov')){ ADX.menu=false; axRender(); var bb=document.querySelector('[data-ax-menu]'); if(bb) bb.focus(); return; } if(e.key==='Escape'&&document.querySelector('.ax-ov')){ if(ADX.qed) ADX.qed=false; else if(ADX.inv) ADX.inv=false; else ADX.sel=null; axRender(); } });
  function axToast(t){ var el=document.createElement('div'); el.className='ax-toast'; el.textContent=t; document.body.appendChild(el); setTimeout(function(){ el.remove(); },2200); }
  function axOrd(id,fn){ var O=admOrders(); O.forEach(function(o){ if(String(o.id)===String(id)) fn(o); }); admSave(O); }


  /* drag rows of current customers to reorder (mouse and touch) */
  (function(){ var drag=null;
    document.addEventListener('pointerdown',function(e){ var hd=e.target.closest&&e.target.closest('[data-cur-drag]'); if(!hd) return; var row=hd.closest('[data-cur-row]'); if(!row) return; e.preventDefault();
      drag={row:row,list:row.parentNode,y0:e.clientY,moved:false}; row.classList.add('dragging'); try{ hd.setPointerCapture(e.pointerId); }catch(x){} },true);
    document.addEventListener('pointermove',function(e){ if(!drag) return; e.preventDefault(); drag.moved=true; var rows=[].slice.call(drag.list.querySelectorAll('[data-cur-row]'));
      for(var i=0;i<rows.length;i++){ var r=rows[i]; if(r===drag.row) continue; var bx=r.getBoundingClientRect(), mid=bx.top+bx.height/2;
        if(e.clientY<mid&&drag.row.compareDocumentPosition(r)&Node.DOCUMENT_POSITION_PRECEDING){ drag.list.insertBefore(drag.row,r); break; }
        if(e.clientY>mid&&drag.row.compareDocumentPosition(r)&Node.DOCUMENT_POSITION_FOLLOWING&&(!rows[i+1]||e.clientY<rows[i+1].getBoundingClientRect().top+rows[i+1].getBoundingClientRect().height/2||rows[i+1]===drag.row)){ drag.list.insertBefore(drag.row,r.nextSibling); break; } }
      [].slice.call(drag.list.querySelectorAll('[data-cur-row]')).forEach(function(r,i){ var n=r.querySelector('.cur-no'); if(n) n.textContent=i+1; }); },{passive:false});
    document.addEventListener('pointerup',function(){ if(!drag) return; var d=drag; drag=null; d.row.classList.remove('dragging'); if(!d.moved) return;
      var ids=[].slice.call(d.list.querySelectorAll('[data-cur-row]')).map(function(r){ return r.getAttribute('data-cur-row'); }), O=axLS('myapri-curorder',[]).filter(function(x){ return ids.indexOf(x)<0; });
      axSet('myapri-curorder',ids.concat(O)); ADX.csTouched=false; ADX.cd=''; window.__curDragEnd=Date.now(); });
    document.addEventListener('click',function(e){ if(window.__curDragEnd&&Date.now()-window.__curDragEnd<300&&e.target.closest&&e.target.closest('[data-cur-row]')){ e.stopPropagation(); e.preventDefault(); } },true);
  })();
  window.addEventListener('click',function(e){ if(!e.target.closest||!e.target.closest('#adx')||e.target.closest('[data-cu-pf],[data-cu-q]')) return; var b;
    if(e.target.closest('[data-cur-drag]')) return;
    if((b=e.target.closest('[data-ax-menu]'))){ ADX.menu=!ADX.menu; axRender(); var f=document.querySelector(ADX.menu?'#axSideNav .ax-nav.on, #axSideNav .ax-nav':'[data-ax-menu]'); if(f) f.focus(); return; }
    if((b=e.target.closest('[data-ax-tab]'))){ ADX.tab=b.dataset.axTab; ADX.sel=null; ADX.menu=false; axRender(); window.scrollTo(0,0); return; }
    if((b=e.target.closest('[data-ax-per]'))){ ADX.per=+b.dataset.axPer; axRender(); return; }
    if((b=e.target.closest('[data-ax-fy]'))){ ADX.fy=+b.dataset.axFy; axRender(); return; }
    if((b=e.target.closest('[data-sz]'))){ var pr=b.dataset.sz.split('|'), SZ=axLS('myapri-size',{}); SZ[pr[0]]=pr[1]; axSet('myapri-size',SZ); if(window.apriCuSet){ var cz=axCust().filter(function(c){ return c.id===pr[0]; })[0]; if(cz) apriCuSet(cz.name,{size:pr[1]}); } axRender(); return; }
    if((b=e.target.closest('[data-chef-copy]'))){ var txt=chefExport(); var done=function(){ axToast('Copied'); }; try{ navigator.clipboard.writeText(txt).then(done,function(){ chefShowTx(txt); }); }catch(x){ chefShowTx(txt); } return; }
    if((b=e.target.closest('[data-ppl]'))){ var PP=axPpl(), id=b.dataset.ppl, c0=axCust().filter(function(c){ return c.id===id; })[0]; PP[id]=(c0&&c0.two)?1:2; axSet('myapri-ppl',PP); if(window.apriCuSet&&c0) apriCuSet(c0.name,{ppl:PP[id]}); axToast('Saved'); axRender(); return; }
    if((b=e.target.closest('[data-cur-rm]'))){ var id3=b.dataset.curRm, c3=axCust().filter(function(c){ return c.id===id3; })[0]; if(!confirm((c3?c3.name:'')+' — '+(document.documentElement.lang==='hy'||(localStorage.getItem('myapri-lang')||'hy')==='hy'?'հեռացնե՞լ «Ստոպ արածներ» ցանկից (ծրագիրն ավարտված է)':'remove from «Stopped» (program finished)?'))) return;
      var OV3=axLS('myapri-curov',{}); OV3[id3]='gone'; axSet('myapri-curov',OV3); if(ADX.cal) delete ADX.cal[id3]; if(ADX.rs===id3) ADX.rs=null; axToast('Saved'); axRender(); return; }
    if((b=e.target.closest('[data-cur-rs]'))){ ADX.rs=ADX.rs===b.dataset.curRs?null:b.dataset.curRs; axRender(); setTimeout(function(){ var i=document.getElementById('curRsD'); if(i) i.focus(); },60); return; }
    if((b=e.target.closest('[data-cur-rsx]'))){ ADX.rs=null; axRender(); return; }
    if((b=e.target.closest('[data-cur-rsok]'))){ var id2=b.dataset.curRsok, c2=axCust().filter(function(c){ return c.id===id2; })[0], dS=(document.getElementById('curRsD')||{}).value, nS=+((document.getElementById('curRsN')||{}).value);
      if(!/^\d{4}-\d{2}-\d{2}$/.test(dS||'')||!(nS>0)){ axToast('Choose the day and the number of days'); return; }
      var OV2=axLS('myapri-curov',{}); delete OV2[id2]; if(c2&&!avIsCurAuto(c2)) OV2[id2]='on'; axSet('myapri-curov',OV2);
      var ce2=c2&&curCe(c2); if(ce2&&window.apriCuRestore) apriCuRestore(ce2.n,dS,Math.min(90,nS)); else if(window.apriCuArch&&c2) apriCuArch(c2.name,false);
      ADX.rs=null; axToast('Saved'); axRender(); return; }
    if((b=e.target.closest('[data-cc-all]'))){ e.preventDefault(); e.stopPropagation(); ADX.calA=ADX.calA||{}; var aid=b.dataset.ccAll, nv=b.dataset.n; ADX.calA[aid]=nv==='all'?'all':+nv; axRender(); setTimeout(function(){ var nb=document.querySelector('[data-cc-all="'+aid+'"][data-n="'+nv+'"]'); if(nb) nb.focus(); },0); return; }
    if((b=e.target.closest('[data-cc-m]'))){ e.preventDefault(); e.stopPropagation(); ADX.calM=ADX.calM||{}; var mid=b.dataset.ccM; ADX.calM[mid]=(ADX.calM[mid]||0)+(+b.dataset.d); axRender(); setTimeout(function(){ var nb=document.querySelector('[data-cc-m="'+mid+'"][data-d="'+b.dataset.d+'"]'); if(nb) nb.focus(); },0); return; }
    if((b=e.target.closest('[data-cur-cal]'))){ e.preventDefault(); e.stopPropagation(); ADX.cal=ADX.cal||{}; var cid=b.dataset.curCal; if(ADX.cal[cid]) delete ADX.cal[cid]; else ADX.cal[cid]=1; axRender(); setTimeout(function(){ var nb=document.querySelector('[data-cur-cal="'+cid+'"]'); if(nb) nb.focus(); },60); return; }
    if((b=e.target.closest('[data-cur-off]'))){ var OV=axLS('myapri-curov',{}); OV[b.dataset.curOff]='off'; axSet('myapri-curov',OV); if(window.apriCuArch){ var co=axCust().filter(function(c){ return c.id===b.dataset.curOff; })[0]; if(co) apriCuArch(co.name,true); } axToast('Saved'); axRender(); return; }
    if((b=e.target.closest('[data-cur-reset]'))){ var OV=axLS('myapri-curov',{}), id=b.dataset.curReset, c0=axCust().filter(function(c){ return c.id===id; })[0]; delete OV[id]; if(window.apriCuArch&&c0) apriCuArch(c0.name,false); if(c0&&!avIsCurAuto(c0)) OV[id]='on'; axSet('myapri-curov',OV); axToast('Saved'); axRender(); return; }
    if((b=e.target.closest('[data-ax-cf]'))){ ADX.cf=b.dataset.axCf; if(ADX.cf==='top'){ ADX.cs='top'; ADX.cd=''; } axRender(); return; }
    if((b=e.target.closest('[data-ax-sort]'))){ var k=b.dataset.axSort; if((ADX.cs||'last')===k) ADX.cd=ADX.cd==='rev'?'':'rev'; else { ADX.cs=k; ADX.cd=''; } axRender(); return; }
    if((b=e.target.closest('[data-bpk]'))){ ADX.bpk=+b.dataset.bpk; axRender(); return; }
    if((b=e.target.closest('[data-bpd]'))){ ADX.bpd=b.dataset.bpd; axRender(); return; }
    if((b=e.target.closest('[data-bp-reset]'))){ var CK=axLS('myapri-buyck',{}); delete CK[b.dataset.bpReset]; axSet('myapri-buyck',CK); var XX=axLS('myapri-buyx',{}); (XX[b.dataset.bpReset]||[]).forEach(function(x){ x.b=false; }); axSet('myapri-buyx',XX); axRender(); return; }
    if((b=e.target.closest('[data-bpxdel]'))){ var pr=b.dataset.bpxdel.split('|'), XX=axLS('myapri-buyx',{}); (XX[pr[0]]||[]).splice(+pr[1],1); axSet('myapri-buyx',XX); axRender(); return; }
    if((b=e.target.closest('[data-kt]'))){ ADX.kt=b.dataset.kt; axRender(); return; }
    if((b=e.target.closest('[data-mw]'))){ ADX.mw=+b.dataset.mw; axRender(); return; }
    if((b=e.target.closest('[data-by-del]'))){ var B=axLS('myapri-buys',[]).filter(function(x){ return String(x.id)!==b.dataset.byDel; }); axSet('myapri-buys',B); axRender(); return; }
    if((b=e.target.closest('[data-ne-del]'))){ var pr=b.dataset.neDel.split('|'), MX=axLS('myapri-excl',{}); MX[pr[0]]=(MX[pr[0]]||[]).filter(function(x){ return x!==pr[1]; }); if(!MX[pr[0]].length) delete MX[pr[0]]; axSet('myapri-excl',MX); axRender(); return; }
    if((b=e.target.closest('[data-exon]'))){ var eo=axLS('myapri-exon',{})||{}; eo[b.dataset.exon]=!!b.checked; axSet('myapri-exon',eo); axRender(); return; }
    if((b=e.target.closest('[data-pym]'))){ ADX.pym=+b.dataset.pym; ADX.pyy=ADX.fy||new Date().getFullYear(); axRender(); return; }
    if((b=e.target.closest('[data-fdm]'))){ var fm=+b.dataset.fdm, fy=ADX.fy||new Date().getFullYear(); if(ADX.fdm===fm&&ADX.fdy===fy){ ADX.fdm=-1; } else { ADX.fdm=fm; } ADX.fdy=fy; axRender(); return; }
    if((b=e.target.closest('[data-rc-m]'))){ ADX.rm=+b.dataset.rcM; ADX.ry=ADX.fy||new Date().getFullYear(); axRender(); return; }
    if((b=e.target.closest('[data-ax-em]'))){ ADX.em=+b.dataset.axEm; axRender(); return; }
    if((b=e.target.closest('[data-ax-cdir]'))){ ADX.cd=ADX.cd==='rev'?'':'rev'; axRender(); return; }
    if((b=e.target.closest('[data-ax-of]'))){ ADX.of=b.dataset.axOf; axRender(); return; }
    if(e.target.closest('[data-inv-open]')){ ADX.inv=true; ADX.invMsg=null; axRender(); var m1=document.querySelector('.ax-modal'); if(m1) m1.scrollTop=0; return; }
    if(e.target.closest('[data-inv-back]')){ ADX.inv=false; axRender(); return; }
    if((b=e.target.closest('[data-inv]'))){ var cs2=axCust().filter(function(c){ return c.id===ADX.sel; })[0]; if(cs2){ var I=axLS('myapri-invites',[]); I.push({n:cs2.name,ph:String(cs2.phone||'').replace(/\D/g,'').slice(-10),via:b.dataset.inv,at:new Date().toISOString()}); axSet('myapri-invites',I.slice(-500)); }
      if(b.dataset.inv==='copy'){ var tx=(document.getElementById('axInvT')||{}).value||''; try{ navigator.clipboard.writeText(tx).then(function(){ axToast('Պատճենված է'); }); }catch(x){} } return; }
    if((b=e.target.closest('[data-aq-ed]'))){ ADX.qed=true; axRender(); var m0=document.querySelector('.ax-modal'); if(m0) m0.scrollTop=0; return; }
    if(e.target.closest('[data-aq-cancel]')){ ADX.qed=false; axRender(); return; }
    if(e.target.closest('[data-aq-save]')){ var cs=axCust().filter(function(c){ return c.id===ADX.sel; })[0]; if(cs){ aqSave(cs); axToast('Saved'); } ADX.qed=false; axRender(); return; }
    if((b=e.target.closest('[data-ax-cust]'))){ var was=ADX.tab==='cust'; ADX.tab='cust'; ADX.sel=b.dataset.axCust; ADX.qed=false; ADX.inv=false; axRender(); if(!was) window.scrollTo(0,0); return; }
    if(e.target.closest('[data-ax-close]')||(e.target.hasAttribute&&e.target.hasAttribute('data-ax-ovl'))){ if(ADX.qed){ ADX.qed=false; } else if(ADX.inv){ ADX.inv=false; } else ADX.sel=null; axRender(); return; }
    if((b=e.target.closest('[data-ax-ok]'))){ ADX.okk=String(b.dataset.axOk); ADX.prop=null; axRender(); setTimeout(function(){ var i=document.getElementById('axKc'); if(i) i.focus(); },30); return; }
    if(e.target.closest('[data-ax-okx]')){ ADX.okk=null; axRender(); return; }
    if((b=e.target.closest('[data-ax-oksend]'))){ var kin=document.getElementById('axKc'), kv=kcOk(kin&&kin.value); if(!kv){ axToast('Enter the daily calories (800–5000)'); if(kin) kin.focus(); return; }
      var oc=null; axOrd(b.dataset.axOksend,function(o){ o.status='confirmed'; o.start=o.req; o.kcal=kv; oc=o; }); if(oc) kcSet(oc,kv); ADX.okk=null; axToast('Start day and calories confirmed'); axRender(); return; }
    if((b=e.target.closest('[data-ex-ok],[data-ex-no]'))){ var ok=b.hasAttribute('data-ex-ok'), cid=ok?b.dataset.exOk:b.dataset.exNo, cx=null; (axCust()||[]).forEach(function(x){ if(String(x.id)===cid) cx=x; });
      if(cx){ exDecide(cx,b.dataset.v,ok); axToast(ok?'Approved · added to the kitchen list':'Declined'); if(ok) ADX.kt=ADX.kt||'today'; axRender(); } return; }
    if((b=e.target.closest('[data-kc-save]'))){ var ki=document.getElementById('kcIn'), kv2=kcOk(ki&&ki.value), cc=null; (axCust()||[]).forEach(function(x){ if(String(x.id)===b.dataset.kcSave) cc=x; });
      if(!kv2){ axToast('Enter the daily calories (800–5000)'); if(ki) ki.focus(); return; } if(cc&&kcSet(cc,kv2)){ axToast('Calories saved'); axRender(); } else axToast('Couldn’t save. Check the phone number.'); return; }
    if((b=e.target.closest('[data-ax-prop]'))){ ADX.prop=b.dataset.axProp; axRender(); return; }
    if(e.target.closest('[data-ax-propx]')){ ADX.prop=null; axRender(); return; }
    if((b=e.target.closest('[data-ax-propsend]'))){ var v=document.getElementById('axPropD').value; if(!v) return; axOrd(b.dataset.axPropsend,function(o){ o.status='proposed'; o.start=v; }); ADX.prop=null; axToast('Proposal sent to the customer'); axRender(); return; }
    if((b=e.target.closest('[data-ax-dec]'))){ axOrd(b.dataset.axDec,function(o){ o.status='declined'; }); axRender(); return; }
    if((b=e.target.closest('[data-ax-paid]'))){ axOrd(b.dataset.axPaid,function(o){ o.paid=true; }); axToast('Payment marked as received'); axRender(); return; }
    if((b=e.target.closest('[data-ax-pz]'))){ var P=axLS('myapri-pauses',[]); P.forEach(function(p){ if(p.id===b.dataset.axPz){ p.status=b.dataset.v; if(p.status==='approved'&&window.apriCuPause) apriCuPause(p.name,p.from,+p.days||1); } }); axSet('myapri-pauses',P); axRender(); return; }
    if(e.target.closest('[data-ax-send]')){ axToast('Sent to drivers'); return; }
    if(e.target.closest('[data-ax-out]')){ axSetIn(false); axRender(); return; }
  },true);
  window.addEventListener('change',function(e){ var s=e.target; if(s&&s.dataset&&s.dataset.rced){ var B=axLS('myapri-buys',[]); B.forEach(function(x){ if(String(x.id)===s.dataset.rced) x.a=Math.round((+s.value||0)*100)/100; }); axSet('myapri-buys',B); axRender(); return; } if(s&&s.id==='axOm'){ ADX.om=s.value; axRender(); return; } if(s&&s.dataset&&s.dataset.ex){ var E=exLS(), k=s.dataset.ex; E[k]=E[k]||{}; if(s.value==='') delete E[k][s.dataset.exk]; else E[k][s.dataset.exk]=+s.value; try{ localStorage.setItem('myapri-exp',JSON.stringify(E)); }catch(x){} axDbPush(); setTimeout(function(){ var a=document.activeElement, q=a&&a.dataset&&a.dataset.ex?'[data-ex="'+a.dataset.ex+'"][data-exk="'+a.dataset.exk+'"]':null; axRender(); if(q){ var n=document.querySelector(q); if(n){ n.focus(); try{ n.select(); }catch(x){} } } },0); return; } if(s&&s.dataset&&s.dataset.exon){ var on=exOn(); on[s.dataset.exon]=s.checked; try{ localStorage.setItem('myapri-expon',JSON.stringify(on)); }catch(x){} axDbPush(); axRender(); return; } if(s&&s.dataset&&s.dataset.bpck){ var pr=s.dataset.bpck.split('|'), CK=axLS('myapri-buyck',{}); CK[pr[0]]=CK[pr[0]]||{}; if(s.checked) CK[pr[0]][pr[1]]=1; else delete CK[pr[0]][pr[1]]; axSet('myapri-buyck',CK); axRender(); return; } if(s&&s.dataset&&s.dataset.bpx){ var pr=s.dataset.bpx.split('|'), XX=axLS('myapri-buyx',{}); if(XX[pr[0]]&&XX[pr[0]][+pr[1]]) XX[pr[0]][+pr[1]].b=s.checked; axSet('myapri-buyx',XX); axRender(); return; } if(s&&s.id==='axMnCur'){ axSet('myapri-menurot',{cur:+s.value,set:new Date().toISOString()}); ADX.mw=+s.value; axRender(); return; } if(s&&s.id==='axEm'){ ADX.em=+s.value; axRender(); return; } if(s&&s.id==='axCs'){ ADX.cd=''; ADX.csTouched=true; ADX.cs=s.value; axRender(); return; } if(s&&s.id==='axCc'){ ADX.cc=s.value; axRender(); return; } if(s&&s.dataset&&s.dataset.axDrv!==undefined){ var D=axLS('myapri-drv',{}); D[s.dataset.axDrv]=s.value; axSet('myapri-drv',D); } },true);
  window.addEventListener('input',function(e){ var t=e.target; if(t&&t.id==='axInvT'){ ADX.invMsg=t.value; var enc=encodeURIComponent(t.value); document.querySelectorAll('[data-inv]').forEach(function(a){ if(a.tagName==='A') a.href=a.href.replace(/(body=|text=)[^&]*$/,'$1'+enc); }); return; } if(t&&t.dataset&&t.dataset.mn){ var M=axLS('myapri-menu',{}), k=t.dataset.mn; M[k]=M[k]||{}; M[k][t.dataset.mk]=t.value; axSet('myapri-menu',M); return; } if(e.target&&e.target.id==='axQ'){ ADX.q=e.target.value; var pos=e.target.selectionStart; axRender(); var q=document.getElementById('axQ'); if(q){ q.focus(); try{ q.setSelectionRange(pos,pos); }catch(x){} } } },true);
  window.addEventListener('submit',function(e){ var f=e.target; if(!f.closest||!f.closest('#adx')) return; e.preventDefault(); var v=function(id){ var el=document.getElementById(id); return el?el.value.trim():''; };
    if(f.id==='axCreate'){ var n=v('axN'), em=v('axE').toLowerCase(), p=document.getElementById('axP').value, p2=document.getElementById('axP2').value;
      ADX.err=!n||!em||!p?'Please fill in all fields':p.length<8?'Password must be at least 8 characters':p!==p2?'Passwords don’t match':''; if(!ADX.err){ axSet('myapri-admin',{name:n,email:em,ph:axHash(em+'|'+p)}); axSetIn(true); } axRender(); return; }
    if(f.id==='axSign'){ var A=axLS('myapri-admin',{}), em2=v('axE').toLowerCase(), p3=document.getElementById('axP').value; if(A.email===em2&&A.ph===axHash(em2+'|'+p3)){ axSetIn(true); } else ADX.err='Wrong email or password'; axRender(); return; }
    if(f.id==='axPw'){ var A2=axLS('myapri-admin',{}), o=document.getElementById('axP0').value, nw=document.getElementById('axP1').value; if(A2.ph!==axHash(A2.email+'|'+o)) ADX.err='Wrong email or password'; else if(nw.length<8) ADX.err='Password must be at least 8 characters'; else { A2.ph=axHash(A2.email+'|'+nw); axSet('myapri-admin',A2); axToast('Saved'); } axRender(); return; }
    if(f.id==='axPayCfg'){ axSet('myapri-paycfg',{zphone:v('axZp'),zname:v('axZn'),fee:Math.max(0,Math.min(10,+v('axFee')||0)),zon:!!(document.getElementById('axZon')||{}).checked}); axApplyPay(); try{ renderOrder(); }catch(x){} axToast('Saved'); axRender(); return; }
    if(f.id==='axCurAdd'){ var cv=v('curC'), LL=axCust(), hit=null; LL.forEach(function(c){ if(!hit&&(c.name+' · '+(c.phone||''))===cv) hit=c; }); if(!hit) LL.forEach(function(c){ if(!hit&&(String(c.name).toLowerCase()===cv.toLowerCase()||(c.phone&&cv.replace(/\D/g,'')&&String(c.phone).replace(/\D/g,'')===cv.replace(/\D/g,'')))) hit=c; }); if(!hit){ axToast('Customer not found'); return; } var OV=axLS('myapri-curov',{}); OV[hit.id]='on'; axSet('myapri-curov',OV); axToast('Saved'); axRender(); return; }
    if(f.id==='axBpX'){ var XX=axLS('myapri-buyx',{}), kk=f.dataset.key; XX[kk]=XX[kk]||[]; if(v('bpXn')) XX[kk].push({n:v('bpXn'),b:false}); axSet('myapri-buyx',XX); axRender(); return; }
    if(f.id==='axRcF'){ var a=Math.round((+v('rcA')||0)*100)/100, d=v('rcD'); if(!a||!d) return; ADX.rcc=v('rcC'); var B=axLS('myapri-buys',[]); B.push({id:Date.now(),d:d,s:v('rcS')||'',a:a,n:'',c:v('rcC')}); axSet('myapri-buys',B); ADX.rm=+d.slice(5,7); ADX.ry=+d.slice(0,4); ADX.fy=ADX.ry; axToast('Saved'); axRender(); var nn=document.getElementById('rcA'); if(nn) nn.focus(); return; }
    if(f.id==='axBuyF'){ var B=axLS('myapri-buys',[]); B.push({id:Date.now(),d:v('byD'),s:v('byS'),a:Math.round((+v('byA')||0)*100)/100,n:v('byN')}); axSet('myapri-buys',B); axToast('Saved'); axRender(); return; }
    if(f.id==='axNeF'){ var cv=v('neC'), fv=v('neF'); if(!cv||!fv) return; var LL=axCust(), hit=null; LL.forEach(function(c){ if(!hit&&(c.name+' · '+(c.phone||''))===cv) hit=c; }); if(!hit) LL.forEach(function(c){ if(!hit&&(String(c.name).toLowerCase()===cv.toLowerCase()||(c.phone&&cv.replace(/\D/g,'')&&String(c.phone).replace(/\D/g,'')===cv.replace(/\D/g,'')))) hit=c; }); if(!hit){ axToast('Customer not found'); return; } var MX=axLS('myapri-excl',{}); MX[hit.id]=MX[hit.id]||[]; if(MX[hit.id].indexOf(fv)<0) MX[hit.id].push(fv); axSet('myapri-excl',MX); axToast('Saved'); axRender(); return; }
    if(f.id==='axPrices'){ var P2=PLANS.map(function(p){ return {price:p.price,group:p.group,pair:p.pair||0}; }); $$('[data-pr]',f).forEach(function(i){ var x=+i.value; if(x>0) P2[+i.dataset.pr][i.dataset.k]=x; }); axSet('myapri-prices',P2); axApplyPrices(); try{ renderProgCards(); renderOrder(); stRender(); }catch(x){} axToast('Saved'); axRender(); return; }
  },true);
  window.addEventListener('hashchange',function(){ if(location.hash==='#admin') axRender(); });
  axApplyPrices(); axApplyPay(); setTimeout(function(){ try{ renderProgCards(); renderOrder(); }catch(x){} axRender(); },0);
  /* prices and Zelle details saved in /admin, for every visitor (public read-only rpc apri_site_cfg, supabase/apricota-site-cfg.sql) */
  try{ fetch('https://oddqwjvqqvoeqdrnasqc.supabase.co/rest/v1/rpc/apri_site_cfg',{method:'POST',headers:{'apikey':'sb_publishable_ZVvJKCJXM5ylUlICX-57vw__ZZqQul0','Authorization':'Bearer sb_publishable_ZVvJKCJXM5ylUlICX-57vw__ZZqQul0','Content-Type':'application/json'},body:'{}'})
    .then(function(r){ return r.ok?r.json():null; }).then(function(j){ if(!j||typeof j!=='object') return; window.APRI_CFG=j; axApplyPrices(); axApplyPay(); try{ renderProgCards(); renderOrder(); }catch(x){} }).catch(function(){}); }catch(x){}
  /* show/hide eye on every password field on the site */
  var EYE_SVG='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="eo" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle class="eo" cx="12" cy="12" r="3"/><path class="ec" d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
  function addEyes(){ $$('input[type=password]:not([data-eye])').forEach(function(inp){ if(inp.parentNode.querySelector('.pweye,.eye,[data-pw-eye]')){ inp.dataset.eye=1; return; } inp.dataset.eye=1; inp.style.paddingRight='52px'; inp.parentNode.style.position='relative'; var b=document.createElement('button'); b.type='button'; b.className='pweye'; b.setAttribute('aria-label','Show password'); b.setAttribute('aria-pressed','false'); b.innerHTML=EYE_SVG; inp.insertAdjacentElement('afterend',b); }); }
  window.addEventListener('click',function(e){ var eye=e.target.closest&&e.target.closest('.pweye'); if(!eye||eye.closest('#stPage')) return; var inp=eye.parentNode.querySelector('input'), show=inp.type==='password'; inp.type=show?'text':'password'; eye.classList.toggle('on',show); eye.setAttribute('aria-pressed',show); eye.setAttribute('aria-label',show?'Hide password':'Show password'); inp.focus(); },true);
  new MutationObserver(addEyes).observe(document.body,{childList:true,subtree:true}); addEyes();
  (function(){ var last=window.scrollY, tick=false;
    window.addEventListener('scroll',function(){ if(tick) return; tick=true; requestAnimationFrame(function(){ tick=false; var y=window.scrollY, d=y-last;
      if(y<60) document.body.classList.remove('isl-min'); else if(d>6) document.body.classList.add('isl-min'); else if(d<-6) document.body.classList.remove('isl-min');
      if(Math.abs(d)>6) last=y; }); },{passive:true});
    window.addEventListener('hashchange',function(){ document.body.classList.remove('isl-min'); last=0; }); })();
  function renderQuiz(){ if(!document.querySelector('#qPage .qq')) qzBuild(); else qzApply(); }
  function renderQuizOld(){
    var n=S.quiz, total=Q.length, c=$('#qCard');
    if(n>=total){
      $('#qStep').textContent='Done'; $('#qBar').style.width='100%';
      c.innerHTML='<div style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:14px"><svg width="86" height="86" style="color:var(--green)"><use href="#apri"/></svg><h1>Thank you!</h1><p style="margin:0;color:var(--muted);font-size:17px;max-width:460px"><span>Suggested program:</span> <b style="color:var(--ink)">'+GOALS[S.goal]+'</b><br><span>Our team will call you to confirm.</span></p><div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center"><a class="btn btn-peach" href="#order">Order this program</a><a class="btn btn-line" href="#my-apri">Open my Apricota (free)</a></div><div style="width:100%;max-width:460px">'+igInvite()+'</div><button class="btn btn-line" id="qRestart" style="min-height:44px">Start again</button></div>';
      $('#qRestart').onclick=function(){S.quiz=0;renderQuiz();}; return;
    }
    $('#qStep').textContent='Step '+(n+1)+' of '+total; $('#qBar').style.width=Math.round((n+1)/total*100)+'%';
    c.innerHTML=Q[n]()+'<div class="sumrow" style="margin-top:6px"><button class="btn btn-line" id="qBack"'+(n===0?' disabled style="opacity:.4"':'')+'>Back</button><button class="btn btn-green" id="qNext">Continue</button></div>';
    $$('[data-goal]',c).forEach(function(b){b.onclick=function(){S.goal=+b.dataset.goal;renderQuiz();};});
    $$('[data-act]',c).forEach(function(b){b.onclick=function(){S.act=+b.dataset.act;renderQuiz();};});
    $$('[data-food]',c).forEach(function(b){b.onclick=function(){S.foods[b.dataset.food]=!S.foods[b.dataset.food];renderQuiz();};});
    var qW=$('#qW',c), qH=$('#qH',c); if(qW){ var upd=function(){ var w=+qW.value, h=+qH.value; if(w&&h) $('#qBmi').textContent=(w/(h*h)*703).toFixed(1); }; qW.oninput=upd; qH.oninput=upd; upd(); }
    $('#qNext').onclick=function(){S.quiz++;renderQuiz();};
    $('#qBack').onclick=function(){ if(S.quiz>0){S.quiz--;renderQuiz();} };
  }

  /* order */
  function renderOrder(){ if(typeof renderOCal==='function'&&document.getElementById('oCal')) try{ renderOCal(); }catch(e){}
    var fA=document.activeElement, fP=fA&&fA.parentNode, fK=fP&&(fP.id==='oTypes'||fP.id==='oLen')?[fP.id,[].indexOf.call(fP.children,fA)]:null; /* agent 2026-12-31: keep keyboard focus on the chosen option after the rebuild + aria-pressed tells screen readers which one is chosen (WCAG 4.1.2 / 2.4.3) */
    var t=$('#oTypes'); t.innerHTML=''; t.setAttribute('role','group'); t.setAttribute('aria-labelledby','oProgH');
    TYPES.forEach(function(n,i){ var b=document.createElement('button'); b.type='button'; b.className='chip'+(i===S.type?' on':''); b.setAttribute('aria-pressed',i===S.type?'true':'false'); b.textContent=n; b.onclick=function(){S.type=i;renderOrder();renderTabs();}; t.appendChild(b); });
    var l=$('#oLen'); l.innerHTML=''; l.setAttribute('role','group'); l.setAttribute('aria-labelledby','oProgH');
    PLANS.forEach(function(p,i){ var b=document.createElement('button'); b.type='button'; b.className='opt'+(i===S.len?' on':''); b.setAttribute('aria-pressed',i===S.len?'true':'false'); b.innerHTML='<b>'+p.label+'</b><span>'+RES[S.type][i]+'</span><span class="num" style="font-weight:800">'+money(p.price)+'</span>'; b.onclick=function(){S.len=i;renderOrder();}; l.appendChild(b); });
    if(fK){ var fE=document.getElementById(fK[0]); fE=fE&&fE.children[fK[1]]; if(fE) try{ fE.focus({preventScroll:true}); }catch(x){ fE.focus(); } }
    var p=PLANS[S.len], n=S.people;
    $('#sumTitle').textContent=TYPES[S.type]+' · '+p.label;
    var u=unit(p,n);
    $('#sumProg').textContent=money(u)+(n>1?' × '+n:'');
    $('#sumPeopleRow').hidden=n<2; $('#sumNote').hidden=!(n>1&&unit(p,n)<p.price);
    var base=u*n, card=(typeof PM==='undefined'||PM!=='zelle'), fee=card?Math.round(base*axPayCfg().fee)/100:0, m2=function(x){ return '$'+x.toLocaleString('en-US',{minimumFractionDigits:x%1?2:0,maximumFractionDigits:2}); };
    window.APRI_BASE=base; /* Armen 2026-12-12: the card fee is added ONLY for credit cards (the server checks the card type) */
    var fr=document.getElementById('feeRow'); if(fr){ fr.hidden=!fee; document.getElementById('feeAmt').textContent='+'+m2(fee); $$('#feePct,#feePct2').forEach(function(x){ x.textContent=axPayCfg().fee; }); }
    try{ if(window.speAmount) window.speAmount(Math.round(base*100)); }catch(x){}
    /* Armen 2026-12-18 (Ա, SB 478): the credit-card total is shown next to Total and on the Pay button before paying; debit/Zelle pay the base */
    window.APRI_CREDIT=fee?m2(base+fee):''; var sc=document.getElementById('sumCredit'); if(sc){ sc.hidden=!fee; document.getElementById('creditAmt').textContent=m2(base+fee); }
    fee=0; $('#sumTotal').textContent=m2(base+fee); var pa=document.getElementById('payAmt'); if(pa) pa.textContent=m2(base+fee); var pc=document.getElementById('payCr'); if(pc){ pc.hidden=!window.APRI_CREDIT; var pcA=document.getElementById('payCrA'); if(pcA) pcA.textContent=window.APRI_CREDIT; } var za=document.getElementById('zAmt'); if(za) za.textContent=m2(base+fee);
  }
  $('#dForm').addEventListener('submit',function(e){ e.preventDefault(); $('#dOk').hidden=false; });
  $$('[data-pay]').forEach(function(b){ b.onclick=function(){ S.pay=b.dataset.pay; $$('[data-pay]').forEach(function(x){x.classList.toggle('on',x===b);}); $('#cardFields').hidden=S.pay!=='card'; }; });

  /* order start-date calendar */
  var OC=(function(){ var t=new Date(new Date().toDateString()), f=new Date(t.getFullYear(),t.getMonth(),t.getDate()+2); return {sel:f, m:f.getMonth(), y:f.getFullYear(), first:f}; })(); /* real dates: earliest start = 2 days from today (sync testers 2026-12-12) */
  var OMO=['January','February','March','April','May','June','July','August','September','October','November','December'], OWK=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function oLong(d){ return OWK[d.getDay()]+', '+OMO[d.getMonth()]+' '+d.getDate(); }
  function oSame(a,b){ return a&&b&&a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); }
  function renderOCal(){
    var days=(PLANS[S.len]||PLANS[0]).days, end=new Date(OC.sel.getTime()+(days-1)*864e5);
    $('#oStartTxt').innerHTML='<span>'+OWK[OC.sel.getDay()]+'</span>, <span>'+OMO[OC.sel.getMonth()]+'</span> '+OC.sel.getDate();
    $('#oStart').value=oLong(OC.sel);
    var f=new Date(OC.y,OC.m,1), n=new Date(OC.y,OC.m+1,0).getDate(), c='';
    ['Mo','Tu','We','Th','Fr','Sa','Su'].forEach(function(w){ c+='<span class="cw">'+w+'</span>'; });
    for(var i=0;i<(f.getDay()+6)%7;i++) c+='<span></span>';
    for(var d=1;d<=n;d++){ var dt=new Date(OC.y,OC.m,d), dis=dt<OC.first, inR=dt>=OC.sel&&dt<=end;
      c+='<button type="button" class="od'+(dis?' dis':'')+(inR?' rng':'')+(oSame(dt,OC.sel)?' st':'')+(oSame(dt,end)?' en':'')+'" data-od="'+d+'"'+(dis?' disabled':'')+'><span class="num">'+d+'</span></button>'; }
    var canPrev=new Date(OC.y,OC.m,1)>new Date(OC.first.getFullYear(),OC.first.getMonth(),1), canNext=(OC.y*12+OC.m)<(OC.first.getFullYear()*12+OC.first.getMonth()+3);
    $('#oCal').innerHTML='<div class="sumrow" style="align-items:center"><button type="button" class="calnav" id="ocPrev" aria-label="Previous month"'+(canPrev?'':' disabled')+'>‹</button><b style="color:var(--ink)"><span>'+OMO[OC.m]+'</span> '+OC.y+'</b><button type="button" class="calnav" id="ocNext" aria-label="Next month"'+(canNext?'':' disabled')+'>›</button></div>'+
      '<div class="cal">'+c+'</div>'+
      '<div class="legend2"><span><i class="lg" style="background:var(--green-btn)"></i>First day</span><span><i class="lg" style="background:var(--mint)"></i>Your program</span></div>'+
      '<p class="tiny" style="margin:0"><span>Your program:</span> <b class="num">'+days+'</b> <span>days</span> · <span>ends</span> <span>'+OWK[end.getDay()]+'</span>, <span>'+OMO[end.getMonth()]+'</span> '+end.getDate()+'</p>'+
      '<p class="tiny" style="margin:0">The earliest start is 2 days from today: we cook the day before delivery.</p>';
    $('#ocPrev').onclick=function(){ OC.m--; if(OC.m<0){OC.m=11;OC.y--;} renderOCal(); };
    $('#ocNext').onclick=function(){ OC.m++; if(OC.m>11){OC.m=0;OC.y++;} renderOCal(); };
    $$('#oCal [data-od]').forEach(function(b){ b.onclick=function(){ OC.sel=new Date(OC.y,OC.m,+b.dataset.od); renderOCal(); toast('Start date: '+oLong(OC.sel)); }; });
  }
  $('#oStartBtn').onclick=function(){ var c=$('#oCal'); c.hidden=!c.hidden; this.setAttribute('aria-expanded',!c.hidden); };
  renderOCal();

  /* questionnaire check on the order page */
  function renderOQ(){
    var box=document.getElementById('oQ'); if(!box||typeof A==='undefined') return;
    if(QZ.sent){ box.innerHTML='<h2>Questionnaire</h2><div class="note-mint"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg><span>Questionnaire saved. Choose your program and pay to start.</span></div><a href="#quiz" style="font-weight:800;text-decoration:none">Edit my answers</a>'; return; }
    var q=A.qv&&A.qv[A.qv.length-1];
    if(q&&q.ini==='A.P.'&&q.date==='Oct 12, 2026 18:40') q=null; /* built-in sample, not this customer's answers */
    if(!q){ box.innerHTML='<h2>Questionnaire</h2><p style="margin:0;color:var(--muted)">Tell us about you so we can set your calories and portions.</p><a class="btn btn-green" href="#quiz">Fill in the questionnaire</a>'; return; }
    box.innerHTML='<h2>Questionnaire</h2>'+
      '<div class="sumrow" style="align-items:center"><span class="badge b-act"><span>Version</span> '+q.n+'</span><span class="tsub">'+q.date+' · <span>signed</span> <b>'+q.ini+'</b></span></div>'+
      '<p style="margin:0;color:var(--ink);font-weight:700">Is your questionnaire still up to date?</p>'+
      '<p class="tiny" style="margin:0">Weight, health or routine changes help us cook the right portions for you.</p>'+
      (A.qOk?'<div class="note-mint"><span>Thank you. Your answers are confirmed for this order.</span></div>':
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-green" id="oQYes" style="flex:1 1 160px">Yes, it’s up to date</button><button type="button" class="btn btn-line" id="oQUpd" style="flex:1 1 160px">Update my answers</button></div>'+
        '<p id="oQErr" class="tiny" style="color:#C2410C;font-weight:800;margin:0" hidden>Please confirm or update your questionnaire before placing the order.</p>');
    if(document.getElementById('oQYes')) document.getElementById('oQYes').onclick=function(){ A.qOk=true; renderOQ(); };
    if(document.getElementById('oQUpd')) document.getElementById('oQUpd').onclick=function(){ A.qFromOrder=true; A.focus='quest'; A.qView=null; A.qEdit=true; A.qDraft=JSON.parse(JSON.stringify(q.d)); QFIELDS.forEach(function(f){ if(A.qDraft[f[0]]===undefined) A.qDraft[f[0]]= f[2]==='multi'?[]:''; }); location.hash='my-apri'; setTimeout(function(){ renderApp(); var t=document.getElementById('aTabs'); if(t) t.scrollIntoView({block:'start'}); },60); };
  }
  window.addEventListener('hashchange',function(){ if(location.hash==='#order') renderOQ(); });
  renderOQ();

  function rcEsc(t){ return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function showReceipt(o){
    var old=document.getElementById('rcpt'); if(old) old.remove();
    var zl=o.pay==='zelle', d=new Date(o.id), ds=(d.getMonth()+1)+'/'+d.getDate()+'/'+d.getFullYear()+' · '+d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
    var ov=document.createElement('div'); ov.className='rc-ov'; ov.id='rcpt'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','rcH');
    ov.innerHTML='<div class="rc-wrap"><div class="rc-slot"></div><div class="rc-clip"><div class="rc-paper">'+
      '<div class="rc-stamp" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M9 21l7 7 15-16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div>'+
      
      '<div class="rc-top"><h2 class="rc-h" id="rcH">'+(zl?'<span>Order received!</span>':'<span>Payment successful!</span>')+'</h2>'+
      '<p class="rc-sub">'+(zl?'<span>We will check your Zelle payment, then confirm your start day.</span>':'<span>Our team will call you to confirm your start day.</span>')+'</p>'+
      '<span class="rc-no num">'+rcEsc(o.no)+'</span></div>'+
      '<hr class="rc-sep">'+
      '<div class="rc-row"><span>Program</span><b>'+rcEsc(o.prog)+'</b></div>'+
      '<div class="rc-row"><span>Meals</span><b><span>5 meals a day</span></b></div>'+
      (o.req?'<div class="rc-row"><span>Requested start</span><b class="num">'+rcEsc(fmtD(o.req))+'</b></div>':'')+
      '<div class="rc-row"><span>Delivery</span><b>Daily, 3–10 pm</b></div>'+
      '<div class="rc-row"><span>Payment</span><b>'+(zl?'Zelle':'<span>Card</span>')+'</b></div>'+
      '<div class="rc-row"><span>Status</span><b>'+(zl?'<span class="rc-st wait"><span>Checking payment</span></span>':'<span class="rc-st ok"><span>Paid</span></span>')+'</b></div>'+
      '<div class="rc-row"><span>Date</span><b class="num">'+rcEsc(ds)+'</b></div>'+
      '<hr class="rc-sep">'+
      '<div class="rc-tot"><span>Total</span><b class="num">'+rcEsc(o.total)+'</b></div>'+
      '<svg class="rc-wave" viewBox="0 0 640 70" preserveAspectRatio="none" aria-hidden="true"><use href="#apwaveG"/></svg>'+
      '<p class="rc-foot"><span>Thank you for choosing Apricota</span> · apricota.am</p>'+
      '</div></div>'+
      '<div class="rc-act"><a class="btn btn-peach" href="#my-apri" id="rcGo"><span>Open my Apricota →</span></a><div style="display:flex;gap:10px"><button type="button" class="btn btn-line" id="rcDl" style="background:#fff;flex:1"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true" style="margin-right:6px"><path d="M12 3v12M7 10l5 5 5-5M4 19h16"/></svg><span>Download receipt</span></button><button type="button" class="btn btn-line" id="rcClose" style="background:#fff;flex:0 0 34%"><span>Close</span></button></div></div></div>';
    document.body.appendChild(ov); document.body.style.overflow='hidden';
    function close(){ ov.remove(); document.body.style.overflow=''; document.removeEventListener('keydown',esc); }
    function esc(e){ if(e.key==='Escape') close(); }
    document.addEventListener('keydown',esc);
    ov.addEventListener('click',function(e){ if(e.target===ov) close(); });
    document.getElementById('rcClose').onclick=close; document.getElementById('rcGo').onclick=close;
    document.getElementById('rcDl').onclick=function(){ var t=document.title; document.title='Apricota receipt '+o.no; document.body.classList.add('rc-printing'); setTimeout(function(){ window.print(); document.body.classList.remove('rc-printing'); document.title=t; },30); };
    setTimeout(function(){ var b=document.getElementById('rcClose'); if(b) b.focus({preventScroll:true}); },1300);
  }
  function payDone(m){ var zl=m==='zelle'; $('#okH').textContent= zl?'Thank you! Order received.':'Thank you! Payment received.'; $('#okText').innerHTML=(zl?'<span>We will check your Zelle payment, then confirm your start day.</span>':'<span>Paid. Our team will confirm your start day soon.</span>')+(QZ.startd?' <span>Requested:</span> <b class="num">'+fmtD(QZ.startd)+'</b>':'');
    var O=admOrders(), ST=payDone.stored; payDone.stored=null; O.push(ST?ST:mkOrder(zl,Date.now())); admSave(O); admPaint(); try{ showReceipt(O[O.length-1]); }catch(x){} $('#okBox').hidden=false; var pb=$('#placeBtn'); pb.innerHTML= zl?'<span>Order sent ✓</span>':'<span>Paid ✓</span>'; pb.disabled=true; $('#payErr').hidden=true; setTimeout(function(){ $('#okBox').scrollIntoView({behavior:'smooth',block:'center'}); },50); }
  /* apartment / unit is its own field (Armen 2026-12-13); orders keep one address line for the kitchen and drivers */
  function aptJoin(st,ap){ st=String(st||'').trim(); ap=String(ap||'').trim(); if(!ap) return st; if(/^\d/.test(ap)) ap='Apt '+ap; return st&&st.toLowerCase().indexOf(ap.toLowerCase())<0?st+', '+ap:(st||ap); }
  function mkOrder(zl,_id){ var p=PLANS[S.len]||PLANS[0]; return {id:_id,for:(window.APRI_FOR||null),no:'APR-'+String(_id).slice(-6),name:((QZ.first||'')+' '+(QZ.last||'')).trim()||'Customer',prog:TYPES[S.type]+' · '+p.label+(S.people>1?' × '+S.people:''),days:p.days,total:$('#sumTotal').textContent,req:QZ.startd||'',status:'pending',start:'',city:$('#oCity').value.trim()||QZ.city||'',phone:$('#oPhone').value.trim()||QZ.phone||'',street:aptJoin($('#oAddr').value.trim()||QZ.street||'',$('#oApt').value.trim()||($('#oAddr').value.trim()?'':QZ.apt)||''),apt:$('#oApt').value.trim()||QZ.apt||'',zip:$('#oZip').value.trim()||QZ.zip||'',code:$('#oCode').value.trim(),note:$('#oNote').value.trim(),at:axIso(new Date()),pay:zl?'zelle':'card',paid:false,from:zl?$('#zFrom').value.trim():'',ref:zl?$('#zRef').value.trim():'',len:S.len,type:S.type,typeName:TYPES[S.type],people:S.people,sms:!!(QZ.smsok||(typeof MB!=='undefined'&&MB&&MB.sms&&MB.sms.on)),lang:String(document.documentElement.lang||'en').slice(0,2)}; }
  var mkOrder0=mkOrder; mkOrder=function(zl,_id){ var o=mkOrder0(zl,_id), W=withList(); if(W&&W.length) o.with=W; return o; };
  function payGate(){ if(!QZ.sent&&!A.qOk&&A.qv&&A.qv.length){ var e=document.getElementById('oQErr'); if(e) e.hidden=false; document.getElementById('oQ').scrollIntoView({behavior:'smooth',block:'center'}); return false; } return true; }
  var PM='card';
  function payLabel(){ var pb=$('#placeBtn'); if(pb.disabled) return; pb.innerHTML='<span>'+(PM==='zelle'?'I sent the Zelle payment':'Pay')+'</span>&nbsp;·&nbsp;<span class="num" id="payAmt">'+$('#sumTotal').textContent+'</span>'+(PM!=='zelle'&&window.APRI_CREDIT?'<small id="payCr" style="flex-basis:100%;font-size:13px;font-weight:700"><span>'+T0('credit card')+'</span> <span class="num" id="payCrA">'+window.APRI_CREDIT+'</span></small>':''); var z=$('#zAmt'); if(z) z.textContent=$('#sumTotal').textContent; }
  function setPM(m){ PM=m; $$('[data-pm]').forEach(function(b){ var on=b.dataset.pm===m; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); });
    var c=m==='card'; if(c&&/^#(order|checkout|pay)/.test(location.hash||'')) speInit(); /* Stripe loads only on the order page, not on every app start (Armen 2026-12-15: the app was slow to open) */ $$('#cardFields, #feeNote, #cardNote').forEach(function(el){ el.hidden=!c; }); $('#payErr').hidden=true; $('#pmZelle').hidden=c; try{ renderOrder(); }catch(x){} payLabel(); }
  $$('[data-pm]').forEach(function(b){ b.onclick=function(){ setPM(b.dataset.pm); }; });
  function speMaybe(){ if(PM==='card'&&/^#(order|checkout|pay)/.test(location.hash||'')) speInit(); } window.addEventListener('hashchange',speMaybe); setTimeout(speMaybe,0);
  $('#zFrom').addEventListener('input',function(){ $('#zErr').hidden=true; });
  ['oAddr','oCity','oZip','oPhone'].forEach(function(id){ $('#'+id).addEventListener('input',function(){ $('#oDelErr').hidden=true; $('#oZipErr').hidden=true; }); });
  function apZips(){ var z=axLS('myapri-zips',null)||(window.APRI_CFG&&window.APRI_CFG.zips); return Array.isArray(z)?z.map(String):[]; }
  $('#placeBtn').onclick=function(){ if(!payGate()) return;
    var dMiss=['oAddr','oCity','oZip','oPhone'].filter(function(id){ return !$('#'+id).value.trim(); });
    if(dMiss.length){ $('#oDelErr').hidden=false; $('#'+dMiss[0]).scrollIntoView({behavior:'smooth',block:'center'}); $('#'+dMiss[0]).focus({preventScroll:true}); return; }
    if(!withOk()) return;
    var zArea=apZips(), zIn=$('#oZip').value.replace(/\D/g,'').slice(0,5);
    if(zArea.length&&zArea.indexOf(zIn)<0){ $('#oZipErr').hidden=false; $('#oZip').scrollIntoView({behavior:'smooth',block:'center'}); $('#oZip').focus({preventScroll:true}); return; }
    if(PM==='zelle'){ if(!$('#zFrom').value.trim()){ $('#zErr').hidden=false; $('#pmZelle').scrollIntoView({behavior:'smooth',block:'center'}); $('#zFrom').focus(); return; } payDone('zelle'); return; }
    stripeGo(); };
  /* Card · Apple Pay · Google Pay through Stripe Checkout (Armen 2026-12-12): the price is re-computed on the server
     (Supabase Edge Function apri-pay); card numbers never touch apricota.am. */
  var PAYTEST=(function(){ try{ if(/[?&]paytest=1/.test(location.search)) sessionStorage.setItem('apri-paytest','1'); if(/[?&]paytest=0/.test(location.search)) sessionStorage.removeItem('apri-paytest'); return sessionStorage.getItem('apri-paytest')==='1'; }catch(x){ return false; } })();
  var PAYFN='https://oddqwjvqqvoeqdrnasqc.supabase.co/functions/v1/apri-pay', SPK=PAYTEST?'pk_test_51UltUmRwgBqeYdYCaAR6yCFF4jeL8sV6PByWlE0gfiURaNVNhsqFlHGmvfHqILDYgeKGkVveWytZEdd2YlsvBGbK00DKAa06Uj':'pk_live_51UlzNKRqYK01HuFUOlbyEpGW2Z92GD5uT7RrsKci7ihoaPiPfH2hWHJD821cvd06TivklWcAtN48CwYdeRZqw7rd00ro3wBH05', SPE={};
  /* Sandbox test (Armen 2026-12-12): apricota.am/?paytest=1#order uses Stripe test keys and test cards; the order is marked demo and never reaches the real orders. ?paytest=0 turns it off. */
  if(PAYTEST){ var tb=document.createElement('div'); tb.setAttribute('role','status'); tb.style.cssText='position:fixed;left:0;right:0;top:0;z-index:99999;background:#B42318;color:#fff;font:700 14px system-ui;text-align:center;padding:6px'; tb.textContent='TEST MODE · Stripe Sandbox · no real money'; document.addEventListener('DOMContentLoaded',function(){ document.body.appendChild(tb); }); if(document.body) document.body.appendChild(tb); }
  /* Stripe Payment Element (card, Apple Pay, Google Pay) mounted in #stripeBox. Card numbers go only to Stripe. */
  function speInit(){ if(SPE.ready||SPE.loading||!SPK||SPK.indexOf('pk_')) return; SPE.loading=true;
    var sc=document.createElement('script'); sc.src='https://js.stripe.com/v3/'; sc.async=true;
    sc.onload=function(){ try{ SPE.stripe=Stripe(SPK); var amt=Math.max(5000,Math.round((window.APRI_BASE||350)*100));
      SPE.el=SPE.stripe.elements({mode:'payment',amount:amt,currency:'usd',paymentMethodCreation:'manual',locale:({hy:'en',ru:'ru',es:'es'})[(function(){ try{ return localStorage.getItem('myapri-lang')||'en'; }catch(x){ return 'en'; } })()]||'en',appearance:{theme:'stripe',variables:{colorPrimary:'#1D5545',borderRadius:'12px',fontSizeBase:'16px'}}});
      SPE.pe=SPE.el.create('payment',{layout:'tabs',wallets:{applePay:'auto',googlePay:'auto',link:'never'}}); SPE.pe.mount('#stripeBox'); SPE.ready=true; }catch(x){ SPE.loading=false; } };
    sc.onerror=function(){ SPE.loading=false; }; document.head.appendChild(sc); }
  window.speAmount=function(c){ try{ if(SPE.el&&c>=5000) SPE.el.update({amount:c}); }catch(x){} };
  function payFail(msg){ var pb=$('#placeBtn'); pb.disabled=false; payLabel(); var e=$('#payErr'); e.textContent=msg||T0('Card payment is not available right now. Please try again or pay by Zelle.'); e.hidden=false; e.scrollIntoView({behavior:'smooth',block:'center'}); }
  function payOk(o,j){ var fmt=function(c){ return '$'+(c/100).toLocaleString('en-US',{minimumFractionDigits:c%100?2:0}); }; o.total=fmt(j.cents); if(j.feeCents) o.fee=fmt(j.feeCents); o.paid=true; o.stripe=j.pi||j.sid||''; try{ sessionStorage.removeItem('apri-paying'); }catch(x){} payDone.stored=o; $('#sumTotal').textContent=o.total; payDone('card'); }
  function stripeGo(){ if(!SPE.ready){ speInit(); return payFail(T0('Card payment is loading. Please try again in a few seconds.')); }
    var pb=$('#placeBtn'), o=mkOrder(false,Date.now()); o.no='APR-'+String(o.id).slice(-6); o.email=QZ.email||''; if(PAYTEST){ o.demo=true; o.no='TEST-'+String(o.id).slice(-6); }
    pb.disabled=true; pb.innerHTML='<span>'+T0('Processing payment…')+'</span>'; $('#payErr').hidden=true;
    /* Armen 2026-12-20: save the order BEFORE the card step (status: payment not finished), so the team sees every customer who reached Pay even if the card fails; the paid order later has the same id */
    try{ if(!o.demo&&window.apriToDb){ var po=JSON.parse(JSON.stringify(o)); po.payState='started'; po.pm='card'; window.apriToDb(po); } }catch(x){}
    SPE.el.submit().then(function(r){ if(r.error) throw {m:r.error.message};
      return SPE.stripe.createConfirmationToken({elements:SPE.el,params:{return_url:location.origin+'/?pi_return=1#order'}}); }).then(function(r){ if(r.error) throw {m:r.error.message};
      try{ var oo=JSON.parse(JSON.stringify(o)); delete oo.email; sessionStorage.setItem('apri-paying',JSON.stringify(oo)); }catch(x){}
      return fetch(PAYFN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'pay',order:o,ctoken:r.confirmationToken.id,test:PAYTEST})}).then(function(x){ return x.json(); }); }).then(function(j){
      if(!j||j.error) throw {m:(j&&j.error)||''}; delete o.email;
      if(j.status==='succeeded') return payOk(o,j);
      if(j.status==='requires_action'&&j.clientSecret) return SPE.stripe.handleNextAction({clientSecret:j.clientSecret}).then(function(r){ if(r.error) throw {m:r.error.message};
        return fetch(PAYFN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'check',sid:j.pi,test:PAYTEST})}).then(function(x){ return x.json(); }).then(function(c){ if(c&&c.paid){ c.pi=j.pi; return payOk(o,c); } throw {m:''}; }); });
      throw {m:''}; }).catch(function(e){ payFail(e&&e.m?e.m:''); }); }
  (function(){ var q=new URLSearchParams(location.search), sid=q.get('paid')||q.get('payment_intent'), cx=q.get('paycancel'); if(!sid&&!cx) return;
    function clean(){ try{ history.replaceState(null,'',location.pathname+'#order'); }catch(x){} }
    if(cx){ clean(); setTimeout(function(){ var e=$('#payErr'); if(e){ e.textContent=T0('Payment was cancelled. Nothing was charged.'); e.hidden=false; } },400); return; }
    fetch(PAYFN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'check',sid:sid,test:PAYTEST})}).then(function(r){ return r.json(); }).then(function(j){
      var st=null; try{ st=JSON.parse(sessionStorage.getItem('apri-paying')||'null'); }catch(x){}
      clean(); if(j&&j.paid&&st&&String(st.id)===String(j.id)){ j.pi=sid; setTimeout(function(){ payOk(st,j); },300); }
      else if(!(j&&j.paid)){ var e=$('#payErr'); if(e){ e.textContent=T0('We could not confirm the payment yet. If you were charged, we will contact you.'); e.hidden=false; } } }).catch(function(){}); })();
  window.addEventListener('click',function(e){ if(!e.target.closest) return;
    var w=e.target.closest('[data-wallet]'); if(w){ if(!payGate()) return; var old=document.getElementById('wSheet'); if(old) old.remove(); var d=document.createElement('div'); d.className='sheet-bg'; d.id='wSheet';
      d.innerHTML='<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sumrow" style="align-items:center"><strong style="font-size:20px;color:var(--ink)">'+w.dataset.wallet+'</strong><button type="button" class="lnk" id="wX" style="padding:0;text-decoration:none">Cancel</button></div><div class="sumrow" style="padding:12px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><span>my Apricota</span><b class="num">'+$('#sumTotal').textContent+'</b></div><p class="tiny" style="margin:0;font-size:13px">In the live site, this window opens with your saved card and Face ID or fingerprint.</p><button type="button" id="wOk" class="btn" style="width:100%;min-height:54px;background:#000;color:#fff;border-radius:14px">Confirm</button></div>';
      document.body.appendChild(d); return; }
    var sh=document.getElementById('wSheet'); if(sh){ if(e.target===sh||e.target.closest('#wX')){ sh.remove(); return; } if(e.target.closest('#wOk')){ sh.remove(); payDone('card'); } }
  },true);

  /* account */
  function renderAccount(){
    var w=S.weights, now=w[w.length-1], start=w[0], lost=start-now, goalLoss=20;
    $('#wNow').textContent=now.toFixed(1);
    $('#wDelta').textContent=(lost>=0?'−':'+')+Math.abs(lost).toFixed(1)+' lbs';
    var pct=Math.max(0,Math.min(100,Math.round(lost/goalLoss*100)));
    $('#goalPct').textContent=pct+'%'; $('#goalBar').style.width=pct+'%'; $('#goalTxt').textContent=lost.toFixed(1)+' of '+goalLoss+' lbs lost';
    $('#bmiTxt').textContent=(now/(66*66)*703).toFixed(1);
    var min=158,max=182, pts=w.map(function(v,i){ return [Math.round(i/Math.max(1,w.length-1)*300)+10, Math.round(8+(max-v)/(max-min)*92)]; });
    var gy=Math.round(8+(max-160)/(max-min)*92);
    $('#wChart').innerHTML='<line x1="10" x2="310" y1="'+gy+'" y2="'+gy+'" stroke="#FFC4A8" stroke-width="2" stroke-dasharray="6 6"/><polyline fill="none" stroke="#2E9E91" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" points="'+pts.map(function(p){return p.join(',');}).join(' ')+'"/><circle cx="'+pts[pts.length-1][0]+'" cy="'+pts[pts.length-1][1]+'" r="6" fill="#2E9E91"/>';
    var g=$('#glasses'); g.innerHTML='';
    for(var i=1;i<=8;i++){ (function(n){ var b=document.createElement('button'); b.className='glass'+(n<=S.water?' on':''); b.setAttribute('aria-label','Glass '+n); b.innerHTML='<svg width="22" height="26" viewBox="0 0 22 26" aria-hidden="true"><path d="M2 2h18l-2 22H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 10h14l-1.4 13H5.4z" fill="currentColor" opacity="'+(n<=S.water?1:0)+'"/></svg>'; b.onclick=function(){ S.water = n===S.water? n-1 : n; renderAccount(); }; g.appendChild(b); })(i); }
    $('#waterTxt').textContent=S.water+' / 8 glasses'; $('#waterBar').style.width=Math.round(S.water/8*100)+'%';
    var M=[['Breakfast','9:00 am',420],['Fruit snack','12:00 pm',150],['Lunch','1:30 pm',520],['Snack','3:00 pm',180],['Dinner','6:00 pm',430]], mb=$('#mealBtns'); mb.innerHTML='';
    M.forEach(function(m,i){ var d=S.eaten[i], b=document.createElement('button'); b.className='mb'+(d?' on':''); b.innerHTML='<span style="font-size:13px;color:var(--muted)">'+m[1]+'</span><b>'+m[0]+'</b><span>'+m[2]+' kcal</span><span style="font-size:13px;font-weight:800;color:'+(d?'var(--green-btn)':'var(--muted)')+'">'+(d?'Eaten ✓':'Tap when eaten')+'</span>'; b.onclick=function(){S.eaten[i]=!S.eaten[i];renderAccount();}; mb.appendChild(b); });
  }
  $('#wForm').addEventListener('submit',function(e){ e.preventDefault(); var v=parseFloat($('#wIn').value); if(v>80&&v<450){ S.weights.push(v); if(S.weights.length>16) S.weights.shift(); $('#wIn').value=''; renderAccount(); } });
  $('#pauseBtn').onclick=function(){ this.textContent='Tomorrow paused ✓'; };

  /* admin */
  var K=[['Breakfast',62],['Fruit snack',62],['Lunch',60],['Snack',58],['Dinner',61]];
  $('#kitchen').innerHTML=K.map(function(k){return '<div class="hbar"><span>'+k[0]+'</span><span class="t"><i style="width:'+Math.round(k[1]/62*100)+'%"></i></span><span class="num">'+k[1]+'</span></div>';}).join('');
  var R=[['Customer A','Lose weight · 4w','Pasadena','12','−9.4 lbs','Active'],['Customer B','Eat healthy · 2w','Glendale','2','−4.1 lbs','Ends soon'],['Customer C','Lose weight · 2w','Los Angeles','9','−3.0 lbs','Active'],['Customer D','Lose weight · 4w','Glendale','21','−2.2 lbs','Active'],['Customer E','Eat healthy · 1w','Pasadena','—','−1.6 lbs','Paused'],['Customer F','Lose weight · 2w','Los Angeles','1','−6.8 lbs','Ends soon']];
  var BC={'Active':'b-act','Ends soon':'b-end','Paused':'b-pause'};
  function renderRows(q){ q=(q||'').toLowerCase(); $('#cRows').innerHTML=R.filter(function(r){return r.join(' ').toLowerCase().indexOf(q)>=0;}).map(function(r){return '<tr><td style="font-weight:800">'+r[0]+'</td><td>'+r[1]+'</td><td>'+r[2]+'</td><td class="num">'+r[3]+'</td><td class="num" style="color:var(--green-btn);font-weight:800">'+r[4]+'</td><td><span class="badge '+BC[r[5]]+'">'+r[5]+'</span></td></tr>';}).join('') || '<tr><td colspan="6" style="color:var(--muted)">No customers match.</td></tr>'; }
  $('#cSearch').oninput=function(){ renderRows(this.value); };

  /* driver */
  var ST=[['450 S Brand Blvd, Apt 12','Customer A','1 bag','1234'],['221 N Central Ave','Customer B','1 bag','none'],['1100 E Broadway, Unit 5','Customer C','2 bags','5678'],['340 W Lexington Dr','Customer D','1 bag','none'],['815 N Glendale Ave','Customer E','1 bag','2468']];
  function renderDriver(){
    var box=$('#stops'); box.innerHTML='';
    ST.forEach(function(s,i){ var d=S.done[i], el=document.createElement('div'); el.className='stop'+(d?' done':'');
      el.innerHTML='<div style="display:flex;gap:10px;align-items:flex-start"><span class="nb">'+(i+1)+'</span><div><div style="font-weight:800">'+s[0]+'</div><div style="font-size:13px;color:var(--muted)">'+s[1]+' · '+s[2]+' · entry code '+s[3]+'</div></div></div>'+
        (d?'<button class="undo" style="margin-top:8px;background:none;border:0;padding:4px 0;font:800 13px var(--body);color:var(--green-btn);cursor:pointer">Delivered ✓ · undo</button>':
        '<div style="display:flex;gap:8px;margin-top:10px"><button class="ibtn" aria-label="Call customer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A6B62" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg></button><button class="ibtn" aria-label="Navigate"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#1A6B62" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg></button><button class="btn btn-peach mark" style="flex:1;border-radius:12px;min-height:46px">Mark delivered</button></div>');
      var t=el.querySelector('.undo,.mark'); t.onclick=function(){S.done[i]=!S.done[i];renderDriver();}; box.appendChild(el); });
    var c=S.done.filter(Boolean).length; $('#dCount').textContent=c+' of '+ST.length+' delivered'; $('#dBar').style.width=Math.round(c/ST.length*100)+'%';
  }

  /* my Apricota app (profile layout) */
  var A={tab:'today',water:5,steps:6200,sleep:7,eaten:[true,true,false,false,false,false],w:[180,179.4,178.8,178.1,177.6,176.9,176.2,175.8,175.1,174.6,173.9,173.2,172.4,172.8,171.3,170.6],draft:170.4};
  var BODY=[{k:'Neck',v:15.5,d:-0.3,cx:373,cy:228,hw:22,side:'L'},{k:'Chest',v:40.0,d:-0.8,cx:374,cy:288,hw:58,side:'R'},{k:'Upper arm',v:13.0,d:-0.3,cx:486,cy:251,hw:0,side:'R'},{k:'Waist',v:37.5,d:-1.5,cx:373,cy:362,hw:50,side:'L'},{k:'Hips',v:40.0,d:-1.0,cx:371,cy:406,hw:56,side:'R'},{k:'Thigh',v:23.0,d:-0.6,cx:345,cy:490,hw:26,side:'L'},{k:'Calf',v:15.0,d:-0.2,cx:343,cy:618,hw:20,side:'R'}];
  var ICONS={"Neck": "<svg viewBox=\"0 8 200 150\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><defs><linearGradient id=\"gmneck\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\".16\" stop-color=\"#fff\"/><stop offset=\".84\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient><mask id=\"mneck\"><rect x=\"0.0\" y=\"8.0\" width=\"200.0\" height=\"150.0\" fill=\"url(#gmneck)\"/></mask></defs><g fill=\"#fff\" mask=\"url(#mneck)\"><circle cx=\"100\" cy=\"42\" r=\"22\"/><rect x=\"90\" y=\"58\" width=\"20\" height=\"22\" rx=\"6\"/><path d=\"M64 82 Q100 72 136 82 Q152 86 152 104 L147 160 Q140 188 146 214 Q150 230 152 244 Q100 258 48 244 Q50 230 54 214 Q60 188 53 160 L48 104 Q48 86 64 82Z\"/><path d=\"M50 90 Q34 94 32 116 L26 192 Q25 206 33 207 Q40 207 41 195 L49 130Z\"/><path d=\"M150 90 Q166 94 168 116 L174 192 Q175 206 167 207 Q160 207 159 195 L151 130Z\"/><path d=\"M50 238 L99 240 L95 320 Q93 360 92 386 Q82 394 72 386 Q69 352 66 322 Q57 284 50 238Z\"/><path d=\"M150 238 L101 240 L105 320 Q107 360 108 386 Q118 394 128 386 Q131 352 134 322 Q143 284 150 238Z\"/></g><ellipse cx=\"100\" cy=\"70\" rx=\"13\" ry=\"4.5\" fill=\"#FF8466\" fill-opacity=\".14\"/><path d=\"M87 70 A13 4.5 0 0 0 113 70\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M87 70 A13 4.5 0 0 1 113 70\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"2 4\" opacity=\".8\"/><circle cx=\"113\" cy=\"70\" r=\"3.2\" fill=\"#1F8075\"/></svg>", "Chest": "<svg viewBox=\"0 40 200 150\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><defs><linearGradient id=\"gmchest\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\".16\" stop-color=\"#fff\"/><stop offset=\".84\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient><mask id=\"mchest\"><rect x=\"0.0\" y=\"40.0\" width=\"200.0\" height=\"150.0\" fill=\"url(#gmchest)\"/></mask></defs><g fill=\"#fff\" mask=\"url(#mchest)\"><circle cx=\"100\" cy=\"42\" r=\"22\"/><rect x=\"90\" y=\"58\" width=\"20\" height=\"22\" rx=\"6\"/><path d=\"M64 82 Q100 72 136 82 Q152 86 152 104 L147 160 Q140 188 146 214 Q150 230 152 244 Q100 258 48 244 Q50 230 54 214 Q60 188 53 160 L48 104 Q48 86 64 82Z\"/><path d=\"M50 90 Q34 94 32 116 L26 192 Q25 206 33 207 Q40 207 41 195 L49 130Z\"/><path d=\"M150 90 Q166 94 168 116 L174 192 Q175 206 167 207 Q160 207 159 195 L151 130Z\"/><path d=\"M50 238 L99 240 L95 320 Q93 360 92 386 Q82 394 72 386 Q69 352 66 322 Q57 284 50 238Z\"/><path d=\"M150 238 L101 240 L105 320 Q107 360 108 386 Q118 394 128 386 Q131 352 134 322 Q143 284 150 238Z\"/></g><ellipse cx=\"100\" cy=\"112\" rx=\"51\" ry=\"9\" fill=\"#FF8466\" fill-opacity=\".14\"/><path d=\"M49 112 A51 9 0 0 0 151 112\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M49 112 A51 9 0 0 1 151 112\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"2 4\" opacity=\".8\"/><circle cx=\"151\" cy=\"112\" r=\"3.2\" fill=\"#1F8075\"/></svg>", "Upper arm": "<svg viewBox=\"0 60 200 150\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><defs><linearGradient id=\"gmupperarm\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\".16\" stop-color=\"#fff\"/><stop offset=\".84\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient><mask id=\"mupperarm\"><rect x=\"0.0\" y=\"60.0\" width=\"200.0\" height=\"150.0\" fill=\"url(#gmupperarm)\"/></mask></defs><g fill=\"#fff\" mask=\"url(#mupperarm)\"><circle cx=\"100\" cy=\"42\" r=\"22\"/><rect x=\"90\" y=\"58\" width=\"20\" height=\"22\" rx=\"6\"/><path d=\"M64 82 Q100 72 136 82 Q152 86 152 104 L147 160 Q140 188 146 214 Q150 230 152 244 Q100 258 48 244 Q50 230 54 214 Q60 188 53 160 L48 104 Q48 86 64 82Z\"/><path d=\"M50 90 Q34 94 32 116 L26 192 Q25 206 33 207 Q40 207 41 195 L49 130Z\"/><path d=\"M150 90 Q166 94 168 116 L174 192 Q175 206 167 207 Q160 207 159 195 L151 130Z\"/><path d=\"M50 238 L99 240 L95 320 Q93 360 92 386 Q82 394 72 386 Q69 352 66 322 Q57 284 50 238Z\"/><path d=\"M150 238 L101 240 L105 320 Q107 360 108 386 Q118 394 128 386 Q131 352 134 322 Q143 284 150 238Z\"/></g><ellipse cx=\"40\" cy=\"142\" rx=\"11\" ry=\"4\" fill=\"#FF8466\" fill-opacity=\".14\"/><path d=\"M29 142 A11 4 0 0 0 51 142\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M29 142 A11 4 0 0 1 51 142\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"2 4\" opacity=\".8\"/><circle cx=\"51\" cy=\"142\" r=\"3.2\" fill=\"#1F8075\"/></svg>", "Waist": "<svg viewBox=\"0 118 200 150\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><defs><linearGradient id=\"gmwaist\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\".16\" stop-color=\"#fff\"/><stop offset=\".84\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient><mask id=\"mwaist\"><rect x=\"0.0\" y=\"118.0\" width=\"200.0\" height=\"150.0\" fill=\"url(#gmwaist)\"/></mask></defs><g fill=\"#fff\" mask=\"url(#mwaist)\"><circle cx=\"100\" cy=\"42\" r=\"22\"/><rect x=\"90\" y=\"58\" width=\"20\" height=\"22\" rx=\"6\"/><path d=\"M64 82 Q100 72 136 82 Q152 86 152 104 L147 160 Q140 188 146 214 Q150 230 152 244 Q100 258 48 244 Q50 230 54 214 Q60 188 53 160 L48 104 Q48 86 64 82Z\"/><path d=\"M50 90 Q34 94 32 116 L26 192 Q25 206 33 207 Q40 207 41 195 L49 130Z\"/><path d=\"M150 90 Q166 94 168 116 L174 192 Q175 206 167 207 Q160 207 159 195 L151 130Z\"/><path d=\"M50 238 L99 240 L95 320 Q93 360 92 386 Q82 394 72 386 Q69 352 66 322 Q57 284 50 238Z\"/><path d=\"M150 238 L101 240 L105 320 Q107 360 108 386 Q118 394 128 386 Q131 352 134 322 Q143 284 150 238Z\"/></g><ellipse cx=\"100\" cy=\"190\" rx=\"45\" ry=\"8\" fill=\"#FF8466\" fill-opacity=\".14\"/><path d=\"M55 190 A45 8 0 0 0 145 190\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M55 190 A45 8 0 0 1 145 190\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"2 4\" opacity=\".8\"/><circle cx=\"145\" cy=\"190\" r=\"3.2\" fill=\"#1F8075\"/></svg>", "Hips": "<svg viewBox=\"0 158 200 150\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><defs><linearGradient id=\"gmhips\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\".16\" stop-color=\"#fff\"/><stop offset=\".84\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient><mask id=\"mhips\"><rect x=\"0.0\" y=\"158.0\" width=\"200.0\" height=\"150.0\" fill=\"url(#gmhips)\"/></mask></defs><g fill=\"#fff\" mask=\"url(#mhips)\"><circle cx=\"100\" cy=\"42\" r=\"22\"/><rect x=\"90\" y=\"58\" width=\"20\" height=\"22\" rx=\"6\"/><path d=\"M64 82 Q100 72 136 82 Q152 86 152 104 L147 160 Q140 188 146 214 Q150 230 152 244 Q100 258 48 244 Q50 230 54 214 Q60 188 53 160 L48 104 Q48 86 64 82Z\"/><path d=\"M50 90 Q34 94 32 116 L26 192 Q25 206 33 207 Q40 207 41 195 L49 130Z\"/><path d=\"M150 90 Q166 94 168 116 L174 192 Q175 206 167 207 Q160 207 159 195 L151 130Z\"/><path d=\"M50 238 L99 240 L95 320 Q93 360 92 386 Q82 394 72 386 Q69 352 66 322 Q57 284 50 238Z\"/><path d=\"M150 238 L101 240 L105 320 Q107 360 108 386 Q118 394 128 386 Q131 352 134 322 Q143 284 150 238Z\"/></g><ellipse cx=\"100\" cy=\"232\" rx=\"51\" ry=\"9\" fill=\"#FF8466\" fill-opacity=\".14\"/><path d=\"M49 232 A51 9 0 0 0 151 232\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M49 232 A51 9 0 0 1 151 232\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"2 4\" opacity=\".8\"/><circle cx=\"151\" cy=\"232\" r=\"3.2\" fill=\"#1F8075\"/></svg>", "Thigh": "<svg viewBox=\"0 200 200 150\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><defs><linearGradient id=\"gmthigh\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\".16\" stop-color=\"#fff\"/><stop offset=\".84\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient><mask id=\"mthigh\"><rect x=\"0.0\" y=\"200.0\" width=\"200.0\" height=\"150.0\" fill=\"url(#gmthigh)\"/></mask></defs><g fill=\"#fff\" mask=\"url(#mthigh)\"><circle cx=\"100\" cy=\"42\" r=\"22\"/><rect x=\"90\" y=\"58\" width=\"20\" height=\"22\" rx=\"6\"/><path d=\"M64 82 Q100 72 136 82 Q152 86 152 104 L147 160 Q140 188 146 214 Q150 230 152 244 Q100 258 48 244 Q50 230 54 214 Q60 188 53 160 L48 104 Q48 86 64 82Z\"/><path d=\"M50 90 Q34 94 32 116 L26 192 Q25 206 33 207 Q40 207 41 195 L49 130Z\"/><path d=\"M150 90 Q166 94 168 116 L174 192 Q175 206 167 207 Q160 207 159 195 L151 130Z\"/><path d=\"M50 238 L99 240 L95 320 Q93 360 92 386 Q82 394 72 386 Q69 352 66 322 Q57 284 50 238Z\"/><path d=\"M150 238 L101 240 L105 320 Q107 360 108 386 Q118 394 128 386 Q131 352 134 322 Q143 284 150 238Z\"/></g><ellipse cx=\"77\" cy=\"270\" rx=\"24\" ry=\"5.5\" fill=\"#FF8466\" fill-opacity=\".14\"/><path d=\"M53 270 A24 5.5 0 0 0 101 270\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M53 270 A24 5.5 0 0 1 101 270\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"2 4\" opacity=\".8\"/><circle cx=\"101\" cy=\"270\" r=\"3.2\" fill=\"#1F8075\"/></svg>", "Calf": "<svg viewBox=\"0 252 200 150\" aria-hidden=\"true\" preserveAspectRatio=\"xMidYMid meet\"><defs><linearGradient id=\"gmcalf\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\"0\"/><stop offset=\".16\" stop-color=\"#fff\"/><stop offset=\".84\" stop-color=\"#fff\"/><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\"/></linearGradient><mask id=\"mcalf\"><rect x=\"0.0\" y=\"252.0\" width=\"200.0\" height=\"150.0\" fill=\"url(#gmcalf)\"/></mask></defs><g fill=\"#fff\" mask=\"url(#mcalf)\"><circle cx=\"100\" cy=\"42\" r=\"22\"/><rect x=\"90\" y=\"58\" width=\"20\" height=\"22\" rx=\"6\"/><path d=\"M64 82 Q100 72 136 82 Q152 86 152 104 L147 160 Q140 188 146 214 Q150 230 152 244 Q100 258 48 244 Q50 230 54 214 Q60 188 53 160 L48 104 Q48 86 64 82Z\"/><path d=\"M50 90 Q34 94 32 116 L26 192 Q25 206 33 207 Q40 207 41 195 L49 130Z\"/><path d=\"M150 90 Q166 94 168 116 L174 192 Q175 206 167 207 Q160 207 159 195 L151 130Z\"/><path d=\"M50 238 L99 240 L95 320 Q93 360 92 386 Q82 394 72 386 Q69 352 66 322 Q57 284 50 238Z\"/><path d=\"M150 238 L101 240 L105 320 Q107 360 108 386 Q118 394 128 386 Q131 352 134 322 Q143 284 150 238Z\"/></g><ellipse cx=\"80\" cy=\"345\" rx=\"15\" ry=\"4\" fill=\"#FF8466\" fill-opacity=\".14\"/><path d=\"M65 345 A15 4 0 0 0 95 345\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"3.2\" stroke-linecap=\"round\"/><path d=\"M65 345 A15 4 0 0 1 95 345\" fill=\"none\" stroke=\"#FF8466\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-dasharray=\"2 4\" opacity=\".8\"/><circle cx=\"95\" cy=\"345\" r=\"3.2\" fill=\"#1F8075\"/></svg>"};
  var HINTS={'Neck':'Just below the Adam\u2019s apple','Chest':'Widest part, under the armpits','Upper arm':'Middle, between shoulder and elbow','Waist':'At the belly button','Hips':'Widest part of the buttocks','Thigh':'Middle of the thigh','Calf':'Widest part of the calf'};
  var VIT='/img/body-measure.webp';
  /* real body photo crop for one measurement (same crops and rings as the Progress card) — used by the measurement sheet (Armen 2026-12-14: «the drawings are the old version») */
  var MPI={m:{Neck:[512,262,58],Chest:[512,445,165],'Upper arm':[302,532,0],Waist:[512,612,140],Hips:[512,835,180],Thigh:[612,1008,68],Calf:[388,1225,48]},
           f:{Neck:[510,258,44],Chest:[507,430,135],'Upper arm':[304,470,0],Waist:[507,590,108],Hips:[505,745,172],Thigh:[586,940,78],Calf:[398,1185,52]}};
  var MCROP={Neck:300,Chest:440,'Upper arm':230,Waist:400,Hips:460,Thigh:300,Calf:230};
  function measPhoto(k,sex,TW,TH){ var r=(MPI[sex]||MPI.m)[k]; if(!r) return ''; var W=MCROP[k]||300, H=W*TH/TW, sc=TW/W, bx=-(r[0]-W/2)*sc, by=-(r[1]-H/2)*sc, rx=(r[2]||20)*sc, ry=r[2]?Math.max(3.5,r[2]*0.17*sc):42*sc;
    return '<span class="bm-th mf-ph" aria-hidden="true" style="width:'+TW+'px;height:'+TH+'px;background-image:url(/body-'+sex+'.webp);background-size:'+(1024*sc).toFixed(1)+'px '+(1536*sc).toFixed(1)+'px;background-position:'+bx.toFixed(1)+'px '+by.toFixed(1)+'px"><svg viewBox="0 0 '+TW+' '+TH+'"><ellipse cx="'+TW/2+'" cy="'+TH/2+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'" fill="none" stroke="#fff" stroke-width="4" opacity=".75"/><ellipse cx="'+TW/2+'" cy="'+TH/2+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'" fill="none" stroke="#1F8075" stroke-width="2.5" stroke-dasharray="4 3"/></svg></span>'; }
  A.cal=[{d:'Fri',kcal:1690},{d:'Sat',kcal:1720},{d:'Sun',kcal:2150},{d:'Mon',kcal:1680},{d:'Tue',kcal:1700},{d:'Wed',kcal:1650},{d:'Thu',kcal:1700}]; A.extra=0;

  var MINDQ=[["Before your last snack, how hungry were you?", ["Very hungry", "A little", "Not really", "I didn’t notice"], "Noticing is the first step. Next time, rate your hunger from 1 to 10 before you eat."], ["What makes it hardest to stick to your plan?", ["Stress", "Evenings", "Parties and guests", "Being tired"], "Make one plan for that moment: “When this happens, I will…”. A plan made in advance is easier to follow."], ["How do you feel about your body today?", ["Good", "Okay", "Not great", "I’d rather not say"], "Your worth isn’t a number on the scale. Name one thing your body did for you today."], ["Did you eat anything today because of a feeling?", ["No", "Yes, stress", "Yes, boredom", "Yes, celebrating"], "That’s human. Next time, pause for 10 minutes and ask yourself what you really need."], ["How well did you sleep last night?", ["Very well", "Okay", "Badly", "I barely slept"], "Good sleep makes cravings weaker. Try to go to bed at the same time every night."], ["What win are you proud of this week?", ["More water", "Better food choices", "More movement", "I kept going"], "Celebrate it. Small wins add up to big change."], ["Who supports you on this journey?", ["Family", "Friends", "The Apricota team", "No one yet"], "Support makes it easier. You can always message our team or dietitian."]];
  var MINDA=[["Why does my weight go up and down?", "Your weight changes every day because of water, salt, food in your stomach and your hormones. A jump of 1–2 lbs overnight is usually water, not fat. Look at your 7-day average, not one morning."], ["What is emotional eating?", "Eating to calm stress, boredom or sadness, not because you are hungry. It is very common. Notice the feeling, wait 10 minutes, and choose something else that helps: a walk, a call, a shower or a cup of tea."], ["How sleep affects hunger", "When you sleep less than 7 hours, your body makes more of the hunger hormone and less of the fullness hormone. That is why you crave sweets after a short night."], ["What to do on a plateau", "Weight often stops for 1–3 weeks, even when you do everything right. Your body is adjusting. Keep your plan, check your water and sleep, and talk to our dietitian if it lasts longer."], ["Why protein keeps you full", "Protein digests slowly and keeps you full longer. Having some at every meal makes it easier to avoid snacking between meals."], ["Small steps beat big plans", "Changing everything at once rarely lasts. Pick one small habit, do it every day for two weeks, then add the next one."]];
  var TIPS_EN=["Eat slowly. Put your fork down between bites. It takes about 20 minutes to feel full.", "Before you eat, rate your hunger from 1 to 10. Start eating at 3–4 and stop at 6–7.", "Drink a glass of water before each meal.", "Make a plan: “If I get hungry at 4 pm, I’ll eat my snack, not cookies.”", "Weigh yourself at the same time every morning, before breakfast.", "One heavy meal doesn’t ruin your progress. Just go back to the plan at the next meal.", "Sleep matters. Less than 7 hours makes you hungrier the next day.", "Eat at the table, not in front of a screen.", "Ask yourself why you want to eat: hunger, boredom, stress or habit?", "Keep sweets out of sight and fruit where you can see it.", "Celebrate wins the scale can’t show: clothes fit better, more energy.", "At a party, fill half your plate with vegetables first.", "Stressed? Take a 5-minute walk before you reach for food.", "Progress isn’t a straight line. Look at your weekly trend, not one day.", "Protein at every meal keeps you full longer.", "Write down one thing you did well today.", "Cravings pass. Wait 10 minutes and drink water. Most fade on their own.", "Use a smaller plate. The same portion looks bigger.", "Don’t skip meals. Getting too hungry leads to overeating later.", "Tell a friend about your goal. Support makes it easier.", "Move a little every hour: stand up, stretch, walk.", "Drinks count too. Juice, soda and sweet coffee add up fast.", "Be kind to yourself. Talk to yourself the way you’d talk to a friend.", "Hungry in the evening? Check if you ate enough during the day.", "Look at your first photo and see how far you’ve come.", "Small steps every day beat a perfect plan you can’t keep.", "Salty dinner? The scale may be higher tomorrow. It’s water, not fat.", "Choose your treat on purpose, enjoy it slowly, and move on.", "Think about how you want to feel, not only what you want to weigh.", "You’ve built new habits. Keep the 3 that helped you most."];
  A.hl={wake:'07:00',sleep:'23:00',rem:{meals:true,water:true,meds:true,workout:true},wdays:[0,2,4],wtime:'18:30',lvl:0,tip:4,sos:false,sex:'f',ht:66,women:true,preg:false,cyc:{last:'2026-10-14',len:28,per:5},lmp:'2026-09-01'};
  A.meds=[{name:'Omega-3',mg:1000,form:'cap',q:1,n:1,food:'with',stock:54,photo:null},{name:'Magnesium',mg:250,form:'tab',q:1,n:2,food:'after',stock:9,photo:null}];
  A.taken={'0-0':1}; A.bed='23:00'; A.wakeT='07:00';
  try{ var _h=JSON.parse(localStorage.getItem('myapri-health')||'null'); if(_h) for(var _k in _h) A.hl[_k]=_h[_k]; var _m=JSON.parse(localStorage.getItem('myapri-meds')||'null'); if(_m&&_m.length!=null) A.meds=_m; }catch(e){}
  function saveHL(){ try{ localStorage.setItem('myapri-health',JSON.stringify(A.hl)); }catch(e){} try{ if(window.APRI_NATIVE_RESYNC) window.APRI_NATIVE_RESYNC(); }catch(e){} }
  function saveMeds(){ try{ localStorage.setItem('myapri-meds',JSON.stringify(A.meds)); }catch(e){} try{ if(window.APRI_NATIVE_RESYNC) window.APRI_NATIVE_RESYNC(); }catch(e){} }
  var medPhoto=null;
  /* a time field for every dose (Armen 2026-12-12) */
  var MED_DEF={1:['09:00'],2:['09:00','21:00'],3:['09:00','14:00','20:00'],4:['08:00','12:00','16:00','20:00']};
  function medTimeFields(){ var n=+$('#medN').value||1, box=$('#medTimes'), old=$$('#medTimes input').map(function(i){ return i.value; });
    box.innerHTML=MED_DEF[n].map(function(d,j){ return '<label class="f"><span>'+(n>1?'<span>Dose</span> '+(j+1)+' · ':'')+'<span>Time</span></span><input type="time" id="medAt'+j+'" value="'+(old[j]||d)+'" required></label>'; }).join(''); }
  function openMed(){ medPhoto=null; $('#medPrev').hidden=true; $('#medForm').reset(); $('#medErr').hidden=true; $('#medTimes').innerHTML=''; medTimeFields(); $('#medSheet').hidden=false; }
  document.addEventListener('change',function(e){ if(e.target&&e.target.id==='medN') medTimeFields(); });
  var MEALS=[['Breakfast','9:00',420],['Fruit snack','12:00',150],['Lunch','1:30',520],['Snack','3:00',180],['Dinner','6:00',430]];
  var U={len:'in',wt:'lb'}; try{ var su=JSON.parse(localStorage.getItem('myapri-units')||'null'); if(su&&su.len&&su.wt) U=su; }catch(e){}
  BODY.forEach(function(m){ m.s=Math.round((m.v-m.d)*10)/10; });
  function f1(x){ return (Math.round(x*10)/10).toFixed(1); }
  function sgn(x){ return (x<=0?'−':'+')+f1(Math.abs(x)); }
  function fLen(i){ return U.len==='in'? f1(i)+'″' : U.len==='cm'? f1(i*2.54)+' cm' : U.first==='kg'? f1(i*2.54)+' cm · '+f1(i)+'″' : f1(i)+'″ · '+f1(i*2.54)+' cm'; }
  function fLenD(d){ return (U.len==='cm'||(U.len==='both'&&U.first==='kg'))? sgn(d*2.54)+' cm' : sgn(d)+'″'; }
  function fWt(lb){ return U.wt==='lb'? f1(lb)+' lbs' : U.wt==='kg'? f1(lb*0.4536)+' kg' : U.first==='kg'? f1(lb*0.4536)+' kg · '+f1(lb)+' lbs' : f1(lb)+' lbs · '+f1(lb*0.4536)+' kg'; }
  function fWtD(d){ return U.wt==='kg'? sgn(d*0.4536)+' kg' : U.wt==='lb'? sgn(d)+' lbs' : U.first==='kg'? sgn(d*0.4536)+' kg · '+sgn(d)+' lbs' : sgn(d)+' lbs · '+sgn(d*0.4536)+' kg'; }
  /* «both» with kilograms first (Armen 2026-12-13): every single-unit number shows kg, the second line shows lbs */
  function wtK(){ return U.wt==='kg'||(U.wt==='both'&&U.first==='kg'); }
  function wtOther(lb,signed){ var k=wtK(), v=k?lb:lb*0.4536; return (signed?sgn(v):f1(v))+(k?' lbs':' kg'); }
  function lostL(x){ var e=$('#aLostL'), lab=wtK()?'kg to go':'lbs to go'; if(U.wt==='both') e.innerHTML='<span>'+lab+'</span><small class="wt2 num">'+wtOther(Math.max(0,x))+'</small>'; else e.textContent=lab; }
  /* «both» units (Armen 2026-12-13): pounds on top, kilograms under them */
  function wt2(sel,main,lb){ var e=$(sel); if(!e) return; if(U.wt==='both'&&lb!=null){ e.innerHTML='<span>'+main+'</span><small class="wt2 num">'+lb+'</small>'; } else e.textContent=main; }
  function wtNum(lb){ return wtK()? f1(lb*0.4536) : f1(lb); }
  /* the page shows weight/height in the units the customer used in the questionnaire (kg/cm or lbs/ft) until they choose other units themselves (Armen 2026-12-13: answered 96 kg, page showed 211.6 lbs) */
  function unitsFromQuiz(){ if(U.pick||typeof QZ==='undefined'||!QZ.units) return; var m=QZ.units==='met', len=m?'cm':'in', wt=m?'kg':'lb'; if(U.len===len&&U.wt===wt) return; U.len=len; U.wt=wt; try{ localStorage.setItem('myapri-units',JSON.stringify(U)); }catch(e){} try{ paintUnits(); }catch(e){} }
  function setUnits(dim,u){ U.pick=1; if(dim==='all'){ U.len=u==='imp'?'in':u==='met'?'cm':'both'; U.wt=u==='imp'?'lb':u==='met'?'kg':'both'; } else U[dim]=u; try{ localStorage.setItem('myapri-units',JSON.stringify(U)); }catch(e){} paintUnits(); renderApp(); }
  function paintUnits(){
    var mode=(U.len==='in'&&U.wt==='lb')?'imp':(U.len==='cm'&&U.wt==='kg')?'met':'both';
    if(mode==='both'){ U.len='both'; U.wt='both'; }
    $('#upCur').textContent={imp:'in · lb',met:'cm · kg',both:'both'}[mode];
    $$('.seg button').forEach(function(b){ b.classList.toggle('on', b.dataset.u===mode); });
  }
  $$('.seg button').forEach(function(b){ b.onclick=function(e){ e.stopPropagation(); setUnits(b.parentNode.dataset.dim,b.dataset.u); }; });
  $('#upBtn').onclick=function(e){ e.stopPropagation(); var m=$('#upMenu'); m.hidden=!m.hidden; this.setAttribute('aria-expanded',!m.hidden); $('#lpMenu').hidden=true; };
  document.addEventListener('click',function(e){ if(!e.target.closest('#up')) $('#upMenu').hidden=true; });
  function toast(t){ var el=$('#aToast'); el.textContent=t; el.hidden=false; clearTimeout(toast.t); toast.t=setTimeout(function(){el.hidden=true;},2200); }
  function ring(p,color){ var c=2*Math.PI*31, off=c*(1-Math.max(0,Math.min(1,p))); return '<svg viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="31" fill="none" stroke="#EDE4DA" stroke-width="5"/><circle cx="35" cy="35" r="31" fill="none" stroke="'+color+'" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 35 35)"/></svg>'; }
  /* 💧 water (Armen 2026-12-13, made one formula 2026-12-15 — the glasses did not follow the litres):
     base = body weight × 33 ml (the usual 30–35 ml/kg rule; for 96 kg ≈ 3.2 L, close to the US National Academies' ~3.0 L of drinks a day for men),
     + 350 ml for every 30 min of exercise (≈ 0.7 L per hour, the low end of ACE/ACSM advice), + 500 ml in heat / heavy sweating;
     base kept between 1.5 and 4.0 L so very light or very heavy weights don't give silly numbers; rounded to 50 ml; glasses = ml ÷ 250, rounded up.
     The daily goal of glasses is ALWAYS this same number (no separate "set" step). The BMI calculator (anyone's numbers) has its own choices. */
  function wcSt(own){ if(own===false) return A.wcB=A.wcB||{ex:0,hot:false}; if(!A.wc){ try{ A.wc=JSON.parse(localStorage.getItem('myapri-wcalc')||'null'); }catch(e){} if(!A.wc||typeof A.wc!=='object') A.wc={ex:0,hot:false}; } return A.wc; }
  function wcCalc(kg,st){ if(!(kg>=25&&kg<=300)) return null; st=st||wcSt(); var base=Math.min(4000,Math.max(1500,kg*33)), ml=Math.round((base+(+st.ex||0)/30*350+(st.hot?500:0))/50)*50; return {base:Math.round(base/50)*50,ex:Math.round((+st.ex||0)/30*350),hot:st.hot?500:0,ml:ml,gl:Math.ceil(ml/250)}; }
  function wcL(ml){ return '<span class="num">'+(ml/1000).toFixed(2).replace(/0$/,'')+'</span> <span>L</span>'; }
  function wcHTML(id,own){ var st=wcSt(own), ex=[[0,'None'],[30,'30 min'],[60,'1 hour'],[90,'1.5 h +']];
    return '<div class="wcalc" id="'+id+'" data-own="'+(own?1:0)+'"><b class="hh">💧 <span>How much water do you need?</span></b>'+
      '<div class="wc-row"><span class="tsub" id="'+id+'L">Exercise a day</span><div class="tabs bmi-u" role="group" aria-labelledby="'+id+'L">'+ex.map(function(x){ var on=+st.ex===x[0]; return '<button type="button" class="chip'+(on?' on':'')+'" data-wcex="'+x[0]+'" aria-pressed="'+on+'"><span>'+x[1]+'</span></button>'; }).join('')+'</div></div>'+
      '<label class="qchk wc-hot"><input type="checkbox" data-wchot="1"'+(st.hot?' checked':'')+'><span>Hot weather or a lot of sweating</span></label>'+
      '<div class="wc-out" aria-live="polite"></div>'+
      '<p class="tiny" style="margin:0;color:var(--muted)">A general guide for healthy adults. With heart or kidney problems, or if a doctor limits your fluids, follow your doctor.</p></div>'; }
  function wcPaint(root,kg){ if(!root) return null; var own=root.dataset.own==='1', st=wcSt(own), O=root.querySelector('.wc-out'), c=wcCalc(kg,st); if(!c){ O.innerHTML='<span class="tsub">Enter your weight to see your water.</span>'; return null; }
    O.innerHTML='<b class="wc-big">'+wcL(c.ml)+'</b> <span>≈</span> <b class="num">'+c.gl+'</b> <span>glasses a day</span> <span class="tsub">(1 glass = 250 ml)</span>'+
      '<ul class="wc-how tiny"><li><span>Body weight</span> <span class="num">'+(Math.round(kg*10)/10)+'</span> <span>kg</span> × 33 <span>ml</span> = '+wcL(c.base)+'</li>'+(c.ex?'<li><span>Exercise</span> + '+wcL(c.ex)+'</li>':'')+(c.hot?'<li><span>Heat / sweating</span> + '+wcL(c.hot)+'</li>':'')+'</ul>'; return c.gl; }
  function wcWire(root,kgFn,onChange){ if(!root) return; var own=root.dataset.own==='1', st=wcSt(own), save=function(){ if(own){ try{ localStorage.setItem('myapri-wcalc',JSON.stringify(st)); localStorage.removeItem('myapri-wgoal'); }catch(e){} try{ if(typeof MB!=='undefined'&&MB.user) mbSave(); }catch(e){} } }, paint=function(){ return wcPaint(root,kgFn()); }, done=function(){ var ae=document.activeElement, sel=ae&&ae.dataset&&(ae.dataset.wcex!=null?'[data-wcex="'+ae.dataset.wcex+'"]':(ae.dataset.wchot?'[data-wchot]':'')), rid=root.id; save(); paint(); if(own&&onChange){ onChange(); if(sel){ var r2=document.getElementById(rid), f=r2&&r2.querySelector(sel); if(f) f.focus(); } } };
    root.querySelectorAll('[data-wcex]').forEach(function(b){ b.onclick=function(){ st.ex=+b.dataset.wcex; root.querySelectorAll('[data-wcex]').forEach(function(x){ var on=x===b; x.classList.toggle('on',on); x.setAttribute('aria-pressed',on); }); done(); }; });
    var hot=root.querySelector('[data-wchot]'); if(hot) hot.onchange=function(){ st.hot=hot.checked; done(); };
    paint(); return paint; }
  function wcKg(){ var lb=(typeof wLast==='function'&&wLast())||(A.w&&A.w.length?A.w[A.w.length-1]:0); return lb*0.4536; }
  /* 💧 when to drink (Armen 2026-12-15). Evidence: water with or after a meal does not harm digestion (Mayo Clinic);
     500 ml about 30 min before main meals helped weight loss in trials (Dennis 2010; Parretti 2015). So: a glass on waking,
     2 glasses 30 min before breakfast, lunch and dinner, the rest between meals, nothing in the last 1.5 h before bed.
     Meal times = the program's: breakfast 9:00, fruit 12:00, lunch 13:30, snack 15:00, dinner 18:00. */
  function wPlan(n){ var hm=function(t,d){ var m=/^(\d{1,2}):(\d{2})/.exec(t||''); return m?(+m[1])*60+(+m[2]):d; }, wake=hm(QZ.wake,420), bed=hm(QZ.bed,1380); if(bed<=wake+360) bed+=1440;
    var S=[{t:wake+5,k:'On waking',p:4},{t:510,k:'30 min before breakfast',p:1,m:1},{t:630,k:'Between breakfast and fruit',p:5},{t:780,k:'30 min before lunch',p:2,m:1},{t:870,k:'1 hour after lunch',p:7},{t:990,k:'Afternoon, after the snack',p:6},{t:1050,k:'30 min before dinner',p:3,m:1},{t:1170,k:'Evening, 1 hour after dinner',p:8}];
    S=S.filter(function(x){ return x.t>=wake&&x.t<=bed-90; }); S.forEach(function(x){ x.g=0; });
    var ord=S.slice().sort(function(a,b){ return a.p-b.p; }), left=n, cap=function(x){ return x.m||x.k==='On waking'?2:3; };
    while(left>0&&ord.length){ var moved=false; ord.forEach(function(x){ if(left>0&&x.g<cap(x)){ x.g++; left--; moved=true; } }); if(!moved){ var o=ord.filter(function(x){ return !x.m; }); (o.length?o:ord).forEach(function(x){ if(left>0){ x.g++; left--; } }); } }
    return {S:S.filter(function(x){ return x.g>0; }).sort(function(a,b){ return a.t-b.t; }),bed:bed}; }
  function wPlanHTML(n){ var P=wPlan(n), now=new Date(), nm=now.getHours()*60+now.getMinutes(), f12=typeof qzTfmt==='function'&&qzTfmt()==='12', ft=function(t){ t=((t%1440)+1440)%1440; var h=Math.floor(t/60), m=t%60; return f12?(((h+11)%12+1)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')):(h+':'+String(m).padStart(2,'0')); }, nx=-1;
    P.S.forEach(function(x,i){ if(nx<0&&x.t>=nm) nx=i; });
    return '<div class="wplan"><b class="hh">⏰ <span>When to drink</span></b><ol>'+P.S.map(function(x,i){ return '<li'+(i===nx?' class="nx" aria-current="time"':'')+'><span class="num wp-t">'+ft(x.t)+'</span><span class="wp-k"><span>'+x.k+'</span></span><span class="wp-g"><b class="num">'+x.g+'</b> <span>'+(x.g===1?'glass':'glasses')+'</span></span></li>'; }).join('')+'</ol>'+
      '<p class="tiny" style="margin:6px 0 0;color:var(--muted)"><span>A few sips with the meal are fine: water does not harm digestion. 2 glasses 30 min before a meal help you eat less.</span> <span>Stop about 1.5 hours before bed</span> (<span class="num">'+ft(P.bed-90)+'</span>).</p></div>'; }
  function waterGoal(){ var c=wcCalc(wcKg()); return c?Math.max(6,c.gl):8; }
  function hm(t){ var p=(t||'0:0').split(':'); return (+p[0])*60+(+p[1]); }
  function sleepH(){ var b=hm(A.bed||'23:00'), w=hm(A.wakeT||'07:00'), d=w-b; if(d<=0) d+=1440; return Math.round(d/30)/2; }
  var habK=null, habTarget=null;
  function habBody(){
    var g=waterGoal(), b=habTarget||$('#habBody'), inPanel=!!habTarget, setT=function(t){ if(!inPanel) $('#habT').textContent=t; };
    if(habK==='water'){
      setT('Water');
      var cups=''; for(var i=1;i<=g;i++) cups+='<span class="cup'+(i<=A.water?' on':'')+'"></span>';
      b.innerHTML='<div class="habbig"><b class="num">'+A.water+' / '+g+'</b> <span>glasses</span></div><div class="cups">'+cups+'</div>'+
        '<p class="tiny" style="text-align:center"><span>Your daily water:</span> <b>'+wcL((wcCalc(wcKg())||{ml:g*250}).ml)+'</b> ≈ <b class="num">'+g+'</b> <span>glasses</span> · <span>1 glass = 250 ml</span></p>'+
        '<div style="display:flex;gap:10px"><button type="button" class="btn btn-line" id="habMinus" style="flex:0 0 64px" aria-label="Remove a glass">−</button><button type="button" class="btn btn-green" id="habPlus" style="flex:1">+ 1 glass</button></div>'+wPlanHTML(g)+wcHTML(inPanel?'wcHabP':'wcHabS',true);
      wcWire(b.querySelector('.wcalc'),wcKg,function(){ habBody(); renderApp(); });
      $('#habPlus').onclick=function(){ A.water=Math.min(g+6,A.water+1); habBody(); renderApp(); };
      $('#habMinus').onclick=function(){ A.water=Math.max(0,A.water-1); habBody(); renderApp(); };
    } else if(habK==='steps'){
      setT('Steps');
      b.innerHTML='<div class="habbig"><b class="num">'+A.steps.toLocaleString('en-US')+'</b> <span>of 8,000</span></div>'+
        '<label class="f">Steps today<input id="habSteps" type="number" min="0" max="100000" inputmode="numeric" value="'+A.steps+'"></label>'+
        '<p id="habErr" class="tiny" style="color:#C2410C;font-weight:800" hidden>Enter a number from 0 to 100,000.</p>'+
        (window.APRI_NATIVE?'<div class="hc-box"><p class="tiny" style="margin:0">'+(window.APRI_HC_ON?'<span>Steps come in automatically from</span> <b>'+(window.APRI_NATIVE==='ios'?'Apple Health':'Health Connect')+'</b>.':'<span>Get your steps automatically from</span> <b>'+(window.APRI_NATIVE==='ios'?'Apple Health (iPhone, Apple Watch)':'Health Connect (Samsung, Fitbit, Garmin, Google)')+'</b>.')+'</p><button type="button" class="btn btn-line" id="habHc" style="width:100%">'+(window.APRI_HC_ON?'<span>Refresh steps</span>':'<span>Connect</span> '+(window.APRI_NATIVE==='ios'?'Apple Health':'Health Connect'))+'</button><p class="tiny" style="margin:0">We read only your step count. It is never sold or used for ads.</p></div>'
          :'<p class="tiny">In the app, steps come in automatically from Apple Health (iPhone, Apple Watch) or Health Connect (Android, Samsung, Fitbit, Garmin).</p>')+
        '<button type="button" class="btn btn-green" id="habSave" style="width:100%">Save</button>';
      $('#habSteps').oninput=function(){ $('#habErr').hidden=true; };
      if($('#habHc')) $('#habHc').onclick=function(){ if(window.APRI_HC_CONNECT) window.APRI_HC_CONNECT().then(function(){ habBody(); }); };
      $('#habSave').onclick=function(){ var v=parseInt($('#habSteps').value,10); if(!(v>=0&&v<=100000)){ $('#habErr').hidden=false; return; } A.steps=v; closeHab(); renderApp(); toast('Steps saved'); };
    } else if(habK==='sleep'){
      setT('Sleep');
      b.innerHTML='<div class="habbig"><b class="num" id="habHrs">'+sleepH()+'h</b> <span>of 8h</span></div>'+
        '<div class="form2"><label class="f">Went to sleep<input id="habBed" type="time" value="'+(A.bed||'23:00')+'"></label><label class="f">Woke up<input id="habWake" type="time" value="'+(A.wakeT||'07:00')+'"></label></div>'+
        '<p class="tiny">Your wake-up time also sets your meal reminders.</p>'+
        '<button type="button" class="btn btn-green" id="habSave" style="width:100%">Save</button>';
      function live(){ var o={bed:A.bed,w:A.wakeT}; A.bed=$('#habBed').value||'23:00'; A.wakeT=$('#habWake').value||'07:00'; $('#habHrs').textContent=sleepH()+'h'; A.bed=o.bed; A.wakeT=o.w; }
      $('#habBed').oninput=live; $('#habWake').oninput=live;
      $('#habSave').onclick=function(){ A.bed=$('#habBed').value||'23:00'; A.wakeT=$('#habWake').value||'07:00'; if(A.hl){ A.hl.wake=A.wakeT; try{ localStorage.setItem('myapri-health',JSON.stringify(A.hl)); }catch(e){} } closeHab(); renderApp(); toast('Sleep saved'); };
    }
  }
  function ringEditor(){
    $('#habT').textContent='My circles';
    var b=$('#habBody'), H=A.ringAll||[];
    b.innerHTML='<p class="tiny" style="margin:0">Choose which circles to show on your page.</p><div class="redit">'+A.rord.map(function(k){ var h=H.filter(function(x){return x.k===k;})[0]; if(!h) return ''; var on=A.rhide.indexOf(k)<0;
      return '<div class="swrow"><span>'+h.n+'</span><button class="sw'+(on?' on':'')+'" data-rk="'+k+'" aria-pressed="'+on+'" aria-label="'+h.n+'"><i></i></button></div>'; }).join('')+'</div>'+
      '<p id="rErr" class="tiny" style="color:#C2410C;font-weight:800" hidden>Keep at least one circle.</p>'+
      '<button type="button" class="btn btn-green" id="rDone" style="width:100%">Done</button>';
    $$('[data-rk]',b).forEach(function(t){ t.onclick=function(){ var k=t.dataset.rk, i=A.rhide.indexOf(k);
      if(i>=0) A.rhide.splice(i,1); else { if(A.rord.length-A.rhide.length<=1){ $('#rErr').hidden=false; return; } A.rhide.push(k); }
      try{ localStorage.setItem('myapri-rhide',JSON.stringify(A.rhide)); }catch(e){}
      /* switch in place: the window stays where it is (Armen 2026-12-12: it jumped up on every tap) */
      var on=A.rhide.indexOf(k)<0; t.classList.toggle('on',on); t.setAttribute('aria-pressed',on); $('#rErr').hidden=true;
      var sh=document.querySelector('#habSheet>.sheet'), st=sh?sh.scrollTop:0, wy=window.scrollY; renderApp(); if(sh) sh.scrollTop=st; window.scrollTo(0,wy); }; });
    $('#rDone').onclick=closeHab;
  }
  function notifSet(){
    var H=A.hl||{rem:{}}; H.rem=H.rem||{};
    function isOn(k){ return H.rem[k]!==false&&(!!H.rem[k]||k==='renew'||k==='weekly'); }
    var L=[['meals','🍽','Meal times','When to eat each meal.'],['water','💧','Drink water','Glasses through the day.'],['meds','💊','Medicines','From My medicines.'],['workout','🏃','Workouts','On your workout days.'],['renew','📅','Plan start and renewal','Before your plan starts and 3 days before it ends.'],['weekly','📈','Weekly report','A short summary every week.']];
    return '<div class="uplbl" id="setNotif" style="margin-top:6px">Notifications</div><div class="ns-list">'+
      '<div class="ns-row lock"><span class="ns-t"><b><span aria-hidden="true">🚚</span> <span>Delivery updates</span></b><small>Required while you have deliveries: time, on the way, delivered. By text message.</small></span><span class="rem-pad" aria-label="Always on">🔒</span></div>'+
      L.map(function(x){ var on=isOn(x[0]); return '<div class="ns-row"><span class="ns-t"><b><span aria-hidden="true">'+x[1]+'</span> <span>'+x[2]+'</span></b><small>'+x[3]+'</small></span><button type="button" class="sw'+(on?' on':'')+'" data-ns="'+x[0]+'" aria-pressed="'+on+'" aria-label="'+x[2]+'"><i></i></button></div>'; }).join('')+
      '</div><div class="form2"><label class="f">Wake up<input type="time" id="nsWake" value="'+(H.wake||'07:00')+'"></label><label class="f">Go to sleep<input type="time" id="nsSleep" value="'+(H.sleep||'23:00')+'"></label></div>'+
      (window.APRI_NATIVE?'<p class="tiny" style="margin:0">Reminders arrive as notifications on this phone, at the times above.</p>':'<p class="tiny" style="margin:0">Phone notifications for the other reminders come with the Apricota app. Your choices are saved now.</p>');
  }
  function settingsSheet(){
    $('#habT').textContent='Settings';
    var mode=(U.len==='in'&&U.wt==='lb')?'imp':(U.len==='cm'&&U.wt==='kg')?'met':'both';
    $('#habBody').innerHTML='<div class="uplbl">Units</div><div class="seg" id="setSeg">'+[['imp','in · lb'],['met','cm · kg'],['both','both']].map(function(u){ return '<button type="button" data-su="'+u[0]+'" class="'+(u[0]===mode?'on':'')+'">'+u[1]+'</button>'; }).join('')+'</div>'+
      (mode==='both'?'<div class="sumrow" style="align-items:center;flex-wrap:wrap;gap:8px"><span class="tiny" style="font-weight:700" id="setFirstL">Show first</span><div class="seg" role="group" aria-labelledby="setFirstL">'+[['kg','kg'],['lb','lbs']].map(function(u){ var on=(U.first==='kg')===(u[0]==='kg'); return '<button type="button" data-sf="'+u[0]+'" class="'+(on?'on':'')+'" aria-pressed="'+on+'">'+u[1]+'</button>'; }).join('')+'</div></div>':'')+
      '<p class="tiny" style="margin:0">Changes weight and body measurements everywhere in my Apricota.</p>'+
      '<div class="uplbl">My circles</div><p class="tiny" style="margin:0">Choose the order of the circles with ↑ ↓ and turn each one on or off.</p><div id="setRings" class="ro-list"></div>'+
      notifSet()+
      '<div class="uplbl">Apricota news</div><div class="ns-row"><span class="ns-t"><b><span aria-hidden="true">📣</span> <span>News, offers and dish ratings</span></b><small>By email and text. Optional, turn off any time.</small></span><button type="button" class="sw'+((mktGet()||{}).on?' on':'')+'" id="setMkt" aria-pressed="'+!!(mktGet()||{}).on+'" aria-label="News, offers and dish ratings"><i></i></button></div>'+
      '<button type="button" class="btn btn-green" id="setDone" style="width:100%">Done</button>'+
      /* Armen 2026-12-22 (Apple 5.1.1(v)): the account actions are where people look for them — at the bottom of Settings */
      (typeof MB!=='undefined'&&MB.user?'<div class="uplbl">Account</div><button type="button" class="btn btn-line" id="setMe" style="width:100%">👤 My details</button><button type="button" class="btn btn-line" id="setPh" style="width:100%">📱 Change phone number</button><button type="button" class="btn btn-line js-out pf-out" style="width:100%">↪ Log out</button><div class="pf-del"><button type="button" class="lnk" id="setDel">Delete my account</button></div>':'');
    if($('#setMe')) $('#setMe').onclick=function(){ habK='me'; meSheet(); var sh=document.querySelector('#habSheet>.sheet'); if(sh) sh.scrollTop=0; };
    if($('#setDel')) $('#setDel').onclick=delSheet;
    if($('#setPh')) $('#setPh').onclick=function(){ closeHab(); if(location.hash!=='#my-apri') location.hash='my-apri'; setTimeout(function(){ if(window.apriPhoneChange) window.apriPhoneChange(); },300); };
    $$('[data-su]').forEach(function(b){ b.onclick=function(){ setUnits('all',b.dataset.su); settingsSheet(); toast('Units saved'); }; });
    $$('[data-sf]').forEach(function(b){ b.onclick=function(){ U.first=b.dataset.sf; setUnits('first',b.dataset.sf); settingsSheet(); toast('Units saved'); }; });
    $$('[data-ns]').forEach(function(b){ b.onclick=function(){ var H=A.hl, k=b.dataset.ns, on=!(H.rem[k]!==false&&(H.rem[k]||k==='renew'||k==='weekly')); H.rem[k]=on; saveHL(); var sh=document.querySelector('#habSheet>.sheet'), st=sh?sh.scrollTop:0, wy=window.scrollY; settingsSheet(); if(A.tab==='health') renderApp(); if(sh) sh.scrollTop=st; window.scrollTo(0,wy); var nb=document.querySelector('#habBody [data-ns="'+k+'"]'); if(nb) try{ nb.focus({preventScroll:true}); }catch(x){} }; });
    if($('#nsWake')) $('#nsWake').onchange=function(){ A.hl.wake=this.value||'07:00'; saveHL(); if(A.tab==='health') renderApp(); };
    if($('#nsSleep')) $('#nsSleep').onchange=function(){ A.hl.sleep=this.value||'23:00'; saveHL(); if(A.tab==='health') renderApp(); };
    $('#setMkt').onclick=function(){ var on=!(mktGet()||{}).on; mktSet(on); this.classList.toggle('on',on); this.setAttribute('aria-pressed',on); toast(on?'You will get Apricota news ✓':'Apricota news turned off'); };
    $('#setDone').onclick=closeHab; ringOrder();
  }
  /* order of the circles from Settings (Armen 2026-12-13): ↑ ↓ move, switch shows/hides; same data as dragging (myapri-rings / myapri-rhide) */
  function ringOrder(focusK,focusD){ var box=$('#setRings'); if(!box) return; var H=A.ringAll||[], N={}; H.forEach(function(h){ N[h.k]=h.n; });
    var L=(A.rord||[]).filter(function(k){ return N[k]; }), n=L.length;
    box.innerHTML=L.map(function(k,i){ var on=A.rhide.indexOf(k)<0;
      return '<div class="ro-row'+(on?'':' off')+'"><span class="ro-n num" aria-hidden="true">'+(i+1)+'</span><span class="ro-t">'+N[k]+'</span>'+
        '<button type="button" class="ro-b" data-ro="'+k+'" data-d="-1"'+(i?'':' disabled')+'><span aria-hidden="true">↑</span><span class="vh"><span>'+N[k]+'</span> · </span><span class="vh">Move up</span></button>'+
        '<button type="button" class="ro-b" data-ro="'+k+'" data-d="1"'+(i<n-1?'':' disabled')+'><span aria-hidden="true">↓</span><span class="vh"><span>'+N[k]+'</span> · </span><span class="vh">Move down</span></button>'+
        '<button type="button" class="sw'+(on?' on':'')+'" data-rot="'+k+'" aria-pressed="'+on+'" aria-label="'+N[k]+'"><i></i></button></div>'; }).join('')+
      '<p id="roErr" class="tiny" style="color:#C2410C;font-weight:800;margin:0" hidden>Keep at least one circle.</p>';
    var keep=function(fn){ var sh=document.querySelector('#habSheet>.sheet'), st=sh?sh.scrollTop:0, wy=window.scrollY; fn(); renderApp(); if(sh) sh.scrollTop=st; window.scrollTo(0,wy); };
    $$('[data-ro]',box).forEach(function(b){ b.onclick=function(){ var k=b.dataset.ro, d=+b.dataset.d, i=A.rord.indexOf(k), j=i+d; if(i<0||j<0||j>=A.rord.length) return;
      keep(function(){ var t=A.rord[j]; A.rord[j]=k; A.rord[i]=t; saveRings(); }); ringOrder(k,d); }; });
    $$('[data-rot]',box).forEach(function(b){ b.onclick=function(){ var k=b.dataset.rot, i=A.rhide.indexOf(k);
      if(i<0&&A.rord.length-A.rhide.length<=1){ $('#roErr').hidden=false; return; }
      keep(function(){ if(i>=0) A.rhide.splice(i,1); else A.rhide.push(k); try{ localStorage.setItem('myapri-rhide',JSON.stringify(A.rhide)); }catch(e){} }); ringOrder(); var nb=box.querySelector('[data-rot="'+k+'"]'); if(nb) nb.focus(); }; });
    if(focusK){ var f=box.querySelector('[data-ro="'+focusK+'"][data-d="'+focusD+'"]'); if(!f||f.disabled) f=box.querySelector('[data-ro="'+focusK+'"]:not([disabled])'); if(f) f.focus(); } }
  function meSheet(){
    $('#habT').textContent='My details'; var em=''; try{ em=(typeof MB!=='undefined'&&MB.user&&MB.user.email)||(JSON.parse(localStorage.getItem('myapri-acct')||'{}')||{}).email||''; }catch(e){}
    var ph0=avGet();
    $('#habBody').innerHTML='<div class="pf-ph"><span class="pf-pv" aria-hidden="true">'+(ph0?'<img class="av-img" src="'+ph0+'" alt="">':avLetter())+'</span><div class="pf-pb"><b>Profile photo</b><button type="button" class="btn btn-green" id="meAv">'+(ph0?'Change photo':'Add photo')+'</button>'+(ph0?'<button type="button" class="lnk" id="meAvX">Remove photo</button>':'')+'</div></div>'+'<form id="meF" class="qq" novalidate>'+'<p class="pf-who"><span>These are your own details. To add or change a family member, use Family at the top of the page.</span></p>'+(em?'<p class="tiny" style="margin:0"><span>Email (for logging in)</span>: <b>'+qzEsc(em)+'</b></p>':'')+pfFields('pfm')+'<button class="btn btn-green" style="width:100%">Save</button></form>'+
      '<div class="pf-app"><div class="uplbl">The app</div>'+(QZ.app==='no'?'<p class="tiny" style="margin:0">You use Apricota only for orders and delivery.</p><button type="button" class="btn btn-green" data-pfapp="1" style="width:100%">📱 Start using the app</button>':'<p class="tiny" style="margin:0">Your answers help us plan your meals.</p><button type="button" class="btn btn-line" id="meQuiz" style="width:100%">Edit the questionnaire</button>')+'</div>'+
      (typeof MB!=='undefined'&&MB.user?'<button type="button" class="btn btn-line js-out pf-out" style="width:100%">↪ Log out</button><div class="pf-del"><button type="button" class="lnk" id="meDel">Delete my account</button></div>'
       :'<div class="pf-in"><button type="button" class="btn btn-green" data-mbm="in2" style="width:100%">Log in</button><button type="button" class="btn btn-line" data-mbjoin="1" style="width:100%">Create free account</button></div>');
    $('#meAv').onclick=function(){ A.meReopen=1; avPick(); }; if($('#meAvX')) $('#meAvX').onclick=function(){ avRemove(); meSheet(); };
    $('#meF').onsubmit=function(e){ e.preventDefault(); if(!pfSave('pfm')) return; toast('Saved ✓'); closeHab(); if(typeof renderApp==='function') renderApp(); };
    if($('#meQuiz')) $('#meQuiz').onclick=function(){ closeHab(); var lb=document.getElementById('aLogBtn'); if(lb) lb.click(); };
    if($('#meDel')) $('#meDel').onclick=delSheet;
  }
  /* Delete my account (Apple 5.1.1(v), Armen 2026-12-13): rpc apri_delete_me deletes the sign-in and the My Apricota page;
     paid orders, receipts and messages stay as business records (Privacy Policy). Staff accounts are refused. */
  function delSheet(){ $('#habT').textContent='Delete my account';
    $('#habBody').innerHTML='<div class="del-box"><p style="margin:0"><b>This permanently deletes:</b></p><ul class="del-l"><li>your sign-in (email, phone and password)</li><li>your My Apricota page: questionnaire copy, weight, measurements, habits, photos, ratings and settings</li><li>family members you added</li></ul>'+
      '<p class="tiny" style="margin:0">We keep only what the law requires: paid orders and receipts, delivery history and messages with our team. A running program is not cancelled by this; to stop deliveries, message us or call (515) 522-5555.</p>'+
      '<label class="qchk"><input type="checkbox" id="delOk"> <span>I understand this cannot be undone.</span></label>'+
      '<p class="tiny" id="delErr" role="alert" style="color:#B23A22;font-weight:800;margin:0" hidden></p>'+
      '<button type="button" class="btn del-yes" id="delYes">Delete my account</button><button type="button" class="btn btn-line" id="delNo" style="width:100%">Cancel</button></div>';
    $('#delNo').onclick=function(){ meSheet(); };
    $('#delYes').onclick=function(){ var er=$('#delErr'), b=this; if(!$('#delOk').checked){ er.textContent='Please tick the box to confirm.'; er.hidden=false; $('#delOk').focus(); return; }
      if(!(typeof MB!=='undefined'&&MB.user&&MB.sb)){ er.textContent='Please sign in again and try once more.'; er.hidden=false; return; }
      b.disabled=true; b.textContent='Deleting…';
      MB.sb.rpc('apri_delete_me').then(function(r){
        if(r.error){ b.disabled=false; b.textContent='Delete my account'; er.textContent=/staff/.test(r.error.message||'')?'This is a staff account. It cannot be deleted here.':'Could not delete the account. Please try again or call (515) 522-5555.'; er.hidden=false; return; }
        var fin=function(){ MB_LS.concat(['apri-mb-cache','myapri-acct','myapri-calc','myapri-wview']).forEach(function(k){ try{ localStorage.removeItem(k); }catch(x){} }); try{ sessionStorage.setItem('myapri-deleted','1'); }catch(x){} location.hash='#home'; location.reload(); };
        MB.sb.auth.signOut().then(fin,fin); },function(){ b.disabled=false; b.textContent='Delete my account'; er.textContent='No connection. Please try again.'; er.hidden=false; }); };
  }
  try{ if(sessionStorage.getItem('myapri-deleted')){ sessionStorage.removeItem('myapri-deleted'); setTimeout(function(){ try{ toast('Your account was deleted'); }catch(x){} },800); } }catch(x){}
  function openHab(k){ habTarget=null; habK=k; if(k==='rings') ringEditor(); else if(k==='settings') settingsSheet(); else if(k==='me') meSheet(); else habBody(); $('#habSheet').hidden=false; }
  function closeHab(){ $('#habSheet').hidden=true; habK=null; }

  var FIGP={m:'M100 78 C88 78 80 80 74 84 C64 86 60 94 59 106 C49 140 47 170 45 200 C43 222 42 236 43 248 C45 258 53 258 54 248 C55 228 57 205 59 180 C61 150 68 128 72 118 C74 150 71 165 73 182 C71 200 69 215 69 240 C68 285 73 325 78 365 C81 385 84 405 84 420 C82 430 94 431 94 423 C93 400 95 365 96 330 C97 295 98 272 100 266 C102 272 103 295 104 330 C105 365 107 400 106 423 C106 431 118 430 116 420 C116 405 119 385 122 365 C127 325 132 285 131 240 C131 215 129 200 127 182 C129 165 126 150 128 118 C132 128 139 150 141 180 C143 205 145 228 146 248 C147 258 155 258 157 248 C158 236 157 222 155 200 C153 170 151 140 141 106 C140 94 136 86 126 84 C120 80 112 78 100 78 Z',f:'M100 78 C88 78 80 80 81 84 C71 86 67 94 66 106 C58 140 56 170 54 200 C52 222 51 236 52 248 C54 258 62 258 63 248 C64 228 66 205 68 180 C70 150 75 128 79 118 C81 150 77 165 79 182 C77 200 66 215 66 240 C65 285 70 325 75 365 C78 385 81 405 81 420 C79 430 94 431 94 423 C93 400 95 365 96 330 C97 295 98 272 100 266 C102 272 103 295 104 330 C105 365 107 400 106 423 C106 431 121 430 119 420 C119 405 122 385 125 365 C130 325 135 285 134 240 C134 215 123 200 121 182 C123 165 119 150 121 118 C125 128 130 150 132 180 C134 205 136 228 137 248 C138 258 146 258 148 248 C149 236 148 222 146 200 C144 170 142 140 134 106 C133 94 129 86 119 84 C120 80 112 78 100 78 Z'};
  var FIGR={m:{Neck:[100,74,11,'L'],Chest:[100,118,36,'R'],'Upper arm':[55,148,0,'L'],Waist:[100,182,27,'L'],Hips:[100,240,31,'R'],Thigh:[118,296,15,'R'],Calf:[83,372,10,'L']},
            f:{Neck:[100,74,10,'L'],Chest:[100,120,31,'R'],'Upper arm':[61,148,0,'L'],Waist:[100,182,21,'L'],Hips:[100,240,34,'R'],Thigh:[118,296,16,'R'],Calf:[83,372,10,'L']}};
  function bmLoad(){ if(A.bm) return A.bm; var x=null; try{ x=JSON.parse(localStorage.getItem('myapri-body')||'null'); }catch(e){}
    if(!x){ x={start:{},cur:{},hist:[]}; BODY.forEach(function(m){ x.start[m.k]=Math.round((m.v-m.d)*10)/10; x.cur[m.k]=m.v; }); }
    A.bm=x; return x; }
  function bmSave(){ try{ localStorage.setItem('myapri-body',JSON.stringify(A.bm)); }catch(e){} }
  function phLoad(){ if(A.ph) return A.ph; var x=null; try{ x=JSON.parse(localStorage.getItem('myapri-photos')||'null'); }catch(e){} A.ph=x||{front:[],side:[],back:[]}; return A.ph; }
  function bodyCard(){
    var bm=bmLoad(), sex=(A.hl&&A.hl.sex)==='f'?'f':'m', cm=U.len==='cm', R=FIGR[sex], tab=A.bmTab||'m';
    /* signed-in, nothing measured yet: same figure as the example page, but «—» instead of the example numbers (Armen 2026-12-14) */
    var EMP=(typeof MB!=='undefined'&&MB.user)&&!(bm.hist&&bm.hist.length), RRb=EMP||(typeof MB!=='undefined'&&MB.user)?myReal():null, HIN=RRb&&RRb.inch>=48&&RRb.inch<=96?Math.round(RRb.inch):((typeof MB!=='undefined'&&MB.user)?0:66);
    var vTxt=function(v){ return EMP?'—':(cm?f1(v*2.54)+' cm':f1(v)+'″'); }, hTxt=function(){ return !HIN?'—':(cm?Math.round(HIN*2.54)+' cm':Math.floor(HIN/12)+'′ '+(HIN%12)+'″'); };
    function dl(k){ return Math.round((bm.cur[k]-bm.start[k])*10)/10; }
    var h='<div class="prow bmc" data-demo="body"><div class="sumrow" style="align-items:center"><b class="hh">Body measurements</b><span class="tsub">since day 1</span></div>'+
      '<div class="seg bm-seg" role="tablist"><button type="button" role="tab" data-bmt="m" aria-selected="'+(tab==='m')+'" class="'+(tab==='m'?'on':'')+'">📏 <span>Measurements</span></button><button type="button" role="tab" data-bmt="p" aria-selected="'+(tab==='p')+'" class="'+(tab==='p'?'on':'')+'">📷 <span>Photos</span></button></div>';
    if(tab==='m'){
      var NUM={Neck:1,Chest:2,Waist:3,Hips:4,Thigh:5,'Upper arm':7,Calf:8}, H_IN=66, last=bm.hist.length?bm.hist[bm.hist.length-1].d:'';
      h+='<div class="seg bm-sex" role="group" aria-label="Figure"><button type="button" data-bmx="m" class="'+(sex==='m'?'on':'')+'" aria-pressed="'+(sex==='m')+'">♂ <span>Male</span></button><button type="button" data-bmx="f" class="'+(sex==='f'?'on':'')+'" aria-pressed="'+(sex==='f')+'">♀ <span>Female</span></button></div>';
      var PI={m:{Neck:[512,262,58,'L'],Chest:[512,445,165,'R'],'Upper arm':[302,532,0,'L'],Waist:[512,612,140,'L'],Hips:[512,835,180,'R'],Thigh:[612,1008,68,'R'],Calf:[388,1225,48,'L']},
              f:{Neck:[510,258,44,'L'],Chest:[507,430,135,'R'],'Upper arm':[304,470,0,'L'],Waist:[507,590,108,'L'],Hips:[505,745,172,'R'],Thigh:[586,940,78,'R'],Calf:[398,1185,52,'L']}}[sex];
      var CROP={Neck:300,Chest:440,'Upper arm':230,Waist:400,Hips:460,Thigh:300,Calf:230};
      function bmThumb(k){ var TW=76, TH=64;
        if(k==='Height'){ var sc=TH/1536; return '<span class="bm-th" aria-hidden="true" style="background-image:url(/body-'+sex+'.webp);background-size:'+Math.round(1024*sc)+'px '+TH+'px;background-position:center"><svg viewBox="0 0 '+TW+' '+TH+'"><line x1="12" y1="4" x2="12" y2="60" stroke="#1F8075" stroke-width="2"/><path d="M8 8l4-4 4 4M8 56l4 4 4-4" fill="none" stroke="#1F8075" stroke-width="2"/></svg></span>'; }
        var r=PI[k]; if(!r) return '<span class="bm-th"></span>'; var W=CROP[k]||300, H=W*TH/TW, sc=TW/W, bx=-(r[0]-W/2)*sc, by=-(r[1]-H/2)*sc;
        var rx=(r[2]||20)*sc, ry=r[2]?Math.max(3.5,r[2]*0.17*sc):42*sc;
        return '<span class="bm-th" aria-hidden="true" style="background-image:url(/body-'+sex+'.webp);background-size:'+(1024*sc).toFixed(1)+'px '+(1536*sc).toFixed(1)+'px;background-position:'+bx.toFixed(1)+'px '+by.toFixed(1)+'px"><svg viewBox="0 0 '+TW+' '+TH+'"><ellipse cx="'+TW/2+'" cy="'+TH/2+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'" fill="none" stroke="#fff" stroke-width="3.5" opacity=".75"/><ellipse cx="'+TW/2+'" cy="'+TH/2+'" rx="'+rx.toFixed(1)+'" ry="'+ry.toFixed(1)+'" fill="none" stroke="#1F8075" stroke-width="2" stroke-dasharray="3 2"/></svg></span>'; }
      var svg='<div class="bm-photo"><img src="/body-'+sex+'.webp" alt="" width="768" height="1152"><svg viewBox="0 0 1024 1536" class="bm-svg" role="img" aria-label="Where to measure">';
      BODY.forEach(function(m){ var r=PI[m.k]; if(!r) return; var x=r[0], y=r[1], w=r[2], sel=A.bmSel===m.k, col=sel?'#FF9A6B':'#7FE0D3', rx=w||20, ry=w?Math.max(12,w*0.17):42, ex=x+rx, v=bm.cur[m.k];
        svg+='<g class="bm-ring'+(sel?' sel':'')+'" data-bmk="'+m.k+'"><ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="'+col+'" stroke-width="16" opacity=".35"/><ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="16 10"/>'+
          '<circle cx="'+(x-rx)+'" cy="'+y+'" r="9" fill="#fff" stroke="'+col+'" stroke-width="5"/><circle cx="'+ex+'" cy="'+y+'" r="9" fill="#fff" stroke="'+col+'" stroke-width="5"/>'+
          '<line x1="'+ex+'" y1="'+y+'" x2="800" y2="'+y+'" stroke="#fff" stroke-width="3" opacity=".9"/>'+
          '<rect x="800" y="'+(y-38)+'" width="214" height="76" rx="20" fill="#fff" opacity=".94" stroke="'+(sel?'#E4572E':'rgba(31,128,117,.25)')+'" stroke-width="3"/>'+
          '<text x="907" y="'+(y-7)+'" text-anchor="middle" class="bm-pn">'+m.k+'</text><text x="907" y="'+(y+28)+'" text-anchor="middle" class="bm-pv">'+vTxt(v)+'</text></g>'; });
      svg+='<line x1="80" y1="30" x2="80" y2="1505" stroke="#1F8075" stroke-width="5"/><line x1="58" y1="30" x2="102" y2="30" stroke="#1F8075" stroke-width="5"/><line x1="58" y1="1505" x2="102" y2="1505" stroke="#1F8075" stroke-width="5"/><rect x="22" y="726" width="116" height="88" rx="18" fill="#fff" opacity=".94"/><text x="80" y="760" text-anchor="middle" class="bm-pn">'+(document.documentElement.lang==='hy'?'Հասակ':'Height')+'</text><text x="80" y="796" text-anchor="middle" class="bm-pv" style="font-size:30px">'+(!HIN?'—':(cm?Math.round(HIN*2.54):Math.floor(HIN/12)+'′'+(HIN%12)+'″'))+'</text></svg></div>';
      var GUIDE=[['Neck',1],['Chest',2],['Waist',3],['Hips',4],['Thigh',5],['Height',6],['Upper arm',7],['Calf',8]];
      var GD='<details class="bm-guide"'+(A.bmGuide?' open':'')+'><summary><span>How to measure</span></summary><ol>'+GUIDE.map(function(g){ return '<li data-bmk="'+(g[0]==='Height'?'':g[0])+'"><span class="bm-n">'+g[1]+'</span><span><b>'+g[0]+'</b><small>'+(g[0]==='Height'?'Without shoes, standing straight against a wall':(HINTS[g[0]]||''))+'</small></span></li>'; }).join('')+'</ol></details>';
      h+='<div class="bm-split"><div class="bm-fig">'+svg+'</div><div class="bm-side">';
      h+='<div class="sumrow" style="align-items:center;margin-top:4px"><b class="hh" style="font-size:17px">My measurements</b>'+(last?'<span class="tsub">📅 <span>Last:</span> <span class="num">'+last+'</span></span>':'')+'</div>'+
        '<div class="bm-rows">'+BODY.map(function(m){ var v=bm.cur[m.k], d=dl(m.k);
          return '<button type="button" class="bm-r'+(A.bmSel===m.k?' sel':'')+'" data-bmrow="'+m.k+'">'+bmThumb(m.k)+'<b class="bm-rn">'+m.k+'</b><span class="bm-rv"><b class="num">'+vTxt(v)+'</b>'+(EMP?'':'<em class="num bm-d'+(d<0?' down':d>0?' up':'')+'">'+(d>0?'+':'')+(cm?f1(d*2.54)+' cm':f1(d)+'″')+'</em>')+'</span></button>'; }).join('')+
          '<div class="bm-r">'+bmThumb('Height')+'<b class="bm-rn">Height</b><span class="bm-rv"><b class="num">'+hTxt()+'</b></span></div></div>'+
        '</div></div>'+GD+
        '<div class="seg bm-u" role="group" aria-label="Units"><button type="button" data-bmu="in" class="'+(cm?'':'on')+'">in (″)</button><button type="button" data-bmu="cm" class="'+(cm?'on':'')+'">cm</button></div>';
      if(A.bmEdit){
        h+='<div class="bm-list">'+BODY.map(function(m){ var v=bm.cur[m.k];
          return '<div class="bm-row'+(A.bmSel===m.k?' sel':'')+'"><span class="bm-n">'+NUM[m.k]+'</span><span class="bm-nm"><b>'+m.k+'</b></span><span class="bm-st"><button type="button" data-bms="-1" data-k="'+m.k+'" aria-label="−">−</button><b class="num">'+(cm?f1(v*2.54):f1(v))+'</b><button type="button" data-bms="1" data-k="'+m.k+'" aria-label="+">+</button></span></div>'; }).join('')+'</div>'+
          '<button type="button" class="btn btn-green" id="bmSave" style="width:100%">Save measurements</button>';
      } else h+='<div class="bm-acts"><button type="button" class="btn btn-green" id="bmAdd">📏 <span>Add new measurements</span></button><button type="button" class="btn btn-line" data-bmt="p">📷 <span>Add photo</span></button></div>';
    } else {
      var ph=phLoad(), POS=[['front','Front'],['side','Side'],['back','Back']], pose=A.phPose||'front', pl=(POS.filter(function(p){return p[0]===pose;})[0]||POS[0])[1];
      var cloud='<svg width="64" height="48" viewBox="0 0 64 48" fill="none" stroke="#1F8075" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 40h-4A11 11 0 0 1 13 18a15 15 0 0 1 29-4 10 10 0 0 1 9 15 8 8 0 0 1-3 11h-4"/><path d="M32 44V24M24 31l8-8 8 8"/></svg>';
      var cam='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="4"/></svg>';
      h+='<div class="ph-split"><div class="ph-up"><div class="ph-h"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#1F8075" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/></svg><b>Photo upload</b></div>'+
        '<div class="ph-poses" role="group" aria-label="Pose">'+POS.map(function(p){ var L=ph[p[0]]||[], last=L[L.length-1]; return '<button type="button" class="ph-pose'+(pose===p[0]?' on':'')+'" data-php2="'+p[0]+'" aria-pressed="'+(pose===p[0])+'">'+(last?'<img src="'+last.s+'" alt="">':'<span aria-hidden="true">+</span>')+'<small>'+p[1]+'</small></button>'; }).join('')+'</div>'+
        '<label class="ph-drop"><input type="file" accept="image/jpeg,image/png,image/heic,image/heif,image/*" data-php="'+pose+'" class="msg-sr">'+cloud+'<b><span>Upload photo</span> · <span>'+pl+'</span></b><small>JPG, PNG, HEIC (<span>up to 10 MB</span>)</small></label>'+
        '<label class="btn btn-green ph-cam"><input type="file" accept="image/*" capture="environment" data-php="'+pose+'" class="msg-sr">'+cam+' <span>Open camera</span></label>'+
      '</div><div class="ph-tips"><b>For the best result</b><ul class="bm-tips"><li>Stand straight, arms a little away from the body</li><li>Use even light</li><li>Wear fitted clothes</li><li>Same place and time every 2–4 weeks</li></ul>'+
        '<div class="ph-ex"><figure><img src="/body-m.webp" alt="Example: man in sports shorts, front pose"><i class="ph-ok" aria-hidden="true">✓</i></figure><figure><img src="/body-f.webp" alt="Example: woman in sports wear, front pose"><i class="ph-ok" aria-hidden="true">✓</i></figure></div></div></div>';
      var cmpP=A.phCmp||'front', CL=ph[cmpP]||[];
      if(CL.length>=2) h+='<div class="bm-cmp"><b class="hh" style="font-size:17px">Before and now</b><div class="seg" role="group" aria-label="Pose">'+POS.map(function(p){ return '<button type="button" data-phc="'+p[0]+'" class="'+(cmpP===p[0]?'on':'')+'"><span>'+p[1]+'</span></button>'; }).join('')+'</div><div class="bm-two"><figure><img src="'+CL[0].s+'" alt=""><figcaption><span>First</span> · <span class="num">'+CL[0].d+'</span></figcaption></figure><figure><img src="'+CL[CL.length-1].s+'" alt=""><figcaption><span>Now</span> · <span class="num">'+CL[CL.length-1].d+'</span></figcaption></figure></div></div>';
      else h+='<p class="tiny" style="margin:0">When there are two photos of the same pose, you’ll see before and now side by side.</p>';
      h+='<p class="tiny" style="margin:0">🔒 <span>Photos stay only on this phone. They are not sent anywhere.</span></p>';
    }
    return h+'</div>';
  }
  function bodyBind(P){
    $$('[data-bmt]',P).forEach(function(b){ b.onclick=function(){ A.bmTab=b.dataset.bmt; renderApp(); }; });
    $$('[data-bmx]',P).forEach(function(b){ b.onclick=function(){ A.hl.sex=b.dataset.bmx; saveHL(); renderApp(); }; });
    var ad=$('#bmAdd'); if(ad) ad.onclick=function(){ try{ var bx0=JSON.parse(localStorage.getItem('myapri-body')||'null'); if(typeof MB!=='undefined'&&MB.user&&!(bx0&&bx0.hist&&bx0.hist.length)){ openMeas(); return; } }catch(x){} A.bmEdit=true; renderApp(); var l=document.querySelector('.bm-list'); if(l) l.scrollIntoView({block:'center'}); };
    $$('.bm-guide',P).forEach(function(d){ d.addEventListener('toggle',function(){ A.bmGuide=d.open; }); });
    $$('[data-bmu]',P).forEach(function(b){ b.onclick=function(){ setUnits('all',b.dataset.bmu==='cm'?'met':'imp'); renderApp(); }; });
    $$('[data-bms]',P).forEach(function(b){ b.onclick=function(){ var bm=bmLoad(), k=b.dataset.k, st=U.len==='cm'?0.5/2.54:0.25; bm.cur[k]=Math.max(1,Math.round((bm.cur[k]+st*(+b.dataset.bms))*100)/100); A.bmSel=k; renderApp(); }; });
    $$('[data-bmk],[data-bmrow]',P).forEach(function(g){ g.onclick=function(e){ if(e.target.closest('[data-bms]')) return; var k=g.dataset.bmk||g.dataset.bmrow; if(!k) return; A.bmSel=A.bmSel===k?null:k; renderApp(); }; });
    var sv=$('#bmSave'); if(sv) sv.onclick=function(){ var bm=bmLoad(), d=new Date(), ds=(d.getMonth()+1)+'/'+d.getDate()+'/'+d.getFullYear(); bm.hist.push({d:ds,v:JSON.parse(JSON.stringify(bm.cur))}); A.bmEdit=false; if(bm.hist.length>60) bm.hist.shift(); bmSave(); BODY.forEach(function(m){ m.v=bm.cur[m.k]; m.d=Math.round((bm.cur[m.k]-bm.start[m.k])*10)/10; }); renderApp(); toast('Measurements saved'); };
    $$('[data-phc]',P).forEach(function(b){ b.onclick=function(){ A.phCmp=b.dataset.phc; renderApp(); }; });
    $$('[data-php2]',P).forEach(function(b){ b.onclick=function(){ A.phPose=b.dataset.php2; renderApp(); }; });
    $$('[data-php]',P).forEach(function(inp){ inp.onchange=function(){ var f=inp.files&&inp.files[0], pos=inp.dataset.php; if(!f) return; if(f.size>10*1024*1024){ toast('The photo is larger than 10 MB'); return; } var rd=new FileReader(); rd.onload=function(){ var im=new Image(); im.onload=function(){ var W=600, sc=Math.min(1,W/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*sc); c.height=Math.round(im.height*sc); c.getContext('2d').drawImage(im,0,0,c.width,c.height);
        var ph=phLoad(), d=new Date(); (ph[pos]=ph[pos]||[]).push({d:(d.getMonth()+1)+'/'+d.getDate()+'/'+d.getFullYear(),s:c.toDataURL('image/jpeg',0.72)}); if(ph[pos].length>12) ph[pos].splice(1,1);
        try{ localStorage.setItem('myapri-photos',JSON.stringify(ph)); toast('Photo saved'); }catch(e){ ph[pos].pop(); toast('Not enough space on this phone for more photos'); } renderApp(); }; im.src=rd.result; }; rd.readAsDataURL(f); }; });
  }

  /* my Apricota → Delivery for a REAL customer (Armen 2026-12-12 «Երեք կետերն էլ ուղղիր»): program days, stop days and pauses come
     from Chef Apri (rpc apri_my_plan); a pause request goes to the team's list (rpc apri_pause_request → apri_kv myapri-pauses, pending). */
  function planLoad(){ if(window.APRI_PLAN_BUSY) return; window.APRI_PLAN_BUSY=1; window.APRI_PLAN_AT=Date.now(); var uid=MB.user&&MB.user.id;
    try{ mbClient(function(sb){ sb.rpc('apri_my_plan').then(function(x){ window.APRI_PLAN_BUSY=0; window.APRI_PLAN=(x.error||!x.data)?{linked:false,err:true}:x.data; window.APRI_PLAN_UID=uid; try{ hdrPlan(); }catch(e){} if((A.tab==='delivery'&&!A.focus)||A.tab==='orders'||(window.APRI_PLAN&&+window.APRI_PLAN.kcal>0)) renderApp(); },function(){ window.APRI_PLAN_BUSY=0; window.APRI_PLAN={linked:false,err:true}; window.APRI_PLAN_UID=uid; if(A.tab==='delivery'||A.tab==='orders') renderApp(); }); }); }catch(e){ window.APRI_PLAN_BUSY=0; window.APRI_PLAN={linked:false,err:true}; } }
  function pIso(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
  function pDate(s){ var m=String(s||'').match(/^(\d{4})-(\d\d)-(\d\d)/); return m?new Date(+m[1],+m[2]-1,+m[3]):null; }
  function dlvReal(P){
    var MO=['January','February','March','April','May','June','July','August','September','October','November','December'], WK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    function fd(d){ return WK[d.getDay()]+', '+MS[d.getMonth()]+' '+d.getDate(); }
    var L=window.APRI_PLAN; if(!L||window.APRI_PLAN_UID!==(MB.user&&MB.user.id)){ L=null; planLoad(); } else if(Date.now()-(window.APRI_PLAN_AT||0)>60000) planLoad();
    if(!L){ P.innerHTML='<div class="plist">'+trkCard()+'<div class="prow"><p class="tiny" style="margin:0">Loading…</p></div></div>'; return; }
    var TODAY=pDate(L.today)||new Date(new Date().toDateString()), tI=pIso(TODAY), linked=L.linked===true, dset={}, stop={}, list=[], pz=linked?(L.pauses||[]):[], pq={}, pend=null, used=0;
    if(linked){ (L.stop||[]).forEach(function(x){ stop[x]=1; }); var ds=(L.days||[]).slice();
      if(!ds.length&&pDate(L.start)&&pDate(L.end)){ for(var t=pDate(L.start),e=pDate(L.end),g=0; t<=e&&g<400; t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),g++) ds.push(pIso(t)); }
      ds.forEach(function(x){ if(!stop[x]) dset[x]=1; }); list=Object.keys(dset).sort(); }
    pz.forEach(function(p){ if(p.status==='pending'||p.status==='approved') used++; if(p.status==='pending'&&!pend) pend=p; var f=pDate(p.from); if(!f) return; for(var i=0;i<(+p.days||1)&&i<60;i++) pq[pIso(new Date(f.getFullYear(),f.getMonth(),f.getDate()+i))]=p.status; });
    var START=list.length?pDate(list[0]):null, END=list.length?pDate(list[list.length-1]):null, m0=START&&START<TODAY?START:TODAY, m1=END&&END>TODAY?END:TODAY;
    var a=m0.getFullYear()*12+m0.getMonth(), b=m1.getFullYear()*12+m1.getMonth()+(pend?1:0), cur=TODAY.getFullYear()*12+TODAY.getMonth();
    if(A.calR==null||A.calR<a||A.calR>b) A.calR=Math.max(a,Math.min(b,cur));
    var mY=Math.floor(A.calR/12), mM=A.calR%12, first=new Date(mY,mM,1), nd=new Date(mY,mM+1,0).getDate(), cells='';
    ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(function(w){ cells+='<span class="cw">'+w+'</span>'; });
    for(var k=0;k<first.getDay();k++) cells+='<span></span>';
    for(var dd=1; dd<=nd; dd++){ var x=pIso(new Date(mY,mM,dd)), cls='cd2';
      if(dset[x]) cls+=x<tI?' done':' up';
      if(stop[x]||pq[x]==='pending'||pq[x]==='approved') cls+=' stopq';
      if(x===tI) cls+=' today';
      if(list.length&&(x===list[0]||x===list[list.length-1])) cls+=' edge';
      cells+='<span class="'+cls+'"><span class="num">'+dd+'</span>'+(cls.indexOf('stopq')>=0?'<span class="sl">STOP</span>':'')+'</span>'; }
    var dayN=list.filter(function(x){ return x<=tI; }).length, left=list.filter(function(x){ return x>=tI; }).length, soon=pIso(new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+2)), opts=list.filter(function(x){ return x>=soon; }).slice(0,60);
    var conf=pz.filter(function(p){ return p.status==='approved'&&String(p.from)>=tI; });
    var box='';
    if(!linked) box='<div class="stopst"><b>No program days yet</b><br><span>Your program days appear here after our team confirms your order.</span></div><a class="btn btn-green" href="#order" style="width:100%">Choose a program</a>';
    else { conf.forEach(function(p){ box+='<div class="stopst"><b>Pause confirmed: '+(+p.days||1)+' days from '+fd(pDate(p.from))+'</b></div>'; });
      if(pend) box+='<div class="stopst"><b>Pause requested: '+(+pend.days||1)+' days from '+fd(pDate(pend.from))+'</b><br><span>Waiting for our team to confirm.</span>'+(pend.mine?'<br><button class="lnk" id="aStopCancel">Cancel request</button>':'')+'</div>';
      else if(used>=3) box+='<p class="tiny">You have used all 3 pauses for this program.</p>';
      else if(opts.length) box+='<button class="btn btn-green" id="aStopBtn" style="width:100%">Pause deliveries</button><p class="tiny">After deliveries start, a program can’t be cancelled. You can pause deliveries instead, up to 3 times: send the request at least 24 hours ahead and our team will confirm it. Paused days are added to the end of your program and must be used within 3 months of its start.</p>'; }
    P.innerHTML='<div class="plist">'+trkCard()+
      '<div class="prow" style="flex-direction:column;align-items:stretch;gap:10px"><div class="sumrow" style="align-items:center"><button class="calnav" id="aCalPrev" aria-label="Previous month"'+(A.calR>a?'':' disabled')+'>‹</button><b style="color:var(--ink)"><span>'+MO[mM]+'</span> '+mY+'</b><button class="calnav" id="aCalNext" aria-label="Next month"'+(A.calR<b?'':' disabled')+'>›</button></div>'+
        '<div class="cal">'+cells+'</div>'+
        '<div class="legend2"><span><i class="lg done"></i>Delivered</span><span><i class="lg up"></i>Coming</span><span><i class="lg today"></i>Today</span><span><i class="lg stopq"></i>Stop days</span></div></div>'+
      '<div class="prow" style="flex-direction:column;align-items:stretch;gap:8px">'+
        (linked&&list.length?'<div class="trow" style="background:#fff"><span><b>Program</b><br><span class="tsub"><span class="num">'+list.length+'</span> <span>days</span></span></span><span class="num tv"><span>Day</span> '+dayN+' / '+list.length+'</span><span></span></div>'+
        '<div class="trow" style="background:#fff"><span><b>Started</b></span><span class="num tv">'+fd(START)+'</span><span></span></div>'+
        '<div class="trow" style="background:#fff"><span><b>Ends</b><br><span class="tsub"><span class="num">'+left+'</span> <span>days left</span></span></span><span class="num tv">'+fd(END)+'</span><span></span></div>':'')+
        box+'</div>'+
      '<a class="btn btn-line" href="#order" style="width:100%">Renew program</a></div>';
    $('#aCalPrev').onclick=function(){ A.calR--; renderApp(); }; $('#aCalNext').onclick=function(){ A.calR++; renderApp(); };
    if($('#aStopBtn')) $('#aStopBtn').onclick=function(){ $('#sStopSel').innerHTML=opts.map(function(x){ return '<option value="'+x+'">'+fd(pDate(x))+'</option>'; }).join(''); A.pdays=3; $('#pDays').textContent=3; $('#sStopWhy').value=''; $('#stopSheet').hidden=false; };
    if($('#aStopCancel')) $('#aStopCancel').onclick=function(){ var bt=this; bt.disabled=true; mbClient(function(sb){ sb.rpc('apri_pause_cancel',{p_id:pend.id}).then(function(x){ if(x.error||x.data!==true){ bt.disabled=false; toast('Could not send. Please try again.'); return; } toast('Pause request cancelled'); window.APRI_PLAN_AT=0; planLoad(); }); }); };
  }
  var PZERR={too_soon:'Please choose a day at least 24 hours ahead.',already_pending:'You already have a pause request waiting for our team.',limit:'You have used all 3 pauses for this program.',not_linked:'We couldn’t find your program. Please call us.'};
  function trkCard(){
    var T=window.APRI_TRK, demo=!T||!T.linked, lg='en'; try{ lg=localStorage.getItem('myapri-lang')||'en'; }catch(x){}
    if(!window.APRI_TRK_AT||Date.now()-window.APRI_TRK_AT>60000){ window.APRI_TRK_AT=Date.now(); try{ mbClient(function(sb){ sb.auth.getSession().then(function(r){ if(!(r.data&&r.data.session)) return; sb.rpc('apri_my_delivery').then(function(x){ if(x.error||!x.data) return; window.APRI_TRK=x.data; if(A.tab==='delivery'&&!A.focus) renderApp(); }); }); }); }catch(e){} }
    if(demo&&MB.user) return '<div class="trk"><div class="trk-top"><div class="trk-t"><b>No deliveries yet</b><small>Your delivery tracker appears here after your first order.</small></div></div><a class="btn btn-green" href="#order" style="margin-top:10px">Choose a program</a></div>'; /* signed-in, no deliveries: no sample tracker (virtual testers 2026-12-12) */
    if(demo) T={linked:false,hist:{n:12,p20:1125,p50:1150,p80:1170},stop:{today:true,status:'assigned',planned:true,ahead:3,eta:'19:10'}};
    var h24=lg==='hy'||lg==='ru'||lg==='es';
    function fm(m){ m=Math.round(m); var H=Math.floor(m/60)%24, M=('0'+(m%60)).slice(-2); return h24? H+':'+M : ((H%12)||12)+':'+M+(H<12?' am':' pm'); }
    function eMin(e){ if(/\d{4}-\d\d-\d\dT/.test(String(e||''))){ var dd=new Date(e); if(!isNaN(dd)) return dd.getHours()*60+dd.getMinutes(); } var m=String(e||'').match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i); if(!m) return null; var H=+m[1]; if(m[3]){ H=H%12+(/pm/i.test(m[3])?12:0); } return H*60+(+m[2]); }
    var st=T.stop||{}, hs=T.hist||{}, step=1, title='', sub='', badge='';
    if(st.status==='delivered'){ step=4; var d=st.done_at?new Date(st.done_at):null; title='<span>Delivered</span>'+(d?' <span class="num">'+fm(d.getHours()*60+d.getMinutes())+'</span>':'')+' ✓'; }
    else if(st.today&&st.planned){ step=(st.ahead!=null&&st.ahead<=3)?3:2; var em=eMin(st.eta); title=em!=null?'<span>Expected around</span> <b class="num">'+fm(em)+'</b>':'<span>On the way</span>';
      if(st.ahead!=null) badge=st.ahead===0?'<span>You’re next</span>':'<span class="num">'+st.ahead+'</span> <span>'+(st.ahead===1?'stop before you':'stops before you')+'</span>'; }
    else { title='<span>Tonight, 3–10 pm</span>'; }
    if(hs.n>=3&&hs.p20!=null) sub='<span>Usually</span> <span class="num">'+fm(hs.p20)+'–'+fm(Math.max(hs.p80,hs.p20+10))+'</span> · <span>based on your last</span> <span class="num">'+hs.n+'</span> <span>deliveries</span>';
    var S=['Ready','On the way','Almost there','Delivered'];
    return '<div class="trk" aria-live="polite">'+(demo?'<span class="trk-demo">Sample</span>':'')+
      '<div class="trk-top"><div class="trk-t"><b>'+title+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'+(badge?'<span class="trk-b">'+badge+'</span>':'')+'</div>'+
      '<ol class="trk-s">'+S.map(function(x,i){ var c=i+1<step?'done':i+1===step?'now':''; return '<li class="'+c+'"'+(c==='now'?' aria-current="step"':'')+'><i></i><span>'+x+'</span></li>'; }).join('')+'</ol>'+
      '<small class="trk-f">Tomorrow’s bag · 5 meals + juice</small></div>';
  }
  function tcBlock(OR){
    var cur=OR.filter(function(o){return o.st==='a';})[0]||OR[0]; if(!cur) return '';
    var lg='en'; try{ lg=localStorage.getItem('myapri-lang')||'en'; }catch(x){}
    var loc={hy:'hy-AM',ru:'ru-RU',es:'es-ES'}[lg]||'en-US';
    function pd(t){ if(/^\d{4}-\d\d-\d\d$/.test(String(t))) return pDate(t); var d=new Date(t+', 2026'); return isNaN(d)?null:d; }
    function page(lbl,t,k){ var d=pd(t); if(!d) return '';
      var mo=apDate(d,loc,{month:'long'}), wd=apDate(d,loc,{weekday:'long'});
      return '<div class="tc"><span class="tc-lbl">'+lbl+'</span><div class="tc-pad" role="img" aria-label="'+apDate(d,loc,{month:'long',day:'numeric',weekday:'long'})+'"><i class="tc-rings" aria-hidden="true"></i><div class="tc-top">'+mo+'</div><div class="tc-pg" style="animation-delay:'+(k*0.18)+'s"><b class="num">'+d.getDate()+'</b><small>'+wd+'</small></div></div></div>'; }
    function flip(v,k){ return String(v).split('').map(function(c,j){ return '<span class="tcd" style="animation-delay:'+(0.35+k*0.12+j*0.08)+'s"><b class="num">'+c+'</b></span>'; }).join(''); }
    var act=cur.st==='a';
    return '<div class="tcbox"><div class="tc-head"><b>'+(act?'<span>Current program</span>':'<span>Last program</span>')+'</b><span class="tsub">'+cur.prog+' · '+cur.len+'</span></div>'+
      '<div class="tc-row">'+page('<span>Start</span>',cur.from,0)+page('<span>End</span>',cur.to,1)+'</div>'+
      '<div class="tc-row tc-flips">'+
        '<div class="tcf"><span class="tc-lbl"><span>Day</span></span><div class="tcw">'+flip(act?cur.done:cur.days,0)+'<em>/</em>'+flip(cur.days,1)+'</div></div>'+
        (cur.real?'':'<div class="tcf"><span class="tc-lbl"><span>Programs taken</span></span><div class="tcw">'+flip(OR.length,2)+'</div></div>')+
      '</div></div>';
  }
  var QFIELDS=[["sex", "Sex", "sel", {"m": "Male", "f": "Female"}, "body"], ["age", "Age", "num", null, "body"], ["ht", "Height", "len", null, "body"], ["wt", "Current weight", "wt", null, "body"], ["waist", "Waist", "len", null, "body"], ["neck", "Neck", "len", null, "body"], ["hips", "Hips", "len", null, "body"], ["bf", "Body fat % (if you know it)", "num", null, "body"], ["goal", "Goal", "sel", {"lose": "Lose weight", "keep": "Keep my weight", "gain": "Build muscle", "health": "Eat healthier"}, "goal"], ["tw", "Target weight", "wt", null, "goal"], ["pace", "Pace", "sel", {"slow": "Slow and easy", "steady": "Steady", "fast": "Faster"}, "goal"], ["act", "Activity", "sel", {"s": "Mostly sitting", "l": "Light, 1–3 workouts a week", "a": "Active, 3–5 workouts a week", "v": "Very active"}, "act"], ["job", "Your work", "sel", {"desk": "Desk work", "stand": "On my feet", "phys": "Physical work"}, "act"], ["wtype", "Workouts you do", "multi", {"walk": "Walking", "gym": "Gym", "run": "Running", "yoga": "Yoga", "sport": "Sports", "none": "None"}, "act"], ["cond", "Health conditions", "multi", {"dia": "Diabetes", "bp": "High blood pressure", "chol": "High cholesterol", "thy": "Thyroid", "kid": "Kidney", "heart": "Heart", "gut": "Stomach or digestion", "none": "None"}, "health"], ["medsTxt", "Medicines you take", "text", null, "health"], ["vit", "Vitamins or sports nutrition", "sel", {"no": "No", "yes": "Yes"}, "health"], ["vitTxt", "Which vitamins or supplements?", "text", null, "health"], ["allergy", "Allergies", "multi", {"nuts": "Nuts", "dairy": "Dairy", "gluten": "Gluten", "eggs": "Eggs", "sea": "Fish or seafood", "soy": "Soy", "none": "None"}, "health"], ["allergyTxt", "Other allergies", "text", null, "health"], ["cycle", "Your cycle", "sel", {"reg": "Regular", "irr": "Irregular", "meno": "Menopause"}, "women"], ["lastP", "First day of last period", "date", null, "women"], ["preg", "Pregnancy", "sel", {"no": "Not pregnant", "preg": "Pregnant", "bf": "Breastfeeding", "plan": "Planning a pregnancy"}, "women"], ["diet", "Diet", "sel", {"none": "No restrictions", "veg": "Vegetarian", "pesc": "Pescatarian", "lowc": "Low-carb", "gf": "Gluten-free"}, "food"], ["noeat", "Foods you don’t eat", "text", null, "food"], ["likes", "Favorite foods", "text", null, "food"], ["sweet", "Sweet cravings", "sel", {"rare": "Rarely", "some": "Sometimes", "often": "Often"}, "food"], ["wake", "Wake up", "time", null, "day"], ["sleep", "Go to sleep", "time", null, "day"], ["sleepQ", "Sleep quality", "sel", {"good": "Good", "ok": "Okay", "poor": "Poor"}, "day"], ["water", "Water a day", "sel", {"lt4": "Less than 4 glasses", "4to7": "4–7 glasses", "8p": "8 glasses or more"}, "day"], ["mealsNow", "Meals a day now", "sel", {"1-2": "1–2", "3": "3", "4-5": "4–5"}, "day"], ["snack", "Snacking", "sel", {"rare": "Rarely", "some": "Sometimes", "often": "Often"}, "day"], ["eatout", "Eating out", "sel", {"rare": "Rarely", "1-2": "1–2 times a week", "3p": "3+ times a week"}, "day"], ["alcohol", "Alcohol", "sel", {"never": "Never", "some": "Sometimes", "week": "Every week", "daily": "Daily"}, "day"], ["smoke", "Smoking", "sel", {"no": "No", "yes": "Yes"}, "day"], ["stress", "Stress level", "sel", {"low": "Low", "mid": "Medium", "high": "High"}, "day"], ["dietitian", "Would you like a dietitian consultation?", "sel", {"yes": "Yes", "no": "No"}, "final"], ["notes", "Notes for the kitchen", "text", null, "final"]], QSECT=[["body", "About you"], ["goal", "Your goal"], ["act", "Activity"], ["health", "Health"], ["women", "Women’s health"], ["food", "Food"], ["day", "Daily routine"], ["final", "Final questions"]];
  A.qv=[{n:1,date:'Oct 12, 2026 18:40',ini:'A.P.',d:{"sex": "m", "age": 35, "ht": 66, "wt": 180, "waist": 39, "neck": 15.5, "hips": 40, "bf": "", "goal": "lose", "tw": 160, "pace": "steady", "act": "l", "job": "desk", "wtype": ["walk"], "cond": ["none"], "medsTxt": "", "allergy": ["none"], "allergyTxt": "", "cycle": "reg", "lastP": "", "preg": "no", "diet": "none", "noeat": "Fish", "likes": "", "sweet": "some", "wake": "07:00", "sleep": "23:00", "sleepQ": "ok", "water": "4to7", "mealsNow": "3", "snack": "some", "eatout": "1-2", "alcohol": "some", "smoke": "no", "stress": "mid", "dietitian": "yes", "notes": ""}}];
  try{ var _qv=JSON.parse(localStorage.getItem('myapri-quest')||'null'); if(_qv&&_qv.length) A.qv=_qv; }catch(e){}
  var ringNoClick=false;
  A.rhide=['weight','workout','cycle']; try{ var _rh=JSON.parse(localStorage.getItem('myapri-rhide')||'null'); if(_rh) A.rhide=_rh; }catch(e){}
  function cycDay(){ try{ var c=A.hl.cyc, L=c.len||28, last=new Date(c.last+'T00:00:00'), d=Math.floor((((typeof MB!=='undefined'&&MB.user)?new Date(new Date().toDateString()):new Date(2026,9,29))-last)/864e5); return ((d%L)+L)%L+1; }catch(e){ return 1; } }
  var PROTF=[0.25,0.05,0.32,0.25,0.38];
  function protG(i){ return Math.round(MEALS[i][2]*(PROTF[i]||0.25)/4); }
  function protNow(){ var t=0; MEALS.forEach(function(m,i){ if(A.eaten[i]) t+=protG(i); }); return t; }
  function protTgt(){ var t=0; MEALS.forEach(function(m,i){ t+=protG(i); }); return t; }
  function kcalNow(){ var t=0; MEALS.forEach(function(m,i){ if(A.eaten[i]) t+=m[2]; }); return t; }
  try{ var _ro=JSON.parse(localStorage.getItem('myapri-rings')||'null'); if(_ro&&_ro.length) A.rord=_ro; }catch(e){}
  function saveRings(){ try{ localStorage.setItem('myapri-rings',JSON.stringify(A.rord)); }catch(e){} }
  document.addEventListener('touchmove',function(e){ if(A.drag) e.preventDefault(); },{passive:false});
  function bindDrag(b){
    b.addEventListener('contextmenu',function(e){ e.preventDefault(); });
    b.addEventListener('pointerdown',function(e){
      if(e.button>0) return;
      var sx=e.clientX, sy=e.clientY, k=b.dataset.h, started=false, mouse=e.pointerType==='mouse';
      var t=mouse?null:setTimeout(function(){ started=true; startDrag(k,b,sx,sy); },350);
      function mv(ev){
        var far=Math.abs(ev.clientX-sx)>6||Math.abs(ev.clientY-sy)>6;
        if(!started){
          if(mouse&&far){ started=true; startDrag(k,b,sx,sy); }
          else if(!mouse&&Math.abs(ev.clientX-sx)>12||!mouse&&Math.abs(ev.clientY-sy)>12){ clearTimeout(t); end(); return; }
          else return;
        }
        if(ev.cancelable) ev.preventDefault(); moveDrag(ev.clientX,ev.clientY);
      }
      function up(){ clearTimeout(t); if(started){ ringNoClick=true; setTimeout(function(){ ringNoClick=false; },250); stopDrag(); } end(); }
      function end(){ document.removeEventListener('pointermove',mv); document.removeEventListener('pointerup',up); document.removeEventListener('pointercancel',up); }
      document.addEventListener('pointermove',mv,{passive:false}); document.addEventListener('pointerup',up); document.addEventListener('pointercancel',up);
    });
    b.addEventListener('dragstart',function(e){ e.preventDefault(); });
    b.addEventListener('touchmove',function(e){ if(A.drag) e.preventDefault(); },{passive:false});
  }
  function startDrag(k,b,x,y){
    var r=b.getBoundingClientRect(), g=b.cloneNode(true); g.className='hl ghost'; g.style.width=r.width+'px'; document.body.appendChild(g);
    A.drag={k:k,g:g,dx:x-r.left,dy:y-r.top}; document.body.classList.add('ringdrag');
    b.classList.add('ph'); $$('#aHigh .hl').forEach(function(e){ e.classList.remove('xtra'); e.classList.add('wig'); }); $('#aRingMore').classList.add('open'); $('#aRingHint').hidden=false; if(navigator.vibrate) try{ navigator.vibrate(12); }catch(e){}
    moveDrag(x,y);
  }
  function moveDrag(x,y){
    var d=A.drag; if(!d) return; d.g.style.left=(x-d.dx)+'px'; d.g.style.top=(y-d.dy)+'px';
    d.g.style.display='none'; var el=document.elementFromPoint(x,y); d.g.style.display='';
    var over=el&&el.closest&&el.closest('#aHigh .hl'); if(!over) return; var ok=over.dataset.h; if(ok===d.k) return;
    var o=A.rord, from=o.indexOf(d.k), to=o.indexOf(ok); o.splice(from,1); o.splice(to,0,d.k);
    var box=$('#aHigh'), me=box.querySelector('[data-h="'+d.k+'"]'), tg=box.querySelector('[data-h="'+ok+'"]');
    if(me&&tg){ var after=!!(me.compareDocumentPosition(tg)&Node.DOCUMENT_POSITION_FOLLOWING); box.insertBefore(me, after ? tg.nextSibling : tg); }
  }
  function stopDrag(){ var d=A.drag; if(!d) return; d.g.remove(); A.drag=null; document.body.classList.remove('ringdrag'); A.ringOpen=true; saveRings(); renderApp(); toast('Order saved'); }
  function medTotal(){ var t=0; A.meds.forEach(function(m){ t+=m.n; }); return t; }
  function medDone(){ return Object.keys(A.taken).length; }
  function myReal(){ if(typeof QZ==='undefined'||!(QZ.weight||QZ.wkg)) return null; var met=QZ.units==='met';
    var lb=met?(+QZ.wkg)/0.45359:+QZ.weight; if(!lb) return null;
    var inch=met?(+QZ.hcm||0)/2.54:(+QZ.hft||0)*12+(+QZ.hin||0), tgt=met?((+QZ.tkg)?QZ.tkg/0.45359:0):(+QZ.target||0);
    var ac=stAcct(); return {lb:Math.round(lb*10)/10,inch:inch,tgt:Math.round(tgt*10)/10,name:(ac&&ac.name)||((QZ.first||'')+' '+(QZ.last||'')).trim()}; }
  /* calories only from believable answers (a height typed in the wrong box gave «104,750 kcal/day», Armen's iPad 2026-12-13) */
  function myKcalOk(R){ return !!R&&R.lb>=60&&R.lb<=700&&R.inch>=48&&R.inch<=96; }
  function myKcal(R){ if(!myKcalOk(R)) return 0; var kg=R.lb*0.4536, cm=R.inch*2.54, age=qzAge()||30, m=QZ.gender==='Male';
    var act=[1.2,1.375,1.55,1.725][Math.max(0,['Mostly sitting (office work)','Light: walks, 1–2 workouts a week','Active: 3–5 workouts a week','Very active: daily training'].indexOf(QZ.act))];
    var k=(10*kg+6.25*cm-5*age+(m?5:-161))*act; if(QZ.goal==='Lose weight'||(R.tgt&&R.tgt<R.lb)) k-=500; return Math.max(m?1500:1200,Math.round(k/50)*50); }
  /* ===== weight history (Armen 2026-12-12): ups and downs, key numbers, weekly «+ Add weight», edit or delete a wrong entry ===== */
  /* believable weights only (Armen 2026-12-15: a «1.9 kg» entry came from pressing − from 0) */
  function wOk(lb){ return lb>=44&&lb<=900; }
  function wLast(){ var L=(typeof MB!=='undefined'&&MB.user)?MB.wlog:A.wl; L=(L||[]).filter(function(x){ return x&&x.d&&wOk(+x.w); }).sort(function(a,b){ return a.d<b.d?-1:a.d>b.d?1:0; });
    if(L.length) return +L[L.length-1].w; var R=myReal(); if(R&&wOk(R.lb)) return R.lb; var w=(A.w||[]).filter(wOk); return w.length?w[w.length-1]:0; }
  /* quiz weight → today's entry in the weight history, once per new quiz value */
  function wFromQuiz(){ try{ var R=myReal(); if(!R||!wOk(R.lb)||QZ._wsync===R.lb) return; QZ._wsync=R.lb; try{ localStorage.setItem('myapri-quiz',JSON.stringify(QZ)); }catch(x){}
      var sg=typeof MB!=='undefined'&&MB.user, L=sg?(MB.wlog=MB.wlog||[]):(A.wl=A.wl||[]), td=sg?mbToday():wIso(new Date()), la=L[L.length-1];
      if(la&&la.d===td) la.w=R.lb; else L.push({d:td,w:R.lb}); A.w=(A.w||[]).filter(wOk); A.w.push(R.lb); if(A.w.length<2) A.w.unshift(R.lb); if(A.w.length>16) A.w.shift(); }catch(x){} }
  function wIso(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function wList(){ var signed=typeof MB!=='undefined'&&MB.user, L;
    if(signed){ L=MB.wlog=(MB.wlog||[]).filter(function(x){ return x&&x.d&&wOk(+x.w); }); }
    else { if(!A.wl){ var n=A.w.length; A.wl=A.w.map(function(w,i){ return {d:wIso(new Date(Date.now()-(n-1-i)*7*864e5)),w:w}; }); } L=A.wl;
      var lw=A.w[A.w.length-1]; if(L.length&&L[L.length-1].w!==lw){ var t=wIso(new Date()); if(L[L.length-1].d===t) L[L.length-1].w=lw; else L.push({d:t,w:lw}); } }
    L.sort(function(a,b){ return a.d<b.d?-1:a.d>b.d?1:0; }); return L; }
  function wCommit(){ var L=((typeof MB!=='undefined'&&MB.user)?MB.wlog:A.wl)||[]; L.sort(function(a,b){ return a.d<b.d?-1:a.d>b.d?1:0; }); if(L.length){ var ws=L.map(function(x){ return x.w; }).filter(wOk).slice(-16); if(!ws.length) ws=[wLast()||0]; A.w=ws.length>1?ws:[ws[0],ws[0]]; } try{ if(typeof MB!=='undefined'&&MB.user) mbSave(true); }catch(x){} renderApp(); }
  function wGoal(){ var R=myReal(); if(R&&R.tgt) return R.tgt; return (typeof MB!=='undefined'&&MB.user)?0:160; }
  /* Chrome and Android have no Armenian month/weekday names («M12 17» instead of «17 դեկտ», agent 2026-12-17): own names for hy */
  function apDate(d,loc,o){ if(String(loc).slice(0,2)!=='hy') return d.toLocaleDateString(loc,o);
    var m=d.getMonth(), w=d.getDay(), ML=['հունվար','փետրվար','մարտ','ապրիլ','մայիս','հունիս','հուլիս','օգոստոս','սեպտեմբեր','հոկտեմբեր','նոյեմբեր','դեկտեմբեր'], MS=['հունվ','փետր','մարտ','ապր','մայիս','հուն','հուլ','օգոստ','սեպտ','հոկտ','նոյ','դեկտ'],
      WL=['կիրակի','երկուշաբթի','երեքշաբթի','չորեքշաբթի','հինգշաբթի','ուրբաթ','շաբաթ'], WS=['Կիր','Երկ','Երք','Չրք','Հնգ','Ուրբ','Շբթ'];
    var wd=o.weekday?(o.weekday==='long'?WL:WS)[w]:'', mo=o.month?(o.month==='long'?ML[m]+(o.day?'ի':''):MS[m]):'', md=o.day?d.getDate()+(mo?' '+mo:''):mo;
    return md&&wd?md+', '+wd:md||wd; }
  function wFmtD(iso){ var d=new Date(iso+'T12:00:00'), l='en'; try{ l=localStorage.getItem('myapri-lang')||'en'; }catch(x){} try{ return apDate(d,{hy:'hy-AM',ru:'ru-RU',es:'es-US'}[l]||'en-US',{month:'short',day:'numeric'}); }catch(x){ return (d.getMonth()+1)+'/'+d.getDate(); } }
  function weightCard(){ var L=wList(), kg=wtK(), wv=A.wView||(function(){ try{ return localStorage.getItem('myapri-wview'); }catch(x){ return null; } })()||'list';
    if(!L.length) return '<div class="prow wcard" data-wcard="1"><div class="w-top"><b class="hh">Weight history</b><button type="button" class="btn btn-green w-add" data-wadd="1">+ <span>Add weight</span></button></div><p class="tsub">Weigh yourself once a week, on the same day, in the morning. Your history will appear here.</p></div>';
    var first=L[0], last=L[L.length-1], ch=last.w-first.w, g=wGoal(), R=myReal(), wk=Math.max(1,(new Date(last.d)-new Date(first.d))/(7*864e5)), avg=L.length>1?ch/wk:0;
    var bmi=R&&R.inch?703*last.w/(R.inch*R.inch):0, nxt=Math.ceil((new Date(last.d+'T12:00:00').getTime()+7*864e5-Date.now())/864e5);
    var vals=L.map(function(x){ return x.w; }).concat(g?[g]:[]), mx=Math.max.apply(null,vals)+1, mn=Math.min.apply(null,vals)-1, n=Math.max(1,L.length-1), Y=function(v){ return Math.round(14+(mx-v)/(mx-mn)*112); }, X=function(i){ return Math.round(14+i/n*292); };
    var svg='<svg viewBox="0 0 320 150" class="w-svg" role="img" aria-label="Weight chart">'+(g?'<line x1="14" x2="306" y1="'+Y(g)+'" y2="'+Y(g)+'" stroke="#FFC4A8" stroke-width="2" stroke-dasharray="6 6"/><text x="306" y="'+(Y(g)-6)+'" text-anchor="end" font-size="11" font-weight="700" fill="#C2410C">goal '+wtNum(g)+'</text>':'')+
      '<polyline fill="none" stroke="#2E9E91" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+L.map(function(x,i){ return X(i)+','+Y(x.w); }).join(' ')+'"/>'+
      L.map(function(x,i){ var up=i&&x.w>L[i-1].w; return '<circle cx="'+X(i)+'" cy="'+Y(x.w)+'" r="'+(i===L.length-1?6:3.5)+'" fill="'+(up?'#E0603A':'#2E9E91')+'"/>'; }).join('')+
      '<text x="14" y="146" font-size="11" fill="#4F5D59">'+wFmtD(first.d)+'</text><text x="306" y="146" text-anchor="end" font-size="11" fill="#4F5D59">'+wFmtD(last.d)+'</text></svg>';
    var st=function(lab,val,cls){ return '<div class="w-st'+(cls?' '+cls:'')+'"><span>'+lab+'</span><b class="num">'+val+'</b></div>'; };
    var stats='<div class="w-stats">'+st('<span>Now</span>',wtNum(last.w)+(kg?' kg':' lbs'))+st('<span>Start</span>',wtNum(first.w)+(kg?' kg':' lbs'))+st('<span>Total change</span>',fWtD(ch),ch<=0?'dn':'up')+
      (g?st('<span>To goal</span>',Math.abs(last.w-g)<0.1?'✓':fWtD(g-last.w)):'')+(L.length>1?st('<span>Average per week</span>',fWtD(avg),avg<=0?'dn':'up'):'')+(bmi?st('BMI',bmi.toFixed(1)):'')+'</div>';
    var rows=L.map(function(x,i){ var d=i?x.w-L[i-1].w:null; return '<li class="w-row"><span class="w-d">'+wFmtD(x.d)+'</span><b class="num">'+wtNum(x.w)+'</b><span class="w-ch '+(d==null?'':d>0.05?'up':d<-0.05?'dn':'eq')+'">'+(d==null?'<span>start</span>':(d>0.05?'▲ '+fWtD(d):d<-0.05?'▼ '+fWtD(d):'= 0'))+'</span><button type="button" class="w-ed" data-wed="'+x.d+'" aria-label="Edit '+wFmtD(x.d)+'">✎</button></li>'; }).reverse().join('');
    return '<div class="prow wcard" data-wcard="1"><div class="w-top"><b class="hh">Weight history</b><button type="button" class="btn btn-green w-add" data-wadd="1">+ <span>Add weight</span></button></div>'+
      '<p class="w-next">⏰ '+(nxt>0?'<span>Next weigh-in in</span> <b class="num">'+nxt+'</b> <span>days</span>':'<span>Time for this week’s weigh-in</span>')+'</p>'+stats+svg+
      '<p class="tsub" style="margin:0"><span>Weigh yourself once a week, on the same day, in the morning before breakfast.</span> <span>Small ups and downs (water, salt, cycle) are normal — look at the line over weeks.</span></p>'+
      '<div class="w-hh"><b class="hh" style="font-size:16px">History</b><div class="tabs" role="group" aria-label="History view"><button type="button" class="chip'+(wv==='list'?' on':'')+'" data-wview="list" aria-pressed="'+(wv==='list')+'"><span>List</span></button><button type="button" class="chip'+(wv==='cal'?' on':'')+'" data-wview="cal" aria-pressed="'+(wv==='cal')+'"><span>Calendar</span></button></div></div>'+
      (wv==='cal'? wCal(L) : '<ul class="w-list">'+rows+'</ul>')+'</div>'; }
  /* weight history as a month calendar (Armen 2026-12-13): tap a day with a weight to edit it, an empty past day to add one */
  function wLang(){ try{ return localStorage.getItem('myapri-lang')||'en'; }catch(x){ return 'en'; } }
  function wCal(L){ var lg=wLang(), loc={hy:'hy-AM',ru:'ru-RU',es:'es-US'}[lg]||'en-US', last=L[L.length-1], today=wIso(new Date());
    if(!A.wMon) A.wMon=(last?last.d:today).slice(0,7);
    var y=+A.wMon.slice(0,4), m=+A.wMon.slice(5,7)-1, first=new Date(y,m,1,12), dim=new Date(y,m+1,0).getDate(), sun=lg==='en', off=sun?first.getDay():(first.getDay()+6)%7;
    var byD={}; L.forEach(function(x,i){ byD[x.d]={w:x.w,p:i?L[i-1].w:null}; });
    var MN={hy:['Հունվար','Փետրվար','Մարտ','Ապրիլ','Մայիս','Հունիս','Հուլիս','Օգոստոս','Սեպտեմբեր','Հոկտեմբեր','Նոյեմբեր','Դեկտեմբեր'],ru:['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'],es:['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'],en:['January','February','March','April','May','June','July','August','September','October','November','December']}, title=(MN[lg]||MN.en)[m]+' '+y;
    var wd=[]; for(var i=0;i<7;i++){ var dd=new Date(2024,0,(sun?7:1)+i,12); try{ wd.push(apDate(dd,loc,{weekday:'short'})); }catch(x){ wd.push(''); } }
    var minM=(L.length?L[0].d:today).slice(0,7), maxM=today.slice(0,7);
    var cells=''; for(var k=0;k<off;k++) cells+='<span class="wc-e" aria-hidden="true"></span>';
    for(var d=1;d<=dim;d++){ var iso=y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0'), e=byD[iso], fut=iso>today, cls='wc'+(iso===today?' wc-t':'');
      if(e){ var ch=e.p==null?0:e.w-e.p, dir=ch>0.05?'up':ch<-0.05?'dn':'eq';
        cells+='<button type="button" class="'+cls+' wc-has '+dir+'" data-wed="'+iso+'"><span class="wc-n">'+d+'</span><span class="vh"> '+wFmtD(iso)+'</span><b class="num">'+wtNum(e.w)+'</b><span class="vh">'+(wtK()?' kg':' lbs')+'</span><i aria-hidden="true">'+(dir==='up'?'▲':dir==='dn'?'▼':'')+'</i></button>'; }
      else if(fut) cells+='<span class="'+cls+' wc-f"><span class="wc-n">'+d+'</span></span>';
      else cells+='<button type="button" class="'+cls+'" data-wnew="'+iso+'"><span class="wc-n">'+d+'</span><span class="vh"> '+wFmtD(iso)+'</span></button>'; }
    return '<div class="w-cal"><div class="wc-h"><button type="button" class="calnav" data-wmon="-1" aria-label="Previous month"'+(A.wMon<=minM?' disabled':'')+'>‹</button><b class="wc-ti">'+title+'</b><button type="button" class="calnav" data-wmon="1" aria-label="Next month"'+(A.wMon>=maxM?' disabled':'')+'>›</button></div>'+
      '<div class="wc-g">'+wd.map(function(x){ return '<span class="wc-wd" aria-hidden="true">'+x+'</span>'; }).join('')+cells+'</div>'+
      '<p class="tsub" style="margin:0"><span>Tap a day to add or change the weight.</span></p></div>'; }
  document.addEventListener('click',function(ev){ var b=ev.target.closest&&ev.target.closest('[data-wview],[data-wmon],[data-wnew]'); if(!b) return; ev.preventDefault();
    if(b.dataset.wview){ A.wView=b.dataset.wview; try{ localStorage.setItem('myapri-wview',A.wView); }catch(x){} renderApp(); return; }
    if(b.dataset.wmon){ var y=+A.wMon.slice(0,4), m=+A.wMon.slice(5,7)-1+(+b.dataset.wmon), d=new Date(y,m,1,12); A.wMon=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'); renderApp(); var c=document.querySelector('.w-cal'); if(c) c.scrollIntoView({block:'nearest'}); return; }
    if(b.dataset.wnew) wDialog(null,b.dataset.wnew); });
  function wDialog(iso,newD){ var L=wList(), e=iso?L.filter(function(x){ return x.d===iso; })[0]:null, kg=wtK(), d=document.getElementById('wDlg');
    if(!d){ d=document.createElement('dialog'); d.id='wDlg'; d.className='w-dlg'; d.setAttribute('aria-labelledby','wDlgH'); document.body.appendChild(d); }
    var today=wIso(new Date());
    d.innerHTML='<form method="dialog" id="wDlgF" novalidate><h2 id="wDlgH">'+(e?'Edit weight':'Add weight')+'</h2>'+
      '<label class="f"><span>Date</span><input type="date" id="wDlgD" max="'+today+'" value="'+(e?e.d:(newD||today))+'" required></label>'+
      '<label class="f"><span>'+(kg?'Weight (kg)':'Weight (lbs)')+'</span><input type="number" id="wDlgW" step="0.1" min="'+(kg?20:45)+'" max="'+(kg?320:700)+'" inputmode="decimal" value="'+(e?wtNum(e.w):'')+'" required></label>'+
      '<p class="qerr" id="wDlgE" role="alert" hidden></p><div class="w-db"><button type="submit" class="btn btn-green">Save</button><button type="button" class="btn btn-line" data-wclose="1">Cancel</button></div>'+
      (e&&L.length>1?'<button type="button" class="lnk w-del" data-wdel="1">Delete this entry</button>':'')+'</form>';
    var f=d.querySelector('form');
    f.onsubmit=function(ev){ ev.preventDefault(); var dt=f.querySelector('#wDlgD').value, v=parseFloat(f.querySelector('#wDlgW').value), lb=kg?v/0.4536:v, er=f.querySelector('#wDlgE');
      if(!dt||dt>today||!(lb>=45&&lb<=700)){ er.innerHTML='<span>Please enter a date (not in the future) and a real weight.</span>'; er.hidden=false; return; }
      lb=Math.round(lb*10)/10; var L2=wList(); if(e){ var ix=L2.indexOf(e); if(ix>=0) L2.splice(ix,1); }
      var same=L2.filter(function(x){ return x.d===dt; })[0]; if(same) same.w=lb; else L2.push({d:dt,w:lb});
      d.close(); wCommit(); toast(e?'Weight updated ✓':'Weight saved ✓'); };
    d.onclick=function(ev){ if(ev.target===d||ev.target.closest('[data-wclose]')){ d.close(); return; } if(ev.target.closest('[data-wdel]')&&e){ var L3=wList(), ix=L3.indexOf(e); if(ix>=0) L3.splice(ix,1); d.close(); wCommit(); toast('Entry deleted'); } };
    if(d.showModal) d.showModal(); else d.setAttribute('open',''); setTimeout(function(){ var w=d.querySelector('#wDlgW'); if(w) w.focus(); },30); }
  document.addEventListener('click',function(ev){ var b=ev.target.closest&&ev.target.closest('[data-wadd],[data-wed]'); if(!b) return; ev.preventDefault(); wDialog(b.dataset.wed||null); });
  /* «I don’t eat» (Armen 2026-12-13): by dish (QZ.nodish) and by ingredient (QZ.foods, the same list as the questionnaire). Saved with the
     questionnaire (qzSave → account), so our team sees it in the customer card. */
  function neCount(){ return (Array.isArray(QZ.foods)?QZ.foods.length:0)+(Array.isArray(QZ.nodish)?QZ.nodish.length:0); }
  function neRender(P){ var tab=A.neTab||'dish', nd=Array.isArray(QZ.nodish)?QZ.nodish:[], nf=Array.isArray(QZ.foods)?QZ.foods:[];
    var row=function(key,val,thumb,name,on){ return '<button type="button" class="fdrow'+(on?' on':'')+'" data-ne="'+key+'" data-v="'+qzEsc(val)+'" aria-pressed="'+on+'">'+thumb+'<span class="fdn">'+name+'</span><span class="fdck" aria-hidden="true"></span></button>'; };
    var list;
    if(tab==='dish'){ var G={}, ord=['b','soup','salad','meat','grain','fish','veg','s','fruit','nuts'];
      DISHES.forEach(function(x){ var c=catOf(x); (G[c]=G[c]||[]).push(x); });
      list=ord.filter(function(c){ return G[c]; }).map(function(c){ return '<div class="fdgrp"><div class="fdcat">'+CATN[c]+'</div>'+G[c].map(function(x){ var im=DIMG[x[6]]||'';
        return row('d',x[0],'<span class="fdimg" aria-hidden="true">'+(im?'<img src="'+im+'" alt="" loading="lazy" decoding="async">':'🍽')+'</span>',x[0],nd.indexOf(x[0])>=0); }).join('')+'</div>'; }).join('');
    } else {
      list=PRODUCTS.map(function(g){ return '<div class="fdgrp"><div class="fdcat">'+g.c+'</div>'+g.items.map(function(it){ return row('f',it.v,fdThumb(it),it.v,nf.indexOf(it.v)>=0); }).join('')+'</div>'; }).join('');
    }
    P.innerHTML='<div class="plist"><div class="prow ne-box"><b class="hh">Foods I don’t eat</b><span class="tsub">Mark what we should leave out of your meals. Our team checks it and adds it to your plan.</span>'+
      '<div class="tabs ne-t" role="group" aria-label="Choose by"><button type="button" class="chip'+(tab==='dish'?' on':'')+'" data-net="dish" aria-pressed="'+(tab==='dish')+'"><span>By dish</span> <span class="num ne-c" id="neCd">'+(nd.length||'')+'</span></button><button type="button" class="chip'+(tab==='ing'?' on':'')+'" data-net="ing" aria-pressed="'+(tab==='ing')+'"><span>By ingredient</span> <span class="num ne-c" id="neCi">'+(nf.length||'')+'</span></button></div>'+
      '<label class="vh" for="neQ">Search</label><input id="neQ" type="search" placeholder="Search" autocomplete="off" value="'+qzEsc(A.neQ||'')+'">'+
      '<div class="fdlist ne-list" id="neList">'+list+'<p class="tiny" id="neNone" hidden style="text-align:center">Nothing found.</p></div>'+
      (QZ.foodsAll&&!neCount()?'<p class="tiny" style="margin:0">Your questionnaire says you eat everything. Marking something here changes that.</p>':'')+'</div></div>';
    var flt=function(){ var q=(($('#neQ')||{}).value||'').trim().toLowerCase(), any=false; A.neQ=q;
      $$('#neList .fdgrp').forEach(function(g){ var vis=0; $$('.fdrow',g).forEach(function(r){ var ok=!q||r.textContent.toLowerCase().indexOf(q)>=0||r.dataset.v.toLowerCase().indexOf(q)>=0; r.hidden=!ok; if(ok) vis++; }); g.hidden=!vis; if(vis) any=true; });
      $('#neNone').hidden=any; };
    $('#neQ').oninput=flt; if(A.neQ) flt();
    $$('[data-net]',P).forEach(function(b){ b.onclick=function(){ A.neTab=b.dataset.net; neRender(P); }; });
    $$('#neList [data-ne]',P).forEach(function(b){ b.onclick=function(){ var k=b.dataset.ne==='d'?'nodish':'foods', v=b.dataset.v, arr=Array.isArray(QZ[k])?QZ[k].slice():[], i=arr.indexOf(v);
      if(i>=0) arr.splice(i,1); else arr.push(v); QZ[k]=arr; if(arr.length) QZ.foodsAll=false; qzSave();
      var on=i<0; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);
      var cd=$('#neCd'), ci=$('#neCi'); if(cd) cd.textContent=(QZ.nodish||[]).length||''; if(ci) ci.textContent=(QZ.foods||[]).length||'';
      var rg=document.querySelector('#aHigh [data-h="noeat"]'); if(rg){ var n=neCount(), inn=rg.querySelector('.in'); if(inn&&inn.firstChild) inn.firstChild.textContent=String(n); var c=rg.querySelector('.c'); if(c){ var t=document.createElement('div'); t.innerHTML=ring(Math.min(1,n/10),'#FF8466'); var old=c.querySelector('svg'); if(old&&t.firstChild) c.replaceChild(t.firstChild,old); } }
      }; });
  }
  function myGoalK(){ if(typeof MB!=='undefined'&&MB.user){ var PL=window.APRI_PLAN; if(!PL||window.APRI_PLAN_UID!==MB.user.id){ try{ planLoad(); }catch(x){} } else if(+PL.kcal>0) return +PL.kcal; } var R=myReal(); return (R&&myKcal(R))||1700; }
  function aMD(d){ return (d.getMonth()+1)+'/'+d.getDate(); }
  function PROGCLEAN(P){ /* signed-in customer: example charts stay hidden until we build them from the customer's own data (virtual testers 2026-12-11) */
    if(!(typeof MB!=='undefined'&&MB.user)) return; var RRp=myReal(), hasBody=false; try{ var bx=JSON.parse(localStorage.getItem('myapri-body')||'null'); hasBody=!!(bx&&bx.hist&&bx.hist.length); }catch(x){}
    P.querySelectorAll('[data-demo]').forEach(function(el){ var k=el.dataset.demo; if(k==='cal'||(k==='tgt'&&!(RRp&&RRp.inch))||(k==='wt'&&!(RRp&&(A.w||[]).length>2))) el.hidden=true; });
    /* real cards built from the customer's own data */ var pl0=P.querySelector('.plist'), add=function(html){ var d=document.createElement('div'); d.className='prow'; d.style.cssText='flex-direction:column;align-items:stretch;gap:10px'; d.innerHTML=html; if(pl0) pl0.appendChild(d); return d; };
    var PLk=window.APRI_PLAN&&window.APRI_PLAN_UID===MB.user.id&&+window.APRI_PLAN.kcal; if(PLk>0) add('<b class="hh">🔥 <span>Your daily calories</span></b><b class="num" style="font-size:28px;color:var(--ink)">'+PLk.toLocaleString('en-US')+' <span style="font-size:16px">kcal</span></b><span class="tsub">Approved for you by our team. Your meals are planned around this number.</span>');
    var WL=(MB.wlog||[]).filter(function(x){ return x&&x.w>0; }).slice(-30);
    var LG=MB.log||{}, days=[]; for(var di=6;di>=0;di--){ var dd=new Date(Date.now()-di*864e5), k=dd.toISOString().slice(0,10); days.push({d:['Su','Mo','Tu','We','Th','Fr','Sa'][dd.getDay()],m:(LG[k]&&LG[k].meals)||0,wt:(LG[k]&&LG[k].water)||0}); }
    if(days.some(function(x){ return x.m||x.wt; })) add('<b class="hh">Last 7 days</b><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center">'+days.map(function(x){ return '<div><div class="num" style="font-weight:800">'+x.m+'/5</div><div class="tsub">🍽</div><div class="num" style="font-weight:700">'+x.wt+'</div><div class="tsub">💧</div><div class="tsub" style="font-weight:700">'+x.d+'</div></div>'; }).join('')+'</div><span class="tsub">Meals eaten and glasses of water each day.</span>');
    if(RRp&&RRp.inch){ var hi=RRp.inch, lo=Math.round(18.5*hi*hi/703), hi2=Math.round(24.9*hi*hi/703), ft=Math.floor(hi/12), inn=Math.round(hi-ft*12);
      add('<b class="hh">Your healthy targets</b><span class="tsub"><span>Based on your height</span> <span class="num">'+(U.len==='cm'?Math.round(hi*2.54)+' cm':ft+'′'+inn+'″')+'</span> <span>and health guidelines</span></span><div class="trow"><span><b>Healthy weight</b><br><span class="tsub">BMI 18.5–24.9</span></span><span class="num tv">'+(wtK()?Math.round(lo*0.4536)+'–'+Math.round(hi2*0.4536)+' kg':lo+'–'+hi2+' lbs')+'</span><span></span></div><div class="trow"><span><b>Waist</b><br><span class="tsub">less than half your height</span></span><span class="num tv">&lt; '+(U.len==='cm'?Math.round(hi*2.54/2)+' cm':Math.round(hi/2)+'″')+'</span><span></span></div>'); }
    if(!hasBody){ var eb=document.createElement('div'); eb.className='prow'; eb.style.cssText='flex-direction:column;align-items:stretch;gap:10px'; eb.innerHTML='<b class="hh">Your progress will appear here</b><span class="tsub">Log your weight and this week’s measurements — we’ll draw your charts from your own numbers.</span><button type="button" class="btn btn-green" id="aMeasFirst">Add this week’s measurements</button>'; var pl=P.querySelector('.plist'), wc=pl&&pl.querySelector('[data-wcard]'); if(pl) pl.insertBefore(eb,wc?wc.nextSibling:pl.firstChild); eb.querySelector('#aMeasFirst').onclick=function(){ openMeas(); }; } }
  function myPersonal(){ unitsFromQuiz(); var R=myReal(); if(!R){ if(typeof MB!=='undefined'&&MB.user){ $('#aRing').setAttribute('stroke-dashoffset','283'); $('#aPct').textContent='0%'; $('#aNow').textContent='–'; $('#aDelta').textContent=''; $('#aGoal').textContent=''; $('#aWeek').textContent='Fill in the questionnaire to see your progress'; $('#aPlanD').hidden=true; $('#aSince').textContent='Start'; $('#aLost').textContent='–'; $('#aSpark').innerHTML='';
      var O=admOrders(), o=O[O.length-1]; $('#aLeft').textContent='–'; $('#aStreak').textContent='–'; $('#aBmi').textContent='–'; if(!o) $('#aBio').innerHTML='<span>No program yet</span>'; hdrPlan(); } return; } var w=A.w, now=w[w.length-1], tgt=R.tgt, lost=w[0]-now, gl=tgt&&w[0]>tgt? w[0]-tgt : 0, pct=gl?Math.max(0,Math.min(1,lost/gl)):0;
    $('#aRing').setAttribute('stroke-dashoffset',(283*(1-pct)).toFixed(0)); $('#aPct').textContent=Math.round(pct*100)+'%';
    if(tgt) wt2('#aGoal','goal '+wtNum(tgt),wtOther(tgt)); else $('#aGoal').textContent=''; $('#aWeek').textContent= lost>0? '↘ '+fWtD(-lost) : wtNum(0); $('#aPlanD').hidden=true; $('#aSince').textContent='Start';
    if(tgt) $('#aLost').textContent=wtNum(Math.max(0,now-tgt)); else $('#aLost').innerHTML='<a href="#quiz" data-qgo="target" style="font-size:.62em;font-weight:800">Set goal</a>'; lostL(tgt?now-tgt:0);
    var vals=w.concat(tgt?[tgt]:[]), mx=Math.max.apply(null,vals)+2, mn=Math.min.apply(null,vals)-2, n=Math.max(1,w.length-1), Y=function(v){ return Math.round(4+(mx-v)/(mx-mn)*52); };
    var pts=w.map(function(v,i){ return [Math.round(i/n*192)+4, Y(v)]; });
    $('#aSpark').innerHTML=(tgt?'<line x1="4" x2="196" y1="'+Y(tgt)+'" y2="'+Y(tgt)+'" stroke="#FFC4A8" stroke-width="2" stroke-dasharray="5 5"/>':'')+'<polyline fill="none" stroke="#2E9E91" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+pts.map(function(p){return p.join(',');}).join(' ')+'"/><circle cx="'+pts[pts.length-1][0]+'" cy="'+pts[pts.length-1][1]+'" r="4.5" fill="#2E9E91"/>';
    if(R.name) $('#aName').textContent=R.name; try{ nameFix(); }catch(x){}
    var O=admOrders(), o=O[O.length-1], kc=myKcal(R), bio, left='–', nxt='–', endD='–';
    if(o){ var days=o.days||((+(String(o.prog).match(/(\d) week/)||[0,1])[1])*7), parts=String(o.prog).split(' · ');
      bio=parts.map(function(x){ return '<span>'+qzEsc(x)+'</span>'; }).join(' · ')+' · ';
      if(o.status==='confirmed'&&o.start){ var st=new Date(o.start+'T12:00:00'), dn=Math.floor((Date.now()-st)/864e5)+1;
        if(dn<1){ bio+='<span>Starts</span> <span class="num">'+fmtD(o.start)+'</span>'; left=days; nxt=aMD(st); } else { bio+='<span>Day</span> <span class="num">'+Math.min(dn,days)+'</span>'; left=Math.max(0,days-dn); if(left>0) nxt=aMD(new Date(Date.now()+864e5)); }
        endD=aMD(new Date(st.getTime()+(days-1)*864e5)); }
      else if(o.status==='proposed'){ bio+='<span>Proposed start</span> <span class="num">'+fmtD(o.start)+'</span>'; left=days; }
      else { bio+='<span>Starts</span> <span class="num">'+fmtD(o.req)+'</span> <span>(waiting for confirmation)</span>'; left=days; }
    } else bio='<span>No program yet</span>';
    $('#aBio').innerHTML=bio+(kc?' · <span class="num">'+kc.toLocaleString('en-US')+'</span> <span>kcal/day</span>':' · <a href="#quiz" style="font-weight:800">Check your height and weight</a>');
    $('#aLeft').textContent=left; $('#aStreak').textContent=nxt; $('#aBmi').textContent=endD; hdrPlan(); }
  /* header numbers from the customer's real Chef Apri days (apri_my_plan) — also for customers who never ordered on the site */
  function hdrPlan(){ if(typeof MB==='undefined'||!MB.user) return; var L=window.APRI_PLAN; if(!L||window.APRI_PLAN_UID!==MB.user.id){ planLoad(); return; } if(!L.linked) return;
    var stop={}; (L.stop||[]).forEach(function(x){ stop[x]=1; }); var ds=(L.days||[]).slice(); if(!ds.length&&pDate(L.start)&&pDate(L.end)){ for(var t=pDate(L.start),e=pDate(L.end),g=0;t<=e&&g<400;t=new Date(t.getFullYear(),t.getMonth(),t.getDate()+1),g++) ds.push(pIso(t)); }
    var list=ds.filter(function(x){ return !stop[x]; }).sort(), tI=L.today||pIso(new Date()); if(!list.length) return; var fut=list.filter(function(x){ return x>=tI; }), dn=list.length-fut.length+(fut[0]===tI?1:0);
    $('#aLeft').textContent=fut.length; $('#aStreak').textContent=fut.length?aMD(pDate(fut[0])):'–'; $('#aBmi').textContent=aMD(pDate(list[list.length-1]));
    var bio=$('#aBio'); if(bio&&/No program yet|Ծրագիր դեռ չկա|Программы пока нет|Aún sin programa/.test(bio.textContent)) bio.innerHTML=dn>0?'<span>Day</span> <span class="num">'+dn+' / '+list.length+'</span>':'<span>Starts</span> <span class="num">'+aMD(pDate(list[0]))+'</span>'; }

  /* dish ratings: 1–5 stars and ♥ favorites. Saved on this device and, when signed in, in the database (apri_dish_rate);
     the admin sees every dish's average in Menu ratings. Today's dish names are a sample rotation until the Chef Apri menu is linked. */
  var RT={}; try{ RT=JSON.parse(localStorage.getItem('myapri-rates')||'{}')||{}; }catch(x){}
  var RTsynced=false, RTsel='all', RTall=true; /* all dishes shown at once (Armen 2026-12-12) */
  function rtSave(){ try{ localStorage.setItem('myapri-rates',JSON.stringify(RT)); }catch(x){} }
  function rtToday(){ var d=new Date(), n=Math.floor((d-new Date(d.getFullYear(),0,1))/864e5), by=function(t,sk){ var L=DISHES.filter(function(x){ return x[1]===t; }), LP=L.filter(phOf); if(LP.length) L=LP; return L.length?L[(n*3+sk)%L.length][0]:''; };
    return [by('b',0),by('f',0)||'Fresh fruit',by('l',0),by('s',1+(n%3)),by('d',0)]; }
  function rtStars(name,v){ var h='<div class="rt-st" role="group" aria-label="Rate '+qzEsc(name)+'">'; for(var i=1;i<=5;i++) h+='<button type="button" data-rs="'+i+'" data-rd="'+qzEsc(name)+'" aria-pressed="'+(v>=i)+'" aria-label="'+i+' of 5 stars"'+(v>=i?' class="on"':'')+'>★</button>'; return h+'</div>'; }
  function rtCards(TD){
    /* rate our menu: grouped by kind of dish, the same groups as the menu on the website (Armen 2026-12-11) */
    var AM=window.APRI_MENU||null, sel=RTsel, L=[];
    if(AM){ L=AM.DISHES.filter(function(x){ return sel==='all'||AM.catOf(x)===sel||(sel==='hy'&&x[4])||(AM.CATX[x[0]]||[]).indexOf(sel)>=0||(sel==='meat'&&x[1]!=='b'&&x[1]!=='s'&&/^(ch|bf|tu)$/.test(x[3])); }); L=L.filter(AM.phOf).concat(L.filter(function(x){ return !AM.phOf(x); })); if(AM.spread) L=AM.spread(L); }
    var show=L; /* posters: every dish of the group (Armen 2026-12-12) */
    var chips=AM?'<div class="rt-chips" role="group" aria-label="Dish groups">'+AM.MF.map(function(f){ return '<button type="button" class="rt-chip'+(f[0]===sel?' on':'')+'" data-rc="'+f[0]+'" aria-pressed="'+(f[0]===sel)+'"><span>'+f[1]+'</span></button>'; }).join('')+'</div>':'';
    var rows=show.length?'<div class="rt-grid">'+show.map(function(x,k){ var d=x[0], r=RT[d]||{}, ph=AM.phOf(x), id='rtd'+k;
      return '<article class="rt-po">'+(ph?'<button type="button" class="rt-zb rt-pimg" aria-label="Photo: '+qzEsc(d)+'"><img src="'+ph+'" alt="'+qzEsc(d)+'" loading="lazy"><span class="rt-zi" aria-hidden="true">⤢</span></button>':'<div class="rt-pimg rt-p0" aria-hidden="true">🍽</div>')+
        '<div class="rt-pb"><b class="rt-pn">'+qzEsc(d)+'</b><div class="rt-pa"><button type="button" class="rt-rate'+(r.s?' on':'')+'" data-ropen="'+id+'" aria-haspopup="dialog">'+(r.s?'<span class="num" aria-label="'+r.s+' of 5 stars">'+'★'.repeat(r.s)+'</span>':'★ <span>Rate</span>')+'</button><button type="button" class="rt-fav'+(r.f?' on':'')+'" data-rf="'+qzEsc(d)+'" aria-pressed="'+!!r.f+'" aria-label="Favorite: '+qzEsc(d)+'">'+(r.f?'♥':'♡')+'</button></div></div>'+
        '<dialog class="rt-dlg" id="'+id+'" aria-labelledby="'+id+'h"><button type="button" class="rt-dx" data-rclose="1" aria-label="Close">×</button>'+(ph?'<img src="'+ph+'" alt="" loading="lazy" decoding="async">':'')+'<p class="rt-dq"><span>How do you like this dish?</span></p><h4 id="'+id+'h">'+qzEsc(d)+'</h4>'+rtStars(d,r.s||0)+'</dialog></article>'; }).join('')+'</div>':'';
    var tail='';
var favs=Object.keys(RT).filter(function(k){ return RT[k]&&RT[k].f; }).sort();
    return '<section class="rt-card" aria-labelledby="rtH"><h3 id="rtH">⭐ <span>Our menu · rate the dishes</span></h3><p class="rt-sub"><span>Your stars help us keep the best dishes and replace the ones you don’t like.</span> <span>Tap a photo to enlarge it.</span></p>'+chips+(rows||'<p class="rt-sub"><span>No dishes in this group yet.</span></p>')+tail+'</section>'+
      '<section class="rt-card rt-favs" aria-labelledby="rtF"><h3 id="rtF">♥ <span>My favorite dishes</span></h3>'+(favs.length?'<ul class="rt-fl">'+favs.map(function(k){ var r=RT[k]; return '<li><b>'+qzEsc(k)+'</b>'+(r.s?'<span class="num" aria-label="'+r.s+' of 5 stars">'+'★'.repeat(r.s)+'</span>':'')+'<button type="button" class="rt-x" data-rf="'+qzEsc(k)+'" aria-pressed="true" aria-label="Remove from favorites: '+qzEsc(k)+'">×</button></li>'; }).join('')+'</ul>':'<p class="rt-sub"><span>Tap ♡ next to a dish to save it here.</span></p>')+'</section>'; }
  function rtPut(d){ var r=RT[d]||{}; rtSave(); try{ mbClient(function(sb){ sb.auth.getSession().then(function(q){ var ses=q.data&&q.data.session; if(!ses) return;
      if(!r.s&&!r.f){ sb.from('apri_dish_rate').delete().eq('uid',ses.user.id).eq('dish',d).then(function(){}); return; }
      sb.from('apri_dish_rate').upsert({uid:ses.user.id,dish:d,stars:r.s||null,fav:!!r.f,updated_at:new Date().toISOString()}).then(function(){}); }); }); }catch(x){} }
  function rtBind(P){ /* one listener per panel (was {once:true} on every render: stacked or used up, so stars sometimes did nothing — virtual testers 2026-12-11) */ if(P.__rtB) return; P.__rtB=1; P.addEventListener('click',function(e){ var o=e.target.closest&&e.target.closest('[data-ropen],[data-rclose]'); if(o&&P.contains(o)){ if(o.dataset.ropen){ var dg=document.getElementById(o.dataset.ropen); if(dg){ dg.showModal?dg.showModal():dg.setAttribute('open',''); var f1=dg.querySelector('[data-rs]'); if(f1) f1.focus(); } } else { var dg2=o.closest('dialog'); if(dg2) dg2.close(); } return; }
      if(e.target.tagName==='DIALOG'&&e.target.classList.contains('rt-dlg')){ e.target.close(); return; }
      var c=e.target.closest&&e.target.closest('[data-rc],[data-rmore]'); if(c&&P.contains(c)){ if(c.dataset.rc){ RTsel=c.dataset.rc; RTall=false; } else RTall=!RTall; var k=c.dataset.rc?'[data-rc="'+c.dataset.rc+'"]':'[data-rmore]'; renderApp(); setTimeout(function(){ var f=document.querySelector(k); if(f) f.focus(); },0); return; }
      var b=e.target.closest&&e.target.closest('[data-rs],[data-rf]'); if(!b||!P.contains(b)) return;
      if(b.dataset.rs){ var d=b.dataset.rd, v=+b.dataset.rs, r=RT[d]=RT[d]||{}; r.s=(r.s===v)?0:v; rtPut(d); renderApp(); if(r.s) toast('Thanks! '+'★'.repeat(r.s)); }
      else { var d2=b.dataset.rf, r2=RT[d2]=RT[d2]||{}; r2.f=!r2.f; rtPut(d2); renderApp(); toast(r2.f?'Added to favorites ♥':'Removed from favorites'); }
      setTimeout(function(){ var f=document.querySelector('[data-rd="'+(b.dataset.rd||'').replace(/"/g,'\\"')+'"][data-rs="'+b.dataset.rs+'"],.rt-fav[data-rf="'+(b.dataset.rf||'').replace(/"/g,'\\"')+'"]'); if(f) f.focus(); },0); }); }
  function rtSync(){ if(RTsynced) return; RTsynced=true; try{ mbClient(function(sb){ sb.auth.getSession().then(function(q){ if(!(q.data&&q.data.session)) return;
      sb.from('apri_dish_rate').select('dish,stars,fav').then(function(x){ if(x.error||!x.data) return; var ch=false; x.data.forEach(function(row){ var r=RT[row.dish]||{}; if(r.s!==(row.stars||0)||!!r.f!==!!row.fav){ RT[row.dish]={s:row.stars||0,f:!!row.fav}; ch=true; } });
        /* ratings made on this device before signing in go up to the database */
        Object.keys(RT).forEach(function(k){ if(!x.data.some(function(r){ return r.dish===k; })&&(RT[k].s||RT[k].f)) rtPut(k); });
        if(ch){ rtSave(); if(A.tab==='today') renderApp(); } }); }); }); }catch(x){} }
  function renderApp(){
    try{ unitsFromQuiz(); }catch(x){} var RR=myReal(); if(RR&&A.realW!==RR.lb){ A.realW=RR.lb; wFromQuiz(); } var Wv=(A.w||[]).filter(wOk); if(!Wv.length){ var wl0=wLast(); A.w=wl0?[wl0,wl0]:[0,0]; } else if(Wv.length!==A.w.length) A.w=Wv.length>1?Wv:[Wv[0],Wv[0]];
    var w=A.w, now=w[w.length-1], lost=w[0]-now, pct=Math.max(0,Math.min(1,lost/20));
    $('#aRing').setAttribute('stroke-dashoffset',(283*(1-pct)).toFixed(0));
    $('#aPct').textContent=Math.round(pct*100)+'%';
    $('#aNow').textContent=wtNum(now); $('#aUnit').textContent = U.wt==='lb'?'lbs':U.wt==='kg'?'kg':wtK()?'kg · '+f1(now)+' lbs':'lbs · '+f1(now*0.4536)+' kg';
    wt2('#aDelta',wtK()?sgn(-lost*0.4536)+' kg':sgn(-lost)+' lbs',wtOther(-lost,true));
    $('#aLost').textContent=wtNum(Math.max(0,now-160)); lostL(now-160); $('#aStreak').textContent=aMD(new Date(Date.now()+864e5)); $('#aBmi').textContent=aMD(new Date(Date.now()+12*864e5));
    wt2('#aGoal','goal '+wtNum(160),wtOther(160)); $('#aWeek').textContent='↘ '+fWtD(-1.8); 
    var mx=182,mn=158, pts=w.map(function(v,i){return [Math.round(i/Math.max(1,w.length-1)*192)+4, Math.round(4+(mx-v)/(mx-mn)*52)];}), gy=Math.round(4+(mx-160)/(mx-mn)*52);
    $('#aSpark').innerHTML='<line x1="4" x2="196" y1="'+gy+'" y2="'+gy+'" stroke="#FFC4A8" stroke-width="2" stroke-dasharray="5 5"/><polyline fill="none" stroke="#2E9E91" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+pts.map(function(p){return p.join(',');}).join(' ')+'"/><circle cx="'+pts[pts.length-1][0]+'" cy="'+pts[pts.length-1][1]+'" r="4.5" fill="#2E9E91"/>';
    myPersonal();
    var eatenN=A.eaten.slice(0,5).filter(Boolean).length;
    var H=[
      {k:'water',n:'Water',v:A.water+'/'+waterGoal(),s:'glasses',p:A.water/waterGoal(),c:'#2E9E91'},
      {k:'noeat',n:'I don’t eat',v:String(neCount()),s:'excluded',p:Math.min(1,neCount()/10),c:'#FF8466'},
      {k:'kcal',n:'Calories',v:kcalNow().toLocaleString('en-US'),s:'of '+myGoalK().toLocaleString('en-US'),p:kcalNow()/myGoalK(),c:'#3FB6A8'},
      {k:'steps',n:'Steps',v:(A.steps/1000).toFixed(1)+'k',s:'of 8k',p:A.steps/8000,c:'#2E9E91'},
      {k:'sleep',n:'Sleep',v:sleepH()+'h',s:'of 8h',p:sleepH()/8,c:'#FFC4A8'},
      {k:'mind',n:'Mind',v:((A.hl&&A.hl.tip)||0)+1,s:'of 30',p:(((A.hl&&A.hl.tip)||0)+1)/30,c:'#8E7CC3'},
      {k:'meds',n:'Medicines',v:medDone()+'/'+medTotal(),s:'today',p:medTotal()?medDone()/medTotal():0,c:'#FF8466'},
      {k:'measure',n:'Body',v:fLenD(-1.5),s:'waist',p:.6,c:'#2E9E91'},
      {k:'weight',n:'Weight',v:wtNum(A.w[A.w.length-1]),s:wtK()?'kg':'lbs',p:.47,c:'#1F8075'},
      {k:'workout',n:'Workouts',v:'1/'+((A.hl&&A.hl.wdays)?A.hl.wdays.length:3),s:'this week',p:1/Math.max(1,(A.hl&&A.hl.wdays)?A.hl.wdays.length:3),c:'#3FB6A8'},
      {k:'cycle',n:'Cycle',v:cycDay(),s:'day',p:cycDay()/28,c:'#FF8466'},
      {k:'calc',n:'Calculator',v:'BMI',s:'',p:0,c:'#1F8075'}
    ];
    if(MB.user){ /* signed-in customer: rings show only their own numbers, never the example's (Armen's screenshot 2026-12-12) */ var RR0=myReal(), WL0=(MB.wlog||[]).filter(function(x){ return x&&x.w>0; }), bx0=null; try{ bx0=JSON.parse(localStorage.getItem('myapri-body')||'null'); }catch(x){}
      H.forEach(function(h){
        if(h.k==='measure'){ var ws=bx0&&bx0.start&&bx0.start.waist, wc=bx0&&bx0.cur&&bx0.cur.waist; if(ws&&wc){ var dd=Math.round((wc-ws)*10)/10; h.v=dd===0?(U.len==='cm'?'0 cm':'0″'):fLenD(dd); h.p=Math.min(1,Math.abs(dd)/3); } else { h.v='—'; h.s=''; h.p=0; } }
        if(h.k==='weight'){ if(WL0.length){ var lw=WL0[WL0.length-1].w, fw=WL0[0].w; h.v=wtNum(lw); h.p=(RR0&&RR0.tgt&&fw!==RR0.tgt)?Math.max(0,Math.min(1,(fw-lw)/(fw-RR0.tgt))):0; } else { h.v='—'; h.s=''; h.p=0; } }
        if(h.k==='workout'){ var nd=(A.hl&&A.hl.wdays)?A.hl.wdays.length:0; h.v=nd?String(nd):'—'; h.s=nd?'days a week':''; h.p=nd/7; }
      });
      if(!(A.hl&&A.hl.women)) H=H.filter(function(h){ return h.k!=='cycle'; });
    }
    var HM={}; H.forEach(function(h){ HM[h.k]=h; });
    if(A.rord){ var ri=A.rord.indexOf('recipe'); if(ri>=0) A.rord[ri]='mind'; var rp=A.rord.indexOf('protein'); if(rp>=0) A.rord[rp]='calc'; var rm2=A.rord.indexOf('meals'); if(rm2>=0) A.rord[rm2]='noeat'; } var hm2=A.rhide.indexOf('meals'); if(hm2>=0) A.rhide[hm2]='noeat'; /* Meals ring became «I don’t eat» (Armen 2026-12-13) */ var hp=A.rhide.indexOf('protein'); if(hp>=0) A.rhide.splice(hp,1); /* Protein ring became the BMI calculator (Armen 2026-12-13) */ var hi=A.rhide.indexOf('recipe'); if(hi>=0) A.rhide[hi]='mind';
    var all=(A.rord||[]).filter(function(k){ return HM[k]; }); H.forEach(function(h){ if(all.indexOf(h.k)<0) all.push(h.k); }); A.rord=all; A.ringAll=H;
    var ord=all.filter(function(k){ return A.rhide.indexOf(k)<0; });
    var showAll=A.ringOpen||!!A.drag;
    $('#aHigh').innerHTML=ord.map(function(k,ix){ var h=HM[k]; return '<button class="hl'+(!showAll&&ix>=4?' xtra':'')+(A.focus===k?' sel':'')+'" data-h="'+h.k+'" aria-pressed="'+(A.focus===k)+'"><span class="c">'+ring(h.p,h.c)+'<span class="in">'+h.v+'<small>'+h.s+'</small></span></span>'+h.n+'</button>'; }).join('');
    var rm=$('#aRingMore'); rm.classList.toggle('open',showAll); rm.setAttribute('aria-expanded',showAll); rm.setAttribute('aria-label',showAll?'Show less':'Show more'); rm.hidden=ord.length<=4&&!A.ringOpen;
    $('#aRingHint').hidden=!showAll;
    $$('#aHigh .hl').forEach(function(b){ bindDrag(b); b.onclick=function(){ if(ringNoClick){ ringNoClick=false; return; } var k=b.dataset.h;
      A.focus = A.focus===k ? null : k; navPush(); renderApp(); if(A.focus) $('#aTabs').scrollIntoView({behavior:'smooth',block:'start'}); }; });
    $$('#aTabs button').forEach(function(b){ var on=b.dataset.tab===A.tab&&!A.focus; b.classList.toggle('on',on); b.setAttribute('aria-selected',on); });
    var P=$('#aPanel'), realTab=A.tab, FOC={noeat:['__noeat'],quest:['__q'],meals:['today'],meds:['health',1],workout:['health',5],cycle:['health',6],weight:['progress',0],measure:['progress',1],calc:['__calc'],kcal:['progress',3]};
    if(A.focus){ A.tab = FOC[A.focus] ? FOC[A.focus][0] : '__ring'; }
    if(A.tab==='__ring'){
      P.innerHTML='<div class="plist"><div class="prow hcard" id="ringBox"></div></div>';
      var RB=$('#ringBox');
      if(A.focus==='mind'){
        var MQ=MINDQ, HLm=A.hl, td=HLm.tip||0, q=MQ[td%MQ.length]; HLm.ans=HLm.ans||{}; var an=HLm.ans[td];
        RB.innerHTML='<div class="mindq"><span class="eyebrow">Question of the day</span><b class="hh" style="font-size:19px">'+q[0]+'</b>'+
          '<div class="chips">'+q[1].map(function(o,i){ return '<button type="button" class="chip mini-chip'+(an===i?' on':'')+'" data-ans="'+i+'">'+o+'</button>'; }).join('')+'</div>'+
          (an!=null?'<div class="alert"><span>'+q[2]+'</span></div>':'')+'<p class="tiny" style="margin:0">Your answers stay private on your phone.</p></div>'+
          '<div class="prow hcard" style="background:var(--peach-soft);padding:14px"><div class="sumrow" style="align-items:center"><b class="hh" style="font-size:17px">Tip of the day</b><span class="num tsub"><span>Day</span> '+(td+1)+' / 30</span></div>'+
          '<p style="margin:0;font-size:16px;color:var(--ink);font-weight:600">'+TIPS_EN[td]+'</p>'+
          '<div class="sumrow" style="align-items:center"><button class="calnav" id="mTipPrev" aria-label="Previous tip"'+(td?'':' disabled')+'>‹</button><div class="tipbar"><i style="width:'+Math.round((td+1)/30*100)+'%"></i></div><button class="calnav" id="mTipNext" aria-label="Next tip"'+(td<29?'':' disabled')+'>›</button></div>'+
          '<button class="btn btn-peach" id="mSos" style="width:100%">I want something sweet</button>'+
          (HLm.sos?'<ol class="sos"><li>Drink a big glass of water.</li><li>Wait 10 minutes. Cravings pass.</li><li>Take a 5-minute walk or stretch.</li><li>Still hungry? Eat your snack: fruit, nuts or a protein bar.</li></ol>':'')+'</div>'+
          '<b class="hh" style="font-size:17px">Good to know</b><div class="arts">'+MINDA.map(function(a){ return '<details class="art"><summary>'+a[0]+'</summary><p>'+a[1]+'</p></details>'; }).join('')+'</div>'+
          '<div class="trow" style="background:#fff;grid-template-columns:1fr auto"><span class="tsub" style="font-size:14px">Need to talk? Our dietitian and team are here for you.</span><button class="btn btn-green" id="mTalk" style="min-height:40px;padding:0 14px;font-size:13px">Message our team</button></div>';
        $$('[data-ans]',RB).forEach(function(b){ b.onclick=function(){ HLm.ans[td]=+b.dataset.ans; saveHL(); renderApp(); }; });
        $('#mTipPrev').onclick=function(){ if(HLm.tip>0){ HLm.tip--; saveHL(); renderApp(); } };
        $('#mTipNext').onclick=function(){ if(HLm.tip<29){ HLm.tip++; saveHL(); renderApp(); } };
        $('#mSos').onclick=function(){ HLm.sos=!HLm.sos; saveHL(); renderApp(); };
        $('#mTalk').onclick=function(){ toast('Call us: (515) 522-5555'); };
      } else if(A.focus==='recipe'){
        RB.innerHTML='<div class="recimg"><img src="'+DIMG.chicken_asparagus+'" alt="Chicken breast with asparagus"></div><span class="eyebrow">Recipe of the day · free</span><b class="hh">Chicken breast with asparagus</b>'+
          '<div class="legend2"><span>20 min</span><span>2 servings</span><span>High protein</span></div>'+
          '<ol class="sos"><li>Season the chicken breast with salt, pepper and a little olive oil.</li><li>Grill or pan-cook 5–6 minutes on each side.</li><li>Steam the asparagus for 4 minutes.</li><li>Slice the chicken and serve with lemon.</li></ol>';
      } else { habTarget=RB; habK=A.focus; habBody(); habTarget=null; }
    } else if(A.tab==='today'){
      var TD=rtToday();
      P.innerHTML=''; /* the 5 meal tiles were replaced by posters of all our dishes (Armen 2026-12-12) */
      P.insertAdjacentHTML('beforeend',rtCards(TD)); rtBind(P); rtSync();
    } else if(A.tab==='progress'){
      var big=w.map(function(v,i){return [Math.round(i/Math.max(1,w.length-1)*300)+10, Math.round(10+(mx-v)/(mx-mn)*120)];}), gy2=Math.round(10+(mx-160)/(mx-mn)*120);
      var M=BODY, H_IN=66, waist=M[3].v, hips=M[4].v, whr=waist/hips, whtrMax=H_IN/2;
      var lo=Math.round(18.5*H_IN*H_IN/703), hi=Math.round(24.9*H_IN*H_IN/703);
      function chk(ok){ return ok?'<span class="badge b-act">✓</span>':'<span class="badge b-end">→</span>'; }
      var big2=U.len==='both';
      var svg='<div class="vbox"><img src="'+VIT+'" alt="" class="vimg"><svg viewBox="0 0 750 740" class="vover" role="img" aria-label="Body measurements on the figure">'+
        '<circle cx="377.8" cy="369.2" r="360.9" fill="none" stroke="#1D4D48" stroke-width="2.6"/><rect x="81" y="137.5" width="585.5" height="592.5" fill="none" stroke="#1D4D48" stroke-width="2.6"/>'+
        M.map(function(m){ var ring, ex=m.cx, ey=m.cy;
          if(!m.hw){ ring='<ellipse cx="'+m.cx+'" cy="'+m.cy+'" rx="9" ry="18" fill="none" stroke="#FF8466" stroke-width="5"/>'; ex=m.cx+9; }
          else { ring='<ellipse cx="'+m.cx+'" cy="'+m.cy+'" rx="'+(m.hw+5)+'" ry="'+Math.max(6,m.hw*0.2)+'" fill="rgba(255,107,74,.14)" stroke="#FF8466" stroke-width="5"/>'; ex=m.side==='R'?m.cx+m.hw+5:m.cx-m.hw-5; }
          var R=m.side==='R', lx=R?742:8, ty=m.hw?ey:ey-40, an=R?'end':'start';
          return ring+'<polyline points="'+ex+','+ey+' '+(ex+(R?40:-40))+','+ty+' '+lx+','+ty+'" fill="none" stroke="#2E9E91" stroke-width="2.5"/>'+
            '<text x="'+lx+'" y="'+(ty-10)+'" text-anchor="'+an+'" class="cvv'+(big2?' sm':'')+'">'+fLen(m.v)+'</text>'+
            '<text x="'+lx+'" y="'+(ty+24)+'" text-anchor="'+an+'" class="cll"><tspan>'+m.k+'</tspan><tspan> · '+fLenD(m.d)+'</tspan></text>';
        }).join('')+'</svg></div>';
      var list=M.map(function(m){return '<div class="bc4"><div class="bci">'+ICONS[m.k]+'</div><div class="bct"><span>'+m.k+'</span><small>'+HINTS[m.k]+'</small><b class="num">'+fLen(m.v)+'</b><em class="num">'+fLenD(m.d)+'</em></div></div>';}).join('');
      var C=A.cal, target=myGoalK(), maxC=Math.max(2400,target+500), today=MEALS.reduce(function(t,m,i){return t+(A.eaten[i]?m[2]:0);},0)+A.extra;
      var bars=C.map(function(c,i){var h=Math.round(c.kcal/maxC*120), over=c.kcal>target;return '<div class="cb"><span class="num cv'+(over?' over':'')+'">'+c.kcal.toLocaleString('en-US')+'</span><span class="bar2'+(over?' over':'')+'" style="height:'+h+'px"></span><span class="cd">'+c.d+'</span></div>';}).join('');
      var ty=150-Math.round(target/maxC*120);
      P.innerHTML='<div class="plist">'+
        weightCard()+
        bodyCard()+
        '<div class="prow" data-demo="tgt" style="flex-direction:column;align-items:stretch;gap:10px"><b style="color:var(--ink)">Your healthy targets</b><span style="font-size:13px;color:var(--muted)">Based on your height (5 ft 6 in) and health guidelines</span>'+
          '<div class="trow"><span><b>Healthy weight</b><br><span class="tsub">BMI 18.5–24.9</span></span><span class="num tv">'+(wtK()?Math.round(lo*0.4536)+'–'+Math.round(hi*0.4536)+' kg':lo+'–'+hi+' lbs')+'</span>'+chk(now<=hi)+'</div>'+
          '<div class="trow"><span><b>Waist</b><br><span class="tsub">less than half your height</span></span><span class="num tv">&lt; '+fLen(whtrMax)+'</span>'+chk(waist<whtrMax)+'</div>'+
          '<div class="trow"><span><b>Waist (men)</b><br><span class="tsub">WHO: lower health risk</span></span><span class="num tv">&lt; '+fLen(37)+'</span>'+chk(waist<37)+'</div>'+
          '<div class="trow"><span><b>Waist-to-hip ratio</b><br><span class="tsub">WHO, men</span></span><span class="num tv">&lt; 0.90</span><span class="num" style="font-weight:800;color:var(--ink)">'+whr.toFixed(2)+'</span></div>'+
          '<p style="margin:0;font-size:13px;color:var(--muted)">Neck, chest, arm, thigh and calf have no health standard. We track them to show your progress.</p></div>'+
        '<div class="prow" data-demo="cal" style="flex-direction:column;align-items:stretch;gap:12px"><div class="sumrow"><b style="color:var(--ink)">Calories · last 7 days</b><span class="num" style="font-size:13px;color:var(--muted)"><span>Target</span> 1,700</span></div>'+
          '<div class="cchart"><span class="tline" style="top:'+ty+'px"></span>'+bars+'</div>'+
          '<div class="alert"><b>Why your weight went up on Mon</b><br><span>On Sun you ate 2,150 kcal, 450 more than your target. The next morning your weight was up 0.4 lbs.</span></div>'+
          '<div class="trow" style="background:#fff"><span><b>Today</b><br><span class="tsub">eaten so far</span></span><span class="num tv">'+today.toLocaleString('en-US')+' / '+target.toLocaleString('en-US')+' kcal</span><button class="btn btn-peach" id="aExtra" style="min-height:40px;padding:0 14px;font-size:13px">+ Extra food</button></div>'+
        '</div></div>';
      PROGCLEAN(P); bodyBind(P); if($('#aMeasBtn')) $('#aMeasBtn').onclick=openMeas;
      $('#aExtra').onclick=function(){ A.extra+=250; renderApp(); toast('Added 250 kcal'); };
    } else if(A.tab==='orders'){
      /* Armen 2026-12-22: customers see their program (dates, days) but never what they paid, per program or in total.
         The program comes from Chef Apri (rpc apri_my_plan), the same days as the header. (Before: sample orders with prices.) */
      var PL=window.APRI_PLAN;
      if(typeof MB!=='undefined'&&MB.user&&(!PL||window.APRI_PLAN_UID!==MB.user.id)){ planLoad(); P.innerHTML='<div class="plist"><p class="tiny" style="margin:0">…</p></div>'; }
      else {
        var stp={}, ds=[]; if(PL&&PL.linked){ (PL.stop||[]).forEach(function(x){ stp[x]=1; }); ds=(PL.days||[]).slice(); if(!ds.length&&pDate(PL.start)&&pDate(PL.end)){ for(var t1=pDate(PL.start),e1=pDate(PL.end),g1=0;t1<=e1&&g1<400;t1=new Date(t1.getFullYear(),t1.getMonth(),t1.getDate()+1),g1++) ds.push(pIso(t1)); } }
        if(!(typeof MB!=='undefined'&&MB.user)&&!ds.length){ for(var g2=-15;g2<13;g2++){ var t2=new Date(); t2=new Date(t2.getFullYear(),t2.getMonth(),t2.getDate()+g2); ds.push(pIso(t2)); } } /* agent 2026-12-23: guest example = the same sample program as the header (4 weeks, day 16, 12 days left), not «No program yet» */
        var lst=ds.filter(function(x){ return !stp[x]; }).sort(), tI=(PL&&PL.today)||pIso(new Date());
        if(!lst.length){ P.innerHTML='<div class="plist"><div class="prow" style="display:block"><b class="hh" style="display:block">No program yet</b><span class="tsub" style="display:block;margin-top:4px">When your program starts, its dates and days appear here.</span></div><a class="btn btn-peach" href="#order" style="width:100%">Choose a program</a></div>'; }
        else { var fu=lst.filter(function(x){ return x>=tI; }), dn=lst.length-fu.length+(fu[0]===tI?1:0), act=fu.length>0;
          var cur={real:1,prog:'Apricota',len:'<span>'+lst.length+' '+(lst.length===1?'day':'days')+'</span>',from:lst[0],to:lst[lst.length-1],done:Math.max(0,Math.min(dn,lst.length)),days:lst.length,st:act?'a':'c'};
          P.innerHTML='<div class="plist">'+tcBlock([cur])+'<a class="btn btn-peach" href="#order" style="width:100%">Renew program</a></div>'; }
      }
    } else if(A.tab==='__noeat'){ neRender(P);
    } else if(A.tab==='__calc'){
      /* BMI + ideal weight + body fat (muscle) calculator for anyone (Armen 2026-12-13). Nothing is saved.
         Ideal weight = average of Devine, Robinson, Miller, Hamwi. With neck/waist(/hips) the US Navy tape formula gives body fat %,
         and the goal weight keeps the person's lean (muscle) mass: lean / (1 − 18% men, 25% women; ACE fitness/average line). */
      var CC=A.calc=A.calc||(function(){ try{ var o=JSON.parse(localStorage.getItem('myapri-calc')||'null'); if(o&&typeof o==='object') return o; }catch(x){} var o2={m:wtK(),sex:(A.hl&&A.hl.sex)==='f'?'f':(QZ.gender==='Female'?'f':'m')}; try{ var R0=myReal(), lb0=wLast(); if(R0&&R0.inch>=48&&R0.inch<=96){ o2.cm=Math.round(R0.inch*2.54); o2.ft=Math.floor(R0.inch/12); o2.inch=Math.round((R0.inch%12)*10)/10; } if(lb0){ o2.lb=Math.round(lb0*10)/10; o2.kg=Math.round(lb0*0.4536*10)/10; } }catch(x){} return o2; })(), L=CC.m?'cm':'in',
        inp=function(id,lab,v,mx){ return '<label class="bmi-f" for="'+id+'"><span>'+lab+'</span><input id="'+id+'" type="number" inputmode="decimal" min="0" max="'+mx+'" step="any" value="'+(v==null?'':v)+'"></label>'; };
      P.innerHTML='<div class="plist"><div class="prow bmi-box">'+
        '<b class="hh">BMI calculator</b><span class="tsub">Check the body mass index of anyone: you, family or friends.</span>'+
        '<div class="bmi-sw"><div class="tabs bmi-u" role="group" aria-label="Sex"><button type="button" class="chip'+(CC.sex==='m'?' on':'')+'" data-bs="m" aria-pressed="'+(CC.sex==='m')+'"><span>Man</span></button><button type="button" class="chip'+(CC.sex==='f'?' on':'')+'" data-bs="f" aria-pressed="'+(CC.sex==='f')+'"><span>Woman</span></button></div>'+
        '<div class="tabs bmi-u" role="group" aria-label="Units"><button type="button" class="chip'+(CC.m?'':' on')+'" data-bu="0" aria-pressed="'+!CC.m+'"><span>lbs · ft</span></button><button type="button" class="chip'+(CC.m?' on':'')+'" data-bu="1" aria-pressed="'+!!CC.m+'"><span>kg · cm</span></button></div></div>'+
        '<div class="bmi-in">'+(CC.m? inp('bmCm','Height, cm',CC.cm,272)+inp('bmKg','Weight, kg',CC.kg,450)
                                    : inp('bmFt','Height, ft',CC.ft,8)+inp('bmIn','Height, in',CC.inch,11.9)+inp('bmLb','Weight, lbs',CC.lb,1000))+'</div>'+
        '<div class="bmi-lv"><span class="bmi-lt" id="bmLvL">Muscle level</span><div class="tabs bmi-u bmi-lvc" role="group" aria-labelledby="bmLvL">'+[['0','Low'],['1','Average'],['2','Athletic'],['3','Very muscular']].map(function(x){ var on=String(CC.lv==null?1:CC.lv)===x[0]; return '<button type="button" class="chip'+(on?' on':'')+'" data-lv="'+x[0]+'" aria-pressed="'+on+'"><span>'+x[1]+'</span></button>'; }).join('')+'</div></div>'+
        '<details class="bmi-more"'+(CC.open?' open':'')+'><summary><span>For an exact result: body fat or 2–3 measurements</span></summary>'+
          '<p class="tiny" style="margin:6px 0 10px">BMI does not see muscle. With these tape measurements we estimate body fat and your goal weight keeps your muscle.</p>'+
          '<div class="bmi-in">'+inp('bmBf','Body fat % from a smart scale or InBody',CC.bfs,70)+'</div><p class="tiny" style="margin:8px 0">Or measure with a tape:</p>'+
          '<div class="bmi-in">'+inp('bmNeck',CC.m?'Neck, cm':'Neck, in',CC.neck,CC.m?80:31)+inp('bmWaist',CC.m?'Waist at the navel, cm':'Waist at the navel, in',CC.waist,CC.m?250:98)+
          (CC.sex==='f'?inp('bmHip',CC.m?'Hips, cm':'Hips, in',CC.hip,CC.m?250:98):'')+'</div></details>'+
        '<div id="bmiOut" class="bmi-out" aria-live="polite"></div>'+wcHTML('wcBmi',false)+
        '<div class="bmi-act"><button type="button" class="btn btn-green" id="bmSave">Save</button><button type="button" class="btn btn-line" id="bmClear">Clear</button></div>'+
        '<p class="tiny" style="margin:0;color:var(--muted)">Saved only on this phone.</p>'+
        '<p class="tiny bmi-note">BMI is a general guide for adults 20 and older. It does not measure body fat and is not a diagnosis. For children, teens, pregnancy or athletes, ask a doctor.</p>'+
        '</div></div>';
      var wcB=null; setTimeout(function(){ wcB=wcWire(document.getElementById('wcBmi'),function(){ return CC.m?(+CC.kg||0):(+CC.lb||0)*0.4536; }); },0);
      var bmiPaint=function(){ try{ if(wcB) wcB(); }catch(e){}
        var hIn, lb, k=CC.m?2.54:1;
        if(CC.m){ hIn=(+CC.cm||0)/2.54; lb=(+CC.kg||0)/0.4536; } else { hIn=(+CC.ft||0)*12+(+CC.inch||0); lb=+CC.lb||0; }
        var O=$('#bmiOut'); if(!O) return;
        if(!(hIn>=48&&hIn<=96&&lb>=40&&lb<=1000)){ O.innerHTML='<span class="tsub">Enter height and weight to see the BMI.</span>'; return; }
        var kg=lb*0.4536, fw=function(x){ return CC.m? Math.round(x)+' kg' : Math.round(x/0.4536)+' lbs'; };
        var b=703*lb/(hIn*hIn), cat=b<18.5?['Underweight','#3F6E96']:b<25?['Healthy weight','#1F8075']:b<30?['Overweight','#A8500F']:['Obesity','#B23A22'];
        var pos=Math.max(0,Math.min(100,(b-15)/(40-15)*100)), o=Math.max(0,hIn-60), f=CC.sex==='f';
        var ibw=f? ((45.5+2.3*o)+(49+1.7*o)+(53.1+1.36*o)+(45.5+2.2*o))/4 : ((50+2.3*o)+(52+1.9*o)+(56.2+1.41*o)+(48+2.7*o))/4;
        var nk=(+CC.neck||0)/k, ws=(+CC.waist||0)/k, hp=(+CC.hip||0)/k, bf=null, lv=CC.lv==null?1:+CC.lv, bfS=+CC.bfs;
        if(nk>=8&&ws>=18&&(!f||hp>=20)){
          var dd=f? ws+hp-nk : ws-nk;
          if(dd>1) bf=f? 163.205*Math.log10(dd)-97.684*Math.log10(hIn)-78.387 : 86.010*Math.log10(dd)-70.041*Math.log10(hIn)+36.76;
          if(bf!=null&&(bf<3||bf>65)) bf=null; }
        if(bfS>=3&&bfS<=65) bf=bfS; /* a scale / InBody reading wins over the tape estimate */
        /* muscle level → typical normalized FFMI (Kouri 1995 height-normalization; men 18–19 average, 22–23 athletic, 24–25 elite natural;
           women about 3 points lower). Goal = lean mass for that FFMI at 18% (men) / 25% (women) body fat. Average keeps the 4 medical formulas. */
        var hm=hIn*0.0254, FF=f?[14.5,16,18,19.5]:[17.5,19,22,24];
        if(lv!==1) ibw=(FF[lv]-6.3*(1.8-hm))*hm*hm/(1-(f?0.25:0.18));
        var h='<div class="bmi-res"><b class="num bmi-v">'+(Math.round(b*10)/10).toFixed(1)+'</b><span class="bmi-c" style="background:'+cat[1]+'"><span>'+cat[0]+'</span></span></div>'+
          '<div class="bmi-bar" aria-hidden="true"><i style="left:'+pos.toFixed(1)+'%"></i></div>'+
          '<div class="bmi-sc num" aria-hidden="true"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>';
        if(bf!=null){
          bf=Math.round(bf); var lean=kg*(1-bf/100), tg=f?25:18, goal=lean/(1-tg/100), bc=f?(bf<21?'Athletic':bf<25?'Fit':bf<32?'Average':'High'):(bf<14?'Athletic':bf<18?'Fit':bf<25?'Average':'High');
          h+='<div class="trow bmi-row"><span class="tsub"><span>Body fat</span> · <span>'+bc+'</span></span><b class="num">'+Math.round(bf)+'%</b></div>'+
             '<div class="trow bmi-row"><span class="tsub"><span>Muscle and lean mass</span></span><b class="num">'+fw(lean)+'</b></div>'+
             (function(){ var hm2=hIn*0.0254, fi=lean/(hm2*hm2)+6.3*(1.8-hm2), fc=f?(fi<15?'Below average':fi<17?'Average':fi<19?'Athletic':'Very muscular'):(fi<18?'Below average':fi<20?'Average':fi<22?'Above average':fi<24?'Athletic':'Very muscular');
               return '<div class="trow bmi-row"><span class="tsub"><span>Muscle index (FFMI)</span> · <span>'+fc+'</span></span><b class="num">'+fi.toFixed(1)+'</b></div>'; })()+
             '<div class="trow bmi-row bmi-goal"><span><b><span>Goal weight, keeping your muscle</span></b><br><span class="tsub"><span>Body fat target</span> '+tg+'%</span></span><b class="num">'+(goal>=kg-0.5?'<span class="bmi-done">Already there</span>':fw(goal))+'</b></div>';
          if(b>=25&&bf<(f?32:25)&&false) h+='<p class="tiny bmi-tip"><span>BMI is high because of muscle. Your body fat is not high.</span></p>';
        } else {
          h+='<div class="trow bmi-row bmi-goal"><span><b><span>Ideal weight for this height</span></b><br><span class="tsub"><span>'+(lv===1?'Average of 4 medical formulas':'By muscle mass for your height (FFMI)')+'</span></span></span><b class="num">'+fw(ibw)+'</b></div>'+
             '<p class="tiny bmi-tip" style="color:var(--muted);font-weight:600"><span>For an exact result, add body fat from a scale or 2–3 tape measurements below.</span></p>';
        }
        if(b>=25&&((bf!=null&&bf<(f?32:25))||(bf==null&&lv>=2&&b<32))) h+='<p class="tiny bmi-tip"><span>'+(bf!=null?'BMI is high because of muscle. Your body fat is not high.':'With this much muscle, BMI can show more than you are. Check body fat to be sure.')+'</span></p>';
        O.innerHTML=h;
      };
      var conv=function(v,toM){ return +v? (toM? Math.round(v*2.54) : Math.round(v/2.54*10)/10) : v; };
      $$('[data-bu]',P).forEach(function(b){ b.onclick=function(){ var m=b.dataset.bu==='1'; if(m===!!CC.m) return;
        /* back to the first unit without edits → the numbers the person typed, not rounded twice (BMI 29.0 → 28.9, agent 2026-12-17) */
        var BK=['cm','kg','ft','inch','lb','neck','waist','hip'], snap=function(){ var o={}; BK.forEach(function(k){ o[k]=CC[k]; }); return o; }, was=snap(), U0=A.calcU;
        if(U0&&U0.m===m&&JSON.stringify(U0.to)===JSON.stringify(was)){ BK.forEach(function(k){ CC[k]=U0.from[k]; }); A.calcU=null; CC.m=m; renderApp(); return; }
        if(m){ var h=(+CC.ft||0)*12+(+CC.inch||0); if(h) CC.cm=Math.round(h*2.54); if(+CC.lb) CC.kg=Math.round(CC.lb*0.4536*10)/10; }
        else { if(+CC.cm){ var ti=CC.cm/2.54; CC.ft=Math.floor(ti/12); CC.inch=Math.round(ti-CC.ft*12); if(CC.inch===12){ CC.ft++; CC.inch=0; } } if(+CC.kg) CC.lb=Math.round(CC.kg/0.4536); }
        CC.neck=conv(CC.neck,m); CC.waist=conv(CC.waist,m); CC.hip=conv(CC.hip,m);
        A.calcU={m:!m,from:was,to:snap()}; CC.m=m; renderApp(); }; });
      $$('[data-lv]',P).forEach(function(b){ b.onclick=function(){ CC.lv=+b.dataset.lv; renderApp(); }; });
      $$('[data-bs]',P).forEach(function(b){ b.onclick=function(){ if(CC.sex===b.dataset.bs) return; CC.sex=b.dataset.bs; renderApp(); }; });
      var dm=$('.bmi-more',P); if(dm) dm.ontoggle=function(){ CC.open=dm.open; };
      [['bmCm','cm'],['bmKg','kg'],['bmFt','ft'],['bmIn','inch'],['bmLb','lb'],['bmNeck','neck'],['bmBf','bfs'],['bmWaist','waist'],['bmHip','hip']].forEach(function(x){ var e=$('#'+x[0]); if(e) e.oninput=function(){ CC[x[1]]=e.value; bmiPaint(); }; });
      $('#bmSave').onclick=function(){ try{ localStorage.setItem('myapri-calc',JSON.stringify(CC)); toast('Saved'); }catch(x){ toast('Couldn’t save on this phone'); } };
      $('#bmClear').onclick=function(){ try{ localStorage.removeItem('myapri-calc'); }catch(x){} A.calc={m:CC.m,sex:CC.sex}; renderApp(); toast('Cleared'); };
      bmiPaint();
    } else if(A.tab==='__q'&&!(A.qv&&A.qv.length)&&typeof QZ!=='undefined'&&(qzHas(QZ.goal)||qzHas(QZ.gender)||qzHas(QZ.first)||qzHas(QZ.weight)||qzHas(QZ.wkg))){
      /* the questionnaire the customer filled in on #quiz (QZ / myapri-quiz), shown here to read and edit (Armen 2026-12-18) */
      var qe=function(v){ return '<span>'+qzEsc(v)+'</span>'; }, chL=function(c,v){ var r=v; (c.ch||[]).forEach(function(o){ if(Array.isArray(o)&&o[0]===v) r=o[1]; }); return r; };
      var qAns=function(c){ var met=QZ.units==='met', V=function(k){ return qzHas(QZ[k])?QZ[k]:''; };
        if(c.id==='name') return qzEsc([V('first'),V('last')].join(' ').trim());
        if(c.id==='body') return met? [V('wkg')?'<span>'+qzEsc(V('wkg'))+' kg</span>':'', V('hcm')?'<span>'+qzEsc(V('hcm'))+' cm</span>':''].filter(Boolean).join(' · ') : [V('weight')?'<span>'+qzEsc(V('weight'))+' lbs</span>':'', V('hft')?'<span>'+qzEsc(V('hft'))+'′ '+qzEsc(V('hin')||0)+'″</span>':''].filter(Boolean).join(' · ');
        if(c.id==='target') return met? (V('tkg')?'<span>'+qzEsc(V('tkg'))+' kg</span>':'') : (V('target')?'<span>'+qzEsc(V('target'))+' lbs</span>':'');
        if(c.multi){ var a=Array.isArray(QZ[c.k])?QZ[c.k]:[], t=a.map(function(x){ return '<span>'+qzEsc(x)+'</span>'; }); if(V('foodother')) t.push('<span>'+qzEsc(V('foodother'))+'</span>'); return t.length?'<span class="qtags">'+t.join('')+'</span>':''; }
        var out=[]; if(c.k&&V(c.k)) out.push(qe(chL(c,V(c.k))));
        var F=(c.f||[]).slice(); if(c.sub&&QZ[c.k]===c.sub.v) F=F.concat(c.sub.f);
        F.forEach(function(f){ var v=V(f.k); if(!v) return; if(f.k==='phone'){ var d=String(v).replace(/\D/g,'').slice(-10); if(d.length===10) v='('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6); } out.push(f.l&&(c.f||[]).length>1||(c.sub&&c.sub.f.indexOf(f)>=0&&f.l)?'<span class="tsub"><span>'+qzEsc(f.l)+'</span>'+(/[?:]$/.test(f.l)?'':':')+'</span> '+qe(v):qe(v)); });
        return out.join('<br>'); };
      var qBody='', qOpen=false;
      QZQS.forEach(function(c){ if(c.sign) return; if(c.show&&!c.show()) return;
        if(c.sec){ if(qOpen) qBody+='</div></div>'; qBody+='<div class="qsec"><b class="qsh"><span>'+c.sec+'</span></b><div class="qlist">'; qOpen=true; return; }
        var a=qAns(c); qBody+='<div class="qrow"><span><span>'+c.q+'</span></span><b>'+(a||'<span class="tsub"><span>Not answered</span></span>')+'</b></div>'; });
      if(qOpen) qBody+='</div></div>';
      P.innerHTML=whoBox('me')+'<div class="plist"><div class="prow hcard"><div class="q-top"><b class="hh" style="font-size:17px"><span>Your questionnaire</span></b><a class="btn btn-line q-edit" href="#quiz">✎ <span>Edit</span></a></div>'+
        '<span class="tsub"><span>These are the answers you gave. Tap Edit to change them.</span></span>'+qBody+
        '<a class="btn btn-green" href="#quiz" style="width:100%"><span>Edit the questionnaire</span></a></div></div>';
    } else if(A.tab==='__q'&&!(A.qv&&A.qv.length)){
      /* new account: no questionnaire saved yet (found by the virtual testers 2026-12-11: the tab crashed) */
      P.innerHTML=whoBox('me')+'<div class="plist"><div class="prow" style="flex-direction:column;align-items:stretch;gap:10px"><b class="hh">You haven’t filled in the questionnaire yet</b><span class="tsub">It takes about 3 minutes. Your answers help us plan meals for your goal and avoid foods you don’t eat.</span><a class="btn btn-green" href="#quiz">Fill in the questionnaire</a></div></div>';
    } else if(A.tab==='__q'){
      var QS=A.qv, cur=QS[QS.length-1], vw=A.qView==null?QS.length-1:A.qView, V=QS[vw], ed=!!A.qEdit, D=ed?A.qDraft:V.d;
      var QF=QFIELDS, QSC=QSECT, met=U.wt==='kg', cmU=U.len==='cm', both=U.wt==='both';
      function dispV(f,v){
        if(v===undefined||v===null||v===''||(v&&v.length===0)) return '—';
        if(f[2]==='len') return cmU? f1(v*2.54)+' cm' : both? f1(v)+'″ · '+f1(v*2.54)+' cm' : f1(v)+'″';
        if(f[2]==='wt') return met? f1(v*0.4536)+' kg' : both? f1(v)+' lbs · '+f1(v*0.4536)+' kg' : f1(v)+' lbs';
        if(f[2]==='multi') return '<span class="qtags">'+v.map(function(x){ return '<span>'+(f[3][x]||x)+'</span>'; }).join('')+'</span>';
        if(f[3]) return '<span>'+(f[3][v]||v)+'</span>';
        return '<span>'+String(v).replace(/</g,'&lt;')+'</span>';
      }
      function unitLab(f){ return f[2]==='len'?(cmU?' (cm)':' (in)'):f[2]==='wt'?(met?' (kg)':' (lbs)'):''; }
      function inpV(f,v){ if(v===''||v==null) return ''; if(f[2]==='len') return cmU? f1(v*2.54) : v; if(f[2]==='wt') return met? f1(v*0.4536) : v; return v; }
      function fld(f){
        var k=f[0], v=D[k];
        if(!ed) return '<div class="qrow"><span>'+f[1]+'</span><b>'+dispV(f,v)+'</b></div>';
        var lab='<span><span>'+f[1]+'</span>'+unitLab(f)+'</span>';
        if(f[2]==='multi') return '<div class="f full"><span>'+f[1]+'</span><div class="chips">'+Object.keys(f[3]).map(function(o){ var on=(v||[]).indexOf(o)>=0; return '<button type="button" class="chip mini-chip'+(on?' on':'')+'" data-qm="'+k+'" data-o="'+o+'">'+f[3][o]+'</button>'; }).join('')+'</div></div>';
        if(f[2]==='sel') return '<label class="f">'+lab+'<select data-q="'+k+'">'+Object.keys(f[3]).map(function(o){ return '<option value="'+o+'"'+(o===v?' selected':'')+'>'+f[3][o]+'</option>'; }).join('')+'</select></label>';
        if(both&&(f[2]==='len'||f[2]==='wt')){ /* «both» units: two boxes side by side, kept in sync (Armen 2026-12-12) */
          var im=f[2]==='len'?'in':'lbs', mu=f[2]==='len'?'cm':'kg', fac=f[2]==='len'?2.54:0.4536, mv=(v===''||v==null)?'':f1(v*fac);
          return '<div class="f qboth-f" role="group" aria-label="'+f[1]+'"><span><span>'+f[1]+'</span></span><div class="qboth"><label class="qu"><input data-q="'+k+'" data-t="'+f[2]+'" data-pair="'+k+'" type="number" step="any" inputmode="decimal" aria-label="'+f[1]+' ('+im+')" value="'+(v==null?'':v)+'"><em>'+im+'</em></label><label class="qu"><input data-qx="'+k+'" data-t="'+f[2]+'" data-pair="'+k+'" type="number" step="any" inputmode="decimal" aria-label="'+f[1]+' ('+mu+')" value="'+mv+'"><em>'+mu+'</em></label></div></div>'; }
        var ty={num:'number',len:'number',wt:'number',time:'time',date:'date',text:'text'}[f[2]];
        return '<label class="f'+(f[2]==='text'?' full':'')+'">'+lab+'<input data-q="'+k+'" data-t="'+f[2]+'" type="'+ty+'"'+(ty==='number'?' step="any" inputmode="decimal"':'')+' value="'+String(inpV(f,v)).replace(/"/g,'&quot;')+'"></label>';
      }
      var mode=(U.len==='in'&&U.wt==='lb')?'imp':(U.len==='cm'&&U.wt==='kg')?'met':'both';
      var changed=vw>0?QF.filter(function(f){ return JSON.stringify(V.d[f[0]])!==JSON.stringify(QS[vw-1].d[f[0]]); }).map(function(f){ return f[1]; }):[];
      var body=QSC.map(function(sc){ if(sc[0]==='women'&&D.sex!=='f') return ''; var fs=QF.filter(function(f){ return f[4]===sc[0]; });
        return '<div class="qsec"><b class="qsh">'+sc[1]+'</b><div class="'+(ed?'form2 qform':'qlist')+'">'+fs.map(fld).join('')+'</div></div>'; }).join('');
      P.innerHTML=whoBox('me')+'<div class="plist"><div class="prow hcard">'+
        (!ed&&vw===QS.length-1?'<div class="q-top"><b class="hh" style="font-size:17px">Your answers</b><button type="button" class="btn btn-line q-edit" id="qEditBtn">✎ <span>Edit</span></button></div>':'')+
        '<div class="sumrow" style="align-items:center"><span class="uplbl">Units</span><div class="seg qseg">'+[['imp','in · lb'],['met','cm · kg'],['both','both']].map(function(u){ return '<button type="button" data-qu="'+u[0]+'" class="'+(u[0]===mode?'on':'')+'">'+u[1]+'</button>'; }).join('')+'</div></div>'+
        (ed?'<div class="alert"><span>Editing. Your first version is always kept.</span></div>':
          '<div class="sumrow" style="align-items:center;flex-wrap:wrap;gap:8px"><span class="badge '+(vw===0?'b-pause':'b-act')+'" style="white-space:nowrap"><span>Version</span> '+V.n+(vw===0?' · <span>original</span>':'')+'</span>'+'</div>'+
          '<span class="tsub" style="margin-top:-4px">'+V.date+' · <span>signed</span> <b>'+V.ini+'</b></span>'+
          (changed.length?'<p class="tiny" style="margin:0"><span>Changed in this version:</span> '+changed.map(function(l){ return '<span>'+l+'</span>'; }).join(', ')+'</p>':''))+
        body+
        (ed?'<div class="signbox"><b>Sign</b><label class="f">Your initials<input id="qIni" maxlength="4" placeholder="A.S." autocomplete="off"></label><label class="qchk"><input type="checkbox" id="qOk"> <span>I confirm my answers are correct.</span></label><p id="qErr" class="tiny" style="color:#C2410C;font-weight:800" hidden>Enter your initials and confirm your answers.</p>'+
             '<div style="display:flex;gap:8px"><button class="btn btn-line" id="qCancel" style="flex:0 0 auto">Cancel</button><button class="btn btn-green" id="qSave" style="flex:1">Sign and save</button></div></div>'
           :(A.qFromOrder&&A.qOk?'<a class="btn btn-peach" href="#order" id="qBackOrder" style="width:100%">Back to your order</a>':'')+(vw===QS.length-1?'':'<button class="btn btn-line" id="qLatest" style="width:100%">Back to the latest version</button>'))+
        '</div>'+
        '<div class="prow hcard"><b class="hh" style="font-size:16px">Version history</b>'+QS.slice().reverse().map(function(q){ var ix=q.n-1; return '<button class="trow qver'+(ix===vw&&!ed?' on':'')+'" data-qv="'+ix+'" style="background:#fff;border:0;text-align:left;cursor:pointer;width:100%"><span><b><span>Version</span> '+q.n+'</b>'+(ix===0?' · <span>original</span>':'')+'<br><span class="tsub">'+q.date+'</span></span><span class="tv">'+q.ini+'</span><span>›</span></button>'; }).join('')+'</div></div>';
      $$('[data-qu]',P).forEach(function(b){ b.onclick=function(){ setUnits('all',b.dataset.qu); }; });
      if(ed){
        $$('[data-q]',P).forEach(function(i){ i.oninput=i.onchange=function(){ var k=i.dataset.q, t=i.dataset.t, v=i.value;
          if(t==='len'||t==='wt'||t==='num'){ v= v===''?'':parseFloat(v); if(v!==''&&t==='len'&&cmU) v=Math.round(v/2.54*10)/10; if(v!==''&&t==='wt'&&met) v=Math.round(v/0.4536*10)/10; }
          A.qDraft[k]=v; if(both&&i.dataset.pair){ var tw=P.querySelector('[data-qx="'+k+'"]'); if(tw) tw.value=v===''?'':f1(v*(t==='len'?2.54:0.4536)); } if(k==='sex') renderApp(); }; });
        $$('[data-qx]',P).forEach(function(i){ i.oninput=i.onchange=function(){ var k=i.dataset.qx, t=i.dataset.t, v=i.value===''?'':parseFloat(i.value); if(v!=='') v=Math.round(v/(t==='len'?2.54:0.4536)*10)/10; A.qDraft[k]=v; var im=P.querySelector('[data-q="'+k+'"]'); if(im) im.value=v; }; });
        $$('[data-qm]',P).forEach(function(b){ b.onclick=function(){ var k=b.dataset.qm, o=b.dataset.o, arr=(A.qDraft[k]||[]).slice(), ix=arr.indexOf(o);
          if(ix>=0) arr.splice(ix,1); else { if(o==='none') arr=[]; else arr=arr.filter(function(x){ return x!=='none'; }); arr.push(o); } A.qDraft[k]=arr; b.classList.toggle('on',arr.indexOf(o)>=0);
          $$('[data-qm="'+k+'"]',P).forEach(function(c){ c.classList.toggle('on',arr.indexOf(c.dataset.o)>=0); }); }; });
        $('#qIni').oninput=$('#qOk').onchange=function(){ $('#qErr').hidden=true; };
        $('#qCancel').onclick=function(){ A.qEdit=false; A.qDraft=null; renderApp(); if(A.qFromOrder){ A.qFromOrder=false; A.focus=null; location.hash='order'; } };
        $('#qSave').onclick=function(){ var ini=$('#qIni').value.trim(); if(!/^[A-Za-zԱ-Ֆա-ֆА-Яа-я.]{2,4}$/.test(ini)||!$('#qOk').checked){ $('#qErr').hidden=false; return; }
          var now=new Date(), ds=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][now.getMonth()]+' '+now.getDate()+', '+now.getFullYear()+' '+now.getHours()+':'+('0'+now.getMinutes()).slice(-2);
          A.qv.push({n:A.qv.length+1,date:ds,ini:ini.toUpperCase(),d:A.qDraft}); if(A.qFromOrder) A.qOk=true; A.qEdit=false; A.qDraft=null; A.qView=null; try{ localStorage.setItem('myapri-quest',JSON.stringify(A.qv)); }catch(e){} renderApp(); toast('Saved as a new version'); };
      } else {
        if($('#qEditBtn')) $('#qEditBtn').onclick=function(){ A.qEdit=true; A.qDraft=JSON.parse(JSON.stringify(cur.d)); QFIELDS.forEach(function(f){ if(A.qDraft[f[0]]===undefined) A.qDraft[f[0]]= f[2]==='multi'?[]:''; }); renderApp(); };
        if($('#qLatest')) $('#qLatest').onclick=function(){ A.qView=null; renderApp(); };
        if($('#qBackOrder')) $('#qBackOrder').onclick=function(){ A.qFromOrder=false; A.focus=null; setTimeout(renderOQ,50); };
      }
      $$('[data-qv]',P).forEach(function(b){ b.onclick=function(){ if(A.qEdit) return; A.qView=+b.dataset.qv; renderApp(); }; });
    } else if(A.tab==='delivery'&&typeof MB!=='undefined'&&MB.user){ dlvReal(P);
    } else if(A.tab==='delivery'){
      var MO=['January','February','March','April','May','June','July','August','September','October','November','December'], WK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      var T0=new Date(), TODAY=new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()), START=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()-15), END=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+12); /* agent 2026-12-24: guest example = the same sample program as the header (day 16 of 28, around today), was fixed in Oct 2026 */
      function fd(d){ return WK[d.getDay()]+', '+MS[d.getMonth()]+' '+d.getDate(); }
      function same(a,b){ return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); }
      var cm=A.calM==null?(TODAY.getMonth()!==START.getMonth()?1:0):A.calM, cb=new Date(START.getFullYear(),START.getMonth()+cm,1), mY=cb.getFullYear(), mM=cb.getMonth(), first=new Date(mY,mM,1), days=new Date(mY,mM+1,0).getDate(), cells='';
      ['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(function(w){ cells+='<span class="cw">'+w+'</span>'; });
      for(var e=0;e<first.getDay();e++) cells+='<span></span>';
      for(var dd=1; dd<=days; dd++){ var d=new Date(mY,mM,dd), inP=d>=START&&d<=END, cls='cd2';
        if(inP){ if(d<TODAY) cls+=' done'; else cls+=' up'; }
        var pEnd=A.pause?new Date(A.pause.date.getTime()+(A.pause.days-1)*864e5):null, newEnd=A.pause?new Date(END.getTime()+A.pause.days*864e5):END;
        if(A.pause&&d>=A.pause.date&&d<=pEnd) cls+=' stopq';
        else if(A.pause&&d>END&&d<=newEnd) cls+=' up ext';
        if(same(d,TODAY)) cls+=' today';
        if(same(d,START)||same(d,END)) cls+=' edge';
        cells+='<span class="'+cls+'"><span class="num">'+dd+'</span>'+(cls.indexOf('stopq')>=0?'<span class="sl">STOP</span>':'')+'</span>'; }
      var dayN=Math.round((TODAY-START)/864e5)+1, left=Math.round((END-TODAY)/864e5);
      var NEWEND=A.pause?new Date(END.getTime()+A.pause.days*864e5):null;
      var stopBox = A.pause
        ? '<div class="stopst"><b>Pause requested: '+A.pause.days+' days from '+fd(A.pause.date)+'</b><br><span>Waiting for our team to confirm.</span><br><span>If approved, your program ends on</span> <b>'+fd(NEWEND)+'</b><br><button class="lnk" id="aStopCancel">Cancel request</button></div>'
        : '<button class="btn btn-green" id="aStopBtn" style="width:100%">Pause deliveries</button><p class="tiny">After deliveries start, a program can\u2019t be cancelled. You can pause deliveries instead, up to 3 times: send the request at least 24 hours ahead and our team will confirm it. Paused days are added to the end of your program and must be used within 3 months of its start.</p>';
      P.innerHTML='<div class="plist">'+
        trkCard()+
        '<div class="prow" style="flex-direction:column;align-items:stretch;gap:10px"><div class="sumrow" style="align-items:center"><button class="calnav" id="aCalPrev" aria-label="Previous month"'+(cm?'':' disabled')+'>‹</button><b style="color:var(--ink)"><span>'+MO[mM]+'</span> '+mY+'</b><button class="calnav" id="aCalNext" aria-label="Next month"'+(cm?' disabled':'')+'>›</button></div>'+
          '<div class="cal">'+cells+'</div>'+
          '<div class="legend2"><span><i class="lg done"></i>Delivered</span><span><i class="lg up"></i>Coming</span><span><i class="lg today"></i>Today</span>'+(A.pause?'<span><i class="lg stopq"></i>Stop days</span>':'')+'</div></div>'+
        '<div class="prow" style="flex-direction:column;align-items:stretch;gap:8px">'+
          '<div class="trow" style="background:#fff"><span><b>Program</b><br><span class="tsub">Lose weight · 4 weeks</span></span><span class="num tv"><span>Day</span> '+dayN+' / 28</span><span></span></div>'+
          '<div class="trow" style="background:#fff"><span><b>Started</b></span><span class="num tv">'+fd(START)+'</span><span></span></div>'+
          '<div class="trow" style="background:#fff"><span><b>Ends</b><br><span class="tsub"><span class="num">'+left+'</span> <span>days left</span></span></span><span class="num tv">'+fd(END)+'</span><span></span></div>'+
          stopBox+
        '</div>'+
        '<a class="btn btn-line" href="#order" style="width:100%">Renew program</a></div>';
      $('#aCalPrev').onclick=function(){ A.calM=0; renderApp(); }; $('#aCalNext').onclick=function(){ A.calM=1; renderApp(); };
      if($('#aStopBtn')) $('#aStopBtn').onclick=function(){
        var opts=''; for(var k=2;k<=left;k++){ var d=new Date(TODAY.getFullYear(),TODAY.getMonth(),TODAY.getDate()+k); opts+='<option value="'+k+'">'+fd(d)+'</option>'; }
        $('#sStopSel').innerHTML=opts; A.pdays=3; $('#pDays').textContent=3; $('#sStopWhy').value=''; $('#stopSheet').hidden=false; };
      if($('#aStopCancel')) $('#aStopCancel').onclick=function(){ A.pause=null; renderApp(); toast('Pause request cancelled'); };
    } else if(A.tab==='health'){
      var HL=A.hl, TOD=(typeof MB!=='undefined'&&MB.user)?new Date(new Date().toDateString()):new Date(2026,9,29);
      function tm(m){ m=((m%1440)+1440)%1440; return Math.floor(m/60)+':'+('0'+(m%60)).slice(-2); }
      function mn(s){ var p=(s||'0:0').split(':'); return (+p[0])*60+(+p[1]); }
      var wk=mn(HL.wake), sl=mn(HL.sleep); if(sl<=wk) sl+=1440;
      var OFF=[120,300,390,480,660], MN=['Breakfast','Fruit snack','Lunch','Snack','Dinner'];
      var mealT=OFF.map(function(o){ return Math.min(wk+o, sl-180); });
      var kg=A.w[A.w.length-1]*0.4536, ml=Math.round(kg*33/50)*50, gl=Math.max(6,Math.ceil(ml/250));
      var wf=wk+30, wl=sl-90, wT=[]; for(var gi=0;gi<gl;gi++) wT.push(Math.round(wf+(wl-wf)*gi/(gl-1)));
      function medTimes(m){ if(m.at&&m.at.length) return m.at.map(function(x){ var p=x.split(':'); return (+p[0])*60+(+p[1]||0); }).sort(function(a,b){ return a-b; }); var pick={1:[0],2:[0,4],3:[0,2,4],4:[0,2,3,4]}[m.n]||[0], sh={before:-30,with:0,after:30,any:0}[m.food]||0; return pick.map(function(i){ return mealT[i]+sh; }); }
      function sw(id,on){ return '<button class="sw'+(on?' on':'')+'" data-sw="'+id+'" aria-pressed="'+on+'"><i></i></button>'; }
      var FORM={tab:'Tablet',cap:'Capsule',drop:'Drops',liq:'Liquid'}, FOOD={before:'Before meal',with:'With meal',after:'After meal',any:'Any time'};
      var tk=0, tt=0;
      var medRows=A.meds.map(function(m,i){
        var ts=medTimes(m), doses=ts.map(function(t,j){ var on=!!A.taken[i+'-'+j]; tt++; if(on) tk++; return '<button class="dose'+(on?' on':'')+'" data-dose="'+i+'-'+j+'"><span class="num">'+tm(t)+'</span>'+(on?' ✓':'')+'</button>'; }).join('');
        var low=m.stock < m.q*m.n*7;
        return '<div class="trow" style="grid-template-columns:auto 1fr auto;align-items:start">'+
          (m.photo?'<img src="'+m.photo+'" alt="" class="medimg">':'<span class="medic" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="8" width="18" height="8" rx="4"/><path d="M12 8v8"/></svg></span>')+
          '<span><b>'+m.name+'</b> <span class="num">'+m.mg+' mg</span><br><span class="tsub"><span class="num">'+m.q+' ×</span> <span>'+FORM[m.form]+'</span> · <span>'+FOOD[m.food]+'</span></span><span class="doses">'+doses+'</span>'+
          (low?'<span class="alert" style="display:block;margin-top:8px;padding:8px 10px"><span>Running low:</span> <b class="num">'+m.stock+'</b> <span>left. Time to buy a new pack.</span></span>':'')+'</span>'+
          '<span style="text-align:right"><span class="badge '+(low?'b-end':'b-act')+'"><span class="num">'+m.stock+'</span> <span>left</span></span><br><button class="lnk" data-delmed="'+i+'">Remove</button></span></div>';
      }).join('');
      var w=A.w, n7=w.slice(-7), p7=w.slice(-14,-7), avg=function(a){ return a.reduce(function(s,x){return s+x;},0)/a.length; };
      var a7=avg(n7), ap=p7.length?avg(p7):a7, ch=a7-ap;
      var tsv=w.map(function(v,i){ var lo=Math.min.apply(0,w)-1, hi=Math.max.apply(0,w)+1; return [10+i*(280/Math.max(1,w.length-1)), 8+(hi-v)/(hi-lo)*84]; });
      var ma=w.map(function(v,i){ var s=w.slice(Math.max(0,i-6),i+1); return [tsv[i][0], 8+((Math.max.apply(0,w)+1)-avg(s))/((Math.max.apply(0,w)+1)-(Math.min.apply(0,w)-1))*84]; });
      var dots=tsv.map(function(p){ return '<circle cx="'+p[0]+'" cy="'+p[1].toFixed(1)+'" r="3.5" fill="#FFC4A8"/>'; }).join('');
      var bm=function(k){ for(var i=0;i<BODY.length;i++) if(BODY[i].k===k) return BODY[i].v; return 0; };
      var nk=HL.neck||bm('Neck'), wa=HL.waist||bm('Waist'), hp=HL.hip||bm('Hips'), ht=HL.ht;
      var bf = HL.sex==='m' ? 86.010*Math.log10(wa-nk)-70.041*Math.log10(ht)+36.76 : 163.205*Math.log10(wa+hp-nk)-97.684*Math.log10(ht)-78.387;
      bf=Math.max(3,Math.min(60,bf));
      var BC = HL.sex==='m' ? [[6,'Essential fat'],[14,'Athletes'],[18,'Fitness'],[25,'Average'],[99,'Above average']] : [[14,'Essential fat'],[21,'Athletes'],[25,'Fitness'],[32,'Average'],[99,'Above average']];
      var bcat=''; for(var bi=0;bi<BC.length;bi++){ if(bf<BC[bi][0]){ bcat=BC[bi][1]; break; } }
      var whr=wa/ht, wcat= whr<0.5?'Healthy range':whr<0.6?'Increased risk':'High risk';
      var cmU=U.len==='cm', lu=cmU?'cm':'in', cv=function(v){ return cmU? f1(v*2.54) : f1(v); };
      var TIPS=TIPS_EN, td=HL.tip, tip=TIPS[td];
      var LV=[['Beginner','30-minute walk + 10 minutes of stretching'],['Intermediate','20 minutes of strength + 20 minutes of brisk walking'],['Athlete','Training days: more carbs. Rest days: fewer carbs, more vegetables.']];
      var DW=['Mo','Tu','We','Th','Fr','Sa','Su'];
      var wdays=DW.map(function(d,i){ return '<button class="chip mini-chip'+(HL.wdays.indexOf(i)>=0?' on':'')+'" data-wd="'+i+'">'+d+'</button>'; }).join('');
      if(!HL.sexPicked&&typeof QZ!=='undefined'&&QZ.gender) HL.sex=QZ.gender==='Male'?'m':'f'; /* follow the questionnaire until the customer picks here */
      var male=HL.sex==='m', cycOn=male?!!HL.partner:HL.women;
      var cy=HL.cyc||(HL.cyc={len:28,per:5,hist:[]}); if((!cy.hist||!cy.hist.length)&&!(typeof MB!=='undefined'&&MB.user)) cy.hist=[{s:'2026-07-19',d:5},{s:'2026-08-17',d:5},{s:'2026-09-15',d:6},{s:'2026-10-14',d:5}]; if(!cy.hist) cy.hist=[];
      cy.hist.sort(function(a,b){ return a.s<b.s?-1:1; });
      (function(){ var H=cy.hist, n=H.length, gaps=[]; if(!n){ if(!cy.last) cy.last=new Date().toISOString().slice(0,10); return; } for(var i=1;i<n;i++) gaps.push(Math.round((new Date(H[i].s+'T00:00:00')-new Date(H[i-1].s+'T00:00:00'))/864e5));
        gaps=gaps.filter(function(g){ return g>=18&&g<=45; }); if(gaps.length) cy.len=Math.round(gaps.reduce(function(a,b){return a+b;},0)/gaps.length);
        cy.per=Math.round(H.reduce(function(a,h){return a+h.d;},0)/n); cy.last=H[n-1].s; })();
      var last=new Date(cy.last+'T00:00:00'), dsl=Math.floor((TOD-last)/864e5), cday=((dsl%cy.len)+cy.len)%cy.len+1;
      var nxt=new Date(last.getTime()+Math.ceil((dsl+1)/cy.len)*cy.len*864e5);
      var ovu=cy.len-14, ph= cday<=cy.per?'Period':cday<ovu-1?'Follicular phase':cday<=ovu+1?'Ovulation':'Luteal phase';
      var water= cday<=cy.per || cday>cy.len-7;
      var WKS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MSS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      function fdx(d){ return WKS[d.getDay()]+', '+MSS[d.getMonth()]+' '+d.getDate(); }
      var strip=''; for(var ci=1;ci<=cy.len;ci++){ var k= ci<=cy.per?'p':ci<ovu-1?'f':ci<=ovu+1?'o':'l'; strip+='<i class="cyc '+k+(ci===cday?' now':'')+'"></i>'; }
      var cM=HL.cycM||0, cRealU=(typeof MB!=='undefined'&&MB.user), cY=cRealU?TOD.getFullYear():2026, cMo=(cRealU?TOD.getMonth():9)+cM; var cFirst=new Date(cY,cMo,1), cDays=new Date(cY,cMo+1,0).getDate();
      var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
      function dkey(d){ return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2); }
      function addD(d,n){ return new Date(d.getTime()+n*864e5); }
      function kind(d){
        for(var i=0;i<cy.hist.length;i++){ var hs=new Date(cy.hist[i].s+'T00:00:00'); if(d>=hs&&d<addD(hs,cy.hist[i].d)) return 'pa'; }
        for(var k=1;k<=4;k++){ var ns=addD(last,k*cy.len); if(d>=ns&&d<addD(ns,cy.per)) return 'pp'; var ov=addD(ns,-14); if(dkey(d)===dkey(ov)) return 'ov'; if(d>=addD(ov,-5)&&d<=addD(ov,1)) return 'fe'; }
        return '';
      }
      var ccells=''; ['Mo','Tu','We','Th','Fr','Sa','Su'].forEach(function(w){ ccells+='<span class="cw">'+w+'</span>'; });
      for(var e0=0;e0<(cFirst.getDay()+6)%7;e0++) ccells+='<span></span>';
      for(var dd=1;dd<=cDays;dd++){ var dt=new Date(cY,cMo,dd), kk=kind(dt); ccells+='<span class="cd3 '+kk+(dkey(dt)===dkey(TOD)?' today':'')+'"><span class="num">'+dd+'</span></span>'; }
      function md(sv){ var p=sv.split('-'); return p[1]+'/'+p[2]+'/'+p[0]; }
      var rows=cy.hist.slice().reverse().map(function(h,i,arr){
        var nxtS= i===0 ? null : arr[i-1].s, len= nxtS ? Math.round((new Date(nxtS+'T00:00:00')-new Date(h.s+'T00:00:00'))/864e5) : null;
        return '<tr><td class="num">'+md(h.s)+'</td><td class="num">'+h.d+'</td><td class="num">'+(len?len:'<span class="badge b-act">Current</span>')+'</td><td>'+(cy.hist.length>1?'<button class="lnk" data-cdel="'+h.s+'" aria-label="Delete">×</button>':'')+'</td></tr>';
      }).join('');
      var dLeft=Math.round((nxt-TOD)/864e5);
      var lmp=new Date(HL.lmp+'T00:00:00'), pd=Math.floor((TOD-lmp)/864e5), pw=Math.floor(pd/7), due=new Date(lmp.getTime()+280*864e5);
      var dueS=('0'+(due.getMonth()+1)).slice(-2)+'/'+('0'+due.getDate()).slice(-2)+'/'+due.getFullYear();
      P.innerHTML='<div class="plist">'+
        /* reminders */
        '<div class="prow hcard"><div class="sumrow" style="align-items:center"><b class="hh">Reminders</b><button type="button" class="rem-set" id="hRemSet" aria-haspopup="dialog">⚙ <span>Settings</span></button></div>'+
          '<div class="rem-lock"><span class="rem-l">🚚 <b>Delivery updates</b><small>Always on while you have deliveries: time, on the way, delivered.</small></span><span class="rem-pad" aria-label="Always on">🔒</span></div>'+
          trkCard()+
          ('<p class="tiny" style="margin:0"><span>On:</span> '+[['meals','Meal times'],['water','Drink water'],['meds','Medicines'],['workout','Workouts'],['renew','Plan start and renewal'],['weekly','Weekly report']].filter(function(x){ return HL.rem[x[0]]!==false&&(HL.rem[x[0]]||x[0]==='renew'||x[0]==='weekly'); }).map(function(x){ return '<span>'+x[1]+'</span>'; }).join(', ')+'</p>')+
          '<div class="rem-body" hidden>'+
          '<div class="form2"><label class="f">Wake up<input type="time" id="hWake" value="'+HL.wake+'"></label><label class="f">Go to sleep<input type="time" id="hSleep" value="'+HL.sleep+'"></label></div>'+
          '<div class="swrow"><span>Meal times</span>'+sw('meals',HL.rem.meals)+'</div>'+
          (HL.rem.meals?'<div class="chips">'+mealT.map(function(t,i){ return '<span class="tchip"><b class="num">'+tm(t)+'</b> <span>'+MN[i]+'</span></span>'; }).join('')+'</div>':'')+
          '<div class="swrow"><span>Drink water</span>'+sw('water',HL.rem.water)+'</div>'+
          (HL.rem.water?'<div class="tiny"><span>Your daily water:</span> <b class="num">'+ml.toLocaleString('en-US')+' ml</b> · <b class="num">'+gl+'</b> <span>glasses</span></div><div class="chips">'+wT.map(function(t){ return '<span class="tchip num">'+tm(t)+'</span>'; }).join('')+'</div>':'')+
          '<div class="swrow"><span>Medicines</span>'+sw('meds',HL.rem.meds)+'</div>'+
          '<div class="swrow"><span>Workouts</span>'+sw('workout',HL.rem.workout)+'</div>'+
          '</div></div>'+
        /* medicines */
        '<div class="prow hcard"><div class="sumrow" style="align-items:center"><b class="hh">My medicines</b><span class="badge b-act"><span class="num">'+tk+' / '+tt+'</span> <span>today</span></span></div>'+
          (medRows||'<p class="tiny">No medicines yet.</p>')+
          '<button class="btn btn-green" id="hAddMed" style="width:100%">+ Add medicine</button>'+
          '<p class="tiny">my Apricota reminds you to take what your doctor prescribed. It doesn’t give dosing advice.</p></div>'+
        /* trend */
        '<div class="prow hcard"><b class="hh">Smart weight trend</b>'+
          '<svg viewBox="0 0 300 100" style="width:100%;height:100px" role="img" aria-label="Daily weight and 7-day average">'+dots+'<polyline fill="none" stroke="#2E9E91" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+ma.map(function(p){return p[0]+','+p[1].toFixed(1);}).join(' ')+'"/></svg>'+
          '<div class="legend2"><span><i class="lg" style="background:#FFC4A8;border-radius:50%"></i>Daily weight</span><span><i class="lg" style="background:#2E9E91"></i>7-day average</span></div>'+
          '<div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"><div class="mini2"><span>Today</span><b class="num">'+fWt(w[w.length-1])+'</b></div><div class="mini2"><span>7-day average</span><b class="num">'+fWt(a7)+'</b></div><div class="mini2"><span>This week</span><b class="num" style="color:var(--green-btn)">'+fWtD(ch)+'</b></div></div>'+
          (Math.abs(ch)<0.3?'<div class="alert"><b>Plateau.</b> <span>Your weight hasn’t moved for a while. That’s normal. Keep going, and talk to our dietitian if it lasts 3 weeks.</span></div>':'<p class="tiny">Daily weight goes up and down with water and salt. The 7-day average shows your real trend.</p>')+'</div>'+
        /* body fat */
        '<div class="prow hcard"><div class="sumrow" style="align-items:center"><b class="hh">Body fat estimate</b><span style="display:flex;gap:6px"><button class="chip mini-chip'+(HL.sex==='f'?' on':'')+'" data-hsex="f">Female</button><button class="chip mini-chip'+(HL.sex==='m'?' on':'')+'" data-hsex="m">Male</button></span></div>'+
          '<div class="form2" style="grid-template-columns:repeat(2,minmax(0,1fr))"><label class="f"><span><span>Height</span> ('+lu+')</span><input type="number" step="0.1" data-bf="ht" value="'+cv(ht)+'"></label><label class="f"><span><span>Neck</span> ('+lu+')</span><input type="number" step="0.1" data-bf="neck" value="'+cv(nk)+'"></label><label class="f"><span><span>Waist</span> ('+lu+')</span><input type="number" step="0.1" data-bf="waist" value="'+cv(wa)+'"></label>'+(HL.sex==='f'?'<label class="f"><span><span>Hips</span> ('+lu+')</span><input type="number" step="0.1" data-bf="hip" value="'+cv(hp)+'"></label>':'')+'</div>'+
          '<div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><div class="mini2"><span>Body fat</span><b class="num">'+bf.toFixed(1)+'%</b><em>'+bcat+'</em></div><div class="mini2"><span>Waist-to-height</span><b class="num">'+whr.toFixed(2)+'</b><em>'+wcat+'</em></div></div>'+
          '<p class="tiny">An estimate from your measurements (U.S. Navy method). Measure in the morning with a soft tape.</p></div>'+
        /* tip */
        '<div class="prow hcard" style="background:var(--peach-soft)"><div class="sumrow" style="align-items:center"><b class="hh">Tip of the day</b><span class="num tsub"><span>Day</span> '+(td+1)+' / 30</span></div>'+
          '<p style="margin:0;font-size:17px;color:var(--ink);font-weight:600">'+tip+'</p>'+
          '<div class="sumrow" style="align-items:center"><button class="calnav" id="hTipPrev" aria-label="Previous tip"'+(td?'':' disabled')+'>‹</button><div class="tipbar"><i style="width:'+Math.round((td+1)/30*100)+'%"></i></div><button class="calnav" id="hTipNext" aria-label="Next tip"'+(td<29?'':' disabled')+'>›</button></div>'+
          '<button class="btn btn-peach" id="hSos" style="width:100%">I want something sweet</button>'+
          (HL.sos?'<ol class="sos"><li>Drink a big glass of water.</li><li>Wait 10 minutes. Cravings pass.</li><li>Take a 5-minute walk or stretch.</li><li>Still hungry? Eat your snack: fruit, nuts or a protein bar.</li></ol>':'')+'</div>'+
        /* workouts */
        '<div class="prow hcard"><b class="hh">Workouts</b>'+
          '<div style="display:flex;gap:6px;flex-wrap:wrap">'+LV.map(function(l,i){ return '<button class="chip mini-chip'+(HL.lvl===i?' on':'')+'" data-lvl="'+i+'">'+l[0]+'</button>'; }).join('')+'</div>'+
          '<p style="margin:0;color:var(--ink);font-weight:600">'+LV[HL.lvl][1]+'</p>'+
          '<div style="display:flex;gap:4px;flex-wrap:wrap">'+wdays+'</div>'+
          '<label class="f">Reminder time<input type="time" id="hWTime" value="'+HL.wtime+'"></label>'+
          '<div class="trow" style="background:#fff"><span><b>Steps goal</b><br><span class="tsub">+500 every week</span></span><span class="num tv">8,000 → 8,500</span><span></span></div></div>'+
        /* women */
        /* men: ask first whether to follow the partner's cycle (Armen 2026-12-12) */
        '<div class="prow hcard" id="cycCard">'+(male?'<div class="swrow"><b class="hh">Partner’s cycle</b>'+sw('partner',!!HL.partner)+'</div>'+(HL.partner?'':'<p class="tiny">Do you want to follow your partner’s cycle?</p>'):'<div class="swrow"><b class="hh">Cycle tracker</b>'+sw('women',HL.women)+'</div>')+
          (cycOn?
            '<div class="grid" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:8px"><div class="mini2"><span>Cycle day</span><b class="num">'+cday+'</b><em>'+ph+'</em></div><div class="mini2"><span>Next period</span><b class="num">'+dLeft+'</b><em><span>days</span> · <span>'+fdx(nxt)+'</span></em></div><div class="mini2"><span>Average cycle</span><b class="num">'+cy.len+'</b><em><span>days</span> · <span>period</span> '+cy.per+'</em></div></div>'+
            '<div class="cycstrip">'+strip+'</div>'+
            '<div class="sumrow" style="align-items:center"><button class="calnav" id="cPrev" aria-label="Previous month"'+(cM>-3?'':' disabled')+'>‹</button><b style="color:var(--ink)"><span>'+MON[((cMo%12)+12)%12]+'</span> '+(cY+Math.floor(cMo/12))+'</b><button class="calnav" id="cNext" aria-label="Next month"'+(cM<3?'':' disabled')+'>›</button></div>'+
            '<div class="cal cal3">'+ccells+'</div>'+
            '<div class="legend2"><span><i class="lg" style="background:#FF8466"></i>Period</span><span><i class="lg" style="background:#fff;box-shadow:inset 0 0 0 2px #FF8466"></i>Expected period</span><span><i class="lg" style="background:#CFEFEA"></i>Fertile days</span><span><i class="lg" style="background:#3FB6A8"></i>Ovulation</span></div>'+
            (water&&!male?'<div class="alert"><span>Weight may go up this week because your body holds water. That’s normal, not fat.</span></div>':'')+
            '<b class="hh" style="font-size:16px">Period log</b>'+
            '<div class="ctbl"><table><thead><tr><th>Start</th><th>Days</th><th>Cycle</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
            '<div class="form2" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)"><label class="f">Period started<input type="date" id="cAddD" value="2026-10-29" max="2026-10-29"></label><label class="f">Days<input type="number" id="cAddN" min="1" max="10" value="'+cy.per+'"></label></div>'+
            '<p id="cErr" class="tiny" style="color:#C2410C;font-weight:800" hidden>Choose a date and 1–10 days.</p>'+
            '<button class="btn btn-green" id="cAdd" style="width:100%">+ Log period</button>'
          :(male?'':'<p class="tiny">Optional. Helps explain weight changes during your cycle.</p>'))+
          ((male&&!HL.partner)?'':'<div class="swrow"><b class="hh">'+(male?'My partner is pregnant':'I’m pregnant')+'</b>'+sw('preg',!!HL.preg)+'</div>')+
          (HL.preg&&!(male&&!HL.partner)?'<label class="f">'+(male?'First day of her last period':'First day of last period')+'<input type="date" id="hLmp" value="'+HL.lmp+'"></label><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr));gap:8px"><div class="mini2"><span>Week</span><b class="num">'+pw+'</b></div><div class="mini2"><span>Due date</span><b class="num">'+dueS+'</b></div></div>'+(male?'<div class="alert"><span>Congratulations! Our dietitian can build a pregnancy meal plan for your partner.</span></div>':'<div class="alert"><span>Weight-loss plans are turned off during pregnancy. Our dietitian will build a pregnancy plan with you.</span></div>'):'')+
          ((male&&!HL.partner)?'':'<p class="tiny">Your cycle and pregnancy data stays private. You can delete it any time.</p>')+
          ((cycOn||(HL.preg&&!(male&&!HL.partner)))?'<button class="lnk" id="hWipe">Delete my cycle data</button>':'')+'</div>'+
        '</div>';
      function upd(){ saveHL(); renderApp(); }
      $$('[data-sw]',P).forEach(function(b){ b.onclick=function(){ var k=b.dataset.sw; if(k==='women'||k==='preg'||k==='partner') HL[k]=!HL[k]; else HL.rem[k]=!HL.rem[k]; upd(); }; });
      setTimeout(function(){ $$('.swrow',P).forEach(function(r){ var b=r.querySelector('.sw'), l=r.firstElementChild; if(b&&l&&l!==b) b.setAttribute('aria-label',l.textContent.trim()); }); },0);
      $('#hWake').onchange=function(){ HL.wake=this.value||'07:00'; upd(); }; $('#hSleep').onchange=function(){ HL.sleep=this.value||'23:00'; upd(); };
      $$('[data-dose]',P).forEach(function(b){ b.onclick=function(){ var key=b.dataset.dose, i=+key.split('-')[0], m=A.meds[i]; if(A.taken[key]){ delete A.taken[key]; m.stock+=m.q; } else { A.taken[key]=1; m.stock=Math.max(0,m.stock-m.q); toast(m.name+' ✓'); } saveMeds(); renderApp(); }; });
      $$('[data-delmed]',P).forEach(function(b){ b.onclick=function(){ A.meds.splice(+b.dataset.delmed,1); A.taken={}; saveMeds(); renderApp(); toast('Medicine removed'); }; });
      $('#hAddMed').onclick=openMed;
      $$('[data-hsex]',P).forEach(function(b){ b.onclick=function(){ HL.sex=b.dataset.hsex; HL.sexPicked=1; upd(); }; });
      $$('[data-bf]',P).forEach(function(inp){ inp.onchange=function(){ var v=parseFloat(inp.value); if(v>0){ HL[inp.dataset.bf]=cmU? v/2.54 : v; upd(); } }; });
      $('#hTipPrev').onclick=function(){ if(HL.tip>0){ HL.tip--; upd(); } }; $('#hTipNext').onclick=function(){ if(HL.tip<29){ HL.tip++; upd(); } };
      $('#hSos').onclick=function(){ HL.sos=!HL.sos; upd(); };
      $$('[data-lvl]',P).forEach(function(b){ b.onclick=function(){ HL.lvl=+b.dataset.lvl; upd(); }; });
      $$('[data-wd]',P).forEach(function(b){ b.onclick=function(){ var d=+b.dataset.wd, ix=HL.wdays.indexOf(d); if(ix>=0) HL.wdays.splice(ix,1); else HL.wdays.push(d); upd(); }; });
      $('#hWTime').onchange=function(){ HL.wtime=this.value||'18:30'; upd(); };
      if($('#cPrev')){ $('#cPrev').onclick=function(){ HL.cycM=(HL.cycM||0)-1; upd(); }; $('#cNext').onclick=function(){ HL.cycM=(HL.cycM||0)+1; upd(); };
        $('#cAddD').oninput=$('#cAddN').oninput=function(){ $('#cErr').hidden=true; };
        $('#cAdd').onclick=function(){ var dv=$('#cAddD').value, nv=parseInt($('#cAddN').value,10); if(!dv||!(nv>=1&&nv<=10)){ $('#cErr').hidden=false; return; }
          cy.hist=cy.hist.filter(function(h){ return h.s!==dv; }); cy.hist.push({s:dv,d:nv}); upd(); toast('Period logged'); };
        $$('[data-cdel]',P).forEach(function(b){ b.onclick=function(){ var k=b.dataset.cdel; cy.hist=cy.hist.filter(function(h){ return h.s!==k; }); upd(); toast('Entry deleted'); }; }); }
      if($('#hLmp')) $('#hLmp').onchange=function(){ if(this.value){ HL.lmp=this.value; upd(); } };
      if($('#hWipe')) $('#hWipe').onclick=function(){ HL.women=false; HL.preg=false; HL.partner=false; HL.cyc={last:'2026-10-14',len:28,per:5,hist:[{s:'2026-10-14',d:5}]}; HL.lmp='2026-09-01'; upd(); toast('Cycle data deleted'); };
    } else {
      P.innerHTML='<div class="tiles"><div class="tile" style="cursor:default"><span class="lbl">Day 1</span><span class="ov">[photo]</span></div><div class="tile" style="cursor:default"><span class="lbl">Day 8</span><span class="ov">[photo]</span></div><div class="tile" style="cursor:default"><span class="lbl">Day 16</span><span class="ov">[photo]</span></div><button class="tile alt" id="aAddPhoto" style="display:flex;align-items:center;justify-content:center"><span style="font:900 34px var(--display);color:var(--green)">+</span></button></div><p style="color:var(--muted);font-size:13px;text-align:center;margin:12px 0 0">Private before/after photos · only you can see them</p>';
      $('#aAddPhoto').onclick=function(){ toast('Photo upload works in the real app'); };
    }
    if(A.focus){
      var f=FOC[A.focus], list=P.querySelector('.plist');
      if(f&&f.length>1&&list){ var rows=[].filter.call(list.children,function(e){ return e.classList.contains('prow'); }); if(A.focus==='weight'){ var wcd=list.querySelector('[data-wcard]'); if(wcd) rows=[wcd]; f=[f[0],0]; } if(A.focus==='measure'){ var bcd=list.querySelector('[data-demo="body"]'); if(bcd){ bcd.hidden=false; rows=[bcd]; f=[f[0],0]; } } /* «Body» always shows the body card, also for a new account (Armen 2026-12-14) */ [].slice.call(list.children).forEach(function(e){ if(e!==rows[f[1]]) e.remove(); }); }
      var nm=A.focus==='quest'?{n:'Questionnaire'}:(A.ringAll||[]).filter(function(x){ return x.k===A.focus; })[0];
      var hd=document.createElement('div'); hd.className='focushead'; hd.innerHTML='<b>'+(nm?nm.n:'')+'</b><button class="a-icon" id="focX" aria-label="Close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
      P.insertBefore(hd,P.firstChild); $('#focX').onclick=function(){ A.focus=null; renderApp(); };
    }
    A.tab=realTab;
  }
  document.addEventListener('click',function(e){ var rb=e.target.closest&&e.target.closest('#hRemSet'); if(!rb) return; e.preventDefault(); e.stopPropagation(); openHab('settings'); setTimeout(function(){ var n=document.getElementById('setNotif'), sh=document.querySelector('#habSheet>.sheet'); if(n&&sh) sh.scrollTop=Math.max(0,n.offsetTop-40); },60); },true);
  $$('#aTabs button').forEach(function(b){ b.onclick=function(){ if(A.tab===b.dataset.tab&&!A.focus) return; A.focus=null; A.tab=b.dataset.tab; navPush(); renderApp(); }; });
  $('#aChartBtn').onclick=$('#aDash').onclick=$('#aAvatarBtn').onclick=function(){ var o=A.tab; A.tab='progress'; if(o!=='progress') navPush(); else navPush(); renderApp(); $('#aTabs').scrollIntoView({behavior:'smooth',block:'start'}); };
  function sPaint(){ $('#sVal').value=A.draft?wtNum(A.draft):''; $('#sErr').hidden=true; }
  function openSheet(){ A.draft=wLast(); sPaint(); $('#sUnit').textContent=wtK()?'kg':'lbs'; $('#aSheet').hidden=false; if(A.draft) $('#sSave').focus(); else $('#sVal').focus(); }
  function closeSheet(){ $('#aSheet').hidden=true; }
  $('#aLogBtn').onclick=function(){ A.focus = A.focus==='quest'?null:'quest'; navPush(); renderApp(); if(A.focus) $('#aTabs').scrollIntoView({behavior:'smooth',block:'start'}); }; $('#aPlus').onclick=openSheet;
  $('#isPlus').onclick=function(){ if(location.hash==='#my-apri') openSheet(); else location.hash='quiz'; };
  $('#lpBtn').onclick=function(e){ e.stopPropagation(); var m=$('#lpMenu'); m.hidden=!m.hidden; this.setAttribute('aria-expanded',!m.hidden); };
  document.addEventListener('click',function(e){ if(!e.target.closest('#lp')){ $('#lpMenu').hidden=true; $('#lpBtn').setAttribute('aria-expanded','false'); } }); $('#sCancel').onclick=closeSheet;
  $('#aSheet').onclick=function(e){ if(e.target===this) closeSheet(); };
  function sStep(d){ if(!A.draft) A.draft=wLast()||(wtK()?70/0.4536:160); A.draft=Math.round((A.draft+d*(wtK()?0.2205:0.2))*100)/100; sPaint(); }
  /* − / + : one tap = 0.1 kg (0.2 lb); hold to go fast (Armen 2026-12-15) */
  [['#sMinus',-1],['#sPlus',1]].forEach(function(x){ var b=$(x[0]), t1=null, t2=null, held=false; function stop(){ clearTimeout(t1); clearInterval(t2); }
    b.addEventListener('pointerdown',function(e){ held=false; stop(); t1=setTimeout(function(){ held=true; var n=0; t2=setInterval(function(){ n++; sStep(x[1]*(n>15?5:1)); },90); },400); });
    ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ b.addEventListener(ev,stop); });
    b.onclick=function(){ if(held){ held=false; return; } sStep(x[1]); }; });
  $('#sVal').addEventListener('input',function(){ var v=parseFloat(String(this.value).replace(',','.')); $('#sErr').hidden=true; A.draft=v>0?Math.round((wtK()?v/0.4536:v)*100)/100:0; });
  $('#sVal').addEventListener('focus',function(){ var t=this; setTimeout(function(){ try{ t.select(); }catch(x){} },0); });
  $('#sVal').addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); $('#sSave').click(); } });

  $('#medPhoto').onchange=function(){ var f=this.files&&this.files[0]; if(!f) return; var r=new FileReader(); r.onload=function(){ medPhoto=r.result; $('#medPrev').src=medPhoto; $('#medPrev').hidden=false; }; r.readAsDataURL(f); };
  $('#medCancel').onclick=function(){ $('#medSheet').hidden=true; };
  $('#aRingMore').onclick=function(){ A.ringOpen=!A.ringOpen; renderApp(); };
  $('#aRingEdit').onclick=function(){ openHab('rings'); };
  $('#habX').onclick=closeHab; $('#habSheet').onclick=function(e){ if(e.target===this) closeHab(); };
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!$('#habSheet').hidden) closeHab(); });
  $('#medSheet').onclick=function(e){ if(e.target===this) this.hidden=true; };
  ['medName','medMg'].forEach(function(id){ $('#'+id).addEventListener('input',function(){ $('#medErr').hidden=true; }); });
  $('#medForm').addEventListener('submit',function(e){ e.preventDefault(); var nm=$('#medName').value.trim(), mg=parseFloat($('#medMg').value);
    if(!nm||!(mg>0)){ $('#medErr').hidden=false; return; }
    A.meds.push({name:nm,mg:mg,form:$('#medForm2').value,q:Math.max(1,+$('#medQ').value||1),n:+$('#medN').value,food:$('#medFood').value,stock:Math.max(0,+$('#medStock').value||0),days:+$('#medDays').value||0,photo:medPhoto,at:$$('#medTimes input').map(function(i){ return i.value; }).filter(Boolean)});
    saveMeds(); $('#medSheet').hidden=true; A.tab='health'; renderApp(); toast('Medicine added'); });
  $('#sSave').onclick=function(){ if(!wOk(A.draft)){ var se=$('#sErr'); se.textContent=(typeof T0==='function'?T0:function(x){ return x; })(wtK()?'Enter a weight between 20 and 400 kg':'Enter a weight between 44 and 900 lbs'); se.hidden=false; $('#sVal').focus(); return; } A.w=(A.w||[]).filter(wOk); A.w.push(A.draft); if(A.w.length>16) A.w.shift(); /* «+» weight always gets today's date, also when it equals the last weight (Armen 2026-12-14) */ try{ var sg=typeof MB!=='undefined'&&MB.user, L=sg?(MB.wlog=MB.wlog||[]):(A.wl||null), td=sg?mbToday():wIso(new Date()); if(L){ var la=L[L.length-1]; if(la&&la.d===td) la.w=A.draft; else L.push({d:td,w:A.draft}); } if(sg) mbSave(true); }catch(x){} closeSheet(); renderApp(); toast('Saved: '+fWt(A.draft)); };
  function openMeas(){ var cm=U.len==='cm', EMPTYM=false; try{ var bx=JSON.parse(localStorage.getItem('myapri-body')||'null'); EMPTYM=(typeof MB!=='undefined'&&MB.user)&&!(bx&&bx.hist&&bx.hist.length); }catch(x){} $('#mFields').innerHTML=BODY.map(function(m,i){ return '<label><span class="mfi" aria-hidden="true">'+measPhoto(m.k,(A.hl&&A.hl.sex)==='f'?'f':'m',150,90)+'</span><span>'+m.k+' ('+(cm?'cm':'in')+')</span>'+(HINTS[m.k]?'<span class="mfh">'+HINTS[m.k]+'</span>':'')+'<input type="number" step="0.1" inputmode="decimal" data-mi="'+i+'" value="'+(EMPTYM?'':(cm?f1(m.v*2.54):f1(m.v)))+'"></label>'; }).join(''); $('#mSheet').hidden=false; }
  $('#mCancel').onclick=function(){ $('#mSheet').hidden=true; };
  $('#stopCancel').onclick=function(){ $('#stopSheet').hidden=true; };
  $('#stopSheet').onclick=function(e){ if(e.target===this) this.hidden=true; };
  $('#pMinus').onclick=function(){ A.pdays=Math.max(1,(A.pdays||3)-1); $('#pDays').textContent=A.pdays; };
  $('#pPlus').onclick=function(){ A.pdays=Math.min(14,(A.pdays||3)+1); $('#pDays').textContent=A.pdays; };
  $('#stopForm').addEventListener('submit',function(e){ e.preventDefault(); if(typeof MB!=='undefined'&&MB.user){ var fv=$('#sStopSel').value, nd=A.pdays||3, wy=$('#sStopWhy').value, sbt=$('#stopForm [type=submit]')||$('#stopForm button.btn'); if(!/^\d{4}-\d\d-\d\d$/.test(fv)) return; if(sbt) sbt.disabled=true;
    mbClient(function(sb){ sb.rpc('apri_pause_request',{p_from:fv,p_days:nd,p_why:wy}).then(function(x){ if(sbt) sbt.disabled=false; if(x.error){ var c=(String(x.error.message||'').match(/too_soon|already_pending|limit|not_linked/)||[])[0]; toast(PZERR[c]||'Could not send. Please try again.'); return; } $('#stopSheet').hidden=true; toast('Request sent to our team'); window.APRI_PLAN_AT=0; planLoad(); }); }); return; }
    var k=+$('#sStopSel').value; var t3=new Date(); A.pause={date:new Date(t3.getFullYear(),t3.getMonth(),t3.getDate()+k),days:A.pdays||3,why:$('#sStopWhy').value}; $('#stopSheet').hidden=true; A.calM=1; renderApp(); toast('Request sent to our team'); });
  $('#mSheet').onclick=function(e){ if(e.target===this) this.hidden=true; };
  $('#mForm').addEventListener('submit',function(e){ e.preventDefault(); var cm=U.len==='cm'; var ent={}; $$('#mFields input').forEach(function(inp){ var v=parseFloat(inp.value); if(v>0){ var m=BODY[+inp.dataset.mi]; m.v=Math.round((cm?v/2.54:v)*10)/10; m.d=Math.round((m.v-m.s)*10)/10; ent[m.k]=m.v; } }); if(typeof MB!=='undefined'&&MB.user&&Object.keys(ent).length){ /* real customer: keep the history in myapri-body (synced) so the card shows their own numbers */ var bx=null; try{ bx=JSON.parse(localStorage.getItem('myapri-body')||'null'); }catch(x){} if(!bx||!bx.hist) bx={start:{},cur:{},hist:[]}; Object.keys(ent).forEach(function(k){ if(bx.start[k]==null) bx.start[k]=ent[k]; bx.cur[k]=ent[k]; }); bx.hist.push({d:new Date().toISOString().slice(0,10),v:Object.assign({},ent)}); A.bm=bx; bmSave(); if(typeof mbSave==='function') mbSave(); } $('#mSheet').hidden=true; A.tab='progress'; renderApp(); toast('Measurements saved'); });
  $('#aShareBtn').onclick=function(){ openHab('settings'); };
  $('#aMeBtn').onclick=function(){ openHab('me'); }; pfJoin();
  $('#aFamBtn').onclick=function(){ location.hash='family'; };
  $('#aAvCam').onclick=function(){ A.meReopen=0; avPick(); };
  $('#aAvFile').onchange=function(){ var f=this.files&&this.files[0]; avLoad(f,function(){ if(A.meReopen&&!$('#habSheet').hidden&&habK==='me') meSheet(); }); };
  /* contact: phone icon next to the name → call or text the office or the driver line (Armen 2026-12-12) */
  $('#aContactBtn').onclick=function(){ var d=document.getElementById('callDlg'); if(!d){ d=document.createElement('dialog'); d.id='callDlg'; d.className='call-dlg'; d.setAttribute('aria-labelledby','callH');
      var row=function(ic,t1,t2,num,lbl){ return '<div class="call-g"><div class="call-h"><span class="call-ic" aria-hidden="true">'+ic+'</span><span><b>'+t1+'</b><small>'+t2+'</small></span></div><div class="call-b"><a class="btn btn-green" href="tel:'+num+'"><span>📞</span> <span>Call</span></a><a class="btn btn-line" href="sms:'+num+'"><span>💬</span> <span>Text</span></a></div></div>'; };
      d.innerHTML='<div class="call-top"><h2 id="callH">Contact us</h2><button type="button" class="call-x" aria-label="Close">×</button></div>'+
        row('🏢','<span>Office</span>','<span>Orders, payments, your plan</span> · <span class="num">(515) 522-5555</span>','+15155225555')+
        row('🚚','<span>My driver</span>','<span>Today’s delivery</span> · <span class="num">(888) 528-1312</span>','+18885281312');
      document.body.appendChild(d); d.addEventListener('click',function(e){ if(e.target===d||e.target.closest('.call-x')) d.close(); }); }
    if(d.showModal) d.showModal(); else d.setAttribute('open',''); var f=d.querySelector('a'); if(f) f.focus(); };
  /* ---- notifications: our texts (apri_my_chat), today's delivery (apri_my_delivery), today's water and steps ---- */
  var NTF={msgs:null,at:0}, ntfSeen=function(){ try{ return +localStorage.getItem('myapri-ntf-seen')||0; }catch(e){ return 0; } };
  /* read state: «Mark all as read» moves the seen time; tapping one notification marks only that one (Armen 2026-12-14) */
  var ntfRead=function(){ try{ return JSON.parse(localStorage.getItem('myapri-ntf-read')||'[]'); }catch(e){ return []; } }, ntfIsNew=function(x){ return !x.live&&x.t>ntfSeen()&&ntfRead().indexOf(x.k)<0; };
  function ntfLoad(force){ if(typeof MB==='undefined'||!MB.user) return; if(!force&&Date.now()-NTF.at<60000) return; NTF.at=Date.now();
    try{ mbClient(function(sb){ sb.rpc('apri_my_chat').then(function(x){ var d=x&&x.data||{}; NTF.msgs=(d.ok&&d.msgs)||[]; ntfPaint(); });
      sb.rpc('apri_my_delivery').then(function(x){ if(!x.error&&x.data){ window.APRI_TRK=x.data; ntfPaint(); } }); }); }catch(e){} }
  function ntfItems(){ var L=[], now=Date.now(), T=window.APRI_TRK, st=T&&T.linked&&T.stop;
    if(st&&st.today){ if(st.status==='delivered') L.push({t:st.done_at?Date.parse(st.done_at):now,ic:'✅',h:'Your meals were delivered',b:'',go:'delivery',k:'d'+(st.done_at||'')});
      else if(st.status==='assigned') L.push({t:now,ic:'🚚',h:'Delivery today',b:st.eta?'<span>Arriving around</span> <span class="num">'+qzEsc(st.eta)+'</span>':'',go:'delivery',live:1}); }
    (NTF.msgs||[]).forEach(function(m){ if(m&&!m.me&&m.body) L.push({t:Date.parse(m.at)||0,ic:'💬',h:'Message from Apricota',b:qzEsc(String(m.body).slice(0,160)),go:'messages',k:'m'+m.id}); });
    var w=+A.water||0, s=+A.steps||0, hr=new Date().getHours();
    if(hr>=11&&w<8) L.push({t:now,ic:'💧',h:'Water today',b:'<span class="num">'+w+' / 8</span> <span>glasses</span>',go:'today',live:1});
    if(hr>=15&&s<8000) L.push({t:now,ic:'👟',h:'Steps today',b:'<span class="num">'+s.toLocaleString('en-US')+' / 8,000</span>',go:'health',live:1});
    return L.sort(function(a,b){ return b.t-a.t; }); }
  function ntfUnread(L){ return L.filter(ntfIsNew).length; }
  function ntfPaint(){ var n=document.getElementById('aBellN'), b=document.getElementById('aBell'); if(!n||!b) return; var c=ntfUnread(ntfItems());
    n.hidden=!c; n.textContent=c>9?'9+':String(c||''); b.setAttribute('aria-label',c?'Notifications, '+c+' new':'Notifications');
    var d=document.getElementById('ntfDlg'); if(d&&d.open) ntfFill(d); }
  function ntfFill(d){ var L=ntfItems(), day=new Date(); day.setHours(0,0,0,0); var mk=d.querySelector('.ntf-all'); if(mk) mk.hidden=!ntfUnread(L);
    var hm=function(t){ var z=new Date(t); return z.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}); }, dm=function(t){ var z=new Date(t), lg=document.documentElement.lang; return (lg==='hy'?['հնվ','փետ','մարտ','ապր','մայ','հուն','հուլ','օգս','սեպ','հոկ','նոյ','դեկ'][z.getMonth()]+' '+z.getDate():z.toLocaleDateString({ru:'ru-RU',es:'es-US'}[lg]||'en-US',{month:'short',day:'numeric'}))+', '+hm(t); };
    var row=function(x){ return '<li><button type="button" class="ntf-i'+(ntfIsNew(x)?' new':'')+'" data-ntf="'+x.go+'" data-k="'+qzEsc(x.k||'')+'">'+(ntfIsNew(x)?'<span class="vh">New: </span>':'')+'<span class="ntf-ic" aria-hidden="true">'+x.ic+'</span><span class="ntf-t"><b>'+x.h+'</b>'+(x.b?'<small>'+x.b+'</small>':'')+(x.live?'':'<time class="num">'+(x.t>=day.getTime()?hm(x.t):dm(x.t))+'</time>')+'</span></button></li>'; };
    var td=L.filter(function(x){ return x.live||x.t>=day.getTime(); }), old=L.filter(function(x){ return !x.live&&x.t<day.getTime(); }).slice(0,30);
    d.querySelector('.ntf-list').innerHTML=(L.length?'':'<li class="ntf-empty">No notifications yet. Delivery updates and our messages will appear here.</li>')+
      (td.length?'<li class="ntf-g">Today</li>'+td.map(row).join(''):'')+(old.length?'<li class="ntf-g">Earlier</li>'+old.map(row).join(''):''); }
  $('#aBell').onclick=function(){ var d=document.getElementById('ntfDlg'); if(!d){ d=document.createElement('dialog'); d.id='ntfDlg'; d.className='call-dlg'; d.setAttribute('aria-labelledby','ntfH');
      d.innerHTML='<div class="call-top"><h2 id="ntfH">Notifications</h2><button type="button" class="call-x" aria-label="Close">×</button></div><div class="ntf-bar"><button type="button" class="btn btn-line ntf-all">✓ <span>Mark all as read</span></button></div><ul class="ntf-list"></ul>';
      document.body.appendChild(d);
      d.addEventListener('click',function(e){ if(e.target===d||e.target.closest('.call-x')){ d.close(); return; }
        if(e.target.closest('.ntf-all')){ try{ localStorage.setItem('myapri-ntf-seen',String(Date.now())); localStorage.removeItem('myapri-ntf-read'); }catch(x){} ntfFill(d); ntfPaint(); var lst=d.querySelector('.ntf-list'); if(lst){ lst.setAttribute('tabindex','-1'); lst.focus(); } try{ toast('All marked as read'); }catch(x){} return; }
        var it=e.target.closest('[data-ntf]'); if(!it) return; var g=it.dataset.ntf; if(it.dataset.k){ var R=ntfRead(); if(R.indexOf(it.dataset.k)<0){ R.push(it.dataset.k); try{ localStorage.setItem('myapri-ntf-read',JSON.stringify(R.slice(-200))); }catch(x){} } } d.close();
        if(g==='messages'){ location.hash='messages'; return; } var o=A.tab; A.tab=g; A.focus=null; if(o!==g) navPush(); renderApp(); try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(x){} });
      d.addEventListener('close',function(){ ntfPaint(); $('#aBell').focus(); }); }
    ntfFill(d);
    if(d.showModal) d.showModal(); else d.setAttribute('open',''); var f=d.querySelector('.call-x'); if(f) f.focus(); ntfLoad(true); };
  setTimeout(function(){ ntfPaint(); ntfLoad(true); },1500); setInterval(function(){ if(document.visibilityState==='visible') ntfLoad(); },120000);
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') ntfLoad(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!$('#aSheet').hidden) closeSheet(); });

  paintUnits();


  /* Messages: the customer's conversation with the Apricota team (same thread managers see in Chef Apri) */
  (function(){
    var L=document.getElementById('msgList'), F=document.getElementById('msgForm'), T=document.getElementById('msgTxt'), timer=null, state={msgs:null,ses:false,why:''};
    function lg(){ try{ return localStorage.getItem('myapri-lang')||'en'; }catch(x){ return 'en'; } }
    function esc(t){ return String(t==null?'':t).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    var MN={hy:['հունվարի','փետրվարի','մարտի','ապրիլի','մայիսի','հունիսի','հուլիսի','օգոստոսի','սեպտեմբերի','հոկտեմբերի','նոյեմբերի','դեկտեմբերի'],ru:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],es:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],en:['January','February','March','April','May','June','July','August','September','October','November','December']};
    function tm(iso){ var d=new Date(iso), H=d.getHours(), M=('0'+d.getMinutes()).slice(-2); return lg()==='en'? ((H%12)||12)+':'+M+(H<12?' am':' pm') : H+':'+M; }
    function day(iso){ var d=new Date(iso), l=lg(), t=new Date(), y=new Date(Date.now()-864e5); if(d.toDateString()===t.toDateString()) return '<span>Today</span>'; if(d.toDateString()===y.toDateString()) return '<span>Yesterday</span>'; var m=(MN[l]||MN.en)[d.getMonth()]; return l==='en'? m+' '+d.getDate() : d.getDate()+' '+m; }
    var SAMPLE=[{me:false,who:'team',body:'Hi! Your plan starts tomorrow. Delivery is between 3 and 10 pm. 🍽',at:new Date(Date.now()-864e5).toISOString()},{me:true,body:'Great, thank you! Can you leave it at the door?',at:new Date(Date.now()-863e5).toISOString()},{me:false,who:'driver',body:'Delivered ✓ Left at the door.',at:new Date(Date.now()-36e5).toISOString()}];
    function paint(){
      var M=state.msgs, demo=!state.ses, h='';
      if(demo) M=SAMPLE;
      var last='';
      (M||[]).forEach(function(m){ var dk=new Date(m.at).toDateString(); if(dk!==last){ last=dk; h+='<div class="msg-day">'+day(m.at)+'</div>'; }
        h+='<div class="msg-b '+(m.me?'me':'them'+(m.who==='driver'?' drv':''))+'">'+(!m.me&&m.who==='driver'?'<small class="msg-who">🚚 <span>Driver</span></small>':'')+'<p>'+esc(m.body).replace(/\n/g,'<br>')+'</p><time>'+tm(m.at)+'</time></div>'; });
      if(!demo&&M&&!M.length) h+='<p class="msg-empty"><span>No messages yet. Write to us and we’ll reply soon.</span></p>';
      if(demo) h='<div class="msg-demo"><b><span>Log in to write to us</span></b><span>Here is how a conversation looks.</span><a class="btn btn-green" href="#my-apri" style="min-height:40px;padding:0 16px;font-size:14px"><span>Log in</span></a></div>'+h;
      if(state.why==='phone') h+='<p class="msg-empty"><span>Add your phone number in my Apricota → Settings so we can find your plan.</span></p>'; else if(state.web) h+='<p class="msg-empty"><span>We answer here, in Messages. Add your phone number in Settings to also get our texts by SMS.</span></p>';
      L.innerHTML=h; if(window.translateEl) translateEl(L); L.scrollTop=L.scrollHeight;
      F.querySelectorAll('textarea,button').forEach(function(x){ x.disabled=demo; }); document.querySelectorAll('#msgQuick button').forEach(function(x){ x.disabled=demo; });
    }
    function load(){ try{ mbClient(function(sb){ sb.auth.getSession().then(function(r){ state.ses=!!(r.data&&r.data.session); if(!state.ses){ paint(); return; }
      sb.rpc('apri_my_chat').then(function(x){ if(x.error){ state.msgs=state.msgs||[]; paint(); return; } var d=x.data||{}; state.why=d.ok?'':(d.why||''); state.web=!!d.web; var n=(d.msgs||[]); var ch=!state.msgs||state.msgs.length!==n.length; state.msgs=n; if(ch) paint(); }); }); }); }catch(e){ paint(); } }
    function send(txt){ txt=String(txt||'').trim(); if(!txt) return; var qb=[].slice.call(document.querySelectorAll('#msgQuick [data-mq] span')).map(function(x){ return x.textContent.trim()+':'; }); if(qb.indexOf(txt)>=0){ /* agent 2026-12-25: a quick-button label alone («Pause deliveries:») reached the team with no details → ask for them first */ var hm='Write the details after the colon, then send.', hx={hy:0,ru:1,es:2}[document.documentElement.lang], ht=window.APRI_TRD&&window.APRI_TRD(hm); try{ T.setCustomValidity(ht&&hx!=null?ht[hx]:hm); T.reportValidity(); }catch(e){} T.focus(); try{ T.setSelectionRange(T.value.length,T.value.length); }catch(e){} return; } var b=document.getElementById('msgSend'); b.disabled=true;
      mbClient(function(sb){ sb.rpc('apri_my_send',{p_body:txt}).then(function(x){ b.disabled=false; var d=x.data||{};
        if(x.error||!d.ok){ if(window.toast) toast(d.why==='limit'?'Too many messages. Try again later.':d.why==='phone'?'Add your phone number in Settings first.':'Couldn’t send. Please try again.'); return; }
        try{ sb.functions.invoke('apri-contact',{body:{action:'webping'}}).catch(function(){}); }catch(e){} /* the manager gets an SMS right away (Armen 2026-12-15) */ T.value=''; T.style.height=''; (state.msgs=state.msgs||[]).push({me:true,body:txt,at:new Date().toISOString()}); paint(); setTimeout(load,1500); }); }); }
    F.addEventListener('submit',function(e){ e.preventDefault(); send(T.value); });
    T.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); send(T.value); } });
    T.addEventListener('input',function(){ try{ T.setCustomValidity(''); }catch(e){} T.style.height=''; T.style.height=Math.min(T.scrollHeight,140)+'px'; });
    document.getElementById('msgQuick').addEventListener('click',function(e){ var b=e.target.closest('[data-mq]'); if(!b) return; var t=b.querySelector('span'); T.value=(t?t.textContent:b.dataset.mq)+': '; T.focus(); });
    window.msgOpen=function(){ paint(); load(); clearInterval(timer); timer=setInterval(load,20000); };
    window.msgClose=function(){ clearInterval(timer); timer=null; };
  })();
  /* menu showcase */
  var DISHES=[["Chicken breast with asparagus", "l", "", "ch", 0, 1, "d35"], ["Salmon with asparagus", "d", "", "fi", 0, 1, "d55"], ["Chicken salad", "l", "salad", "ch", 0, 1, "d33"], ["Chicken cutlet with beet salad", "l", "", "ch", 0, 1, "d31"], ["Grape leaf dolma with summer salad", "l", "", "bf", 1, 1, "d20"], ["Khashlama", "l", "", "bf", 1, 1, "d22"], ["Chicken and spinach with Roquefort sauce", "d", "", "ch", 0, 1, "d74"], ["Shrimp with sweet peppers and rice", "l", "", "fi", 0, 0, "d23"], ["Uzbek plov", "l", "", "bf", 0, 1, "d21"], ["Yogurt with cereal and berries", "b", "", "ve", 0, 0, "d01"], ["Bread with smoked salmon", "b", "", "fi", 0, 0, "d03"], ["Chia yogurt pudding", "b", "", "ve", 0, 0, "d17"], ["Wheat pilaf with kufta", "l", "", "bf", 1, 0, "d27"], ["Sweet crepes", "b", "", "ve", 0, 0, "d02"], ["Avocado toast", "b", "", "ve", 0, 0, "d16"], ["Lavash roll", "b", "", "ch", 1, 0, "d07"], ["Yogurt with nuts, banana and honey", "b", "", "ve", 0, 0, "d18"], ["Blueberry waffles", "b", "", "ve", 0, 0, "d10"], ["Mushroom omelet", "b", "", "eg", 0, 0, "d08"], ["Green pea omelet", "b", "", "eg", 0, 0, "d19"], ["Boiled eggs", "b", "", "eg", 0, 0, "d15"], ["Yogurt with berries and honey", "b", "", "ve", 0, 0, "d11"], ["Cottage cheese with berries", "b", "", "ve", 0, 0, "d13"], ["Bread with mozzarella", "b", "", "ve", 0, 0, "d09"], ["Crispbread with cheese, honey and butter", "b", "", "ve", 0, 0, "d84"], ["Spinach lavash with salmon", "b", "", "fi", 0, 0, "d14"], ["Pancakes", "b", "", "ve", 0, 0, "d12"], ["Spas", "l", "soup", "ve", 1, 0, "d24"], ["Meatball soup", "l", "soup", "bf", 1, 0, "d26"], ["Beef and chickpea soup", "l", "soup", "bf", 1, 0, "d71"], ["Borscht", "l", "soup", "bf", 0, 0, "d38"], ["Chicken soup", "l", "soup", "ch", 0, 0, "d69"], ["Baby potatoes with Korean carrot salad", "l", "", "ve", 0, 0, "d40"], ["Chickpea salad", "l", "salad", "ve", 0, 0, "d29"], ["Armenian summer stew", "l", "", "bf", 1, 0, "d32"], ["Cabbage dolma with summer salad", "l", "", "bf", 1, 0, "d34"], ["Stuffed eggplant", "l", "", "bf", 1, 0, "d72"], ["Lentil cutlets with cabbage salad", "l", "", "ve", 0, 0, "d25"], ["Grilled eggplant with green orzo", "l", "", "ve", 0, 0, "d77"], ["Beef noodles", "l", "", "bf", 0, 0, "d82"], ["Buckwheat with labneh salad", "l", "salad", "ve", 0, 0, "d48"], ["Chicken and tarragon salad", "d", "salad", "ch", 0, 0, "d83"], ["Stuffed peppers with chicken and quinoa salad", "d", "", "ch", 1, 0, "d70"], ["Caesar salad", "d", "salad", "ch", 0, 0, "d49"], ["Turkey cutlet with Korean salad", "d", "", "tu", 0, 0, "d76"], ["Shrimp with red orzo", "d", "", "fi", 0, 0, "d67"], ["Capital salad", "d", "salad", "bf", 0, 0, "d79"], ["Green salad with shrimp", "d", "salad", "fi", 0, 0, "d54"], ["Funchoza salad with chicken", "d", "salad", "ch", 0, 0, "d28"], ["Funchoza salad with beef", "l", "salad", "bf", 0, 0, "d36"], ["Beef and pepper salad", "d", "salad", "bf", 0, 0, "d60"], ["Grilled vegetables", "d", "", "ve", 0, 0, "d65"], ["Spinach with eggs and grilled mushrooms", "d", "", "ve", 0, 0, "d73"], ["Roasted cauliflower, mushrooms and broccoli", "d", "", "ve", 0, 0, "d81"], ["Lentils with carrots", "d", "", "ve", 0, 0, "d75"], ["Beef crepes with summer salad", "d", "", "bf", 0, 0, "d50"], ["Chicken crepes with quinoa salad", "l", "", "ch", 0, 0, "d80"], ["Chicken and vegetable salad", "d", "salad", "ch", 0, 0, "d51"], ["Tomatoes stuffed with beef", "d", "", "bf", 1, 0, "d78"], ["Stuffed peppers with beef and tabbouleh", "d", "", "bf", 1, 0, "d68"], ["Protein bar", "s", "", "ve", 0, 0, ""], ["Fresh fruit plate","f","","fr",0,0,"fmix"],["Orange and blood orange","f","","fr",0,0,"forange"],["Pink grapefruit","f","","fr",0,0,"fgrapefruit"],["Mixed berries","f","","fr",0,0,"fberries"],["Pineapple","f","","fr",0,0,"fpineapple"],["Plums","f","","fr",0,0,"fplum"],["Banana","f","","fr",0,0,"fbanana"],["Apples","f","","fr",0,0,"fapple"],["Walnut halves","n","","nu",0,0,"fwalnut"],["Almonds","n","","nu",0,0,"falmond"],["Pumpkin seeds","n","","nu",0,0,"fpumpkin"],["Dried apricots","n","","fr",0,0,"fapricot"],["Medjool dates","n","","fr",0,0,"fdates"]];
  var DIMG={"salmon": "/img/salmon.webp", "cutlet_beet": "/img/cutlet_beet.webp", "chicken_salad": "/img/chicken_salad.webp", "chicken_asparagus": "/img/chicken_asparagus.webp"};
  var MEALN={b:'Breakfast',l:'Lunch',d:'Dinner',s:'Snack'}, PROT={ch:'Chicken',bf:'Beef',fi:'Fish & seafood',tu:'Turkey',ve:'Vegetarian',eg:'Eggs',fr:'Fruit',nu:'Nuts & seeds'};
  /* the menu is grouped by kind of dish, not by meal time (Armen 2026-12-11) */
  var CATN={fruit:'Fresh fruit',nuts:'Nuts & dried fruit',b:'Breakfast',soup:'Soups',salad:'Salads',meat:'Meat dishes',grain:'Plov, grains & noodles',fish:'Fish & seafood',veg:'Vegetable dishes',s:'Snacks'};
  function catOf(x){ if(x[1]==='f') return 'fruit'; if(x[1]==='n') return 'nuts'; if(x[1]==='b') return 'b'; if(x[1]==='s') return 's'; if(x[2]==='soup') return 'soup'; if(x[2]==='salad') return 'salad'; if(x[3]==='fi') return 'fish'; if(/plov|pilaf|noodle|buckwheat|pasta/i.test(x[0])) return 'grain'; if(x[3]==='ve') return 'veg'; return 'meat'; }
  /* dishes that also belong to another group */
  var CATX={'Khashlama':['soup'],'Bread with smoked salmon':['fish'],'Spinach lavash with salmon':['fish'],'Green salad with shrimp':['fish'],'Chickpea salad':['veg'],'Spas':['veg'],'Grilled eggplant with green orzo':['grain'],'Shrimp with red orzo':['grain'],'Shrimp with sweet peppers and rice':['grain'],'Buckwheat with labneh salad':['grain','veg'],'Baby potatoes with Korean carrot salad':['grain'],'Lentils with carrots':['grain']};
  var MF=[['all','All'],['b','Breakfast'],['soup','Soups'],['salad','Salads'],['meat','Meat dishes'],['grain','Plov, grains & noodles'],['fish','Fish & seafood'],['veg','Vegetable dishes'],['hy','Armenian classics'],['s','Snacks'],['fruit','Fresh fruit'],['nuts','Nuts & dried fruit']], mSel='all', mAll=false;
  /* real photos taken in Chef Apri (📷 next to each dish) replace the drawn placeholder; matched by the dish name */
  /* menu photos made for the site (numbered as in the dish list: dish/NN.webp); DVER bumps a photo that was replaced so phones load the new one */
  var DVER={"02":2,"08":2,"09":2,"10":3,"68":3};
  ["01","02","03","07","08","09","10","11","12","13","14","15","16","17","18","19","20","21","22","23","24","25","26","27","28","29","31","32","33","34","35","36","38","40","48","49","50","51","52","54","55","60","65","67","68","69","70","71","72","73","74","75","76","77","78","79","80","81","82","83","84"].forEach(function(n){ DIMG["d"+n]="/dish/"+n+".webp"+(DVER[n]?"?v="+DVER[n]:""); });
  ["mix","orange","grapefruit","berries","pineapple","plum","banana","apple","walnut","almond","pumpkin","apricot","dates"].forEach(function(n){ DIMG["f"+n]="/fruit/"+n+".webp?v="+(n==="pineapple"?2:1); }); /* fruit photos (Armen 2026-12-12) */
  var DPL=[], DPH={}, dishK=function(s){ return String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,''); };
  var phOf=function(x){ var tr=window.APRI_TRD&&window.APRI_TRD(x[0]), ks=[dishK(x[0])].concat(tr?tr.map(dishK):[]); for(var i=0;i<ks.length;i++) if(DPH[ks[i]]) return DPH[ks[i]]; return x[6]&&DIMG[x[6]]||''; };
  setTimeout(function(){ try{ fetch('https://oddqwjvqqvoeqdrnasqc.supabase.co/rest/v1/apri_dish_photo?select=k,name,img,updated_at&order=updated_at.desc',{headers:{apikey:'sb_publishable_ZVvJKCJXM5ylUlICX-57vw__ZZqQul0',Authorization:'Bearer sb_publishable_ZVvJKCJXM5ylUlICX-57vw__ZZqQul0'}})
    .then(function(r){ return r.ok?r.json():[]; }).then(function(L){ if(!Array.isArray(L)||!L.length) return; L.forEach(function(x){ if(x&&x.k&&/^data:image\//.test(x.img)) DPH[x.k]=x.img; }); DPL=L.filter(function(x){ return x&&/^data:image\//.test(x.img); }).slice(0,10); /* agent 2026-12-28: wait for i18n.js (APRI_DISHKEY), else ru/es showed the raw Armenian «Կեսար» */ (function go(n){ if(!window.APRI_DISHKEY&&n<40){ setTimeout(function(){ go(n+1); },250); return; } try{ renderMenu(); }catch(e){} })(0); }).catch(function(){}); }catch(e){} },900);
  function dCard(x){ var ph=phOf(x); return '<article class="dc"><div class="dph '+x[1]+'">'+(ph?'<button type="button" class="dzoom"><img class="dimg" src="'+ph+'" alt="'+x[0].replace(/"/g,'')+'" loading="lazy"></button>':'<svg aria-hidden="true"><use href="#apri"/></svg>')+(x[4]?'<span class="dbadge">Armenian classic</span>':'')+'</div><div class="dbody"><h3>'+x[0]+'</h3><div class="dmeta"><span class="mt">'+CATN[catOf(x)]+'</span>'+(PROT[x[3]]&&PROT[x[3]]!==CATN[catOf(x)]?'<span class="pt">'+PROT[x[3]]+'</span>':'')+'</div></div></article>'; }
  /* tap a dish photo to see it large */
  (function(){ var dl;
    function open(img){ if(!dl){ dl=document.createElement('dialog'); dl.className='dz'; dl.innerHTML='<figure><img id="dzImg" alt=""><figcaption id="dzCap"></figcaption></figure><button type="button" class="dz-x" aria-label="Close">×</button>'; document.body.appendChild(dl);
        dl.addEventListener('click',function(e){ if(e.target===dl||e.target.closest('.dz-x')) dl.close(); }); }
      var rw=img.closest&&img.closest('.rt-mrow,.rt-po'), rb=rw&&rw.querySelector('.rt-n b,.rt-pn'), n=(rb&&rb.textContent)||img.getAttribute('alt')||''; document.getElementById('dzImg').src=img.currentSrc||img.src; document.getElementById('dzImg').alt=n; document.getElementById('dzCap').textContent=n; dl.setAttribute('aria-label',n);
      if(dl.showModal) dl.showModal(); else dl.setAttribute('open',''); }
    document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('.dzoom,.dz-k,.rt-zb'); if(!b) return; var img=b.tagName==='IMG'?b:b.querySelector('img'); if(img){ e.preventDefault(); open(img); } });
    document.addEventListener('keydown',function(e){ if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('dz-k')){ e.preventDefault(); open(e.target); } });
  })();
  /* the same dish groups for my Apricota (rate our menu) */
  /* look-alike dishes are never side by side (Armen 2026-12-12 asparagus, 2026-12-13 funchoza / beef salads).
     Same key word (funchoza, dolma, cutlet…) or a salad with the same meat counts as look-alike; each card is compared with
     the 4 before it, so they are not neighbours in 2, 3 or 4 columns. Dishes with a photo stay before the ones without. */
  var DSP={};
  function dishSpread(src){ var key=src.map(function(x){ return x[0]; }).join('|'); if(DSP[key]) return DSP[key].slice(); var list=src.slice(), KW=/asparagus|funchoza|dolma|plov|cutlet|omelet|crepe|stuffed|shrimp|salmon|yogurt|waffle|pancake|noodle|pepper|lavash|syrniki|kebab|meatball/gi,
      KWC={}, kw=function(x){ var c=KWC[x[0]]; if(c) return c; return KWC[x[0]]=(x[0].match(KW)||[]).map(function(w){ w=w.toLowerCase(); return w==='funchoza'||w==='pepper'||w==='noodle'?'stir':w; }); }, /* cached: the swap loop asks thousands of times (speed 2026-12-22) */ /* glass noodles and pepper stir-fries look alike */
      sal=function(x){ return x[2]==='salad'||/salad/i.test(x[0]); },
      clash=function(a,b){ var A=kw(a), B=kw(b); if(A.some(function(w){ return B.indexOf(w)>=0; })) return 2; return sal(a)&&sal(b)&&a[3]&&a[3]===b[3]&&a[3]!=='ve'?1:0; }, /* 2 = looks alike, 1 = same meat in a salad */
      out=[], ph=list.filter(phOf), np=list.filter(function(x){ return !phOf(x); });
    /* order each block (with photo / without) so look-alikes are as far apart as possible: start from the menu order and swap
       two cards whenever that lowers the «closeness» score (a look-alike 1 card away costs most, 4 away least); small moves win ties */
    [ph,np].forEach(function(B){ var n=B.length, org=B.map(function(x,i){ return i; });
      var pp=function(a,b,d){ if(d<1||d>4) return 0; var c=clash(a,b), w=[0,1000,800,200,50][d]; return c===2?w:c===1?w/10:0; }; /* 1 = side by side, 2 = above/below in 2 columns */
      var loc=function(i){ var t=0; for(var k=Math.max(0,i-4);k<=Math.min(n-1,i+4);k++) if(k!==i) t+=pp(B[i],B[k],Math.abs(k-i)); return t+Math.abs(i-org[i])*0.01; };
      for(var pass=0;pass<12;pass++){ var moved=false;
        for(var a=0;a<n;a++) for(var b=a+1;b<n;b++){ var before=loc(a)+loc(b), t=B[a]; B[a]=B[b]; B[b]=t; var to=org[a]; org[a]=org[b]; org[b]=to;
          if(loc(a)+loc(b)<before-0.001) moved=true; else { t=B[a]; B[a]=B[b]; B[b]=t; to=org[a]; org[a]=org[b]; org[b]=to; } }
        if(!moved) break; }
      B.forEach(function(x){ out.push(x); }); });
    list=out; DSP[key]=list.slice();
    return list; }
  window.APRI_MENU={MF:MF,catOf:catOf,CATX:CATX,phOf:phOf,DISHES:DISHES,spread:dishSpread};
  function renderMenu(){
    var fr=document.getElementById('featRow'); if(!fr) return;
    fr.innerHTML=DISHES.filter(function(x){return x[5];}).map(dCard).join('');
    /* the newest real photos from our kitchen (taken in Chef Apri), with their names as written in the menu */
    var kp=document.getElementById('kitchenPh'); if(!kp){ kp=document.createElement('div'); kp.id='kitchenPh'; kp.className='kph'; fr.parentNode.insertBefore(kp,fr); }
    kp.hidden=!DPL.length; kp.innerHTML=DPL.length?'<div class="kph-h"><b>📷 <span>From our kitchen</span></b><small><span>Real photos of this week’s meals</span></small></div><div class="kph-row">'+DPL.map(function(x){ var e=document.createElement('i'); e.textContent=(window.APRI_DISHKEY&&window.APRI_DISHKEY(x.name))||String(x.name||'').replace(/Ցեզար/g,'Կեսար'); return '<figure><img tabindex="0" role="button" class="dz-k" src="'+String(x.img).replace(/"/g,'%22')+'" alt="'+e.innerHTML.replace(/"/g,'&quot;')+'" loading="lazy"><figcaption>'+e.innerHTML+'</figcaption></figure>'; }).join('')+'</div>':'';
    document.getElementById('mFilters').innerHTML=MF.map(function(f){ return '<button class="chip'+(f[0]===mSel?' on':'')+'" role="tab" aria-selected="'+(f[0]===mSel)+'" data-mf="'+f[0]+'">'+f[1]+'</button>'; }).join('');
    var list=DISHES.filter(function(x){ return mSel==='all'||catOf(x)===mSel||(mSel==='hy'&&x[4])||(CATX[x[0]]||[]).indexOf(mSel)>=0||(mSel==='meat'&&x[1]!=='b'&&x[1]!=='s'&&/^(ch|bf|tu)$/.test(x[3])); }); /* Meat dishes = every lunch/dinner with chicken, beef or turkey, wherever its main group is */
    list=list.filter(phOf).concat(list.filter(function(x){ return !phOf(x); })); /* dishes with a photo first */
    list=dishSpread(list);
    var show=(mAll||mSel!=='all')?list:list.slice(0,12);
    document.getElementById('mGrid').innerHTML=show.map(dCard).join('');
    var mb=document.getElementById('mMore'); mb.hidden = mSel!=='all'; mb.textContent = mAll?'Show fewer':'Show all meals';
    [].slice.call(document.querySelectorAll('[data-mf]')).forEach(function(b){ b.onclick=function(){ mSel=b.dataset.mf; renderMenu(); }; });
  }
  document.getElementById('mMore').onclick=function(){ mAll=!mAll; renderMenu(); if(!mAll) document.getElementById('mFilters').scrollIntoView({behavior:'smooth',block:'center'}); };
  renderMenu();
  /* ===== my Apricota account — real sign-in (email + password) and the customer's page saved in the database
     (table apri_member). The admin and Apricota managers read it to plan the customer's meals. ===== */
  var MB={sb:null,user:null,row:null,ready:false,t:null,last:'',log:{},wlog:[],day:'',hash:location.hash||'',err:'',mode:'in',msg:'',busy:false,need:false};
  /* small read-only bridge for the Family page (separate script at the end) */ window.APRI_MB={client:function(cb){ mbClient(cb); },user:function(){ return MB.user; },zips:function(){ try{ return apZips(); }catch(e){ return []; } }};
  var MB_URL='https://oddqwjvqqvoeqdrnasqc.supabase.co', MB_KEY='sb_publishable_ZVvJKCJXM5ylUlICX-57vw__ZZqQul0', MB_V='2026-11';
  var MB_LS=['myapri-wgoal','myapri-wcalc','myapri-mkt','myapri-photo','myapri-quiz','myapri-health','myapri-meds','myapri-quest','myapri-rings','myapri-rhide','myapri-units','myapri-body'];
  function MB_CONSENT_T(){ return 'I agree that Apricota may use the information on my page (questionnaire, weight, measurements, meals and daily notes) to consult me and to plan my meals. Only the Apricota team sees it. It is never sold or shared, and I can ask to delete it at any time.'; } var MB_CONSENT=MB_CONSENT_T();
  function mbToday(){ var d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function mbHasSession(){ try{ return !!localStorage.getItem('apri-member-auth'); }catch(x){ return false; } }
  function mbLib(cb){ if(window.supabase&&window.supabase.createClient) return cb(); var s=document.createElement('script'); s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.js'; s.onload=cb; s.onerror=function(){ MB.err='No connection. Please try again.'; mbGate(); }; document.head.appendChild(s); }
  function mbClient(cb){ if(MB.sb) return cb(MB.sb); mbLib(function(){ if(MB.sb) return cb(MB.sb);
    MB.sb=window.supabase.createClient(MB_URL,MB_KEY,{auth:{persistSession:true,storageKey:'apri-member-auth',detectSessionInUrl:false,autoRefreshToken:true}});
    var hp=new URLSearchParams(MB.hash.replace(/^#/,'')), at=hp.get('access_token'), rt=hp.get('refresh_token'), ty=hp.get('type');
    var go=function(){ MB.sb.auth.getSession().then(function(r){ mbSession(r.data&&r.data.session); }); MB.sb.auth.onAuthStateChange(function(ev,s){ if(ev==='SIGNED_OUT') mbSession(null); else if(ev==='SIGNED_IN'&&s&&(!MB.user||MB.user.id!==s.user.id)) mbSession(s); }); cb(MB.sb); };
    if(at&&rt){ MB.hash=''; if(ty==='recovery'){ MB.mode='newpw'; } MB.sb.auth.setSession({access_token:at,refresh_token:rt}).then(function(){ try{ history.replaceState(null,'',location.pathname+'#my-apri'); }catch(x){} show(); go(); }); }
    else go(); }); }
  /* the page's state, as saved in the database */
  function mbCollect(){ var t=mbToday(), w=A.w||[], lw=w[w.length-1];
    if(lw&&(!MB.wlog.length||MB.wlog[MB.wlog.length-1].w!==lw)){ if(MB.wlog.length&&MB.wlog[MB.wlog.length-1].d===t) MB.wlog[MB.wlog.length-1].w=lw; else MB.wlog.push({d:t,w:lw}); }
    MB.log[t]={water:A.water||0,steps:A.steps||0,sleep:A.sleep||0,meals:(A.eaten||[]).filter(Boolean).length,kcal:A.extra||0};
    var keys=Object.keys(MB.log).sort(); while(keys.length>400) delete MB.log[keys.shift()];
    var ls={}; MB_LS.forEach(function(k){ try{ var v=localStorage.getItem(k); if(v!=null) ls[k]=JSON.parse(v); }catch(x){} });
    return {v:1,day:t,ls:ls,log:MB.log,wlog:MB.wlog,sms:MB.sms||{on:false},
      app:{w:A.w,realW:A.realW,water:A.water,steps:A.steps,sleep:A.sleep,eaten:A.eaten,taken:A.taken,bed:A.bed,wakeT:A.wakeT,pdays:A.pdays,extra:A.extra,
        pause:A.pause?{date:A.pause.date instanceof Date?A.pause.date.toISOString():A.pause.date,days:A.pause.days,why:A.pause.why||''}:null,
        hl:A.hl,meds:A.meds,qv:A.qv,rhide:A.rhide,rord:A.rord,units:U,body:BODY.map(function(b){ return {k:b.k,v:b.v}; })}}; }
  function mbApply(d){ d=d||{}; var a=d.app||{};
    Object.keys(d.ls||{}).forEach(function(k){ if(MB_LS.indexOf(k)<0) return; try{ localStorage.setItem(k,JSON.stringify(d.ls[k])); }catch(x){} });
    if(d.ls&&d.ls['myapri-quiz']){ Object.keys(QZ).forEach(function(k){ delete QZ[k]; }); var q=d.ls['myapri-quiz']; for(var k in q) QZ[k]=q[k]; }
    ['w','realW','sleep','bed','wakeT','pdays','hl','meds','qv','rhide','rord'].forEach(function(k){ if(a[k]!=null) A[k]=a[k]; });
    if(a.units&&a.units.len&&a.units.wt) U=a.units;
    if(a.pause&&a.pause.date) A.pause={date:new Date(a.pause.date),days:a.pause.days,why:a.pause.why||''}; else A.pause=null;
    if(a.body) a.body.forEach(function(x){ BODY.forEach(function(b){ if(b.k===x.k&&x.v!=null) b.v=x.v; }); });
    MB.log=d.log||{}; MB.wlog=d.wlog||[]; MB.sms=d.sms||{on:false};
    if(d.day===mbToday()){ ['water','steps','eaten','taken','extra'].forEach(function(k){ if(a[k]!=null) A[k]=a[k]; }); }
    else mbNewDay(); }
  function mbNewDay(){ A.water=0; A.steps=0; A.extra=0; A.eaten=(A.eaten||[]).map(function(){ return false; }); A.taken={}; }
  /* a brand-new account starts empty, not with the example numbers */
  function mbFresh(){ mbNewDay(); A.qv=[]; /* a new account starts EMPTY, not with the example page's values (found by the virtual testers 2026-12-11) */ try{ var g=(typeof QZ!=='undefined'&&QZ.gender)||''; A.hl=Object.assign({},A.hl,{sex:g==='Female'?'f':g==='Male'?'m':'',women:g==='Female',preg:false,cyc:{last:'',len:28,per:5,hist:[]},lmp:''}); localStorage.setItem('myapri-health',JSON.stringify(A.hl)); }catch(x){} try{ localStorage.removeItem('myapri-body'); }catch(x){} A.bm=null; A.water=0; A.steps=0; A.sleep=0; A.extra=0; A.eaten=(A.eaten||[]).map(function(){ return false; }); A.taken={}; A.pause=null; if(!myReal()){ A.w=[0,0]; A.realW=null; } var hasM=false; try{ hasM=!!localStorage.getItem('myapri-meds'); }catch(x){} if(!hasM) A.meds=[]; MB.log={}; MB.wlog=[]; /* the quiz weight becomes the first entry of the weight history (Armen 2026-12-15) */ try{ if(typeof QZ!=='undefined') delete QZ._wsync; wFromQuiz(); }catch(x){} }
  function mbSave(now){ if(!MB.ready||!MB.user||!MB.sb) return; clearTimeout(MB.t);
    var run=function(){ var d=mbCollect(), j=JSON.stringify(d); if(j===MB.last) return; MB.last=j;
      MB.sb.from('apri_member').update({data:d}).eq('uid',MB.user.id).then(function(r){ if(r.error) MB.last=''; else mbCacheSet(d); }); };
    if(now) run(); else MB.t=setTimeout(run,1500); }
  /* fast start (Armen 2026-12-15: the app showed «Loading…» on every open): the last copy of the page is kept on this
     device (without the big ls part, which is already stored key by key) and shown at once; the server copy replaces it a moment later */
  function mbCacheSet(d){ try{ if(!MB.user) return; var r=Object.assign({},MB.row||{}); delete r.data; var dd=Object.assign({},d||{}); delete dd.ls; localStorage.setItem('apri-mb-cache',JSON.stringify({uid:MB.user.id,row:r,data:dd})); }catch(x){ try{ localStorage.removeItem('apri-mb-cache'); }catch(y){} } }
  function mbSession(s){ MB.chk=true; var u=s&&s.user||null; if(!u){ try{ localStorage.removeItem('apri-mb-cache'); }catch(x){} } if(MB.user&&u&&MB.user.id===u.id&&MB.ready){ mbGate(); return; }
    MB.user=u; MB.ready=false; MB.need=false;
    if(!u){ mbGate(); return; }
    if(MB.loading===u.id) return; MB.loading=u.id;
    MB.sb.from('apri_member').select('*').eq('uid',u.id).maybeSingle().then(function(r){ MB.loading=null;
      if(r.error){ MB.err=''; MB.ready=false; mbGate(); return; }
      var md=u.user_metadata||{};
      try{ localStorage.setItem('myapri-acct',JSON.stringify({name:(r.data&&r.data.name)||md.name||'',email:u.email,phone:(r.data&&r.data.phone)||md.phone||''})); }catch(x){}
      if(r.data){ MB.row=r.data; mbApply(r.data.data); MB.ready=true; MB.boot=false; MB.last=JSON.stringify(mbCollect()); mbCacheSet(r.data.data); renderApp(); mbGate(); return; }
      if(!md.consent_at){ MB.need=true; mbGate(); return; }
      MB.sms=md.sms?{on:true,at:md.sms_at||md.consent_at,v:MB_V,txt:MB_SMS}:{on:false}; mbCreate(u,md.consent_at,md.name,md.phone); }); }
  function mbCreate(u,cat,name,phone){ mbFresh(); try{ var um=u.user_metadata||{}; localStorage.setItem('myapri-mkt',JSON.stringify({on:!!um.mkt,at:um.mkt_at||cat,v:'mkt1',src:'sign-up'})); }catch(x){} var row={uid:u.id,email:u.email,name:name||'',phone:phone||'',consent_at:cat,consent_v:MB_V,data:mbCollect()};
    MB.sb.from('apri_member').upsert(row,{onConflict:'uid',ignoreDuplicates:true}).then(function(r){ if(r.error){ MB.err=r.error.message; mbGate(); return; } mbWelcomeMail(); MB.row=row; MB.ready=true; MB.need=false; MB.last=JSON.stringify(row.data); if(MB.who&&MB.who!=='me'){ try{ sessionStorage.setItem('apri-fam-rel',MB.who); }catch(x){} MB.welcome=null; MB.force=false; location.hash='#family'; renderApp(); mbGate(); return; } MB.welcome=(name||'').split(' ')[0]||' '; if(MB.who==='me'){ QZ.who='me'; qzSave(); } if((location.hash||'')!=='#quiz') location.hash='#my-apri'; renderApp(); mbGate(); }); }
  /* «Welcome to the Apricota team» email, once per new account (server checks the session, account age and sends only once) — Armen 2026-12-13 */
  function mbWelcomeMail(){ try{ var lg='en'; try{ lg=localStorage.getItem('myapri-lang')||'en'; }catch(x){} MB.sb.auth.getSession().then(function(r){ var ses=r.data&&r.data.session; if(!ses) return; fetch('/api/welcome.php',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+ses.access_token},body:JSON.stringify({lang:lg})}).catch(function(){}); }); }catch(x){} }
  /* sign up from the order flow (Step 1) or from the my Apricota screen */
  function mbSignUp(f,cb){ mbClient(function(sb){ var cat=new Date().toISOString();
    sb.auth.signUp({email:f.email,password:f.pw,options:{emailRedirectTo:'https://apricota.am/',data:{name:f.name,phone:f.phone,consent_at:cat,consent_v:MB_V,sms:!!f.sms,sms_at:f.sms?cat:null,mkt:!!f.mkt,mkt_at:f.mkt?cat:null,mkt_v:'mkt1'}}}).then(function(r){
      if(r.error){ var em=r.error.message||''; cb(/registered|exists/i.test(em)?'This email already has an account. Log in instead.':/rate limit|too many/i.test(em)?'Too many sign-up emails were sent in the last hour. Please try again in an hour.':/sending|smtp|confirmation email/i.test(em)?'We could not send the confirmation email. Please try again later or contact us.':/weak|password/i.test(em)?'Please choose a stronger password (letters and numbers, at least 8 characters).':em); return; }
      cb(null,!!(r.data&&r.data.session)); }); }); }
  window.APRI_MEMBER={signUp:mbSignUp,consent:MB_CONSENT};
  try{ if(/[?&]join=1/.test(location.search)){ MB.mode='up'; history.replaceState(null,'',location.pathname+(location.hash||'#my-apri')); } }catch(x){}
  var MB_EYE='<button type="button" class="pweye" aria-label="Show password" aria-pressed="false"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="eo" d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle class="eo" cx="12" cy="12" r="3"/><path class="ec" d="M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg></button>';
  /* "email already has an account" → Log in button right under the message, email filled in (Armen 2026-12-13) */
  var MB_EXISTS=window.MB_EXISTS='This email already has an account. Log in instead.';
  function mbExistBtns(){ return '<div class="mb-exist"><button type="button" class="btn btn-green" data-mbexist="in">Log in</button><button type="button" class="lnk" data-mbexist="forgot">Forgot your password?</button></div>'; }
  window.mbExistBtns=mbExistBtns;
  function mbExistGo(email,mode){ MB.mode=mode==='forgot'?'forgot':'in'; MB.offer=false; MB.force=true; MB.err=''; MB.msg=''; if((location.hash||'')!=='#my-apri') location.hash='#my-apri'; mbGate();
    setTimeout(function(){ mbGate(); var e=document.getElementById('mbE'), pw=document.getElementById('mbP'); if(!e) return; if(!e.value) e.value=email; ((mode!=='forgot'&&e.value&&pw)?pw:e).focus(); },120); }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('[data-mbexist]'); if(!b) return; var em=(document.getElementById('mbE')||document.getElementById('stEmail')||{}).value||''; mbExistGo(String(em).trim().toLowerCase(),b.dataset.mbexist); });
  function mbF(id,lab,type,ac,val){ return '<label class="f"><span>'+lab+'</span><input id="'+id+'" type="'+type+'"'+(ac?' autocomplete="'+ac+'"':'')+(val?' value="'+qzEsc(val)+'"':'')+(type==='password'?' style="padding-right:52px"':'')+' required>'+(type==='password'?MB_EYE:'')+'</label>'; }
  /* profile photo (Armen 2026-12-12): add / change / remove; shown on every avatar of the customer */
  function avGet(){ try{ return JSON.parse(localStorage.getItem('myapri-photo')||'null'); }catch(e){ return null; } }
  function avLetter(){ var n=(typeof QZ!=='undefined'&&QZ.first)||''; if(!n){ try{ n=((JSON.parse(localStorage.getItem('myapri-acct')||'{}')||{}).name||''); }catch(e){} } if(!n){ var an=document.getElementById('aName'); n=an?an.textContent:''; } return (String(n).trim().charAt(0)||'A').toUpperCase(); }
  function avPaint(){ var ph=avGet(), L=avLetter(), html=ph?'<img class="av-img" src="'+ph+'" alt="">':L, onMy=(location.hash||'')==='#my-apri'; try{ onMy=onMy||!!localStorage.getItem('apri-member-auth'); }catch(x){}
    var T=[].slice.call(document.querySelectorAll('#v-my-apri .a-avatar .face, .a-nav .me span, .fam-sw-i[data-fme] .fam-av i')); var isA=document.getElementById('isAv'); if(isA&&onMy) T.push(isA);
    T.forEach(function(el){ if(el.__av!==html){ el.__av=html; el.innerHTML=html; } });
    var cam=document.getElementById('aAvCam'); if(cam) cam.setAttribute('aria-label',ph?'Change profile photo':'Add profile photo'); }
  function avPick(){ var f=document.getElementById('aAvFile'); if(f){ f.value=''; f.click(); } }
  function avLoad(file,cb){ if(!file||!/^image\//.test(file.type)){ toast('Please choose a photo'); return; } var rd=new FileReader(); rd.onload=function(){ var im=new Image(); im.onload=function(){ var S=320, c=document.createElement('canvas'); c.width=c.height=S; var x=c.getContext('2d'), m=Math.min(im.width,im.height); x.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,0,0,S,S); var u=c.toDataURL('image/jpeg',0.82);
      try{ localStorage.setItem('myapri-photo',JSON.stringify(u)); }catch(e){ toast('Photo is too large'); return; } avPaint(); try{ if(typeof MB!=='undefined'&&MB.user) mbSave(true); }catch(e){} toast('Photo saved ✓'); cb&&cb(); }; im.onerror=function(){ toast('This photo can’t be opened'); }; im.src=rd.result; }; rd.readAsDataURL(file); }
  function avRemove(){ try{ localStorage.removeItem('myapri-photo'); }catch(e){} avPaint(); try{ if(typeof MB!=='undefined'&&MB.user) mbSave(true); }catch(e){} toast('Photo removed'); }
  setInterval(avPaint,1200); window.avPaint=avPaint;
  /* signed-in customer: the page shows THEIR name, never the example «Anna Petrosyan» (Armen 2026-12-12) */
  function myNameNow(){ if(!(typeof MB!=='undefined'&&MB.user)) return ''; var q=(typeof QZ!=='undefined'&&QZ)||{}, n=((q.first||'')+' '+(q.last||'')).trim();
    if(!n){ try{ n=((JSON.parse(localStorage.getItem('myapri-acct')||'{}')||{}).name||'').trim(); }catch(e){} }
    if(!n){ var md=MB.user.user_metadata||{}; n=(md.name||md.full_name||'').trim(); }
    return n; }
  /* no name yet: ask for it instead of showing the e-mail (Armen 2026-12-12) */
  function nameFix(){ var n=myNameNow(), el=document.getElementById('aName'); if(!el) return; if(!n&&!nameFix.fresh){ nameFix.fresh=1; try{ mbClient(function(sb){ sb.auth.getUser().then(function(r){ if(r&&r.data&&r.data.user){ MB.user=r.data.user; nameFix(); } }); }); }catch(x){} } if(!n){ var ask=T0('Add your name'); if(el.textContent!==ask) el.textContent=ask; el.dataset.noname='1'; return; } delete el.dataset.noname; if(el.textContent!==n) el.textContent=n; }
  function T0(k){ try{ var l=localStorage.getItem('myapri-lang')||'en'; var v=(typeof D!=='undefined'&&D[k])||(window.APRI_TRD&&window.APRI_TRD(k)); /* agent 2026-12-22: also the page dictionary («Person 2» stayed English) */ return (v&&{hy:v[0],ru:v[1],es:v[2]}[l])||k; }catch(e){ return k; } } window.apriT0=T0;
  document.addEventListener('click',function(e){ var el=e.target.closest&&e.target.closest('#aName[data-noname]'); if(!el||!MB.user) return; e.preventDefault(); e.stopPropagation(); var v=prompt(T0('Your first and last name'),''); v=String(v||'').trim().replace(/\s+/g,' ').slice(0,60); if(!v) return; try{ var ac=JSON.parse(localStorage.getItem('myapri-acct')||'{}')||{}; ac.name=v; localStorage.setItem('myapri-acct',JSON.stringify(ac)); }catch(x){} try{ mbClient(function(sb){ sb.auth.updateUser({data:{name:v}}).then(function(){}); }); }catch(x){} nameFix(); try{ mbSave(); }catch(x){} },true);
  setInterval(nameFix,800);
  /* personal details: short form used after sign-up («Only orders») and in «My details» (Armen 2026-12-12) */
  function pfFields(pre){ var a={}; try{ a=JSON.parse(localStorage.getItem('myapri-acct')||'{}')||{}; }catch(e){} var nm=(a.name||'').trim().split(/\s+/);
    return '<div class="qf pf-g">'+mbF(pre+'F','First name','text','given-name',QZ.first||nm[0]||'')+mbF(pre+'L','Last name','text','family-name',QZ.last||nm.slice(1).join(' ')||'')+mbF(pre+'P','Phone','tel','tel',QZ.phone||a.phone||'')+
      '<div class="pf-full">'+mbF(pre+'S','Street address','text','address-line1',QZ.street||'')+'</div>'+mbF(pre+'A','Apt / unit','text','address-line2',QZ.apt||'')+mbF(pre+'C','City','text','address-level2',QZ.city||'')+mbF(pre+'Z','ZIP code','text','postal-code',QZ.zip||'')+'</div><p class="qerr" id="'+pre+'Err" role="alert" hidden></p>'; }
  function pfSave(pre){ var g=function(k){ var e=document.getElementById(pre+k); return e?e.value.trim():''; }, v={first:g('F'),last:g('L'),phone:g('P'),street:g('S'),apt:g('A'),city:g('C'),zip:g('Z')}, er=document.getElementById(pre+'Err');
    if(!v.first||!v.last||v.phone.replace(/\D/g,'').length<10||!v.street||!v.city||!/^\d{5}$/.test(v.zip)){ if(er){ er.innerHTML='<span>Please fill in every field (phone: 10 digits, ZIP code: 5 digits).</span>'; er.hidden=false; } var bad=[['F',!v.first],['L',!v.last],['P',v.phone.replace(/\D/g,'').length<10],['S',!v.street],['C',!v.city],['Z',!/^\d{5}$/.test(v.zip)]].filter(function(x){ return x[1]; })[0]; if(bad){ var be=document.getElementById(pre+bad[0]); if(be) be.focus(); } return false; }
    Object.keys(v).forEach(function(k){ QZ[k]=v[k]; }); if(!QZ.state) QZ.state='CA'; qzSave();
    try{ var a=JSON.parse(localStorage.getItem('myapri-acct')||'{}')||{}; a.name=v.first+' '+v.last; a.phone=v.phone; localStorage.setItem('myapri-acct',JSON.stringify(a)); }catch(e){} pfJoin(); return true; }
  function pfJoin(){ var b=document.getElementById('aJoinApp'); if(!b) return; var off=QZ.app==='no';
    /* app-only customers without an order: invite them to order meals (Armen 2026-12-20: two app sign-ups never found the order) */
    var hasOrd=false; try{ hasOrd=(JSON.parse(localStorage.getItem('myapri-orders')||'[]')||[]).some(function(o){ return o&&!o.demo; }); }catch(x){}
    if(QZ.app==='yes'&&!hasOrd){ b.hidden=false; if(b.dataset.k!=='ord'){ b.dataset.k='ord'; b.innerHTML='<div><b>Want us to cook for you?</b><span>Fresh meals made for your plan, delivered every day.</span></div><a class="btn btn-green" href="#order">Order meals</a>'; } return; }
    if(b.dataset.k==='ord'){ b.dataset.k=''; b.innerHTML=''; }
    b.hidden=!off; if(off&&!b.firstChild) b.innerHTML='<div><b>Track your own health too — free</b><span>Weight, water, meals and reminders, with a meal plan made for you.</span></div><button type="button" class="btn btn-green" data-pfapp="1">Start now</button>'; }
  function pfStartApp(){ QZ.app='yes'; QZ.who='me'; qzSave(); pfJoin(); try{ if(!document.querySelector('#qPage .qq')) qzBuild(); }catch(x){} location.hash='quiz'; }
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('[data-pfapp]')){ var hs=document.getElementById('habSheet'); if(hs) hs.hidden=true; pfStartApp(); } });
  function pfShort(){ var g=document.getElementById('pfGate'); if(!g){ g=document.createElement('div'); g.id='pfGate'; g.className='mb-gate'; document.body.appendChild(g); }
    g.innerHTML='<div class="mb-card" role="dialog" aria-modal="true" aria-labelledby="pfH"><button type="button" class="mb-home" data-pfx="1" aria-label="Close">×</button><h1 id="pfH">Your details</h1><p class="tiny" style="font-size:15px;margin:0">For your orders and delivery.</p><form id="pfShortF" class="qq" novalidate>'+pfFields('pfw')+'<button class="btn btn-green">Save</button></form><p class="tiny mb-sw"><button type="button" class="lnk" data-pfapp="1">I want to use the app instead</button></p></div>';
    var f=document.getElementById('pfShortF'); f.onsubmit=function(e){ e.preventDefault(); if(!pfSave('pfw')) return; QZ.app='no'; qzSave(); pfJoin(); g.remove(); toast('Saved ✓'); };
    g.addEventListener('click',function(e){ if(e.target.closest('[data-pfapp]')||e.target.closest('[data-pfx]')) g.remove(); });
    setTimeout(function(){ var x=document.getElementById('pfwF'); if(x) x.focus(); },50); }
  function MB_SMS_T(){ return 'Text me about my meal plan from Apricota at the number I gave: a delivery notice with the time and a photo after each delivery, plus plan start, a reminder before my plan ends, and pauses. Up to 35 messages a month. Apricota does not charge for these texts; message and data rates from your carrier may apply. Reply STOP to opt out, HELP for help. Not required to order.'; } var MB_SMS=MB_SMS_T();
  /* optional marketing consent (Armen 2026-12-12): dish-rating requests, offers and reminders about Apricota */
  function MB_MKT_T(){ return 'Send me news from Apricota by email and text: requests to rate dishes, offers and reminders about Apricota. Optional — not needed to use the app or to order. You can turn it off any time in Settings or reply STOP.'; }
  function mbMktBox(id){ return '<label class="mb-ok mb-sms mb-mkt"><input type="checkbox" id="'+id+'"><span><span>'+MB_MKT_T()+'</span> <a href="/terms.html#marketing" target="_blank" rel="noopener">News terms</a></span></label>'; }
  function mktGet(){ try{ return JSON.parse(localStorage.getItem('myapri-mkt')||'null'); }catch(e){ return null; } }
  function mktSet(on){ var v={on:!!on,at:new Date().toISOString(),v:'mkt1',src:'settings'}; try{ localStorage.setItem('myapri-mkt',JSON.stringify(v)); }catch(e){} try{ if(typeof MB!=='undefined'&&MB.user) mbSave(true); }catch(e){} }
  function mbSmsBox(id){ return '<label class="mb-ok mb-sms"><input type="checkbox" id="'+id+'"><span><span>'+MB_SMS_T()+'</span> <a href="/terms.html#sms" target="_blank" rel="noopener">SMS terms</a> · <a href="/terms.html#privacy" target="_blank" rel="noopener">Privacy</a></span></label>'; }
  function mbConsentBox(id){ return '<label class="mb-ok"><input type="checkbox" id="'+id+'"><span>'+MB_CONSENT_T()+'</span></label>'; }
  /* the sign-in screen covers my Apricota until the customer is signed in */
  window.apriWelBack=function(f){ MB.welcome=f||' '; if(location.hash!=='#my-apri') location.hash='#my-apri'; setTimeout(function(){ if(typeof renderApp==='function') renderApp(); mbGate(); },80); }; /* Armen 2026-12-22: back to «What would you like to do first?» */
  function mbGate(){ var r=(location.hash||'#home').slice(1), g=document.getElementById('mbGate');
    var guest=!MB.user&&!(mbHasSession()&&!MB.chk); MB.guest=guest; mbDemoBar(r==='my-apri'&&guest);
    var need=r==='my-apri'&&((!MB.user&&(!guest||MB.offer||MB.force))||MB.need||MB.mode==='newpw');
    if(!need&&MB.welcome&&r==='my-apri'){ if(!g){ g=document.createElement('div'); g.id='mbGate'; g.className='mb-gate'; document.body.appendChild(g); }
      g.innerHTML='<div class="mb-card mb-wel"><div class="mb-confetti" aria-hidden="true">🎉</div><h1><span>Welcome to Apricota</span>'+(MB.welcome.trim()?', '+qzEsc(MB.welcome):'')+'!</h1><p class="tiny" style="font-size:16px;margin:0">Your personal page is ready.</p>'+igInvite()+
        '<h2 class="pf-q">What would you like to do first?</h2><button type="button" class="pf-opt pf-yes" data-mbw="order"><b>🍽️ Order meals</b><span>Fresh meals cooked and delivered every day. The app is included for free.</span></button><button type="button" class="pf-opt" data-mbw="quiz"><b>📱 Only the app, without meals</b><span>Weight, water, meals and reminders. You can order meals any time later.</span></button><button type="button" class="lnk" data-mbw="page" style="align-self:center">Decide later · go to my page</button></div>'; mbDlg(g); mbTop(); return; }
    if(!need){ if(g){ g.remove(); mbDlgEnd(); } if(r==='my-apri'&&MB.user) mbTop(); return; }
    if(!MB.sb&&mbHasSession()&&!MB.user){ mbClient(function(){}); }
    if(!g){ g=document.createElement('div'); g.id='mbGate'; g.className='mb-gate'; document.body.appendChild(g); }
    var h;
    if(!MB.user&&mbHasSession()&&!MB.chk) h='<h1>my Apricota</h1><p class="tiny" style="font-size:15px">Loading…</p>';
    else if(MB.mode==='newpw'&&MB.user) h='<h1>New password</h1><form id="mbPwF" class="qq" novalidate><div class="qf" style="grid-template-columns:1fr">'+mbF('mbP1','New password','password','new-password')+'</div><button class="btn btn-green">Save</button></form>';
    else if(MB.need) h='<h1>One more step</h1><p class="tiny" style="font-size:15px">Please confirm so we can use your page to plan your meals.</p><form id="mbConF" class="qq" novalidate>'+mbConsentBox('mbOk2')+'<button class="btn btn-green">Continue</button><button type="button" class="lnk" id="mbOut2">Log out</button></form>';
    else if(MB.mode==='up') h='<h1>Create your account</h1>'+whoBox(MB.who||'')+(MB.who?'':'<div hidden>')+fpCard()+'<form id="mbUpF" class="qq" novalidate><div class="qf" style="grid-template-columns:1fr">'+mbF('mbN','Full name','text','name')+mbF('mbE','Email','email','username')+mbF('mbPh','Phone','tel','tel')+mbF('mbP','Password','password','new-password')+mbF('mbP2','Confirm password','password','new-password')+'</div>'+mbConsentBox('mbOk')+mbSmsBox('mbSms')+mbMktBox('mbMkt')+'<button class="btn btn-green">Create account</button></form>'+(MB.who?'':'</div>')+'<p class="tiny mb-sw"><span>Already have an account?</span> <button type="button" class="lnk" data-mbm="in">Log in</button></p>';
    else if(MB.mode==='forgot') h='<h1>Forgot your password?</h1><p class="tiny" style="font-size:15px">We will email you a link to set a new password.</p><form id="mbFgF" class="qq" novalidate><div class="qf" style="grid-template-columns:1fr">'+mbF('mbE','Email','email','email')+'</div><button class="btn btn-green">Send the link</button></form><p class="tiny mb-sw"><button type="button" class="lnk" data-mbm="in">Back to log in</button></p>';
    else if(MB.offer&&MB.mode==='in'&&!MB.err&&!MB.msg) h='<svg class="mb-apri" aria-hidden="true"><use href="#apri"/></svg><h1>Apricota is free</h1><p class="tiny" style="font-size:16px;margin:0">You have tried the example page. To keep <b>your own</b> weight, water, meals and questionnaire, create a free account: your data is saved on your personal page and only the Apricota team can see it.</p><button type="button" class="btn btn-green" data-mbm="up">Create free account</button><button type="button" class="btn btn-line" data-mbm="in2">I already have an account</button><button type="button" class="lnk mb-sw" data-mbx="1">Keep exploring</button>';
    else h='<h1>Log in</h1><p class="tiny" style="font-size:15px">Your page: progress, meals, water and your questionnaire.</p><form id="mbInF" class="qq" novalidate><div class="qf" style="grid-template-columns:1fr">'+mbF('mbE','Email','email','username')+mbF('mbP','Password','password','current-password')+'</div><button class="btn btn-green">Log in</button></form><p class="tiny mb-sw"><button type="button" class="lnk" data-mbm="forgot">Forgot your password?</button></p><p class="tiny mb-sw"><span>New here?</span> <button type="button" class="lnk" data-mbm="up">Create your account</button></p>';
    var cl='en'; try{ cl=localStorage.getItem('myapri-lang')||'en'; }catch(x){}
    g.innerHTML='<div class="mb-card'+(MB.offer&&MB.mode==='in'&&!MB.err&&!MB.msg?' mb-wel':'')+'">'+(guest&&r==='my-apri'?'<button type="button" class="mb-home" data-mbx="1" aria-label="Close">×</button>':'<a class="mb-home" href="#home" aria-label="Home">×</a>')+'<div class="langs mb-lang" role="group" aria-label="Language">'+[['en','EN'],['hy','ՀԱՅ'],['ru','РУС'],['es','ES']].map(function(l){ return '<button type="button" data-mblang="'+l[0]+'" class="'+(cl===l[0]?'on':'')+'">'+l[1]+'</button>'; }).join('')+'</div>'+h+'<p class="qerr" id="mbErr"'+(MB.err?'':' hidden')+'>'+qzEsc(MB.err)+'</p>'+(MB.err===MB_EXISTS?mbExistBtns():'')+(MB.msg?'<p class="mb-msg">'+qzEsc(MB.msg)+'</p>':'')+'</div>'; mbDlg(g); }
  /* the sign-in window is a modal dialog for keyboard and screen-reader users (WCAG 2.1.2/2.4.3/4.1.2, agent 2026-12-14):
     focus moves into it, Tab stays inside, Escape = the × button, focus goes back where it was when it closes */
  function mbDlg(g){ if(!g) return; g.setAttribute('role','dialog'); g.setAttribute('aria-modal','true'); var h=g.querySelector('h1');
    if(h){ h.id='mbGateH'; h.tabIndex=-1; g.setAttribute('aria-labelledby','mbGateH'); } else g.removeAttribute('aria-labelledby');
    if(!MB.gOn){ MB.gOn=1; var a=document.activeElement; MB.gRet=(a&&a!==document.body&&!g.contains(a))?a:null; }
    if(!g.contains(document.activeElement)&&h){ try{ h.focus({preventScroll:true}); }catch(x){ h.focus(); } } }
  function mbDlgEnd(){ if(!MB.gOn) return; MB.gOn=0; var b=MB.gRet; MB.gRet=null; if(b&&document.contains(b)&&b.getClientRects().length){ try{ b.focus({preventScroll:true}); }catch(x){} } }
  document.addEventListener('keydown',function(e){ var g=document.getElementById('mbGate'); if(!g||!g.getClientRects().length) return; if(e.target&&e.target.closest&&e.target.closest('#nofa-a11y-panel')) return;
    if(e.key==='Escape'){ var x=g.querySelector('.mb-home'); if(x){ e.preventDefault(); x.click(); } return; }
    if(e.key!=='Tab') return;
    var f=[].filter.call(g.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])'),function(el){ return el.getClientRects().length; });
    if(!f.length) return; var i=f.indexOf(document.activeElement);
    if(e.shiftKey){ if(i<=0){ e.preventDefault(); f[f.length-1].focus(); } } else if(i<0||i===f.length-1){ e.preventDefault(); f[0].focus(); } });
  function mbOfferCheck(){ if(!MB.guest||MB.offer||MB.force||(location.hash||'')!=='#my-apri') return; if(!MB.t0) MB.t0=Date.now();
    if((MB.acts||0)>=5||Date.now()-MB.t0>=180000){ MB.offer=true; MB.mode='in'; MB.err=''; MB.msg=''; mbGate(); } }
  setInterval(mbOfferCheck,5000);
  function mbDemoBar(on){ var bar=document.getElementById('mbDemo'); if(!on){ if(bar) bar.remove(); return; } if(!MB.t0) MB.t0=Date.now(); if(bar) return;
    var app=document.querySelector('#v-my-apri .app'), top=app&&app.querySelector('.a-top'); if(!app) return; bar=document.createElement('div'); bar.id='mbDemo'; bar.className='mb-demo';
    bar.innerHTML='<span>👀 <b>This is an example page.</b> <span>Try everything: tap water, log weight, tick meals.</span></span><button type="button" class="mb-demo-b" data-mbjoin="1">Create free account</button>';
    if(top&&top.nextSibling) app.insertBefore(bar,top.nextSibling); else app.insertBefore(bar,app.firstChild); }
  function mbTop(){ var b=document.getElementById('mbOutB'); if(b) return; var t=document.querySelector('#v-my-apri .a-top'); if(!t) return; b=document.createElement('button'); b.type='button'; b.id='mbOutB'; b.className='mb-out'; b.textContent='Log out'; t.appendChild(b); }
  function mbBusy(f,on){ var b=f.querySelector('.btn'); if(b){ b.disabled=on; } }
  document.addEventListener('click',function(e){ var b;
    /* the eye button on password fields is handled by the site-wide handler (addEyes) */
    if((b=e.target.closest('#mbGate [data-stwho]'))){ MB.who=b.dataset.stwho; mbGate(); setTimeout(function(){ var f=document.querySelector('#mbGate [data-stwho="'+MB.who+'"]'); if(f) f.focus(); },0); return; }
    if((b=e.target.closest('[data-mbw]'))){ var wn0=MB.welcome; if(b.dataset.mbw==='order'||b.dataset.mbw==='quiz'){ try{ sessionStorage.setItem('apri-welback',wn0||' '); }catch(x){} } MB.welcome=null; var gg=document.getElementById('mbGate'); if(gg) gg.remove(); if(b.dataset.mbw==='short'){ pfShort(); return; } if(b.dataset.mbw==='order'){ /* Armen 2026-12-20: food first; the app comes with it */ QZ.app='both'; qzSave(); try{ sessionStorage.setItem('apri-qflow','order'); }catch(x){} location.hash='order'; return; } if(b.dataset.mbw==='quiz'){ QZ.app='yes'; QZ.who='me'; qzSave(); try{ if(!document.querySelector('#qPage .qq')) qzBuild(); }catch(x){} location.hash='quiz'; } return; }
    if((b=e.target.closest('[data-mblang]'))){ if(window.apSetLang) window.apSetLang(b.dataset.mblang); mbGate(); return; }
    if((b=e.target.closest('[data-mbx]'))){ MB.offer=false; MB.force=false; MB.mode='in'; MB.err=''; MB.msg=''; MB.acts=0; MB.t0=Date.now(); mbGate(); return; }
    if((b=e.target.closest('[data-mbjoin]'))){ if(!MB.user){ MB.force=true; MB.mode='up'; MB.err=''; MB.msg=''; } setTimeout(mbGate,0); return; }
    if(MB.guest&&!MB.offer&&!MB.force&&e.target.closest('#v-my-apri,.sheet-bg')&&e.target.closest('button,a,[role=button],input,label')){ MB.acts=(MB.acts||0)+1; mbOfferCheck(); }
    if((b=e.target.closest('[data-mbm]'))){ if(b.dataset.mbm==='in2'){ MB.mode='in'; MB.offer=false; MB.force=true; MB.err=''; MB.msg=''; mbGate(); return; } MB.mode=b.dataset.mbm; MB.err=''; MB.msg=''; mbGate(); return; }
    if(e.target.closest('#mbOutB')||e.target.closest('#mbOut2')||e.target.closest('.js-out')||e.target.closest('#stOut')){ mbSave(true); var fin=function(){ MB_LS.concat(['apri-mb-cache','myapri-acct']).forEach(function(k){ try{ localStorage.removeItem(k); }catch(x){} }); location.hash='#home'; location.reload(); };
      if(MB.sb) MB.sb.auth.signOut().then(fin,fin); else fin(); }
  });
  document.addEventListener('submit',function(e){ var f=e.target; if(!f.id||f.id.indexOf('mb')!==0) return; e.preventDefault(); var v=function(id){ var x=document.getElementById(id); return x?String(x.value||'').trim():''; };
    MB.err=''; MB.msg='';
    if(f.id==='mbInF'){ if(!v('mbE')||!document.getElementById('mbP').value){ MB.err='Please fill in all fields'; mbGate(); return; } mbBusy(f,true);
      mbClient(function(sb){ sb.auth.signInWithPassword({email:v('mbE').toLowerCase(),password:document.getElementById('mbP').value}).then(function(r){ mbBusy(f,false); if(r.error){ MB.err=/invalid login/i.test(r.error.message)?'Wrong email or password':/confirm/i.test(r.error.message)?'Please confirm your email first: open the email we sent and tap the link.':r.error.message; mbGate(); return; } mbSession(r.data.session); }); }); return; }
    if(f.id==='mbUpF'){ var pw=document.getElementById('mbP').value, pw2=document.getElementById('mbP2').value;
      MB.err=(!v('mbN')||!v('mbE')||!v('mbPh')||!pw)?'Please fill in all fields':pw.length<6?'Password must be at least 6 characters':pw!==pw2?'Passwords don’t match':!document.getElementById('mbOk').checked?'Please tick the box to agree':'';
      if(MB.err){ mbGate(); return; } mbBusy(f,true);
      mbSignUp({name:v('mbN'),email:v('mbE').toLowerCase(),phone:v('mbPh'),pw:pw,sms:!!(document.getElementById('mbSms')||{}).checked,mkt:!!(document.getElementById('mbMkt')||{}).checked},function(err,signedIn){ if(err){ MB.err=err; mbGate(); setTimeout(function(){ var x=document.querySelector('.mb-exist .btn')||document.getElementById('mbErr'); if(x&&x.scrollIntoView) x.scrollIntoView({behavior:'smooth',block:'center'}); },80); return; } if(!signedIn){ MB.mode='in'; MB.msg='Almost done! We sent you an email. Tap the link in it to confirm, then log in.'; } mbGate(); }); return; }
    if(f.id==='mbFgF'){ if(!v('mbE')){ MB.err='Please fill in all fields'; mbGate(); return; } mbClient(function(sb){ sb.auth.resetPasswordForEmail(v('mbE').toLowerCase(),{redirectTo:'https://apricota.am/'}).then(function(){ MB.mode='in'; MB.msg='If this email has an account, we sent a link to set a new password (check Spam too).'; mbGate(); }); }); return; }
    if(f.id==='mbPwF'){ var np=document.getElementById('mbP1').value; if(np.length<6){ MB.err='Password must be at least 6 characters'; mbGate(); return; } MB.sb.auth.updateUser({password:np}).then(function(r){ if(r.error){ MB.err=r.error.message; mbGate(); return; } MB.mode='in'; mbGate(); }); return; }
    if(f.id==='mbConF'){ if(!document.getElementById('mbOk2').checked){ MB.err='Please tick the box to agree'; mbGate(); return; } var md=MB.user.user_metadata||{}; mbCreate(MB.user,new Date().toISOString(),md.name||'',md.phone||''); return; }
  },true);
  window.addEventListener('hashchange',function(){ mbGate(); });
  /* save after every change on the page (debounced), when the page is hidden and when a new day starts */
  (function(){ var ra=renderApp; renderApp=function(){ var r=ra.apply(this,arguments); mbSave(); return r; }; })();
  /* for the Apricota phone app (native bridge below): read-only view of the page state + a way to set today's steps */
  /* header account button (Armen 2026-12-13): signed out → «Sign in» (sign-in screen with «Create free account»); signed in → photo or first letter → My details */
  function hdrAcct(){ var b=document.getElementById('hdrAcct'); if(!b) return; var on=!!MB.user; /* signed in: no photo button in the header, «Log out» is in the ☰ menu (Armen 2026-12-15) */ b.hidden=on; var ho=document.getElementById('hbOut'); if(ho) ho.hidden=!on; var hi=document.getElementById('hbIn'); if(hi) hi.hidden=on; /* phones ≤400px hide the header «Log in» pill → sign-in lives in ☰ (agent 2026-12-21) */ if(on&&document.getElementById('hdrMenu')) hdrMenu(true); var ic=document.getElementById('hdrAcctI'), tx=document.getElementById('hdrAcctT');
    b.classList.toggle('on',on); if(on){ var ph=avGet(), L=String(avLetter()||'').replace(/<[^>]*>/g,'').trim().charAt(0).toUpperCase()||'A';
      ic.innerHTML=ph?'<img src="'+ph+'" alt="">':'<b>'+qzEsc(L)+'</b>'; tx.textContent='My account'; b.setAttribute('aria-label','My account'); b.setAttribute('aria-haspopup','menu'); if(!b.hasAttribute('aria-expanded')) b.setAttribute('aria-expanded','false'); }
    else { if(!ic.querySelector('svg')) ic.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'; tx.textContent='Log in'; b.removeAttribute('aria-label'); b.removeAttribute('aria-haspopup'); b.removeAttribute('aria-expanded'); } }
  document.addEventListener('click',function(e){ if(!(e.target.closest&&e.target.closest('#hdrAcct,#hbIn'))) return;
    if(e.target.closest('#hbIn')){ var hm=document.getElementById('hbMenu'), hb=document.getElementById('hbBtn'); if(hm) hm.hidden=true; if(hb){ hb.setAttribute('aria-expanded','false'); hb.focus(); } if(MB.user) return; }
    if(MB.user){ hdrMenu(); return; }
    MB.force=true; MB.mode='in'; MB.err=''; MB.msg=''; if(location.hash!=='#my-apri') location.hash='#my-apri'; setTimeout(mbGate,60); });
  /* signed in: the header button opens a small menu — My details / Log out (Armen 2026-12-13) */
  function hdrMenu(close){ var b=document.getElementById('hdrAcct'), m=document.getElementById('hdrMenu');
    if(m||close){ if(m) m.remove(); if(b) b.setAttribute('aria-expanded','false'); return; }
    m=document.createElement('div'); m.id='hdrMenu'; m.className='hdr-menu'; m.setAttribute('role','menu');
    m.innerHTML='<button type="button" role="menuitem" data-hm="page"><span aria-hidden="true">🏠 </span><span>My page</span></button><button type="button" role="menuitem" class="js-out">↪ Log out</button>';
    var r=b.getBoundingClientRect(); m.style.top=Math.round(r.bottom+8)+'px'; m.style.right=Math.max(8,Math.round(window.innerWidth-r.right))+'px';
    document.body.appendChild(m); b.setAttribute('aria-expanded','true'); m.querySelector('button').focus(); }
  document.addEventListener('click',function(e){ var mi=e.target.closest&&e.target.closest('#hdrMenu [data-hm]');
    if(mi){ hdrMenu(true); /* «My page» = the customer's own page; «My details» opens only from ✎ in the name ▾ list (Armen 2026-12-13) */ try{ var hs=document.getElementById('habSheet'); if(hs) hs.hidden=true; }catch(x){} if(location.hash!=='#my-apri') location.hash='#my-apri'; window.scrollTo({top:0,behavior:'smooth'}); return; }
    if(document.getElementById('hdrMenu')&&!(e.target.closest&&(e.target.closest('#hdrMenu')||e.target.closest('#hdrAcct')))) hdrMenu(true); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&document.getElementById('hdrMenu')){ hdrMenu(true); var b=document.getElementById('hdrAcct'); if(b) b.focus(); } });
  window.addEventListener('scroll',function(){ if(document.getElementById('hdrMenu')) hdrMenu(true); },{passive:true});
  setInterval(hdrAcct,1500); setTimeout(hdrAcct,300);
  window.APRI_APP={A:function(){ return A; },MB:function(){ return MB; },meals:function(){ return MEALS; },medDef:function(){ return MED_DEF; },setSteps:function(n){ if(n>=0&&n!==A.steps){ A.steps=n; renderApp(); } },
    /* past days from Apple Health / Health Connect (Armen 2026-12-14: a day the app was not opened must still be filled in).
       {'YYYY-MM-DD': steps} — only days before today, never lowers a number already saved */
    setStepsDays:function(D){ var t=mbToday(), ch=false; MB.log=MB.log||{}; Object.keys(D||{}).forEach(function(d){ var n=Math.round(+D[d]||0); if(!(d<t)||!(n>0)||n>100000) return;
      var e=MB.log[d]||(MB.log[d]={water:0,steps:0,sleep:0,meals:0,kcal:0}); if(n>(+e.steps||0)){ e.steps=n; ch=true; } }); if(ch){ try{ mbSave(); }catch(x){} } return ch; },toast:function(t){ try{ toast(t); }catch(e){} }};
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='hidden') mbSave(true); else if(MB.ready&&MB.day&&MB.day!==mbToday()){ mbNewDay(); renderApp(); } MB.day=mbToday(); });
  MB.day=mbToday();
  (function(){ if(MB.user||!mbHasSession()||/access_token=/.test(MB.hash||'')) return; try{
      var c=JSON.parse(localStorage.getItem('apri-mb-cache')||'null'), au=JSON.parse(localStorage.getItem('apri-member-auth')||'null'), u=au&&(au.user||(au.currentSession&&au.currentSession.user));
      if(!c||!u||!u.id||c.uid!==u.id||!c.data) return; MB.user=u; MB.row=c.row||{}; mbApply(c.data); MB.ready=false; MB.boot=true; try{ renderApp(); }catch(x){} try{ mbGate(); }catch(x){} }catch(x){} })();
  if(/access_token=/.test(MB.hash)||mbHasSession()) mbClient(function(){});


  (function(){ var app=document.querySelector('#v-my-apri .app'), tabs=document.getElementById('aTabs'), pan=document.getElementById('aPanel'), head=app&&app.querySelector('.a-head'); if(!app||!tabs||!pan||!head) return;
    var L=document.createElement('div'), R=document.createElement('div'); L.className='a-left'; R.className='a-right'; app.insertBefore(L,head); app.insertBefore(R,head);
    var n=head; while(n&&n!==tabs){ var nx=n.nextSibling; L.appendChild(n); n=nx; } R.appendChild(tabs); R.appendChild(pan); })();

  /* the free-tools cards on the home page can be tried right there: every card is a small working widget */
  (function(){ var cards=document.querySelectorAll('#free .free'); if(cards.length<5) return; var add=function(i,h){ var d=document.createElement('div'); d.className='fx'; d.innerHTML=h; cards[i].appendChild(d); return d; };
    var W=add(0,'<div class="fx-row"><b class="num" id="fxW">180</b> <span>lbs</span><span class="fx-arrow">→</span><span>goal</span> <b class="num">160</b></div><input type="range" id="fxWr" min="150" max="230" value="180" aria-label="Weight"><svg viewBox="0 0 200 44" class="fx-spark" id="fxSp" preserveAspectRatio="none" aria-hidden="true"></svg><div class="fx-note"><span>About</span> <b class="num" id="fxWk">14</b> <span>weeks to your goal</span></div>');
    var sp=function(){ var w=+document.getElementById('fxWr').value, n=Math.max(0,Math.ceil((w-160)/1.5)), pts=[], hi=w+1, lo=158, Y=function(v){ return (4+(hi-v)/(hi-lo)*34).toFixed(1); }; for(var i=0;i<=10;i++){ var v=w-(w-160)*(i/10)+(i%2?0.5:-0.3)*(i<10&&i>0?1:0); pts.push((i*19+5)+','+Y(v)); }
      document.getElementById('fxW').textContent=w; document.getElementById('fxWk').textContent=n; document.getElementById('fxSp').innerHTML='<line x1="5" x2="195" y1="'+Y(160)+'" y2="'+Y(160)+'" stroke="#FFC4A8" stroke-width="2" stroke-dasharray="4 4"/><polyline fill="none" stroke="#2E9E8E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="'+pts.join(' ')+'"/>'; };
    document.getElementById('fxWr').addEventListener('input',sp); sp();
    var cups=''; for(var i=0;i<8;i++) cups+='<button type="button" class="fx-cup" data-fxc="'+i+'" aria-label="Glass '+(i+1)+'"><svg viewBox="0 0 30 40" aria-hidden="true"><path class="gl" d="M3 3h24l-3 32.6a3 3 0 0 1-3 2.4H9a3 3 0 0 1-3-2.4z"/><path class="wt" d="M5.3 12h19.4l-2.3 23.3a1.6 1.6 0 0 1-1.6 1.4H9.2a1.6 1.6 0 0 1-1.6-1.4z"/><path class="sh" d="M8.5 8l1.6 22"/></svg></button>';
    add(1,'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="fxWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FDCCD"/><stop offset="1" stop-color="#2E9E8E"/></linearGradient></defs></svg><div class="fx-cups">'+cups+'</div><div class="fx-note"><b class="num" id="fxWn">0</b> / 8 <span>glasses</span> <span id="fxSt"></span></div>');
    add(2,'<div class="fx-row fx-meas"><span>Waist</span><button type="button" class="fx-pm" data-fxm="-1" aria-label="Less">−</button><b class="num" id="fxM">38.0″</b><button type="button" class="fx-pm" data-fxm="1" aria-label="More">+</button></div><div class="fx-note" id="fxMd"><span>Tap − as you lose inches</span></div>');
    add(3,'<input type="range" id="fxBr" min="120" max="260" value="180" aria-label="Weight"><div class="fx-row fx-two"><span><small><span>Weight</span></small><b class="num" id="fxBw">180 lbs</b></span><span><small>BMI</small><b class="num" id="fxB">29.1</b></span><span><small><span>Calories</span></small><b class="num" id="fxK">1,700</b></span></div>');
    var bm=function(){ var w=+document.getElementById('fxBr').value; document.getElementById('fxBw').textContent=w+' lbs'; document.getElementById('fxB').textContent=(703*w/(66*66)).toFixed(1); document.getElementById('fxK').textContent=(Math.round((w*10.5)/50)*50-200).toLocaleString('en-US'); };
    document.getElementById('fxBr').addEventListener('input',bm); bm();
    add(4,'<div class="fx-tg">'+[['w','💧','Water'],['m','🍽','Meals'],['s','⚖️','Weigh-in'],['r','📈','Weekly report']].map(function(x){ return '<label class="fx-sw"><input type="checkbox" data-fxr="'+x[0]+'"'+(x[0]==='w'?' checked':'')+'><i></i><span>'+x[1]+' <span>'+x[2]+'</span></span></label>'; }).join('')+'</div><div class="fx-bub" id="fxBub" hidden></div>');
    var meas=38, water=0, MSG={w:'💧 Time for a glass of water!',m:'🍽 Lunch is ready: 1:30, 520 kcal',s:'⚖️ Good morning! Step on the scale',r:'📈 Your week: −1.8 lbs, 5 of 7 days on plan'};
    document.getElementById('free').addEventListener('click',function(e){ var b;
      if((b=e.target.closest('[data-fxc]'))){ var i=+b.dataset.fxc; water=(water===i+1)?i:i+1; document.querySelectorAll('.fx-cup').forEach(function(c,k){ c.classList.toggle('on',k<water); }); document.getElementById('fxWn').textContent=water; document.getElementById('fxSt').textContent=water>=8?'· 🔥 Goal reached!':''; if(window.translateEl) translateEl(document.getElementById('fxSt')); return; }
      if((b=e.target.closest('[data-fxm]'))){ meas=Math.max(28,Math.min(50,meas+0.5*(+b.dataset.fxm))); document.getElementById('fxM').textContent=meas.toFixed(1)+'″'; var d=meas-38; document.getElementById('fxMd').innerHTML=d?'<b class="num" style="color:'+(d<0?'#1F8075':'#C2410C')+'">'+(d>0?'+':'−')+Math.abs(d).toFixed(1)+'″</b> <span>since you started</span>':'<span>Tap − as you lose inches</span>'; return; }
      if((b=e.target.closest('#fxR'))){ b.classList.toggle('on'); return; }
    });
    document.getElementById('free').addEventListener('change',function(e){ var t=e.target; if(!t.dataset||!t.dataset.fxr) return; var bub=document.getElementById('fxBub'); if(t.checked){ bub.textContent=MSG[t.dataset.fxr]; bub.hidden=false; bub.classList.remove('pop'); void bub.offsetWidth; bub.classList.add('pop'); } else bub.hidden=true; });
  })();

  /* the hero circle is a living clock of the day: the five meals sit on the dial, the hand shows the real time,
     meals already served get a tick and the next one glows. On load the hand runs once around the day.
     It is interactive: tap a meal (on the dial or in "Today's menu") to move the hand there, or drag the hand
     with a finger; after a pause (or "Now") it goes back to the real time. */
  (function(){ var el=document.getElementById('dayClock'); if(!el) return;
    var M=[[9,0,'🥣','Breakfast',420],[12,0,'🍎','Fruit snack',150],[13,30,'🥗','Lunch',520],[15,0,'🍓','Snack',180],[18,0,'🍲','Dinner',430]];
    var ang=function(h,m){ return ((h%12)+m/60)/12*360; }, pt=function(a,r){ var t=(a-90)*Math.PI/180; return [100+r*Math.cos(t),100+r*Math.sin(t)]; };
    var ticks=''; for(var i=0;i<60;i++){ var hr=i%5===0, q=i%15===0, p1=pt(i*6,q?89:hr?91:93.5), p2=pt(i*6,96.5); ticks+='<line class="dc-mt'+(hr?' hr':'')+'" x1="'+p1[0].toFixed(2)+'" y1="'+p1[1].toFixed(2)+'" x2="'+p2[0].toFixed(2)+'" y2="'+p2[1].toFixed(2)+'"/>'; }
    var badges=M.map(function(x,k){ var p=pt(ang(x[0],x[1]),68); return '<g class="dc-m" data-k="'+k+'" transform="translate('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')" role="button" tabindex="0" aria-labelledby="dcCap'+k+' dcNm'+k+'"><text id="dcNm'+k+'" display="none">'+x[3]+'</text><circle class="dc-glow" r="15"/><circle class="dc-b" r="11.5"/><text y="4" text-anchor="middle" font-size="11.5">'+x[2]+'</text><text class="dc-cap" id="dcCap'+k+'" y="'+(x[0]===18?-17:21)+'" text-anchor="middle">'+((x[0]+11)%12+1)+':'+String(x[1]).padStart(2,'0')+'</text><g class="dc-ok" transform="translate(9 -9)"><circle r="5.5"/><path d="M-2.4 0l1.6 1.7 3.2-3.4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></g></g>'; }).join('');
    el.innerHTML='<div class="dc-bg" aria-hidden="true"><i></i><i></i><i></i></div><svg viewBox="0 0 200 200" class="dc-svg" role="group" aria-label="Today’s meals"><defs><linearGradient id="dcArc" x1="0" x2="1"><stop offset="0" stop-color="#2E9E8E" stop-opacity=".25"/><stop offset="1" stop-color="#2E9E8E"/></linearGradient></defs>'+ticks+
      '<circle cx="100" cy="100" r="99" fill="rgba(255,255,255,.28)" stroke="rgba(255,255,255,.95)" stroke-width="1.4"/><circle cx="100" cy="100" r="47" fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.95)" stroke-width="1"/>'+
      '<path id="dcDay" fill="none" stroke="url(#dcArc)" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>'+
      '<g id="dcMin" aria-hidden="true"><line x1="100" y1="53" x2="100" y2="9" stroke="#FF8466" stroke-width="1.6" stroke-linecap="round"/><circle cx="100" cy="9" r="2.4" fill="#FF8466"/></g>'+
      '<g id="dcHr" aria-hidden="true"><line x1="100" y1="53" x2="100" y2="30" stroke="#1F8075" stroke-width="3.6" stroke-linecap="round"/></g>'+badges+
      '<g id="dcHand"><circle cx="100" cy="30" r="4.6" fill="#1F8075" stroke="#fff" stroke-width="2"/><circle class="dc-grab" cx="100" cy="30" r="15" fill="transparent"/></g></svg>'+
      '<div class="dc-c"><span class="dc-clock num" id="dcClock">9:00</span><small class="dc-l"><span id="dcLbl">Next</span></small><b class="dc-n"><span id="dcName">Lunch</span></b><span class="dc-t num" id="dcTime">1:30</span></div>'+
      '<button type="button" class="dc-now" id="dcNow" hidden>↺ <span>Now</span></button>'+
      '<button type="button" class="dc-bell" id="dcBell" aria-pressed="false"><span class="dc-bi" id="dcBellI" aria-hidden="true">🔕</span><span class="msg-sr" id="dcBellT">Remind me</span></button>'+
      '<div class="dc-alert" id="dcAlert" role="status" aria-live="polite" hidden></div>';
    var hand=document.getElementById('dcHand'), hrH=document.getElementById('dcHr'), minH=document.getElementById('dcMin'), arc=document.getElementById('dcDay'), svg=el.querySelector('.dc-svg'), nowB=document.getElementById('dcNow');
    var rows=[].slice.call(document.querySelectorAll('.menu-card .rows > *')), cur=0, manual=false, back=null, anim=null, drag=false;
    var fmt=function(h,m){ return ((h+11)%12+1)+':'+String(m).padStart(2,'0'); };
    var setTxt=function(id,t){ var e=document.getElementById(id); if(e.__t!==t){ e.__t=t; e.textContent=t; } };
    var paint=function(mins,live){ cur=mins; var h=Math.floor(mins/60), m=Math.floor(mins%60), a=ang(h,m); hand.setAttribute('transform','rotate('+a.toFixed(2)+' 100 100)'); hrH.setAttribute('transform','rotate('+a.toFixed(2)+' 100 100)'); minH.setAttribute('transform','rotate('+((mins%60)*6).toFixed(2)+' 100 100)');
      var a0=ang(9,0), on=mins>=540&&mins<=1080; if(on){ var s0=pt(a0,80), s1=pt(a,80), big=((a-a0+360)%360)>180?1:0; arc.setAttribute('d','M'+s0[0].toFixed(1)+' '+s0[1].toFixed(1)+' A80 80 0 '+big+' 1 '+s1[0].toFixed(1)+' '+s1[1].toFixed(1)); } else arc.setAttribute('d','');
      var next=-1, at=-1; M.forEach(function(x,k){ var t=x[0]*60+x[1], g=el.querySelector('.dc-m[data-k="'+k+'"]'); g.classList.toggle('done',mins>=t&&mins<1200); if(next<0&&mins<t) next=k; if(mins>=t&&mins<t+60) at=k; });
      el.querySelectorAll('.dc-m').forEach(function(g,k){ g.classList.toggle('next',!manual&&k===next); g.classList.toggle('sel',manual&&k===at); });
      rows.forEach(function(r,i){ r.classList.toggle('dc-on',manual&&Math.floor(i/2)===at); });
      if(!live&&!manual) return;
      if(manual){ setTxt('dcLbl',fmt(h,m)); if(at>=0){ setTxt('dcName',M[at][3]); setTxt('dcTime',M[at][4]+' kcal'); } else if(next>=0){ setTxt('dcName','Next'); setTxt('dcTime',M[next][3]+' · '+fmt(M[next][0],M[next][1])); } else { setTxt('dcName','Good night'); setTxt('dcTime','Breakfast · 9:00'); } return; }
      var rn=new Date(); setTxt('dcClock',fmt(rn.getHours(),rn.getMinutes()));
      if(at>=0&&mins<M[at][0]*60+M[at][1]+20){ el.classList.add('eat'); el.classList.remove('soon'); setTxt('dcLbl','Time to eat!'); setTxt('dcName',M[at][3]); setTxt('dcTime',fmt(M[at][0],M[at][1])); return; }
      el.classList.remove('eat');
      if(next>=0){ var left=Math.ceil(M[next][0]*60+M[next][1]-mins); el.classList.toggle('soon',left<=15); setTxt('dcLbl',left<=60?'In '+left+' min':'Next'); setTxt('dcName',M[next][3]); setTxt('dcTime',fmt(M[next][0],M[next][1])); } else { el.classList.remove('soon'); setTxt('dcLbl','Tomorrow'); setTxt('dcName','Breakfast'); setTxt('dcTime','9:00'); } };
    var now=function(){ var d=new Date(); return d.getHours()*60+d.getMinutes()+d.getSeconds()/60; };
    var tween=function(to,ms,done){ cancelAnimationFrame(anim); var from=cur, t0=performance.now(); (function step(t){ var k=Math.min(1,(t-t0)/ms), e=1-Math.pow(1-k,3); paint(from+(to-from)*e,k>=1); if(k<1) anim=requestAnimationFrame(step); else if(done) done(); })(t0); };
    var goLive=function(){ manual=false; nowB.hidden=true; clearTimeout(back); tween(now(),700); };
    var hold=function(){ manual=true; nowB.hidden=false; clearTimeout(back); back=setTimeout(goLive,12000); };
    var pick=function(k){ hold(); tween(M[k][0]*60+M[k][1],650); };
    el.addEventListener('click',function(e){ var g=e.target.closest&&e.target.closest('.dc-m'); if(g){ pick(+g.dataset.k); } });
    el.addEventListener('keydown',function(e){ var g=e.target.closest&&e.target.closest('.dc-m'); if(g&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); pick(+g.dataset.k); } });
    nowB.addEventListener('click',goLive);
    rows.forEach(function(r,i){ r.classList.add('dc-row'); r.addEventListener('click',function(){ pick(Math.floor(i/2)); }); });
    /* drag the hand: angle → time; between 6:00 and 21:00, choosing morning or afternoon by staying close to where the hand was */
    var fromEvt=function(e){ var b=svg.getBoundingClientRect(), x=e.clientX-(b.left+b.width/2), y=e.clientY-(b.top+b.height/2), a=(Math.atan2(y,x)*180/Math.PI+90+360)%360, h12=a/30*60, best=null;
      [h12,h12+720].forEach(function(c){ if(c<360||c>1260) return; if(best===null||Math.abs(c-cur)<Math.abs(best-cur)) best=c; }); if(best===null) best=h12<360?h12+720:h12; return best; };
    el.addEventListener('pointerdown',function(e){ if(!e.target.closest||!e.target.closest('.dc-grab')) return; drag=true; cancelAnimationFrame(anim); hold(); el.classList.add('dragging'); try{ e.target.setPointerCapture(e.pointerId); }catch(x){} e.preventDefault(); e.stopPropagation(); });
    el.addEventListener('pointermove',function(e){ if(!drag) return; e.preventDefault(); paint(fromEvt(e),true); });
    var up=function(){ if(!drag) return; drag=false; el.classList.remove('dragging'); var k=-1; M.forEach(function(x,i){ if(Math.abs(x[0]*60+x[1]-cur)<=12) k=i; }); if(k>=0) pick(k); else hold(); };
    el.addEventListener('pointerup',up); el.addEventListener('pointercancel',up);
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce){ paint(now(),true); } else { cur=8*60; var to=now(); tween(to<cur?to+1440:to,2600,function(){ paint(now(),true); }); }
    setInterval(function(){ if(!manual&&!drag) paint(now(),true); remind(); },15000);
    /* meal reminders while the page is open: a note 15 minutes before, a chime at meal time (and a phone notification if allowed) */
    var AC=null, bell=document.getElementById('dcBell'), bellT=document.getElementById('dcBellT'), alertEl=document.getElementById('dcAlert'), aT=null;
    var on=function(){ try{ return localStorage.getItem('apri-meal-bell')==='1'; }catch(x){ return !!bell.__on; } };
    var setOn=function(v){ bell.__on=v; try{ localStorage.setItem('apri-meal-bell',v?'1':'0'); }catch(x){} bell.setAttribute('aria-pressed',String(v)); bell.classList.toggle('on',v); bellT.textContent=v?'Reminders on':'Remind me'; document.getElementById('dcBellI').textContent=v?'🔔':'🔕'; };
    var chime=function(){ try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==='suspended') AC.resume(); var t0=AC.currentTime+0.02;
      [[1046.5,0],[1318.5,0.22],[1568,0.44],[2093,0.66]].forEach(function(n){ var o=AC.createOscillator(), o2=AC.createOscillator(), g=AC.createGain(); o.type='sine'; o2.type='sine'; o.frequency.value=n[0]; o2.frequency.value=n[0]*2.01;
        g.gain.setValueAtTime(0.0001,t0+n[1]); g.gain.exponentialRampToValueAtTime(0.22,t0+n[1]+0.015); g.gain.exponentialRampToValueAtTime(0.0001,t0+n[1]+1.4);
        var g2=AC.createGain(); g2.gain.value=0.25; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(AC.destination); o.start(t0+n[1]); o2.start(t0+n[1]); o.stop(t0+n[1]+1.5); o2.stop(t0+n[1]+1.5); }); }catch(x){} };
    var say=function(t){ alertEl.textContent=t; alertEl.hidden=false; alertEl.classList.remove('pop'); void alertEl.offsetWidth; alertEl.classList.add('pop'); clearTimeout(aT); aT=setTimeout(function(){ alertEl.hidden=true; },12000); };
    var notify=function(t){ try{ if(window.Notification&&Notification.permission==='granted'&&document.hidden){ var tr=(window.APRI_TRD&&document.documentElement.lang!=='en')?null:null; new Notification('Apricota',{body:alertEl.textContent||t,icon:'icon-192.png',tag:'apri-meal'}); } }catch(x){} };
    var fired=function(k){ var d=new Date().toDateString(), F={}; try{ F=JSON.parse(localStorage.getItem('apri-meal-fired')||'{}'); }catch(x){} if(F.d!==d) F={d:d}; if(F[k]) return true; F[k]=1; try{ localStorage.setItem('apri-meal-fired',JSON.stringify(F)); }catch(x){} return false; };
    function remind(){ if(!on()) return; var m=now(); M.forEach(function(x,k){ var t=x[0]*60+x[1];
      if(m>=t-15&&m<t&&!fired(k+'p')){ say(x[3]+' in '+Math.ceil(t-m)+' minutes '+x[2]); notify(); }
      if(m>=t&&m<t+10&&!fired(k+'a')){ chime(); say('Time for '+x[3]+' '+x[2]); notify(); } }); }
    setOn(on());
    bell.addEventListener('click',function(){ var v=!on(); setOn(v); if(v){ chime(); say('Reminders on · you’ll hear this at meal time'); try{ if(window.Notification&&Notification.permission==='default') Notification.requestPermission(); }catch(x){} } });
    document.addEventListener('pointerdown',function u(){ if(on()&&!AC){ try{ AC=new (window.AudioContext||window.webkitAudioContext)(); AC.resume(); }catch(x){} } document.removeEventListener('pointerdown',u); });
    remind();
  })();
  renderTabs(); calc(); renderQuiz(); renderOrder(); renderAccount(); renderRows(); renderDriver(); renderApp(); show(); renderOQ(); mbGate();
})();
