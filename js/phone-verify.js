/* 🔐 My Apricota: confirm the phone with an SMS code before the account is linked to a customer (Armen 2026-12-23).
   Codes are sent and checked by the Edge Function apri-verify (Telnyx Verify). Until the phone is confirmed the account
   sees no program, deliveries or messages of a customer — that closed the hole where anyone could type a customer's number. */
(function(){
  var FN='https://oddqwjvqqvoeqdrnasqc.supabase.co/functions/v1/apri-verify', st={uid:null,ver:null,busy:0,ph:''};
  var $=function(id){ return document.getElementById(id); };
  function mb(){ try{ return window.APRI_APP&&window.APRI_APP.MB(); }catch(e){ return null; } }
  function call(body){ var m=mb(); if(!m||!m.sb) return Promise.reject(new Error('signin'));
    return m.sb.auth.getSession().then(function(r){ var tok=r&&r.data&&r.data.session&&r.data.session.access_token; if(!tok) throw new Error('signin');
      return fetch(FN,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify(body)}).then(function(x){ return x.json(); }); }); }
  function fmt(d){ d=String(d||'').replace(/\D/g,'').slice(-10); return d.length===10?'('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6):''; }
  function msg(t,k){ var m=$('aPhvM'); if(!m) return; m.textContent=t||''; m.className='phv-msg'+(k?' '+k:''); }
  function paint(){ var c=$('aPhv'); if(!c) return; var m=mb(), u=m&&m.user;
    if(!u){ c.hidden=true; st.uid=null; st.ver=null; return; }
    if(st.uid!==u.id){ st.uid=u.id; st.ver=null; if(!st.busy){ st.busy=1; call({action:'status'}).then(function(r){ st.busy=0; if(r&&r.ok){ st.ver=!!r.verified; paint(); } else st.uid=null; }).catch(function(){ st.busy=0; st.uid=null; }); } }
    c.hidden=!(st.ver===false||st.chg);
    var h=$('aPhvH'); if(h) h.textContent=st.chg&&st.ver?'Change your phone number':'Confirm your phone';
    var n=$('aPhvN'); if(n&&!n.value){ var md=u.user_metadata||{}; n.value=fmt(md.phone)||''; } }
  document.addEventListener('submit',function(e){
    if(e.target.id==='aPhvF1'){ e.preventDefault(); var n=$('aPhvN'), d=String(n.value).replace(/\D/g,'').slice(-10);
      if(d.length!==10){ msg('Enter a 10-digit US mobile number.','err'); n.setAttribute('aria-invalid','true'); n.focus(); return; }
      n.removeAttribute('aria-invalid'); var b=$('aPhvSend'); b.disabled=true; msg('Sending…');
      call({action:'send',phone:d}).then(function(r){ b.disabled=false;
        if(r&&r.ok){ st.ph=d; $('aPhvF1').hidden=true; $('aPhvF2').hidden=false; msg('Code sent. Check your texts.','ok'); $('aPhvC').value=''; $('aPhvC').focus(); }
        else msg(r&&r.error==='limit'?'Too many tries. Please wait an hour or call us at (515) 522-5555.':'We could not send the code. Check the number and try again.','err'); })
      .catch(function(){ b.disabled=false; msg('Please sign in again and try once more.','err'); });
    }
    if(e.target.id==='aPhvF2'){ e.preventDefault(); var c=$('aPhvC'), code=String(c.value).replace(/\D/g,'');
      if(code.length<4){ msg('Enter the code from the text.','err'); c.setAttribute('aria-invalid','true'); c.focus(); return; }
      c.removeAttribute('aria-invalid'); var b2=$('aPhvOk'); b2.disabled=true; msg('Checking…');
      call({action:'check',phone:st.ph,code:code}).then(function(r){ b2.disabled=false;
        if(r&&r.ok&&r.verified){ st.ver=true; st.chg=false; msg('Phone confirmed.','ok'); setTimeout(function(){ location.reload(); },900); }
        else msg(r&&r.error==='limit'?'Too many tries. Please wait an hour or call us at (515) 522-5555.':'That code is not right or has expired. Try again or send a new code.','err'); })
      .catch(function(){ b2.disabled=false; msg('Please sign in again and try once more.','err'); });
    }
  });
  document.addEventListener('click',function(e){ if(e.target&&e.target.id==='aPhvBack'){ $('aPhvF2').hidden=true; $('aPhvF1').hidden=false; msg(''); $('aPhvN').focus(); } });
  /* Settings → «Change phone number» (Armen 2026-12-23): the new number is proven by code; the Chef Apri card then keeps the old one as second */
  window.apriPhoneChange=function(){ st.chg=true; paint(); var c=$('aPhv'); if(!c) return; $('aPhvF2').hidden=true; $('aPhvF1').hidden=false; msg(''); var n=$('aPhvN'); n.value=''; c.scrollIntoView({block:'center',behavior:'smooth'}); setTimeout(function(){ n.focus(); },350); };
  window.addEventListener('hashchange',paint); document.addEventListener('DOMContentLoaded',paint); setTimeout(paint,1500); setInterval(paint,5000);
})();
