'use strict';
(function(){
// Reuse the existing workflows and IDs so attendance, imports and exports keep their storage contracts.
const RSNavigation=window.RSNavigation={suppressGroupList:false,importBatch:null,creating:false,completionView:'certificates'};
function uxElement(tag,id,html=''){const el=document.createElement(tag);if(id)el.id=id;el.innerHTML=html;return el;}
const nav=document.querySelector('aside nav');nav.innerHTML=[['home','⌂','الرئيسية'],['groups','▤','الجروبات'],['clients','▦','العملاء'],['reports','▥','التقارير']].map(([id,icon,label])=>`<button data-tab="${id}" aria-controls="${id}"><span>${icon}</span> ${label}</button>`).join('');
nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{switchTab(b.dataset.tab);window.scrollTo({top:0,behavior:'instant'});});
const newGroupButton=uxElement('button','groups-create','إضافة جروب');newGroupButton.className='primary';$('groups-refresh').before(newGroupButton);
const sheetGroupButton=uxElement('button','groups-import-sheet','إنشاء جروب من شيت');
sheetGroupButton.className='secondary';
sheetGroupButton.onclick=()=>RSClientIO.openGroupSheet();
newGroupButton.after(sheetGroupButton);
const groupNav=document.querySelector('.group-subnav');groupNav.innerHTML=[['overview','ملخص الجروب'],['people','العملاء والمدفوعات'],['lectures','المحاضرات والحضور'],['completion','الفورم والشهادات']].map(([v,label])=>`<button data-group-view="${v}">${label}</button>`).join('');groupNav.querySelectorAll('button').forEach(b=>b.onclick=()=>switchGroupView(b.dataset.groupView));
const overview=uxElement('article','group-summary-section');overview.dataset.groupSection='overview';overview.append($('group-overview'),$('group-metrics'));groupNav.after(overview);
const lectures=uxElement('article','group-lectures-section','<div class="group-actions"><button id="group-start-attendance" class="primary">تسجيل حضور الجروب</button><button id="group-show-schedule" class="secondary">جدول المحاضرات وتعديل المواعيد</button></div><div id="group-schedule-host"></div>');lectures.dataset.groupSection='lectures';overview.after(lectures);
const completion=uxElement('article','group-completion-section','<div class="group-actions completion-nav"><button data-completion-view="certificates">الردود والشهادات</button><button data-completion-view="form">رابط الفورم وإعداداته</button></div>');completion.dataset.groupSection='completion';lectures.after(completion);
for(const v of ['form','certificates']){const panel=document.querySelector(`[data-group-section="${v}"]`);panel.removeAttribute('data-group-section');panel.dataset.completionPanel=v;completion.append(panel);}
document.querySelectorAll('[data-completion-view]').forEach(b=>b.onclick=()=>setCompletionView(b.dataset.completionView));
const groupImport=uxElement('button','group-import-sheet','رفع شيت الجروب');groupImport.className='primary';$('group-people-export').before(groupImport);
const registrationsButton=uxElement('button','group-registration-details','تفاصيل التسجيلات وتصدير Excel');registrationsButton.className='secondary';$('group-reports').after(registrationsButton);$('group-schedule').hidden=true;
const createView=uxElement('section','group-create-view','<button class="secondary" id="group-cancel-create">رجوع للجروبات</button><h2>إضافة جروب جديد</h2><p>اختار الورشة وحدّد اسم الجروب ومواعيده. بعد الحفظ تقدر ترفع شيت العملاء.</p>');createView.hidden=true;$('group-list-view').after(createView);
const workshops=$('workshops');workshops.classList.remove('tab');$('group-schedule-host').append(workshops);
const clientFiles=uxElement('div','client-files-panel');while($('clients').firstChild)clientFiles.append($('clients').firstChild);const clientNav=uxElement('div','client-section-nav','<button data-client-section="files">ملفات العملاء</button><button data-client-section="registrations">كل التسجيلات والتصدير</button>');clientNav.className='group-subnav';$('clients').append(clientNav,clientFiles,$('registrations'));$('registrations').classList.remove('tab');clientNav.querySelectorAll('button').forEach(b=>b.onclick=()=>showClientSection(b.dataset.clientSection));
const reportPanel=uxElement('div','reports-summary-panel');while($('reports').firstChild)reportPanel.append($('reports').firstChild);const reportNav=uxElement('div','report-section-nav','<button data-report-section="summary">التقارير والتصدير</button><button data-report-section="log">سجل الحضور</button>');reportNav.className='group-subnav';$('reports').append(reportNav,reportPanel,$('log'));$('log').classList.remove('tab');reportNav.querySelectorAll('button').forEach(b=>b.onclick=()=>showReportSection(b.dataset.reportSection));
const deskBack=uxElement('button','desk-back-context','رجوع للجروبات');deskBack.className='secondary';$('desk').prepend(deskBack);deskBack.onclick=()=>activeGroup?RSGroups.go(activeGroup.group.id,'lectures'):switchTab('groups');
const originalTab=switchTab;
switchTab=function(tab){if(tab==='registrations'){originalTab('clients');showClientSection('registrations');return;}if(tab==='log'){originalTab('reports');showReportSection('log');return;}if(tab==='workshops'){if(activeGroup){showGroupShell();switchGroupView('lectures');}else openNewGroup();return;}originalTab(tab);if(tab==='clients')showClientSection('files');if(tab==='reports')showReportSection('summary');if(tab==='groups'){$('group-create-view').hidden=true;RSNavigation.creating=false;}if(tab==='desk'){$('desk-back-context').textContent=activeGroup?'رجوع إلى '+activeGroup.group.name:'رجوع للجروبات';}};
function showGroupShell(){RSNavigation.suppressGroupList=true;try{originalTab('groups');}finally{RSNavigation.suppressGroupList=false;}$('group-list-view').hidden=true;$('group-detail').hidden=false;$('group-create-view').hidden=true;}
const originalGroupView=switchGroupView;
switchGroupView=function(view){if(view==='form'||view==='certificates'){setCompletionView(view);view='completion';}originalGroupView(view);if(view==='completion')setCompletionView(RSNavigation.completionView);if(view==='lectures'&&activeGroup){$('group-schedule-host').append(workshops);workshops.hidden=false;$('batch-select').value=activeGroup.group.id;$('batch-select').disabled=true;$('new-batch').hidden=true;loadBatch();}RSNavigation.labels();};
function setCompletionView(view){RSNavigation.completionView=view;document.querySelectorAll('[data-completion-panel]').forEach(p=>p.hidden=p.dataset.completionPanel!==view);document.querySelectorAll('[data-completion-view]').forEach(b=>{b.classList.toggle('selected',b.dataset.completionView===view);b.setAttribute('aria-pressed',String(b.dataset.completionView===view));});}
function showClientSection(view){clientFiles.hidden=view!=='files';$('registrations').hidden=view!=='registrations';clientNav.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.clientSection===view));if(view==='registrations')RSRegistrations.open();}
function showReportSection(view){reportPanel.hidden=view!=='summary';$('log').hidden=view!=='log';reportNav.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.reportSection===view));if(view==='log')renderLog();else if(data)RSReports.open();}
RSNavigation.labels=()=>{if(!activeGroup)return;const total=activeGroup.people.length,n=activeGroup.certificates.length;document.querySelectorAll('[data-group-view]').forEach(b=>{const v=b.dataset.groupView;b.textContent=v==='overview'?'ملخص الجروب':v==='people'?`العملاء والمدفوعات (${total})`:v==='lectures'?'المحاضرات والحضور':`الفورم والشهادات (${n})`;b.setAttribute('aria-pressed',String(v===groupView));});$('desk-back-context').textContent='رجوع إلى '+activeGroup.group.name;};
async function openNewGroup(){RSNavigation.suppressGroupList=true;try{originalTab('groups');}finally{RSNavigation.suppressGroupList=false;}RSNavigation.creating=true;$('group-list-view').hidden=true;$('group-detail').hidden=true;createView.hidden=false;createView.append(workshops);workshops.hidden=false;newBatch();$('batch-select').disabled=true;$('new-batch').hidden=true;window.scrollTo({top:0,behavior:'instant'});}
$('groups-create').onclick=openNewGroup;$('new-batch').onclick=openNewGroup;$('group-cancel-create').onclick=()=>{RSNavigation.creating=false;$('new-batch').hidden=false;switchTab('groups');};
const saveBatch=$('batch-form').onsubmit;$('batch-form').onsubmit=async e=>{const creating=RSNavigation.creating;await saveBatch(e);const id=$('batch-select').value;if(creating&&id!=='new'&&cohorts.some(c=>c.id===id)){RSNavigation.creating=false;$('new-batch').hidden=false;await RSGroups.go(id,'lectures');}else if(activeGroup&&!creating)await loadGroup(activeGroup.group.id,true);};
$('group-start-attendance').onclick=()=>{switchTab('desk');RSReception.openGroup(activeGroup.group.id);};$('group-show-schedule').onclick=()=>{workshops.hidden=false;$('batch-name').focus();};
$('group-import-sheet').onclick=()=>{RSNavigation.importBatch=activeGroup.group.id;$('open-client-import').click();$('import-batch').value=RSNavigation.importBatch;document.querySelector('.import-enrollment').open=true;$('client-import-title').textContent='رفع شيت: '+activeGroup.group.name;};
$('client-import-dialog').addEventListener('close',()=>{const scoped=RSNavigation.importBatch;RSNavigation.importBatch=null;$('client-import-title').textContent='استيراد بيانات العملاء';if(scoped&&activeGroup?.group.id===scoped&&document.body.dataset.view==='groups')loadGroup(scoped,true);});
$('group-registration-details').onclick=()=>{switchTab('registrations');$('registration-batch').value=activeGroup.group.id;renderRegistrations();};
$('group-schedule').onclick=()=>switchGroupView('lectures');

// Each lecture has its own read-only roster, built from saved attendance.
const lectureRoster=document.createElement('section');
lectureRoster.innerHTML='<h3>كشف حضور المحاضرة</h3><label for="lecture-roster-session">المحاضرة</label><select id="lecture-roster-session"></select><div class="group-actions"><button class="secondary" id="lecture-roster-refresh">تحديث الكشف</button><button class="primary" id="lecture-roster-download">تنزيل كشف Excel</button></div><p id="lecture-roster-count" role="status"></p><div class="table-wrap"><table id="lecture-roster-table"></table></div>';
$('group-lectures-section').prepend(lectureRoster);
const lectureRosterHeaders=['كود العميل','اسم العميل','رقم الموبايل','الورشة','الجروب','المحاضرة','تاريخ المحاضرة','حالة الحضور','وقت التسجيل بتوقيت القاهرة','الموظف'];
function lectureRosterRows(session){
 const batch=cohorts.find(c=>c.id===session.batch),saved=allRecords();
 return allBookings().filter(b=>b[3]===session.batch&&b[9]==='مؤكد').map(b=>{
  const client=data.clients.find(c=>c[0]===b[1]),record=saved.find(r=>r.booking===b[0]&&r.session===session.id);
  const state=record?'حاضر':session.date<S.cairoNow().date?'غائب — لم يسجل حضور':'لم يسجل حضور بعد';
  return [String(RSCloud.clientCodes?.[b[1]]||b[1]),client?.[1]||b[2],String(client?.[2]||''),b[4],batch?.name||session.batch,String(session.number),session.date,state,record?.at?new Date(record.at).toLocaleString('ar-EG',{timeZone:'Africa/Cairo'}):'',record?.operator||''];
 });
}
function renderLectureRoster(reset=false){
 const batch=cohorts.find(c=>c.id===activeGroup?.group.id),sessions=batch?.sessions||[],select=$('lecture-roster-session'),previous=reset?'':select.value;
 select.innerHTML=sessions.map(s=>`<option value="${esc(s.id)}">المحاضرة ${esc(s.number)} — ${esc(s.date)}</option>`).join('');
 if(sessions.some(s=>s.id===previous))select.value=previous;
 const session=sessions.find(s=>s.id===select.value),rows=session?lectureRosterRows(session):[];
 $('lecture-roster-download').disabled=!session;
 $('lecture-roster-count').textContent=session?`${rows.filter(r=>r[7]==='حاضر').length} حاضر من ${rows.length} حجز مؤكد · باقي العملاء لم يسجلوا حضورًا`:'حدد جدول المحاضرات أولًا.';
 $('lecture-roster-table').innerHTML='<thead><tr>'+lectureRosterHeaders.map(h=>`<th>${h}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>`<td>${esc(v)}</td>`).join('')+'</tr>').join('')+'</tbody>';
}
$('lecture-roster-session').onchange=()=>renderLectureRoster();
$('lecture-roster-refresh').onclick=()=>renderLectureRoster();
$('lecture-roster-download').onclick=async()=>{
 const button=$('lecture-roster-download'),session=findSession($('lecture-roster-session').value);if(!session)return;
 button.disabled=true;
 try{
  if(!window.ExcelJS)throw Error('مكتبة Excel لم تتحمل. أعد فتح الصفحة.');
  const wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('كشف حضور المحاضرة',{views:[{rightToLeft:true,state:'frozen',ySplit:1}]});
  ws.addRow(lectureRosterHeaders);lectureRosterRows(session).forEach(r=>ws.addRow(r));
  ws.columns.forEach(c=>{c.width=26;c.numFmt='@';});
  ws.getRow(1).eachCell(c=>{c.font={bold:true,color:{argb:'FFFFFFFF'}};c.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF092C5D'}};});
  ws.eachRow(r=>r.eachCell(c=>{c.alignment={horizontal:'right',vertical:'middle',wrapText:true};}));
  ws.autoFilter={from:'A1',to:`J${ws.rowCount}`};
  const batch=cohorts.find(c=>c.id===session.batch),name=String(batch?.name||session.batch).replace(/[\\/:*?"<>|]/g,'-');
  downloadClientBlob(await wb.xlsx.writeBuffer(),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',`${name}-محاضرة-${session.number}-${session.date}.xlsx`);
 }catch(e){toast(e.message);}finally{button.disabled=false;}
};
const rosterGroupView=switchGroupView;
switchGroupView=function(view){rosterGroupView(view);if(view==='lectures')renderLectureRoster();};
showClientSection('files');showReportSection('summary');setCompletionView('certificates');

})();
