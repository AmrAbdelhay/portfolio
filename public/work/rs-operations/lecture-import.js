(function(root){
 'use strict';
 const names={batch:'المعاد',lecture:'المحاضرة',date:'التاريخ',name:'الطالب',phone:'موبايل',fee:'سعر الورشة',paid:'المدفوع',remaining:'الباقي',present:'حضر ✓',first:'أول محاضرة',notes:'ملاحظات'};
 function columns(headers){return Object.fromEntries(Object.entries(names).map(([k,v])=>[k,headers.findIndex(h=>String(h).trim()===v)]));}
 function detect(headers){const c=columns(headers);return ['batch','lecture','date','name','phone','fee','paid','remaining','present'].every(k=>c[k]>=0);}
 function flag(value){const v=String(value??'').trim().toLowerCase();if(['1','true','yes','نعم','✓','✔'].includes(v))return true;if(['0','false','no','لا',''].includes(v))return false;throw Error('قيمة الحضور غير مفهومة؛ استخدم نعم/لا أو 1/0');}
 function day(value){let v=String(value??'').trim();if(/^\d+(\.\d+)?$/.test(v)){const n=Number(v);if(n<1||n>100000)throw Error('تاريخ المحاضرة غير صحيح');v=new Date(Math.round((n-25569)*86400000)).toISOString().slice(0,10);}else v=v.slice(0,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(v)||Number.isNaN(Date.parse(v))||new Date(v+'T12:00:00Z').toISOString().slice(0,10)!==v)throw Error('تاريخ المحاضرة غير صحيح');return v;}
 function plan({rows,headers,clients,bookings,cohorts,batch,uuid,file,importedAt,updatePayments=false}){
  const I=root.RSImport||require('./client-import-model'),c=columns(headers),get=(r,k)=>String(r.cells[c[k]]??'').trim();
  if(!batch)throw Error('اختار الدفعة المطابقة لاسم المعاد في الشيت أولًا.');
  let nextClients=structuredClone(clients),nextBookings=structuredClone(bookings),nextCohorts=structuredClone(cohorts),outcomes=[];const seen=new Map();let added=0,updated=0,skipped=0,errors=0,enrolled=0,paymentUpdates=0,snapshots=0;
  for(const row of rows){if(row.cells.every(v=>!String(v??'').trim()))continue;const display={row:row.number,name:get(row,'name'),phone:get(row,'phone')};try{
   const sourceBatch=get(row,'batch');if(I.norm(sourceBatch)!==I.norm(batch.name))throw Error('المعاد في الصف مختلف عن الدفعة المختارة؛ لا يتم دمج ورشتين.');
   const numberText=I.digits(get(row,'lecture')).match(/^(?:محاضرة\s*)?(\d+)$/);if(!numberText||+numberText[1]<1||+numberText[1]>100)throw Error('رقم المحاضرة غير صحيح');const number=+numberText[1],date=day(get(row,'date'));
   const fee=I.amount(get(row,'fee')),paid=I.amount(get(row,'paid')),remaining=I.amount(get(row,'remaining'));if(paid>fee||Math.abs(Math.round(fee*100)-Math.round(paid*100)-Math.round(remaining*100))>0)throw Error('سعر الورشة لا يساوي المدفوع + الباقي');
   const present=flag(get(row,'present')),first=flag(get(row,'first')),notes=get(row,'notes'),phone=I.phoneKey(display.phone);if(!phone)throw Error('رقم الموبايل ناقص');
   const cohort=nextCohorts.find(c=>c.id===batch.id);if(!cohort)throw Error('الدفعة غير موجودة');let session=cohort.sessions.find(s=>s.number===number);if(session&&session.date!==date)throw Error('تاريخ المحاضرة مختلف عن جدول الدفعة؛ راجع أو عدّل الموعد قبل الاستيراد');
   if(!session)session={id:batch.id+'-L'+String(number).padStart(2,'0'),batch:batch.id,number,date,start:cohort.startTime||'',end:cohort.endTime||'',place:cohort.place||'غير محدد'};
   const snapshot={session:session.id,number,date,present,first,notes,fee,paid,remaining};const signature=JSON.stringify(snapshot),key=phone+'|'+session.id;
   if(seen.has(key)){if(seen.get(key)!==signature)throw Error('صفان مختلفان لنفس العميل والمحاضرة؛ صحح التعارض قبل الحفظ');skipped++;outcomes.push({...display,kind:'skip',message:'نفس صف العميل والمحاضرة مكرر داخل الملف'});continue;}
   const clientPlan=I.plan({rows:[row],mapping:{name:c.name,phone:c.phone,id:-1,whatsapp:-1,qr:-1,fee:-1,paid:-1},clients:nextClients,bookings:nextBookings,uuid});if(clientPlan.errors)throw Error(clientPlan.outcomes[0].message);const clientOutcome=clientPlan.outcomes[0],id=clientOutcome.id;
   let b=nextBookings.find(b=>b[1]===id&&b[3]===batch.id);const old=!!b;if(b&&b[9]!=='مؤكد')throw Error('الحجز الموجود غير مؤكد؛ راجع حالته قبل الاستيراد');const meta=structuredClone(b?.[10]||{}),previous=(meta.lectureImports||[]).find(s=>s.session===session.id);
   if(previous&&previous.signature===signature){skipped++;seen.set(key,signature);outcomes.push({...clientOutcome,kind:'skip',message:'المحاضرة وبياناتها مستوردة بالفعل؛ الكود والمبالغ لم تتغير'});continue;}
   const newer=meta.paymentDate&&meta.paymentDate>date,changed=old&&(b[5]!==fee||b[6]!==paid||b[7]!==remaining),apply=(!old||!newer)&&(!old||!changed||updatePayments);
   if(old&&changed&&!newer&&!updatePayments)throw Error('يوجد تغيير في المبالغ؛ فعّل «تحديث المبالغ» لمراجعته وحفظه');
   const before=old?[b[5],b[6],b[7]]:null,paymentStatus=fee===0?'مجاني':remaining===0?'مدفوع بالكامل':paid>0?'دفع جزئي':'لم يدفع';
   const event={...snapshot,signature,file,row:row.number,importedAt,revisions:previous?[...(previous.revisions||[]),{...previous,revisions:undefined}]:[]};meta.lectureImports=[...(meta.lectureImports||[]).filter(s=>s.session!==session.id),event];
   if(apply){meta.paymentDate=date;meta.sourcePayment=paymentStatus;}if(!meta.source){meta.source='x_attendance';meta.file=file;meta.row=row.number;meta.importedAt=importedAt;}
   if(!old){b=['B-'+uuid(),id,display.name,batch.id,batch.workshop,fee,paid,remaining,paymentStatus,'مؤكد',meta];nextBookings.push(b);enrolled++;}else{if(apply){b[5]=fee;b[6]=paid;b[7]=remaining;b[8]=paymentStatus;if(changed)paymentUpdates++;}b[10]=meta;updated++;}
   nextClients=clientPlan.clients;added+=clientPlan.added;if(!cohort.sessions.some(s=>s.id===session.id)){cohort.sessions.push(session);cohort.sessions.sort((a,b)=>a.number-b.number);}
   seen.set(key,signature);snapshots++;outcomes.push({...clientOutcome,kind:old?'update':clientOutcome.kind==='add'?'add':'update',message:[`محاضرة ${number} · ${date} · ${present?'حاضر من المصدر':'غير معلّم حاضر في المصدر'}`,`التكلفة ${fee} · المدفوع ${paid} · الباقي ${remaining}`,old&&changed&&!newer?`قبل التحديث: ${before.map(v=>v??'غير متاح').join(' / ')}`:'',newer?'ملف أقدم؛ حُفظ سجل المحاضرة دون إرجاع المبالغ الأحدث':'',previous?'تم حفظ نسخة سابقة للمراجعة':''].filter(Boolean).join(' · ')});
  }catch(e){errors++;outcomes.push({...display,kind:'error',message:e.message});}}
  // Conflicting duplicate rows block the entire save, even when skipping bad rows.
  const fatal=outcomes.some(o=>o.kind==='error'&&o.message.includes('صفان مختلفان'));
  return {clients:nextClients,bookings:nextBookings,cohorts:nextCohorts,outcomes,added,updated,skipped,errors,enrolled,paymentUpdates,snapshots,fatal};
 }
 function importedRecords(bookings){return bookings.flatMap(b=>(b[10]?.lectureImports||[]).filter(s=>s.present).map(s=>({booking:b[0],clientId:b[1],clientName:b[2],session:s.session,number:s.number,scheduledDate:s.date,operator:'استيراد شيت السيستم',at:s.importedAt,source:'حاضر من شيت المحاضرة · '+s.file,workshop:b[4],imported:true})));}
 function combinedRecords(bookings,records){const result=[...records],keys=new Set(records.map(r=>r.booking+'|'+r.session));for(const r of importedRecords(bookings))if(!keys.has(r.booking+'|'+r.session)){result.push(r);keys.add(r.booking+'|'+r.session);}return result;}
 const api={detect,columns,flag,day,plan,importedRecords,combinedRecords};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RSLectureImport=api;
})(globalThis);
