(function(){
'use strict';
function safe(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function makeTable(title,headers,rows){return '<section class="sheet"><h2>'+safe(title)+'</h2><table><thead><tr>'+headers.map(x=>'<th>'+safe(x)+'</th>').join('')+'</tr></thead><tbody>'+(rows.length?rows.map(r=>'<tr>'+r.map(x=>'<td>'+safe(x??'')+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+headers.length+'" class="empty">موردی ثبت نشده است.</td></tr>')+'</tbody></table></section>';}
function exportPDF(){
 try{
  const includeDetails=confirm('نوع گزارش را انتخاب کن:\n«تأیید» = با جزئیات کامل (ریز دخل، هزینه، حضور، برداشت و اضافه شرکا)\n«لغو» = خلاصه فقط شامل مجموع نقدی، مجموع کارت‌خوان، مجموع برداشت‌ها، ساعات حضور هر نفر و حق نهایی هر نفر.');
  if(typeof window.getExportSummaryData!=='function')throw new Error('اطلاعات خلاصه گزارش آماده نیست؛ صفحه را دوباره باز کن.');
  const report=getExportSummaryData(),period=report.period;
  const summaryTable=makeTable('خلاصه گزارش',['عنوان','مقدار'],report.rows);
  let detail='';
  if(includeDetails){
   const f=currentFilter(),sales=db.sales.filter(x=>f(x.date)).slice().sort((a,b)=>a.date.localeCompare(b.date)),expenses=db.expenses.filter(x=>f(x.date)).slice().sort((a,b)=>a.date.localeCompare(b.date)),attendance=db.attendance.filter(x=>f(x.date)).slice().sort((a,b)=>a.date.localeCompare(b.date)),withdrawals=(db.withdrawals||[]).filter(x=>f(x.date)).slice().sort((a,b)=>a.date.localeCompare(b.date)),additions=(db.additions||[]).filter(x=>f(x.date)).slice().sort((a,b)=>a.date.localeCompare(b.date));
   const stats=[...document.querySelectorAll('#reportStats .stat')].map(x=>[x.querySelector('small')?.textContent||'',x.querySelector('b')?.textContent||'']),partners=document.getElementById('partnerFinal')?.innerHTML||'',cats=document.getElementById('categoryReport')?.innerHTML||'';
   const salesRows=sales.map(x=>[jdate(x.date),n(x.cash).toLocaleString('fa-IR'),n(x.card).toLocaleString('fa-IR'),x.cashNote||'']);
   const expenseRows=expenses.map(x=>[jdate(x.date),x.type||'',n(x.amount).toLocaleString('fa-IR'),x.paidBy===0||x.paidBy===1?db.people[x.paidBy].name:'صندوق',x.note||'']);
   const attendanceRows=attendance.map(x=>[jdate(x.date),db.people[x.person]?.name||'',x.mode==='day'?'روز کامل':'ساعتی',attendanceHours(x).toLocaleString('fa-IR')]);
   const withdrawalRows=withdrawals.map(x=>[jdate(x.date),db.people[x.person]?.name||'',n(x.amount).toLocaleString('fa-IR'),x.note||'']);
   const additionRows=additions.map(x=>[jdate(x.date),db.people[x.person]?.name||'',n(x.amount).toLocaleString('fa-IR'),x.note||'']);
   detail='<section class="sheet"><h2>خلاصه مالی کامل</h2><div class="stats">'+stats.map(x=>'<div class="stat"><small>'+safe(x[0])+'</small><b>'+safe(x[1])+'</b></div>').join('')+'</div></section><section class="sheet"><h2>دریافتی نهایی شرکا</h2><div class="partners">'+partners+'</div></section><section class="sheet"><h2>تفکیک و جزئیات گزارش</h2>'+cats+'</section>'+makeTable('ریز دخل',['تاریخ شمسی','نقدی','کارت‌خوان','توضیحات'],salesRows)+makeTable('ریز هزینه‌ها',['تاریخ شمسی','نوع هزینه','مبلغ','پرداخت‌کننده','توضیحات'],expenseRows)+makeTable('حضور و غیاب',['تاریخ شمسی','شریک','نوع حضور','ساعت'],attendanceRows)+makeTable('برداشت شرکا',['تاریخ شمسی','شریک','مبلغ','توضیحات'],withdrawalRows)+makeTable('اضافه به شرکا',['تاریخ شمسی','شریک','مبلغ','توضیحات'],additionRows);
  }
  const css='@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;direction:rtl;color:#26364b;margin:0;font-size:10pt;line-height:1.7}h1{font-size:19pt;margin:0 0 4px;color:#1d2f49}h2{font-size:13pt;margin:0 0 8px;color:#304d70}.sub{color:#66778a;margin-bottom:16px}.sheet{margin:0 0 18px}.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0 16px}.stat,.partner-card{border:1px solid #dce5ef;border-radius:8px;padding:7px;background:#f5f8fc;break-inside:avoid}.stat small{display:block;color:#65758a;font-size:8pt}.stat b{display:block;color:#263f5c}.partners{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:8px 0 15px}.partner-card h3{margin:0 0 5px;font-size:12pt}.partner-card .line{display:flex;justify-content:space-between;gap:8px;padding:3px 0;font-size:8.5pt}.partner-card .total{border-top:1px solid #d5dfeb;margin-top:5px;padding-top:6px;font-weight:bold}table{width:100%;border-collapse:collapse;font-size:8.5pt}th,td{border:1px solid #d9e1eb;padding:5px 6px;text-align:right;vertical-align:top;overflow-wrap:anywhere}th{background:#e8eef6;color:#263f5c}tr{break-inside:avoid}tbody tr:nth-child(even){background:#f8fafc}.empty{text-align:center;color:#718096;padding:12px}.foot{margin-top:16px;color:#758397;font-size:8pt;text-align:center}@media screen{body{padding:16px;max-width:900px;margin:auto}}';
  const doc='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>گزارش دفتر حساب مغازه</title><style>'+css+'</style></head><body><h1>دفتر حساب مغازه</h1><div class="sub">'+safe(period)+' · تاریخ تهیه: '+safe(new Intl.DateTimeFormat('fa-IR-u-ca-persian',{dateStyle:'long'}).format(new Date()))+'</div>'+summaryTable+detail+'<div class="foot">این گزارش از اطلاعات ذخیره‌شده روی همین دستگاه تهیه شده است.</div></body></html>';
  const nativeSaver=window.ReportSavePDF;
  if(nativeSaver&&typeof nativeSaver.save==='function'){
   nativeSaver.save({html:doc,fileName:includeDetails?'گزارش-دفتر-حساب-با-جزئیات.pdf':'گزارش-دفتر-حساب-خلاصه.pdf'}).then(result=>{if(result?.saved)alert('گزارش PDF با موفقیت ذخیره شد.');}).catch(error=>alert('ذخیره PDF ناموفق بود: '+(error?.message||'خطای نامشخص')));
   return;
  }
  const frame=document.createElement('iframe');frame.setAttribute('title','پیش‌نمایش چاپ گزارش');frame.style.cssText='position:fixed;left:0;bottom:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none';document.body.appendChild(frame);const w=frame.contentWindow;w.document.open();w.document.write(doc);w.document.close();setTimeout(()=>{try{w.focus();w.print()}catch(e){alert('چاپ در این محیط در دسترس نیست؛ گزارش را در مرورگر باز و گزینه چاپ را انتخاب کن.')}},500);setTimeout(()=>frame.remove(),120000);
 }catch(e){alert('تهیه گزارش PDF ناموفق بود: '+(e&&e.message?e.message:'خطای نامشخص'))}
}
window.exportPDF=exportPDF;
})();