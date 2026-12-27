(function(root){
 'use strict';
 const dayNames=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
 function validDate(value){return /^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(value+'T12:00:00Z'))&&new Date(value+'T12:00:00Z').toISOString().slice(0,10)===value;}
 function minutes(value){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))throw Error('أدخل وقتًا صحيحًا');return Number(value.slice(0,2))*60+Number(value.slice(3));}
 function generate(config,count){
  if(!validDate(config.startDate))throw Error('أدخل تاريخ بداية صحيحًا');
  if(!Number.isInteger(count)||count<1||count>100)throw Error('عدد المحاضرات غير صحيح');
  if(!Array.isArray(config.days)||!config.days.length||config.days.some(n=>!Number.isInteger(n)||n<0||n>6))throw Error('اختر يومًا واحدًا على الأقل');
  if(minutes(config.endTime)<=minutes(config.startTime))throw Error('وقت النهاية لازم يكون بعد البداية في نفس اليوم');
  const day=new Date(config.startDate+'T12:00:00Z'),result=[];
  for(let i=0;result.length<count&&i<count*7+7;i++){
   if(config.days.includes(day.getUTCDay()))result.push({id:`${config.id}-L${String(result.length+1).padStart(2,'0')}`,batch:config.id,number:result.length+1,date:day.toISOString().slice(0,10),start:config.startTime,end:config.endTime,place:config.place});
   day.setUTCDate(day.getUTCDate()+1);
  }
  return result;
 }
 function cairoNow(now=new Date()){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(now).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
  return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};
 }
 function status(session,attended,now=cairoNow()){
  if(attended)return 'حاضر';
  if(session.date>now.date||(session.date===now.date&&session.start>now.time))return 'لم تبدأ';
  if(!session.end&&session.date===now.date)return 'بانتظار الحضور';
  if(session.date<now.date||(session.date===now.date&&session.end<=now.time))return 'غائب';
  return 'بانتظار الحضور';
 }
 function normalized(value){return String(value??'').trim().toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064B-\u065F\u0670]/g,'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/\s+/g,' ');}
 function findClients(clients,query){
  const q=normalized(query);if(!q)return [];
  const phone=value=>{let p=normalized(value).replace(/[\s()+.\-]/g,'');if(p.startsWith('00'))p=p.slice(2);if(/^01\d{9}$/.test(p))p='20'+p.slice(1);return p;};
  const digits=phone(query),numeric=/^\d{3,}$/.test(digits),codes=globalThis.RSCloud?.clientCodes||{};
  const exact=clients.filter(c=>normalized(codes[c[0]])===q||normalized(c[0])===q||c[4]===String(query).trim()||(numeric&&phone(c[2])===digits));
  return exact.length?exact:clients.filter(c=>normalized(c[1]).includes(q)||normalized(c[0]).includes(q)||normalized(codes[c[0]]).includes(q)||(numeric&&phone(c[2]).includes(digits)));
 }
 function matchBookings(bookings,clientId,batch){return bookings.filter(b=>b[1]===clientId&&b[3]===batch&&b[9]==='مؤكد');}
 function attendanceDecision({bookings,records,clientId,session,manual=false,now=cairoNow()}){
  if(!session)return {kind:'noSession'};
  if(!manual&&session.date!==now.date)return {kind:'wrongDate'};
  const matches=matchBookings(bookings,clientId,session.batch);
  if(!matches.length)return {kind:'wrongWorkshop'};
  if(matches.length>1)return {kind:'ambiguous'};
  const booking=matches[0],existing=records.find(r=>r.session===session.id&&(r.booking===booking[0]||r.clientId===clientId));
  return {kind:existing?'already':'eligible',booking,existing};
 }
 function attendanceSummary(bookings,records,session){
  const eligible=bookings.filter(b=>b[3]===session.batch&&b[9]==='مؤكد'),ids=new Set(eligible.map(b=>b[1])),byBooking=new Map(eligible.map(b=>[b[0],b[1]])),present=new Set();
  records.filter(r=>r.session===session.id).forEach(r=>{const id=r.clientId||byBooking.get(r.booking);if(ids.has(id))present.add(id);});
  return {total:ids.size,present:present.size,waiting:ids.size-present.size,presentIds:[...present],clientIds:[...ids]};
 }
 const api={dayNames,validDate,minutes,generate,cairoNow,status,normalized,findClients,matchBookings,attendanceDecision,attendanceSummary};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RSSchedule=api;
})(typeof globalThis!=='undefined'?globalThis:this);
