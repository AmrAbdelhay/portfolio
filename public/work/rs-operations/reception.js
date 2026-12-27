'use strict';
const receptionKey='rs-reception-v3';
let reception=null,receptionReady=false,rosterFilter='all',rosterExpanded=false,searchTimer;
const sessionSignature=s=>[s.id,s.date,s.start,s.end,s.place].join('|');
const currentLecture=()=>reception&&findSession(reception.sessionId);

function receptionSessions(){return cohorts.flatMap(c=>c.sessions).sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start));}
function setStep(step){['one','two','three'].forEach((name,i)=>{const el=$('step-'+name);el.classList.toggle('current',i+1===step);el.classList.toggle('complete',i+1<step);el.setAttribute('aria-current',i+1===step?'step':'false');});}
function setupOptions(preferredBatch){
 const today=S.cairoNow().date,todayBatches=cohorts.filter(c=>c.sessions.some(s=>s.date===today));
 $('reception-batch').innerHTML='<option value="">اختار الورشة والدفعة</option>'+cohorts.map(c=>`<option value="${esc(c.id)}">${esc(typeOf(c).name)} — ${esc(c.name)}${todayBatches.some(t=>t.id===c.id)?' · عندها محاضرة اليوم':''}</option>`).join('');
 if(preferredBatch&&cohorts.some(c=>c.id===preferredBatch))$('reception-batch').value=preferredBatch;
 else if(todayBatches.length===1)$('reception-batch').value=todayBatches[0].id;
 $('reception-batch').disabled=!storageOK;
 $('setup-guidance').textContent=todayBatches.length?'اختار محاضرة اليوم، واكتب اسمك مرة واحدة. بعدها سجّل العملاء تباعًا.':'مفيش محاضرات النهارده. تقدر تراجع الجداول أو تختار موعدًا آخر لتجربة الاستقبال.';
 const next=receptionSessions().find(s=>s.date>=today),c=next&&cohorts.find(c=>c.id===next.batch);
 $('next-session-hint').innerHTML=next&&next.date!==today?`<div class="next-session"><span>أقرب محاضرة</span><b>${esc(typeOf(c).name)}</b><small>${date(next.date)} · ${clock(next.start)}</small><button type="button" id="preview-next" class="text-button">تجربة استقبال المحاضرة دي ←</button></div>`:'';
 if($('preview-next'))$('preview-next').onclick=()=>{pickLecture(next.id,true);$('reception-operator').focus();};
 fillReceptionSessions();
}
function fillReceptionSessions(preferred){
 const c=cohorts.find(c=>c.id===$('reception-batch').value),manual=$('reception-manual').checked,today=S.cairoNow().date;
 const list=c?c.sessions.filter(s=>manual||s.date===today):[];
 $('reception-session').innerHTML='<option value="">'+(!c?'اختار الورشة أولًا':!list.length?'مفيش محاضرة للدفعة دي النهارده':'اختار المحاضرة')+'</option>'+list.map(s=>`<option value="${esc(s.id)}">المحاضرة ${s.number} من ${c.sessions.length} — ${date(s.date)} · ${clock(s.start)} إلى ${clock(s.end)}</option>`).join('');
 if(preferred&&list.some(s=>s.id===preferred))$('reception-session').value=preferred;
 else if(!manual&&list.length===1)$('reception-session').value=list[0].id;
 $('reception-session').disabled=!list.length||!storageOK;
 $('reception-manual-note').hidden=!manual;
 $('reception-error').textContent='';updateStartButton();
}
function pickLecture(id,manual=false){const s=findSession(id);if(!s)return;$('reception-manual').checked=manual;$('reception-batch').value=s.batch;fillReceptionSessions(s.id);}
function updateStartButton(){const ready=!!$('reception-session').value&&!!$('reception-operator').value.trim()&&storageOK;$('start-reception').disabled=!ready;$('start-reception').textContent=$('reception-manual').checked?'ابدأ الاستقبال بالموعد المختار ←':'ابدأ استقبال العملاء ←';}
$('reception-batch').onchange=()=>fillReceptionSessions();$('reception-manual').onchange=()=>fillReceptionSessions();$('reception-session').onchange=updateStartButton;$('reception-operator').oninput=updateStartButton;
$('reception-form').onsubmit=e=>{e.preventDefault();const s=findSession($('reception-session').value),operator=$('reception-operator').value.trim(),manual=$('reception-manual').checked;
 if(!s||!operator){$('reception-error').textContent='اختار المحاضرة واكتب اسم الموظف أولًا.';return;}
 if(!manual&&s.date!==S.cairoNow().date){fillReceptionSessions();$('reception-error').textContent='المحاضرة دي مش النهارده. راجع الاختيار.';return;}
 try{const next={sessionId:s.id,operator,manual,autoCheckInPaid:$('auto-check-in-paid').checked,openedDate:S.cairoNow().date,signature:sessionSignature(s)};demoStorage.setItem(receptionKey,JSON.stringify(next));reception=next;resetClient(false);renderReception();$('search').focus();}catch{$('reception-error').textContent='تعذر بدء الاستقبال؛ تخزين المتصفح غير متاح.';}
};
function receptionValid(){const s=currentLecture();return !!s&&storageOK&&sessionSignature(s)===reception.signature&&(reception.manual||s.date===S.cairoNow().date);}
function invalidateReception(message){const previous=reception;reception=null;stopScan();resetClient(false);$('reception-setup').hidden=false;$('reception-active').hidden=true;setStep(1);setupOptions(previous&&findSession(previous.sessionId)?.batch);if(previous){$('reception-operator').value=previous.operator;$('reception-manual').checked=previous.manual;fillReceptionSessions(previous.sessionId);}if(message)$('reception-error').textContent=message;updateStartButton();}
$('change-reception').onclick=()=>invalidateReception();
function renderReception(){
 if(!receptionValid()){if(reception)invalidateReception('الموعد اتغير أو اليوم انتهى. اختار المحاضرة من جديد قبل التسجيل.');return;}
 const s=currentLecture(),c=cohorts.find(c=>c.id===s.batch),summary=S.attendanceSummary(allBookings(),allRecords(),s);
 $('reception-setup').hidden=true;$('reception-active').hidden=false;
 $('active-lecture-name').textContent=`${typeOf(c).name} · المحاضرة ${s.number} من ${c.sessions.length}`;
 $('active-lecture-details').textContent=`${c.name} · ${date(s.date)} · ${clock(s.start)} — ${clock(s.end)} · ${s.place}`;
 $('active-operator').textContent=`موظف الاستقبال: ${reception.operator}${reception.autoCheckInPaid?' · التسجيل التلقائي مفعّل لو المتبقي صفر':''}`;
 $('active-auto-check-in-paid').checked=!!reception.autoCheckInPaid;
 $('reception-mode').textContent=reception.manual?'موعد مختار يدويًا':'محاضرة اليوم';$('reception-mode').classList.toggle('manual-mode',reception.manual);
 $('session-attendance-count').textContent=`${summary.present} / ${summary.total}`;$('session-progress').max=summary.total||1;$('session-progress').value=summary.present;
 $('roster-summary').textContent=`${summary.waiting} لم يسجلوا · ${summary.present} حضروا`;
 renderRoster(summary);setStep(current?3:2);
}
function renderRoster(summary=S.attendanceSummary(allBookings(),allRecords(),currentLecture())){
 const present=new Set(summary.presentIds),clients=summary.clientIds.map(id=>data.clients.find(c=>c[0]===id)).filter(Boolean).filter(c=>rosterFilter==='all'||(rosterFilter==='present'?present.has(c[0]):!present.has(c[0])));
 $('session-roster').innerHTML=clients.slice(0,rosterExpanded?undefined:5).map(c=>`<button class="roster-row" data-roster-client="${c[0]}"><span class="roster-avatar">${esc(c[1][0])}</span><span><b>${esc(c[1])}</b><small>${esc(RSCloud.clientCodes?.[c[0]]||c[0])}</small></span><span class="state ${present.has(c[0])?'success':'upcoming'}">${present.has(c[0])?'حاضر':'لم يسجل بعد'}</span><span class="roster-arrow">←</span></button>`).join('')||`<p class="empty-list">${!summary.total?'مفيش حجوزات في الدفعة دي. أضف حجزًا من شاشة الورش علشان تبدأ.':rosterFilter==='present'?'لسه مفيش حضور مسجل.':rosterFilter==='waiting'?'كل الحاجزين سجلوا حضورهم.':'لا يوجد عملاء.'}</p>`;
 document.querySelectorAll('[data-roster-client]').forEach(b=>b.onclick=()=>openClient(b.dataset.rosterClient));
 $('roster-expand').hidden=clients.length<=5;$('roster-expand').textContent=rosterExpanded?'عرض أقل':`عرض القائمة بالكامل (${clients.length})`;
 $('try-demo').disabled=!summary.total;
 document.querySelectorAll('[data-roster-filter]').forEach(b=>{const selected=b.dataset.rosterFilter===rosterFilter;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected));});
}
document.querySelectorAll('[data-roster-filter]').forEach(b=>b.onclick=()=>{rosterFilter=b.dataset.rosterFilter;rosterExpanded=false;renderRoster();});$('roster-expand').onclick=()=>{rosterExpanded=!rosterExpanded;renderRoster();};
function resetClient(focus=true){clearTimeout(searchTimer);current=null;document.body.dataset.customer='empty';$('customer').hidden=true;$('customer').replaceChildren();$('empty').hidden=false;$('search').value='';$('results').replaceChildren();$('scan-art').hidden=scanState==='running';setStep(reception?2:1);if(focus){$('search').focus();if(matchMedia('(max-width:930px)').matches)$('scan-panel').scrollIntoView({block:'start',behavior:'smooth'});}}
function search(query,confirmLookup=false){
 if(!receptionValid()){invalidateReception('اختار المحاضرة واسم الموظف علشان نبدأ.');return;}
 const q=query.trim();if(!q){toast('اكتب اسم العميل أو رقمه');return;}
 const found=S.findClients(data.clients,q);
 if(found.length===1){$('results').replaceChildren();openClient(found[0][0],confirmLookup);return;}
 current=null;$('customer').hidden=true;$('empty').hidden=false;document.body.dataset.customer='empty';setStep(2);
 $('results').innerHTML=found.length?`<p class="search-feedback">في ${found.length} نتائج. اختار العميل:</p>`+found.map(c=>`<button type="button" class="result" data-search-client="${c[0]}"><b>${esc(c[1])}</b><span>كود ${esc(RSCloud.clientCodes?.[c[0]]||c[0])} · ${esc(c[2])}</span></button>`).join(''):'<div class="search-error" role="status"><b>العميل مش موجود في البيانات المسجلة</b><p>راجع الاسم أو كود العميل أو رقم الموبايل المسجل.</p></div>';
 document.querySelectorAll('[data-search-client]').forEach(b=>b.onclick=()=>{$('results').replaceChildren();openClient(b.dataset.searchClient,true);});
}
$('search-form').onsubmit=e=>{e.preventDefault();clearTimeout(searchTimer);search($('search').value,true);};
$('search').oninput=()=>{clearTimeout(searchTimer);if(current){current=null;$('customer').hidden=true;$('empty').hidden=false;document.body.dataset.customer='empty';setStep(2);}if(!reception?.autoCheckInPaid&&$('search').value.trim().length>=2)searchTimer=setTimeout(()=>search($('search').value),200);else $('results').replaceChildren();};
$('try-demo').onclick=()=>{const s=currentLecture();if(!s)return;const candidates=allBookings().filter(b=>b[3]===s.batch&&b[9]==='مؤكد');const next=candidates.find(b=>b[5]>b[6]&&!allRecords().some(r=>r.booking===b[0]&&r.session===s.id))||candidates.find(b=>!allRecords().some(r=>r.booking===b[0]&&r.session===s.id))||candidates[0];if(next)openClient(next[1]);};
function openClient(id,confirmLookup=false){
 if(!receptionValid()){invalidateReception('اختار المحاضرة أولًا.');return;}
 current=data.clients.find(c=>c[0]===id);if(!current)return;clearTimeout(searchTimer);$('search').value=current[0];$('results').replaceChildren();$('empty').hidden=true;$('customer').hidden=false;document.body.dataset.customer='shown';$('scan-art').hidden=true;
 renderClient();setStep(3);$('customer-title').focus({preventScroll:true});if(matchMedia('(max-width:930px)').matches)$('customer-panel').scrollIntoView({block:'start',behavior:'smooth'});
 if(confirmLookup&&reception.autoCheckInPaid&&autoCheckInEligible())void checkIn(true);
}
function clientDecision(){return S.attendanceDecision({bookings:allBookings(),records:allRecords(),clientId:current?.[0],session:currentLecture(),manual:reception?.manual});}
function autoCheckInEligible(decision=clientDecision()){
 const b=decision.booking;
 return decision.kind==='eligible'&&Number.isFinite(b[5])&&Number.isFinite(b[6])&&b[7]===0&&Math.round(b[5]*100)===Math.round(b[6]*100);
}
function openEnrollment(){const id=current?.[0],s=currentLecture();switchTab('workshops');$('enrollment-panel').open=true;if(id)$('enroll-client').value=id;if(s)$('enroll-batch').value=s.batch;$('enrollment-panel').scrollIntoView({block:'center',behavior:'smooth'});}
function renderClient(saved=false){
 if(!current||!receptionValid())return;
 const s=currentLecture(),c=cohorts.find(c=>c.id===s.batch),decision=clientDecision(),b=decision.booking,identity=`<div class="identity"><div class="avatar">${esc(current[1][0])}</div><div><h3>${esc(current[1])}</h3><small>${current[0]}</small></div></div>`;
 if(decision.kind==='wrongWorkshop'||decision.kind==='ambiguous'){
  const actual=allBookings().filter(b=>b[1]===current[0]&&b[9]==='مؤكد');
  $('customer').innerHTML=identity+`<div class="decision-card attention"><span class="decision-symbol">!</span><h3>${decision.kind==='ambiguous'?'في أكثر من حجز لنفس الدفعة':'العميل مش حاجز في الدفعة دي'}</h3><p>${decision.kind==='ambiguous'?'راجع الحجوزات قبل تسجيل الحضور.':'المحاضرة المفتوحة: '+esc(typeOf(c).name)+' — '+esc(c.name)}</p></div><div class="client-other-bookings"><b>حجوزات العميل</b>${actual.length?actual.map(x=>`<p>${esc(x[4])} · ${esc(cohorts.find(c=>c.id===x[3])?.name)}</p>`).join(''):'<p>مفيش حجوزات مؤكدة للعميل.</p>'}</div><button class="secondary wide" id="enroll-current">فتح إضافة حجز</button><button class="text-button wide" id="next-client">العميل التالي ←</button>`;
  $('enroll-current').onclick=openEnrollment;$('next-client').onclick=()=>resetClient();return;
 }
 if(!b){$('customer').innerHTML=identity+'<p class="error-text">راجع المحاضرة المختارة قبل التسجيل.</p>';return;}
 const existing=decision.existing,balance=b[5]==null||b[6]==null?null:b[5]-b[6],attended=new Set(allRecords().filter(r=>r.booking===b[0]||r.clientId===current[0]).map(r=>r.session)),count=c.sessions.filter(s=>attended.has(s.id)).length;
 const payment=balance===null?`<span class="payment-due">${esc(b[8])} · المبلغ غير متاح</span>`:balance>0?`<span class="payment-due">متبقي ${money(balance)}</span>`:'<span class="state success">مدفوع بالكامل</span>';
 const result=decision.kind==='already'?`<div class="decision-card ${saved?'saved':'already'}" role="status"><span class="decision-symbol">✓</span><h3>${saved?'تم تسجيل الحضور بنجاح':'العميل مسجل بالفعل'}</h3><p>المحاضرة ${s.number} من ${c.sessions.length} · ${date(s.date)}</p><small>${existing?new Date(existing.at).toLocaleTimeString('ar-EG',{timeZone:'Africa/Cairo',hour:'2-digit',minute:'2-digit'})+' · '+esc(existing.operator):''}</small></div><button class="primary wide" id="next-client">العميل التالي ←</button><button class="secondary wide" id="scan-next">مسح كود العميل التالي</button>`:`<div class="decision-card ready"><span class="decision-symbol">✓</span><div><h3>الحجز مطابق للمحاضرة</h3><p>${esc(typeOf(c).name)} · المحاضرة ${s.number} من ${c.sessions.length}</p></div></div><div class="checkin-summary"><span>${date(s.date)}</span><span>${clock(s.start)} — ${clock(s.end)}</span></div>${reception.manual?'<p class="manual-warning">الحضور على موعد مختار يدويًا، وسيظهر كده في السجل.</p>':''}<button class="primary wide confirm-checkin" id="check-in" ${!storageOK?'disabled':''}>تأكيد حضور ${esc(current[1].split(' ')[0])} — المحاضرة ${s.number}</button><p class="action-hint">هيسجل باسم ${esc(reception.operator)}. المتبقي لا يمنع تسجيل الحضور.</p><button class="text-button wide" id="next-client">رجوع بدون تسجيل</button>`;
 $('customer').innerHTML=identity+result+`<div class="payment-line"><span>حالة الدفع</span>${payment}</div><details class="client-details"><summary>المدفوعات وسجل المحاضرات <span>حضر ${count} من ${c.sessions.length}</span></summary><div class="money"><div><small>التكلفة</small><b>${money(b[5])}</b></div><div><small>المدفوع</small><b>${money(b[6])}</b></div><div class="due"><small>المتبقي</small><b>${money(balance)}</b></div></div>${balance>0?'<button id="whatsapp" class="secondary wa">تجهيز تذكير واتساب بالمبلغ المتبقي</button><div id="wa-fields" hidden><label for="wa-phone">رقم واتساب بالكود الدولي</label><input id="wa-phone" class="phone" type="tel" placeholder="+20…"><label for="payment-details">طريقة السداد أو بيانات التحويل</label><input id="payment-details" maxlength="250" placeholder="اكتب طريقة السداد المعتمدة عندكم"><button id="wa-open" class="secondary wa">مراجعة الرسالة في واتساب</button><p>الإرسال يتم بإيدك من داخل واتساب.</p></div>':''}<div class="history-heading"><b>سجل المحاضرات</b><span>حضر ${count} من ${c.sessions.length}</span></div>${c.sessions.map(x=>{const state=!attended.has(x.id)&&b[10]?.lectureImports&&!b[10].lectureImports.some(v=>v.session===x.id)&&x.date<=S.cairoNow().date?'لا توجد بيانات':S.status(x,attended.has(x.id));return `<div class="mini-session"><div>المحاضرة ${x.number}<small>${date(x.date)}</small></div><span class="state ${state==='حاضر'?'success':state==='غائب'?'absent':'upcoming'}">${state}</span></div>`;}).join('')}</details>`;
 $('next-client').onclick=()=>resetClient();if($('scan-next'))$('scan-next').onclick=async()=>{resetClient(false);await startScan();};if($('check-in'))$('check-in').onclick=()=>checkIn();
 if(balance>0){$('whatsapp').onclick=()=>$('wa-fields').hidden=!$('wa-fields').hidden;$('wa-open').onclick=()=>{const phone=$('wa-phone').value.trim().replace(/[\s()+-]/g,'');if(!/^[1-9]\d{7,14}$/.test(phone)){toast('أدخل رقم واتساب صحيحًا بالكود الدولي');return;}const details=$('payment-details').value.trim();if(!details){toast('أضف طريقة السداد أولًا');return;}const message=`أهلًا ${current[1]}، مع حضرتك Rising Star للخدمات المالية. تذكير بمتبقي ${money(balance)} لحجز ورشة ${b[4]} (${c.name}). بيانات استكمال السداد: ${details}. شكرًا لحضرتك.`;toast('تم تجهيز الرسالة داخل التجربة');};}
}
async function checkIn(automatic=false){
 if(!current||!receptionValid()){invalidateReception('راجع المحاضرة قبل التسجيل.');return;}
 const button=$('check-in');if(button)button.disabled=true;
 try{
  records=readRecords();const d=clientDecision();if(d.kind!=='eligible'){renderClient();renderReception();toast(d.kind==='already'?'العميل مسجل بالفعل؛ لم نضف حضورًا مكررًا.':'الحجز غير مطابق. راجع بيانات العميل.');return;}
  const s=currentLecture(),c=cohorts.find(c=>c.id===s.batch),entry={booking:d.booking[0],session:s.id,operator:reception.operator,at:new Date().toISOString(),source:reception.manual?'اختيار يدوي':'محاضرة اليوم',clientId:current[0],clientName:current[1],workshop:d.booking[4],batchName:c.name,number:s.number,scheduledDate:s.date,scheduledStart:s.start,scheduledEnd:s.end};
  const context=reception;
  const save=async()=>{if(!receptionValid()||reception!==context)throw Error('تغيّر سياق الاستقبال');records=readRecords();const fresh=S.attendanceDecision({bookings:allBookings(),records:allRecords(),clientId:entry.clientId,session:s,manual:context.manual});if(fresh.kind!=='eligible'||(automatic&&(!context.autoCheckInPaid||!autoCheckInEligible(fresh))))return false;const result=await RSCloud.attend(entry);records=readRecords();return result.saved;};
  const saved=navigator.locks?await navigator.locks.request('rs-attendance-write',save):await save();
  updateStats();renderReception();if(reception===context&&current?.[0]===entry.clientId)renderClient(saved);renderLog();if(saved)toast('تم حفظ حضور '+entry.clientName);
 }catch{toast('الحضور لم يُحفظ. تحقق من مساحة وإعدادات تخزين المتصفح، ثم حاول مرة أخرى.');if(button)button.disabled=false;}
}
async function stopScan(){if(scanState==='starting'){scanState='cancelled';return;}if(scanner&&scanState==='running'){scanState='stopping';try{await scanner.stop();scanner.clear();}catch{}}scanState='idle';$('camera').hidden=true;$('scan-art').hidden=!!current;$('scan').hidden=false;$('stop').hidden=true;}
async function startScan(){if(!receptionValid()){invalidateReception('اختار المحاضرة أولًا.');return;}if(scanState!=='idle')return;if(!window.Html5Qrcode){toast('الماسح لم يتحمل. استخدم البحث بالاسم أو الرقم، أو أعد تحميل الصفحة.');$('search').focus();return;}if(!window.isSecureContext){toast('الكاميرا تحتاج رابط HTTPS. استخدم البحث اليدوي.');return;}resetClient(false);scanState='starting';$('camera').hidden=false;$('scan-art').hidden=true;$('scan').hidden=true;$('stop').hidden=false;try{scanner=new Html5Qrcode('camera');await scanner.start({facingMode:'environment'},{fps:10,qrbox:{width:220,height:220}},async text=>{if(scanState!=='running')return;await stopScan();$('search').value=text;search(text,true);},()=>{});const cancelled=scanState==='cancelled';scanState='running';if(cancelled)await stopScan();}catch{scanState='idle';await stopScan();toast('تعذر فتح الكاميرا. اسمح باستخدامها من إعدادات المتصفح، أو ابحث بالاسم والرقم.');$('search').focus();}}
$('scan').onclick=startScan;$('stop').onclick=stopScan;

const autoCheckInOption=document.createElement('label');
autoCheckInOption.className='manual-check';
autoCheckInOption.innerHTML='<input type="checkbox" id="auto-check-in-paid"> سجّل الحضور تلقائيًا لما يكون المتبقي صفر';
$('start-reception').before(autoCheckInOption);
const activeAutoCheckInOption=document.createElement('label');
activeAutoCheckInOption.className='manual-check';
activeAutoCheckInOption.innerHTML='<input type="checkbox" id="active-auto-check-in-paid"> سجّل الحضور تلقائيًا لما يكون المتبقي صفر';
$('search-form').before(activeAutoCheckInOption);
$('active-auto-check-in-paid').onchange=event=>{
 const input=event.target;
 if(!receptionValid()){input.checked=false;return;}
 const previous=reception.autoCheckInPaid;
 reception.autoCheckInPaid=input.checked;
 try{
  demoStorage.setItem(receptionKey,JSON.stringify(reception));
 }catch{
  reception.autoCheckInPaid=previous;
  input.checked=!!previous;
  toast('تعذر حفظ اختيار التسجيل التلقائي.');
  return;
 }
 clearTimeout(searchTimer);
 $('auto-check-in-paid').checked=input.checked;
 renderReception();
 if(input.checked&&current)toast('التسجيل التلقائي مفعّل. امسح الكارت أو ابحث عن العميل مرة تانية لتسجيله.');
};

function refreshCurrent(){window.RSReception.refresh();}
function refreshReception(){if(!receptionReady)return;if(reception){renderReception();if(current&&receptionValid())renderClient();}else setupOptions($('reception-batch').value);}
function previewBatch(){
 const t=data?.catalog.find(t=>t.id===$('type-select').value);if(!t)return;
 const existing=cohorts.find(c=>c.id===$('batch-select').value),ids=new Set(allBookings().filter(b=>b[3]===existing?.id).map(b=>b[0])),locked=!!existing&&records.some(r=>ids.has(r.booking));
 ['batch-name','start-date','start-time','end-time','batch-place'].forEach(id=>$(id).disabled=locked||!storageOK);document.querySelectorAll('[name="weekday"]').forEach(x=>x.disabled=locked||!storageOK);
 try{const config={id:'preview',startDate:$('start-date').value,days:[...document.querySelectorAll('[name="weekday"]:checked')].map(x=>Number(x.value)),startTime:$('start-time').value,endTime:$('end-time').value,place:$('batch-place').value};
 const sessions=locked?[...existing.sessions].sort((a,b)=>a.date.localeCompare(b.date)):S.generate(config,t.count);
 $('batch-preview').innerHTML=`<div class="batch-preview"><b>${locked?'المواعيد الفعلية بعد أي تعديلات':'معاينة توليد الجدول قبل الحفظ'}</b><span>${lectures(t.count)}${locked?'':' · '+config.days.map(d=>S.dayNames[d]).join(' و')}</span><small>أول موعد: ${date(sessions[0].date)} · آخر موعد: ${date(sessions.at(-1).date)}</small></div>`;
 }catch{$('batch-preview').replaceChildren();}
}
$('batch-form').addEventListener('input',previewBatch);$('batch-form').addEventListener('change',previewBatch);
function initReception(){
 if(receptionReady||!data)return;receptionReady=true;setupOptions();
 try{const saved=JSON.parse(demoStorage.getItem(receptionKey)||'null');if(saved){$('reception-operator').value=typeof saved.operator==='string'?saved.operator:'';const s=findSession(saved.sessionId);if(s&&saved.operator&&saved.openedDate===S.cairoNow().date&&saved.signature===sessionSignature(s)&&(saved.manual||s.date===S.cairoNow().date)){reception=saved;renderReception();}}}catch{}
 updateStartButton();previewBatch();setStep(reception?2:1);
 setInterval(()=>{if(reception&&!receptionValid())invalidateReception('تاريخ اليوم أو موعد المحاضرة اتغير. اختار المحاضرة علشان تكمل.');else if(reception)renderReception();},30000);
}
function openGroupReception(id,sessionId){const g=cohorts.find(c=>c.id===id);if(!g)return;const ordered=[...g.sessions].sort((a,b)=>(a.date+a.start).localeCompare(b.date+b.start)),s=ordered.find(s=>s.id===sessionId)||ordered.find(s=>s.date>=S.cairoNow().date)||ordered.at(-1);invalidateReception();$('reception-batch').value=id;$('reception-manual').checked=!!s&&s.date!==S.cairoNow().date;fillReceptionSessions(s?.id);$('reception-operator').focus();}
window.RSReception={openGroup:openGroupReception,init:initReception,refresh:refreshReception,previewBatch};if(typeof data!=='undefined'&&data)initReception();
