(function(root){
 'use strict';
 const fields=[['id','رقم العميل',['رقم العميل','كود العميل','client id','customer id','id','client_id']],['name','اسم العميل',['اسم العميل','الاسم','name','customer name','client name','اسم']],['phone','الموبايل',['الموبايل','موبايل','رقم الموبايل','الهاتف','رقم الهاتف','phone','mobile','phone number','mobile number']],['whatsapp','واتساب',['واتساب','رقم واتساب','رقم الواتساب','whatsapp','whatsapp number']],['qr','محتوى QR',['محتوى qr','رمز qr','qr','qr code','qr token']],['fee','التكلفة',['التكلفة','اجمالي التكلفة','إجمالي التكلفة','التكلفة (جنيه)','اجمالي','total','fee','price','cost']],['paid','المدفوع',['المدفوع','المدفوع (جنيه)','paid','amount paid']]];
 const digits=v=>String(v??'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776));
 const norm=v=>digits(v).trim().toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[\u064b-\u065f]/g,'').replace(/[_\s]+/g,' ');
 function phone(value){let p=digits(value).trim().replace(/^'/,'').replace(/[\s().-]/g,'');if(!p)return '';if(!/^\+?\d{7,15}$/.test(p))throw Error('رقم الموبايل أو واتساب غير صحيح؛ استخدم أرقامًا مع كود الدولة عند الحاجة');if(p.startsWith('00'))p='+'+p.slice(2);return p;}
 function phoneKey(value){const p=phone(value).replace(/^\+/,'');return /^01\d{9}$/.test(p)?'20'+p.slice(1):p;}
 function amount(value){let text=digits(value).trim().replace(/٬/g,'').replace(/٫/g,'.');if(!text)throw Error('التكلفة أو المدفوع ناقص؛ اربط العمود أو أدخل قيمة افتراضية');if(/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(text))text=text.replace(/,/g,'');else if(/^\d+,\d{1,2}$/.test(text))text=text.replace(',','.');if(!/^\d+(\.\d{1,2})?$/.test(text)||!Number.isFinite(Number(text)))throw Error('التكلفة والمدفوع أرقام موجبة أو صفر، بحد أقصى خانتين عشريتين');return Number(text);}
 function parseCSV(text,delimiter){text=String(text).replace(/^\uFEFF/,'');if(!delimiter){const head=text.split(/\r?\n/,1)[0];let quote=false,counts={',':0,';':0,'\t':0};for(let i=0;i<head.length;i++){if(head[i]==='"'){if(quote&&head[i+1]==='"')i++;else quote=!quote;}else if(!quote&&head[i] in counts)counts[head[i]]++;}delimiter=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];}
 const rows=[];let row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++;}else if(quoted)quoted=false;else if(cell==='')quoted=true;else cell+=c;}else if(c===delimiter&&!quoted){row.push(cell);cell='';}else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell='';}else cell+=c;}if(quoted)throw Error('في علامة تنصيص مفتوحة داخل ملف CSV');if(cell!==''||row.length){row.push(cell);rows.push(row);}return rows;
 }
 function suggest(headers){const mapping={};for(const [key,,aliases] of fields){const index=headers.findIndex(h=>aliases.some(a=>norm(a)===norm(h)));mapping[key]=index;}return mapping;}
 function headerIndex(rows){let best=0,score=-1;rows.slice(0,10).forEach((r,i)=>{const map=suggest(r),n=Object.values(map).filter(v=>v>=0).length+(map.name>=0?3:0);if(n>score){score=n;best=i;}});return best;}
 function odooColumns(headers){
  const columns=Object.fromEntries(Object.entries({
   order:'Order Reference',name:'Customer',phone:'تليفون العميل',fee:'Total',
   paid:'الإجمالي المؤكّد',remaining:'الباقي عليه',status:'Status'
  }).map(([key,label])=>[key,headers.findIndex(header=>norm(header)===norm(label))]));
  return Object.values(columns).every(index=>index>=0)?columns:null;
 }
 function plan({rows,mapping,clients,bookings,update=false,batch='',feeDefault='',paidDefault='0',uuid,odoo=null,updateOdooPayments=false}){
  if(odoo&&!batch)throw Error('اختار جروب موجود أو أنشئ جروب من الشيت.');
  const orders=new Set();
  const nextClients=clients.map(c=>[...c]),nextBookings=bookings.map(b=>[...b]),outcomes=[],seen=new Set();let added=0,updated=0,skipped=0,errors=0,enrolled=0;
  const get=(row,key)=>mapping[key]>=0?String(row.cells[mapping[key]]??'').trim():'';
  for(const row of rows){if(row.cells.every(v=>String(v??'').trim()===''))continue;
   let display={row:row.number,name:get(row,'name'),phone:get(row,'phone'),id:get(row,'id')};
   try{
    let odooAmounts=null;
    if(odoo){
     const order=get(row,'order');
     if(!order||norm(get(row,'status'))!=='sales order')throw Error('يلزم طلب بيع مؤكد من أودو برقم مرجعي.');
     if(orders.has(order))throw Error('رقم طلب أودو مكرر؛ راجع الصف قبل الاستيراد.');
     const fee=amount(get(row,'fee')),paid=amount(get(row,'paid')),remaining=amount(get(row,'remaining'));
     if(Math.round(fee*100)!==Math.round(paid*100)+Math.round(remaining*100))throw Error('التكلفة لا تساوي المدفوع + الباقي.');
     odooAmounts={fee,paid,remaining};
     orders.add(order);
    }
    const name=get(row,'name');if(!name)throw Error('اسم العميل ناقص');if(name.length>200)throw Error('اسم العميل أطول من ٢٠٠ حرف');
    const incomingId=get(row,'id');if(incomingId&&!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,79}$/.test(incomingId))throw Error('رقم العميل يقبل حروفًا لاتينية وأرقامًا وشرطة ونقطة، بدون مسافات؛ اتركه فارغًا لتوليده');
    const byId=incomingId?nextClients.find(c=>c[0]===incomingId):null;
    const unchangedPhone=(value,previous)=>{try{return phone(value);}catch(err){if(byId&&String(value).trim()===String(previous??'').trim())return String(previous);throw err;}};
    const p=unchangedPhone(get(row,'phone'),byId?.[2]),wa=unchangedPhone(get(row,'whatsapp'),byId?.[3]);let key='';try{key=p?phoneKey(p):'';}catch{}if(!incomingId&&!p)throw Error('أدخل رقم العميل أو الموبايل لتحديد هويته بدون تكرار');
    const byPhone=key?nextClients.filter(c=>{try{return phoneKey(c[2])===key;}catch{return false;}}):[];
    if(byId&&byPhone.some(c=>c[0]!==byId[0]))throw Error('الموبايل مرتبط بعميل آخر؛ راجع رقم العميل والموبايل');
    if(!byId&&byPhone.length>1)throw Error('الموبايل مرتبط بأكثر من عميل؛ أدخل رقم العميل لتحديد الشخص');
    const existing=byId||byPhone[0],id=existing?.[0]||incomingId||'C-'+uuid(),identity=id;
    if(seen.has(identity)){if(odoo)throw Error('أكثر من طلب لنفس العميل في الجروب؛ راجع الطلبات قبل الحفظ.');outcomes.push({...display,id,kind:'skip',message:'مكرر داخل الملف؛ تم اعتماد أول صف سليم لنفس العميل'});skipped++;continue;}
    const qrInput=get(row,'qr');if(qrInput&&!/^rs-(demo|client):[a-f0-9-]{36}$/i.test(qrInput))throw Error('محتوى QR غير صالح؛ اترك العمود بدون ربط لتوليد كود');
    if(existing&&qrInput&&qrInput!==existing[4])throw Error('الكود مختلف عن كود العميل الحالي؛ لن نغيّر الكود. اترك عمود QR بدون ربط');
    const qr=existing?.[4]||qrInput||'rs-client:'+uuid();if(!existing&&nextClients.some(c=>c[4]===qr))throw Error('الكود مستخدم لعميل آخر');
    let newBooking=null,bookingMessage='',paymentChanged=false;
    if(batch){
     const oldBooking=nextBookings.find(b=>b[1]===id&&b[3]===batch.id);
     if(oldBooking&&!odoo)bookingMessage='الحجز موجود؛ المبالغ لم تتغير';
     else {
      const fee=odooAmounts?.fee??amount(mapping.fee>=0?get(row,'fee'):feeDefault);
      const paid=odooAmounts?.paid??amount(mapping.paid>=0?get(row,'paid'):paidDefault);
      if(paid>fee)throw Error('المدفوع أكبر من التكلفة');
      const remaining=odooAmounts?.remaining??Math.round((fee-paid)*100)/100;
      const paymentStatus=fee===0?'مجاني':remaining===0?'مدفوع بالكامل':paid?'عليه باقي':'لم يدفع';
      if(oldBooking){
       if(oldBooking[9]!=='مؤكد')throw Error('الحجز الحالي غير مؤكد؛ راجع حالته قبل الاستيراد.');
       const changed=fee!==oldBooking[5]||paid!==oldBooking[6]||remaining!==oldBooking[7];
       if(changed&&!updateOdooPayments)throw Error('مبالغ الحجز الحالية مختلفة. فعّل تحديث مبالغ الحجوزات لمراجعة الفرق.');
       if(changed){
        bookingMessage=`قبل التحديث: التكلفة ${oldBooking[5]??'غير معروفة'} · المدفوع ${oldBooking[6]??'غير معروف'} · الباقي ${oldBooking[7]??'غير معروف'}`;
        oldBooking.splice(5,4,fee,paid,remaining,paymentStatus);
        paymentChanged=true;
       }else bookingMessage='الحجز موجود؛ المبالغ مطابقة';
      }else{
       newBooking=['B-'+uuid(),id,name,batch.id,batch.workshop,fee,paid,remaining,paymentStatus,'مؤكد'];
       if(odoo)newBooking.push({source:'odoo',odooOrder:get(row,'order')});
       bookingMessage='حجز جديد في الجروب';
      }
      if(odoo)bookingMessage+=` · التكلفة ${fee} · المدفوع ${paid} · الباقي ${remaining}`;
     }
    }
    const note=/^1[0125]\d{8}$/.test(p)?'راجع الموبايل: قد يكون صفر البداية مفقودًا من Excel':'',client=existing?(update?[id,name,p||existing[2],wa||existing[3],existing[4]]:existing):[id,name,p,wa,qr];
    if(existing){if(update){nextClients[nextClients.findIndex(c=>c[0]===id)]=client;updated++;}else if(paymentChanged)updated++;else if(!newBooking)skipped++;}else{nextClients.push(client);added++;}
    if(newBooking){newBooking[2]=client[1];nextBookings.push(newBooking);enrolled++;}
    seen.add(identity);outcomes.push({...display,id,name:client[1],phone:client[2],kind:existing?(update||paymentChanged?'update':newBooking?'add':'skip'):'add',message:[existing?(update?'تحديث مع الحفاظ على الكود':'العميل موجود؛ بدون تعديل'):'عميل جديد وكود جديد',bookingMessage,note].filter(Boolean).join(' · ')});
   }catch(err){errors++;outcomes.push({...display,kind:'error',message:err.message});}
  }
  return {clients:nextClients,bookings:nextBookings,outcomes,added,updated,skipped,errors,enrolled};
 }
 function csv(rows){const safe=v=>{let s=String(v??'');if(/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};return '\uFEFF'+rows.map(r=>r.map(safe).join(',')).join('\r\n');}
 const api={fields,digits,norm,phone,phoneKey,amount,parseCSV,suggest,headerIndex,odooColumns,plan,csv};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RSImport=api;
})(typeof globalThis!=='undefined'?globalThis:this);
