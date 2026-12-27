(function(root){
 'use strict';
 function sourceColumns(headers){const index=name=>headers.findIndex(h=>String(h).trim().toLowerCase()===name.toLowerCase());return {name:index('Attendee Name'),phone:index('Phone'),created:index('Created on'),email:index('Email'),sales:index('السيلز'),responsible:index('Responsible User'),ticket:index('Ticket Type'),previous:index('محاضرات حضرها'),status:index('Status'),payment:index('الدفع')};}
 function detect(headers){const c=sourceColumns(headers);return c.name>=0&&c.phone>=0&&c.status>=0&&c.payment>=0;}
 function sourceDate(v){if(!v)return '';if(/^\d+(\.\d+)?$/.test(v)){const n=Number(v);if(n<1||n>100000)throw Error('تاريخ التسجيل غير صالح');return new Date(Math.round((n-25569)*86400000)).toISOString().replace('T',' ').slice(0,19);}if(!Number.isNaN(Date.parse(v)))return String(v);throw Error('تاريخ التسجيل غير صالح');}
 function plan({rows,headers,clients,bookings,batch,uuid,file,update=false,importedAt}){
  if(!batch)throw Error('الملف لا يحتوي على اسم الورشة. اختار الدفعة من «ربط العملاء بدفعة» أولًا.');
  const I=root.RSImport||require('./client-import-model'),c=sourceColumns(headers),get=(row,key)=>String(row.cells[c[key]]??'').trim();let nextClients=clients.map(c=>[...c]),nextBookings=bookings.map(b=>[...b]);const outcomes=[],seen=new Set();let added=0,updated=0,skipped=0,errors=0,enrolled=0;
  for(const row of rows){if(row.cells.every(v=>!String(v??'').trim()))continue;const display={row:row.number,name:get(row,'name'),phone:get(row,'phone')};try{
   const state=get(row,'status'),payment=get(row,'payment'),previous=get(row,'previous');
   const states={Registered:'مؤكد',Attended:'مؤكد',Unconfirmed:'غير مؤكد',Cancelled:'ملغي',Canceled:'ملغي'};if(!states[state])throw Error('حالة التسجيل غير معروفة: '+state);
   const payments={'مدفوع':'مدفوع بالكامل','جزئي':'دفع جزئي','مجاني':'مجاني','غير مدفوع':'لم يدفع','لم يدفع':'لم يدفع'};if(!payments[payment])throw Error('حالة الدفع تحتاج مراجعة: '+payment);
   if(previous&&!/^\d+$/.test(I.digits(previous)))throw Error('عدد المحاضرات السابق غير صحيح');
   const key=I.phoneKey(display.phone);if(!key)throw Error('رقم الموبايل ناقص');if(seen.has(key)){skipped++;outcomes.push({...display,kind:'skip',message:'مكرر في الملف؛ تم اعتماد أول صف سليم'});continue;}
   const metadata={source:'event.registration',file,row:row.number,created:sourceDate(get(row,'created')),email:get(row,'email'),sales:get(row,'sales'),responsible:get(row,'responsible'),ticket:get(row,'ticket'),previousAttendance:previous===''?null:Number(I.digits(previous)),sourceStatus:state,sourcePayment:payment,importedAt};
   const clientPlan=I.plan({rows:[row],mapping:{name:c.name,phone:c.phone,id:-1,whatsapp:-1,qr:-1,fee:-1,paid:-1},clients:nextClients,bookings:nextBookings,update,uuid});if(clientPlan.errors)throw Error(clientPlan.outcomes[0].message);
   const outcome=clientPlan.outcomes[0],id=outcome.id,old=nextBookings.find(b=>b[1]===id&&b[3]===batch.id);if(old){skipped++;outcomes.push({...outcome,kind:'skip',message:'تسجيل موجود في الدفعة؛ لم نغيّر بياناته أو المدفوعات. الكود ثابت.'});seen.add(key);continue;}
   nextClients=clientPlan.clients;added+=clientPlan.added;updated+=clientPlan.updated;skipped+=clientPlan.skipped;
   const free=payment==='مجاني';nextBookings.push(['B-'+uuid(),id,display.name,batch.id,batch.workshop,free?0:null,free?0:null,free?0:null,payments[payment],states[state],metadata]);enrolled++;seen.add(key);outcomes.push({...outcome,message:'تسجيل جديد · '+state+' · '+payment+' · '+(free?'مجاني':'المبالغ غير متاحة في المصدر')+' · QR ثابت للعميل'});
  }catch(e){errors++;outcomes.push({...display,kind:'error',message:e.message});}}
  return {clients:nextClients,bookings:nextBookings,outcomes,added,updated,skipped,errors,enrolled};
 }
 const api={detect,plan,sourceDate};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RSRegistrationImport=api;
})(globalThis);
