
/* ===== Apricota · Family: order for parents and children (Armen 2026-12-11; spec plan/apricota-family-orders.md in my-apri-work).
   Payer ≠ recipient. Adult recipients can be invited to their own account (they see menu/reminders, never payments);
   children have no account, no SMS. Released on the live site 2026-12-12 after the test (Armen). ===== */
(function(){
  /* released 2026-12-12 (Armen): table apri_recipient applied to the live database */
  var L=function(){ try{ return localStorage.getItem('myapri-lang')||'en'; }catch(e){ return 'en'; } };
  var T={
    fam:{en:'Family',hy:'Ընտանիք',ru:'Семья',es:'Familia'},
    meS:{en:'Me',hy:'Ես',ru:'Я',es:'Yo'},
    addF:{en:'Add a family member',hy:'Ավելացնել ընտանիքի անդամ',ru:'Добавить члена семьи',es:'Añadir a un familiar'},
    addSub:{en:'Child, parent or another relative',hy:'Երեխա, ծնող կամ այլ հարազատ',ru:'Ребёнок, родитель или другой родственник',es:'Hijo, padre u otro familiar'},myDet:{en:'✎ Edit my details',hy:'✎ Խմբագրել իմ տվյալները',ru:'✎ Изменить мои данные',es:'✎ Editar mis datos'},
    addS:{en:'Add',hy:'Ավելացնել',ru:'Добавить',es:'Añadir'},
    rowL:{en:'My family: tap a person to see or change their details',hy:'Իմ ընտանիքը․ սեղմեք մարդու վրա՝ նրա տվյալները տեսնելու կամ փոխելու համար',ru:'Моя семья: нажмите на человека, чтобы увидеть или изменить его данные',es:'Mi familia: toca a una persona para ver o cambiar sus datos'},
    title:{en:'Family orders',hy:'Պատվեր ընտանիքի համար',ru:'Заказ для семьи',es:'Pedidos para la familia'},
    lead:{en:'Order and pay for your parents or children. Each person gets their own meals and delivery; payments and receipts stay with you. Everyone at one address? Choose the group price on the order page instead.',hy:'Պատվիրեք և վճարեք ձեր ծնողների կամ երեխաների համար։ Յուրաքանչյուրը ստանում է իր սնունդը և առաքումը, իսկ վճարումներն ու անդորրագրերը մնում են ձեզ մոտ։ Բոլորը նույն հասցեո՞ւմ են։ Պատվերի էջում ընտրեք խմբային գինը։',ru:'Заказывайте и оплачивайте питание для родителей или детей. Каждый получает своё питание и доставку, а платежи и чеки остаются у вас. Все по одному адресу? Выберите групповую цену на странице заказа.',es:'Pida y pague para sus padres o hijos. Cada persona recibe sus comidas y su entrega; los pagos y recibos quedan con usted. ¿Todos en una dirección? Elija el precio de grupo en la página de pedido.'},
    add:{en:'+ Add a person',hy:'+ Ավելացնել մարդ',ru:'+ Добавить человека',es:'+ Añadir persona'},
    none:{en:'No one added yet.',hy:'Դեռ ոչ ոք ավելացված չէ։',ru:'Пока никого нет.',es:'Aún no has añadido a nadie.'},
    signin:{en:'Please log in to my Apricota first.',hy:'Նախ մուտք գործեք my Apricota։',ru:'Сначала войдите в my Apricota.',es:'Primero inicia sesión en my Apricota.'},
    rel:{en:'Who is this?',hy:'Ով է նա ձեզ համար',ru:'Кто это для вас',es:'¿Quién es?'},
    relO:{en:['Mother','Father','Son','Daughter','Spouse','Other'],hy:['Մայր','Հայր','Որդի','Դուստր','Ամուսին / կին','Այլ'],ru:['Мама','Папа','Сын','Дочь','Супруг(а)','Другое'],es:['Madre','Padre','Hijo','Hija','Pareja','Otro']},
    child:{en:'Under 18',hy:'18 տարեկանից փոքր է',ru:'Младше 18 лет',es:'Menor de 18'},
    childNote:{en:'Children get no account and no text messages. Everything goes through you.',hy:'Երեխան սեփական հաշիվ և SMS չի ստանում։ Ամեն ինչ անցնում է ձեր միջոցով։',ru:'У ребёнка нет своего аккаунта и SMS. Всё идёт через вас.',es:'Los niños no tienen cuenta ni mensajes de texto. Todo pasa por ti.'},
    name:{en:'Full name',hy:'Անուն, ազգանուն',ru:'Имя и фамилия',es:'Nombre completo'},
    phone:{en:'Phone (for the driver)',hy:'Հեռախոս (վարորդի համար)',ru:'Телефон (для водителя)',es:'Teléfono (para el repartidor)'},
    addr:{en:'Street address',hy:'Հասցե',ru:'Адрес',es:'Dirección'},
    city:{en:'City',hy:'Քաղաք',ru:'Город',es:'Ciudad'},
    zip:{en:'ZIP code',hy:'Փոստային ինդեքս',ru:'Индекс',es:'Código postal'},
    foods:{en:'Allergies and foods they don’t eat',hy:'Ալերգիաներ և մթերքներ, որոնք չի ուտում',ru:'Аллергии и продукты, которые не ест',es:'Alergias y alimentos que no come'},
    sms:{en:'Ask them by text to agree to delivery texts (they reply YES)',hy:'SMS-ով հարցնել նրան՝ համաձա՞յն է ստանալ առաքման SMS-ներ (պատասխանում է YES)',ru:'Спросить по SMS, согласен ли получать SMS о доставках (ответ YES)',es:'Preguntarle por mensaje si acepta mensajes de entrega (responde YES)'},
    smsOk:{en:'✓ Agreed to delivery texts',hy:'✓ Համաձայն է ստանալ առաքման SMS-ներ',ru:'✓ Согласен(на) на SMS о доставках',es:'✓ Aceptó los mensajes de entrega'},
    smsWait:{en:'⏳ Delivery texts: waiting for their YES',hy:'⏳ Առաքման SMS-ներ՝ սպասում ենք նրա YES-ին',ru:'⏳ SMS о доставках: ждём их YES',es:'⏳ Mensajes de entrega: esperando su YES'},
    smsAsk:{en:'Ask by text about delivery texts',hy:'SMS-ով հարցնել առաքման SMS-ների մասին',ru:'Спросить по SMS о доставках',es:'Preguntar por mensaje'},
    smsWhy:{en:'Only they can agree to texts. We send one text; after their YES the driver’s delivery texts go to them too.',hy:'SMS-ներին կարող է համաձայնել միայն ինքը։ Մենք ուղարկում ենք մեկ SMS, և նրա YES-ից հետո վարորդի առաքման SMS-ները կգնան նաև իրեն։',ru:'Согласиться на SMS может только сам человек. Мы отправим одно SMS; после его YES SMS водителя о доставке будут приходить и ему.',es:'Solo esa persona puede aceptar mensajes. Enviamos uno; tras su YES también recibirá los avisos del repartidor.'},
    smsSent:{en:'Text sent. We will show here when they reply YES.',hy:'SMS-ն ուղարկված է։ Երբ պատասխանի YES, այստեղ կերևա։',ru:'SMS отправлено. Здесь будет видно, когда ответят YES.',es:'Mensaje enviado. Aquí verá cuando responda YES.'},
    smsFail:{en:'We could not send the text. Check the phone number or try again later.',hy:'Չհաջողվեց ուղարկել SMS-ը։ Ստուգեք համարը կամ փորձեք ավելի ուշ։',ru:'Не удалось отправить SMS. Проверьте номер или попробуйте позже.',es:'No pudimos enviar el mensaje. Revise el número o inténtelo más tarde.'},
    consent:{en:'I have this person’s permission to share their information with Apricota (for a child: I am the parent or legal guardian).',hy:'Ես ունեմ այս մարդու թույլտվությունը՝ նրա տվյալները Apricota‑ին փոխանցելու համար (երեխայի դեպքում՝ ես նրա ծնողն եմ կամ օրինական խնամակալը)։',ru:'У меня есть согласие этого человека на передачу его данных Apricota (для ребёнка: я родитель или законный опекун).',es:'Tengo permiso de esta persona para compartir sus datos con Apricota (si es menor: soy su padre, madre o tutor legal).'},
    save:{en:'Save',hy:'Պահպանել',ru:'Сохранить',es:'Guardar'},
    cancel:{en:'Cancel',hy:'Չեղարկել',ru:'Отмена',es:'Cancelar'},
    close:{en:'Close',hy:'Փակել',ru:'Закрыть',es:'Cerrar'},
    need:{en:'Please fill in the name, address, ZIP code and tick the permission box.',hy:'Լրացրեք անունը, հասցեն, ինդեքսը և նշեք թույլտվության վանդակը։',ru:'Заполните имя, адрес, индекс и отметьте согласие.',es:'Completa el nombre, la dirección, el código postal y marca el permiso.'},
    zipNo:{en:'We don’t deliver to this ZIP code yet.',hy:'Այս ինդեքսով դեռ չենք առաքում։',ru:'Мы пока не доставляем по этому индексу.',es:'Aún no entregamos en este código postal.'},
    invite:{en:'Invite to their own account',hy:'Հրավիրել սեփական հաշիվ',ru:'Пригласить в свой аккаунт',es:'Invitar a su propia cuenta'},
    invLead:{en:'Send this link. They set their own password and see their menu and reminders — never your payments.',hy:'Ուղարկեք այս հղումը։ Նա կդնի իր գաղտնաբառը և կտեսնի իր մենյուն ու հիշեցումները, բայց ոչ երբեք ձեր վճարումները։',ru:'Отправьте эту ссылку. Человек задаст свой пароль и увидит своё меню и напоминания — но не ваши оплаты.',es:'Envía este enlace. Pondrá su propia contraseña y verá su menú y recordatorios, nunca tus pagos.'},
    copy:{en:'Copy link',hy:'Պատճենել հղումը',ru:'Скопировать ссылку',es:'Copiar enlace'},
    sendSms:{en:'Send by text',hy:'Ուղարկել SMS-ով',ru:'Отправить SMS',es:'Enviar por SMS'},
    copied:{en:'Link copied',hy:'Հղումը պատճենվեց',ru:'Ссылка скопирована',es:'Enlace copiado'},
    noChild:{en:'Children can’t have their own account.',hy:'Երեխան չի կարող ունենալ սեփական հաշիվ։',ru:'У ребёнка не может быть своего аккаунта.',es:'Los niños no pueden tener cuenta propia.'},
    st_child:{en:'Child · no own account',hy:'Երեխա · առանց սեփական հաշվի',ru:'Ребёнок · без аккаунта',es:'Menor · sin cuenta propia'},
    st_inv:{en:'Invitation sent',hy:'Հրավերն ուղարկված է',ru:'Приглашение отправлено',es:'Invitación enviada'},
    st_acc:{en:'Has own account',hy:'Ունի սեփական հաշիվ',ru:'Есть свой аккаунт',es:'Tiene cuenta propia'},
    st_you:{en:'Managed by you',hy:'Կառավարում եք դուք',ru:'Управляете вы',es:'Lo gestionas tú'},
    stepL:{en:['Details','Questionnaire','Package','Payment'],hy:['Տվյալներ','Հարցաշար','Փաթեթ','Վճարում'],ru:['Данные','Анкета','Пакет','Оплата'],es:['Datos','Cuestionario','Paquete','Pago']},
    gsT:{en:'Start here',hy:'Սկսեք այստեղից',ru:'Начните здесь',es:'Empieza aquí'},
    gsB:{en:'First create your own free account (you pay and get the receipts). Then add your family member: their details, a short questionnaire, the package and payment.',hy:'Նախ ստեղծեք ձեր անվճար հաշիվը (դուք եք վճարում և ստանում անդորրագրերը)։ Հետո ավելացրեք ընտանիքի անդամին՝ նրա տվյալները, կարճ հարցաշար, փաթեթ և վճարում։',ru:'Сначала создайте свой бесплатный аккаунт (вы платите и получаете чеки). Затем добавьте члена семьи: данные, короткая анкета, пакет и оплата.',es:'Primero crea tu cuenta gratis (tú pagas y recibes los recibos). Luego añade a tu familiar: datos, un breve cuestionario, el paquete y el pago.'},
    gsUp:{en:'Create account and continue',hy:'Ստեղծել հաշիվ և շարունակել',ru:'Создать аккаунт и продолжить',es:'Crear cuenta y continuar'},
    gsIn:{en:'I already have an account · Log in',hy:'Արդեն ունեմ հաշիվ · Մուտք',ru:'У меня уже есть аккаунт · Войти',es:'Ya tengo cuenta · Iniciar sesión'},
    qT:{en:'Questionnaire for',hy:'Հարցաշար՝',ru:'Анкета:',es:'Cuestionario para'},
    qGoal:{en:'Goal',hy:'Նպատակը',ru:'Цель',es:'Objetivo'},
    qGoalO:{en:['Lose weight','Eat healthier','Gain muscle','Keep my weight'],hy:['Նիհարել','Ավելի առողջ սնվել','Մկանային զանգված','Պահել քաշը'],ru:['Похудеть','Питаться здоровее','Набрать мышцы','Держать вес'],es:['Bajar de peso','Comer más sano','Ganar músculo','Mantener el peso']},
    qSex:{en:'Gender',hy:'Սեռը',ru:'Пол',es:'Sexo'},
    qSexO:{en:['Female','Male'],hy:['Իգական','Արական'],ru:['Женский','Мужской'],es:['Femenino','Masculino']},
    qAge:{en:'Age',hy:'Տարիքը',ru:'Возраст',es:'Edad'},
    qHt:{en:'Height (ft and in, e.g. 5 6)',hy:'Հասակը (ֆուտ և դյույմ, օր.՝ 5 6)',ru:'Рост (футы и дюймы, напр. 5 6)',es:'Altura (pies y pulgadas, ej. 5 6)'},
    qWt:{en:'Weight (lb)',hy:'Քաշը (ֆունտ)',ru:'Вес (фунты)',es:'Peso (lb)'},
    qCond:{en:'Health conditions the dietitian should know',hy:'Առողջական խնդիրներ, որոնք դիետոլոգը պետք է իմանա',ru:'Состояния здоровья, о которых должен знать диетолог',es:'Condiciones de salud que la dietista debe saber'},
    qCondO:{en:['None','Diabetes','High blood pressure','High cholesterol','Kidney problems','Pregnancy'],hy:['Չկա','Շաքարախտ','Բարձր ճնշում','Բարձր խոլեստերին','Երիկամների խնդիր','Հղիություն'],ru:['Нет','Диабет','Высокое давление','Высокий холестерин','Проблемы с почками','Беременность'],es:['Ninguna','Diabetes','Presión alta','Colesterol alto','Problemas de riñón','Embarazo']},
    qOther:{en:'Anything else (optional)',hy:'Այլ բան (ոչ պարտադիր)',ru:'Что-то ещё (необязательно)',es:'Algo más (opcional)'},
    qStart:{en:'When to start',hy:'Երբ սկսել',ru:'Когда начать',es:'Cuándo empezar'},
    qNeed:{en:'Please choose the goal, gender and age.',hy:'Ընտրեք նպատակը, սեռը և տարիքը։',ru:'Выберите цель, пол и возраст.',es:'Elige el objetivo, el sexo y la edad.'},
    qNext:{en:'Next: package and payment',hy:'Հաջորդը՝ փաթեթ և վճարում',ru:'Далее: пакет и оплата',es:'Siguiente: paquete y pago'},
    qLater:{en:'Later',hy:'Ավելի ուշ',ru:'Позже',es:'Más tarde'},
    order:{en:'Order for this person',hy:'Պատվիրել այս մարդու համար',ru:'Заказать для этого человека',es:'Pedir para esta persona'},
    remove:{en:'Remove',hy:'Հեռացնել',ru:'Удалить',es:'Eliminar'},
    removeQ:{en:'Remove this person from your family list?',hy:'Հեռացնե՞լ այս մարդուն ձեր ընտանիքի ցուցակից։',ru:'Удалить этого человека из списка семьи?',es:'¿Quitar a esta persona de tu lista familiar?'},
    invT:{en:'You are invited to Apricota',hy:'Ձեզ հրավիրել են Apricota',ru:'Вас пригласили в Apricota',es:'Te invitaron a Apricota'},
    invB:{en:'A family member orders healthy meals for you. Create your account (or log in) to see your menu, deliveries and reminders. Payments stay with the person who invited you.',hy:'Ձեր ընտանիքի անդամը ձեզ համար առողջ սնունդ է պատվիրում։ Ստեղծեք հաշիվ կամ մուտք գործեք, որպեսզի տեսնեք ձեր մենյուն, առաքումները և հիշեցումները։ Վճարումները մնում են այն մարդու մոտ, ով ձեզ հրավիրել է։',ru:'Член вашей семьи заказывает для вас здоровое питание. Создайте аккаунт или войдите, чтобы видеть своё меню, доставки и напоминания. Оплаты остаются у того, кто вас пригласил.',es:'Un familiar te pide comidas saludables. Crea tu cuenta (o inicia sesión) para ver tu menú, entregas y recordatorios. Los pagos quedan con quien te invitó.'},
    invGo:{en:'Continue',hy:'Շարունակել',ru:'Продолжить',es:'Continuar'},
    invOk:{en:'You are connected. Your menu and reminders are in my Apricota.',hy:'Դուք միացված եք։ Ձեր մենյուն և հիշեցումները my Apricota‑ում են։',ru:'Готово! Ваше меню и напоминания — в my Apricota.',es:'¡Listo! Tu menú y recordatorios están en my Apricota.'},
    invBad:{en:'This invitation link is not valid any more. Ask the person who invited you to send a new one.',hy:'Այս հրավերի հղումն այլևս վավեր չէ։ Խնդրեք ձեզ հրավիրողին ուղարկել նորը։',ru:'Эта ссылка-приглашение больше недействительна. Попросите прислать новую.',es:'Este enlace de invitación ya no es válido. Pide uno nuevo.'},
    forWho:{en:'Who is this order for?',hy:'Ում համար է պատվերը',ru:'Для кого заказ',es:'¿Para quién es el pedido?'},
    me:{en:'Me',hy:'Ինձ համար',ru:'Для меня',es:'Para mí'},
    err:{en:'Something went wrong. Please try again.',hy:'Ինչ-որ բան սխալ գնաց։ Փորձեք կրկին։',ru:'Что-то пошло не так. Попробуйте ещё раз.',es:'Algo salió mal. Inténtalo de nuevo.'}
  };
  function t(k){ var v=T[k]; if(!v) return k; return v[L()]||v.en; }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  var API=function(){ return window.APRI_MB; };
  var st=document.createElement('style');
  st.textContent='.fam-pg{position:fixed;inset:0;z-index:60;background:#FFFCF8;overflow:auto;padding:max(16px,env(safe-area-inset-top)) 16px 120px}.fam-pg[hidden]{display:none}.fam-w{max-width:640px;margin:0 auto;display:grid;gap:14px}.fam-top{display:flex;align-items:center;justify-content:space-between;gap:10px}.fam-top h1{margin:0;font-size:26px;line-height:1.2}.fam-x{min-width:44px;min-height:44px;border-radius:12px;border:1px solid #D9CFC6;background:#fff;font-size:22px;cursor:pointer;color:#173B36}.fam-card{background:#fff;border:1px solid #EADFD5;border-radius:18px;padding:16px;display:grid;gap:8px}.fam-card h2{margin:0;font-size:19px}.fam-tag{display:inline-block;border-radius:999px;padding:3px 10px;font-size:13px;font-weight:700;background:#E3F6F3;color:#155F57}.fam-tag.k{background:#FFF1E6;color:#8A3B1E}.fam-row{display:flex;flex-wrap:wrap;gap:8px}.fam-row .btn{min-height:44px}.fam-f{display:grid;gap:10px}.fam-f label{display:grid;gap:4px;font-weight:700;font-size:14px;color:#173B36}.fam-f input[type=text],.fam-f input[type=tel],.fam-f select,.fam-f textarea{font:inherit;font-size:16px;border:1px solid #8A9B96;border-radius:12px;padding:11px;background:#fff;color:#173B36}.fam-f .chk{display:flex;gap:10px;align-items:flex-start;font-weight:600}.fam-f .chk input{width:24px;height:24px;flex:none;margin-top:2px;accent-color:#1F8075}.fam-pg .chk input[type=checkbox]{min-height:0!important;height:24px!important;width:24px!important;padding:0!important;margin-top:0!important}.fam-pg .chk{align-items:center}.fam-err{color:#B42318;font-weight:700;margin:0}.fam-note{color:#4B6460;font-size:14px;margin:0}.fam-link{word-break:break-all;background:#F4EEE8;border-radius:10px;padding:10px;font-size:14px;color:#173B36}.fam-btn{display:inline-flex;align-items:center;gap:6px}.fam-who{display:grid;gap:6px;margin:0 0 10px}.fam-who select{font:inherit;font-size:16px;border:1px solid #8A9B96;border-radius:12px;padding:11px;background:#fff}';
  document.head.appendChild(st);
  var pg=document.createElement('div'); pg.className='fam-pg'; pg.id='famPg'; pg.hidden=true; pg.setAttribute('role','dialog'); pg.setAttribute('aria-modal','true'); pg.setAttribute('aria-labelledby','famH'); document.body.appendChild(pg);
  var S={list:[],form:false,err:'',inv:null,last:null};
  function sb(cb){ var a=API(); if(!a) return; a.client(cb); }
  function me(){ var a=API(); return a&&a.user(); }
  /* Armen 2026-12-23 (legal): only the person can agree to texts — one opt-in SMS from Apricota, their YES sets sms_ok (apri-contact) */
  function askSms(id){ sb(function(c){ c.auth.getSession().then(function(x){ var tok=x&&x.data&&x.data.session&&x.data.session.access_token; if(!tok) return;
    fetch('https://oddqwjvqqvoeqdrnasqc.supabase.co/functions/v1/apri-verify',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+tok},body:JSON.stringify({action:'fam_ask',id:id})})
      .then(function(r){ return r.json(); }).then(function(j){ S.askMsg={id:id,t:j&&j.ok?t('smsSent'):t('smsFail')}; load(render); }).catch(function(){ S.askMsg={id:id,t:t('smsFail')}; render(); }); }); }); }
  function load(cb){ var u=me(); if(!u){ S.list=[]; return cb&&cb(); } sb(function(c){ c.from('apri_recipient').select('*').eq('payer',u.id).order('created_at').then(function(r){ S.list=r.error?[]:(r.data||[]); S.dberr=r.error?r.error.message:''; S.loaded=true; cb&&cb(); try{ drawRow(); }catch(x){} }); }); }
  function open(){ var ae=document.activeElement; if(pg.hidden) S.last=(ae&&ae!==document.body&&!pg.contains(ae))?ae:document.getElementById('aFamBtn'); pg.hidden=false; document.body.style.overflow='hidden'; render(); load(render); }
  function close(){ pg.hidden=true; document.body.style.overflow=''; /* agent 2026-12-22: show my Apricota again (the page router hid it for #family) and give focus back to the Family button (WCAG 2.4.3) */ if((location.hash||'').indexOf('#family')===0){ history.replaceState(null,'','#my-apri'); try{ window.dispatchEvent(new HashChangeEvent('hashchange')); }catch(e){} } var back=S.last; setTimeout(function(){ var b=(back&&back.isConnected&&back.offsetParent)?back:document.getElementById('aFamBtn'); if(b&&b.offsetParent&&b.focus) try{ b.focus(); }catch(e){} },120); }
  function rels(){ return T.relO[L()]||T.relO.en; }
  function steps(i){ var N=T.stepL[L()]||T.stepL.en; return '<ol class="fam-steps" aria-label="Steps">'+N.map(function(n,k){ return '<li class="'+(k<i?'done':k===i?'on':'')+'"'+(k===i?' aria-current="step"':'')+'><b>'+(k<i?'✓':(k+1))+'</b><span>'+esc(n)+'</span></li>'; }).join('')+'</ol>'; }
  function bindQ(){ var f=pg.querySelector('#famQ'); var fx=pg.querySelector('[data-fx]'); if(fx) fx.onclick=close; setTimeout(function(){ var a=f.querySelector('input'); if(a) a.focus(); },0);
    f.querySelector('[data-fql]').onclick=function(){ S.q=null; S.err=''; render(); };
    f.onsubmit=function(e){ e.preventDefault(); var g=f.querySelector('[name=fqG]:checked'), sx=f.querySelector('[name=fqS]:checked'), age=+f.querySelector('#fqA').value;
      if(!g||!sx||!(age>0)){ S.err=t('qNeed'); var keepQ={}; f.querySelectorAll('input,textarea').forEach(function(i){ keepQ[i.id||(i.name+i.value)]=(i.type==='checkbox'||i.type==='radio')?i.checked:i.value; }); render(); var f2=pg.querySelector('#famQ'); f2.querySelectorAll('input,textarea').forEach(function(i){ var k=i.id||(i.name+i.value); if(k in keepQ){ if(i.type==='checkbox'||i.type==='radio') i.checked=keepQ[k]; else i.value=keepQ[k]; } }); var er=f2.querySelector('.fam-err'); if(er) er.focus&&er.setAttribute('tabindex','-1'),er.focus(); return; }
      var C=T.qCondO.en, r=S.list.filter(function(x){ return x.id===S.q; })[0]||{}, d=Object.assign({},r.data||{});
      d.quiz={goal:T.qGoalO.en[+g.value],gender:sx.value,age:age,height:f.querySelector('#fqH').value.trim(),weight:+f.querySelector('#fqW').value||null,cond:[].map.call(f.querySelectorAll('[name=fqC]:checked'),function(c){ return C[+c.value]; }),other:f.querySelector('#fqO').value.trim(),start:f.querySelector('#fqD').value||null,at:new Date().toISOString()};
      var id=S.q; sb(function(c){ c.from('apri_recipient').update({data:d}).eq('id',id).then(function(x){ if(x.error){ S.err=t('err'); render(); return; } S.q=null; S.err=''; try{ sessionStorage.setItem('apri-for',id); }catch(y){} close(); location.hash='order'; }); }); }; }
  /* not signed in: create the payer's account right here, then come back to add the family member */
  function goAcct(m){ try{ localStorage.setItem('apri-fam-next','1'); }catch(e){} pg.hidden=true; document.body.style.overflow=''; location.hash='my-apri';
    setTimeout(function(){ var j=document.createElement('button'); j.hidden=true; if(m==='up') j.setAttribute('data-mbjoin','1'); else j.setAttribute('data-mbm','in2'); document.body.appendChild(j); j.click(); j.remove(); },450); }
  setInterval(function(){ var nx=''; try{ nx=localStorage.getItem('apri-fam-next')||''; }catch(e){} if(!nx||!me()) return; if((location.hash||'')!=='#my-apri'||document.getElementById('mbGate')||document.getElementById('pfGate')) return;
    try{ localStorage.removeItem('apri-fam-next'); }catch(e){} S.form=true; S.err=''; location.hash='family'; },1200);
  function render(){
    var u=me(), h='<div class="fam-w"><div class="fam-top"><h1 id="famH">👨‍👩‍👧 '+esc(t('title'))+'</h1><button type="button" class="fam-x" data-fx="1" aria-label="'+esc(t('close'))+'">×</button></div><p class="fam-note">'+esc(t('lead'))+'</p>';
    if(!u){ h+=steps(0)+'<div class="fam-card"><h2>'+esc(t('gsT'))+'</h2><p class="fam-note">'+esc(t('gsB'))+'</p><button type="button" class="btn btn-green" data-fgo="up">'+esc(t('gsUp'))+'</button><button type="button" class="btn btn-line" data-fgo="in">'+esc(t('gsIn'))+'</button></div></div>'; pg.innerHTML=h; bind(); return; }
    if(S.q){ var rq=S.list.filter(function(x){ return x.id===S.q; })[0]||{name:''}, G=T.qGoalO[L()]||T.qGoalO.en, X=T.qSexO[L()]||T.qSexO.en, C=T.qCondO[L()]||T.qCondO.en;
      h+=steps(1)+'<form class="fam-card fam-f" id="famQ" novalidate><h2>'+esc(t('qT'))+' '+esc(rq.name)+'</h2>'+
        '<fieldset class="fam-fs"><legend>'+esc(t('qGoal'))+'</legend>'+G.map(function(x,i){ return '<label class="chk"><input type="radio" name="fqG" value="'+i+'"> <span>'+esc(x)+'</span></label>'; }).join('')+'</fieldset>'+
        '<fieldset class="fam-fs"><legend>'+esc(t('qSex'))+'</legend>'+X.map(function(x,i){ return '<label class="chk"><input type="radio" name="fqS" value="'+(i?'Male':'Female')+'"> <span>'+esc(x)+'</span></label>'; }).join('')+'</fieldset>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>'+esc(t('qAge'))+'<input type="number" id="fqA" min="1" max="110" inputmode="numeric"></label><label>'+esc(t('qWt'))+'<input type="number" id="fqW" min="20" max="600" inputmode="decimal"></label></div>'+
        '<label>'+esc(t('qHt'))+'<input type="text" id="fqH" inputmode="numeric" autocomplete="off"></label>'+
        '<fieldset class="fam-fs"><legend>'+esc(t('qCond'))+'</legend>'+C.map(function(x,i){ return '<label class="chk"><input type="checkbox" name="fqC" value="'+i+'"> <span>'+esc(x)+'</span></label>'; }).join('')+'</fieldset>'+
        '<label>'+esc(t('qOther'))+'<textarea id="fqO" rows="2"></textarea></label>'+
        '<label>'+esc(t('qStart'))+'<input type="date" id="fqD"></label>'+
        (S.err?'<p class="fam-err" role="alert">'+esc(S.err)+'</p>':'')+
        '<div class="fam-row"><button class="btn btn-green" type="submit">'+esc(t('qNext'))+'</button><button class="btn btn-line" type="button" data-fql="1">'+esc(t('qLater'))+'</button></div></form></div>';
      pg.innerHTML=h; bindQ(); return; }
    if(!S.list.length&&!S.dberr&&S.loaded&&!S.auto){ S.auto=1; S.form=true; } /* has a page, no family yet → straight to adding (Armen 2026-12-12) */
    if(S.form){ var R=rels();
      h+=steps(0)+'<form class="fam-card fam-f" id="famF" novalidate><h2>'+esc(t('add').replace('+ ',''))+'</h2>'+
        '<label>'+esc(t('rel'))+'<select id="famRel">'+R.map(function(x,i){ return '<option value="'+i+'"'+(S.rel===i?' selected':'')+'>'+esc(x)+'</option>'; }).join('')+'</select></label>'+
        '<label class="chk"><input type="checkbox" id="famKid"> <span>'+esc(t('child'))+'</span></label><p class="fam-note" id="famKidN" hidden>'+esc(t('childNote'))+'</p>'+
        '<label>'+esc(t('name'))+'<input type="text" id="famName" autocomplete="off"></label>'+
        '<label id="famPhL">'+esc(t('phone'))+'<input type="tel" id="famPh" inputmode="tel" autocomplete="off"></label>'+
        '<label>'+esc(t('addr'))+'<input type="text" id="famAddr" autocomplete="off"></label>'+
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label>'+esc(t('city'))+'<input type="text" id="famCity" autocomplete="off"></label><label>'+esc(t('zip'))+'<input type="text" id="famZip" inputmode="numeric" autocomplete="off"></label></div>'+
        '<label>'+esc(t('foods'))+'<textarea id="famFoods" rows="2"></textarea></label>'+
        '<label class="chk" id="famSmsL"><input type="checkbox" id="famSms" aria-describedby="famSmsW"> <span>'+esc(t('sms'))+'</span></label><p class="fam-note" id="famSmsW">'+esc(t('smsWhy'))+'</p>'+
        '<label class="chk"><input type="checkbox" id="famOk"> <span>'+esc(t('consent'))+'</span></label>'+
        (S.err?'<p class="fam-err" role="alert">'+esc(S.err)+'</p>':'')+
        '<div class="fam-row"><button class="btn btn-green" type="submit">'+esc(t('save'))+'</button><button class="btn btn-line" type="button" data-fc="1">'+esc(t('cancel'))+'</button></div></form>';
    } else {
      h+='<div class="fam-row"><button type="button" class="btn btn-green" data-fa="1">'+esc(t('add'))+'</button></div>';
      if(S.dberr) h+='<p class="fam-err" role="alert">'+esc(t('err'))+'</p>';
      if(!S.list.length) h+='<div class="fam-card"><p class="fam-note">'+esc(t('none'))+'</p></div>';
      S.list.forEach(function(r){ var kid=r.kind==='child', stt=kid?t('st_child'):r.member?t('st_acc'):r.invite_code?t('st_inv'):t('st_you');
        h+='<div class="fam-card" data-rid="'+esc(r.id)+'"><h2>'+esc(r.name)+'</h2><div class="fam-row"><span class="fam-tag">'+esc(r.rel||'')+'</span><span class="fam-tag'+(kid?' k':'')+'">'+esc(stt)+'</span></div>'+
          '<p class="fam-note">'+esc([(r.address||{}).street,(r.address||{}).city,(r.address||{}).zip].filter(Boolean).join(', '))+'</p>'+(kid||!r.phone?'':'<p class="fam-note" role="status">'+(r.sms_ok?esc(t('smsOk')):r.sms_ask_at?esc(t('smsWait'))+' <button type="button" class="lnk" data-fask="'+esc(r.id)+'">'+esc(t('smsAsk'))+'</button>':'<button type="button" class="lnk" data-fask="'+esc(r.id)+'">'+esc(t('smsAsk'))+'</button>')+(S.askMsg&&S.askMsg.id===r.id?' <span>'+esc(S.askMsg.t)+'</span>':'')+'</p>')+
          '<div class="fam-row"><a class="btn btn-green" href="#order" data-ford="'+esc(r.id)+'">'+esc(t('order'))+'</a>'+(kid?'':(!r.member?'<button type="button" class="btn btn-line" data-finv="'+esc(r.id)+'">'+esc(t('invite'))+'</button>':''))+'<button type="button" class="btn btn-line" data-frm="'+esc(r.id)+'">'+esc(t('remove'))+'</button></div>'+
          (S.inv&&S.inv.id===r.id?'<div class="fam-card" style="background:#F6FBFA"><p class="fam-note">'+esc(t('invLead'))+'</p><div class="fam-link" id="famLink">'+esc(S.inv.url)+'</div><div class="fam-row"><button type="button" class="btn btn-green" data-fcopy="1">'+esc(t('copy'))+'</button>'+(r.phone?'<a class="btn btn-line" href="sms:'+esc(String(r.phone).replace(/[^\d+]/g,''))+'?&body='+encodeURIComponent(S.inv.url)+'">'+esc(t('sendSms'))+'</a>':'')+'</div></div>':'')+
          '</div>'; });
    }
    h+='</div>'; pg.innerHTML=h; bind();
  }
  function bind(){
    var f=pg.querySelector('#famF');
    if(f){ var kid=f.querySelector('#famKid'), rel=f.querySelector('#famRel');
      var sync=function(){ var k=kid.checked; f.querySelector('#famKidN').hidden=!k; f.querySelector('#famSmsL').hidden=k; f.querySelector('#famSmsW').hidden=k; if(k) f.querySelector('#famSms').checked=false; };
      rel.onchange=function(){ if(rel.value==='2'||rel.value==='3'){} sync(); }; kid.onchange=sync; sync();
      f.onsubmit=function(e){ e.preventDefault(); var v=function(id){ return String((f.querySelector('#'+id)||{}).value||'').trim(); };
        var zip=v('famZip').replace(/\D/g,'').slice(0,5), zs=(API()&&API().zips&&API().zips())||[];
        if(!v('famName')||!v('famAddr')||zip.length!==5||!f.querySelector('#famOk').checked){ S.err=t('need'); keep(f); render(); restore(); return; }
        if(zs.length&&zs.indexOf(zip)<0){ S.err=t('zipNo'); keep(f); render(); restore(); return; }
        var k=kid.checked, R=rels(), rl=R[+rel.value]||'', u=me(), ask=!k&&f.querySelector('#famSms').checked&&!!v('famPh');
        var row={payer:u.id,kind:k?'child':((rel.value==='0'||rel.value==='1')?'senior':'adult'),rel:rl,name:v('famName'),phone:k?null:(v('famPh')||null),address:{street:v('famAddr'),city:v('famCity'),zip:zip},data:{foods:v('famFoods')},sms_ok:false,consent_at:new Date().toISOString()};
        sb(function(c){ c.from('apri_recipient').insert(row).select('id').then(function(r){ if(r.error){ S.err=t('err')+' ('+r.error.message+')'; keep(f); render(); restore(); return; } S.form=false; S.err=''; S.q=(r.data&&r.data[0]&&r.data[0].id)||null; if(ask&&S.q) askSms(S.q); load(render); }); }); };
    }
    var KEEP=null; function keep(fm){ KEEP={}; fm.querySelectorAll('input,select,textarea').forEach(function(i){ KEEP[i.id]=i.type==='checkbox'?i.checked:i.value; }); }
    function restore(){ if(!KEEP) return; var fm=pg.querySelector('#famF'); if(!fm) return; Object.keys(KEEP).forEach(function(id){ var i=fm.querySelector('#'+id); if(!i) return; if(i.type==='checkbox') i.checked=KEEP[id]; else i.value=KEEP[id]; }); var k=fm.querySelector('#famKid'); if(k) k.dispatchEvent(new Event('change')); }
    window.__famKeep=keep; window.__famRestore=restore;
    var fx=pg.querySelector('[data-fx]'); if(fx){ fx.onclick=close; setTimeout(function(){ try{ (pg.querySelector('#famName')||fx).focus(); }catch(e){} },0); }
  }
  pg.addEventListener('click',function(e){ var b;
    if((b=e.target.closest('[data-fgo]'))){ goAcct(b.dataset.fgo); return; }
    if((b=e.target.closest('[data-fa]'))){ S.form=true; S.err=''; render(); return; }
    if((b=e.target.closest('[data-fc]'))){ S.form=false; S.err=''; render(); return; }
    if((b=e.target.closest('[data-fask]'))){ b.disabled=true; askSms(b.dataset.fask); return; }
    if((b=e.target.closest('[data-frm]'))){ if(!confirm(t('removeQ'))) return; var id=b.dataset.frm; sb(function(c){ c.from('apri_recipient').delete().eq('id',id).then(function(){ load(render); }); }); return; }
    if((b=e.target.closest('[data-finv]'))){ var id2=b.dataset.finv, r=S.list.filter(function(x){ return x.id===id2; })[0]; if(!r) return; if(r.kind==='child'){ alert(t('noChild')); return; }
      var code=r.invite_code; var done=function(cd){ S.inv={id:id2,url:location.origin+'/#invite='+cd}; render(); };
      if(code) return done(code); var a='abcdefghjkmnpqrstuvwxyz23456789', cd=''; var rnd=new Uint8Array(12); (window.crypto||{}).getRandomValues(rnd); for(var i=0;i<12;i++) cd+=a[rnd[i]%a.length];
      sb(function(c){ c.from('apri_recipient').update({invite_code:cd,invite_at:new Date().toISOString()}).eq('id',id2).then(function(x){ if(x.error){ alert(t('err')); return; } r.invite_code=cd; done(cd); }); }); return; }
    if((b=e.target.closest('[data-fcopy]'))){ var tx=(pg.querySelector('#famLink')||{}).textContent||''; try{ navigator.clipboard.writeText(tx); }catch(x){} b.textContent=t('copied'); return; }
    if((b=e.target.closest('[data-ford]'))){ try{ sessionStorage.setItem('apri-for',b.dataset.ford); }catch(x){} close(); location.hash='order'; return; }
  });
  pg.addEventListener('keydown',function(e){ if(e.key==='Escape'){ close(); return; } if(e.key!=='Tab') return; /* agent 2026-12-18: Tab stays inside the family dialog (WCAG 2.4.3) */ var f=[].filter.call(pg.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'),function(x){ return x.offsetWidth||x.offsetHeight||x.getClientRects().length; }); if(!f.length) return; var a=f[0], z=f[f.length-1]; if(e.shiftKey&&(document.activeElement===a||!pg.contains(document.activeElement))){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } });
  /* entry: a story-style «Family» row at the top of my Apricota, like Instagram (Armen 2026-12-12): «Me» + each person + «Add».
     Makes clear whose details are being filled in. Replaces the old «Family» button. */
  var rowSt=document.createElement('style'); rowSt.textContent='.fam-strip{display:flex;flex-direction:column;gap:6px;margin:2px 0 12px}.fam-strip h2{margin:0;font:800 13px var(--body,inherit);color:#4F5D59;text-transform:uppercase;letter-spacing:.06em}.fam-rs{display:flex;gap:14px;overflow-x:auto;padding:4px 2px 6px;scrollbar-width:none}.fam-rs::-webkit-scrollbar{display:none}.fam-st{flex:0 0 auto;width:72px;border:0;background:none;padding:0;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:5px;font:inherit;color:var(--ink)}.fam-av{width:64px;height:64px;border-radius:50%;padding:3px;background:conic-gradient(from 200deg,#FF8466,#F6B34A,#1F8075,#FF8466)}.fam-av i{display:flex;width:100%;height:100%;border-radius:50%;border:3px solid #fff;background:#FFE9DD;align-items:center;justify-content:center;font:900 22px var(--display,inherit);font-style:normal;color:#17675E}.fam-st.k .fam-av i{background:#E6F4F1}.fam-st.add .fam-av{background:none;border:2px dashed #1F8075;padding:0}.fam-st.add .fam-av i{border:0;background:#fff;font-size:28px;color:#1F8075}.fam-n{font-size:12px;font-weight:800;line-height:1.15;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fam-r{font-size:11px;color:#4F5D59;margin-top:-3px;max-width:72px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fam-st:focus-visible{outline:3px solid #1F8075;outline-offset:3px;border-radius:14px}.a-who{display:inline-flex;align-items:center;gap:4px;border:0;background:none;padding:4px 6px 4px 0;margin:0;font:inherit;color:inherit;cursor:pointer;border-radius:10px;min-height:36px}.a-who svg{color:#1F8075;flex:0 0 auto}.a-who:focus-visible{outline:3px solid #1F8075;outline-offset:2px}html.fam-member .a-who svg{display:none}dialog.fam-sw{border:0;padding:0;border-radius:24px;width:min(94vw,420px);box-shadow:0 30px 80px -20px rgba(0,0,0,.55);background:#FFFCF8}dialog.fam-sw::backdrop{background:rgba(20,30,28,.5)}.fam-sw-h{display:flex;justify-content:space-between;align-items:center;padding:16px 16px 4px 20px}.fam-sw-h h2{margin:0;font-size:20px}.fam-sw-l{display:flex;flex-direction:column;padding:6px 10px 14px}.fam-sw-i{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;border-radius:16px;padding:8px 10px;cursor:pointer;font:inherit;color:var(--ink);text-align:left;min-height:64px}.fam-sw-i:hover{background:#F3EDE5}.fam-sw-i:focus-visible{outline:3px solid #1F8075;outline-offset:-3px}.fam-sw-i .fam-av{width:52px;height:52px;flex:0 0 52px}.fam-sw-t{flex:1;min-width:0;display:flex;flex-direction:column}.fam-sw-t b{font-size:16px}.fam-sw-t small{font-size:12.5px;color:#4F5D59}.fam-ck{color:#1F8075;font-size:20px;font-weight:900}.fam-sw-i.k .fam-av i{background:#E6F4F1}.fam-sw-i.add .fam-av{background:none;border:2px dashed #1F8075;padding:0}.fam-sw-i.add .fam-av i{border:0;background:#fff;font-size:26px;color:#1F8075}html.fam-member .fam-strip{display:none!important}.fam-steps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.fam-steps li{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:12px;font-weight:800;color:#4F5D59;text-align:center}.fam-steps b{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#EDE6DC;color:#4F5D59;font-size:14px}.fam-steps li.on b{background:#1F8075;color:#fff}.fam-steps li.on{color:#17675E}.fam-steps li.done b{background:#CFEFEA;color:#17675E}.fam-fs{border:0;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px 14px}.fam-fs legend{font-weight:800;margin-bottom:6px;padding:0}.fam-f .fam-fs label.chk{display:inline-flex!important;flex-direction:row!important;align-items:center;gap:8px;margin:0;padding:8px 14px;border:1.5px solid #E4DDD3;border-radius:999px;background:#fff;font-weight:700;cursor:pointer;min-height:44px;height:auto;line-height:1.2}.fam-f .fam-fs label.chk input{min-height:0!important;padding:0!important;width:20px;height:20px;margin:0;flex:0 0 auto;accent-color:#1F8075}.fam-f .fam-fs label.chk:has(input:checked){border-color:#1F8075;background:#EEF7F4}.fam-hl{box-shadow:0 0 0 3px #1F8075!important}';
  document.head.appendChild(rowSt);
  var rowSig='', rowFor='';
  function ini(n){ n=String(n||'').trim(); return n?n.charAt(0).toUpperCase():'?'; }
  function myName(){ var q={}; try{ q=JSON.parse(localStorage.getItem('myapri-quiz')||'{}')||{}; }catch(e){} if(q.first) return q.first; var a={}; try{ a=JSON.parse(localStorage.getItem('myapri-acct')||'{}')||{}; }catch(e){} return (a.name||'').split(/\s+/)[0]||''; }
  /* profile switcher next to the name, like Instagram (Armen 2026-12-12): name ▾ → me, family members, + Add */
  var sw=document.createElement('dialog'); sw.className='fam-sw'; sw.setAttribute('aria-labelledby','famSwH'); document.body.appendChild(sw);
  function drawRow(){ var u=me(); if(u&&rowFor!==u.id){ rowFor=u.id; load(function(){}); } }
  /* Armen 2026-12-21: the people named in my group order who are not in my family list yet → «Register a family member» rows */
  function pendDraw(){ var u=me(), host=document.getElementById('aFamBtn'); if(!host) return; var box=document.getElementById('famPend');
    if(!box){ box=document.createElement('div'); box.id='famPend'; box.className='fam-pend'; host.parentNode.insertBefore(box,host.nextSibling); }
    var O=[]; try{ O=JSON.parse(localStorage.getItem('myapri-orders')||'[]')||[]; }catch(x){} var d=function(v){ return String(v||'').replace(/\D/g,'').slice(-10); };
    var have={}; (S.list||[]).forEach(function(r){ if(r.phone) have[d(r.phone)]=1; have['n:'+String(r.name||'').toLowerCase().trim()]=1; });
    var P=[], seen={}; O.forEach(function(o){ if(o.demo||!Array.isArray(o.with)) return; o.with.forEach(function(w){ var nm=((w.first||'')+' '+(w.last||'')).trim(), k=d(w.phone)||nm.toLowerCase(); if(!k||seen[k]||have[d(w.phone)]||have['n:'+nm.toLowerCase()]) return; seen[k]=1; P.push({w:w,nm:nm,no:o.no}); }); });
    if(!u||!P.length){ box.innerHTML=''; box.hidden=true; return; } box.hidden=false;
    box.innerHTML=P.map(function(p,i){ return '<button type="button" class="a-btn" data-fpend="'+i+'">👥 '+esc(t0('Register a family member'))+' · <b>'+esc(p.nm)+'</b> <small style="font-weight:600;opacity:.8">('+esc(t0('paid in your order'))+' '+esc(p.no||'')+')</small></button>'; }).join('');
    box.onclick=function(e){ var b=e.target.closest('[data-fpend]'); if(!b) return; var p=P[+b.dataset.fpend], R=['Mother','Father','Son','Daughter','Spouse','Other'], ri=Math.max(0,R.indexOf(p.w.rel));
      try{ sessionStorage.setItem('apri-fam-pre',JSON.stringify({name:p.nm,ph:p.w.phone||''})); sessionStorage.setItem('apri-fam-rel',String(ri<0?4:ri)); }catch(x){} location.hash='family'; }; }
  function t0(k){ return typeof window.T0==='function'?window.T0(k):(window.apriT0?window.apriT0(k):k); }
  setInterval(function(){ try{ if(document.getElementById('aFamBtn')&&!document.getElementById('aFamBtn').closest('[hidden]')) pendDraw(); }catch(x){} },3000);
  function openSw(){ var nm=myName()||((document.getElementById('aName')||{}).textContent||''), u=me();
    sw.innerHTML='<div class="fam-sw-h"><h2 id="famSwH">'+esc(t('fam'))+'</h2><button type="button" class="fam-x" data-swx="1" aria-label="'+esc(t('close'))+'">×</button></div><div class="fam-sw-l">'+
      '<button type="button" class="fam-sw-i on" data-fme="1" aria-current="true"><span class="fam-av"><i>'+esc(ini(nm||'A'))+'</i></span><span class="fam-sw-t"><b>'+esc(nm)+'</b><small>'+esc(t('meS'))+'</small></span><span class="fam-ck" aria-hidden="true">✓</span></button>'+
      (u?S.list:[]).map(function(r){ return '<button type="button" class="fam-sw-i'+(r.kind==='child'?' k':'')+'" data-fpe="'+esc(r.id)+'"><span class="fam-av"><i>'+esc(ini(r.name))+'</i></span><span class="fam-sw-t"><b>'+esc(r.name)+'</b><small>'+esc(r.rel||'')+'</small></span></button>'; }).join('')+
      '<button type="button" class="fam-sw-i add" data-fadd="1"><span class="fam-av"><i aria-hidden="true">+</i></span><span class="fam-sw-t"><b>'+esc(t('addF'))+'</b><small>'+esc(t('addSub'))+'</small></span></button></div><button type="button" class="lnk fam-sw-ed" data-fedit="1" style="display:block;margin:10px auto 2px;min-height:44px;font-weight:800">'+esc(t('myDet'))+'</button>';
    if(sw.showModal) sw.showModal(); else sw.setAttribute('open',''); try{ window.avPaint&&window.avPaint(); }catch(x){} var f=sw.querySelector('.fam-sw-i'); if(f) f.focus(); }
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('#aWho')){ e.preventDefault(); var u=me(); if(u) load(function(){ if(sw.open) openSw(); }); openSw(); } });
  sw.addEventListener('click',function(e){ if(e.target===sw||e.target.closest('[data-swx]')){ sw.close(); return; } var b=e.target.closest('[data-fme],[data-fpe],[data-fadd],[data-fedit]'); if(!b) return; sw.close();
    if(b.dataset.fedit){ var mb=document.getElementById('aMeBtn'); if(mb) mb.click(); return; }
    if(b.dataset.fme){ /* «Me» = back to my own page; it no longer opens «My details» by itself (Armen 2026-12-13) */ if(location.hash!=='#my-apri') location.hash='#my-apri'; window.scrollTo({top:0,behavior:'smooth'}); return; }
    if(b.dataset.fadd){ S.form=true; S.err=''; location.hash='family'; return; }
    S.focusId=b.dataset.fpe; location.hash='family'; setTimeout(function(){ var c=pg.querySelector('[data-frm="'+S.focusId+'"]'); var card=c&&(c.closest('.fam-card')||c); if(card){ card.scrollIntoView({block:'center'}); card.setAttribute('tabindex','-1'); card.focus(); card.classList.add('fam-hl'); } },700); });
  setInterval(drawRow,2000);
  /* invitation: #invite=CODE → sign in / sign up, then link the account */
  function acceptPending(){ var code=''; try{ code=localStorage.getItem('apri-invite')||''; }catch(e){} if(!code||!me()) return;
    sb(function(c){ c.rpc('apri_recipient_accept',{p_code:code}).then(function(r){ try{ localStorage.removeItem('apri-invite'); }catch(e){} var m=document.createElement('div'); m.className='fam-pg'; m.setAttribute('role','alertdialog'); m.setAttribute('aria-modal','true');
      m.innerHTML='<div class="fam-w"><div class="fam-card"><h2>'+esc(r.error?t('invBad'):t('invOk'))+'</h2><button type="button" class="btn btn-green">'+esc(t('close'))+'</button></div></div>'; document.body.appendChild(m); var bb=m.querySelector('button'); bb.onclick=function(){ m.remove(); location.hash='my-apri'; }; bb.focus(); if(!r.error) document.documentElement.classList.add('fam-member'); }); }); }
  setInterval(acceptPending,1500);
  function route(){ var h=location.hash||'';
    if(h.indexOf('#invite=')===0){ var code=h.slice(8).replace(/[^a-z0-9]/gi,''); try{ localStorage.setItem('apri-invite',code); }catch(e){} history.replaceState(null,'','#my-apri');
      if(!me()){ var m=document.createElement('div'); m.className='fam-pg'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-labelledby','invH');
        m.innerHTML='<div class="fam-w"><div class="fam-card"><h1 id="invH" style="margin:0;font-size:24px">'+esc(t('invT'))+'</h1><p class="fam-note">'+esc(t('invB'))+'</p><button type="button" class="btn btn-green">'+esc(t('invGo'))+'</button></div></div>'; document.body.appendChild(m); var bb=m.querySelector('button'); bb.onclick=function(){ m.remove(); var j=document.querySelector('[data-mbjoin]'); if(j) j.click(); }; bb.focus(); }
      return; }
    if(h==='#family'){ var fr=null; try{ fr=sessionStorage.getItem('apri-fam-rel'); sessionStorage.removeItem('apri-fam-rel'); }catch(e){} if(fr!=null&&fr!==''){ S.form=true; S.err=''; S.rel=+fr; S.q=null; } open(); var pre=null; try{ pre=JSON.parse(sessionStorage.getItem('apri-fam-pre')||'null'); sessionStorage.removeItem('apri-fam-pre'); }catch(e){} if(pre){ var tries=0, fill=function(){ var n=document.getElementById('famName'), p=document.getElementById('famPh'); if(n){ if(!n.value) n.value=pre.name||''; if(p&&!p.value) p.value=pre.ph||''; } else if(tries++<20) setTimeout(fill,150); }; fill(); } } else if(!pg.hidden){ pg.hidden=true; document.body.style.overflow=''; }
  }
  window.addEventListener('hashchange',route); setTimeout(route,400);
  /* a recipient with their own account never sees payments */
  function memberCheck(){ var u=me(); if(!u||memberCheck.done===u.id) return; memberCheck.done=u.id; sb(function(c){ c.from('apri_recipient').select('id').eq('member',u.id).limit(1).then(function(r){ if(r.data&&r.data.length) document.documentElement.classList.add('fam-member'); }); }); }
  setInterval(memberCheck,2000);
  var st2=document.createElement('style'); st2.textContent='html.fam-member [data-tab="orders"],html.fam-member #aFamBtn,html.fam-member a[href="#order"],html.fam-member .cta a[href="#order"]{display:none!important}'; document.head.appendChild(st2);
  /* order page: who is this order for */
  function orderWho(){ if((location.hash||'')!=='#order'||!me()) return; var box=document.getElementById('oForm'); if(!box||document.getElementById('famWho')) return;
    load(function(){ if(!S.list.length||document.getElementById('famWho')) return; var pre=''; try{ pre=sessionStorage.getItem('apri-for')||''; }catch(e){}
      var d=document.createElement('div'); d.className='fam-who'; d.innerHTML='<label for="famWho" style="font-weight:800">'+esc(t('forWho'))+'</label><select id="famWho"><option value="">'+esc(t('me'))+'</option>'+S.list.map(function(r){ return '<option value="'+esc(r.id)+'"'+(r.id===pre?' selected':'')+'>'+esc(r.name)+' · '+esc(r.rel||'')+'</option>'; }).join('')+'</select>';
      box.insertBefore(d,box.querySelector('.form2')); var sel=d.querySelector('select');
      var fillA=function(){ var r=S.list.filter(function(x){ return x.id===sel.value; })[0]; window.APRI_FOR=r?{id:r.id,name:r.name,rel:r.rel,kind:r.kind}:null; if(!r) return; var a=r.address||{}, set=function(id,v){ var i=document.getElementById(id); if(i&&v!=null){ i.value=v; i.dispatchEvent(new Event('input',{bubbles:true})); } }; set('oAddr',a.street); set('oCity',a.city); set('oZip',a.zip); if(r.phone) set('oPhone',r.phone); };
      sel.onchange=fillA; if(pre) fillA(); }); }
  setInterval(orderWho,1000);
})();
