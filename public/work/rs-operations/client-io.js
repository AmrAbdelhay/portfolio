'use strict';
const I=RSImport;
let importSheets=[],importPlan=null,importBaseline=null,ioReady=false,importBusy=false,importReadTicket=0;
const clientHeaders=['رقم العميل','اسم العميل','الموبايل','واتساب','محتوى QR'];
function downloadClientBlob(content,type,name){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function exportDate(){return S.cairoNow().date;}
async function buildClientWorkbook(clients,template=false){
 if(!window.ExcelJS)throw Error('مكتبة Excel لم تتحمل. أعد فتح الصفحة أو استخدم CSV.');
 const wb=new ExcelJS.Workbook();wb.creator='Rising Star';wb.created=new Date();
 const sheet=wb.addWorksheet('العملاء',{views:[{state:'frozen',ySplit:1,rightToLeft:true}]});
 sheet.columns=[{header:clientHeaders[0],key:'id',width:44},{header:clientHeaders[1],key:'name',width:32},{header:clientHeaders[2],key:'phone',width:24},{header:clientHeaders[3],key:'whatsapp',width:24},{header:clientHeaders[4],key:'qr',width:55}];
 sheet.getRow(1).height=29;sheet.getRow(1).eachCell(cell=>{cell.font={name:'Arial',bold:true,size:11,color:{argb:'FFFFFFFF'}};cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF092C5D'}};cell.alignment={vertical:'middle',horizontal:'center'};});
 clients.forEach(c=>{const row=sheet.addRow(c.slice(0,5).map(v=>String(v??'')));row.height=24;row.eachCell({includeEmpty:true},cell=>{cell.numFmt='@';cell.font={name:'Arial',size:11,color:{argb:'FF183453'}};cell.alignment={vertical:'middle',horizontal:'right'};if(row.number%2===0)cell.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF1F5FB'}};});});
 sheet.autoFilter={from:{row:1,column:1},to:{row:Math.max(1,clients.length+1),column:5}};
 if(template){for(let c=1;c<=5;c++)sheet.getColumn(c).numFmt='@';const guide=wb.addWorksheet('تعليمات',{views:[{rightToLeft:true}]});guide.getColumn(1).width=110;['املأ شيت العملاء، ثم اختاره من استيراد من Excel داخل الموقع.','الاسم مطلوب، ومعاه رقم العميل أو الموبايل. رقم العميل اختياري لو الموبايل موجود.','اكتب الموبايل كنص للحفاظ على صفر البداية، أو بالكود الدولي مثل +20.','اترك محتوى QR فارغًا للعملاء الجدد؛ الموقع يولد كودًا تلقائيًا.','رقم العميل والكود الموجودان في تصدير سابق يحافظان على نفس هوية العميل عند الاستيراد.','يمكن ربط كل العملاء بدفعة واحدة أثناء الاستيراد؛ حدد التكلفة والمدفوع في شاشة المعاينة.'].forEach(text=>{const row=guide.addRow([text]);row.height=30;row.getCell(1).font={name:'Arial',size:12};row.getCell(1).alignment={horizontal:'right',vertical:'middle',wrapText:true};});}
 return wb.xlsx.writeBuffer();
}
async function exportClientsXlsx(template=false){const button=$(template?'download-client-template':'export-clients-xlsx');button.disabled=true;try{const bytes=await buildClientWorkbook(template?[]:data.clients,template);downloadClientBlob(bytes,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',template?'RS-clients-template.xlsx':`RS-clients-${exportDate()}.xlsx`);toast(template?'تم تجهيز نموذج Excel الفارغ':'تم تجهيز تصدير '+data.clients.length+' عميل');}catch(err){toast(err.message);}finally{button.disabled=false;}}
$('export-clients-xlsx').onclick=()=>exportClientsXlsx();$('download-client-template').onclick=()=>exportClientsXlsx(true);
$('export-clients-csv').onclick=()=>{downloadClientBlob(I.csv([clientHeaders,...data.clients.map(c=>c.slice(0,5))]),'text/csv;charset=utf-8',`RS-clients-${exportDate()}.csv`);toast('تم تجهيز تصدير كل العملاء CSV');};
function resetImport(){importReadTicket++;importSheets=[];importPlan=null;$('client-import-file').value='';$('client-import-config').hidden=true;$('import-file-status').textContent='';$('import-error').textContent='';$('import-update-existing').checked=false;$('lecture-update-payments').checked=false;$('lecture-payment-label').hidden=true;$('import-skip-errors').checked=false;$('commit-client-import').disabled=true;$('import-batch').value='';$('import-booking-fields').hidden=true;$('import-fee-default').value='';$('import-paid-default').value='0';$('import-preview-body').replaceChildren();$('import-summary').replaceChildren();$('download-import-report').hidden=true;importBaseline=RSCloud.revision;}
$('open-client-import').onclick=()=>{try{resetImport();importNewGroup=false;importGroupId='D-'+crypto.randomUUID();
 importEnrollment.open=false;importGroupFields.hidden=true;$('import-odoo-payments').checked=false;
 for(const input of importGroupFields.querySelectorAll('input')){if(input.type==='checkbox')input.checked=false;else input.value='';}
 $('import-group-mode').value='in-person';
 $('import-group-type').innerHTML='<option value="">اختار الورشة</option>'+data.catalog.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
 $('import-batch').innerHTML='<option value="">إضافة العملاء فقط — بدون حجوزات</option><option value="new">إنشاء جروب من الشيت</option>'+cohorts.map(c=>`<option value="${esc(c.id)}">${esc(typeOf(c).name)} — ${esc(c.name)}</option>`).join('');$('client-import-dialog').showModal();if(!storageOK)$('import-error').textContent='الحفظ متوقف لأن تخزين المتصفح غير متاح. تقدر تصدّر البيانات الحالية.';}catch{toast('تعذر الوصول لتخزين المتصفح');}};
const importEnrollment=document.querySelector('.import-enrollment');
const importGroupFields=$('import-new-group');
let importOdoo=null,importSourceMode=false,importLectureMode=false,importNewGroup=false,importGroupId='';
$('import-group-days').innerHTML='<p>أيام المحاضرات</p>'+S.dayNames.map((day,i)=>`<label><input type="checkbox" value="${i}"> ${day}</label>`).join(' ');
function openGroupSheetImport(){
 $('open-client-import').click();
 importNewGroup=true;
 $('import-batch').value='new';
 importEnrollment.open=true;
}
function newImportCohort(){
 const name=$('import-group-name').value.trim(),mode=$('import-group-mode').value;
 const type=data.catalog.find(t=>t.id===$('import-group-type').value);
 const place=$('import-group-place').value.trim()||(mode==='online'?'أونلاين — Zoom':'');
 if(!name||!type||!place)throw Error('اكتب اسم الجروب، واختار الورشة، وحدد المكان.');
 if(cohorts.some(c=>I.norm(c.name)===I.norm(name)))throw Error('الاسم موجود بالفعل. اختار الجروب الموجود من القائمة.');
 const config={id:importGroupId,type:type.id,name,mode,place,example:false,
  startDate:$('import-group-start-date').value,
  startTime:$('import-group-start').value,endTime:$('import-group-end').value,
  days:[...$('import-group-days').querySelectorAll('input:checked')].map(input=>Number(input.value))};
 config.sessions=S.generate(config,type.count);
 return config;
}
function updateImportDestination(){
 const value=$('import-batch').value;
 importGroupFields.hidden=value!=='new';
 $('import-booking-fields').hidden=!value||importSourceMode||importLectureMode||!!importOdoo;
 $('import-odoo-payment-label').hidden=!importOdoo||!value||value==='new';
}
function closeImport(){if(!importBusy)$('client-import-dialog').close();}
$('close-client-import').onclick=closeImport;$('cancel-client-import').onclick=closeImport;$('client-import-dialog').addEventListener('cancel',e=>{if(importBusy)e.preventDefault();});
function excelCellText(cell){const v=cell.value;if(v==null)return '';if(typeof v==='number'){if(Number.isInteger(v)&&!Number.isSafeInteger(v))return '[رقم أكبر من دقة Excel؛ اكتبه كنص]';if(/^0{2,}$/.test(cell.numFmt||'')&&Number.isInteger(v))return String(v).padStart(cell.numFmt.length,'0');return String(v);}if(typeof v==='string'||typeof v==='boolean')return String(v);if(v instanceof Date)return v.toISOString().slice(0,10);if(v.richText)return v.richText.map(t=>t.text).join('');if(v.formula||v.sharedFormula)return v.result==null?'':String(v.result);return v.text||'';}
async function readImportFile(file){
 if(!file||importBusy)return;const ticket=++importReadTicket;importPlan=null;$('commit-client-import').disabled=true;$('client-import-config').hidden=true;$('import-error').textContent='';$('import-file-status').textContent='جاري قراءة الملف…';
 try{
  if(file.size>5*1024*1024)throw Error('الملف أكبر من ٥ ميجابايت. قسّمه لملفات أصغر.');
  const bytes=await file.arrayBuffer(),extension=file.name.split('.').pop().toLowerCase();if(ticket!==importReadTicket)return;
  if(extension==='csv'){
   let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{text=new TextDecoder('windows-1256').decode(bytes);}
   const rows=I.parseCSV(text);if(rows.length>5020)throw Error('الملف يتجاوز ٥٠٠٠ صف بيانات. قسّمه لملفات أصغر.');if(rows.some(r=>r.length>60))throw Error('الحد الأقصى ٦٠ عمودًا؛ احتفظ بأعمدة العملاء المطلوبة فقط.');
   importSheets=[{name:file.name,rows}];
  }else if(extension==='xlsx'){
   if(!window.ExcelJS)throw Error('مكتبة Excel لم تتحمل. جرّب CSV أو أعد فتح الصفحة.');const wb=new ExcelJS.Workbook();try{await wb.xlsx.load(bytes);}catch{throw Error('تعذر فتح Excel. تأكد إنه ملف xlsx سليم وغير محمي بكلمة مرور.');}if(ticket!==importReadTicket)return;
   importSheets=wb.worksheets.filter(s=>s.state!=='veryHidden').map(s=>{const rows=[];let count=0;s.eachRow({includeEmpty:false},row=>{if(!row.hasValues)return;if(++count>5020||row.number>5020)throw Error('الشيت يتجاوز ٥٠٠٠ صف بيانات أو به فراغات طويلة. قسّمه ونظّف الصفوف الفارغة.');if(row.cellCount>60)throw Error('الشيت يتجاوز ٦٠ عمودًا. احتفظ بأعمدة العملاء المطلوبة فقط.');const values=[];for(let col=1;col<=row.cellCount;col++)values.push(excelCellText(row.getCell(col)));while(rows.length<row.number-1)rows.push([]);rows.push(values);});return {name:s.name,rows};}).filter(s=>s.rows.length);
  }else throw Error('اختار ملف xlsx أو CSV. ملفات xls القديمة احفظها بصيغة xlsx أولًا.');
  if(!importSheets.length)throw Error('الملف فاضي أو مفيهوش بيانات قابلة للقراءة.');
  $('import-sheet').innerHTML=importSheets.map((s,i)=>`<option value="${i}">${esc(s.name)}</option>`).join('');const preferred=importSheets.findIndex(s=>/عملاء|clients|customers/i.test(s.name));const odooSheet=importSheets.findIndex(s=>I.odooColumns(s.rows[I.headerIndex(s.rows)]||[]));if(odooSheet>=0)$('import-sheet').value=String(odooSheet);else if(preferred>=0)$('import-sheet').value=String(preferred);
  $('import-file-status').textContent=`${file.name} · ${importSheets.length} شيت`;importBaseline=RSCloud.revision;$('client-import-config').hidden=false;chooseImportSheet();
 }catch(err){if(ticket!==importReadTicket)return;$('import-file-status').textContent='';$('import-error').textContent=err.message||'تعذر قراءة الملف. تأكد من حفظه بصيغة Excel xlsx أو CSV سليم.';}
}
$('client-import-file').onchange=e=>readImportFile(e.target.files[0]);
function chooseImportSheet(){const sheet=importSheets[Number($('import-sheet').value)];$('import-header').value=I.headerIndex(sheet.rows)+1;buildColumnMapping();}
$('import-sheet').onchange=chooseImportSheet;$('import-header').onchange=buildColumnMapping;
function buildColumnMapping(){
 const sheet=importSheets[Number($('import-sheet').value)],header=Number($('import-header').value);if(!sheet||!Number.isInteger(header)||header<1||header>20){$('import-error').textContent='رقم صف العناوين يكون من ١ إلى ٢٠.';$('commit-client-import').disabled=true;return;}
 const headers=sheet.rows[header-1]||[],suggestions=I.suggest(headers),columns=Array.from({length:Math.min(60,Math.max(headers.length,...sheet.rows.slice(header,header+10).map(r=>r.length),0))},(_,i)=>i);
 const markup=field=>`<div><label for="map-${field[0]}">${field[1]}${field[0]==='name'?' *':''}</label><select id="map-${field[0]}" data-import-mapping="${field[0]}"><option value="-1">بدون ربط</option>${columns.map(i=>`<option value="${i}">${i+1} · ${esc(headers[i]||'عمود بدون عنوان')}</option>`).join('')}</select></div>`;
 const lectureMode=importLectureMode=RSLectureImport.detect(headers),sourceMode=importSourceMode=RSRegistrationImport.detect(headers);importOdoo=I.odooColumns(headers);$('lecture-payment-label').hidden=!lectureMode;$('source-registration-note').hidden=!(sourceMode||lectureMode);$('source-registration-note').textContent=lectureMode?'تم التعرف على شيت المحاضرة: نطابق المعاد والمحاضرة والتاريخ والموبايل، ونراجع المدفوعات وعلامة الحضور قبل الحفظ. إعادة نفس الملف لا تكرر العملاء أو الحضور.':'تم التعرف على شيت تسجيلات السيستم. اختار الدفعة أدناه. سنحفظ بيانات التسجيل وحالة الدفع بدون افتراض مبالغ ونولّد QR ثابتًا لكل عميل جديد.';if(lectureMode){const lc=RSLectureImport.columns(headers),sourceNames=[...new Set(sheet.rows.slice(header).filter(r=>r.some(v=>String(v??'').trim())).map(r=>String(r[lc.batch]??'').trim()))],match=sourceNames.length===1?cohorts.filter(c=>I.norm(c.name)===I.norm(sourceNames[0])):[];suggestions.name=lc.name;suggestions.phone=lc.phone;suggestions.fee=lc.fee;suggestions.paid=lc.paid;$('import-batch').value=match.length===1?match[0].id:'';document.querySelector('.import-enrollment').open=true;$('import-booking-fields').hidden=true;}if(sourceMode){suggestions.name=headers.indexOf('Attendee Name');suggestions.phone=headers.indexOf('Phone');$('import-enrollment-placeholder')?.remove();document.querySelector('.import-enrollment').open=true;if(!$('import-batch').value&&cohorts.some(c=>c.id==='ODOO-611'))$('import-batch').value='ODOO-611';$('import-booking-fields').hidden=true;}
 if(importOdoo){
  Object.assign(suggestions,{id:-1,whatsapp:-1,qr:-1,...importOdoo});
  $('source-registration-note').hidden=false;
  $('source-registration-note').textContent='تم التعرف على شيت أودو. راجع التكلفة والمدفوع والباقي، واختر الجروب. كل عميل جديد هيكون له كارت وQR.';
  importEnrollment.open=true;
 }
 $('import-batch').querySelector('option[value="new"]').disabled=lectureMode||sourceMode;
 if((lectureMode||sourceMode)&&$('import-batch').value==='new')$('import-batch').value='';
 if(window.RSNavigation?.importBatch)$('import-batch').value=RSNavigation.importBatch;
 else if(importNewGroup&&!lectureMode&&!sourceMode)$('import-batch').value='new';
 $('import-batch').disabled=!!window.RSNavigation?.importBatch;
 if(!$('import-group-name').value&&!/^sheet\s*\d+$/i.test(sheet.name)&&!sheet.name.toLowerCase().endsWith('.csv'))$('import-group-name').value=sheet.name;
 $('client-column-mapping').hidden=!!importOdoo;
 updateImportDestination();
 $('client-column-mapping').innerHTML=I.fields.filter(f=>!['fee','paid'].includes(f[0])).map(markup).join('');$('booking-column-mapping').innerHTML=I.fields.filter(f=>['fee','paid'].includes(f[0])).map(markup).join('');
 I.fields.forEach(([key])=>{$('map-'+key).value=String(suggestions[key]);$('map-'+key).onchange=previewImport;});$('import-skip-errors').checked=false;previewImport();
}
function previewImport(){
 importPlan=null;$('commit-client-import').disabled=true;$('import-error').textContent='';$('import-skip-errors-label').hidden=true;
 try{
  const mapping=importOdoo?{id:-1,whatsapp:-1,qr:-1,...importOdoo}:Object.fromEntries(I.fields.map(([key])=>[key,Number($('map-'+key)?.value??-1)]));
  if(mapping.name<0)throw Error('اربط عمود اسم العميل أولًا.');if(mapping.id<0&&mapping.phone<0)throw Error('اربط رقم العميل أو الموبايل لتحديد العميل ومنع تكراره.');
  const linked=Object.values(mapping).filter(v=>v>=0);if(new Set(linked).size!==linked.length)throw Error('كل بيان لازم يكون مربوط بعمود مستقل؛ في عمود مختار مرتين.');
  const header=Number($('import-header').value),sheet=importSheets[Number($('import-sheet').value)],rows=sheet.rows.slice(header).map((cells,i)=>({number:header+i+1,cells}));if(rows.filter(r=>r.cells.some(v=>String(v??'').trim())).length>5000)throw Error('الحد الأقصى ٥٠٠٠ عميل لكل استيراد.');
  const creating=$('import-batch').value==='new';const c=creating?newImportCohort():cohorts.find(c=>c.id===$('import-batch').value);const headers=sheet.rows[header-1]||[],lectureMode=RSLectureImport.detect(headers),sourceMode=RSRegistrationImport.detect(headers);importPlan=lectureMode?RSLectureImport.plan({rows,headers,clients:data.clients,bookings:allBookings(),cohorts,batch:c?{id:c.id,name:c.name,workshop:typeOf(c).name}:null,uuid:()=>crypto.randomUUID(),file:$('client-import-file').files[0]?.name||'',importedAt:new Date().toISOString(),updatePayments:$('lecture-update-payments').checked}):sourceMode?RSRegistrationImport.plan({rows,headers,clients:data.clients,bookings:allBookings(),batch:c?{id:c.id,workshop:typeOf(c).name}:null,uuid:()=>crypto.randomUUID(),file:$('client-import-file').files[0]?.name||'',importedAt:new Date().toISOString(),update:$('import-update-existing').checked}):I.plan({rows,mapping,clients:data.clients,bookings:allBookings(),update:$('import-update-existing').checked,batch:c?{id:c.id,workshop:typeOf(c).name}:'',feeDefault:$('import-fee-default').value,paidDefault:$('import-paid-default').value,uuid:()=>crypto.randomUUID(),odoo:importOdoo,updateOdooPayments:$('import-odoo-payments').checked});
  if(c)importPlan.destination=c.id;
  if(creating&&importPlan.enrolled)importPlan.cohorts=[...cohorts,c];
  $('import-summary').innerHTML=[['عميل جديد',importPlan.added],['تحديث',importPlan.updated],['موجود أو مكرر',importPlan.skipped],['أخطاء',importPlan.errors],...(c?[['حجز جديد',importPlan.enrolled]]:[]),...(lectureMode?[['سجل محاضرة',importPlan.snapshots],['تحديث مبالغ',importPlan.paymentUpdates]]:[])].map(([label,n])=>`<div><strong>${n}</strong><span>${label}</span></div>`).join('');
  $('import-preview-body').innerHTML=importPlan.outcomes.slice(0,50).map(o=>`<tr class="import-row-${o.kind}"><td>${o.row}</td><td><b>${esc(o.name||'بدون اسم')}</b><small>${esc(o.id)}</small></td><td class="phone-cell">${esc(o.phone||'—')}</td><td><span class="import-status ${o.kind}">${{add:'جديد',update:'تحديث',skip:'موجود / مكرر',error:'يحتاج مراجعة'}[o.kind]}</span><small>${esc(o.message)}</small></td></tr>`).join('')||'<tr><td colspan="4">مفيش صفوف بيانات بعد صف العناوين المحدد.</td></tr>';
  $('import-preview-note').textContent=importPlan.outcomes.length>50?`المعاينة تعرض أول ٥٠ صفًا من ${importPlan.outcomes.length}. تقرير CSV يحتوي على نتيجة كل الصفوف.`:`${importPlan.outcomes.length} صف بيانات في الملف.`;
  $('import-skip-errors-label').hidden=importPlan.errors===0;$('download-import-report').hidden=!importPlan.outcomes.length;updateImportButton();
 }catch(err){$('import-error').textContent=err.message;$('import-summary').replaceChildren();$('import-preview-body').replaceChildren();$('download-import-report').hidden=true;}
}
function updateImportButton(){const n=importPlan?importPlan.added+importPlan.updated+importPlan.enrolled:0;$('commit-client-import').disabled=!storageOK||!importPlan||n===0||(importPlan.errors>0&&!$('import-skip-errors').checked)||importBusy||importPlan?.fatal;$('commit-client-import').textContent=n?`حفظ (${importPlan.added} جديد · ${importPlan.updated} تحديث${importPlan.enrolled?' · '+importPlan.enrolled+' حجز':''})`:'لا توجد بيانات جديدة للحفظ';}
$('lecture-update-payments').onchange=previewImport;$('import-update-existing').onchange=previewImport;$('import-batch').onchange=()=>{importNewGroup=false;updateImportDestination();previewImport();};
$('import-odoo-payments').onchange=previewImport;importGroupFields.addEventListener('change',previewImport);$('import-fee-default').oninput=previewImport;$('import-paid-default').oninput=previewImport;$('import-skip-errors').onchange=updateImportButton;
$('download-import-report').onclick=()=>{if(importPlan)downloadClientBlob(I.csv([['رقم الصف','رقم العميل','الاسم','الموبايل','الحالة','السبب'],...importPlan.outcomes.map(o=>[o.row,o.id,o.name,o.phone,{add:'جديد',update:'تحديث',skip:'موجود / مكرر',error:'خطأ'}[o.kind],o.message])]),'text/csv;charset=utf-8',`RS-import-report-${exportDate()}.csv`);};
$('commit-client-import').onclick=async()=>{
 if(!importPlan||$('commit-client-import').disabled)return;const chosenPlan=importPlan,baseline=importBaseline,scoped=window.RSNavigation?.importBatch;importBusy=true;updateImportButton();
 try{
  const save=async()=>{if(!storageOK)throw Error('تخزين المتصفح غير متاح؛ لم نحفظ أي تغيير');if(RSCloud.revision!==baseline)throw Error('البيانات اتغيرت بعد فتح المعاينة. اقفل الاستيراد وافتح الملف من جديد قبل الحفظ.');const seedIds=new Set(data.bookings.map(b=>b[0]));for(const b of chosenPlan.bookings){const seed=data.bookings.find(s=>s[0]===b[0]);if(seed&&JSON.stringify(seed)!==JSON.stringify(b))throw Error('هذا حجز تجريبي أساسي؛ استخدم دفعة فعلية لاستيراد المدفوعات');}await persistSettings(chosenPlan.cohorts||cohorts,chosenPlan.bookings.filter(b=>!seedIds.has(b[0])),chosenPlan.clients);};
  if(navigator.locks)await navigator.locks.request('rs-clients-import',save);else await save();
  if(current)current=data.clients.find(c=>c[0]===current[0]);const selected=chosenPlan.destination||$('batch-select').value;fillBatchSelectors(selected==='new'?undefined:selected);updateStats();renderClients($('client-filter').value.trim());window.RSReception?.refresh();renderLog();
  $('client-import-result').hidden=false;$('client-import-result').textContent=`تم الحفظ: ${chosenPlan.added} عميل جديد، ${chosenPlan.updated} تحديث، ${chosenPlan.enrolled} حجز جديد. تم تجاوز ${chosenPlan.skipped} صف موجود أو مكرر${chosenPlan.errors?' و'+chosenPlan.errors+' صف به خطأ':''}.`;
  $('client-import-dialog').close();toast('تم حفظ بيانات العملاء والتسجيلات بنجاح');
  if(chosenPlan.destination&&!scoped)void window.RSGroups?.go(chosenPlan.destination,'people');
  else if(document.body.dataset.view==='registrations')window.RSRegistrations?.open();
 }catch(err){$('import-error').textContent=err.message||'تعذر الحفظ. بياناتك السابقة لم تتغير.';}finally{importBusy=false;updateImportButton();}
};
function initClientIO(){if(ioReady||!data)return;ioReady=true;$('directory-count').textContent=data.clients.length+' عميل';}
window.RSClientIO={init:initClientIO,openGroupSheet:openGroupSheetImport};if(typeof data!=='undefined'&&data)initClientIO();
