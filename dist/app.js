'use strict';
const $=id=>document.getElementById(id), fmt=(x,d=2)=>Number(x).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const colors=['#126e71','#4083a1','#e6af59','#6d76a0','#97b6ae'];
const fields=['invoice_id','city','category','customer_type','gender','date','time','payment','quantity','unit_price','sales','rating','gross_income'];
let dataset=null,filtered=[],page=0, queryRows=[];
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const sum=(rows,k)=>rows.reduce((s,r)=>s+r[k],0);
function group(rows,key,value='sales'){
 const m=new Map();for(const r of rows)m.set(r[key],(m.get(r[key])||0)+(value==='count'?1:r[value]));
 return [...m.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
}
function monthLabel(m){return new Date(m+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'short',year:'2-digit',timeZone:'UTC'})}
function monthly(rows){return group(rows.map(r=>({...r,month:r.date.slice(0,7)})),'month').sort((a,b)=>a[0].localeCompare(b[0]))}
function showNotice(text,className=''){ $('notice').textContent=text;$('notice').className='notice '+className }
function loadDataset(d){
 dataset=d;page=0;$('search').value='';const rows=d.rows;
 for(const id of ['month','city','category','customer_type','payment']){
  const s=$(id);s.replaceChildren();s.append(new Option(id==='month'?'All months':id==='city'?'All cities':id==='category'?'All categories':id==='customer_type'?'All customer types':'All payments',''));
  for(const v of [...new Set(rows.map(r=>id==='month'?r.date.slice(0,7):r[id]))].sort())s.append(new Option(id==='month'?monthLabel(v):v,v));
 }
 $('side-status').textContent=fmt(rows.length,0)+(d.preview?' preview rows':' loaded rows');
 if(d.preview)showNotice('Preview dataset · '+fmt(rows.length,0)+' publicly visible Kaggle transactions. This non-random subset is not representative. Import the full CSV for complete analysis.');
 else showNotice('Dataset loaded · '+fmt(rows.length,0)+' valid transactions · '+d.quality.rejected+' rejected · '+d.quality.duplicates+' duplicate IDs removed.','loaded');
 update();
}
function bars(container,entries,total,asShare=false){
 const node=$(container);node.replaceChildren();
 if(!entries.length){node.append(el('p','empty','No transactions match the filters.'));return}
 let max=asShare?total:Math.max(...entries.map(e=>e[1]));
 entries.forEach(([label,val])=>{
  const box=el('div','bar-line'), head=el('div','bar-head');
  head.append(el('span','',label),el('strong','',asShare?fmt(100*val/(total||1),1)+'% · '+fmt(val):fmt(val)));
  const track=el('div','track'),fill=el('div','bar-fill');fill.style.width=(max?100*val/max:0)+'%';track.append(fill);box.append(head,track);node.append(box);
 });
}
function trend(rows){
 const n=$('trend-chart'),details=$('trend-detail');n.replaceChildren();details.replaceChildren();
 if(!rows.length){n.append(el('p','empty','No sales for selected filters.'));return}
 const sums=new Map(group(rows,'date')); const dates=[...sums.keys()].sort();
 const first=new Date(dates[0]+'T12:00:00Z'),last=new Date(dates.at(-1)+'T12:00:00Z');
 const days=[];for(let d=new Date(first);d<=last;d.setUTCDate(d.getUTCDate()+1)){const k=d.toISOString().slice(0,10);days.push([k,sums.get(k)||0])}
 const W=640,H=240,L=55,R=12,T=16,B=34, max=Math.ceil(Math.max(...days.map(x=>x[1]))/1000)*1000||1000;
 const sx=i=>L+(W-L-R)*(days.length===1?.5:i/(days.length-1)),sy=v=>H-B-(H-B-T)*v/max;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label','Daily sales from '+dates[0]+' to '+dates.at(-1));
 const make=(tag,attrs,text)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;svg.append(e);return e};
 for(let j=0;j<=4;j++){let v=max*j/4,y=sy(v);make('line',{x1:L,y1:y,x2:W-R,y2:y,stroke:'#dfe5ec'});make('text',{x:L-8,y:y+4,'text-anchor':'end',fill:'#607087','font-size':11},fmt(v,0));}
 const pts=days.map(([k,v],i)=>sx(i)+','+sy(v)).join(' ');make('polyline',{points:pts,fill:'none',stroke:'#126e71','stroke-width':2.2,'stroke-linejoin':'round','stroke-linecap':'round'});
 const labels=[0,Math.floor((days.length-1)/2),days.length-1].filter((v,i,a)=>a.indexOf(v)===i);
 for(const i of labels){make('text',{x:sx(i),y:H-10,fill:'#607087','font-size':11,'text-anchor':i===0?'start':i===days.length-1?'end':'middle'},days[i][0].slice(5));}
 for(const [i,[date,value]] of days.entries()){const p=make('circle',{cx:sx(i),cy:sy(value),r:4,fill:days.length===1?'#126e71':'transparent'});const t=document.createElementNS(ns,'title');t.textContent=date+': '+fmt(value);p.append(t);}
 n.append(svg);details.append(el('span','',''+days.length+' calendar days'),el('span','','Total '+fmt(sum(rows,'sales'))));
}
function paymentChart(entries,count){
 const legend=$('payments');legend.replaceChildren();$('donut-count').textContent=fmt(count,0);
 let start=0,stops=[];
 entries.forEach(([name,val],i)=>{const color=colors[i%colors.length],end=start+val/count*100;
  stops.push(color+' '+start+'% '+end+'%');start=end;
  const line=el('div','legend-row'),dot=el('i');dot.style.background=color;line.append(dot,el('span','',name),el('strong','',fmt(val/count*100,1)+'% · '+fmt(val,0)));legend.append(line);
 });
 $('donut').style.background=count?'conic-gradient('+stops.join(',')+')':'#e8edf1';
 if(!count)legend.append(el('p','empty','No transactions'));
}
function insight(title,body){const a=el('div','insight');a.append(el('b','',title),el('p','',body));return a}
function update(){
 if(!dataset)return;
 filtered=dataset.rows.filter(r=>['month','city','category','customer_type','payment'].every(k=>!$(k).value||(k==='month'?r.date.slice(0,7):r[k])===$(k).value));
 const total=sum(filtered,'sales'),n=filtered.length;
 $('sales').textContent=fmt(total);$('orders').textContent=fmt(n,0);$('aov').textContent=n?fmt(total/n):'—';$('units').textContent=fmt(sum(filtered,'quantity'),0);$('gross').textContent=fmt(sum(filtered,'gross_income'));$('rating').textContent=n?fmt(sum(filtered,'rating')/n):'—';
 const categories=group(filtered,'category'),cities=group(filtered,'city'),payments=group(filtered,'payment','count');
 trend(filtered);bars('categories',categories,total);bars('cities',cities,total,true);paymentChart(payments,n);const segments=group(filtered,'customer_type').map(([name,val])=>[name,val/filtered.filter(r=>r.customer_type===name).length]).sort((a,b)=>b[1]-a[1]);bars('segments',segments,0);
 const i=$('insight-grid');i.replaceChildren();
 if(n){
 i.append(insight('Top category',categories[0][0]+' accounts for '+fmt(categories[0][1]/total*100,1)+'% of selected sales.'),
   insight('Leading city',cities[0][0]+' recorded '+fmt(cities[0][1])+' in selected sales.'),
   insight('Customer rating',fmt(sum(filtered,'rating')/n,2)+' / 10 average across '+fmt(n,0)+' transactions.'));
 }else i.append(insight('No matches','Choose a broader date, city or category filter.'));
 page=0;renderTable();
}
function renderTable(){
 const q=$('search').value.toLowerCase().trim();
 queryRows=filtered.filter(r=>[r.invoice_id,r.category,r.city,r.payment,r.date].some(v=>v.toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date)||a.invoice_id.localeCompare(b.invoice_id));
 const size=8,pages=Math.max(1,Math.ceil(queryRows.length/size));page=Math.max(0,Math.min(page,pages-1));
 const tbody=$('transactions');tbody.replaceChildren();for(const r of queryRows.slice(page*size,page*size+size)){
 const tr=el('tr');[r.invoice_id,r.date,r.city,r.category,r.payment,fmt(r.quantity,0),fmt(r.sales),fmt(r.rating,1)].forEach(v=>tr.append(el('td','',v)));tbody.append(tr);
 }
 if(!queryRows.length){const tr=el('tr'),td=el('td','empty','No records match your search.');td.colSpan=8;tr.append(td);tbody.append(tr)}
 $('table-caption').textContent=fmt(queryRows.length,0)+' matching records, newest first';
 $('pagecount').textContent=queryRows.length?'Showing '+(page*size+1)+'–'+Math.min((page+1)*size,queryRows.length)+' of '+queryRows.length:'0 records';
 $('prev').disabled=page===0;$('next').disabled=page>=pages-1;
}
function parseCSV(text){
 text=text.replace(/^\uFEFF/,'');let rows=[],row=[],cell='',quoted=false;
 for(let i=0;i<text.length;i++){
  const c=text[i];if(c==='"'){if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted}
  else if(c===','&&!quoted){row.push(cell);cell=''}
  else if((c==='\r'||c==='\n')&&!quoted){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell=''}
  else cell+=c;
 }
 if(quoted)throw Error('Unclosed quoted field in CSV.');row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
 if(rows.length<2)throw Error('CSV is empty.');
 let header=rows.shift().map(x=>x.trim().toLowerCase().replace(/ /g,'_')), seen=new Set(), valid=[],rejected=0,duplicates=0;
 for(const raw of rows){
  let r=Object.fromEntries(header.map((k,i)=>[k,(raw[i]||'').trim()]));
  let d=r.date||'',mdy=d.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);if(mdy)d=mdy[3]+'-'+mdy[1].padStart(2,'0')+'-'+mdy[2].padStart(2,'0');
  const number=(x)=>x&&x.trim()?Number(x):NaN;
  const item={invoice_id:r.invoice_id,city:r.city,category:(r.product_line||r.category),customer_type:r.customer_type,gender:r.gender,date:d,time:r.time,payment:r.payment,quantity:number(r.quantity),unit_price:number(r.unit_price),sales:number(r.sales||r.total),rating:number(r.rating),gross_income:number(r.gross_income)};
  const date=new Date(d+'T12:00:00Z'),validDate=/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===d;
  if(!fields.slice(0,8).every(k=>item[k])||!validDate||!Number.isInteger(item.quantity)||item.quantity<=0||!Number.isFinite(item.unit_price)||item.unit_price<=0||!Number.isFinite(item.sales)||item.sales<=0||!Number.isFinite(item.rating)||item.rating<0||item.rating>10||!Number.isFinite(item.gross_income)||item.gross_income<0){rejected++;continue}
  if(seen.has(item.invoice_id)){duplicates++;continue}
  seen.add(item.invoice_id);valid.push(item);
 }
 if(!valid.length)throw Error('No valid records. Use the original supermarket CSV with invoice, city, product line, quantity, price, Sales/Total, date, time, payment and rating columns.');
 return {rows:valid,quality:{valid:valid.length,rejected,duplicates},preview:false};
}
function downloadCSV(){
 const quote=v=>{let s=String(v);if(typeof v==='string'&&/^[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
 let text=[fields.join(','),...filtered.map(r=>fields.map(k=>quote(r[k])).join(','))].join('\r\n');
 const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));const a=el('a');a.href=url;a.download='commerceintel_filtered_sales.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);
}
function navigate(method){
 $('dashboard').hidden=method;$('method').hidden=!method;
 $('nav-dashboard').classList.toggle('active',!method);$('nav-method').classList.toggle('active',method);
 $('page-title').textContent=method?'Project methodology':'Retail overview';
 $('page-subtitle').textContent=method?'Data provenance, SQL analysis and reproducible source files.':'Understand store performance, product demand and customer activity.';
 document.querySelector('.actions').hidden=method;
}
function bind(){
 for(const id of ['month','city','category','customer_type','payment'])$(id).addEventListener('change',update);
 $('reset').addEventListener('click',()=>{for(const id of ['month','city','category','customer_type','payment'])$(id).value='';$('search').value='';update()});
 $('search').addEventListener('input',()=>{page=0;renderTable()});
 $('prev').addEventListener('click',()=>{page--;renderTable()});$('next').addEventListener('click',()=>{page++;renderTable()});
 $('nav-dashboard').addEventListener('click',()=>navigate(false));$('nav-method').addEventListener('click',()=>navigate(true));
 $('export').addEventListener('click',downloadCSV);$('import').addEventListener('click',()=>$('csvfile').click());
 $('csvfile').addEventListener('change',async ev=>{const f=ev.target.files[0];if(!f)return;
  try{if(f.size>25*1024*1024)throw Error('File is larger than 25 MB.');let d=parseCSV(await f.text());d.name=f.name;loadDataset(d)}catch(e){showNotice('Import failed: '+e.message+' Your previous data has been retained.','error')}finally{ev.target.value=''}
 });
 fetch('data.json').then(r=>{if(!r.ok)throw Error('Dataset could not load');return r.json()}).then(loadDataset).catch(e=>showNotice(e.message+'. Import a Kaggle CSV to begin.','error'));
}
if(typeof document!=='undefined')bind();
if(typeof module!=='undefined')module.exports={parseCSV,group,monthly,sum};
