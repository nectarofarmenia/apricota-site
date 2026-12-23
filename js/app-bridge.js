/* Apricota phone app bridge (Armen 2026-12-13). Runs only inside the Apricota app (Capacitor, am.apricota.app):
   steps from Apple Health / Health Connect (read only, steps only) and reminders as local notifications on the phone.
   Nothing here runs on the website. */
(function(){
  var C=window.Capacitor; if(!(C&&C.isNativePlatform&&C.isNativePlatform())) return;
  var P=C.getPlatform&&C.getPlatform(); window.APRI_NATIVE=P==='ios'?'ios':'android'; document.documentElement.classList.add('in-app');
  var H=C.Plugins&&C.Plugins.Health, LN=C.Plugins&&C.Plugins.LocalNotifications, app=function(){ return window.APRI_APP; };
  var lang=function(){ try{ return localStorage.getItem('myapri-lang')||'en'; }catch(e){ return 'en'; } };
  var signed=function(){ var a=app(); var mb=a&&a.MB(); return !!(mb&&mb.user); };
  /* ---- steps ---- */
  try{ window.APRI_HC_ON=localStorage.getItem('myapri-hc')==='1'; }catch(e){}
  function readSteps(){ if(!H||!window.APRI_HC_ON||!app()) return Promise.resolve();
    var d=new Date(); d.setHours(0,0,0,0);
    var d7=new Date(d.getTime()); d7.setDate(d7.getDate()-7);
    var day=function(x){ var z=new Date(x); return z.getFullYear()+'-'+String(z.getMonth()+1).padStart(2,'0')+'-'+String(z.getDate()).padStart(2,'0'); };
    /* the last 7 days + today in one read, by day: today goes to «Steps today», the days before fill the history */
    return H.queryAggregated({dataType:'steps',startDate:d7.toISOString(),endDate:new Date().toISOString(),bucket:'day',aggregation:'sum'}).then(function(r){
      var by={}, today=day(d); ((r&&(r.samples||r.aggregatedData))||[]).forEach(function(x){ var k=day(x.startDate||x.date||x.start||d); by[k]=(by[k]||0)+(+(x.value||0)); });
      app().setSteps(Math.round(by[today]||0)); delete by[today]; if(app().setStepsDays&&signed()) app().setStepsDays(by); }).catch(function(){}); }
  window.APRI_HC_CONNECT=function(){ if(!H) return Promise.resolve();
    return H.isAvailable().then(function(a){ if(a&&a.available===false){ app()&&app().toast(window.APRI_NATIVE==='ios'?'Apple Health is not available on this device':'Please install Health Connect from Google Play'); throw 0; }
      return H.requestAuthorization({read:['steps'],write:[]}); }).then(function(){ window.APRI_HC_ON=true; try{ localStorage.setItem('myapri-hc','1'); }catch(e){} return readSteps(); }).then(function(){ app()&&app().toast('Steps connected ✓'); }).catch(function(){}); };
  /* ---- reminders ---- */
  var T={en:{w:'Time for a glass of water 💧',m:'Time for your %s',md:'Medicine: %s',wo:'Workout time 🏃',mt:{'Breakfast':'breakfast','Fruit snack':'fruit snack','Lunch':'lunch','Snack':'snack','Dinner':'dinner'}},
    hy:{w:'Ժամանակն է մեկ բաժակ ջուր խմել 💧',m:'Ժամանակն է՝ %s',md:'Դեղ՝ %s',wo:'Մարզման ժամն է 🏃',mt:{'Breakfast':'նախաճաշ','Fruit snack':'մրգային նախուտեստ','Lunch':'ճաշ','Snack':'նախուտեստ','Dinner':'ընթրիք'}},
    ru:{w:'Время выпить стакан воды 💧',m:'Время: %s',md:'Лекарство: %s',wo:'Время тренировки 🏃',mt:{'Breakfast':'завтрак','Fruit snack':'фруктовый перекус','Lunch':'обед','Snack':'перекус','Dinner':'ужин'}},
    es:{w:'Hora de un vaso de agua 💧',m:'Hora de su %s',md:'Medicina: %s',wo:'Hora de entrenar 🏃',mt:{'Breakfast':'desayuno','Fruit snack':'merienda de fruta','Lunch':'almuerzo','Snack':'merienda','Dinner':'cena'}}};
  var hm=function(t){ var m=String(t||'').match(/^(\d{1,2}):(\d{2})/); return m?(+m[1])*60+(+m[2]):null; };
  var on=function(hl,k){ var r=(hl&&hl.rem)||{}; return r[k]!==false&&(!!r[k]); };
  var busy=false, again=false, tmr=null;
  function build(){ var a=app(); if(!a) return []; var A=a.A(), hl=A.hl||{}, L=[], id=1000, tx=T[lang()]||T.en, wake=hm(hl.wake||A.wakeT||'07:00'), sleep=hm(hl.sleep||A.bed||'23:00'); if(sleep<=wake) sleep+=1440;
    var add=function(min,title,body,weekday){ min=((min%1440)+1440)%1440; var o={id:id++,title:'Apricota',body:body,schedule:{on:{hour:Math.floor(min/60),minute:min%60},allowWhileIdle:true},extra:{k:title}}; if(weekday) o.schedule.on.weekday=weekday; L.push(o); };
    if(on(hl,'meals')){ var shift=wake-420; (a.meals()||[]).forEach(function(m){ var p=String(m[1]).split(':'), h=+p[0], mi=+p[1]; if(h<8) h+=12; add(h*60+mi+shift,'meal',tx.m.replace('%s',(tx.mt[m[0]]||m[0]))); }); }
    if(on(hl,'water')){ for(var t=wake+60;t<=sleep-60;t+=120) add(t,'water',tx.w); }
    if(on(hl,'meds')){ var MD=a.medDef(); (A.meds||[]).forEach(function(m){ (m.at&&m.at.length?m.at:(MD[m.n]||[])).forEach(function(at){ var v=hm(at); if(v!=null) add(v,'med',tx.md.replace('%s',m.name+(m.mg?' '+m.mg+' mg':''))); }); }); }
    if(on(hl,'workout')){ var wt=hm(hl.wtime||'18:30'); (hl.wdays||[]).forEach(function(d){ add(wt,'workout',tx.wo,((+d+1)%7)+1); }); }
    return L.slice(0,60); }
  function resync(){ if(!LN) return; if(busy){ again=true; return; } busy=true;
    var done=function(){ busy=false; if(again){ again=false; resync(); } };
    var want=signed()?build():[];
    LN.getPending().then(function(p){ var ids=((p&&p.notifications)||[]).map(function(n){ return {id:n.id}; }); return ids.length?LN.cancel({notifications:ids}):null; })
      .then(function(){ if(!want.length) return; return LN.checkPermissions().then(function(s){ return s.display==='granted'?s:LN.requestPermissions(); }).then(function(s){ if(s&&s.display==='granted') return LN.schedule({notifications:want}); }); })
      .then(done,done); }
  window.APRI_NATIVE_RESYNC=function(){ clearTimeout(tmr); tmr=setTimeout(resync,1200); };
  /* welcome screen for a visitor who is not signed in (Armen 2026-12-13: «I want to sign up only as a free app user but can't find where») */
  function welcome(){ var a=app(), mb=a&&a.MB(); if(!mb||mb.user||mb.busy) return; try{ if(sessionStorage.getItem('apri-welc')) return; }catch(e){}
    if(document.getElementById('apWelc')) return;
    var L=lang(), T={en:['Your free daily health companion','Water, steps, weight, reminders and our healthy meal plans, all in one place.','Create free account','Sign in','Look around first'],
      hy:['Ձեր անվճար առողջ օրվա օգնականը','Ջուր, քայլեր, քաշ, հիշեցումներ և մեր առողջ սննդի ծրագրերը՝ մեկ տեղում։','Ստեղծել անվճար հաշիվ','Մուտք գործել','Նախ նայել'],
      ru:['Ваш бесплатный помощник для здоровья','Вода, шаги, вес, напоминания и наши программы питания — в одном месте.','Создать бесплатный аккаунт','Войти','Сначала посмотреть'],
      es:['Su asistente de salud diario y gratuito','Agua, pasos, peso, recordatorios y nuestros planes de comidas, en un solo lugar.','Crear cuenta gratis','Iniciar sesión','Ver primero']}[L]||null;
    T=T||['Your free daily health companion','Water, steps, weight, reminders and our healthy meal plans, all in one place.','Create free account','Sign in','Look around first'];
    var d=document.createElement('div'); d.id='apWelc'; d.setAttribute('role','dialog'); d.setAttribute('aria-modal','true'); d.setAttribute('aria-labelledby','apWelcH');
    d.innerHTML='<div class="apw-in"><img src="/icon-192.png" alt="Apricota" width="96" height="96"><h1 id="apWelcH">'+T[0]+'</h1><p>'+T[1]+'</p>'+
      '<button type="button" class="btn btn-green" data-mbjoin="1" data-apw="1">'+T[2]+'</button><button type="button" class="btn btn-line" data-mbm="in2" data-apw="1">'+T[3]+'</button><button type="button" class="lnk" data-apw="1">'+T[4]+'</button></div>';
    var st=document.createElement('style'); st.textContent='#apWelc{position:fixed;inset:0;z-index:99990;background:#FFF6EE;display:flex;align-items:center;justify-content:center;padding:max(24px,env(safe-area-inset-top)) 24px max(24px,env(safe-area-inset-bottom))}#apWelc .apw-in{max-width:420px;width:100%;display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}#apWelc img{border-radius:24px}#apWelc h1{margin:6px 0 0;font-size:26px;color:#1D4D48;line-height:1.2}#apWelc p{margin:0 0 8px;color:#3F5652;font-size:16px;line-height:1.5}#apWelc .btn{width:100%;min-height:54px;font-size:17px}#apWelc .lnk{min-height:44px;font-size:16px;color:#1F6F66;text-decoration:underline}';
    document.head.appendChild(st); document.body.appendChild(d); var f=d.querySelector('[data-mbjoin]'); if(f) f.focus();
    d.addEventListener('click',function(e){ if(e.target.closest('[data-apw]')){ try{ sessionStorage.setItem('apri-welc','1'); }catch(x){} setTimeout(function(){ d.remove(); },0); } }); }
  setTimeout(welcome,1800);
  /* start: after the page has loaded the account, and every time the app comes back to the front */
  setTimeout(function(){ readSteps(); window.APRI_NATIVE_RESYNC(); },2500);
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible'){ readSteps(); window.APRI_NATIVE_RESYNC(); } });
  setInterval(function(){ if(document.visibilityState==='visible') readSteps(); },300000);
})();
