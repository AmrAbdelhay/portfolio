'use strict';
let groupsList=[],activeGroup=null,groupView='overview',profileClientId=null,previewCertificate=null,groupTicket=0;
const groupLabels={open:'الفورم مفتوح',scheduled:'الفورم مجدول',closed:'الفورم مغلق',missing_dates:'الجدول لم يكتمل',missing_title:'اسم الشهادة مطلوب'};
async function openGroups(){if(!data||window.RSNavigation?.suppressGroupList)return;$('groups-error').textContent='';$('group-detail').hidden=true;$('group-list-view').hidden=false;$('group-cards').innerHTML='<p class="group-loading">جاري تحميل الجروبات…</p>';try{const r=await RSCloud.request('/api/groups');groupsList=r.groups;renderGroupCards();}catch(e){$('groups-error').textContent=e.message;}}
function renderGroupCards(){const query=S.normalized($('groups-search').value),list=groupsList.filter(c=>($('groups-show-demo').checked||!c.example)&&(!query||S.normalized(c.name+' '+data.catalog.find(t=>t.id===c.type)?.name).includes(query)));$('group-cards').innerHTML=list.map(c=>`<button class="group-card" data-open-group="${esc(c.id)}"><span class="group-pill ${c.state.state}">${groupLabels[c.state.state]}</span><h3>${esc(c.name)}</h3><small>المحاضر: ${esc(RSInstructors.forGroup(c).name||'غير محدد')}</small><small>${c.state.startDate?esc(c.state.startDate)+' ← '+esc(c.state.endDate):'حدد جدول المحاضرات لربط مواعيد الشهادة تلقائيًا'}</small><small>${c.state.openDate?'موعد فتح الفورم: '+esc(c.state.openDate):''}</small><div class="group-card-footer"><b>${c.bookings} عميل · ${c.responses??c.certificates} سجّلوا · ${Math.max(0,c.bookings-(c.responses??c.certificates))} لسه</b><span>فتح الجروب ←</span></div></button>`).join('')||'<p class="empty-list">لا توجد جروبات مطابقة.</p>';document.querySelectorAll('[data-open-group]').forEach(b=>b.onclick=()=>loadGroup(b.dataset.openGroup));}
async function loadGroup(id,keepView=false){const ticket=++groupTicket;$('groups-error').textContent='';try{const r=await RSCloud.request('/api/groups/'+encodeURIComponent(id));if(ticket!==groupTicket)return;activeGroup=r;$('group-list-view').hidden=true;$('group-detail').hidden=false;if(!keepView){groupView='overview';groupPeopleFilter='all';}renderGroupDetail();}catch(e){$('groups-error').textContent=e.message;}}
function groupMessage(){return `أهلًا بيكم، معاكم فريق RS Academy. ياريت كل مشارك في ورشة ${activeGroup.group.name} يسجل بياناته وتقييمه من اللينك ده:\n${activeGroup.formUrl}\nاكتب رقم الموبايل المسجل في الورشة، وراجع اسمك الثلاثي بالإنجليزية بعناية. شكرًا ليكم.`;}
function waPhone(phone){try{const key=I.phoneKey(phone);return /^[1-9]\d{7,14}$/.test(key)?key:'';}catch{return '';}}
const groupMessageDialog=document.createElement('dialog');groupMessageDialog.id='group-message-dialog';groupMessageDialog.className='group-message-dialog';groupMessageDialog.innerHTML='<div class="panel-heading"><h2>رسالة لعملاء الجروب</h2><button type="button" id="group-message-close" class="secondary">إغلاق</button></div><p class="hint">الإضافة تجهز رسائل خاصة لكل رقم من العملاء المؤكدين. راجع النص والأرقام، ثم ابدأ الإرسال يدويًا من الإضافة.</p><label>نوع الرسالة<select id="group-message-kind"><option value="confirmation">تأكيد الورشة</option><option value="balance">تذكير بالبواقي</option><option value="custom">رسالة مخصصة</option></select></label><label>الأرقام المستهدفة<select id="group-message-audience"><option value="all">كل العملاء المؤكدين ولديهم رقم صالح</option><option value="balances">العملاء المؤكدون أصحاب البواقي المعروفة</option></select></label><label>رقم الإرسال<select id="group-message-sender"><option value="01031942907">01031942907 · التأكيدات والبواقي</option><option value="01093580022">01093580022 · الأوبريشن الأساسي</option></select></label><p id="group-message-count" role="status"></p><label>نص الرسالة<textarea id="group-message-text" rows="9" maxlength="1500"></textarea></label><div class="group-actions"><button id="group-message-extension" class="primary">فتح في مرسل RS</button><button id="group-message-copy" class="secondary">نسخ النص</button></div><p id="group-message-status" class="group-error" role="status"></p>';document.body.append(groupMessageDialog);
let groupMessageFeed=null;
const groupMessageLauncher=document.createElement('button');groupMessageLauncher.type='button';groupMessageLauncher.className='primary';groupMessageLauncher.textContent='تجهيز رسالة واتساب لعملاء الجروب';groupMessageLauncher.onclick=openGroupMessage;$('group-metrics').after(groupMessageLauncher);
const groupBatchLabel=document.createElement('label');groupBatchLabel.textContent='دفعة الأرقام';const groupBatchSelect=document.createElement('select');groupBatchSelect.id='group-message-batch';groupBatchLabel.append(groupBatchSelect);$('group-message-count').before(groupBatchLabel);
function selectedGroupRecipients(audience){const rows=activeGroup.people.filter(p=>p.status==='مؤكد'&&(audience!=='balances'||(Number.isFinite(p.remaining)&&p.remaining>0))),numbers=[],seen=new Set();let missing=0;for(const p of rows){const n=waPhone(p.phone);if(!n){missing++;continue;}if(!seen.has(n)){seen.add(n);numbers.push('+'+n);}}return {numbers,missing,customers:rows.length};}
function selectedGroupMessage(){const kind=$('group-message-kind').value,group=activeGroup.group,feed=groupMessageFeed,tasks=feed?.tasks||[],task=tasks.find(t=>t.groupId===group.id&&t.kind===(kind==='balance'?'payment-batch':kind));if(kind==='custom')return '';if(task?.message)return task.message;const first=[...(group.sessions||[])].sort((a,b)=>a.date.localeCompare(b.date)||a.start.localeCompare(b.start))[0],cfg=feed?.configs?.[group.id]?.body||{};if(kind==='confirmation'){if(!first)return `أهلًا بيكم في ${group.name}. برجاء مراجعة تفاصيل الورشة مع فريق RS Academy.`;return `أهلًا بيكم، بنأكد بداية ورشة ${group.name} يوم ${first.date} الساعة ${first.start} بتوقيت القاهرة.\n${cfg.location||first.place||group.place?'المكان: '+(cfg.location||first.place||group.place):''}\nبرجاء مراجعة تفاصيل التسجيل مع فريق RS Academy. شكرًا ليكم.`;}return `أهلًا بيكم، بنفكركم بمراجعة واستكمال أي باقي مستحق لورشة ${group.name}. لو تم السداد بالفعل، تجاهل الرسالة أو ابعت إيصال الدفع لفريق RS Academy. شكرًا ليكم.`;}
function updateGroupMessageDialog(){const audience=$('group-message-audience').value,{numbers,missing,customers}=selectedGroupRecipients(audience),chunks=Math.ceil(numbers.length/100),batch=$('group-message-batch'),selected=Number(batch.value)||0;batch.replaceChildren();if(!chunks)batch.add(new Option('لا توجد أرقام صالحة','0'));else for(let i=0;i<chunks;i++)batch.add(new Option(`الدفعة ${i+1} · الأرقام ${i*100+1}–${Math.min((i+1)*100,numbers.length)}`,String(i)));batch.value=String(Math.min(selected,Math.max(0,chunks-1)));$('group-message-count').textContent=`${numbers.length} رقم صالح من ${customers} عميل مؤكد · ${missing} عميل بدون رقم صالح · ${chunks} دفعة بحد أقصى 100 رقم.`;$('group-message-extension').disabled=!numbers.length;}
async function openGroupMessage(){if(!activeGroup)return;$('group-message-status').textContent='';groupMessageLauncher.disabled=true;try{groupMessageFeed=await RSCloud.request('/api/operations');$('group-message-kind').value='confirmation';$('group-message-audience').value='all';$('group-message-text').value=selectedGroupMessage();updateGroupMessageDialog();groupMessageDialog.showModal();}catch(e){$('groups-error').textContent='تعذر تجهيز الرسالة: '+e.message;}finally{groupMessageLauncher.disabled=false;}}
$('group-message-close').onclick=()=>groupMessageDialog.close();
$('group-message-kind').onchange=()=>{$('group-message-audience').value=$('group-message-kind').value==='balance'?'balances':'all';$('group-message-text').value=selectedGroupMessage();updateGroupMessageDialog();};
$('group-message-audience').onchange=updateGroupMessageDialog;$('group-message-batch').onchange=updateGroupMessageDialog;
$('group-message-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('group-message-text').value);$('group-message-status').textContent='تم نسخ النص. النسخ لا يرسل الرسالة.';}catch{$('group-message-status').textContent='تعذر النسخ؛ انسخ النص من الحقل.';}};
$('group-message-extension').onclick=()=>{const message=$('group-message-text').value.trim(),{numbers}=selectedGroupRecipients($('group-message-audience').value),batch=Number($('group-message-batch').value)||0,chunk=numbers.slice(batch*100,(batch+1)*100),runtime=globalThis.chrome?.runtime;if(!message){$('group-message-status').textContent='اكتب الرسالة قبل فتح الإضافة.';return;}if(!chunk.length){$('group-message-status').textContent='لا توجد أرقام في الدفعة المختارة.';return;}if(!runtime?.sendMessage){$('group-message-status').textContent='ثبّت إضافة RS WhatsApp Sender وحدّث الصفحة.';return;}runtime.sendMessage('obcgoopnhklmipgkldoeacchifnmiboj',{type:'rs-whatsapp-draft',numbers:chunk,message,sender:$('group-message-sender').value},response=>{if(runtime.lastError||!response?.ok)$('group-message-status').textContent=response?.error||'تعذر فتح الإضافة. تأكد من تثبيتها وتحديث الصفحة.';else $('group-message-status').textContent='اتفتحت الإضافة بالرسالة والدفعة المختارة. راجع الأرقام والنص هناك قبل الإرسال.';});};
function renderGroupDetail(){const {group,people,state,config,certificates}=activeGroup,confirmed=people.filter(p=>p.status==='مؤكد');$('group-detail-heading').innerHTML=`<span class="group-pill ${state.state}">${groupLabels[state.state]}</span><h2>${esc(group.name)}</h2><p>المحاضر: ${esc(RSInstructors.forGroup(group).name||'غير محدد')}</p><p>${state.startDate?'من '+esc(state.startDate)+' إلى '+esc(state.endDate):'مواعيد البداية والنهاية غير محددة بعد'}</p>`;
 const known=confirmed.filter(p=>p.fee!=null&&p.paid!=null),sum=k=>known.reduce((n,p)=>n+p[k],0);$('group-metrics').innerHTML=[['العملاء المؤكدون',confirmed.length],['الشهادات والردود',certificates.length],['المدفوع المعروف',money(sum('paid'))],['المتبقي المعروف',money(sum('remaining'))]].map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('');
 $('group-people-table').innerHTML='<thead><tr><th>العميل</th><th>الموبايل</th><th>التكلفة</th><th>المدفوع</th><th>المتبقي</th><th>التسجيل</th><th>الملف</th></tr></thead><tbody>'+people.map(p=>`<tr><td>${esc(p.name)}<small class="client-code">كود ${esc(RSCloud.clientCodes?.[p.clientId]||p.clientId)}</small></td><td dir="ltr">${esc(p.phone)}</td><td>${money(p.fee)}</td><td>${money(p.paid)}</td><td>${money(p.remaining)}</td><td>${esc(p.status)}</td><td><button class="secondary" data-profile-client="${esc(p.clientId)}">ملف العميل</button></td></tr>`).join('')+'</tbody>';
 $('group-english-title').value=config?.english_title||'';$('group-open-days').value=config?.open_days??4;$('group-form-enabled').checked=!!config?.enabled;$('group-manual-open').checked=!!config?.manual_open;$('group-save-settings').disabled=!config;$('group-open-form-now').hidden=state.state==='open';$('group-open-form-now').disabled=!config||!state.startDate||!state.endDate;
 $('group-form-state').textContent=state.state==='scheduled'?`الفورم يفتح تلقائيًا يوم ${state.openDate}، قبل نهاية الجروب بـ ${config.open_days} أيام، وتقدر تفتحه دلوقتي. الشهادة تأخذ البداية ${state.startDate} والنهاية ${state.endDate} من الجدول.`:state.state==='open'?`الفورم مفتوح${config.manual_open?' يدويًا':''}. المواعيد المستخدمة: ${state.startDate} إلى ${state.endDate}.`:'الفورم غير متاح: '+groupLabels[state.state]+'. راجع مواعيد الجروب وإعداداته.';
 $('group-shared-link').value=activeGroup.formUrl||'';$('group-copy-link').disabled=!activeGroup.formUrl;$('group-copy-message').disabled=state.state!=='open'||!activeGroup.formUrl;const draft=$('group-whatsapp-draft');draft.hidden=state.state!=='open'||!activeGroup.formUrl;draft.hidden=true;
 $('group-invites-table').innerHTML='<thead><tr><th>العميل</th><th>حالة الرد</th></tr></thead><tbody>'+confirmed.map(p=>'<tr><td>'+esc(p.name)+'</td><td>'+(p.submittedAt?'تم التسجيل':'لم يسجل بعد')+'</td></tr>').join('')+'</tbody>';
 $('group-certificates-table').innerHTML='<thead><tr><th>الاسم الإنجليزي</th><th>العميل</th><th>التقييم</th><th>الشهادة</th></tr></thead><tbody>'+certificates.map(c=>`<tr><td dir="ltr">${esc(c.english_name)}</td><td><button class="text-button" data-profile-client="${esc(c.client_id)}">${esc(c.arabic_name)}</button></td><td><details><summary>الورشة ${c.feedback.workshop}/5 · المحاضر ${c.feedback.instructor}/5</summary><p>التنظيم: ${c.feedback.organization}/5</p><p>الإيجابيات: ${esc(c.feedback.positives||'—')}</p><p>التحسينات: ${esc(c.feedback.improvements||'—')}</p><p>ملاحظات: ${esc(c.feedback.comments||'—')}</p></details></td><td><button class="secondary" data-preview-certificate="${esc(c.id)}">معاينة وتنزيل</button></td></tr>`).join('')+'</tbody>';$('group-certificate-status').textContent=certificates.length?`${certificates.length} شهادة.`:'لا توجد ردود حتى الآن.';$('group-certificates-zip').disabled=!certificates.length;$('group-certificates-jpeg-zip').disabled=!certificates.length;
 document.querySelectorAll('[data-profile-client]').forEach(b=>b.onclick=()=>openClientProfile(b.dataset.profileClient));document.querySelectorAll('[data-copy-form]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(people.find(p=>p.bookingId===b.dataset.copyForm).formUrl);toast('تم نسخ رابط العميل الخاص');}catch{toast('تعذر النسخ. تقدر تنزل الروابط في CSV.');}});document.querySelectorAll('[data-preview-certificate]').forEach(b=>b.onclick=()=>previewGroupCertificate(b.dataset.previewCertificate));switchGroupView(groupView);window.renderGroupOverview?.();
}
function switchGroupView(view){groupView=view;document.querySelectorAll('[data-group-section]').forEach(s=>s.hidden=s.dataset.groupSection!==view);document.querySelectorAll('[data-group-view]').forEach(b=>b.classList.toggle('selected',b.dataset.groupView===view));}
function profileContactForm(client){
 return `<details><summary>تعديل بيانات العميل</summary><form data-profile-contact>
  <label>اسم العميل<input name="clientName" required maxlength="200" value="${esc(client[1])}"></label>
  <label>الموبايل<input name="phone" type="tel" dir="ltr" value="${esc(client[2])}"></label>
  <label>واتساب<input name="whatsapp" type="tel" dir="ltr" value="${esc(client[3])}"></label>
  <button class="primary">حفظ بيانات العميل</button><p class="group-error" role="alert"></p>
 </form></details>`;
}
function profilePaymentForm(booking){
 return `<details><summary>تعديل المدفوعات</summary><form data-profile-payment="${esc(booking[0])}">
  <label>إجمالي التكلفة بالجنيه<input name="fee" inputmode="decimal" required value="${esc(booking[5])}"></label>
  <label>إجمالي المدفوع بالجنيه<input name="paid" inputmode="decimal" required value="${esc(booking[6])}"></label>
  <p>المتبقي: <output name="remaining"></output></p>
  <button class="primary">حفظ المدفوعات</button><p class="group-error" role="alert"></p>
 </form></details>`;
}
function profileAmounts(form){
 const fee=I.amount(form.elements.fee.value),paid=I.amount(form.elements.paid.value);
 if(paid>fee)throw Error('إجمالي المدفوع أكبر من التكلفة.');
 return [fee,paid,(Math.round(fee*100)-Math.round(paid*100))/100];
}
function updateProfilePaymentPreview(form){
 try{form.elements.remaining.value=money(profileAmounts(form)[2]);}
 catch{form.elements.remaining.value='—';}
}
function editProfileContact(client,form){
 const name=form.elements.clientName.value.trim();
 if(!name)throw Error('اكتب اسم العميل.');
 const phone=form.elements.phone.value.trim()===client[2]?client[2]:I.phone(form.elements.phone.value);
 const whatsapp=form.elements.whatsapp.value.trim()===client[3]?client[3]:I.phone(form.elements.whatsapp.value);
 if(phone&&phone!==client[2]&&data.clients.some(other=>{
  if(other[0]===client[0])return false;
  try{return I.phoneKey(other[2])===I.phoneKey(phone);}catch{return false;}
 }))throw Error('رقم الموبايل مسجل لعميل تاني.');
 return [client[0],name,phone,whatsapp,...client.slice(4)];
}
let profileSaveBusy=false,profileTicket=0;
async function saveProfileEdit(event,client,revision){
 event.preventDefault();
 if(profileSaveBusy)return;
 const form=event.currentTarget,button=form.querySelector('button'),error=form.querySelector('[role="alert"]');
 error.textContent='';button.disabled=true;profileSaveBusy=true;
 try{
  if(RSCloud.revision!==revision)throw Error('البيانات اتغيرت. اقفل ملف العميل وافتحه تاني قبل الحفظ.');
  const bookingId=form.dataset.profilePayment;
  if(bookingId){
   const booking=extraBookings.find(b=>b[0]===bookingId&&b[1]===client[0]);
   if(!booking)throw Error('الحجز غير متاح للتعديل.');
   const [fee,paid,remaining]=profileAmounts(form);
   const status=fee===0?'مجاني':remaining===0?'مدفوع بالكامل':paid?'دفع جزئي':'لم يدفع';
   const updated=[...booking];
   updated.splice(5,4,fee,paid,remaining,status);
   updated[10]={...booking[10],paymentDate:S.cairoNow().date};
   await persistSettings(cohorts,extraBookings.map(b=>b===booking?updated:b));
  }else{
   const updated=editProfileContact(client,form);
   const bookings=extraBookings.map(b=>{
    if(b[1]!==client[0])return b;
    const copy=[...b];copy[2]=updated[1];return copy;
   });
   await persistSettings(cohorts,bookings,data.clients.map(c=>c[0]===client[0]?updated:c));
   if(current?.[0]===client[0])current=updated;
  }
  fillBatchSelectors($('batch-select').value);
  renderClients($('client-filter').value.trim());updateStats();window.RSReception?.refresh();renderLog();
  if(document.body.dataset.view==='groups'&&activeGroup)void loadGroup(activeGroup.group.id,true);
  if(document.body.dataset.view==='registrations')window.RSRegistrations?.open();
  if($('client-profile-dialog').open&&profileClientId===client[0])void openClientProfile(client[0]);
  toast(bookingId?'تم حفظ المدفوعات':'تم حفظ بيانات العميل');
 }catch(e){error.textContent=e.message;}
 finally{profileSaveBusy=false;button.disabled=false;}
}
async function openClientProfile(id){
 const client=data.clients.find(c=>c[0]===id);
 if(!client)return;
 profileClientId=id;
 const ticket=++profileTicket,revision=RSCloud.revision,dialog=$('client-profile-dialog');
 $('profile-title').textContent=client[1];
 const body=$('client-profile-body');
 body.innerHTML=`<div class="client-identity"><div><span>كود العميل</span><strong dir="ltr">${esc(RSCloud.clientCodes?.[id]||id)}</strong></div><div><span>رقم الموبايل</span><b class="profile-phone" dir="ltr">${esc(client[2]||'غير مسجل')}</b></div></div>${profileContactForm(client)}<h3>حجوزات العميل</h3>`+
 allBookings().filter(b=>b[1]===id).map(b=>{
  const batch=cohorts.find(c=>c.id===b[3]),count=new Set(allRecords().filter(r=>r.booking===b[0]).map(r=>r.session)).size;
  return `<div class="profile-booking"><h3>${esc(b[4])}</h3><p>${esc(batch?.name||b[3])} · ${esc(b[9])}</p><p>التكلفة: ${money(b[5])} · المدفوع: ${money(b[6])} · المتبقي: ${money(b[7])} · الحضور المسجل: ${count}</p>${extraBookings.includes(b)?profilePaymentForm(b):''}</div>`;
 }).join('')+'<h3>شهادات العميل</h3><div id="profile-certificates">جاري تحميل الشهادات…</div>';
 for(const form of body.querySelectorAll('form')){
  form.onsubmit=event=>saveProfileEdit(event,client,revision);
  if(form.dataset.profilePayment){
   form.oninput=()=>updateProfilePaymentPreview(form);
   updateProfilePaymentPreview(form);
  }
 }
 if(!dialog.open)dialog.showModal();
 try{
  const r=await RSCloud.request('/api/certificates?clientId='+encodeURIComponent(id));
  if(ticket!==profileTicket)return;
  $('profile-certificates').innerHTML=r.certificates.map(c=>`<div class="profile-booking"><b dir="ltr">${esc(c.english_name)}</b><p>${esc(c.snapshot.groupName)} · ${c.snapshot.startDate} إلى ${c.snapshot.endDate}</p><a hidden class="secondary" download="${esc(certificateFileBase(c))}.pdf">تنزيل PDF</a> <button class="secondary" data-profile-jpeg="${esc(c.id)}">تنزيل JPEG</button></div>`).join('')||'<p>لا توجد شهادة مسجلة لهذا العميل بعد.</p>';
  body.querySelectorAll('[data-profile-jpeg]').forEach(b=>b.onclick=()=>downloadCertificateJpeg(r.certificates.find(c=>c.id===b.dataset.profileJpeg),b));
 }catch(e){if(ticket===profileTicket)$('profile-certificates').textContent=e.message;}
}
function previewGroupCertificate(id){const c=activeGroup.certificates.find(c=>c.id===id);if(!c)return;previewCertificate=c;$('certificate-english-name').value=c.english_name;$('certificate-edit-error').textContent='';renderCertificateCanvas(c.snapshot);$('certificate-download').href='/api/certificates/'+id+'/pdf?download=1';$('certificate-download').download=certificateFileBase(c)+'.pdf';$('certificate-print').href='/api/certificates/'+id+'/pdf';$('certificate-preview-dialog').showModal();}
$('certificate-save-name').onclick=async()=>{if(!previewCertificate)return;const b=$('certificate-save-name');b.disabled=true;try{await RSCloud.request('/api/certificates/'+previewCertificate.id,{method:'PUT',body:JSON.stringify({englishName:$('certificate-english-name').value,revision:previewCertificate.revision})});const id=previewCertificate.id;await loadGroup(activeGroup.group.id,true);previewCertificate=activeGroup.certificates.find(c=>c.id===id);renderCertificateCanvas(previewCertificate.snapshot);$('certificate-download').download=certificateFileBase(previewCertificate)+'.pdf';toast('تم تعديل الاسم');}catch(e){$('certificate-edit-error').textContent=e.message;}finally{b.disabled=false;}};
let savingGroupForm=false;
async function saveGroupForm(openNow=false){
 const group=activeGroup;
 if(savingGroupForm||!group?.config)return;
 const error=$('group-settings-error'),save=$('group-save-settings'),open=$('group-open-form-now');
 if(!$('group-form-settings').reportValidity())return;
 savingGroupForm=true;save.disabled=true;open.disabled=true;error.textContent='';
 try{
  await RSCloud.request('/api/groups/'+encodeURIComponent(group.group.id),{
   method:'PUT',
   body:JSON.stringify({
    englishTitle:$('group-english-title').value,openDays:Number($('group-open-days').value),
    enabled:openNow||$('group-form-enabled').checked,
    manualOpen:openNow||$('group-manual-open').checked,revision:group.config.revision
   })
  });
  if(activeGroup===group)await loadGroup(group.group.id,true);
  toast(openNow?'الفورم اتفتح. تقدر تنسخ اللينك أو تجهّز رسالة واتساب.':'تم حفظ إعداد الفورم والشهادة');
 }catch(err){if(activeGroup===group)error.textContent=err.message;}
 finally{
  savingGroupForm=false;
  save.disabled=!activeGroup?.config;
  open.disabled=!activeGroup?.config||!activeGroup.state.startDate||!activeGroup.state.endDate;
 }
}
$('group-form-settings').onsubmit=event=>{event.preventDefault();void saveGroupForm();};
$('group-open-form-now').onclick=()=>saveGroupForm(true);
$('groups-search').oninput=renderGroupCards;$('groups-show-demo').onchange=renderGroupCards;$('groups-refresh').onclick=openGroups;$('group-back').onclick=openGroups;document.querySelectorAll('[data-group-view]').forEach(b=>b.onclick=()=>switchGroupView(b.dataset.groupView));$('close-client-profile').onclick=()=>$('client-profile-dialog').close();$('close-certificate-preview').onclick=()=>$('certificate-preview-dialog').close();$('profile-card').onclick=()=>{$('client-profile-dialog').close();showQR(profileClientId);};$('group-refresh-certificates').onclick=()=>loadGroup(activeGroup.group.id,true);
$('group-schedule').onclick=()=>{switchTab('workshops');$('batch-select').value=activeGroup.group.id;loadBatch();};$('group-reports').onclick=()=>{switchTab('reports');$('report-batch').value=activeGroup.group.id;reportSessions();refreshReports();};
function groupCsv(rows,name){downloadClientBlob(I.csv(rows),'text/csv;charset=utf-8',name+'-'+S.cairoNow().date+'.csv');}
$('group-people-export').onclick=()=>groupCsv([['رقم العميل','الاسم','الموبايل','الجروب','التكلفة','المدفوع','المتبقي','الحالة','محتوى QR'],...activeGroup.people.map(p=>[p.clientId,p.name,p.phone,activeGroup.group.name,p.fee,p.paid,p.remaining,p.status,data.clients.find(c=>c[0]===p.clientId)?.[4]||''])],'RS-group-clients');
$('group-copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(activeGroup.formUrl);toast('تم نسخ لينك الجروب الموحد');}catch{toast('انسخ الرابط من خانة لينك الجروب');}};
$('group-copy-message').onclick=async()=>{try{await navigator.clipboard.writeText(groupMessage());toast('تم نسخ رسالة الجروب');}catch{toast('تقدر تنزل الرسالة من زر CSV');}};
$('group-messages-export').onclick=()=>{if(activeGroup.state.state!=='open'){toast('الرسالة تصبح جاهزة عند فتح الفورم');return;}groupCsv([['الجروب','الرابط الموحد','رسالة الواتساب'],[activeGroup.group.name,activeGroup.formUrl,groupMessage()]],'RS-group-message');};
$('group-feedback-export').onclick=()=>groupCsv([['رقم العميل','الاسم العربي','الاسم الإنجليزي','الجروب','الورشة بالإنجليزي','البداية','النهاية','تقييم الورشة','تقييم المحاضر','تقييم التنظيم','الإيجابيات','التحسينات','ملاحظات','وقت الرد UTC'],...activeGroup.certificates.map(c=>[c.client_id,c.arabic_name,c.english_name,c.snapshot.groupName,c.snapshot.title,c.snapshot.startDate,c.snapshot.endDate,c.feedback.workshop,c.feedback.instructor,c.feedback.organization,c.feedback.positives,c.feedback.improvements,c.feedback.comments,c.created_at])],'RS-group-feedback');
function groupZip(files){const encoder=new TextEncoder(),chunks=[],central=[];let offset=0;const crc=a=>{let n=-1;for(const b of a){n^=b;for(let j=0;j<8;j++)n=(n>>>1)^((n&1)?0xedb88320:0);}return(n^-1)>>>0;};for(const f of files){const name=encoder.encode(f.name),a=f.bytes,sum=crc(a),h=new Uint8Array(30),v=new DataView(h.buffer);v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint32(14,sum,true);v.setUint32(18,a.length,true);v.setUint32(22,a.length,true);v.setUint16(26,name.length,true);chunks.push(h,name,a);const z=new Uint8Array(46),d=new DataView(z.buffer);d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint32(16,sum,true);d.setUint32(20,a.length,true);d.setUint32(24,a.length,true);d.setUint16(28,name.length,true);d.setUint32(42,offset,true);central.push(z,name);offset+=h.length+name.length+a.length;}const end=new Uint8Array(22),e=new DataView(end.buffer);e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,central.reduce((n,a)=>n+a.length,0),true);e.setUint32(16,offset,true);return new Blob([...chunks,...central,end],{type:'application/zip'});}
let certificateExportBusy=false;
async function downloadGroupCertificates(format){if(certificateExportBusy||!activeGroup?.certificates.length)return;certificateExportBusy=true;const group=activeGroup,certs=[...group.certificates],names=new Set();for(const id of ['group-certificates-zip','group-certificates-jpeg-zip'])$(id).disabled=true;try{const files=[];for(const c of certs){$('group-certificate-status').textContent=`جاري تجهيز ${files.length+1} من ${certs.length}`;let bytes;if(format==='jpg'){bytes=new Uint8Array(await (await certificateJpeg(c)).arrayBuffer());}else{const r=await Promise.reject(Error("متاح في النظام الأصلي"));if(!r.ok)throw Error('تعذر تنزيل إحدى الشهادات. أعد المحاولة.');bytes=new Uint8Array(await r.arrayBuffer());}const base=certificateFileBase(c);let name=base+'.'+format,n=2;while(names.has(name.toLowerCase()))name=base+' ('+(n++)+').'+format;names.add(name);files.push({name,bytes});}saveCertificateBlob(groupZip(files),group.group.name.replace(/[<>:"/\\|?*]/g,'_')+' - '+(format==='jpg'?'JPEG':'PDF')+'.zip');$('group-certificate-status').textContent='تم تجهيز '+files.length+' شهادة بأسماء العملاء.';}catch(e){$('group-certificate-status').textContent=e.message;}finally{certificateExportBusy=false;for(const id of ['group-certificates-zip','group-certificates-jpeg-zip'])$(id).disabled=!activeGroup?.certificates.length;}}
$('group-certificates-zip').onclick=()=>downloadGroupCertificates('pdf');
$('group-certificates-jpeg-zip').onclick=()=>downloadGroupCertificates('jpg');
window.RSGroups={open:openGroups,profile:openClientProfile,go:async(id,view='overview')=>{switchTab('groups');await loadGroup(id);if(activeGroup?.group.id===id)switchGroupView(view);}};

document.addEventListener('click',e=>{const b=e.target.closest('[data-client-profile]');if(b)openClientProfile(b.dataset.clientProfile);});

setInterval(()=>{if(!certificateExportBusy&&activeGroup&&!document.hidden&&!$('group-detail').hidden&&(groupView==='certificates'||groupView==='completion')&&!document.querySelector('dialog[open]'))loadGroup(activeGroup.group.id,true);},15000);
